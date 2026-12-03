// SPDX-License-Identifier: GPL-2.0-only
/*
 * susfs_ctl.c - Freestanding AArch64 supercall CLI for susfs_guard_lkm.
 *
 * Mirrors kernel/susfs_abi.h wire protocol over reboot(2):
 *   syscall(SYS_reboot, 0xDEADBEEF, 0xFAFAFAFA, cmd_id, &payload)
 * Zero libc dependency, zero dynamic relocations (static-pie freestanding).
 */

typedef unsigned long u64;
typedef unsigned int u32;
typedef unsigned char u8;
typedef long sysarg;

#define SYS_openat 56
#define SYS_close  57
#define SYS_read   63
#define SYS_write  64
#define SYS_exit   93
#define SYS_reboot 142

#define AT_FDCWD (-100)
#define O_RDONLY 0

#define KSU_INSTALL_MAGIC1 0xDEADBEEF
#define SUSFS_MAGIC        0xFAFAFAFA

#define CMD_SUSFS_ADD_SUS_PATH                   0x55550U
#define CMD_SUSFS_ADD_SUS_PATH_LOOP              0x55553U
#define CMD_SUSFS_SET_SUS_PATH_UID_FILTER        0x55554U
#define CMD_SUSFS_HIDE_SUS_MNTS_FOR_NON_SU_PROCS 0x55561U
#define CMD_SUSFS_ADD_SUS_KSTAT                  0x55570U
#define CMD_SUSFS_UPDATE_SUS_KSTAT               0x55571U
#define CMD_SUSFS_ADD_SUS_KSTAT_STATICALLY       0x55572U
#define CMD_SUSFS_SET_UNAME                      0x55590U
#define CMD_SUSFS_ENABLE_LOG                     0x555a0U
#define CMD_SUSFS_SET_CMDLINE_OR_BOOTCONFIG      0x555b0U
#define CMD_SUSFS_ADD_OPEN_REDIRECT              0x555c0U
#define CMD_SUSFS_SHOW_VERSION                   0x555e1U
#define CMD_SUSFS_SHOW_ENABLED_FEATURES          0x555e2U
#define CMD_SUSFS_SHOW_VARIANT                   0x555e3U
#define CMD_SUSFS_ENABLE_AVC_LOG_SPOOFING        0x60010U
#define CMD_SUSFS_ADD_SUS_MAP                    0x60020U
#define CMD_SUSFS_SET_PRIORITY_UID_FILTER        0x60030U

#define ERR_CMD_NOT_SUPPORTED 126

#define SUSFS_MAX_LEN_PATHNAME                256
#define SUSFS_APP_STR_BUF_SIZE                65535
#define SUSFS_FAKE_CMDLINE_OR_BOOTCONFIG_SIZE 8192
#define SUSFS_ENABLED_FEATURES_SIZE           8192
#define SUSFS_MAX_VERSION_BUFSIZE             16
#define SUSFS_MAX_VARIANT_BUFSIZE             16
#define SUSFS_NEW_UTS_LEN                     64

struct st_susfs_sus_path {
	char target_pathname[SUSFS_MAX_LEN_PATHNAME];
	int err;
};

struct st_susfs_sus_map {
	char target_pathname[SUSFS_MAX_LEN_PATHNAME];
	int err;
};

struct st_susfs_priority_uid_filter {
	char app_strings[SUSFS_APP_STR_BUF_SIZE];
	int err;
};

struct st_susfs_sus_path_uid_filter {
	char app_strings[SUSFS_APP_STR_BUF_SIZE];
	int err;
};

struct st_susfs_sus_kstat {
	int is_statically;
	unsigned long target_ino;
	char target_pathname[SUSFS_MAX_LEN_PATHNAME];
	unsigned long spoofed_ino;
	unsigned long spoofed_dev;
	unsigned int spoofed_nlink;
	long long spoofed_size;
	long spoofed_atime_tv_sec;
	unsigned long spoofed_atime_tv_nsec;
	long spoofed_mtime_tv_sec;
	unsigned long spoofed_mtime_tv_nsec;
	long spoofed_ctime_tv_sec;
	unsigned long spoofed_ctime_tv_nsec;
	long long spoofed_blocks;
	long spoofed_blksize;
	int flags;
	int err;
};

struct st_susfs_uname {
	char release[SUSFS_NEW_UTS_LEN + 1];
	char version[SUSFS_NEW_UTS_LEN + 1];
	int err;
};

