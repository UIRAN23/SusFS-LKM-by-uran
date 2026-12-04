// SusFS LKM WebUI — Material Design 3 + Adaptive Manager Controls

const MODDIR = '/data/adb/modules/susfs_guard_lkm';
const UPDDIR = '/data/adb/modules_update/susfs_guard_lkm';
const CFGDIR = '/data/adb/susfs_lkm';
const CTLBIN = MODDIR + '/bin/susfs_ctl';
const EARLY_HOOK = '/data/adb/post-fs-data.d/00-susfs-guard-lkm.sh';

/* ---- SVG Icons (Material Symbols Rounded) ---- */
customElements.define('md-icon', class extends HTMLElement {});
const ICON_PATHS = {
    home: 'M240-200h120v-200q0-17 11.5-28.5T400-440h160q17 0 28.5 11.5T600-400v200h120v-360L480-740 240-560v360Zm-80 0v-360q0-19 8.5-36t23.5-28l240-180q21-16 48-16t48 16l240 180q15 11 23.5 28t8.5 36v360q0 33-23.5 56.5T720-120H560q-17 0-28.5-11.5T520-160v-200h-80v200q0 17-11.5 28.5T400-120H240q-33 0-56.5-23.5T160-200Zm320-270Z',
    tune: 'M440-120v-240h80v80h320v80H520v80h-80Zm-320-80v-80h240v80H120Zm160-160v-80H120v-80h160v-80h80v240h-80Zm160-80v-80h400v80H440Zm160-160v-240h80v80h160v80H680v80h-80Zm-480-80v-80h400v80H120Z',
    memory: 'M360-400v-160q0-17 11.5-28.5T400-600h160q17 0 28.5 11.5T600-560v160q0 17-11.5 28.5T560-360H400q-17 0-28.5-11.5T360-400Zm80-40h80v-80h-80v80Zm-80 280v-40h-80q-33 0-56.5-23.5T200-280v-80h-40q-17 0-28.5-11.5T120-400q0-17 11.5-28.5T160-440h40v-80h-40q-17 0-28.5-11.5T120-560q0-17 11.5-28.5T160-600h40v-80q0-33 23.5-56.5T280-760h80v-40q0-17 11.5-28.5T400-840q17 0 28.5 11.5T440-800v40h80v-40q0-17 11.5-28.5T560-840q17 0 28.5 11.5T600-800v40h80q33 0 56.5 23.5T760-680v80h40q17 0 28.5 11.5T840-560q0 17-11.5 28.5T800-520h-40v80h40q17 0 28.5 11.5T840-400q0 17-11.5 28.5T800-360h-40v80q0 33-23.5 56.5T680-200h-80v40q0 17-11.5 28.5T560-120q-17 0-28.5-11.5T520-160v-40h-80v40q0 17-11.5 28.5T400-120q-17 0-28.5-11.5T360-160Zm320-120v-400H280v400h400ZM480-480Z',
    settings: 'M433-80q-27 0-46.5-18T363-142l-9-66q-13-5-24.5-12T307-235l-62 26q-25 11-50 2t-39-32l-47-82q-14-23-8-49t27-43l53-40q-1-7-1-13.5v-27q0-6.5 1-13.5l-53-40q-21-17-27-43t8-49l47-82q14-23 39-32t50 2l62 26q11-8 23-15t24-12l9-66q4-26 23.5-44t46.5-18h94q27 0 46.5 18t23.5 44l9 66q13 5 24.5 12t22.5 15l62-26q25-11 50-2t39 32l47 82q14 23 8 49t-27 43l-53 40q1 7 1 13.5v27q0 6.5-2 13.5l53 40q21 17 27 43t-8 49l-48 82q-14 23-39 32t-50-2l-60-26q-11 8-23 15t-24 12l-9 66q-4 26-23.5 44T527-80h-94Zm49-260q58 0 99-41t41-99q0-58-41-99t-99-41q-59 0-99.5 41T342-480q0 58 40.5 99t99.5 41Zm-2-140Z',
    settings_suggest: 'm697-696-56-26q-12-5-12-18t12-18l56-26 26-56q5-12 18-12t18 12l26 56 56 26q12 5 12 18t-12 18l-56 26-26 56q-5 12-18 12t-18-12l-26-56Zm92 308-49-23q-6-3-6-9t6-9l49-23 23-49q3-6 9-6t9 6l23 49 49 23q6 3 6 9t-6 9l-49 23-23 49q-3 6-9 6t-9-6l-23-49ZM336-80q-15 0-26-10t-13-25l-8-59q-7-3-15-8t-13-10l-55 24q-14 6-28.5 1.5T155-185L91-297q-8-14-4.5-28.5T102-349l47-35v-32l-47-35q-12-9-15.5-23.5T91-503l64-112q8-14 22.5-18.5T206-632l55 24q5-5 13-10t15-8l8-59q2-15 13-25t26-10h130q15 0 26 10t13 25l8 59q7 3 15 8t13 10l55-24q14-6 28.5-1.5T647-615l64 112q8 14 4.5 28.5T700-451l-47 35v32l47 35q12 9 15.5 23.5T711-297l-64 112q-8 14-22.5 18.5T596-168l-55-24q-5 5-13 10t-15 8l-8 59q-2 15-13 25t-26 10H336Zm150-235q35-35 35-85t-35-85q-35-35-85-35t-85 35q-35 35-35 85t35 85q35 35 85 35t85-35Z',
    shield: 'M467-85q-6-1-12-3-135-45-215-166.5T160-516v-189q0-25 14.5-45t37.5-29l240-90q14-5 28-5t28 5l240 90q23 9 37.5 29t14.5 45v189q0 140-80 261.5T505-88q-6 2-12 3t-13 1q-7 0-13-1Zm13-79q104-33 172-132t68-220v-189l-240-90-240 90v189q0 121 68 220t172 132Zm0-316Z',
    link_off: 'm770-302-60-62q40-11 65-42.5t25-73.5q0-50-35-85t-85-35H520v-80h160q83 0 141.5 58.5T880-480q0 57-29.5 105T770-302ZM634-440l-80-80h86v80h-6ZM792-56 56-792l56-56 736 736-56 56ZM440-280H280q-83 0-141.5-58.5T80-480q0-69 42-123t108-71l74 74h-24q-50 0-85 35t-35 85q0 50 35 85t85 35h160v80ZM320-440v-80h65l79 80H320Z',
    refresh: 'M480-160q-134 0-227-93t-93-227q0-134 93-227t227-93q69 0 132 28.5T720-690v-70q0-17 11.5-28.5T760-800q17 0 28.5 11.5T800-760v200q0 17-11.5 28.5T760-520H560q-17 0-28.5-11.5T520-560q0-17 11.5-28.5T560-600h128q-32-56-87.5-88T480-720q-100 0-170 70t-70 170q0 100 70 170t170 70q68 0 124.5-34.5T692-367q8-14 22.5-19.5t29.5-.5q16 5 23 21t-1 30q-41 80-117 128t-169 48Z',
    check_circle: 'm424-408-86-86q-11-11-28-11t-28 11q-11 11-11 28t11 28l114 114q12 12 28 12t28-12l226-226q11-11 11-28t-11-28q-11-11-28-11t-28 11L424-408Zm56 328q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z',
    error: 'M508.5-291.5Q520-303 520-320t-11.5-28.5Q497-360 480-360t-28.5 11.5Q440-337 440-320t11.5 28.5Q463-280 480-280t28.5-11.5Zm0-160Q520-463 520-480v-160q0-17-11.5-28.5T480-680q-17 0-28.5 11.5T440-640v160q0 17 11.5 28.5T480-440q17 0 28.5-11.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z',
    info: 'M440-280h80v-240h-80v240Zm40-320q17 0 28.5-11.5T520-640q0-17-11.5-28.5T480-680q-17 0-28.5 11.5T440-640q0 17 11.5 28.5T480-600Zm0 520q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z',
    arrow_drop_down: 'M480-360 280-560h400L480-360Z'
};

const FILLED_ICON_PATHS = {
    home: 'M160-200v-360q0-19 8.5-36t23.5-28l240-180q21-16 48-16t48 16l240 180q15 11 23.5 28t8.5 36v360q0 33-23.5 56.5T720-120H600q-17 0-28.5-11.5T560-160v-200q0-17-11.5-28.5T520-400h-80q-17 0-28.5 11.5T400-360v200q0 17-11.5 28.5T360-120H240q-33 0-56.5-23.5T160-200Z',
    settings: ICON_PATHS.settings
};

function setIcon(icon, name, variant = 'outline') {
    if (!icon) return;
    const d = (variant === 'filled' ? FILLED_ICON_PATHS[name] : null) || ICON_PATHS[name];
    if (!d) return;
    icon.dataset.icon = name;
    icon.dataset.iconVariant = variant;
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = `<svg viewBox="0 -960 960 960" aria-hidden="true"><path d="${d}"/></svg>`;
}

function applyIcons() {
    document.querySelectorAll('md-icon').forEach(icon => {
        const name = icon.dataset.icon || (icon.textContent ? icon.textContent.trim() : '');
        if (name) setIcon(icon, name);
    });
}

