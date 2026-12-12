// SusFS LKM WebUI — Loader-Only MD3 Interface

const MODDIR = '/data/adb/modules/susfs_guard_lkm';
const UPDDIR = '/data/adb/modules_update/susfs_guard_lkm';
const LEGACY_CFGDIR = '/data/adb/susfs_lkm';
const EARLY_HOOK = '/data/adb/post-fs-data.d/00-susfs-guard-lkm.sh';

/* ---- SVG Icons (Material Symbols Rounded) ---- */
customElements.define('md-icon', class extends HTMLElement {});
const ICON_PATHS = {
    memory: 'M360-400v-160q0-17 11.5-28.5T400-600h160q17 0 28.5 11.5T600-560v160q0 17-11.5 28.5T560-360H400q-17 0-28.5-11.5T360-400Zm80-40h80v-80h-80v80Zm-80 280v-40h-80q-33 0-56.5-23.5T200-280v-80h-40q-17 0-28.5-11.5T120-400q0-17 11.5-28.5T160-440h40v-80h-40q-17 0-28.5-11.5T120-560q0-17 11.5-28.5T160-600h40v-80q0-33 23.5-56.5T280-760h80v-40q0-17 11.5-28.5T400-840q17 0 28.5 11.5T440-800v40h80v-40q0-17 11.5-28.5T560-840q17 0 28.5 11.5T600-800v40h80q33 0 56.5 23.5T760-680v80h40q17 0 28.5 11.5T840-560q0 17-11.5 28.5T800-520h-40v80h40q17 0 28.5 11.5T840-400q0 17-11.5 28.5T800-360h-40v80q0 33-23.5 56.5T680-200h-80v40q0 17-11.5 28.5T560-120q-17 0-28.5-11.5T520-160v-40h-80v40q0 17-11.5 28.5T400-120q-17 0-28.5-11.5T360-160Zm320-120v-400H280v400h400ZM480-480Z',
    settings: 'M433-80q-27 0-46.5-18T363-142l-9-66q-13-5-24.5-12T307-235l-62 26q-25 11-50 2t-39-32l-47-82q-14-23-8-49t27-43l53-40q-1-7-1-13.5v-27q0-6.5 1-13.5l-53-40q-21-17-27-43t8-49l47-82q14-23 39-32t50 2l62 26q11-8 23-15t24-12l9-66q4-26 23.5-44t46.5-18h94q27 0 46.5 18t23.5 44l9 66q13 5 24.5 12t22.5 15l62-26q25-11 50-2t39 32l47 82q14 23 8 49t-27 43l-53 40q1 7 1 13.5v27q0 6.5-2 13.5l53 40q21 17 27 43t-8 49l-48 82q-14 23-39 32t-50-2l-60-26q-11 8-23 15t-24 12l-9 66q-4 26-23.5 44T527-80h-94Zm49-260q58 0 99-41t41-99q0-58-41-99t-99-41q-59 0-99.5 41T342-480q0 58 40.5 99t99.5 41Zm-2-140Z',
    settings_suggest: 'm697-696-56-26q-12-5-12-18t12-18l56-26 26-56q5-12 18-12t18 12l26 56 56 26q12 5 12 18t-12 18l-56 26-26 56q-5 12-18 12t-18-12l-26-56Zm92 308-49-23q-6-3-6-9t6-9l49-23 23-49q3-6 9-6t9 6l23 49 49 23q6 3 6 9t-6 9l-49 23-23 49q-3 6-9 6t-9-6l-23-49ZM336-80q-15 0-26-10t-13-25l-8-59q-7-3-15-8t-13-10l-55 24q-14 6-28.5 1.5T155-185L91-297q-8-14-4.5-28.5T102-349l47-35v-32l-47-35q-12-9-15.5-23.5T91-503l64-112q8-14 22.5-18.5T206-632l55 24q5-5 13-10t15-8l8-59q2-15 13-25t26-10h130q15 0 26 10t13 25l8 59q7 3 15 8t13 10l55-24q14-6 28.5-1.5T647-615l64 112q8 14 4.5 28.5T700-451l-47 35v32l47 35q12 9 15.5 23.5T711-297l-64 112q-8 14-22.5 18.5T596-168l-55-24q-5 5-13 10t-15 8l-8 59q-2 15-13 25t-26 10H336Zm150-235q35-35 35-85t-35-85q-35-35-85-35t-85 35q-35 35-35 85t35 85q35 35 85 35t85-35Z',
    shield: 'M467-85q-6-1-12-3-135-45-215-166.5T160-516v-189q0-25 14.5-45t37.5-29l240-90q14-5 28-5t28 5l240 90q23 9 37.5 29t14.5 45v189q0 140-80 261.5T505-88q-6 2-12 3t-13 1q-7 0-13-1Zm13-79q104-33 172-132t68-220v-189l-240-90-240 90v189q0 121 68 220t172 132Zm0-316Z',
    link_off: 'm770-302-60-62q40-11 65-42.5t25-73.5q0-50-35-85t-85-35H520v-80h160q83 0 141.5 58.5T880-480q0 57-29.5 105T770-302ZM634-440l-80-80h86v80h-6ZM792-56 56-792l56-56 736 736-56 56ZM440-280H280q-83 0-141.5-58.5T80-480q0-69 42-123t108-71l74 74h-24q-50 0-85 35t-35 85q0 50 35 85t85 35h160v80ZM320-440v-80h65l79 80H320Z',
    refresh: 'M480-160q-134 0-227-93t-93-227q0-134 93-227t227-93q69 0 132 28.5T720-690v-70q0-17 11.5-28.5T760-800q17 0 28.5 11.5T800-760v200q0 17-11.5 28.5T760-520H560q-17 0-28.5-11.5T520-560q0-17 11.5-28.5T560-600h128q-32-56-87.5-88T480-720q-100 0-170 70t-70 170q0 100 70 170t170 70q68 0 124.5-34.5T692-367q8-14 22.5-19.5t29.5-.5q16 5 23 21t-1 30q-41 80-117 128t-169 48Z',
    check_circle: 'm424-408-86-86q-11-11-28-11t-28 11q-11 11-11 28t11 28l114 114q12 12 28 12t28-12l226-226q11-11 11-28t-11-28q-11-11-28-11t-28 11L424-408Zm56 328q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z',
    error: 'M508.5-291.5Q520-303 520-320t-11.5-28.5Q497-360 480-360t-28.5 11.5Q440-337 440-320t11.5 28.5Q463-280 480-280t28.5-11.5Zm0-160Q520-463 520-480v-160q0-17-11.5-28.5T480-680q-17 0-28.5 11.5T440-640v160q0 17 11.5 28.5T480-440q17 0 28.5-11.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z',
    info: 'M440-280h80v-240h-80v240Zm40-320q17 0 28.5-11.5T520-640q0-17-11.5-28.5T480-680q-17 0-28.5 11.5T440-640q0 17 11.5 28.5T480-600Zm0 520q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z',
    arrow_drop_down: 'M480-360 280-560h400L480-360Z',
    history: 'M480-120q-138 0-240.5-91.5T122-440h82q14 104 92.5 172T480-200q117 0 198.5-81.5T760-480q0-117-81.5-198.5T480-760q-69 0-129 32t-101 88h110v80H120v-240h80v94q51-64 124.5-99T480-840q75 0 140.5 28.5t114 77q48.5 48.5 77 114T840-480q0 75-28.5 140.5t-77 114q-48.5 48.5-114 77T480-120Zm112-192L440-464v-216h80v184l128 128-56 56Z',
    download: 'M480-320 280-520l56-58 104 104v-326h80v326l104-104 56 58-200 200ZM240-160q-33 0-56.5-23.5T160-240v-120h80v120h480v-120h80v120q0 33-23.5 56.5T720-160H240Z',
    restart_alt: 'M440-122q-121-15-200.5-105.5T160-440q0-66 26-126.5T260-672l57 57q-38 34-57.5 79T240-440q0 88 56 155.5T440-202v80Zm80 0v-80q87-16 143.5-83T720-440q0-100-70-170t-170-70h-3l44 44-56 56-140-140 140-140 56 56-44 44h3q134 0 227 93t93 227q0 121-79.5 211.5T520-122Z',
    chevron_right: 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z'
};

