// SPDX-License-Identifier: GPL-2.0-only
/*
 * susfs_selinux_hide.c - selinux_hide entry layer, LSM replacement form.
 *
 * Managers with native KSU_FEATURE_SELINUX_HIDE (BakaSU, SukiSU-Nova,
 * FinaSU, KernelSU) install their own LSM hooks on selinux_setprocattr and/or
 * selinux_inode_setxattr during feature initialization and toggle
 * ksu_selinux_hide_running in userspace/feature handlers.  Hooking those slots
 * unconditionally during LKM load (especially with early_load) breaks the
 * manager's own symbol lookup in feature::init_features() (-ENOENT / -ENOSYS).
 *
 * Therefore, by default (selinux_hide_force=0) this layer stays passive and
 * preserves the manager's native selinux_hide hooks.  Passing
 * selinux_hide_force=1 opts into the legacy LKM LSM replacement slots.
 */

#include <linux/kernel.h>
#include <linux/module.h>
#include <linux/version.h>
#include <linux/string.h>
#include <linux/sched.h>
#include <linux/cred.h>
#include <linux/xattr.h>
#include <linux/build_bug.h>

#include "lsm_hook.h"
#include "symbol_resolver.h"
#include "susfs_selinux_ctx.h"
#include "susfs_selinux_hide.h"
#include "susfs_log.h"

#define SUSFS_SELINUX_HIDE_MIN_UID 10000

/* Default: passive so native KernelSU/BakaSU/SukiSU/FinaSU selinux_hide works
 * cleanly; selinux_hide_force=1 enables LKM-level LSM slot takeover. */
static bool susfs_selinux_hide_force;
module_param_named(selinux_hide_force, susfs_selinux_hide_force, bool, 0644);

static bool *pfn_ksu_selinux_hide_running;
static bool susfs_selinux_hide_setxattr_ok;
static bool susfs_selinux_hide_post_setxattr_ok;
static bool susfs_selinux_hide_setprocattr_ok;

static bool susfs_selinux_hide_enabled(void)
{
	if (susfs_selinux_hide_force)
		return true;
	return pfn_ksu_selinux_hide_running && *pfn_ksu_selinux_hide_running;
}

/* The context names are fixed strings (u:r:su:, u:r:ksu:, u:r:magisk:,
 * u:r:zygisk:), so a bounded substring search is enough - no sid lookup. */
static bool susfs_selinux_is_su_context(const void *value, size_t size)
{
	static const char *const needles[] = {
		"u:r:su:", "u:r:ksu:", "u:r:magisk:", "u:r:zygisk:", "u:r:ksud:",
	};
	char buf[256];
	size_t n = size;
	size_t i;

	if (!value || !n)
		return false;
	if (n > sizeof(buf) - 1)
		n = sizeof(buf) - 1;
	memcpy(buf, value, n);
	buf[n] = 0;
	for (i = 0; i < ARRAY_SIZE(needles); i++)
		if (strstr(buf, needles[i]))
			return true;
	return false;
}

static bool susfs_selinux_should_spoof(const char *name, const void *value,
				       size_t size)
{
	if ((current_uid().val % 100000) < SUSFS_SELINUX_HIDE_MIN_UID)
		return false;
	if (!susfs_selinux_hide_enabled())
		return false;
	if (!value || !size)
		return false;
	if (!name ||
	    (strcmp(name, XATTR_NAME_SELINUX) && strcmp(name, "current")))
		return false;
	return susfs_selinux_is_su_context(value, size);
}

#ifndef SUS_XATTR_MNT_ID_DECL
#if LINUX_VERSION_CODE >= KERNEL_VERSION(6, 3, 0)
#define SUS_XATTR_MNT_ID_DECL	struct mnt_idmap *idmap,
#define SUS_XATTR_MNT_ID_TYPE	struct mnt_idmap *,
#define SUS_XATTR_MNT_ID_ARG	idmap,
#elif LINUX_VERSION_CODE >= KERNEL_VERSION(5, 12, 0)
#define SUS_XATTR_MNT_ID_DECL	struct user_namespace *mnt_userns,
#define SUS_XATTR_MNT_ID_TYPE	struct user_namespace *,
#define SUS_XATTR_MNT_ID_ARG	mnt_userns,
#else	/* before idmapped mounts (v5.12) the hook never received an id mapping */
#define SUS_XATTR_MNT_ID_DECL
#define SUS_XATTR_MNT_ID_TYPE
#define SUS_XATTR_MNT_ID_ARG
#endif
#endif