/* ---- Material You Palette Engine (NoMount / UranMount MD3) ---- */
const _PALETTE_ROLES = {
    light: {
        primary: ['primary', 40, 0.85],
        onPrimary: ['primary', 100, 0.0],
        primaryContainer: ['primary', 90, 0.55],
        onPrimaryContainer: ['primary', 10, 0.75],
        secondaryContainer: ['secondary', 90, 0.42],
        onSecondaryContainer: ['secondary', 14, 0.75],
        surface: ['neutral', 98, 0.40],
        background: ['neutral', 94, 0.65],
        surfaceContainer: ['neutral', 90, 0.35],
        surfaceContainerHigh: ['neutral', 87, 0.45],
        surfaceContainerHighest: ['neutral', 84, 0.55],
        onSurface: ['neutral', 10, 0.80],
        onSurfaceVariant: ['neutralVariant', 30, 0.16],
        outline: ['neutralVariant', 50, 0.20],
        error: ['error', 40, 0.85],
        onError: ['error', 100, 0.0],
        errorContainer: ['error', 90, 0.55],
        onErrorContainer: ['error', 10, 0.75],
    },
    dark: {
        primary: ['primary', 80, 0.55],
        onPrimary: ['primary', 20, 0.65],
        primaryContainer: ['primary', 30, 0.65],
        onPrimaryContainer: ['primary', 90, 0.45],
        secondaryContainer: ['secondary', 24, 0.50],
        onSecondaryContainer: ['secondary', 88, 0.35],
        surface: ['neutral', 10, 0.60],
        background: ['neutral', 6, 0.90],
        surfaceContainer: ['neutral', 12, 0.60],
        surfaceContainerHigh: ['neutral', 17, 0.60],
        surfaceContainerHighest: ['neutral', 22, 0.60],
        onSurface: ['neutral', 90, 0.06],
        onSurfaceVariant: ['neutralVariant', 75, 0.16],
        outline: ['neutralVariant', 60, 0.20],
        error: ['error', 75, 0.95],
        onError: ['error', 20, 0.65],
        errorContainer: ['error', 30, 0.75],
        onErrorContainer: ['error', 90, 0.45],
    },
};
_PALETTE_ROLES.amoled = Object.assign({}, _PALETTE_ROLES.dark, {
    surface: ['neutral', 0, 0],
    background: ['neutral', 0, 0],
    surfaceContainer: ['neutral', 5, 0.08],
    surfaceContainerHigh: ['neutral', 9, 0.12],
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

/* ---- Shell exec ---- */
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

/* ---- Translations & Rich Explanations ---- */
const I18N = {
    en: {
        nav_home: 'Home',
        nav_features: 'Features',
        nav_kernel: 'Kernel',
        nav_options: 'Options',
        lbl_driver: 'Driver & Module Version',
        lbl_kernel_kmi: 'Kernel & Active KMI',
        lbl_stealth: 'Module Stealth & Probe Map (-p)',
        lbl_manager: 'Root Manager & Supercall ABI',
        lbl_layers_section: 'Protection Layers (tap any card for details)',
        pill_missing: 'Missing',
        pill_all: 'All',
        kernel_sub: 'Loader behaviour, hook probing, and full 27 kernel parameter controls.',
        loader_controls: 'Loader & Diagnostics',
        early_load_title: 'Early Load (before Zygote)',
        early_load_desc: 'Loads susfs_guard_lkm.ko as soon as post-fs-data starts so apps see spoofed mounts and paths from first launch. Needs reboot.',
        kmi_override_title: 'Manual KMI Override',
        kmi_override_desc: 'Normally keep Auto. Pick a specific KMI only if uname matching selects the wrong .ko on a custom kernel. Needs reboot.',
        adv_mode_title: 'Advanced Settings Mode',
        adv_mode_desc: 'Unlocks every SusFS feature regardless of manager UI and exposes all 27 susfs_guard_lkm kernel parameters.',
        btn_probe: 'Rebuild Probe Map (-P)',
        btn_loadlog: 'View load.log',
        params_section: 'All Kernel Module Parameters (susfs_guard_lkm)',
        appearance: 'Appearance',
        language: 'Language',
        language_desc: 'Auto-detects Android system language or lets you choose English / Russian.',
        theme_mode: 'Theme',
        theme_desc: 'System, Light, Dark, or pure black AMOLED mode.',
        material_you: 'Material You',
        material_you_desc: 'Match your Android wallpaper Monet accent palette automatically.',
        custom_color: 'Custom Accent Color',
        custom_color_desc: 'Choose a preset or pick any custom accent color.',
        manager_filter_section: 'Root Manager Capability Filter',
        mgr_profile_title: 'Capability Profile',
        mgr_profile_desc: 'Auto hides features your manager already provides natively, showing only missing & LKM-exclusive controls.',
        maintenance_section: 'Maintenance & Diagnostics',
        btn_apply_now: 'Apply Config Now',
        btn_applylog: 'View apply.log',
        btn_copy_diag: 'Copy Diagnostics',
        btn_reset_all: 'Reset Custom Configs',
        btn_custom_hsv: 'Custom Color',
        done: 'Done',
        cancel: 'Cancel',
        copy: 'Copy',
        apply: 'Apply',
        add: 'Add',
        reset: 'Reset',
        del: 'Remove',
        no_ksu: 'KernelSU WebUI API unavailable. Open inside your root manager.',
        pending_reboot: 'Update or boot-time parameter staged — reboot device to apply boot-time changes.',
        state_early: 'Early Loaded',
        state_active: 'Active',
        state_builtin: 'Built-in Kernel',
        state_failed: 'Load Failed',
        state_wait: 'Not Loaded',
        probe_ready: 'Ready (fast boot)',
        probe_missing: 'Missing (will probe on next boot)',
        mod_hidden: 'Hidden from /proc/modules',
        mod_visible: 'VISIBLE in /proc/modules',
        saved_live: 'Applied live (no reboot)',
        saved_boot: 'Saved (takes effect on reboot)',
        err_save: 'Failed to apply action',
        copied: 'Copied to clipboard',
        copy_fail: 'Clipboard unavailable',
        theme_system: 'System',
        theme_light: 'Light',
        theme_dark: 'Dark',
        theme_amoled: 'AMOLED',
        lang_auto: 'Auto',
        mgr_auto: 'Auto',
        mgr_none: 'All Features',
        mgr_finasu: 'FinaSU / ReSukiSU',
        mgr_sukisu: 'SukiSU-Nova',
        badge_in_mgr: 'Also in Manager',
        badge_missing: 'Missing in Manager',
        badge_lkm: 'LKM Exclusive',
        badge_live: 'Live (No Reboot)',
        badge_boot: 'Reboot Required',
        features_all_done: 'Your root manager already covers standard SusFS controls. Enable "All" above or turn on Advanced Mode in Kernel tab to override any feature or edit all 27 kernel parameters.'
    },
    ru: {
        nav_home: 'Главная',
        nav_features: 'Функции',
        nav_kernel: 'Ядро',
        nav_options: 'Настройки',
        lbl_driver: 'Драйвер и версия модуля',
        lbl_kernel_kmi: 'Ядро и активный KMI',
        lbl_stealth: 'Скрытность и карта хуков (-p)',
        lbl_manager: 'Менеджер рута и Supercall ABI',
        lbl_layers_section: 'Слои защиты ядра (нажмите для описания)',
        pill_missing: 'Недостающие',
        pill_all: 'Все функции',
        kernel_sub: 'Поведение загрузчика, карта хуков и все 27 параметров модуля ядра.',
        loader_controls: 'Загрузчик и диагностика',
        early_load_title: 'Ранняя загрузка (до Zygote)',
        early_load_desc: 'Загружает susfs_guard_lkm.ko на старте post-fs-data, до запуска приложений. Требуется перезагрузка.',
        kmi_override_title: 'Ручной выбор KMI',
        kmi_override_desc: 'Оставьте «Авто». Выбирайте конкретный KMI только если для кастомного ядра нужен другой .ko файл (ребут).',
        adv_mode_title: 'Режим расширенной настройки',
        adv_mode_desc: 'Открывает ВСЕ функции SusFS поверх настроек менеджера и полный список из 27 параметров модуля ядра.',
        btn_probe: 'Пересобрать карту хуков (-P)',
        btn_loadlog: 'Журнал load.log',
        params_section: 'Все 27 параметров модуля (susfs_guard_lkm)',
        appearance: 'Внешний вид',
        language: 'Язык интерфейса',
        language_desc: 'Автоопределение языка Android или ручной выбор (Русский / English).',
        theme_mode: 'Тема оформления',
        theme_desc: 'Системная, Светлая, Тёмная или чёрная AMOLED.',
        material_you: 'Material You',
        material_you_desc: 'Автоматически брать акцентный цвет из обоев Android (Monet).',
        custom_color: 'Свой цвет акцента',
        custom_color_desc: 'Выберите готовый цвет или настройте оттенок вручную.',
        manager_filter_section: 'Фильтр способностей менеджера',
        mgr_profile_title: 'Профиль менеджера',
        mgr_profile_desc: '«Авто» скрывает функции, которые уже есть в вашем менеджере рута, оставляя только недостающие и уникальные LKM-настройки.',
        maintenance_section: 'Обслуживание и логи',
        btn_apply_now: 'Применить конфиг сейчас',
        btn_applylog: 'Журнал apply.log',
        btn_copy_diag: 'Скопировать диагностику',
        btn_reset_all: 'Сбросить все настройки',
        btn_custom_hsv: 'Свой цвет',
        done: 'Готово',
        cancel: 'Отмена',
        copy: 'Копировать',
        apply: 'Применить',
        add: 'Добавить',
        reset: 'Сброс',
        del: 'Убрать',
        no_ksu: 'API KernelSU WebUI недоступен. Откройте страницу через менеджер рута.',
        pending_reboot: 'Есть ожидающие boot-настройки или обновление — перезагрузите устройство.',
        state_early: 'Ранняя загрузка',
        state_active: 'Активен',
        state_builtin: 'Встроен в ядро',
        state_failed: 'Ошибка загрузки',
        state_wait: 'Не загружен',
        probe_ready: 'Готова (быстрый старт)',
        probe_missing: 'Отсутствует (создастся при загрузке)',
        mod_hidden: 'Скрыт из /proc/modules',
        mod_visible: 'ВИДЕН в /proc/modules',
        saved_live: 'Применено сразу (без ребута)',
        saved_boot: 'Сохранено (применится при перезагрузке)',
        err_save: 'Не удалось применить',
        copied: 'Скопировано в буфер',
        copy_fail: 'Буфер обмена недоступен',
        theme_system: 'Системная',
        theme_light: 'Светлая',
        theme_dark: 'Тёмная',
        theme_amoled: 'AMOLED',
        lang_auto: 'Авто',
        mgr_auto: 'Авто',
        mgr_none: 'Все функции',
        mgr_finasu: 'FinaSU / ReSukiSU',
        mgr_sukisu: 'SukiSU-Nova',
        badge_in_mgr: 'Есть в менеджере',
        badge_missing: 'Нет в менеджере',
        badge_lkm: 'Только в LKM',
        badge_live: 'Сразу без ребута',
        badge_boot: 'После ребута',
        features_all_done: 'Ваш менеджер уже содержит стандартные настройки SusFS. Переключите фильтр на «Все функции» выше или включите «Режим расширенной настройки» во вкладке «Ядро» для тонкой настройки всех 27 параметров.'
    }
};

const LAYER_DETAILS = {
    open_redirect: {
        shortEn: 'Redirect file opens by UID', shortRu: 'Переадресация openat() по UID',
        detailEn: 'Intercepts file opens (openat) from target paths and transparently serves a fake/clean file depending on the caller process UID scheme (non-app, root, non-su, unmounted).',
        detailRu: 'Перехватывает открытие файлов (openat) и подставляет чистый/подменный файл для выбранных процессов (обычные приложения, не-SU, размонтированные процессы).'
    },
    sus_path: {
        shortEn: 'Hide root files & folders', shortRu: 'Скрытие файлов и папок рута',
        detailEn: 'Makes specified paths and directories completely invisible (ENOENT) across stat, open, and directory listings (getdents) for non-root apps.',
        detailRu: 'Делает указанные файлы и папки невидимыми (ENOENT) при проверках stat, open и чтении каталогов (getdents) для обычных приложений.'
    },
    sus_kstat: {
        shortEn: 'Spoof inode, size & timestamps', shortRu: 'Подмена stat, inode и дат файлов',
        detailEn: 'Keeps spoofed original inode, device ID, size, and timestamps for modified files so detectors cannot spot replaced system binaries or APKs.',
        detailRu: 'Подменяет inode, размер и время изменения модифицированных файлов на оригинальные значения, чтобы детекторы не заметили подмену системных файлов.'
    },
    sus_mount: {
        shortEn: 'Hide overlay & module mounts', shortRu: 'Скрытие overlay и module mountinfo',
        detailEn: 'Filters suspicious mount entries from /proc/<pid>/mountinfo and /proc/mounts for non-SU processes and custom mount path prefixes.',
        detailRu: 'Убирает подозрительные точки монтирования (overlay, модули, /debug_ramdisk) из /proc/<pid>/mountinfo для обычных приложений.'
    },
    sus_map: {
        shortEn: 'Mask .so libraries in memory maps', shortRu: 'Скрытие .so из /proc/self/maps',
        detailEn: 'Hides mapped shared libraries or file-backed VMAs from /proc/<pid>/maps, smaps, and map_files (useful against Zygisk/LSPosed memory scans).',
        detailRu: 'Скрывает загруженные библиотеки (.so) и участки памяти в /proc/<pid>/maps, smaps и map_files (защита от сканеров Zygisk/LSPosed).'
    },
    uname: {
        shortEn: 'Spoof kernel release & version', shortRu: 'Подмена uname -r / -v',
        detailEn: 'Replaces utsname release and build version string returned by uname() so apps cannot fingerprint custom kernel tags like -dirty or KSU.',
        detailRu: 'Подменяет версию и строку сборки ядра в системном вызове uname(), скрывая кастомные теги сборки или признаки модифицированного ядра.'
    },
    spoof_cmdline: {
        shortEn: 'Spoof /proc/cmdline & bootconfig', shortRu: 'Подмена /proc/cmdline и bootconfig',
        detailEn: 'Serves a clean /proc/cmdline or /proc/bootconfig (e.g. verifiedbootstate=green) instead of unlocked bootloader flags.',
        detailRu: 'Подменяет содержимое /proc/cmdline и /proc/bootconfig на стоковое (например verifiedbootstate=green вместо orange).'
    },
    priority_uid: {
        shortEn: 'Hide root UIDs from priority probes', shortRu: 'Скрытие UID из getpriority/ioprio',
        detailEn: 'Makes getpriority(), setpriority(), and ioprio_* return -EINVAL for specified package UIDs so detector apps cannot probe whether other apps/managers exist by UID.',
        detailRu: 'Заставляет getpriority() и ioprio_* возвращать ошибку для выбранных пакетов (менеджеров), не давая детекторам проверять установленные приложения по UID.'
    }
};

/* Detailed descriptions for all 27 susfs_guard_lkm kernel module parameters */
const MODULE_PARAM_GROUPS = [
    {
        id: 'core',
        titleEn: 'Core & Stealth Controls',
        titleRu: 'Ядро LKM и маскировка',
        subEn: 'Module visibility, SELinux leak protection, and basic hook debugging.',
        subRu: 'Невидимость самого модуля, принудительное скрытие SELinux и базовая отладка.',
        items: [
            {
                name: 'expose_proc', type: 'bool', live: false,
                titleEn: 'Expose /proc/susfs_* nodes', titleRu: 'Узлы управления /proc/susfs_*',
                descEn: 'Creates root-only control files under /proc/susfs_*. Disable (0) only if you drive everything via supercall ABI and want zero /proc nodes.',
                descRu: 'Создаёт root-файлы управления /proc/susfs_*. Отключайте (0) только если хотите убрать даже root-узлы /proc и управлять лишь через supercall (susfs_ctl).'
            },
            {
                name: 'selinux_hide_force', type: 'bool', live: true,
                titleEn: 'Force SELinux Leak Hiding', titleRu: 'Принудительное скрытие SELinux',
                descEn: 'Forces SusFS to mask /sys/fs/selinux states and suspicious enforcing/context reads from unprivileged apps even if the manager leaves it off. Recommended: 1 on permissive/modified SELinux.',
                descRu: 'Принудительно маскирует состояние SELinux и контексты от обычных приложений. Рекомендуется 1 при проблемах с SELinux или использовании менеджеров без собственной обвязки.'
            },
            {
                name: 'enable_log', type: 'bool', live: false,
                titleEn: 'Verbose Kernel Log (Boot)', titleRu: 'Логирование в dmesg (при старте)',
                descEn: 'Turns kernel pr_info trace logs on immediately at insmod time. Leave 0 for daily use to keep dmesg clean.',
                descRu: 'Включает подробные логи SusFS в dmesg прямо при загрузке модуля. Для повседневного использования лучше 0.'
            },
            {
                name: 'hide_from_apps', type: 'int', live: true,
                titleEn: 'Hide Presence From Apps', titleRu: 'Скрывать признаки от приложений',
                descEn: 'Bitmap controlling extra filtering from app UIDs (>= 10000). Default 1.',
                descRu: 'Режим сокрытия внутренних признаков и /proc узлов от пользовательских приложений (UID >= 10000). По умолчанию 1.'
            },
            {
                name: 'hide_name', type: 'str', live: true,
                titleEn: 'Hidden Module Name Token', titleRu: 'Имя модуля для скрытия',
                descEn: 'Custom kernel module name hidden by the stealth list in /proc/modules and /sys/module filters.',
                descRu: 'Дополнительное имя модуля ядра, которое следует фильтровать в /proc/modules.'
            },
            {
                name: 'fail_layer', type: 'int', live: true,
                titleEn: 'Layer Failure Test Hook', titleRu: 'Тестовый сбой слоя (отладка)',
                descEn: 'Developer diagnostic switch to simulate hook layer failure (0 = normal operation). Keep 0.',
                descRu: 'Отладочный параметр для симуляции сбоя слоя хуков (0 = нормальная работа). Не меняйте без необходимости.'
            }
        ]
    },
    {
        id: 'engine',
        titleEn: 'Hook & VFS Engine',
        titleRu: 'Движок перехвата и VFS',
        subEn: 'Fine-tune VFS path matching speed, inline hooks, and diagnostic tracing.',
        subRu: 'Тонкая настройка скорости фильтрации путей VFS, inline-хуков и отладки.',
        items: [
            {
                name: 'vfs_inline', type: 'int', live: true,
                titleEn: 'VFS Inline Hook Mode', titleRu: 'Режим VFS Inline-хуков',
                descEn: 'Controls inline path interception mode vs tracepoint hooks (1 = active inline optimization).',
                descRu: 'Управляет использованием быстрого inline-перехвата в VFS вместо обходных хуков.'
            },
            {
                name: 'prefilter', type: 'bool', live: true,
                titleEn: 'Fast Path Prefilter', titleRu: 'Быстрая предфильтрация путей',
                descEn: 'Skips full sus_path rule lookup for paths that cannot match any registered rule. Keeps I/O fast.',
                descRu: 'Ускоряет файловые операции: пропускает тяжёлую проверку правил, если префикс пути точно не в списке sus_path. Лучше оставить 1.'
            },
            {
                name: 'create_commit', type: 'int', live: true,
                titleEn: 'Create Commit Mode', titleRu: 'Режим фиксации create_commit',
                descEn: 'Controls how newly created path rules commit to RCU snapshots.',
                descRu: 'Управляет режимом применения правил для вновь создаваемых путей и кэша dentry.'
            },
            {
                name: 'no_extra', type: 'int', live: true,
                titleEn: 'Disable Extra Compat Hooks', titleRu: 'Отключить доп. хуки (no_extra)',
                descEn: 'Set 0 to arm all stealth layers; non-zero disables optional compatibility hooks for stability testing.',
                descRu: 'Значение 0 включает все дополнительные слои защиты; >0 отключает их для проверки стабильности.'
            },
            {
                name: 'mount_dbg', type: 'int', live: true,
                titleEn: 'Mount Hiding Debug Level', titleRu: 'Отладка скрытия монтирований',
                descEn: 'Prints every mount filtering decision to dmesg (0 = silent, 1+ = verbose).',
                descRu: 'Выводит решения фильтрации mountinfo в dmesg (0 = тихо, 1 = подробно).'
            },
            {
                name: 'walk_dbg', type: 'int', live: true,
                titleEn: 'Path Walk Debug Level', titleRu: 'Отладка обхода путей (walk_dbg)',
                descEn: 'Logs sus_path lookup hits to dmesg (0 = silent). Turn on temporarily to debug stubborn path detections.',
                descRu: 'Логирует срабатывания sus_path при обходе каталогов в dmesg (0 = выкл).'
            }
        ]
    },
    {
        id: 'filters',
        titleEn: 'Mount, Map & UID Filters',
        titleRu: 'Фильтры монтирований, Map и UID',
        subEn: 'Direct kernel threshold parameters and command callbacks for dynamic lists.',
        subRu: 'Пороговые фильтры mount_id/inode и прямые callback-списки ядра.',
        items: [
            {
                name: 'min_mnt_id', type: 'num', live: true,
                titleEn: 'Minimum Mount ID Threshold', titleRu: 'Минимальный порог mount_id',
                descEn: 'Mounts with ID >= min_mnt_id may be treated as non-stock by auto mount hiding (0 = disabled / rule-based only).',
                descRu: 'Точки монтирования с ID >= этого порога могут автоматически скрываться (0 = только по правилам).'
            },
            {
                name: 'map_ino', type: 'num', live: true,
                titleEn: 'Watched SusMap Inode', titleRu: 'Целевой Inode для sus_map',
                descEn: 'Tracks a single specific inode in VMA /proc/self/maps hiding alongside file paths (0 = inactive).',
                descRu: 'Дополнительный фильтр по номеру inode для скрытия из /proc/self/maps (0 = не задано).'
            },
            {
                name: 'hide_modules', type: 'str', live: true,
                titleEn: 'Hidden Modules Callback', titleRu: 'Список скрытых модулей (cb)',
                descEn: 'Direct callback syntax: "add name", "del name", "set a,b", or "clear". Usually managed via Features tab.',
                descRu: 'Прямая команда для ядра: add имя, del имя, set a,b или clear. Удобнее менять во вкладке «Функции».'
            },
            {
                name: 'hide_mounts', type: 'str', live: true,
                titleEn: 'Hidden Mounts Callback', titleRu: 'Список префиксов mount (cb)',
                descEn: 'Direct callback syntax: "add /prefix", "del /prefix", "reset", or "clear".',
                descRu: 'Прямая команда префиксов mountinfo: add /префикс, del /префикс, reset или clear.'
            },
            {
                name: 'hide_list', type: 'str', live: true,
                titleEn: 'SusPath List Callback', titleRu: 'Список путей sus_path (cb)',
                descEn: 'Direct callback syntax: "add /path", "del /path", or "clear".',
                descRu: 'Прямая команда скрытия путей: add /путь, del /путь или clear.'
            },
            {
                name: 'priority_filter', type: 'str', live: true,
                titleEn: 'Priority UID Callback', titleRu: 'Список пакетов priority_uid (cb)',
                descEn: 'Direct callback syntax: "add pkg", "del pkg", "cover-set pkg1,pkg2", or "clear".',
                descRu: 'Прямая команда для фильтра UID: add пакет, del пакет, cover-set pkg1,pkg2 или clear.'
            }
        ]
    },
    {
        id: 'selinux',
        titleEn: 'SELinux Contexts',
        titleRu: 'Контексты SELinux',
        subEn: 'Context strings used when identifying SU domains or spoofing AVC denial logs.',
        subRu: 'Строки SELinux-контекстов для определения SU и подмены в логах AVC.',
        items: [
            {
                name: 'su_ctx', type: 'str', live: true,
                titleEn: 'SU Process Context', titleRu: 'Контекст SU-процесса',
                descEn: 'SELinux context treated as privileged root/SU (default: u:r:su:s0). Change only for custom root domains.',
                descRu: 'Контекст привилегированных SU-процессов (обычно u:r:su:s0).'
            },
            {
                name: 'avc_su_ctx', type: 'str', live: true,
                titleEn: 'AVC Source SU Context', titleRu: 'Исходный SU-контекст для AVC',
                descEn: 'Source context matched in kernel audit/AVC messages before replacing with avc_priv_app_ctx.',
                descRu: 'Контекст в сообщениях аудита SELinux, который нужно замаскировать при включённом AVC Spoof.'
            },
            {
                name: 'avc_priv_app_ctx', type: 'str', live: true,
                titleEn: 'AVC Spoofed Replacement Context', titleRu: 'Подменный контекст AVC (priv_app)',
                descEn: 'Neutral SELinux context written instead of su in spoofed audit messages (e.g. u:r:priv_app:s0:c512,c768).',
                descRu: 'Безопасный контекст, которым заменяется su в аудит-логах (например u:r:priv_app:s0:c512,c768).'
            },
            {
                name: 'or_su_ctx', type: 'str', live: true,
                titleEn: 'OpenRedirect SU Context', titleRu: 'Контекст SU для OpenRedirect',
                descEn: 'SELinux context exempt check for UID_NON_SU_PROC open_redirect scheme.',
                descRu: 'Контекст, по которому OpenRedirect отличает root/SU-процессы от обычных.'
            },
            {
                name: 'or_entry', type: 'bool', live: false,
                titleEn: 'OpenRedirect Entry Hook Mode', titleRu: 'Режим entry-хука OpenRedirect',
                descEn: 'Boot-time flag selecting how open_redirect intercepts syscall entry vs path lookup.',
                descRu: 'Флаг загрузки: определяет способ перехвата openat на входе системного вызова.'
            }
        ]
    },
    {
        id: 'uname',
        titleEn: 'Uname & Bootconfig Parameters',
        titleRu: 'Параметры Uname и Bootconfig',
        subEn: 'Direct kernel module parameters backing utsname and cmdline spoofing.',
        subRu: 'Параметры ядра, отвечающие за подмену uname и cmdline/bootconfig.',
        items: [
            {
                name: 'uname_spoof_enabled', type: 'bool', live: true,
                titleEn: 'Enable Uname Spoofing', titleRu: 'Включить подмену uname',
                descEn: 'Master switch for spoofing uname()->release and version for non-SU apps.',
                descRu: 'Главный переключатель подмены версии ядра (uname -r / -v) для обычных приложений.'
            },
            {
                name: 'release', type: 'str', live: true,
                titleEn: 'Spoofed utsname.release', titleRu: 'Подменная строка release (uname -r)',
                descEn: 'Replacement kernel release string (max 64 chars). Enter "default" to reset back to real kernel release.',
                descRu: 'Заменяемая строка версии ядра (до 64 символов). Введите «default» для возврата оригинала.'
            },
            {
                name: 'version', type: 'str', live: true,
                titleEn: 'Spoofed utsname.version', titleRu: 'Подменная строка version (uname -v)',
                descEn: 'Replacement kernel build string (#1 SMP PREEMPT ...). Enter "default" to reset.',
                descRu: 'Заменяемая строка сборки ядра (#1 SMP PREEMPT ...). «default» сбрасывает на оригинал.'
            },
            {
                name: 'bootconfig', type: 'str', live: true,
                titleEn: 'Fake cmdline / bootconfig param', titleRu: 'Подменный текст bootconfig',
                descEn: 'Text returned when non-SU apps read /proc/cmdline or /proc/bootconfig.',
                descRu: 'Строка, которую видят приложения при чтении /proc/cmdline или /proc/bootconfig.'
            }
        ]
    }
];

const MANAGER_PROFILES = {
    sukisu_nova: {
        label: 'SukiSU-Nova',
        native: new Set([
            'hide_sus_mnts', 'avc_spoof', 'enable_log', 'uname', 'bootconfig',
            'priority_uid_filter', 'sus_path_uid_filter', 'sus_path', 'sus_map',
            'sus_kstat', 'open_redirect'
        ])
    },
    sukisu_ultra: {
        label: 'SukiSU-Ultra',
        native: new Set([
            'hide_sus_mnts', 'avc_spoof', 'enable_log', 'uname', 'bootconfig',
            'sus_path_uid_filter', 'sus_path', 'sus_map', 'sus_kstat'
        ])
    },
    finasu: {
        label: 'FinaSU / ReSukiSU',
        native: new Set([
            'hide_sus_mnts', 'avc_spoof', 'enable_log', 'uname', 'bootconfig',
            'sus_path', 'sus_kstat', 'sus_map'
        ])
    },
    ksu_next: { label: 'KernelSU Next', native: new Set() },
    bakasu: { label: 'BakaSU', native: new Set() },
    apatch: { label: 'APatch', native: new Set() },
    ksu: { label: 'KernelSU', native: new Set() },
    unknown: { label: 'Root Manager', native: new Set() }
};

function detectBrowserLang() {
    const saved = localStorage.getItem('susfs_lang');
    if (saved === 'ru' || saved === 'en' || saved === 'auto') return saved;
    return 'auto';
}

const state = {
    langSetting: detectBrowserLang(),
    lang: (navigator.language || '').toLowerCase().startsWith('ru') ? 'ru' : 'en',
    advMode: localStorage.getItem('susfs_adv_mode') === '1',
    featureScope: localStorage.getItem('susfs_feat_scope') || 'missing',
    mgrProfile: localStorage.getItem('susfs_mgr_profile') || 'auto',
    activeView: 'view-home',
    dirtyBoot: false,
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
    showToast._t = setTimeout(() => el.classList.remove('show'), 2400);
}

function toBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
}

function shQ(s) {
    return "'" + String(s).replace(/'/g, "'\"'\"'") + "'";
}

function cmdWriteFile(path, text) {
    const b64 = toBase64(text);
    return `mkdir -p ${CFGDIR} && printf '%s' ${shQ(b64)} | (base64 -d 2>/dev/null || toybox base64 -d) > ${shQ(path + '.tmp')} && mv -f ${shQ(path + '.tmp')} ${shQ(path)}`;
}

/* ---- Snapshot Collection ---- */
const SNAPSHOT_CMD = [
    ['LOCALE', 'v=$(getprop persist.sys.locale 2>/dev/null); [ -n "$v" ] || v=$(getprop persist.sys.language 2>/dev/null); [ -n "$v" ] || v=$(getprop ro.product.locale 2>/dev/null); printf "%s\\n" "$v"'],
    ['SYS_LOADED', '[ -d /sys/module/susfs_guard_lkm ] && echo 1 || echo 0'],
    ['PROC_BUILTIN', '[ -e /proc/susfs_path ] && echo 1 || echo 0'],
    ['KO_VER', 'cat /sys/module/susfs_guard_lkm/version 2>/dev/null'],
    ['MOD_PROP', `cat ${MODDIR}/module.prop 2>/dev/null`],
    ['UPD_PROP', `cat ${UPDDIR}/module.prop 2>/dev/null`],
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
    ['SUS_PATH', 'cat /proc/susfs_path 2>/dev/null'],
    ['MOUNT_STAT', 'cat /sys/module/susfs_guard_lkm/parameters/mount_stat 2>/dev/null'],
    ['HIDE_MOUNTS', 'cat /proc/susfs_hide_mounts 2>/dev/null'],
    ['KSTAT', 'cat /proc/susfs_kstat 2>/dev/null'],
    ['OPEN_REDIRECT', 'cat /proc/susfs_open_redirect 2>/dev/null'],
    ['AVC_SPOOF', 'cat /proc/susfs_avc_spoof 2>/dev/null'],
    ['ENABLE_LOG', 'cat /proc/susfs_enable_log 2>/dev/null'],
    ['PRIORITY_UID', 'cat /proc/susfs_priority_uid 2>/dev/null'],
    ['HIDE_MODULES', 'cat /proc/susfs_hide_modules 2>/dev/null'],
    ['SYS_PARAMS', 'for f in /sys/module/susfs_guard_lkm/parameters/*; do [ -e "$f" ] || continue; echo "${f##*/}=$(cat "$f" 2>/dev/null | head -n 1)"; done'],
    ['CTL_VER', `[ -x ${CTLBIN} ] && ${CTLBIN} version 2>/dev/null || true`],
    ['CTL_VAR', `[ -x ${CTLBIN} ] && ${CTLBIN} variant 2>/dev/null || true`],
    ['MGR_PKGS', "pm list packages 2>/dev/null | grep -E 'sukisu|finasu|bakasu|resukisu|wildksu|rifsxd|kernelsu|apatch' || true"],
    ['KSU_VER', '(ksud -V || /data/adb/ksu/bin/ksud -V || /data/adb/apd -V) 2>/dev/null || true'],
    ['KSU_HELP', '(ksud susfs --help || /data/adb/ksu/bin/ksud susfs --help) 2>/dev/null | head -n 50 || true'],
    ['MOD_IDS', 'ls -1 /data/adb/modules 2>/dev/null || true'],
    ['PERSIST_RT', `cat ${CFGDIR}/runtime.conf 2>/dev/null || true`],
    ['PERSIST_PARAMS', `cat ${CFGDIR}/params.conf 2>/dev/null || true`],
    ['PERSIST_BOOTCFG', `cat ${CFGDIR}/bootconfig.txt 2>/dev/null || true`],
    ['PERSIST_PATH', `cat ${CFGDIR}/sus_path.list 2>/dev/null || true`],
    ['PERSIST_PATH_LOOP', `cat ${CFGDIR}/sus_path_loop.list 2>/dev/null || true`],
    ['PERSIST_MAP', `cat ${CFGDIR}/sus_map.list 2>/dev/null || true`],
    ['PERSIST_KSTAT', `cat ${CFGDIR}/sus_kstat.list 2>/dev/null || true`],
    ['PERSIST_REDIR', `cat ${CFGDIR}/open_redirect.list 2>/dev/null || true`],
    ['PERSIST_HIDE_MODS', `cat ${CFGDIR}/hide_modules.list 2>/dev/null || true`],
    ['PERSIST_HIDE_MNTS', `cat ${CFGDIR}/hide_mounts.list 2>/dev/null || true`],
    ['LOAD_LOG', `cat ${MODDIR}/load.log 2>/dev/null`],
    ['APPLY_LOG', `cat ${CFGDIR}/apply.log 2>/dev/null`]
].map(p => `printf '\\n@@K:${p[0]}@@\\n'; ${p[1]}`).join('; ');

function parseSections(raw) {
    const map = {};
    let cur = null;
    for (const line of raw.split(/\r?\n/)) {
        const m = line.match(/^@@K:([A-Z0-9_]+)@@$/);
        if (m) { cur = m[1]; map[cur] = []; }
        else if (cur !== null) map[cur].push(line);
    }
    const out = {};
    for (const k of Object.keys(map)) out[k] = map[k].join('\n').trim();
    return out;
}

function parseProp(txt, key) {
    const m = txt.match(new RegExp(`^${key}=(.*)$`, 'm'));
    return m ? m[1].trim() : '';
}

function parseKV(txt) {
    const out = {};
    for (const line of (txt || '').split(/\r?\n/)) {
        const s = line.trim();
        if (!s || s.startsWith('#')) continue;
        const eq = line.indexOf('=');
        if (eq > 0) out[line.slice(0, eq).trim()] = line.slice(eq + 1);
    }
    return out;
}

const parseLines = (txt) => (txt || '').split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith('#'));
const countNonEmpty = (txt) => txt ? txt.split(/\r?\n/).filter(l => l.trim().length > 0).length : 0;
const boolVal = (v) => v === '1' || v === 'Y' || v === 'y' || v === 'true';