function setIcon(icon, name) {
    if (!icon) return;
    const d = ICON_PATHS[name];
    if (!d) return;
    icon.dataset.icon = name;
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = `<svg viewBox="0 -960 960 960" aria-hidden="true"><path d="${d}"/></svg>`;
}

function applyIcons() {
    document.querySelectorAll('md-icon').forEach(icon => {
        const name = icon.dataset.icon || (icon.textContent ? icon.textContent.trim() : '');
        if (name) setIcon(icon, name);
    });
}

/* ---- Material You Palette Engine ---- */
const _PALETTE_ROLES = {
    light: {
        primary: ['primary', 40, 0.85], onPrimary: ['primary', 100, 0.0],
        primaryContainer: ['primary', 90, 0.55], onPrimaryContainer: ['primary', 10, 0.75],
        secondaryContainer: ['secondary', 90, 0.42], onSecondaryContainer: ['secondary', 14, 0.75],
        surface: ['neutral', 98, 0.40], background: ['neutral', 94, 0.65],
        surfaceContainer: ['neutral', 90, 0.35], surfaceContainerHigh: ['neutral', 87, 0.45],
        surfaceContainerHighest: ['neutral', 84, 0.55], onSurface: ['neutral', 10, 0.80],
        onSurfaceVariant: ['neutralVariant', 30, 0.16], outline: ['neutralVariant', 50, 0.20],
        error: ['error', 40, 0.85], onError: ['error', 100, 0.0],
        errorContainer: ['error', 90, 0.55], onErrorContainer: ['error', 10, 0.75],
    },
    dark: {
        primary: ['primary', 80, 0.55], onPrimary: ['primary', 20, 0.65],
        primaryContainer: ['primary', 30, 0.65], onPrimaryContainer: ['primary', 90, 0.45],
        secondaryContainer: ['secondary', 24, 0.50], onSecondaryContainer: ['secondary', 88, 0.35],
        surface: ['neutral', 10, 0.60], background: ['neutral', 6, 0.90],
        surfaceContainer: ['neutral', 12, 0.60], surfaceContainerHigh: ['neutral', 17, 0.60],
        surfaceContainerHighest: ['neutral', 22, 0.60], onSurface: ['neutral', 90, 0.06],
        onSurfaceVariant: ['neutralVariant', 75, 0.16], outline: ['neutralVariant', 60, 0.20],
        error: ['error', 75, 0.95], onError: ['error', 20, 0.65],
        errorContainer: ['error', 30, 0.75], onErrorContainer: ['error', 90, 0.45],
    }
};
_PALETTE_ROLES.amoled = Object.assign({}, _PALETTE_ROLES.dark, {
    surface: ['neutral', 0, 0], background: ['neutral', 0, 0],
    surfaceContainer: ['neutral', 5, 0.08], surfaceContainerHigh: ['neutral', 9, 0.12],
    surfaceContainerHighest: ['neutral', 13, 0.16],
});
const _PALETTE_HUES = { primary: 0, secondary: -4, neutral: 8, neutralVariant: 8, error: 4 };