struct st_susfs_log {
	_Bool enabled;
	int err;
};

struct st_susfs_avc_log_spoofing {
	_Bool enabled;
	int err;
};

struct st_susfs_hide_sus_mnts_for_non_su_procs {
	_Bool enabled;
	int err;
};

struct st_susfs_open_redirect {
	char target_pathname[SUSFS_MAX_LEN_PATHNAME];
	char redirected_pathname[SUSFS_MAX_LEN_PATHNAME];
	int uid_scheme;
	int err;
};

struct st_susfs_spoof_cmdline_or_bootconfig {
	char fake_cmdline_or_bootconfig[SUSFS_FAKE_CMDLINE_OR_BOOTCONFIG_SIZE];
	int err;
};

struct st_susfs_version {
	char susfs_version[SUSFS_MAX_VERSION_BUFSIZE];
	int err;
};

struct st_susfs_variant {
	char susfs_variant[SUSFS_MAX_VARIANT_BUFSIZE];
	int err;
};

struct st_susfs_enabled_features {
	char enabled_features[SUSFS_ENABLED_FEATURES_SIZE];
	int err;
};

#define ABI_CHECK(T, sz, off) \
	_Static_assert(sizeof(struct T) == (sz), #T " size mismatch"); \
	_Static_assert(__builtin_offsetof(struct T, err) == (off), #T ".err offset mismatch")

ABI_CHECK(st_susfs_sus_path, 260, 256);
ABI_CHECK(st_susfs_sus_map, 260, 256);
ABI_CHECK(st_susfs_sus_path_uid_filter, 65540, 65536);
ABI_CHECK(st_susfs_priority_uid_filter, 65540, 65536);
ABI_CHECK(st_susfs_sus_kstat, 376, 372);
ABI_CHECK(st_susfs_uname, 136, 132);
ABI_CHECK(st_susfs_log, 8, 4);
ABI_CHECK(st_susfs_avc_log_spoofing, 8, 4);
ABI_CHECK(st_susfs_hide_sus_mnts_for_non_su_procs, 8, 4);
ABI_CHECK(st_susfs_open_redirect, 520, 516);
ABI_CHECK(st_susfs_spoof_cmdline_or_bootconfig, 8196, 8192);
ABI_CHECK(st_susfs_version, 20, 16);
ABI_CHECK(st_susfs_variant, 20, 16);
ABI_CHECK(st_susfs_enabled_features, 8196, 8192);

static union {
	struct st_susfs_sus_path path;
	struct st_susfs_sus_map map;
	struct st_susfs_sus_path_uid_filter path_uid;
	struct st_susfs_priority_uid_filter prio_uid;
	struct st_susfs_sus_kstat kstat;
	struct st_susfs_uname uname;
	struct st_susfs_log log;
	struct st_susfs_avc_log_spoofing avc;
	struct st_susfs_hide_sus_mnts_for_non_su_procs hide_mnts;
	struct st_susfs_open_redirect redir;
	struct st_susfs_spoof_cmdline_or_bootconfig bootcfg;
	struct st_susfs_version ver;
	struct st_susfs_variant var;
	struct st_susfs_enabled_features feat;
} g_payload;

static sysarg sys6(sysarg n, sysarg a, sysarg b, sysarg c, sysarg d, sysarg e, sysarg f)
{
	register sysarg x0 __asm__("x0") = a;
	register sysarg x1 __asm__("x1") = b;
	register sysarg x2 __asm__("x2") = c;
	register sysarg x3 __asm__("x3") = d;
	register sysarg x4 __asm__("x4") = e;
	register sysarg x5 __asm__("x5") = f;
	register sysarg x8 __asm__("x8") = n;

	__asm__ volatile("svc #0"
			 : "+r"(x0)
			 : "r"(x8), "r"(x1), "r"(x2), "r"(x3), "r"(x4), "r"(x5)
			 : "memory", "cc");
	return x0;
}

static void mem_zero(void *ptr, u64 len)
{
	u8 *p = (u8 *)ptr;
	u64 i;

	for (i = 0; i < len; i++) {
		p[i] = 0;
		__asm__ volatile("" ::: "memory");
	}
}

static u64 str_len(const char *s)
{
	u64 n = 0;
	while (s && s[n])
		n++;
	return n;
}

static int str_eq(const char *a, const char *b)
{
	while (*a && *b && *a == *b) {
		a++;
		b++;
	}
	return *a == *b;
}

static int str_copy(char *dst, u64 cap, const char *src)
{
	u64 n = str_len(src);
	u64 i;

	if (!cap || n >= cap)
		return -1;
	for (i = 0; i < n; i++)
		dst[i] = src[i];
	dst[n] = '\0';
	return 0;
}

static void write_fd(int fd, const char *s, u64 len)
{
	u64 off = 0;
	while (off < len) {
		sysarg r = sys6(SYS_write, fd, (sysarg)(s + off), (sysarg)(len - off), 0, 0, 0);
		if (r <= 0)
			break;
		off += (u64)r;
	}
}

static void put_s(int fd, const char *s)
{
	write_fd(fd, s, str_len(s));
}

static void put_s_nl(int fd, const char *s)
{
	put_s(fd, s);
	write_fd(fd, "\n", 1);
}

static void put_i64(int fd, long v)
{
	char buf[32];
	int pos = 0;
	u64 uv;

	if (v < 0) {
		write_fd(fd, "-", 1);
		uv = (u64)(-(v + 1)) + 1;
	} else {
		uv = (u64)v;
	}
	if (uv == 0) {
		write_fd(fd, "0", 1);
		return;
	}
	while (uv && pos < (int)sizeof(buf)) {
		buf[pos++] = (char)('0' + (uv % 10));
		uv /= 10;
	}
	while (pos > 0) {
		pos--;
		write_fd(fd, &buf[pos], 1);
	}
}

static int parse_bool(const char *s, _Bool *out)
{
	if (str_eq(s, "1") || str_eq(s, "true") || str_eq(s, "on") || str_eq(s, "yes") || str_eq(s, "y")) {
		*out = 1;
		return 0;
	}
	if (str_eq(s, "0") || str_eq(s, "false") || str_eq(s, "off") || str_eq(s, "no") || str_eq(s, "n")) {
		*out = 0;
		return 0;
	}
	return -1;
}

static int parse_uid_scheme(const char *s, int *out)
{
	if (str_eq(s, "0") || str_eq(s, "UID_NON_APP_PROC") || str_eq(s, "non_app")) {
		*out = 0;
		return 0;
	}
	if (str_eq(s, "1") || str_eq(s, "UID_ROOT_PROC_EXCEPT_SU_PROC") || str_eq(s, "root_except_su")) {
		*out = 1;
		return 0;
	}
	if (str_eq(s, "2") || str_eq(s, "UID_NON_SU_PROC") || str_eq(s, "non_su")) {
		*out = 2;
		return 0;
	}
	if (str_eq(s, "3") || str_eq(s, "UID_UMOUNTED_APP_PROC") || str_eq(s, "umounted_app")) {
		*out = 3;
		return 0;
	}
	if (str_eq(s, "4") || str_eq(s, "UID_UMOUNTED_PROC") || str_eq(s, "umounted")) {
		*out = 4;
		return 0;
	}
	return -1;
}

static int read_file_into(const char *path, char *dst, u64 cap)
{
	sysarg fd = sys6(SYS_openat, AT_FDCWD, (sysarg)path, O_RDONLY, 0, 0, 0);
	u64 total = 0;

	if (fd < 0)
		return -1;
	while (total + 1 < cap) {
		sysarg r = sys6(SYS_read, fd, (sysarg)(dst + total), (sysarg)(cap - 1 - total), 0, 0, 0);
		if (r <= 0)
			break;
		total += (u64)r;
	}
	sys6(SYS_close, fd, 0, 0, 0, 0, 0);
	while (total > 0 && (dst[total - 1] == '\n' || dst[total - 1] == '\r'))
		total--;
	dst[total] = '\0';
	return 0;
}

static int do_supercall(u32 cmd, void *payload, int *err_field)
{
	sysarg rc;

	*err_field = ERR_CMD_NOT_SUPPORTED;
	rc = sys6(SYS_reboot, (sysarg)(u32)KSU_INSTALL_MAGIC1, (sysarg)(u32)SUSFS_MAGIC,
		  (sysarg)cmd, (sysarg)payload, 0, 0);
	if (*err_field == ERR_CMD_NOT_SUPPORTED) {
		if (rc < 0)
			put_s_nl(2, "susfs_ctl: supercall not supported or susfs not loaded");
		else
			put_s_nl(2, "susfs_ctl: command not supported by kernel");
		return 2;
	}
	if (*err_field != 0) {
		put_s(2, "susfs_ctl: kernel err=");
		put_i64(2, *err_field);
		put_s(2, "\n");
		return 1;
	}
	return 0;
}

static void print_usage(void)
{
	put_s(2,
	      "usage: susfs_ctl <command> [args...]\n"
	      "  version\n"
	      "  variant\n"
	      "  features\n"
	      "  hide-mounts <0|1>\n"
	      "  avc-spoof <0|1>\n"
	      "  log <0|1>\n"
	      "  uname <release> <version>\n"
	      "  bootconfig <value|@file>\n"
	      "  add-path <path>\n"
	      "  add-path-loop <path>\n"
	      "  path-uid-filter <pkg1,pkg2,...>\n"
	      "  priority-uid-filter <pkg1,pkg2,...>\n"
	      "  add-map <path>\n"
	      "  add-kstat <path>\n"
	      "  update-kstat <path>\n"
	      "  open-redirect <target> <redirected> [uid_scheme]\n");
}

int ctl_main(long argc, char **argv)
{
	const char *cmd;
	int rc;

	if (argc < 2 || !argv[1]) {
		print_usage();
		return 1;
	}
	cmd = argv[1];
	mem_zero(&g_payload, sizeof(g_payload));

	if (str_eq(cmd, "version")) {
		rc = do_supercall(CMD_SUSFS_SHOW_VERSION, &g_payload.ver, &g_payload.ver.err);
		if (rc == 0)
			put_s_nl(1, g_payload.ver.susfs_version);
		return rc;
	}
	if (str_eq(cmd, "variant")) {
		rc = do_supercall(CMD_SUSFS_SHOW_VARIANT, &g_payload.var, &g_payload.var.err);
		if (rc == 0)
			put_s_nl(1, g_payload.var.susfs_variant);
		return rc;
	}
	if (str_eq(cmd, "features")) {
		rc = do_supercall(CMD_SUSFS_SHOW_ENABLED_FEATURES, &g_payload.feat, &g_payload.feat.err);
		if (rc == 0)
			put_s_nl(1, g_payload.feat.enabled_features);
		return rc;
	}
	if (str_eq(cmd, "hide-mounts")) {
		if (argc < 3 || parse_bool(argv[2], &g_payload.hide_mnts.enabled) != 0) {
			print_usage();
			return 1;
		}
		return do_supercall(CMD_SUSFS_HIDE_SUS_MNTS_FOR_NON_SU_PROCS,
				    &g_payload.hide_mnts, &g_payload.hide_mnts.err);
	}
	if (str_eq(cmd, "avc-spoof")) {
		if (argc < 3 || parse_bool(argv[2], &g_payload.avc.enabled) != 0) {
			print_usage();
			return 1;
		}
		return do_supercall(CMD_SUSFS_ENABLE_AVC_LOG_SPOOFING,
				    &g_payload.avc, &g_payload.avc.err);
	}
	if (str_eq(cmd, "log")) {
		if (argc < 3 || parse_bool(argv[2], &g_payload.log.enabled) != 0) {
			print_usage();
			return 1;
		}
		return do_supercall(CMD_SUSFS_ENABLE_LOG, &g_payload.log, &g_payload.log.err);
	}
	if (str_eq(cmd, "uname")) {
		if (argc < 4) {
			print_usage();
			return 1;
		}
		if (str_copy(g_payload.uname.release, sizeof(g_payload.uname.release), argv[2]) != 0 ||
		    str_copy(g_payload.uname.version, sizeof(g_payload.uname.version), argv[3]) != 0) {
			put_s_nl(2, "susfs_ctl: uname string too long (max 64)");
			return 1;
		}
		return do_supercall(CMD_SUSFS_SET_UNAME, &g_payload.uname, &g_payload.uname.err);
	}
	if (str_eq(cmd, "bootconfig")) {
		if (argc < 3) {
			print_usage();
			return 1;
		}
		if (argv[2][0] == '@' && argv[2][1]) {
			if (read_file_into(argv[2] + 1, g_payload.bootcfg.fake_cmdline_or_bootconfig,
					   sizeof(g_payload.bootcfg.fake_cmdline_or_bootconfig)) != 0) {
				put_s_nl(2, "susfs_ctl: failed to read bootconfig file");
				return 1;
			}
		} else if (str_copy(g_payload.bootcfg.fake_cmdline_or_bootconfig,
				    sizeof(g_payload.bootcfg.fake_cmdline_or_bootconfig),
				    argv[2]) != 0) {
			put_s_nl(2, "susfs_ctl: bootconfig string too long (max 8191)");
			return 1;
		}
		return do_supercall(CMD_SUSFS_SET_CMDLINE_OR_BOOTCONFIG,
				    &g_payload.bootcfg, &g_payload.bootcfg.err);
	}
	if (str_eq(cmd, "add-path") || str_eq(cmd, "add-path-loop")) {
		u32 cid = str_eq(cmd, "add-path-loop") ?
			  CMD_SUSFS_ADD_SUS_PATH_LOOP : CMD_SUSFS_ADD_SUS_PATH;
		if (argc < 3 ||
		    str_copy(g_payload.path.target_pathname,
			     sizeof(g_payload.path.target_pathname), argv[2]) != 0) {
			put_s_nl(2, "susfs_ctl: invalid or oversized path");
			return 1;
		}
		return do_supercall(cid, &g_payload.path, &g_payload.path.err);
	}
	if (str_eq(cmd, "path-uid-filter")) {
		if (argc < 3 ||
		    str_copy(g_payload.path_uid.app_strings,
			     sizeof(g_payload.path_uid.app_strings), argv[2]) != 0) {
			put_s_nl(2, "susfs_ctl: invalid or oversized package list");
			return 1;
		}
		return do_supercall(CMD_SUSFS_SET_SUS_PATH_UID_FILTER,
				    &g_payload.path_uid, &g_payload.path_uid.err);
	}
	if (str_eq(cmd, "priority-uid-filter")) {
		if (argc < 3 ||
		    str_copy(g_payload.prio_uid.app_strings,
			     sizeof(g_payload.prio_uid.app_strings), argv[2]) != 0) {
			put_s_nl(2, "susfs_ctl: invalid or oversized package list");
			return 1;
		}
		return do_supercall(CMD_SUSFS_SET_PRIORITY_UID_FILTER,
				    &g_payload.prio_uid, &g_payload.prio_uid.err);
	}
	if (str_eq(cmd, "add-map")) {
		if (argc < 3 ||
		    str_copy(g_payload.map.target_pathname,
			     sizeof(g_payload.map.target_pathname), argv[2]) != 0) {
			put_s_nl(2, "susfs_ctl: invalid or oversized path");
			return 1;
		}
		return do_supercall(CMD_SUSFS_ADD_SUS_MAP, &g_payload.map, &g_payload.map.err);
	}
	if (str_eq(cmd, "add-kstat") || str_eq(cmd, "update-kstat")) {
		u32 cid = str_eq(cmd, "update-kstat") ?
			  CMD_SUSFS_UPDATE_SUS_KSTAT : CMD_SUSFS_ADD_SUS_KSTAT;
		if (argc < 3 ||
		    str_copy(g_payload.kstat.target_pathname,
			     sizeof(g_payload.kstat.target_pathname), argv[2]) != 0) {
			put_s_nl(2, "susfs_ctl: invalid or oversized path");
			return 1;
		}
		return do_supercall(cid, &g_payload.kstat, &g_payload.kstat.err);
	}
	if (str_eq(cmd, "open-redirect")) {
		int scheme = 0;
		if (argc < 4) {
			print_usage();
			return 1;
		}
		if (argc >= 5 && parse_uid_scheme(argv[4], &scheme) != 0) {
			put_s_nl(2, "susfs_ctl: invalid uid_scheme (use 0..4)");
			return 1;
		}
		if (str_copy(g_payload.redir.target_pathname,
			     sizeof(g_payload.redir.target_pathname), argv[2]) != 0 ||
		    str_copy(g_payload.redir.redirected_pathname,
			     sizeof(g_payload.redir.redirected_pathname), argv[3]) != 0) {
			put_s_nl(2, "susfs_ctl: open-redirect path too long (max 255)");
			return 1;
		}
		g_payload.redir.uid_scheme = scheme;
		return do_supercall(CMD_SUSFS_ADD_OPEN_REDIRECT,
				    &g_payload.redir, &g_payload.redir.err);
	}

	print_usage();
	return 1;
}

__asm__(
".text\n"
".global _start\n"
".type _start,%function\n"
"_start:\n"
"	mov	x29, #0\n"
"	ldr	x0, [sp]\n"
"	add	x1, sp, #8\n"
"	bl	ctl_main\n"
"	mov	x8, #93\n"
"	svc	#0\n"
);