function detectManager(s) {
    const pkgs = (s.MGR_PKGS || '').toLowerCase();
    const kver = (s.KSU_VER || '').toLowerCase();
    const help = (s.KSU_HELP || '').toLowerCase();
    const hasSusfs4Ksu = parseLines(s.MOD_IDS || '').includes('susfs4ksu');

    let key = 'unknown';
    if (pkgs.includes('finasu') || kver.includes('finasu')) key = 'finasu';
    else if (pkgs.includes('nova') || kver.includes('nova') || (pkgs.includes('sukisu') && help.includes('open_redirect'))) key = 'sukisu_nova';
    else if (pkgs.includes('sukisu') || kver.includes('sukisu')) key = 'sukisu_ultra';
    else if (pkgs.includes('resukisu') || pkgs.includes('wildksu') || kver.includes('resukisu')) key = 'finasu';
    else if (pkgs.includes('rifsxd') || kver.includes('next')) key = 'ksu_next';
    else if (pkgs.includes('bakasu') || kver.includes('bakasu')) key = 'bakasu';
    else if (pkgs.includes('apatch') || kver.includes('apatch')) key = 'apatch';
    else if (pkgs.includes('kernelsu') || kver.includes('ksud')) key = 'ksu';

    const profile = MANAGER_PROFILES[key] || MANAGER_PROFILES.unknown;
    const native = new Set(profile.native);
    if (hasSusfs4Ksu) {
        ['hide_sus_mnts', 'avc_spoof', 'enable_log', 'uname', 'bootconfig', 'sus_path', 'sus_kstat', 'sus_map'].forEach(x => native.add(x));
    }
    if (help.includes('priority')) native.add('priority_uid_filter');
    if (help.includes('open_redirect')) native.add('open_redirect');
    if (help.includes('sus_path_uid')) native.add('sus_path_uid_filter');

    return { key, label: profile.label, hasSusfs4Ksu, native };
}