typedef int (*susfs_lsm_inode_setxattr_fn)(SUS_XATTR_MNT_ID_DECL
					   struct dentry *dentry,
					   const char *name,
					   const void *value, size_t size,
					   int flags);
typedef void (*susfs_lsm_inode_post_setxattr_fn)(struct dentry *dentry,
						 const char *name,
						 const void *value, size_t size,
						 int flags);
typedef int (*susfs_lsm_setprocattr_fn)(const char *name, void *value,
					size_t size);

/* LSM callbacks must NOT carry __nocfi so kCFI/CFI type hashes match
 * union security_list_options; calls into saved originals go through
 * dedicated __nocfi noinline trampolines below. */
static noinline int
susfs_selinux_hide_inode_setxattr(SUS_XATTR_MNT_ID_DECL
				  struct dentry *dentry,
				  const char *name,
				  const void *value,
				  size_t size, int flags);
static noinline void
susfs_selinux_hide_inode_post_setxattr(struct dentry *dentry,
				       const char *name,
				       const void *value,
				       size_t size,
				       int flags);
static noinline int
susfs_selinux_hide_setprocattr(const char *name, void *value,
			       size_t size);

static_assert(__builtin_types_compatible_p(LSM_HOOK_FN_TYPE(inode_setxattr),
					   typeof(&susfs_selinux_hide_inode_setxattr)),
	      "inode_setxattr hook signature mismatch");
static_assert(__builtin_types_compatible_p(LSM_HOOK_FN_TYPE(inode_post_setxattr),
					   typeof(&susfs_selinux_hide_inode_post_setxattr)),
	      "inode_post_setxattr hook signature mismatch");
static_assert(__builtin_types_compatible_p(LSM_HOOK_FN_TYPE(setprocattr),
					   typeof(&susfs_selinux_hide_setprocattr)),
	      "setprocattr hook signature mismatch");

static struct ksu_lsm_hook sh_setxattr =
	KSU_LSM_HOOK_INIT(inode_setxattr, "selinux_inode_setxattr",
			  susfs_selinux_hide_inode_setxattr, 0);
static struct ksu_lsm_hook sh_post_setxattr =
	KSU_LSM_HOOK_INIT(inode_post_setxattr, "selinux_inode_post_setxattr",
			  susfs_selinux_hide_inode_post_setxattr, 0);
/* setprocattr: no target_name on purpose.  The registered selinux_setprocattr
 * address can differ from its kallsyms symbol (LTO copy), and the slot is the
 * first entry of this head, so ksu_lsm_hook() takes it directly and stores the
 * displaced function as original. */
static struct ksu_lsm_hook sh_setprocattr = {
	.head_name = "setprocattr",
	.head_offset = offsetof(KSU_LSM_HOOK_HEADS_TYPE, setprocattr),
	.hook_offset = offsetof(struct security_hook_list, hook.setprocattr),
	.replacement = (void *)susfs_selinux_hide_setprocattr,
};

static __nocfi noinline int
sh_call_orig_inode_setxattr(susfs_lsm_inode_setxattr_fn orig,
			    SUS_XATTR_MNT_ID_DECL struct dentry *dentry,
			    const char *name, const void *value, size_t size,
			    int flags)
{
	return orig(SUS_XATTR_MNT_ID_ARG dentry, name, value, size, flags);
}

static __nocfi noinline void
sh_call_orig_inode_post_setxattr(susfs_lsm_inode_post_setxattr_fn orig,
				 struct dentry *dentry, const char *name,
				 const void *value, size_t size, int flags)
{
	orig(dentry, name, value, size, flags);
}

static __nocfi noinline int
sh_call_orig_setprocattr(susfs_lsm_setprocattr_fn orig, const char *name,
			 void *value, size_t size)
{
	return orig(name, value, size);
}

static noinline int
susfs_selinux_hide_inode_setxattr(SUS_XATTR_MNT_ID_DECL
				  struct dentry *dentry,
				  const char *name, const void *value,
				  size_t size, int flags)
{
	susfs_lsm_inode_setxattr_fn orig =
		(susfs_lsm_inode_setxattr_fn)READ_ONCE(sh_setxattr.original);

	if (susfs_selinux_should_spoof(name, value, size)) {
		/* force parse + isec->sid = sid (the built-in helper's
		 * security_context_to_sid_force + isec update). */
		return susfs_selinux_ctx_set_inode_sid(dentry, value, size);
	}
	return orig ? sh_call_orig_inode_setxattr(orig, SUS_XATTR_MNT_ID_ARG
						  dentry, name, value, size,
						  flags)
		    : 0;
}