function hexToHSL(hex) {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
        else if (max === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h /= 6;
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToHex(h, s, l) {
    l /= 100;
    const a = s * Math.min(l, 1 - l) / 100;
    const f = n => {
        const k = (n + h / 30) % 12;
        const c = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
        return Math.round(255 * c).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
}

function _tone(h, s, tone) {
    const t = tone / 100;
    const sat = Math.min(1, s * Math.pow(Math.sin(Math.PI * t), 0.9));
    return hslToHex(h * 360, sat * 100, tone);
}

function computePalette(seedHex, scheme) {
    const { h: seedH, s: seedS } = hexToHSL(seedHex);
    const seedHue = seedH / 360, seedSat = seedS / 100;
    const roles = _PALETTE_ROLES[scheme] || _PALETTE_ROLES.light;
    const out = {};
    for (const [role, [pal, tone, chroma]] of Object.entries(roles)) {
        const h = pal === 'error' ? 4 / 360 : (seedHue + _PALETTE_HUES[pal] / 360 + 1) % 1;
        const s = pal === 'error' ? chroma : seedSat * chroma;
        out['--md-sys-color-' + role.replace(/[A-Z]/g, c => '-' + c.toLowerCase())] = _tone(h, s, tone);
    }
    return out;
}

const COLOR_PRESETS = ['#6750a4', '#0061a4', '#006a60', '#386a20', '#984061', '#9c4146', '#7d5260', '#4f5d2f'];
let activeTheme = localStorage.getItem('susfs_theme') || 'system';
let isMaterial = localStorage.getItem('susfs_material') !== 'false';
let customColor = localStorage.getItem('susfs_custom_color') || '#6750a4';
let _monetSeed = localStorage.getItem('susfs_seed_cache') || null;
let _lastPrimary = null;

// Clean obsolete feature-editor keys from previous WebUI versions
['susfs_feat_scope', 'susfs_params_scope', 'susfs_mgr_profile', 'susfs_last_mgr_bootcfg', 'susfs_last_mgr_bootcfg_txt'].forEach(k => localStorage.removeItem(k));

function resolveScheme() {
    if (activeTheme === 'light' || activeTheme === 'dark' || activeTheme === 'amoled') return activeTheme;
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function normalizeColor(v) {
    if (!v) return null;
    v = v.trim();
    if (/^#[0-9a-f]{8}$/i.test(v)) return v.slice(0, 7);
    if (/^#[0-9a-f]{6}$/i.test(v)) return v;
    return null;
}

function readManagerPrimary() {
    for (const el of [document.documentElement, document.body]) {
        if (!el) continue;
        const cs = getComputedStyle(el);
        const p = normalizeColor(cs.getPropertyValue('--primary')) || normalizeColor(cs.getPropertyValue('--md-sys-color-primary'));
        if (p && p.toLowerCase() !== '#6750a4' && p !== _lastPrimary) {
            const { s } = hexToHSL(p);
            if (s >= 10) return p;
        }
    }
    return null;
}

const reducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function runThemeTransition(originEl, fn) {
    if (reducedMotion() || typeof document.startViewTransition !== 'function') {
        fn();
        return;
    }
    const rect = originEl?.getBoundingClientRect ? originEl.getBoundingClientRect() : null;
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const root = document.documentElement;
    root.style.setProperty('--vt-x', `${x}px`);
    root.style.setProperty('--vt-y', `${y}px`);
    root.style.setProperty('--vt-r', `${r}px`);
    document.startViewTransition(fn);
}

function kickAnim(el, keyframes, duration = 420, easing = 'cubic-bezier(0.38, 1.21, 0.22, 1)') {
    if (!el || reducedMotion() || typeof el.animate !== 'function') return;
    try { el.animate(keyframes, { duration, easing }); } catch (_) {}
}

function setupM3EPress() {
    let active = null, downAt = 0, releaseTimer = 0;
    const release = () => {
        if (!active) return;
        const el = active;
        const left = Math.max(0, 140 - (performance.now() - downAt));
        clearTimeout(releaseTimer);
        releaseTimer = setTimeout(() => el.classList.remove('is-pressed'), left);
        active = null;
    };
    document.addEventListener('pointerdown', (e) => {
        const el = e.target.closest?.('.st');
        if (!el || el.disabled) return;
        if (active && active !== el) active.classList.remove('is-pressed');
        clearTimeout(releaseTimer);
        const w = el.offsetWidth || 120;
        el.style.setProperty('--ps', Math.max(0.94, 1 - 10 / w).toFixed(4));
        el.classList.add('is-pressed');
        active = el;
        downAt = performance.now();
    }, { passive: true });
    ['pointerup', 'pointercancel'].forEach(ev => document.addEventListener(ev, release, { passive: true }));
    document.addEventListener('pointerleave', (e) => { if (active && e.target === document.documentElement) release(); }, { passive: true });
}

function applyAppearance() {
    const root = document.documentElement;
    const scheme = resolveScheme();
    root.setAttribute('data-theme', activeTheme);
    root.setAttribute('data-scheme', scheme);
    let seed = customColor;
    if (isMaterial) seed = readManagerPrimary() || _monetSeed || '#6750a4';
    const pal = computePalette(seed, scheme);
    _lastPrimary = pal['--md-sys-color-primary'];
    for (const [k, v] of Object.entries(pal)) root.style.setProperty(k, v);
    if (!isMaterial) root.style.setProperty('--nm-custom-color', customColor);
    else root.style.removeProperty('--nm-custom-color');
    const sc = pal['--md-sys-color-surface-container'];
    if (sc) {
        const r = parseInt(sc.slice(1, 3), 16), g = parseInt(sc.slice(3, 5), 16), b = parseInt(sc.slice(5, 7), 16);
        root.style.setProperty('--nm-nav-background', `rgba(${r}, ${g}, ${b}, ${scheme === 'amoled' ? 0.82 : 0.78})`);
    }
}
applyAppearance();

/* ---- Shell Execution ---- */
let cbSeq = 0;
function execCmd(cmd) {
    return new Promise((resolve, reject) => {
        if (!window.ksu || typeof window.ksu.exec !== 'function') {
            reject(new Error('NO_KSU'));
            return;
        }
        const cbName = '__susfsCb_' + (++cbSeq) + '_' + Date.now();
        let done = false;
        const timer = setTimeout(() => {
            if (done) return;
            done = true;
            delete window[cbName];
            reject(new Error('TIMEOUT'));
        }, 15000);
        window[cbName] = (errno, stdout, stderr) => {
            if (done) return;
            done = true;
            clearTimeout(timer);
            delete window[cbName];
            resolve({ code: Number(errno), stdout: stdout == null ? '' : String(stdout), stderr: stderr == null ? '' : String(stderr) });
        };
        try {
            window.ksu.exec(cmd, '{}', cbName);
        } catch (e) {
            try {
                const out = window.ksu.exec(cmd);
                if (!done) {
                    done = true;
                    clearTimeout(timer);
                    delete window[cbName];
                    resolve({ code: 0, stdout: out == null ? '' : String(out), stderr: '' });
                }
            } catch (e2) {
                if (!done) {
                    done = true;
                    clearTimeout(timer);
                    delete window[cbName];
                    reject(e2);
                }
            }
        }
    });
}

async function runShell(cmd) {
    const r = await execCmd(cmd);
    if (r.code !== 0) throw new Error(r.stderr || r.stdout || ('rc=' + r.code));
    return r;
}

/* ---- Dictionaries ---- */
const I18N = {
    en: {
        nav_home: 'Home', nav_loader: 'Loader', nav_options: 'Options',
        lbl_driver: 'Driver & Module', lbl_kernel_kmi: 'Kernel & KMI',
        lbl_stealth: 'Stealth & Probe Map',
        loader_controls: 'Loader & KMI',
        early_load_title: 'Early Load', early_load_desc: 'Load before Zygote via post-fs-data (reboot)',
        kmi_override_title: 'KMI Override', kmi_override_desc: 'Keep Auto unless custom kernel needs manual KMI',
        btn_probe: 'Rebuild Probe Map (-P)', btn_copy_diag: 'Copy Diagnostics',
        appearance: 'Appearance', language: 'Language', language_desc: 'Auto or manual UI language',
        theme_mode: 'Theme', theme_desc: 'System, Light, Dark, or AMOLED',
        material_you: 'Material You', material_you_desc: 'Use system wallpaper palette',
        custom_color: 'Custom Color', custom_color_desc: 'Pick interface accent color',
        cleanup_section: 'Legacy Rules Cleanup', btn_clear_legacy: 'Clear Old WebUI Rules',
        btn_custom_hsv: 'Advanced', done: 'Done', cancel: 'Cancel', copy: 'Copy',
        no_ksu: 'KernelSU WebUI API unavailable. Open inside your root manager.',
        reboot_title: 'Reboot Required',
        pending_reboot: 'Changes staged — reboot to apply.',
        btn_reboot: 'Reboot', btn_reboot_now: 'Reboot Now',
        reboot_confirm_title: 'Reboot Device?',
        reboot_confirm_desc: 'Restart Android now to apply staged module updates and boot settings.',
        btn_changelog: 'Changelog', btn_install: 'Install', btn_install_now: 'Download & Install',
        btn_copy_link: 'Copy Link', cl_dialog_title: 'Changelog', upd_dialog_title: 'Module Update',
        upd_avail: 'Update available', upd_empty: 'Changelog unavailable offline.',
        upd_downloading: 'Downloading update ZIP...', upd_installing: 'Installing via root manager...',
        upd_done: 'Installed! Reboot to activate.', upd_fail: 'Could not download or install automatically.',
        legacy_cleaned: 'Old WebUI rules cleared — reboot to reset kernel state.',
        state_early: 'Early Loaded', state_active: 'Active', state_builtin: 'Built-in',
        state_failed: 'Failed', state_wait: 'Not Loaded',
        probe_ready: 'Ready', probe_missing: 'Missing',
        mod_hidden: '/proc/modules hidden', mod_visible: '/proc/modules VISIBLE',
        saved_live: 'Completed', saved_boot: 'Saved (reboot)', err_save: 'Action failed',
        copied: 'Copied', copy_fail: 'Clipboard unavailable',
        theme_system: 'System', theme_light: 'Light', theme_dark: 'Dark', theme_amoled: 'AMOLED',
        lang_auto: 'Auto', kmi_auto: 'Auto',
        log_empty: '(load.log is empty)'
    },
    ru: {
        nav_home: 'Главная', nav_loader: 'Загрузчик', nav_options: 'Настройки',
        lbl_driver: 'Драйвер и модуль', lbl_kernel_kmi: 'Ядро и KMI',
        lbl_stealth: 'Скрытность и карта (-p)',
        loader_controls: 'Загрузчик и KMI',
        early_load_title: 'Ранняя загрузка', early_load_desc: 'Загружать .ko до старта Zygote (ребут)',
        kmi_override_title: 'Выбор KMI вручную', kmi_override_desc: 'Оставьте Авто для стандартных GKI ядер (ребут)',
        btn_probe: 'Карта хуков (-P)', btn_copy_diag: 'Диагностика',
        appearance: 'Внешний вид', language: 'Язык', language_desc: 'Автоопределение или выбор вручную',
        theme_mode: 'Тема', theme_desc: 'Системная, Светлая, Тёмная или AMOLED',
        material_you: 'Material You', material_you_desc: 'Цвета палитры обоев Android',
        custom_color: 'Свой цвет', custom_color_desc: 'Выбор цвета акцента интерфейса',
        cleanup_section: 'Очистка старых правил', btn_clear_legacy: 'Удалить старые правила WebUI',
        btn_custom_hsv: 'Свой цвет', done: 'Готово', cancel: 'Отмена', copy: 'Копировать',
        no_ksu: 'API KernelSU WebUI недоступен. Откройте через менеджер рута.',
        reboot_title: 'Нужна перезагрузка',
        pending_reboot: 'Изменения или обновление ждут перезагрузки.',
        btn_reboot: 'Перезагрузить', btn_reboot_now: 'Перезагрузить сейчас',
        reboot_confirm_title: 'Перезагрузить устройство?',
        reboot_confirm_desc: 'Перезагрузить Android сейчас для применения обновления или настроек запуска.',
        btn_changelog: 'Ченджлог', btn_install: 'Обновить', btn_install_now: 'Скачать и установить',
        btn_copy_link: 'Скопировать ссылку', cl_dialog_title: 'История версий', upd_dialog_title: 'Обновление модуля',
        upd_avail: 'Доступно обновление', upd_empty: 'История версий недоступна без сети.',
        upd_downloading: 'Скачивание ZIP-архива...', upd_installing: 'Установка через менеджер рута...',
        upd_done: 'Установлено! Перезагрузите телефон.', upd_fail: 'Не удалось скачать или установить автоматически.',
        legacy_cleaned: 'Старые правила удалены — перезагрузитесь для сброса состояния ядра.',
        state_early: 'Ранняя загрузка', state_active: 'Активен', state_builtin: 'Встроен',
        state_failed: 'Ошибка', state_wait: 'Не загружен',
        probe_ready: 'Карта готова', probe_missing: 'Нет карты (-p)',
        mod_hidden: '/proc/modules скрыт', mod_visible: '/proc/modules ВИДЕН',
        saved_live: 'Готово', saved_boot: 'Сохранено (ребут)', err_save: 'Ошибка выполнения',
        copied: 'Скопировано', copy_fail: 'Буфер недоступен',
        theme_system: 'Система', theme_light: 'Светлая', theme_dark: 'Тёмная', theme_amoled: 'AMOLED',
        lang_auto: 'Авто', kmi_auto: 'Авто',
        log_empty: '(load.log пуст)'
    }
};

/* ---- State & Telemetry ---- */
function detectBrowserLang() {
    const s = localStorage.getItem('susfs_lang');
    return (s === 'ru' || s === 'en' || s === 'auto') ? s : 'auto';
}

const state = {
    langSetting: detectBrowserLang(),
    lang: (navigator.language || '').toLowerCase().startsWith('ru') ? 'ru' : 'en',
    clLang: null,
    dirtyBoot: false,
    updInstalled: false,
    installing: false,
    remoteRel: null,
    snap: null,
    parsed: null
};

const tr = (en, ru) => state.lang === 'ru' ? (ru || en) : en;
const t = (k) => (I18N[state.lang] && I18N[state.lang][k]) || I18N.en[k] || k;
const $ = (id) => document.getElementById(id);

function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2200);
}

const SNAPSHOT_CMD = [
    ['LOCALE', 'v=$(getprop persist.sys.locale 2>/dev/null); [ -n "$v" ] || v=$(getprop persist.sys.language 2>/dev/null); [ -n "$v" ] || v=$(getprop ro.product.locale 2>/dev/null); printf "%s\\n" "$v"'],
    ['SYS_LOADED', '[ -d /sys/module/susfs_guard_lkm ] && echo 1 || echo 0'],
    ['PROC_BUILTIN', `{ [ -e /proc/susfs_path ] || { [ -x ${MODDIR}/bin/susfs_insmod ] && ${MODDIR}/bin/susfs_insmod -S >/dev/null 2>&1; }; } && echo 1 || echo 0`],
    ['KO_VER', 'cat /sys/module/susfs_guard_lkm/version 2>/dev/null'],
    ['MOD_PROP', `cat ${MODDIR}/module.prop 2>/dev/null`],
    ['UPD_PENDING', `[ -d ${UPDDIR} ] && echo 1 || echo 0`],
    ['BOOT_ID', 'cat /proc/sys/kernel/random/boot_id 2>/dev/null'],
    ['EARLY_STATE', `cat ${MODDIR}/early_state 2>/dev/null`],
    ['EARLY_CFG', `[ -f ${MODDIR}/early_load ] && [ ! -f ${MODDIR}/no_early_load ] && echo 1 || echo 0`],
    ['KERNEL', 'uname -r 2>/dev/null'],
    ['KMIS', `[ -s ${MODDIR}/kmis ] && cat ${MODDIR}/kmis 2>/dev/null || cat ${UPDDIR}/kmis 2>/dev/null`],
    ['KMI_OVERRIDE', `cat ${MODDIR}/kmi_override 2>/dev/null`],
    ['PROBE_MAP', '[ -s /data/adb/susfs_probe_map ] && echo 1 || echo 0'],
    ['IN_PROC_MODULES', 'grep -qw susfs_guard_lkm /proc/modules 2>/dev/null && echo 1 || echo 0'],
    ['EXPOSE_PROC', 'cat /sys/module/susfs_guard_lkm/parameters/expose_proc 2>/dev/null'],
    ['PROC_NODES', 'ls -1 /proc/susfs_* 2>/dev/null | wc -l'],
    ['HAS_LEGACY', `[ -d ${LEGACY_CFGDIR} ] || [ -f ${MODDIR}/apply-config.sh ] || [ -f ${MODDIR}/service.sh ] || [ -f ${MODDIR}/bin/susfs_ctl ] && echo 1 || echo 0`],
    ['LOAD_LOG', `cat ${MODDIR}/load.log 2>/dev/null`]
].map(p => `printf '\\n@@K:${p[0]}@@\\n'; ${p[1]}`).join('; ');

function parseSections(raw) {
    const map = {};
    let cur = null;
    for (const line of String(raw || '').split(/\r?\n/)) {
        const m = line.match(/^@@K:([A-Z0-9_]+)@@$/);
        if (m) { cur = m[1]; map[cur] = []; continue; }
        if (cur !== null) map[cur].push(line);
    }
    for (const k of Object.keys(map)) map[k] = map[k].join('\n').trim();
    return map;
}

const parseProp = (txt, key) => {
    const m = (txt || '').match(new RegExp(`^${key}=(.*)$`, 'm'));
    return m ? m[1].trim() : '';
};

const boolVal = (v) => v === '1' || v === 'Y' || v === 'y' || v === 'true';

function parseTelemetry(s) {
    const sysLoaded = s.SYS_LOADED === '1';
    const procBuiltin = s.PROC_BUILTIN === '1';
    const earlyLines = (s.EARLY_STATE || '').split(/\r?\n/);
    const earlyActive = !!(sysLoaded && s.BOOT_ID && earlyLines[0] && earlyLines[0].trim() === s.BOOT_ID.trim());
    const loadLog = s.LOAD_LOG || '';

    let loadState = 'wait';
    if (sysLoaded) loadState = earlyActive ? 'early' : 'active';
    else if (procBuiltin) loadState = 'builtin';
    else if (loadLog.includes('failed') || loadLog.includes('timed out')) loadState = 'failed';

    let activeKmi = '', kmiMode = 'auto';
    if (earlyActive && earlyLines[1]) {
        activeKmi = earlyLines[1].trim().split(/\s+/)[0] || '';
        kmiMode = 'early';
    } else {
        const km = loadLog.match(/^kernel\s+\S+\s+->\s+(android\d+-\d+\.\d+)\s+\((\w+)\)/m);
        if (km) { activeKmi = km[1]; kmiMode = km[2]; }
    }

    return {
        locale: s.LOCALE || '',
        sysLoaded, procBuiltin, loadState,
        koVer: s.KO_VER || '',
        modVer: parseProp(s.MOD_PROP, 'version'),
        modVerCode: parseInt(parseProp(s.MOD_PROP, 'versionCode'), 10) || 0,
        updPending: s.UPD_PENDING === '1',
        kernel: s.KERNEL || '',
        kmis: (s.KMIS || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean),
        kmiOverride: (s.KMI_OVERRIDE || '').trim(),
        activeKmi, kmiMode,
        probeMap: s.PROBE_MAP === '1',
        inProcModules: s.IN_PROC_MODULES === '1',
        exposeProc: s.EXPOSE_PROC ? boolVal(s.EXPOSE_PROC) : null,
        procNodes: parseInt(s.PROC_NODES || '0', 10) || 0,
        earlyCfg: s.EARLY_CFG === '1',
        hasLegacy: s.HAS_LEGACY === '1',
        loadLog
    };
}

/* ---- Rendering ---- */
function applyStaticLabels() {
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
}

function renderPickers() {
    const langs = [['auto', t('lang_auto')], ['en', 'English'], ['ru', 'Русский']];
    const lm = $('lang-select-menu'); lm.replaceChildren();
    for (const [val, label] of langs) {
        if (val === state.langSetting) $('lang-select-value').textContent = label;
        const d = document.createElement('div'); d.className = `custom-select-option ${val === state.langSetting ? 'selected' : ''}`;
        d.textContent = label;
        d.onclick = (e) => {
            e.stopPropagation(); state.langSetting = val; localStorage.setItem('susfs_lang', val);
            state.lang = val === 'auto' ? ((state.parsed?.locale || navigator.language || '').toLowerCase().startsWith('ru') ? 'ru' : 'en') : val;
            $('lang-select-wrapper').classList.remove('open'); render();
        };
        lm.appendChild(d);
    }

    const themes = [['system', t('theme_system')], ['light', t('theme_light')], ['dark', t('theme_dark')], ['amoled', t('theme_amoled')]];
    const tm = $('theme-select-menu'); tm.replaceChildren();
    for (const [val, label] of themes) {
        if (val === activeTheme) $('theme-select-value').textContent = label;
        const d = document.createElement('div'); d.className = `custom-select-option ${val === activeTheme ? 'selected' : ''}`;
        d.textContent = label;
        d.onclick = (e) => {
            e.stopPropagation();
            const origin = $('theme-select-trigger') || d;
            activeTheme = val; localStorage.setItem('susfs_theme', val);
            $('theme-select-wrapper').classList.remove('open');
            runThemeTransition(origin, () => { applyAppearance(); renderPickers(); });
        };
        tm.appendChild(d);
    }

    $('sw-material').querySelector('input').checked = isMaterial;
    $('custom-color-card').style.display = isMaterial ? 'none' : 'grid';
    $('custom-color-indicator').style.backgroundColor = customColor;
}

function renderKmiPicker(p) {
    const cur = p?.kmiOverride || '';
    const kmis = Array.isArray(p?.kmis) ? p.kmis : [];
    const km = $('kmi-select-menu'); km.replaceChildren();
    const opts = [['', t('kmi_auto')], ...kmis.map(k => [k, k])];
    $('kmi-select-value').textContent = cur && kmis.includes(cur) ? cur : t('kmi_auto');

    for (const [val, label] of opts) {
        const d = document.createElement('div');
        d.className = `custom-select-option mono ${val === cur ? 'selected' : ''}`;
        d.textContent = label;
        d.onclick = async (e) => {
            e.stopPropagation(); $('kmi-select-wrapper').classList.remove('open');
            if (!state.parsed) return showToast(t('no_ksu'));
            if (val !== '' && !/^android\d+-\d+\.\d+$/.test(val)) return showToast(t('err_save'));
            try {
                const writeKmi = d => val === '' ? `: > ${d}/kmi_override` : `printf '%s\\n' '${val}' > ${d}/kmi_override`;
                await runShell(`${writeKmi(MODDIR)} && { [ ! -d ${UPDDIR} ] || ${writeKmi(UPDDIR)}; }`);
                state.dirtyBoot = true; showToast(t('saved_boot')); refresh();
            } catch (_) { showToast(t('err_save')); }
        };
        km.appendChild(d);
    }
}

function openInfoDialog(title, body) {
    $('dialog-info-title').textContent = title;
    $('dialog-info-body').textContent = body || t('log_empty');
    $('dialog-info').classList.add('show');
}

function renderNoRootStatus() {
    const card = $('home-status-card');
    card.classList.add('inactive');
    setIcon($('status-icon'), 'error');
    $('status-title').textContent = tr('WebUI Preview / No Root', 'Нет доступа KernelSU');
    $('status-badge').textContent = '';
    $('status-subtitle').textContent = t('no_ksu');
    $('no-root-text').textContent = t('no_ksu');
    $('reboot-banner').classList.toggle('show', !!(state.dirtyBoot || state.updInstalled));
    renderUpdateBanner();
}

const REMOTE_REPO = 'UIRAN23/SusFS-LKM-by-uran';
const REL_CACHE_KEY = 'susfs_webui_rel_v1';

function parseClBullets(md) {
    const cleaned = String(md || '').replace(/^#\s+Changelog\s*/i, '').trim();
    if (!cleaned) return [];
    return cleaned.split(/(?=^##\s+)/m).map(sec => {
        const lines = sec.trim().split(/\r?\n/);
        const m = (lines[0] || '').match(/^##\s+(\S+)/);
        if (!m) return null;
        let en = [], ru = [], other = [], cur = 'other';
        for (const ln of lines.slice(1)) {
            const s = ln.trim();
            if (!s) continue;
            const mh = s.match(/^#{2,4}\s+(.+)$/);
            if (mh) {
                const l = mh[1].trim().toLowerCase();
                cur = (l === 'english' || l === 'en') ? 'en' : ((l === 'русский' || l === 'russian' || l === 'ru') ? 'ru' : 'other');
                continue;
            }
            if (/^(?:[-*•]+\s*)?(?:\*\*)?Full Changelog\b/i.test(s)) continue;
            const item = s.replace(/^(?:[-•]+|\d+[.)]|\*+(?=\s))\s*/, '').trim();
            if (!item) continue;
            if (cur === 'en') en.push(item);
            else if (cur === 'ru') ru.push(item);
            else other.push(item);
        }
        if (!en.length && other.length) en = other;
        return { tag: m[1].trim(), en, ru };
    }).filter(Boolean).slice(0, 12);
}

function getActiveClLang() {
    return state.clLang || state.lang;
}

function getNotesForLang(entry, lang) {
    if (!entry) return [];
    const primary = lang === 'ru' ? entry.ru : entry.en;
    const secondary = lang === 'ru' ? entry.en : entry.ru;
    return (Array.isArray(primary) && primary.length) ? primary : (Array.isArray(secondary) ? secondary : []);
}

function renderClCards(container, history, lang, limit) {
    if (!container) return;
    container.replaceChildren();
    const list = Array.isArray(history) ? history.slice(0, limit || history.length) : [];
    if (!list.length) {
        const empty = document.createElement('div');
        empty.className = 'cl-card';
        empty.textContent = t('upd_empty');
        container.appendChild(empty);
        return;
    }
    list.forEach((entry, idx) => {
        const card = document.createElement('div');
        card.className = `cl-card ${idx === 0 ? 'latest' : ''}`;
        const head = document.createElement('div');
        head.className = 'cl-card-head';
        const ver = document.createElement('span');
        ver.className = 'cl-ver';
        ver.textContent = entry.tag || '';
        head.appendChild(ver);
        if (idx === 0) {
            const b = document.createElement('span');
            b.className = 'md-chip primary';
            b.textContent = 'Latest';
            head.appendChild(b);
        }
        card.appendChild(head);
        const notes = getNotesForLang(entry, lang);
        if (notes.length) {
            const ul = document.createElement('ul');
            ul.className = 'cl-ul';
            notes.forEach(txt => {
                const li = document.createElement('li');
                txt.split(/(`[^`]+`)/g).forEach(part => {
                    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
                        const c = document.createElement('code');
                        c.className = 'mono';
                        c.textContent = part.slice(1, -1);
                        li.appendChild(c);
                    } else if (part) li.appendChild(document.createTextNode(part));
                });
                ul.appendChild(li);
            });
            card.appendChild(ul);
        }
        container.appendChild(card);
    });
}

function syncLangPills() {
    const lang = getActiveClLang();
    document.querySelectorAll('[data-cl-lang]').forEach(btn => {
        btn.classList.toggle('selected', btn.dataset.clLang === lang);
    });
}

function renderChangelogDialog() {
    syncLangPills();
    renderClCards($('changelog-dialog-body'), state.remoteRel?.history || [], getActiveClLang(), 10);
}

function isUpdateAvailable() {
    const r = state.remoteRel, p = state.parsed;
    if (!r || !p || state.updInstalled) return false;
    if (r.versionCode && p.modVerCode) return r.versionCode > p.modVerCode;
    return !!(r.tag && p.modVer && r.tag !== p.modVer);
}

function renderUpdateBanner() {
    const b = $('update-banner');
    if (!b) return;
    const avail = isUpdateAvailable();
    b.classList.toggle('show', avail);
    if (!avail) return;
    const r = state.remoteRel;
    $('update-banner-title').textContent = `${t('upd_avail')} ${r.tag}`;
    const firstEntry = (r.history && r.history[0]) || { tag: r.tag, en: r.notes?.en || [], ru: r.notes?.ru || [] };
    const notes = getNotesForLang(firstEntry, state.lang);
    $('update-banner-desc').textContent = notes[0] || (r.zipName || 'ZIP');
}

function openUpdateDialog() {
    const r = state.remoteRel;
    if (!r) return;
    syncLangPills();
    const curVer = state.parsed?.modVer || '—';
    $('upd-vers').textContent = `${curVer} → ${r.tag || '—'}`;
    $('upd-size-lbl').textContent = r.zipSize ? `${(r.zipSize / (1024 * 1024)).toFixed(1)} MB` : '';
    const first = (r.history && r.history[0]) ? [r.history[0]] : (r.notes ? [{ tag: r.tag, en: r.notes.en || [], ru: r.notes.ru || [] }] : []);
    renderClCards($('upd-notes-box'), first, getActiveClLang(), 1);
    $('upd-progress-wrap').style.display = state.installing ? 'flex' : 'none';
    $('btn-install-start').style.display = state.updInstalled ? 'none' : 'inline-flex';
    $('btn-install-start').disabled = state.installing;
    $('btn-upd-reboot').style.display = state.updInstalled ? 'inline-flex' : 'none';
    $('btn-update-close').textContent = t(state.updInstalled ? 'done' : 'cancel');
    $('btn-update-copy-url').style.display = 'none';
    $('dialog-update').classList.add('show');
}

async function checkRemoteRelease(force = false) {
    if (!force && state.remoteRel) return state.remoteRel;
    try {
        const cached = JSON.parse(localStorage.getItem(REL_CACHE_KEY) || 'null');
        if (!force && cached && cached.ts && (Date.now() - cached.ts) < 120000) {
            state.remoteRel = cached.data;
            renderUpdateBanner();
        }
    } catch (_) {}

    const stamp = Math.floor(Date.now() / 60000);
    const tryFetchJson = async (url) => {
        const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
        const tmr = ctrl ? setTimeout(() => ctrl.abort(), 5000) : 0;
        try {
            const resp = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
            if (!resp.ok) return null;
            return await resp.json();
        } catch (_) { return null; }
        finally { if (tmr) clearTimeout(tmr); }
    };
    const tryFetchText = async (url) => {
        const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
        const tmr = ctrl ? setTimeout(() => ctrl.abort(), 5000) : 0;
        try {
            const resp = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
            return resp.ok ? await resp.text() : null;
        } catch (_) { return null; }
        finally { if (tmr) clearTimeout(tmr); }
    };

    let data = await tryFetchJson(`https://raw.githubusercontent.com/${REMOTE_REPO}/main/docs/release.json?t=${stamp}`);
    if (!data && (location.hostname === '127.0.0.1' || location.hostname === 'localhost')) {
        data = await tryFetchJson(`../../docs/release.json?t=${stamp}`);
    }
    if (!data) {
        const upd = await tryFetchJson(`https://raw.githubusercontent.com/${REMOTE_REPO}/main/update.json?t=${stamp}`);
        if (upd && upd.version) {
            const md = await tryFetchText(`https://raw.githubusercontent.com/${REMOTE_REPO}/main/changelog.md?t=${stamp}`);
            data = {
                tag: upd.version,
                versionCode: Number(upd.versionCode || 0),
                zipUrl: upd.zipUrl,
                zipSize: 0,
                history: md ? parseClBullets(md) : []
            };
        }
    }
    if (data && data.tag) {
        state.remoteRel = data;
        try { localStorage.setItem(REL_CACHE_KEY, JSON.stringify({ ts: Date.now(), data })); } catch (_) {}
        renderUpdateBanner();
        if ($('dialog-changelog')?.classList.contains('show')) renderChangelogDialog();
        if ($('dialog-update')?.classList.contains('show')) openUpdateDialog();
    }
    return state.remoteRel;
}

function render() {
    applyStaticLabels();
    renderPickers();
    const p = state.parsed;
    if (!p) {
        renderKmiPicker(null);
        renderNoRootStatus();
        return;
    }

    const card = $('home-status-card'), icon = $('status-icon');
    const prevState = card.dataset.state || '';
    card.dataset.state = p.loadState;
    card.classList.toggle('inactive', p.loadState === 'failed' || p.loadState === 'wait');
    setIcon(icon, p.loadState === 'failed' ? 'error' : (p.loadState === 'wait' ? 'info' : 'check_circle'));
    if (prevState !== p.loadState) {
        kickAnim(card.querySelector('.status-emblem'), [
            { transform: 'scale(0.86) rotate(-14deg)' },
            { transform: 'scale(1.06) rotate(4deg)' },
            { transform: 'scale(1) rotate(0deg)' }
        ], 480);
    }

    const stateTitles = { early: t('state_early'), active: t('state_active'), builtin: t('state_builtin'), failed: t('state_failed'), wait: t('state_wait') };
    $('status-title').textContent = stateTitles[p.loadState] || p.loadState;
    $('status-badge').textContent = p.activeKmi || '';
    $('status-subtitle').textContent = p.sysLoaded
        ? tr('Loader-only GKI driver · tap for load.log', 'Только загрузчик GKI · тап для load.log')
        : (p.procBuiltin
            ? tr('Built-in SusFS in kernel · tap for load.log', 'Встроенный SusFS в ядре · тап для load.log')
            : tr('Module not loaded · tap for diagnostics', 'Модуль не загружен · тап для лога'));

    $('val-driver').textContent = `${p.koVer || '—'} · ${tr('Module', 'Модуль')} ${p.modVer || '—'}${p.updPending ? tr(' (update staged)', ' (ждёт ребута)') : ''}`;
    $('val-kernel').textContent = `${p.kernel || '—'} · ${p.activeKmi || '—'} (${p.kmiMode})${p.kmiOverride ? ` · override ${p.kmiOverride}` : ''}`;
    $('val-stealth').textContent = `${p.inProcModules ? t('mod_visible') : t('mod_hidden')} · ${p.probeMap ? t('probe_ready') : t('probe_missing')} · ${p.procNodes} /proc`;

    $('reboot-banner-text').textContent = t('pending_reboot');
    $('reboot-banner').classList.toggle('show', !!(state.dirtyBoot || p.updPending || state.updInstalled));
    if ($('btn-update-close')) $('btn-update-close').textContent = t(state.updInstalled ? 'done' : 'cancel');
    renderUpdateBanner();

    $('sw-early').querySelector('input').checked = p.earlyCfg;
    renderKmiPicker(p);
    $('legacy-clean-section').style.display = p.hasLegacy ? 'flex' : 'none';
}

/* ---- Actions ---- */
async function copyText(text) {
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); showToast(t('copied')); return; }
    } catch (_) {}
    try {
        const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta); ta.select();
        const ok = document.execCommand('copy'); document.body.removeChild(ta);
        showToast(ok ? t('copied') : t('copy_fail'));
    } catch (_) { showToast(t('copy_fail')); }
}

async function refresh() {
    const rb = $('btn-refresh'); if (rb) rb.disabled = true;
    try {
        const res = await execCmd(SNAPSHOT_CMD);
        state.snap = parseSections(res.stdout);
        if (!('SYS_LOADED' in state.snap)) throw new Error('BAD_OUT');
        $('no-root-banner').classList.remove('show');
        state.parsed = parseTelemetry(state.snap);
        if (state.langSetting === 'auto') {
            state.lang = (state.parsed.locale || navigator.language || '').toLowerCase().startsWith('ru') ? 'ru' : 'en';
        } else state.lang = state.langSetting;
        render();
    } catch (_) {
        state.parsed = null;
        render();
        $('no-root-banner').classList.add('show');
    } finally { if (rb) rb.disabled = false; }
}

function wireSelect(wrapperId, triggerId) {
    const w = $(wrapperId), trEl = $(triggerId);
    if (!w || !trEl) return;
    trEl.addEventListener('click', (e) => {
        e.stopPropagation();
        document.querySelectorAll('.custom-select-wrapper.open').forEach(x => { if (x !== w) x.classList.remove('open'); });
        w.classList.toggle('open');
    });
}

function initUI() {
    applyIcons();
    applyStaticLabels();
    renderPickers();
    renderKmiPicker(null);
    setupM3EPress();

    const pc = $('page-container'), bar = $('top-app-bar');
    pc.addEventListener('scroll', () => {
        const y = pc.scrollTop;
        bar.style.setProperty('--top-app-bar-opacity', String(Math.min(1, y / 44)));
        bar.style.setProperty('--top-app-title-opacity', String(Math.max(0, (y - 26) / 20)));
        bar.classList.toggle('show-title', y > 26);
    }, { passive: true });

    document.addEventListener('click', () => {
        document.querySelectorAll('.custom-select-wrapper.open').forEach(w => w.classList.remove('open'));
    });

    wireSelect('kmi-select-wrapper', 'kmi-select-trigger');
    wireSelect('lang-select-wrapper', 'lang-select-trigger');
    wireSelect('theme-select-wrapper', 'theme-select-trigger');

    $('btn-refresh').addEventListener('click', () => {
        kickAnim($('btn-refresh').querySelector('md-icon'), [
            { transform: 'rotate(0deg)' },
            { transform: 'rotate(380deg)' },
            { transform: 'rotate(360deg)' }
        ], 520);
        refresh();
        checkRemoteRelease(true);
    });
    $('btn-changelog').addEventListener('click', async () => {
        kickAnim($('btn-changelog').querySelector('md-icon'), [
            { transform: 'scale(1)' },
            { transform: 'scale(1.16) rotate(-12deg)' },
            { transform: 'scale(1)' }
        ], 380);
        $('dialog-changelog').classList.add('show');
        renderChangelogDialog();
        await checkRemoteRelease(false);
        renderChangelogDialog();
    });
    $('btn-changelog-close').addEventListener('click', () => $('dialog-changelog').classList.remove('show'));
    $('dialog-changelog').addEventListener('click', (e) => { if (e.target === $('dialog-changelog')) $('dialog-changelog').classList.remove('show'); });

    document.querySelectorAll('[data-cl-lang]').forEach(btn => {
        btn.addEventListener('click', () => {
            state.clLang = btn.dataset.clLang;
            renderChangelogDialog();
            if ($('dialog-update').classList.contains('show')) openUpdateDialog();
        });
    });

    $('btn-upd-whatsnew').addEventListener('click', () => {
        $('dialog-changelog').classList.add('show');
        renderChangelogDialog();
    });
    $('btn-upd-install').addEventListener('click', openUpdateDialog);
    $('btn-update-close').addEventListener('click', () => { if (!state.installing) $('dialog-update').classList.remove('show'); });
    $('dialog-update').addEventListener('click', (e) => { if (!state.installing && e.target === $('dialog-update')) $('dialog-update').classList.remove('show'); });
    $('btn-update-copy-url').addEventListener('click', () => copyText(state.remoteRel?.zipUrl || ''));
    $('btn-upd-reboot').addEventListener('click', () => {
        $('dialog-update').classList.remove('show');
        $('dialog-reboot').classList.add('show');
    });

    $('btn-install-start').addEventListener('click', async () => {
        const r = state.remoteRel;
        const url = r?.zipUrl || '';
        if (!/^https:\/\/github\.com\/UIRAN23\/SusFS-LKM-by-uran\/releases\/download\/[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+\.zip$/.test(url)) {
            showToast(t('err_save'));
            return;
        }
        state.installing = true;
        $('btn-install-start').disabled = true;
        $('btn-update-close').disabled = true;
        $('btn-update-copy-url').style.display = 'none';
        $('upd-progress-wrap').style.display = 'flex';
        const fill = $('upd-progress-fill'), lbl = $('upd-progress-lbl');
        fill.classList.add('indeterminate');
        fill.style.width = '45%';
        lbl.textContent = t('upd_downloading');

        const tmp = '/data/local/tmp/susfs_guard_lkm_upd.zip';
        const dlCmd = [
            `TMP=${tmp}; URL='${url}'; rm -f "$TMP"; ok=0`,
            'for w in /data/adb/ksu/bin/busybox /data/adb/ap/bin/busybox /data/adb/magisk/busybox busybox; do',
            '  if command -v "$w" >/dev/null 2>&1 || [ -x "$w" ]; then',
            '    if "$w" wget --no-check-certificate -O "$TMP" "$URL" >/dev/null 2>&1 && [ -s "$TMP" ]; then ok=1; break; fi',
            '  fi',
            'done',
            'if [ "$ok" -eq 0 ] && command -v curl >/dev/null 2>&1; then',
            '  if curl -fsSL -k -L -o "$TMP" "$URL" >/dev/null 2>&1 && [ -s "$TMP" ]; then ok=1; fi',
            'fi',
            'if [ "$ok" -eq 0 ] && command -v wget >/dev/null 2>&1; then',
            '  if wget --no-check-certificate -q -O "$TMP" "$URL" >/dev/null 2>&1 && [ -s "$TMP" ]; then ok=1; fi',
            'fi',
            '[ "$ok" -eq 1 ] || { echo DL_FAIL; exit 2; }',
            'magic=$(dd if="$TMP" bs=2 count=1 2>/dev/null || true)',
            '[ "$magic" = "PK" ] || { rm -f "$TMP"; echo BAD_ZIP; exit 3; }'
        ].join('\n');

        const instCmd = [
            `TMP=${tmp}; inst=""`,
            'for c in ksud /data/adb/ksu/bin/ksud /data/adb/ksud; do',
            '  if command -v "$c" >/dev/null 2>&1 || [ -x "$c" ]; then "$c" module install "$TMP" && inst=1 && break; fi',
            'done',
            'if [ -z "$inst" ]; then',
            '  for c in apd /data/adb/ap/bin/apd /data/adb/apd; do',
            '    if command -v "$c" >/dev/null 2>&1 || [ -x "$c" ]; then "$c" module install "$TMP" && inst=1 && break; fi',
            '  done',
            'fi',
            'if [ -z "$inst" ] && command -v magisk >/dev/null 2>&1; then magisk --install-module "$TMP" && inst=1; fi',
            'rc=$?; rm -f "$TMP"; [ -n "$inst" ] || exit "${rc:-4}"'
        ].join('\n');

        try {
            await runShell(dlCmd);
            lbl.textContent = t('upd_installing');
            await runShell(instCmd);
            fill.classList.remove('indeterminate');
            fill.style.width = '100%';
            lbl.textContent = t('upd_done');
            state.updInstalled = true;
            state.dirtyBoot = true;
            $('btn-install-start').style.display = 'none';
            $('btn-upd-reboot').style.display = 'inline-flex';
            render();
        } catch (_) {
            fill.classList.remove('indeterminate');
            fill.style.width = '0%';
            lbl.textContent = t('upd_fail');
            $('btn-update-copy-url').style.display = 'inline-flex';
        } finally {
            state.installing = false;
            $('btn-install-start').disabled = false;
            $('btn-update-close').disabled = false;
        }
    });

    $('btn-reboot-now').addEventListener('click', () => $('dialog-reboot').classList.add('show'));
    $('btn-reboot-cancel').addEventListener('click', () => $('dialog-reboot').classList.remove('show'));
    $('dialog-reboot').addEventListener('click', (e) => { if (e.target === $('dialog-reboot')) $('dialog-reboot').classList.remove('show'); });
    $('btn-reboot-confirm').addEventListener('click', async () => {
        $('btn-reboot-confirm').disabled = true;
        try { await runShell('svc power reboot || reboot'); }
        catch (_) { showToast(t('err_save')); $('btn-reboot-confirm').disabled = false; }
    });

    $('btn-options-open').addEventListener('click', () => {
        kickAnim($('btn-options-open').querySelector('md-icon'), [
            { transform: 'rotate(0deg) scale(1)' },
            { transform: 'rotate(75deg) scale(1.08)' },
            { transform: 'rotate(45deg) scale(1)' }
        ], 420);
        $('dialog-options').classList.add('show');
    });
    $('btn-options-close').addEventListener('click', () => $('dialog-options').classList.remove('show'));
    $('dialog-options').addEventListener('click', (e) => {
        document.querySelectorAll('.custom-select-wrapper.open').forEach(w => w.classList.remove('open'));
        if (e.target === $('dialog-options')) $('dialog-options').classList.remove('show');
    });
    $('home-status-card').addEventListener('click', () => openInfoDialog('load.log', state.parsed?.loadLog));
    $('btn-info-close').addEventListener('click', () => $('dialog-info').classList.remove('show'));
    $('btn-info-copy').addEventListener('click', () => copyText($('dialog-info-body').textContent));
    $('dialog-info').addEventListener('click', (e) => { if (e.target === $('dialog-info')) $('dialog-info').classList.remove('show'); });

    $('sw-early').querySelector('input').addEventListener('change', async (ev) => {
        const on = ev.target.checked; $('sw-early').classList.add('switch-busy');
        const setDir = d => on ? `rm -f ${d}/no_early_load && touch ${d}/early_load` : `rm -f ${d}/early_load && touch ${d}/no_early_load`;
        const hook = on ? ` && mkdir -p /data/adb/post-fs-data.d && { [ -f ${EARLY_HOOK} ] || { s=${MODDIR}/early-dispatch.sh; [ -f "$s" ] || s=${UPDDIR}/early-dispatch.sh; cp "$s" ${EARLY_HOOK} && chmod 0755 ${EARLY_HOOK}; }; }` : '';
        try {
            await runShell(`{ mkdir -p ${MODDIR} && ${setDir(MODDIR)}${hook}; } && { [ ! -d ${UPDDIR} ] || ${setDir(UPDDIR)}; }`);
            state.dirtyBoot = true; showToast(t('saved_boot'));
        } catch (_) { ev.target.checked = !on; showToast(t('err_save')); }
        finally { $('sw-early').classList.remove('switch-busy'); refresh(); }
    });

    $('btn-probe-map').addEventListener('click', async () => {
        $('btn-probe-map').disabled = true;
        try { await runShell(`${MODDIR}/bin/susfs_insmod -P`); showToast(t('saved_live')); }
        catch (_) { showToast(t('err_save')); }
        finally { $('btn-probe-map').disabled = false; refresh(); }
    });

    $('btn-copy-diag').addEventListener('click', () => {
        const p = state.parsed;
        if (!p) return copyText('SusFS LKM Diagnostics (unavailable)');
        copyText([
            'SusFS LKM Diagnostics (Loader Only)',
            `Status: ${p.loadState} | .ko: ${p.koVer || '-'} | Module: ${p.modVer || '-'}`,
            `Kernel: ${p.kernel || '-'} (KMI=${p.activeKmi || '-'}, mode=${p.kmiMode}, override=${p.kmiOverride || 'auto'})`,
            `Early: ${p.earlyCfg ? 'on' : 'off'} | Probe map: ${p.probeMap ? 'ready' : 'missing'} | /proc/modules: ${p.inProcModules ? 'VISIBLE' : 'hidden'} | /proc nodes: ${p.procNodes}`,
            '', '--- load.log ---', p.loadLog || '(empty)'
        ].join('\n'));
    });

    $('btn-clear-legacy').addEventListener('click', async () => {
        $('btn-clear-legacy').disabled = true;
        const cmd = [
            'for c in ksud /data/adb/ksu/bin/ksud /data/adb/ksud; do',
            '  if command -v "$c" >/dev/null 2>&1 || [ -x "$c" ]; then',
            '    K=$(command -v "$c" 2>/dev/null || printf "%s" "$c")',
            `    raw=$("$K" susfs config cmdline_or_bootconfig list 2>/dev/null | tr -d "\\r\\n" || true)`,
            `    if [ "$raw" = '"${LEGACY_CFGDIR}/bootconfig.txt"' ]; then "$K" susfs config cmdline_or_bootconfig remove >/dev/null 2>&1 || true; fi`,
            '    break',
            '  fi',
            'done',
            `rm -rf ${LEGACY_CFGDIR} ${MODDIR}/apply-config.sh ${MODDIR}/service.sh ${MODDIR}/bin/susfs_ctl`
        ].join('\n');
        try {
            await runShell(cmd);
            state.dirtyBoot = true;
            showToast(t('legacy_cleaned'));
        } catch (_) { showToast(t('err_save')); }
        finally { $('btn-clear-legacy').disabled = false; refresh(); }
    });

    $('sw-material').querySelector('input').addEventListener('change', (ev) => {
        isMaterial = ev.target.checked; localStorage.setItem('susfs_material', isMaterial ? 'true' : 'false');
        runThemeTransition($('sw-material'), () => { applyAppearance(); renderPickers(); });
    });

    $('custom-color-card').addEventListener('click', () => {
        const grid = $('color-presets-grid'); grid.replaceChildren();
        for (const c of COLOR_PRESETS) {
            const b = document.createElement('div'); b.className = `preset-swatch st ${c === customColor ? 'selected' : ''}`;
            b.style.backgroundColor = c;
            b.onclick = () => {
                customColor = c; localStorage.setItem('susfs_custom_color', c);
                $('dialog-color-presets').classList.remove('show');
                runThemeTransition(b, () => { applyAppearance(); renderPickers(); });
            };
            grid.appendChild(b);
        }
        $('dialog-color-presets').classList.add('show');
    });
    $('btn-color-presets-close').addEventListener('click', () => $('dialog-color-presets').classList.remove('show'));

    let advHex = customColor;
    const syncAdv = () => {
        advHex = hslToHex(parseInt($('adv-slider-h').value, 10), parseInt($('adv-slider-s').value, 10), parseInt($('adv-slider-l').value, 10));
        $('adv-color-preview').style.backgroundColor = advHex;
        $('adv-hex-input').value = advHex.slice(1).toUpperCase();
    };
    $('btn-adv-color-open').addEventListener('click', () => {
        $('dialog-color-presets').classList.remove('show');
        const hsl = hexToHSL(customColor);
        $('adv-slider-h').value = hsl.h; $('adv-slider-s').value = hsl.s; $('adv-slider-l').value = Math.min(85, Math.max(15, hsl.l));
        syncAdv(); $('dialog-adv-color').classList.add('show');
    });
    ['adv-slider-h', 'adv-slider-s', 'adv-slider-l'].forEach(id => $(id).addEventListener('input', syncAdv));
    $('adv-hex-input').addEventListener('input', (e) => {
        const raw = e.target.value.replace(/[^0-9a-fA-F]/g, '').slice(0, 6);
        e.target.value = raw.toUpperCase();
        if (raw.length === 6) { advHex = '#' + raw.toLowerCase(); $('adv-color-preview').style.backgroundColor = advHex; }
    });
    $('btn-adv-color-cancel').addEventListener('click', () => $('dialog-adv-color').classList.remove('show'));
    $('btn-adv-color-accept').addEventListener('click', () => {
        customColor = advHex; localStorage.setItem('susfs_custom_color', advHex);
        applyAppearance(); renderPickers(); $('dialog-adv-color').classList.remove('show');
    });

    document.body.classList.remove('loading');
    if (!reducedMotion()) document.querySelector('.single-view')?.classList.add('m3e-enter');
    refresh();
    checkRemoteRelease(false);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initUI);
else initUI();