function effectiveNativeSet(p) {
    if (state.mgrProfile === 'none') return new Set();
    if (state.mgrProfile === 'finasu') return MANAGER_PROFILES.finasu.native;
    if (state.mgrProfile === 'sukisu') return MANAGER_PROFILES.sukisu_nova.native;
    return p.manager.native;
}

function parseTelemetry(s) {
    const sysLoaded = s.SYS_LOADED === '1';
    const procBuiltin = s.PROC_BUILTIN === '1';
    const bootId = s.BOOT_ID || '';
    const earlyLines = (s.EARLY_STATE || '').split(/\r?\n/);
    const earlyActive = sysLoaded && bootId && earlyLines[0] === bootId;
    const loadLog = s.LOAD_LOG || '';
    const loadFailed = !sysLoaded && !procBuiltin && /(failed|timed out|refusing)/i.test(loadLog);

    let loadState = 'wait';
    if (earlyActive) loadState = 'early';
    else if (sysLoaded) loadState = 'loaded';
    else if (procBuiltin) loadState = 'builtin';
    else if (loadFailed) loadState = 'failed';

    const kmiMatches = loadLog.match(/(?:android\d+-\d+\.\d+)/g);
    let kmiMode = 'none';
    if (procBuiltin && !sysLoaded) kmiMode = 'builtin';
    else if (/kmi_override:/i.test(loadLog)) kmiMode = 'custom';
    else if (/ksud boot-info current-kmi:/i.test(loadLog)) kmiMode = 'ksud';
    else if (sysLoaded || kmiMatches) kmiMode = 'auto';

    const activeKmi = earlyActive && earlyLines[1]
        ? earlyLines[1].split(' ')[0]
        : (kmiMatches ? kmiMatches[kmiMatches.length - 1] : (s.KMI_OVERRIDE || ''));

    const sysParams = parseKV(s.SYS_PARAMS);
    const persistParams = parseKV(s.PERSIST_PARAMS);
    const persistRt = parseKV(s.PERSIST_RT);

    const klogVal = s.ENABLE_LOG || sysParams.enable_log || persistRt.enable_log || '';
    const avcVal = s.AVC_SPOOF || persistRt.avc_spoof || '';

    const layers = Object.keys(LAYER_DETAILS).map(id => {
        let dot = 'off', meta = '';
        if (id === 'open_redirect') {
            const n = countNonEmpty(s.OPEN_REDIRECT) || parseLines(s.PERSIST_REDIR).length;
            dot = n > 0 ? 'on' : ((sysLoaded || procBuiltin) ? 'mid' : 'off');
            meta = `${n} ${tr('rules', 'правил')}`;
        } else if (id === 'sus_path') {
            const n = countNonEmpty(s.SUS_PATH) || parseLines(s.PERSIST_PATH).length;
            dot = n > 0 ? 'on' : ((sysLoaded || procBuiltin) ? 'mid' : 'off');
            meta = `${n} ${tr('rules', 'правил')}`;
        } else if (id === 'sus_kstat') {
            const n = countNonEmpty(s.KSTAT) || parseLines(s.PERSIST_KSTAT).length;
            dot = n > 0 ? 'on' : ((sysLoaded || procBuiltin) ? 'mid' : 'off');
            meta = `${n} ${tr('rules', 'правил')}`;
        } else if (id === 'sus_mount') {
            const m = sysParams.mount_stat || s.MOUNT_STAT || '';
            const h = countNonEmpty(s.HIDE_MOUNTS);
            dot = (m || h > 0) ? 'on' : ((sysLoaded || procBuiltin) ? 'mid' : 'off');
            meta = m ? m.split(/\s+/).slice(0, 3).join(' ') : (h ? `${h} prefixes` : tr('Ready', 'Готов'));
        } else if (id === 'sus_map') {
            const n = parseLines(s.PERSIST_MAP).length;
            dot = (n > 0 || (sysParams.map_ino && sysParams.map_ino !== '0')) ? 'on' : ((sysLoaded || procBuiltin) ? 'mid' : 'off');
            meta = n ? `${n} ${tr('rules', 'правил')}` : tr('Armed', 'Активен');
        } else if (id === 'uname') {
            const on = boolVal(sysParams.uname_spoof_enabled || '');
            dot = on ? 'on' : ((sysLoaded || procBuiltin) ? 'mid' : 'off');
            meta = on ? (sysParams.release || persistRt.uname_release || 'custom') : tr('Default', 'Сток');
        } else if (id === 'spoof_cmdline') {
            const on = !!(sysParams.bootconfig || s.PERSIST_BOOTCFG);
            dot = on ? 'on' : ((sysLoaded || procBuiltin) ? 'mid' : 'off');
            meta = on ? tr('Spoofed', 'Подменён') : tr('Default', 'Сток');
        } else if (id === 'priority_uid') {
            const line = s.PRIORITY_UID || '';
            dot = line && !/0\s*apps/i.test(line) ? 'on' : ((sysLoaded || procBuiltin) ? 'mid' : 'off');
            meta = line ? line.split(/\r?\n/)[0].slice(0, 24) : tr('Armed', 'Готов');
        }
        return { id, dot, meta };
    });

    return {
        locale: s.LOCALE || '',
        sysLoaded,
        procBuiltin,
        loadState,
        koVer: s.KO_VER || '',
        modVer: parseProp(s.MOD_PROP, 'version'),
        updPending: s.UPD_PENDING === '1',
        kernel: s.KERNEL || '',
        kmis: (s.KMIS || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean),
        kmiOverride: s.KMI_OVERRIDE || '',
        activeKmi,
        kmiMode,
        probeMap: s.PROBE_MAP === '1',
        inProcModules: s.IN_PROC_MODULES === '1',
        exposeProc: s.EXPOSE_PROC ? boolVal(s.EXPOSE_PROC) : null,
        procNodes: parseInt(s.PROC_NODES || '0', 10) || 0,
        earlyCfg: s.EARLY_CFG === '1',
        klogOn: klogVal ? boolVal(klogVal) : false,
        avcOn: avcVal ? boolVal(avcVal) : false,
        hideMntsOn: persistRt.hide_sus_mnts ? boolVal(persistRt.hide_sus_mnts) : false,
        selinuxForceOn: sysParams.selinux_hide_force ? boolVal(sysParams.selinux_hide_force) : boolVal(persistRt.selinux_hide_force || '0'),
        ctlVer: s.CTL_VER || '',
        ctlVar: s.CTL_VAR || '',
        manager: detectManager(s),
        sysParams,
        persistParams,
        persistRt,
        persistBootcfg: s.PERSIST_BOOTCFG || '',
        lists: {
            sus_path: parseLines(s.PERSIST_PATH),
            sus_path_loop: parseLines(s.PERSIST_PATH_LOOP),
            sus_map: parseLines(s.PERSIST_MAP),
            sus_kstat: parseLines(s.PERSIST_KSTAT),
            open_redirect: parseLines(s.PERSIST_REDIR),
            hide_modules: parseLines(s.PERSIST_HIDE_MODS),
            hide_mounts: parseLines(s.PERSIST_HIDE_MNTS)
        },
        layers,
        loadLog,
        applyLog: s.APPLY_LOG || ''
    };
}

/* ---- Persistence + Live Application ---- */
async function persistKV(filePath, key, val) {
    const raw = filePath.endsWith('params.conf') ? (state.snap?.PERSIST_PARAMS || '') : (state.snap?.PERSIST_RT || '');
    const map = parseKV(raw);
    if (val === null || val === undefined || val === '') delete map[key];
    else map[key] = String(val);
    const out = Object.keys(map).sort().map(k => `${k}=${map[k]}`).join('\n') + (Object.keys(map).length ? '\n' : '');
    await runShell(cmdWriteFile(filePath, out));
}