static noinline void
susfs_selinux_hide_inode_post_setxattr(struct dentry *dentry, const char *name,
				       const void *value, size_t size, int flags)
{
	susfs_lsm_inode_post_setxattr_fn orig =
		(susfs_lsm_inode_post_setxattr_fn)READ_ONCE(sh_post_setxattr.original);

	if (susfs_selinux_should_spoof(name, value, size))
		return;		/* the inode keeps its old label, as before */
	if (orig)
		sh_call_orig_inode_post_setxattr(orig, dentry, name, value,
						 size, flags);
}

static noinline int
susfs_selinux_hide_setprocattr(const char *name, void *value, size_t size)
{
	susfs_lsm_setprocattr_fn orig =
		(susfs_lsm_setprocattr_fn)READ_ONCE(sh_setprocattr.original);

	if (name && !strcmp(name, "current") &&
	    susfs_selinux_should_spoof("current", value, size)) {
		/* force parse + tsec->sid = sid + commit_creds (the built-in
		 * helper's tsec update), then report the byte count. */
		int rc = susfs_selinux_ctx_set_current_sid(value, size);

		if (rc)
			return rc;
		return (int)size;
	}
	return orig ? sh_call_orig_setprocattr(orig, name, value, size)
		    : -EINVAL;
}

int susfs_selinux_hide_init(void)
{
	int ret;

	/* _any: ksu_selinux_hide_running lives in the kernelsu module, and the
	 * plain lookup deliberately ignores module symbols. */
	pfn_ksu_selinux_hide_running = (bool *)find_kernel_symbol_exact_any(
		"ksu_selinux_hide_running");

	if (!susfs_selinux_hide_force) {
		SUSFS_LOGI("selinux_hide: passive mode (selinux_hide_force=0); "
			   "preserving native manager selinux_hide hooks\n");
		return 0;
	}

	ret = ksu_lsm_hook(&sh_setxattr);
	if (ret) {
		SUSFS_LOGI("selinux_hide: setxattr hook failed %d\n", ret);
		return ret;
	}
	susfs_selinux_hide_setxattr_ok = true;

	ret = ksu_lsm_hook(&sh_post_setxattr);
	if (ret) {
		SUSFS_LOGI("selinux_hide: post_setxattr hook failed %d\n", ret);
		ksu_lsm_unhook(&sh_setxattr);
		susfs_selinux_hide_setxattr_ok = false;
		return ret;
	}
	susfs_selinux_hide_post_setxattr_ok = true;

	ret = ksu_lsm_hook(&sh_setprocattr);
	if (ret) {
		SUSFS_LOGI("selinux_hide: setprocattr hook unavailable %d; "
			   "setxattr slots stay armed\n", ret);
		susfs_selinux_hide_setprocattr_ok = false;
	} else {
		susfs_selinux_hide_setprocattr_ok = true;
		SUSFS_LOGI("selinux_hide: setprocattr slot taken; displaced %pSb "
			   "(pass-through calls it)\n", sh_setprocattr.original);
	}
	SUSFS_LOGI("selinux_hide: armed (uid >= %d, force=%d, ksu flag=%s, "
		   "setprocattr=%s)\n",
		   SUSFS_SELINUX_HIDE_MIN_UID, (int)susfs_selinux_hide_force,
		   pfn_ksu_selinux_hide_running ? "found" : "missing",
		   susfs_selinux_hide_setprocattr_ok ? "on" : "off");
	/* Prototype only: selinux_ctx_test=1 logs a forced context->sid parse. */
	susfs_selinux_ctx_probe();
	return 0;
}

void susfs_selinux_hide_exit(void)
{
	if (susfs_selinux_hide_setprocattr_ok) {
		ksu_lsm_unhook(&sh_setprocattr);
		susfs_selinux_hide_setprocattr_ok = false;
	}
	if (susfs_selinux_hide_post_setxattr_ok) {
		ksu_lsm_unhook(&sh_post_setxattr);
		susfs_selinux_hide_post_setxattr_ok = false;
	}
	if (susfs_selinux_hide_setxattr_ok) {
		ksu_lsm_unhook(&sh_setxattr);
		susfs_selinux_hide_setxattr_ok = false;
	}
}