async function persistList(fileName, lines) {
    const clean = lines.map(s => s.trim()).filter(Boolean);
    const out = clean.length ? (clean.join('\n') + '\n') : '';
    await runShell(cmdWriteFile(`${CFGDIR}/${fileName}`, out));
}

async function execCtlOrProc(ctlArgs, procNode, procPayload) {
    const cmds = [];
    if (ctlArgs) cmds.push(`[ -x ${CTLBIN} ] && ${CTLBIN} ${ctlArgs}`);
    if (procNode && procPayload !== null) cmds.push(`[ -e ${procNode} ] && printf '%s\\n' ${shQ(procPayload)} > ${shQ(procNode)}`);
    if (!cmds.length) return;
    await runShell(`{ ${cmds.join(' || ')}; }`);
}

/* ---- UI Helpers ---- */
function makeChip(text, cls = '') {
    const c = document.createElement('span');
    c.className = 'md-chip' + (cls ? ' ' + cls : '');
    c.textContent = text;
    return c;
}

function makeExplain(whatEn, whatRu, exEn, exRu) {
    const box = document.createElement('div');
    box.className = 'explain-box';
    const d1 = document.createElement('div');
    d1.innerHTML = `<b>${tr('What it does:', 'Что делает:')}</b> ${tr(whatEn, whatRu)}`;
    box.appendChild(d1);
    if (exEn || exRu) {
        const d2 = document.createElement('div');
        d2.innerHTML = `<b>${tr('Tip / Example:', 'Совет / Пример:')}</b> ${tr(exEn, exRu)}`;
        box.appendChild(d2);
    }
    return box;
}

function makeMdSwitch(checked, onChange) {
    const label = document.createElement('label');
    label.className = 'custom-switch';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.className = 'switch-input';
    input.checked = !!checked;
    const track = document.createElement('span');
    track.className = 'switch-track';
    track.innerHTML = '<span class="switch-thumb"></span>';
    label.appendChild(input);
    label.appendChild(track);
    input.addEventListener('change', async () => {
        const next = input.checked;
        label.classList.add('switch-busy');
        try {
            await onChange(next);
            showToast(t('saved_live'));
        } catch (_) {
            input.checked = !next;
            showToast(t('err_save'));
        } finally {
            label.classList.remove('switch-busy');
            refresh();
        }
    });
    return label;
}

function buildFeatureCard(meta, isNative) {
    const card = document.createElement('div');
    card.className = 'module-card';

    const top = document.createElement('div');
    top.className = 'feat-top-row';
    const titleCol = document.createElement('div');
    titleCol.className = 'feat-title-col';

    const h3 = document.createElement('h3');
    h3.className = 'feat-title';
    h3.textContent = tr(meta.titleEn, meta.titleRu);
    titleCol.appendChild(h3);

    const chips = document.createElement('div');
    chips.className = 'chip-row';
    if (meta.lkmOnly) chips.appendChild(makeChip(t('badge_lkm'), 'primary'));
    else if (isNative) chips.appendChild(makeChip(t('badge_in_mgr')));
    else chips.appendChild(makeChip(t('badge_missing'), 'primary'));
    chips.appendChild(makeChip(t(meta.bootOnly ? 'badge_boot' : 'badge_live'), meta.bootOnly ? 'secondary' : 'ok'));
    titleCol.appendChild(chips);
    top.appendChild(titleCol);

    if (meta.type === 'toggle') {
        top.appendChild(makeMdSwitch(meta.checked, meta.onToggle));
    }
    card.appendChild(top);

    card.appendChild(makeExplain(meta.whatEn, meta.whatRu, meta.exEn, meta.exRu));

    if (meta.renderControls) {
        card.appendChild(meta.renderControls());
    }
    return card;
}

/* ---- Render Views ---- */
function renderHome(p) {
    const hc = $('home-status-card');
    hc.classList.remove('inactive');
    const stIcon = $('status-icon');
    const title = $('status-title');
    const sub = $('status-subtitle');
    const badge = $('status-badge');

    if (p.loadState === 'early' || p.loadState === 'loaded' || p.loadState === 'builtin') {
        setIcon(stIcon, 'check_circle');
        title.textContent = t('state_' + (p.loadState === 'loaded' ? 'active' : p.loadState));
        badge.textContent = p.loadState === 'early' ? 'EARLY' : (p.loadState === 'builtin' ? 'BUILTIN' : 'LKM');
        const activeLayers = p.layers.filter(l => l.dot === 'on').length;
        sub.textContent = `${p.manager.label} • ${activeLayers}/8 ${tr('layers active', 'слоёв активно')} • ${p.inProcModules ? tr('visible', 'виден') : tr('hidden', 'скрыт')}`;
    } else {
        hc.classList.add('inactive');
        setIcon(stIcon, 'error');
        title.textContent = p.loadState === 'failed' ? t('state_failed') : t('state_wait');
        badge.textContent = p.loadState === 'failed' ? 'ERR' : 'WAIT';
        sub.textContent = tr('Tap to inspect kernel load.log', 'Нажмите, чтобы открыть load.log');
    }

    $('val-driver').textContent = `${p.koVer || (p.procBuiltin ? 'built-in' : '—')}  (zip ${p.modVer || '—'})`;
    $('val-kernel').textContent = `${p.kernel || '—'}  [${p.activeKmi || '?'} · ${p.kmiMode}]`;
    $('val-stealth').textContent = `${p.sysLoaded ? (p.inProcModules ? t('mod_visible') : t('mod_hidden')) : '—'} • ${p.probeMap ? t('probe_ready') : t('probe_missing')} • ${p.procNodes} /proc`;
    $('val-manager').textContent = `${p.manager.label}${p.manager.hasSusfs4Ksu ? ' (+susfs4ksu)' : ''} • ${p.ctlVer ? `${p.ctlVer} ${p.ctlVar}` : tr('supercall n/a', 'supercall н/д')}`;

    const rb = $('reboot-banner');
    if (p.updPending || state.dirtyBoot) {
        $('reboot-banner-text').textContent = t('pending_reboot');
        rb.classList.add('show');
    } else {
        rb.classList.remove('show');
    }

    const lg = $('layers-grid');
    lg.innerHTML = '';
    for (const l of p.layers) {
        const det = LAYER_DETAILS[l.id] || {};
        const card = document.createElement('div');
        card.className = 'layer-card';
        card.innerHTML = `
            <div class="layer-card-top">
                <span class="layer-card-name">${l.id}</span>
                <span class="state-dot ${l.dot}"></span>
            </div>
            <div class="layer-card-meta">${l.meta}</div>
            <div class="layer-card-hint">${tr(det.shortEn, det.shortRu)}</div>
        `;
        card.addEventListener('click', () => {
            openInfoDialog(l.id, `${tr(det.shortEn, det.shortRu)}\n\n${tr(det.detailEn, det.detailRu)}`);
        });
        lg.appendChild(card);
    }
}

function renderFeatures(p) {
    const native = effectiveNativeSet(p);
    const showAll = state.advMode || state.featureScope === 'all';
    $('pill-missing').classList.toggle('selected', !showAll);
    $('pill-all').classList.toggle('selected', showAll);

    const makeRuleListControls = (opts) => () => {
        const wrap = document.createElement('div');
        wrap.className = 'input-stack';
        const row = document.createElement('div');
        row.className = opts.stack ? 'input-stack' : 'input-row';

        const inputs = [];
        for (const f of opts.fields) {
            let el;
            if (f.type === 'select') {
                el = document.createElement('select');
                el.className = 'md-select';
                for (const o of f.options) {
                    const op = document.createElement('option');
                    op.value = o.value;
                    op.textContent = tr(o.labelEn || o.label, o.labelRu || o.label);
                    el.appendChild(op);
                }
            } else {
                el = document.createElement('input');
                el.type = 'text';
                el.className = 'md-input mono';
                el.placeholder = f.placeholder || '';
            }
            inputs.push(el);
            row.appendChild(el);
        }

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-hot-action primary';
        btn.textContent = opts.btnLabel || t('add');
        btn.addEventListener('click', async () => {
            const vals = inputs.map(i => i.value.trim());
            if (!vals[0]) return;
            btn.disabled = true;
            try {
                await opts.onAdd(vals);
                inputs.forEach(i => { if (i.tagName === 'INPUT') i.value = ''; });
                showToast(t('saved_live'));
            } catch (_) {
                showToast(t('err_save'));
            } finally {
                btn.disabled = false;
                refresh();
            }
        });
        row.appendChild(btn);
        wrap.appendChild(row);

        if (opts.items && opts.items.length) {
            const chips = document.createElement('div');
            chips.className = 'chip-row';
            for (const it of opts.items) {
                const ch = document.createElement('span');
                ch.className = 'md-chip rule-chip';
                const sp = document.createElement('span');
                sp.textContent = it;
                const x = document.createElement('button');
                x.type = 'button';
                x.className = 'md-chip-del';
                x.textContent = '×';
                x.addEventListener('click', async () => {
                    x.disabled = true;
                    try {
                        await opts.onRemove(it);
                        showToast(t('saved_live'));
                    } catch (_) {
                        showToast(t('err_save'));
                    } finally {
                        refresh();
                    }
                });
                ch.appendChild(sp);
                ch.appendChild(x);
                chips.appendChild(ch);
            }
            wrap.appendChild(chips);
        }
        return wrap;
    };

    const specs = [
        {
            id: 'selinux_hide_force', lkmOnly: true, type: 'toggle',
            titleEn: 'SELinux Force Hide', titleRu: 'Принудительное скрытие SELinux',
            whatEn: 'Forces SusFS LKM to hide suspicious SELinux states, enforcing mismatches, and root context traces from user apps even if your root manager lacks this option.',
            whatRu: 'Принудительно скрывает от приложений утечки состояния SELinux и контекстов root/su, даже если в вашем менеджере рута нет встроенного переключателя.',
            exEn: 'Recommended ON when detectors flag SELinux status or on kernels with permissive debug domains.',
            exRu: 'Рекомендуется ВКЛ, если детекторы рута ругаются на SELinux или кастомные домены.',
            checked: p.selinuxForceOn,
            onToggle: async (on) => {
                await persistKV(`${CFGDIR}/runtime.conf`, 'selinux_hide_force', on ? '1' : '0');
                await runShell(`[ -e /sys/module/susfs_guard_lkm/parameters/selinux_hide_force ] && printf '%s' ${on ? '1' : '0'} > /sys/module/susfs_guard_lkm/parameters/selinux_hide_force || true`);
            }
        },
        {
            id: 'hide_modules', lkmOnly: true, type: 'list',
            titleEn: 'Hide Kernel Modules (/proc/modules)', titleRu: 'Скрытие модулей ядра (/proc/modules)',
            whatEn: 'Strips specified .ko kernel module names from /proc/modules, /sys/module queries, and kallsyms checks.',
            whatRu: 'Полностью удаляет указанные имена загруженных .ko модулей из /proc/modules и фильтрует обращения к ним.',
            exEn: 'Add "susfs_guard_lkm" or "uranmount" if an app scans /proc/modules directly.',
            exRu: 'Добавьте «susfs_guard_lkm» или «uranmount», чтобы приложения не видели загруженные .ko драйверы.',
            renderControls: makeRuleListControls({
                fields: [{ type: 'text', placeholder: 'uranmount' }],
                items: p.lists.hide_modules,
                onAdd: async ([name]) => {
                    const next = Array.from(new Set(p.lists.hide_modules.concat([name])));
                    await persistList('hide_modules.list', next);
                    await execCtlOrProc(null, '/proc/susfs_hide_modules', `add ${name}`);
                },
                onRemove: async (it) => {
                    await persistList('hide_modules.list', p.lists.hide_modules.filter(x => x !== it));
                    await execCtlOrProc(null, '/proc/susfs_hide_modules', `del ${it}`);
                }
            })
        },
        {
            id: 'hide_mounts', lkmOnly: true, type: 'list',
            titleEn: 'Hidden Mount Path Prefixes', titleRu: 'Скрытие точек монтирования по префиксу',
            whatEn: 'Adds extra path prefixes hidden inside /proc/<pid>/mountinfo and /proc/mounts alongside normal sus_mount hiding.',
            whatRu: 'Скрывает любые точки монтирования, путь которых начинается с заданного префикса, из /proc/<pid>/mountinfo.',
            exEn: 'Examples: /debug_ramdisk, /data/adb/modules, /dev/.uranmount_img',
            exRu: 'Примеры: /debug_ramdisk, /data/adb/modules, /dev/.uranmount_img',
            renderControls: makeRuleListControls({
                fields: [{ type: 'text', placeholder: '/debug_ramdisk' }],
                items: p.lists.hide_mounts,
                onAdd: async ([pfx]) => {
                    const next = Array.from(new Set(p.lists.hide_mounts.concat([pfx])));
                    await persistList('hide_mounts.list', next);
                    await execCtlOrProc(null, '/proc/susfs_hide_mounts', `add ${pfx}`);
                },
                onRemove: async (it) => {
                    await persistList('hide_mounts.list', p.lists.hide_mounts.filter(x => x !== it));
                    await execCtlOrProc(null, '/proc/susfs_hide_mounts', `del ${it}`);
                }
            })
        },
        {
            id: 'hide_sus_mnts', lkmOnly: false, type: 'toggle',
            titleEn: 'Hide SusFS Mounts for Apps', titleRu: 'Скрывать монтирования для не-SU процессов',
            whatEn: 'Automatically hides root-created bind mounts and overlayfs module mounts for all non-SU processes via SusFS supercall.',
            whatRu: 'Скрывает системные и модульные монтирования (bind / overlayfs) для всех процессов без прав SU через supercall ядра.',
            exEn: 'Enable unless your apps explicitly need to inspect modified mount tables.',
            exRu: 'Рекомендуется ВКЛ: скрывает следы оверлеев и bind-монтирований модулей.',
            checked: p.hideMntsOn,
            onToggle: async (on) => {
                await persistKV(`${CFGDIR}/runtime.conf`, 'hide_sus_mnts', on ? '1' : '0');
                await execCtlOrProc(`hide-mounts ${on ? '1' : '0'}`, null, null);
            }
        },
        {
            id: 'avc_spoof', lkmOnly: false, type: 'toggle',
            titleEn: 'AVC Audit Log Spoofing', titleRu: 'Маскировка AVC логов (SELinux)',
            whatEn: 'Rewrites "u:r:su:s0" to a harmless priv_app context inside kernel AVC denial records so audit/logcat does not reveal root.',
            whatRu: 'Заменяет упоминания «u:r:su:s0» в системных сообщениях SELinux audit (AVC) на нейтральный контекст priv_app.',
            exEn: 'Keep ON if root managers or modules trigger SELinux audit entries.',
            exRu: 'Включайте для защиты от проверки logcat/auditd на наличие SELinux denial от su.',
            checked: p.avcOn,
            onToggle: async (on) => {
                await persistKV(`${CFGDIR}/runtime.conf`, 'avc_spoof', on ? '1' : '0');
                await execCtlOrProc(`avc-spoof ${on ? '1' : '0'}`, '/proc/susfs_avc_spoof', on ? '1' : '0');
            }
        },
        {
            id: 'enable_log', lkmOnly: false, type: 'toggle',
            titleEn: 'SusFS Kernel Debug Log', titleRu: 'Журнал работы SusFS в ядре',
            whatEn: 'Enables verbose dmesg tracing of SusFS hooks and supercalls in real time without rebooting.',
            whatRu: 'Включает подробную запись срабатываний SusFS в dmesg прямо на лету (без перезагрузки).',
            exEn: 'Leave OFF normally; enable only while troubleshooting hidden paths or redirects.',
            exRu: 'Обычный режим — ВЫКЛ. Включайте только при отладке правил.',
            checked: p.klogOn,
            onToggle: async (on) => {
                await persistKV(`${CFGDIR}/runtime.conf`, 'enable_log', on ? '1' : '0');
                await execCtlOrProc(`log ${on ? '1' : '0'}`, '/proc/susfs_enable_log', on ? '1' : '0');
            }
        },
        {
            id: 'priority_uid_filter', lkmOnly: false, type: 'form',
            titleEn: 'Priority UID Filter', titleRu: 'Фильтр Priority UID (скрытие приложений по UID)',
            whatEn: 'Hides selected package UIDs from getpriority(), setpriority(), and ioprio_* syscalls so root detectors cannot discover installed root tools by probing UID ranges.',
            whatRu: 'Не даёт детекторам (через вызовы getpriority/ioprio_get) проверять, установлен ли менеджер рута или LSPosed по номеру его UID.',
            exEn: 'Comma-separated package names, e.g. org.lsposed.manager,com.termux',
            exRu: 'Укажите имена пакетов через запятую, например: org.lsposed.manager,com.termux',
            renderControls: () => {
                const wrap = document.createElement('div');
                wrap.className = 'input-stack';
                const inp = document.createElement('input');
                inp.type = 'text';
                inp.className = 'md-input mono';
                inp.placeholder = 'com.example.tool,org.lsposed.manager';
                inp.value = p.persistRt.priority_uid_filter === '__CLEAR__' ? '' : (p.persistRt.priority_uid_filter || '');
                const row = document.createElement('div');
                row.className = 'input-row';
                row.appendChild(inp);
                const applyB = document.createElement('button');
                applyB.type = 'button';
                applyB.className = 'btn-hot-action primary';
                applyB.textContent = t('apply');
                const clrB = document.createElement('button');
                clrB.type = 'button';
                clrB.className = 'btn-hot-action tonal';
                clrB.textContent = t('reset');
                applyB.addEventListener('click', async () => {
                    const v = inp.value.trim();
                    if (!v) return;
                    applyB.disabled = true;
                    try {
                        await persistKV(`${CFGDIR}/runtime.conf`, 'priority_uid_filter', v);
                        await execCtlOrProc(`priority-uid-filter ${shQ(v)}`, '/proc/susfs_priority_uid', `cover-set ${v}`);
                        showToast(t('saved_live'));
                    } catch (_) { showToast(t('err_save')); }
                    finally { applyB.disabled = false; refresh(); }
                });
                clrB.addEventListener('click', async () => {
                    clrB.disabled = true;
                    try {
                        await persistKV(`${CFGDIR}/runtime.conf`, 'priority_uid_filter', null);
                        await execCtlOrProc(null, '/proc/susfs_priority_uid', 'clear');
                        showToast(t('saved_live'));
                    } catch (_) { showToast(t('err_save')); }
                    finally { clrB.disabled = false; refresh(); }
                });
                row.appendChild(applyB);
                row.appendChild(clrB);
                wrap.appendChild(row);
                return wrap;
            }
        },
        {
            id: 'sus_path_uid_filter', lkmOnly: false, type: 'form',
            titleEn: 'SusPath UID Allowlist (Exempt Apps)', titleRu: 'Исключения SusPath (доступ для доверенных)',
            whatEn: 'Allows selected package UIDs to STILL see paths hidden by sus_path while all other apps receive ENOENT (Not Found).',
            whatRu: 'Разрешает указанным доверенным приложениям (например Termux или файловым менеджерам) видеть скрытые через sus_path файлы, оставляя их невидимыми для остальных.',
            exEn: 'Comma-separated packages, e.g. com.termux',
            exRu: 'Пакеты через запятую, например: com.termux',
            renderControls: () => {
                const row = document.createElement('div');
                row.className = 'input-row';
                const inp = document.createElement('input');
                inp.type = 'text';
                inp.className = 'md-input mono';
                inp.placeholder = 'com.termux';
                inp.value = p.persistRt.sus_path_uid_filter || '';
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'btn-hot-action primary';
                btn.textContent = t('apply');
                btn.addEventListener('click', async () => {
                    const v = inp.value.trim();
                    btn.disabled = true;
                    try {
                        await persistKV(`${CFGDIR}/runtime.conf`, 'sus_path_uid_filter', v || null);
                        if (v) await execCtlOrProc(`path-uid-filter ${shQ(v)}`, null, null);
                        showToast(t('saved_live'));
                    } catch (_) { showToast(t('err_save')); }
                    finally { btn.disabled = false; refresh(); }
                });
                row.appendChild(inp);
                row.appendChild(btn);
                return row;
            }
        },
        {
            id: 'uname', lkmOnly: false, type: 'form',
            titleEn: 'Uname Release & Version Spoofing', titleRu: 'Подмена uname (версия ядра)',
            whatEn: 'Spoofs utsname release (uname -r) and build string (uname -v) seen by non-SU apps.',
            whatRu: 'Подменяет версию (uname -r) и строку сборки (uname -v) ядра, видимые обычным приложениям.',
            exEn: 'Use "default" in either box to keep or restore original stock string.',
            exRu: 'Введите «default», чтобы оставить или вернуть оригинальную строку стокового ядра.',
            renderControls: () => {
                const wrap = document.createElement('div');
                wrap.className = 'input-stack';
                const rel = document.createElement('input');
                rel.type = 'text';
                rel.className = 'md-input mono';
                rel.placeholder = `release (${p.kernel || '5.15.148-android13'})`;
                rel.value = p.sysParams.release || p.persistRt.uname_release || '';
                const ver = document.createElement('input');
                ver.type = 'text';
                ver.className = 'md-input mono';
                ver.placeholder = 'version (#1 SMP PREEMPT ...)';
                ver.value = p.sysParams.version || p.persistRt.uname_version || '';
                const row = document.createElement('div');
                row.className = 'input-row';
                const applyB = document.createElement('button');
                applyB.type = 'button';
                applyB.className = 'btn-hot-action primary';
                applyB.textContent = t('apply');
                const rstB = document.createElement('button');
                rstB.type = 'button';
                rstB.className = 'btn-hot-action tonal';
                rstB.textContent = t('reset');
                applyB.addEventListener('click', async () => {
                    const r = rel.value.trim() || 'default';
                    const v = ver.value.trim() || 'default';
                    applyB.disabled = true;
                    try {
                        await persistKV(`${CFGDIR}/runtime.conf`, 'uname_release', r);
                        await persistKV(`${CFGDIR}/runtime.conf`, 'uname_version', v);
                        await execCtlOrProc(`uname ${shQ(r)} ${shQ(v)}`, null, null);
                        showToast(t('saved_live'));
                    } catch (_) { showToast(t('err_save')); }
                    finally { applyB.disabled = false; refresh(); }
                });
                rstB.addEventListener('click', async () => {
                    rstB.disabled = true;
                    try {
                        await persistKV(`${CFGDIR}/runtime.conf`, 'uname_release', null);
                        await persistKV(`${CFGDIR}/runtime.conf`, 'uname_version', null);
                        await execCtlOrProc('uname default default', null, null);
                        showToast(t('saved_live'));
                    } catch (_) { showToast(t('err_save')); }
                    finally { rstB.disabled = false; refresh(); }
                });
                row.appendChild(applyB);
                row.appendChild(rstB);
                wrap.appendChild(rel);
                wrap.appendChild(ver);
                wrap.appendChild(row);
                return wrap;
            }
        },
        {
            id: 'bootconfig', lkmOnly: false, type: 'form',
            titleEn: 'Spoof /proc/cmdline & bootconfig', titleRu: 'Подмена /proc/cmdline и /proc/bootconfig',
            whatEn: 'Masks bootloader unlock flags (orange/unlocked) by serving clean green verifiedboot properties.',
            whatRu: 'Заменяет флаги разблокированного загрузчика в /proc/cmdline и /proc/bootconfig на чистые значения.',
            exEn: 'Paste desired cmdline or bootconfig string (max 8 KB), or press Reset to revert.',
            exRu: 'Вставьте нужный текст cmdline/bootconfig (до 8 КБ) или нажмите «Сброс» для отмены.',
            renderControls: () => {
                const wrap = document.createElement('div');
                wrap.className = 'input-stack';
                const ta = document.createElement('textarea');
                ta.className = 'md-textarea mono';
                ta.placeholder = 'androidboot.verifiedbootstate=green';
                ta.value = p.persistBootcfg || p.sysParams.bootconfig || '';
                const row = document.createElement('div');
                row.className = 'input-row';
                const applyB = document.createElement('button');
                applyB.type = 'button';
                applyB.className = 'btn-hot-action primary';
                applyB.textContent = t('apply');
                const rstB = document.createElement('button');
                rstB.type = 'button';
                rstB.className = 'btn-hot-action tonal';
                rstB.textContent = t('reset');
                applyB.addEventListener('click', async () => {
                    applyB.disabled = true;
                    try {
                        await runShell(cmdWriteFile(`${CFGDIR}/bootconfig.txt`, ta.value));
                        await execCtlOrProc(`bootconfig @${CFGDIR}/bootconfig.txt`, null, null);
                        showToast(t('saved_live'));
                    } catch (_) { showToast(t('err_save')); }
                    finally { applyB.disabled = false; refresh(); }
                });
                rstB.addEventListener('click', async () => {
                    rstB.disabled = true;
                    try {
                        await runShell(`rm -f ${CFGDIR}/bootconfig.txt`);
                        await execCtlOrProc('bootconfig default', null, null);
                        showToast(t('saved_live'));
                    } catch (_) { showToast(t('err_save')); }
                    finally { rstB.disabled = false; refresh(); }
                });
                row.appendChild(applyB);
                row.appendChild(rstB);
                wrap.appendChild(ta);
                wrap.appendChild(row);
                return wrap;
            }
        },
        {
            id: 'open_redirect', lkmOnly: false, type: 'list',
            titleEn: 'Open Redirect (File Spoofing)', titleRu: 'Open Redirect (подмена открываемых файлов)',
            whatEn: 'When a process opens Target Path, SusFS redirects openat() to Redirected Path based on the selected UID scheme (0..4).',
            whatRu: 'При попытке открыть указанный файл ядро незаметно открывает вместо него подменный файл в зависимости от выбранного фильтра процессов (UID схема 0..4).',
            exEn: 'Scheme 2 = all non-SU processes; Scheme 0 = non-app processes only.',
            exRu: 'Схема 2 — для всех не-SU процессов; Схема 0 — только для системных/не-app процессов.',
            renderControls: makeRuleListControls({
                stack: true,
                fields: [
                    { type: 'text', placeholder: '/target/file/to/intercept' },
                    { type: 'text', placeholder: '/redirected/clean/file' },
                    { type: 'select', options: [
                        { value: '0', label: '0: Non-app processes' },
                        { value: '1', label: '1: Root except SU' },
                        { value: '2', label: '2: Non-SU processes (all apps)' },
                        { value: '3', label: '3: Umounted app processes' },
                        { value: '4', label: '4: Umounted processes' }
                    ]}
                ],
                items: p.lists.open_redirect,
                onAdd: async ([tgt, dst, sch]) => {
                    if (!dst) throw new Error('missing dst');
                    const entry = `${tgt}|${dst}|${sch || '0'}`;
                    const next = p.lists.open_redirect.filter(x => !x.startsWith(tgt + '|')).concat([entry]);
                    await persistList('open_redirect.list', next);
                    await execCtlOrProc(`open-redirect ${shQ(tgt)} ${shQ(dst)} ${shQ(sch || '0')}`,
                        '/proc/susfs_open_redirect', `add_open_redirect ${tgt} ${dst} ${sch || '0'}`);
                },
                onRemove: async (it) => {
                    const tgt = it.split('|')[0];
                    await persistList('open_redirect.list', p.lists.open_redirect.filter(x => x !== it));
                    await execCtlOrProc(null, '/proc/susfs_open_redirect', `del ${tgt}`);
                }
            })
        },
        {
            id: 'sus_path', lkmOnly: false, type: 'list',
            titleEn: 'SusPath & SusPath Loop', titleRu: 'Скрытие файлов и папок (SusPath)',
            whatEn: 'Hides custom files or directories from user apps. Use "loop" for dynamic/mounted paths that get recreated or accessed repeatedly.',
            whatRu: 'Скрывает указанные файлы или каталоги от обычных приложений. Выбирайте «loop», если путь пересоздаётся в процессе работы системы.',
            exEn: 'Examples: /data/local/tmp/frida-server, /sdcard/TWRP',
            exRu: 'Примеры: /data/local/tmp/frida, /sdcard/TWRP',
            renderControls: makeRuleListControls({
                fields: [
                    { type: 'text', placeholder: '/sdcard/TWRP' },
                    { type: 'select', options: [
                        { value: 'std', label: 'Standard (sus_path)' },
                        { value: 'loop', label: 'Dynamic (sus_path_loop)' }
                    ]}
                ],
                items: p.lists.sus_path.map(x => `[path] ${x}`).concat(p.lists.sus_path_loop.map(x => `[loop] ${x}`)),
                onAdd: async ([path, mode]) => {
                    if (mode === 'loop') {
                        const next = Array.from(new Set(p.lists.sus_path_loop.concat([path])));
                        await persistList('sus_path_loop.list', next);
                        await execCtlOrProc(`add-path-loop ${shQ(path)}`, null, null);
                    } else {
                        const next = Array.from(new Set(p.lists.sus_path.concat([path])));
                        await persistList('sus_path.list', next);
                        await execCtlOrProc(`add-path ${shQ(path)}`, '/proc/susfs_path', `add ${path}`);
                    }
                },
                onRemove: async (it) => {
                    if (it.startsWith('[loop] ')) {
                        const clean = it.slice(7);
                        await persistList('sus_path_loop.list', p.lists.sus_path_loop.filter(x => x !== clean));
                    } else {
                        const clean = it.startsWith('[path] ') ? it.slice(7) : it;
                        await persistList('sus_path.list', p.lists.sus_path.filter(x => x !== clean));
                        await execCtlOrProc(null, '/proc/susfs_path', `del ${clean}`);
                    }
                }
            })
        },
        {
            id: 'sus_map', lkmOnly: false, type: 'list',
            titleEn: 'SusMap (/proc/pid/maps Hiding)', titleRu: 'Скрытие .so из памяти (SusMap)',
            whatEn: 'Hides mapped libraries (.so) or injected files from /proc/<pid>/maps, smaps, and map_files so memory scanners cannot detect injected code.',
            whatRu: 'Удаляет строки с указанными библиотеками (.so) или файлами из /proc/<pid>/maps, smaps и map_files от античитов и детекторов.',
            exEn: 'Example: /data/adb/modules/zygisksu/lib/arm64-v8a/libzygisk.so',
            exRu: 'Пример: /data/adb/modules/.../libinject.so',
            renderControls: makeRuleListControls({
                fields: [{ type: 'text', placeholder: '/data/adb/modules/.../lib.so' }],
                items: p.lists.sus_map,
                onAdd: async ([path]) => {
                    const next = Array.from(new Set(p.lists.sus_map.concat([path])));
                    await persistList('sus_map.list', next);
                    await execCtlOrProc(`add-map ${shQ(path)}`, '/proc/susfs_map', `add ${path}`);
                },
                onRemove: async (it) => {
                    await persistList('sus_map.list', p.lists.sus_map.filter(x => x !== it));
                    await execCtlOrProc(null, '/proc/susfs_map', `del ${it}`);
                }
            })
        },
        {
            id: 'sus_kstat', lkmOnly: false, type: 'list',
            titleEn: 'SusKstat (Inode & Stat Spoofing)', titleRu: 'Подмена stat/inode файлов (SusKstat)',
            whatEn: 'Records stock stat/statfs metadata for a path before modification ("add_sus_kstat") or updates timestamps/blocks after replacement ("update" / "full_clone").',
            whatRu: 'Запоминает оригинальные метаданные файла (inode, размер, даты) до замены («add_sus_kstat») или синхронизирует их после («update» / «full_clone»).',
            exEn: 'Use add_sus_kstat before replacing a target file, or full_clone afterward.',
            exRu: 'Вызывайте add_sus_kstat перед подменой системного файла, а full_clone / update после.',
            renderControls: makeRuleListControls({
                fields: [
                    { type: 'text', placeholder: '/system/bin/app_process64' },
                    { type: 'select', options: [
                        { value: 'add', label: 'add_sus_kstat' },
                        { value: 'update', label: 'update_sus_kstat' },
                        { value: 'full', label: 'full_clone' }
                    ]}
                ],
                items: p.lists.sus_kstat,
                onAdd: async ([path, mode]) => {
                    const val = mode === 'add' ? path : `${mode}|${path}`;
                    const next = Array.from(new Set(p.lists.sus_kstat.concat([val])));
                    await persistList('sus_kstat.list', next);
                    if (mode === 'full') await execCtlOrProc(null, '/proc/susfs_kstat', `update_sus_kstat_full_clone ${path}`);
                    else if (mode === 'update') await execCtlOrProc(`update-kstat ${shQ(path)}`, '/proc/susfs_kstat', `update_sus_kstat ${path}`);
                    else await execCtlOrProc(`add-kstat ${shQ(path)}`, '/proc/susfs_kstat', `add_sus_kstat ${path}`);
                },
                onRemove: async (it) => {
                    const path = it.includes('|') ? it.split('|')[1] : it;
                    await persistList('sus_kstat.list', p.lists.sus_kstat.filter(x => x !== it));
                    await execCtlOrProc(null, '/proc/susfs_kstat', `del ${path}`);
                }
            })
        }
    ];

    const list = $('features-list');
    list.innerHTML = '';
    let shown = 0, hiddenInMgr = 0;

    for (const s of specs) {
        const inMgr = !s.lkmOnly && native.has(s.id);
        if (inMgr) hiddenInMgr++;
        if (!showAll && inMgr) continue;
        list.appendChild(buildFeatureCard(s, inMgr));
        shown++;
    }

    $('features-subtitle').textContent = showAll
        ? tr(`Showing all ${shown} SusFS controls & LKM features (${p.manager.label}).`, `Показаны все ${shown} функций SusFS и LKM (менеджер: ${p.manager.label}).`)
        : tr(`Detected ${p.manager.label} — showing ${shown} missing / LKM-exclusive features (${hiddenInMgr} already in manager). All changes apply live without reboot.`,
             `Обнаружен ${p.manager.label} — показаны ${shown} недостающих и LKM-функций (${hiddenInMgr} уже есть в менеджере). Всё применяется сразу без перезагрузки.`);

    if (shown === 0) {
        const card = document.createElement('div');
        card.className = 'module-card';
        card.innerHTML = `<p class="feat-summary">${t('features_all_done')}</p>`;
        list.appendChild(card);
    }
}

function renderKernel(p) {
    const swEarly = $('sw-early');
    swEarly.querySelector('input').checked = p.earlyCfg;
    const swAdv = $('sw-advanced');
    swAdv.querySelector('input').checked = state.advMode;

    // KMI custom select
    const wrap = $('kmi-select-wrapper');
    const valEl = $('kmi-select-value');
    const menu = $('kmi-select-menu');
    const curKmi = (p.kmiOverride && p.kmis.includes(p.kmiOverride)) ? p.kmiOverride : '';
    valEl.textContent = curKmi || tr('Auto', 'Авто');
    menu.replaceChildren();
    const opts = [{ v: '', lbl: tr('Auto (match uname)', 'Авто (по ядру)') }].concat(p.kmis.map(k => ({ v: k, lbl: k })));
    for (const o of opts) {
        const d = document.createElement('div');
        d.className = `custom-select-option ${o.v === curKmi ? 'selected' : ''}`;
        d.textContent = o.lbl;
        d.onclick = async (e) => {
            e.stopPropagation();
            wrap.classList.remove('open');
            try {
                const w = dir => o.v === '' ? `: > ${dir}/kmi_override` : `printf '%s\\n' ${shQ(o.v)} > ${dir}/kmi_override`;
                await runShell(`{ mkdir -p ${MODDIR} && ${w(MODDIR)}; } && { [ ! -d ${UPDDIR} ] || ${w(UPDDIR)}; }`);
                state.dirtyBoot = true;
                showToast(t('saved_boot'));
            } catch (_) { showToast(t('err_save')); }
            refresh();
        };
        menu.appendChild(d);
    }

    const pSec = $('params-section');
    pSec.style.display = state.advMode ? '' : 'none';
    if (!state.advMode) return;

    const list = $('params-list');
    list.innerHTML = '';
    for (const grp of MODULE_PARAM_GROUPS) {
        const det = document.createElement('details');
        det.className = 'param-group-card';
        const sum = document.createElement('summary');
        sum.innerHTML = `<span>${tr(grp.titleEn, grp.titleRu)} (${grp.items.length})</span><span class="chev">▶</span>`;
        det.appendChild(sum);
        const gsub = document.createElement('div');
        gsub.className = 'param-group-sub';
        gsub.textContent = tr(grp.subEn, grp.subRu);
        det.appendChild(gsub);

        for (const it of grp.items) {
            const row = document.createElement('div');
            row.className = 'param-item';

            const meta = document.createElement('div');
            meta.className = 'param-meta';
            meta.innerHTML = `<div><span class="param-name">${it.name}</span> · <span style="font-weight:550">${tr(it.titleEn, it.titleRu)}</span></div>`;
            meta.appendChild(makeChip(t(it.live ? 'badge_live' : 'badge_boot'), it.live ? 'ok' : 'secondary'));
            row.appendChild(meta);

            const desc = document.createElement('div');
            desc.className = 'feat-summary';
            desc.textContent = tr(it.descEn, it.descRu);
            row.appendChild(desc);

            const cur = p.sysParams[it.name];
            const saved = p.persistParams[it.name];
            const curLine = document.createElement('div');
            curLine.className = 'param-cur';
            curLine.textContent = `${tr('active', 'сейчас')}: ${cur !== undefined && cur !== '' ? cur : '—'}   |   ${tr('saved', 'в конфиге')}: ${saved !== undefined && saved !== '' ? saved : tr('unset', 'не задано')}`;
            row.appendChild(curLine);

            const ctrl = document.createElement('div');
            ctrl.className = 'input-row';
            let input;
            if (it.type === 'bool') {
                input = document.createElement('select');
                input.className = 'md-select';
                for (const [v, l] of [['1', '1 (true / Y)'], ['0', '0 (false / N)']]) {
                    const op = document.createElement('option');
                    op.value = v;
                    op.textContent = l;
                    input.appendChild(op);
                }
                input.value = boolVal((saved !== undefined ? saved : cur) || '0') ? '1' : '0';
            } else {
                input = document.createElement('input');
                input.type = (it.type === 'int' || it.type === 'num') ? 'number' : 'text';
                input.className = 'md-input mono';
                input.value = saved !== undefined ? saved : (cur !== undefined ? cur : '');
            }
            ctrl.appendChild(input);

            const applyB = document.createElement('button');
            applyB.type = 'button';
            applyB.className = 'btn-hot-action primary';
            applyB.textContent = t('apply');
            applyB.addEventListener('click', async () => {
                const v = input.value.trim();
                if (v === '') return;
                applyB.disabled = true;
                try {
                    await persistKV(`${CFGDIR}/params.conf`, it.name, v);
                    if (it.live) {
                        const sp = `/sys/module/susfs_guard_lkm/parameters/${it.name}`;
                        await runShell(`[ -e ${shQ(sp)} ] && printf '%s' ${shQ(v)} > ${shQ(sp)} || true`);
                        showToast(t('saved_live'));
                    } else {
                        state.dirtyBoot = true;
                        showToast(t('saved_boot'));
                    }
                } catch (_) { showToast(t('err_save')); }
                finally { applyB.disabled = false; refresh(); }
            });
            ctrl.appendChild(applyB);

            const rstB = document.createElement('button');
            rstB.type = 'button';
            rstB.className = 'btn-hot-action tonal';
            rstB.textContent = t('reset');
            rstB.addEventListener('click', async () => {
                rstB.disabled = true;
                try {
                    await persistKV(`${CFGDIR}/params.conf`, it.name, null);
                    state.dirtyBoot = true;
                    showToast(t('saved_boot'));
                } catch (_) { showToast(t('err_save')); }
                finally { rstB.disabled = false; refresh(); }
            });
            ctrl.appendChild(rstB);

            row.appendChild(ctrl);
            det.appendChild(row);
        }
        list.appendChild(det);
    }
}

function renderPickers() {
    // Language dropdown
    const lw = $('lang-select-wrapper'), lv = $('lang-select-value'), lm = $('lang-select-menu');
    const langOpts = [
        { k: 'auto', l: t('lang_auto') },
        { k: 'ru', l: 'Русский' },
        { k: 'en', l: 'English' }
    ];
    lm.replaceChildren();
    for (const o of langOpts) {
        if (o.k === state.langSetting) lv.textContent = o.l;
        const el = document.createElement('div');
        el.className = `custom-select-option ${o.k === state.langSetting ? 'selected' : ''}`;
        el.textContent = o.l;
        el.onclick = (e) => {
            e.stopPropagation();
            lw.classList.remove('open');
            state.langSetting = o.k;
            localStorage.setItem('susfs_lang', o.k);
            if (o.k === 'auto') {
                const sys = (state.parsed?.locale || navigator.language || '').toLowerCase();
                state.lang = sys.startsWith('ru') ? 'ru' : 'en';
            } else {
                state.lang = o.k;
            }
            render();
        };
        lm.appendChild(el);
    }

    // Theme dropdown
    const tw = $('theme-select-wrapper'), tv = $('theme-select-value'), tm = $('theme-select-menu');
    tm.replaceChildren();
    for (const k of ['system', 'light', 'dark', 'amoled']) {
        const lbl = t('theme_' + k);
        if (k === activeTheme) tv.textContent = lbl;
        const el = document.createElement('div');
        el.className = `custom-select-option ${k === activeTheme ? 'selected' : ''}`;
        el.textContent = lbl;
        el.onclick = (e) => {
            e.stopPropagation();
            tw.classList.remove('open');
            activeTheme = k;
            localStorage.setItem('susfs_theme', k);
            applyAppearance();
            renderPickers();
        };
        tm.appendChild(el);
    }

    // Manager capability profile dropdown
    const mw = $('mgr-select-wrapper'), mv = $('mgr-select-value'), mm = $('mgr-select-menu');
    mm.replaceChildren();
    for (const k of ['auto', 'none', 'finasu', 'sukisu']) {
        const lbl = t('mgr_' + k);
        if (k === state.mgrProfile) mv.textContent = lbl;
        const el = document.createElement('div');
        el.className = `custom-select-option ${k === state.mgrProfile ? 'selected' : ''}`;
        el.textContent = lbl;
        el.onclick = (e) => {
            e.stopPropagation();
            mw.classList.remove('open');
            state.mgrProfile = k;
            localStorage.setItem('susfs_mgr_profile', k);
            render();
        };
        mm.appendChild(el);
    }

    // Material You & Custom Color visibility
    $('sw-material').querySelector('input').checked = isMaterial;
    const cc = $('custom-color-card'), my = $('material-you-card');
    cc.style.display = isMaterial ? 'none' : '';
    my.style.borderEndStartRadius = isMaterial ? 'var(--nm-segment-outer-corner)' : '';
    my.style.borderEndEndRadius = isMaterial ? 'var(--nm-segment-outer-corner)' : '';
    $('custom-color-indicator').style.backgroundColor = customColor;
}

function applyStaticLabels() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (I18N[state.lang] && key in I18N[state.lang]) el.textContent = t(key);
    });
}

function render() {
    applyStaticLabels();
    renderPickers();
    if (state.parsed) {
        renderHome(state.parsed);
        renderFeatures(state.parsed);
        renderKernel(state.parsed);
    }
    applyIcons();
}

function openInfoDialog(title, body) {
    $('dialog-info-title').textContent = title;
    $('dialog-info-body').textContent = body || tr('(empty)', '(пусто)');
    $('dialog-info').classList.add('show');
}

async function copyText(text) {
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
            showToast(t('copied'));
            return;
        }
    } catch (_) {}
    try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        showToast(ok ? t('copied') : t('copy_fail'));
    } catch (_) {
        showToast(t('copy_fail'));
    }
}

async function refresh() {
    const rb = $('btn-refresh');
    if (rb) rb.disabled = true;
    try {
        const res = await execCmd(SNAPSHOT_CMD);
        state.snap = parseSections(res.stdout);
        if (!('SYS_LOADED' in state.snap)) throw new Error('BAD_OUT');
        $('no-root-banner').classList.remove('show');
        state.parsed = parseTelemetry(state.snap);
        if (state.langSetting === 'auto') {
            const loc = (state.parsed.locale || navigator.language || '').toLowerCase();
            state.lang = loc.startsWith('ru') ? 'ru' : 'en';
        } else {
            state.lang = state.langSetting;
        }
        render();
    } catch (_) {
        applyStaticLabels();
        $('no-root-text').textContent = t('no_ksu');
        $('no-root-banner').classList.add('show');
    } finally {
        if (rb) rb.disabled = false;
    }
}

/* ---- Navigation, Dropdowns & Color Picker Init ---- */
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

    // Scroll top app bar fade
    const pc = $('page-container');
    const bar = $('top-app-bar');
    pc.addEventListener('scroll', () => {
        const y = pc.scrollTop;
        const p = Math.min(1, y / 44);
        bar.style.setProperty('--top-app-bar-opacity', String(p));
        bar.style.setProperty('--top-app-title-opacity', String(Math.max(0, (y - 26) / 20)));
        bar.classList.toggle('show-title', y > 26);
    }, { passive: true });

    // Bottom navigation
    document.querySelectorAll('.bottom-nav .nav-item').forEach(item => {
        item.addEventListener('click', () => {
            const target = item.dataset.target;
            state.activeView = target;
            document.querySelectorAll('.view-content').forEach(v => v.classList.toggle('active', v.id === target));
            document.querySelectorAll('.bottom-nav .nav-item').forEach(n => {
                const active = n === item;
                n.classList.toggle('active', active);
                const ic = n.querySelector('md-icon');
                if (ic) setIcon(ic, ic.dataset.icon, active ? 'filled' : 'outline');
            });
            pc.scrollTop = 0;
        });
    });

    document.addEventListener('click', () => {
        document.querySelectorAll('.custom-select-wrapper.open').forEach(w => w.classList.remove('open'));
    });

    wireSelect('kmi-select-wrapper', 'kmi-select-trigger');
    wireSelect('lang-select-wrapper', 'lang-select-trigger');
    wireSelect('theme-select-wrapper', 'theme-select-trigger');
    wireSelect('mgr-select-wrapper', 'mgr-select-trigger');

    $('btn-refresh').addEventListener('click', refresh);
    $('home-status-card').addEventListener('click', () => {
        openInfoDialog('load.log', state.parsed?.loadLog || tr('load.log not created yet.', 'load.log ещё не создан.'));
    });
    $('btn-view-loadlog').addEventListener('click', () => {
        openInfoDialog('load.log', state.parsed?.loadLog || tr('load.log not created yet.', 'load.log ещё не создан.'));
    });
    $('btn-view-applylog').addEventListener('click', () => {
        openInfoDialog('apply.log', state.parsed?.applyLog || tr('apply.log not created yet.', 'apply.log ещё не создан.'));
    });
    $('btn-info-close').addEventListener('click', () => $('dialog-info').classList.remove('show'));
    $('btn-info-copy').addEventListener('click', () => copyText($('dialog-info-body').textContent));
    $('dialog-info').addEventListener('click', (e) => { if (e.target === $('dialog-info')) $('dialog-info').classList.remove('show'); });

    $('pill-missing').addEventListener('click', () => {
        state.featureScope = 'missing';
        localStorage.setItem('susfs_feat_scope', 'missing');
        if (state.advMode) {
            state.advMode = false;
            localStorage.setItem('susfs_adv_mode', '0');
        }
        render();
    });
    $('pill-all').addEventListener('click', () => {
        state.featureScope = 'all';
        localStorage.setItem('susfs_feat_scope', 'all');
        render();
    });

    // Kernel controls
    $('sw-early').querySelector('input').addEventListener('change', async (ev) => {
        const on = ev.target.checked;
        $('sw-early').classList.add('switch-busy');
        const setDir = d => on ? `rm -f ${d}/no_early_load && touch ${d}/early_load` : `rm -f ${d}/early_load && touch ${d}/no_early_load`;
        const hook = on
            ? ` && mkdir -p /data/adb/post-fs-data.d && { [ -f ${EARLY_HOOK} ] || { s=${MODDIR}/early-dispatch.sh; [ -f "$s" ] || s=${UPDDIR}/early-dispatch.sh; cp "$s" ${EARLY_HOOK} && chmod 0755 ${EARLY_HOOK}; }; }`
            : '';
        try {
            await runShell(`{ mkdir -p ${MODDIR} && ${setDir(MODDIR)}${hook}; } && { [ ! -d ${UPDDIR} ] || ${setDir(UPDDIR)}; }`);
            state.dirtyBoot = true;
            showToast(t('saved_boot'));
        } catch (_) {
            ev.target.checked = !on;
            showToast(t('err_save'));
        } finally {
            $('sw-early').classList.remove('switch-busy');
            refresh();
        }
    });

    $('sw-advanced').querySelector('input').addEventListener('change', (ev) => {
        state.advMode = ev.target.checked;
        localStorage.setItem('susfs_adv_mode', state.advMode ? '1' : '0');
        render();
    });

    $('btn-probe-map').addEventListener('click', async () => {
        $('btn-probe-map').disabled = true;
        try {
            await runShell(`${MODDIR}/bin/susfs_insmod -P`);
            showToast(t('saved_live'));
        } catch (_) { showToast(t('err_save')); }
        finally { $('btn-probe-map').disabled = false; refresh(); }
    });

    // Appearance controls
    $('sw-material').querySelector('input').addEventListener('change', (ev) => {
        isMaterial = ev.target.checked;
        localStorage.setItem('susfs_material', isMaterial ? 'true' : 'false');
        applyAppearance();
        renderPickers();
    });

    $('custom-color-card').addEventListener('click', () => {
        const grid = $('color-presets-grid');
        grid.replaceChildren();
        for (const c of COLOR_PRESETS) {
            const b = document.createElement('div');
            b.className = `preset-swatch ${c === customColor ? 'selected' : ''}`;
            b.style.backgroundColor = c;
            b.onclick = () => {
                customColor = c;
                localStorage.setItem('susfs_custom_color', c);
                applyAppearance();
                renderPickers();
                $('dialog-color-presets').classList.remove('show');
            };
            grid.appendChild(b);
        }
        $('dialog-color-presets').classList.add('show');
    });
    $('btn-color-presets-close').addEventListener('click', () => $('dialog-color-presets').classList.remove('show'));

    let advHex = customColor;
    const syncAdvPreview = () => {
        const h = parseInt($('adv-slider-h').value, 10);
        const s = parseInt($('adv-slider-s').value, 10);
        const l = parseInt($('adv-slider-l').value, 10);
        advHex = hslToHex(h, s, l);
        $('adv-color-preview').style.backgroundColor = advHex;
        $('adv-hex-input').value = advHex.slice(1).toUpperCase();
    };
    $('btn-adv-color-open').addEventListener('click', () => {
        $('dialog-color-presets').classList.remove('show');
        const hsl = hexToHSL(customColor);
        $('adv-slider-h').value = hsl.h;
        $('adv-slider-s').value = hsl.s;
        $('adv-slider-l').value = Math.min(85, Math.max(15, hsl.l));
        syncAdvPreview();
        $('dialog-adv-color').classList.add('show');
    });
    ['adv-slider-h', 'adv-slider-s', 'adv-slider-l'].forEach(id => $(id).addEventListener('input', syncAdvPreview));
    $('adv-hex-input').addEventListener('input', (e) => {
        const raw = e.target.value.replace(/[^0-9a-fA-F]/g, '').slice(0, 6);
        e.target.value = raw.toUpperCase();
        if (raw.length === 6) {
            advHex = '#' + raw.toLowerCase();
            $('adv-color-preview').style.backgroundColor = advHex;
        }
    });
    $('btn-adv-color-cancel').addEventListener('click', () => $('dialog-adv-color').classList.remove('show'));
    $('btn-adv-color-accept').addEventListener('click', () => {
        customColor = advHex;
        localStorage.setItem('susfs_custom_color', advHex);
        applyAppearance();
        renderPickers();
        $('dialog-adv-color').classList.remove('show');
    });

    // Maintenance actions
    $('btn-apply-now').addEventListener('click', async () => {
        $('btn-apply-now').disabled = true;
        try {
            await runShell(`sh ${MODDIR}/apply-config.sh manual`);
            showToast(t('saved_live'));
        } catch (_) { showToast(t('err_save')); }
        finally { $('btn-apply-now').disabled = false; refresh(); }
    });
    $('btn-reset-all').addEventListener('click', async () => {
        $('btn-reset-all').disabled = true;
        try {
            await runShell(`rm -rf ${CFGDIR} && mkdir -p ${CFGDIR}`);
            state.dirtyBoot = true;
            showToast(t('saved_boot'));
        } catch (_) { showToast(t('err_save')); }
        finally { $('btn-reset-all').disabled = false; refresh(); }
    });
    $('btn-copy-diag').addEventListener('click', () => {
        const p = state.parsed;
        if (!p) return copyText('SusFS LKM Diagnostics (unavailable)');
        const paramLines = Object.keys(p.sysParams).sort().map(k => `  ${k}=${p.sysParams[k]}`);
        const text = [
            'SusFS LKM Diagnostics',
            `Status: ${p.loadState}`,
            `Manager: ${p.manager.label}${p.manager.hasSusfs4Ksu ? ' + susfs4ksu' : ''}`,
            `Supercall ABI: ${p.ctlVer || '-'} ${p.ctlVar || ''}`,
            `Loaded .ko: ${p.koVer || '-'}`,
            `Module: ${p.modVer || '-'}`,
            `Kernel: ${p.kernel || '-'} (KMI=${p.activeKmi || '-'}, mode=${p.kmiMode}, override=${p.kmiOverride || 'auto'})`,
            `Early load: ${p.earlyCfg ? 'on' : 'off'} | Probe map: ${p.probeMap ? 'ready' : 'missing'}`,
            `/proc/modules: ${p.inProcModules ? 'VISIBLE' : 'hidden'} | /proc nodes: ${p.procNodes}`,
            'Layers:',
            ...p.layers.map(l => `  - ${l.id}: [${l.dot}] ${l.meta}`),
            '',
            '--- sysfs params ---',
            ...paramLines,
            '',
            '--- load.log ---',
            p.loadLog || '(empty)'
        ].join('\n');
        copyText(text);
    });

    document.body.classList.remove('loading');
    refresh();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initUI);
else initUI();
