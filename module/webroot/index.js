// SusFS LKM WebUI — Compact NoMount/UranMount MD3 Style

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

/* ---- Dictionaries & Concise Explanations ---- */
const I18N = {
    en: {
        nav_home: 'Home', nav_features: 'Features', nav_kernel: 'Kernel', nav_options: 'Options',
        lbl_driver: 'Driver & Module', lbl_kernel_kmi: 'Kernel & KMI',
        lbl_stealth: 'Stealth & Probe Map', lbl_manager: 'Manager & Supercall',
        lbl_layers_section: 'Protection Layers (tap for info)',
        pill_missing: 'Missing', pill_all: 'All',
        loader_controls: 'Loader & Hooks',
        early_load_title: 'Early Load', early_load_desc: 'Load before Zygote via post-fs-data (reboot)',
        kmi_override_title: 'KMI Override', kmi_override_desc: 'Keep Auto unless custom kernel requires manual KMI',
        btn_probe: 'Rebuild Probe Map (-P)', btn_loadlog: 'View load.log',
        params_section: 'Kernel Parameters', pill_all_params: 'All (27)', pill_mod_params: 'Modified',
        appearance: 'Appearance', language: 'Language', language_desc: 'Auto or manual UI language',
        theme_mode: 'Theme', theme_desc: 'System, Light, Dark, or AMOLED',
        material_you: 'Material You', material_you_desc: 'Use system wallpaper palette',
        custom_color: 'Custom Color', custom_color_desc: 'Pick interface accent color',
        manager_filter_section: 'Manager Filter', mgr_profile_title: 'Capability Profile',
        mgr_profile_desc: 'Hide controls built into your root manager',
        maintenance_section: 'Maintenance', btn_apply_now: 'Apply Config',
        btn_applylog: 'View apply.log', btn_copy_diag: 'Copy Diagnostics', btn_reset_all: 'Reset Overrides',
        btn_custom_hsv: 'Advanced', done: 'Done', cancel: 'Cancel', copy: 'Copy',
        apply: 'Apply', add: 'Add', reset: 'Reset', del: 'Remove',
        no_ksu: 'KernelSU WebUI API unavailable. Open inside your root manager.',
        pending_reboot: 'Boot setting staged — reboot to apply boot-time changes.',
        state_early: 'Early Loaded', state_active: 'Active', state_builtin: 'Built-in',
        state_failed: 'Failed', state_wait: 'Not Loaded',
        probe_ready: 'Ready', probe_missing: 'Missing',
        mod_hidden: '/proc/modules hidden', mod_visible: '/proc/modules VISIBLE',
        saved_live: 'Applied live', saved_boot: 'Saved (reboot)', err_save: 'Action failed',
        copied: 'Copied', copy_fail: 'Clipboard unavailable',
        theme_system: 'System', theme_light: 'Light', theme_dark: 'Dark', theme_amoled: 'AMOLED',
        lang_auto: 'Auto', mgr_auto: 'Auto', mgr_none: 'All', mgr_bakasu: 'BakaSU',
        mgr_finasu: 'FinaSU', mgr_sukisu: 'SukiSU-Nova',
        badge_in_mgr: 'In Manager', badge_missing: 'Missing', badge_lkm: 'LKM',
        badge_live: 'Live', badge_boot: 'Reboot',
        features_all_done: 'Your manager covers standard SusFS options. Switch to "All" above to customize everything.'
    },
    ru: {
        nav_home: 'Главная', nav_features: 'Функции', nav_kernel: 'Ядро', nav_options: 'Настройки',
        lbl_driver: 'Драйвер и модуль', lbl_kernel_kmi: 'Ядро и KMI',
        lbl_stealth: 'Скрытность и карта (-p)', lbl_manager: 'Менеджер и ABI',
        lbl_layers_section: 'Слои защиты (тап для описания)',
        pill_missing: 'Недостающие', pill_all: 'Все',
        loader_controls: 'Загрузчик и хуки',
        early_load_title: 'Ранняя загрузка', early_load_desc: 'Загружать .ko до старта Zygote (ребут)',
        kmi_override_title: 'Выбор KMI вручную', kmi_override_desc: 'Оставьте Авто, если ядро стандартное (ребут)',
        btn_probe: 'Карта хуков (-P)', btn_loadlog: 'Лог загрузки',
        params_section: 'Параметры ядра', pill_all_params: 'Все (27)', pill_mod_params: 'Изменённые',
        appearance: 'Внешний вид', language: 'Язык', language_desc: 'Автоопределение или выбор вручную',
        theme_mode: 'Тема', theme_desc: 'Системная, Светлая, Тёмная или AMOLED',
        material_you: 'Material You', material_you_desc: 'Цвета палитры обоев Android',
        custom_color: 'Свой цвет', custom_color_desc: 'Выбор цвета акцента интерфейса',
        manager_filter_section: 'Фильтр менеджера', mgr_profile_title: 'Профиль менеджера',
        mgr_profile_desc: 'Скрывать пункты, уже встроенные в менеджер рута',
        maintenance_section: 'Обслуживание', btn_apply_now: 'Применить сейчас',
        btn_applylog: 'Лог конфига', btn_copy_diag: 'Диагностика', btn_reset_all: 'Сбросить конфиг',
        btn_custom_hsv: 'Свой цвет', done: 'Готово', cancel: 'Отмена', copy: 'Копировать',
        apply: 'Применить', add: 'Добавить', reset: 'Сброс', del: 'Убрать',
        no_ksu: 'API KernelSU WebUI недоступен. Откройте через менеджер рута.',
        pending_reboot: 'Есть отложенные boot-настройки — перезагрузите устройство.',
        state_early: 'Ранняя загрузка', state_active: 'Активен', state_builtin: 'Встроен',
        state_failed: 'Ошибка', state_wait: 'Не загружен',
        probe_ready: 'Карта готова', probe_missing: 'Нет карты (-p)',
        mod_hidden: '/proc/modules скрыт', mod_visible: '/proc/modules ВИДЕН',
        saved_live: 'Применено сразу', saved_boot: 'Сохранено (ребут)', err_save: 'Ошибка применения',
        copied: 'Скопировано', copy_fail: 'Буфер недоступен',
        theme_system: 'Система', theme_light: 'Светлая', theme_dark: 'Тёмная', theme_amoled: 'AMOLED',
        lang_auto: 'Авто', mgr_auto: 'Авто', mgr_none: 'Все', mgr_bakasu: 'BakaSU',
        mgr_finasu: 'FinaSU', mgr_sukisu: 'SukiSU-Nova',
        badge_in_mgr: 'Есть в менеджере', badge_missing: 'Нет в менеджере', badge_lkm: 'LKM',
        badge_live: 'Сразу', badge_boot: 'Ребут',
        features_all_done: 'Стандартные функции уже есть в менеджере. Выберите «Все» выше для полного доступа.'
    }
};

const LAYER_DETAILS = {
    open_redirect: {
        shortEn: 'Redirect file opens by UID', shortRu: 'Подмена открываемых файлов',
        detailEn: 'Intercepts openat() from target paths and transparently opens a spoofed file by UID scheme.',
        detailRu: 'При попытке открыть указанный файл незаметно открывает подменный файл по схеме UID (0..4).'
    },
    sus_path: {
        shortEn: 'Hide root files & paths', shortRu: 'Скрытие файлов и папок',
        detailEn: 'Returns ENOENT for registered paths across stat, open, and directory scans.',
        detailRu: 'Делает выбранные файлы и каталоги полностью невидимыми (ENOENT) для обычных приложений.'
    },
    sus_kstat: {
        shortEn: 'Spoof inode, size & mtime', shortRu: 'Подмена stat / inode / дат',
        detailEn: 'Preserves stock inode, device, size, and timestamps on modified system files.',
        detailRu: 'Подменяет inode, размер и время модификации заменённых файлов на оригинальные.'
    },
    sus_mount: {
        shortEn: 'Hide overlay & module mounts', shortRu: 'Скрытие mountinfo',
        detailEn: 'Removes overlay/module mounts and custom prefixes from /proc/<pid>/mountinfo for apps.',
        detailRu: 'Удаляет следы overlay/модулей и выбранные префиксы из /proc/<pid>/mountinfo.'
    },
    sus_map: {
        shortEn: 'Hide .so from memory maps', shortRu: 'Скрытие .so из maps',
        detailEn: 'Masks injected shared libraries inside /proc/<pid>/maps, smaps, and map_files.',
        detailRu: 'Скрывает указанные библиотеки (.so) из /proc/<pid>/maps, smaps и map_files.'
    },
    uname: {
        shortEn: 'Spoof uname -r / -v', shortRu: 'Подмена версии ядра uname',
        detailEn: 'Replaces utsname release and build version strings for non-SU processes.',
        detailRu: 'Подменяет строку релиза и сборки ядра в uname() от детекторов.'
    },
    spoof_cmdline: {
        shortEn: 'Spoof /proc/cmdline & bootconfig', shortRu: 'Подмена cmdline и bootconfig',
        detailEn: 'Masks bootloader unlock flags by serving spoofed cmdline/bootconfig lines.',
        detailRu: 'Скрывает разблокированный загрузчик (например orange -> green в verifiedbootstate).'
    },
    priority_uid: {
        shortEn: 'Hide app UIDs from priority checks', shortRu: 'Скрытие UID из priority-проб',
        detailEn: 'Makes getpriority()/ioprio_* return -EINVAL for hidden packages so detectors cannot spot installed root tools by UID.',
        detailRu: 'Блокирует проверку установленных рут-приложений через getpriority()/ioprio_* по их UID.'
    }
};

const MODULE_PARAM_GROUPS = [
    {
        id: 'core', titleEn: 'Core & Stealth', titleRu: 'Ядро и скрытность',
        items: [
            { name: 'expose_proc', type: 'bool', live: false, shortEn: 'Expose /proc/susfs_* control nodes', shortRu: 'Узлы управления /proc/susfs_*', detailEn: 'Creates /proc/susfs_* control files at load. Keep 1 for full WebUI control.', detailRu: 'Создаёт /proc/susfs_* при загрузке модуля. Оставьте 1 для управления из WebUI и терминала.' },
            { name: 'selinux_hide_force', type: 'bool', live: true, shortEn: 'Force hide SELinux leaks', shortRu: 'Принудительное скрытие SELinux', detailEn: 'Forces masking of suspicious SELinux / enforcing leaks for apps.', detailRu: 'Принудительно скрывает утечки SELinux и root-доменов от обычных приложений.' },
            { name: 'enable_log', type: 'bool', live: false, shortEn: 'Verbose boot kernel log', shortRu: 'Лог SusFS при загрузке (dmesg)', detailEn: 'Turns SusFS dmesg logging on at insmod time.', detailRu: 'Включает вывод отладочных логов в dmesg сразу при загрузке .ko.' },
            { name: 'hide_from_apps', type: 'int', live: true, shortEn: 'Hide SusFS artifacts from apps', shortRu: 'Скрытие признаков SusFS от приложений', detailEn: 'Controls stealth bitmap for non-root app UIDs (>= 10000). Default 1.', detailRu: 'Режим маскировки узлов и следов SusFS от пользовательских UID (>= 10000). По умолчанию 1.' },
            { name: 'hide_name', type: 'str', live: true, shortEn: 'Module name masked in /proc/modules', shortRu: 'Маска имени модуля в /proc/modules', detailEn: 'Single custom module name filtered from /proc/modules.', detailRu: 'Имя модуля ядра, дополнительно скрываемое в /proc/modules.' },
            { name: 'fail_layer', type: 'int', live: true, shortEn: 'Simulated layer failure (0 = off)', shortRu: 'Тестовый сбой слоя (0 = норма)', detailEn: 'Diagnostic test parameter; keep 0.', detailRu: 'Отладочный параметр симуляции сбоя слоя. Всегда держите 0.' }
        ]
    },
    {
        id: 'engine', titleEn: 'Hook & VFS Engine', titleRu: 'Хуки и VFS движок',
        items: [
            { name: 'vfs_inline', type: 'int', live: true, shortEn: 'Inline VFS interception mode', shortRu: 'Режим VFS inline-хука', detailEn: 'Enables inline VFS path hook optimization.', detailRu: 'Управляет оптимизированным inline-перехватом VFS путей.' },
            { name: 'prefilter', type: 'bool', live: true, shortEn: 'Fast path lookup prefilter', shortRu: 'Быстрая предфильтрация путей', detailEn: 'Skips full sus_path check for non-matching paths to avoid overhead.', detailRu: 'Пропускает лишние проверки для путей не из списка sus_path (ускоряет работу).' },
            { name: 'create_commit', type: 'int', live: true, shortEn: 'RCU rule commit mode', shortRu: 'Режим фиксации create_commit', detailEn: 'Controls RCU commit behavior for newly created rules.', detailRu: 'Настройка фиксации новых правил путей в RCU.' },
            { name: 'no_extra', type: 'int', live: true, shortEn: 'Disable extra compat hooks (0 = full)', shortRu: 'Отключить доп. хуки (0 = все)', detailEn: 'Keep 0 for full stealth layers.', detailRu: 'Значение 0 активирует все дополнительные хуки.' },
            { name: 'mount_dbg', type: 'int', live: true, shortEn: 'Mount hiding debug trace level', shortRu: 'Отладка скрытия mount в dmesg', detailEn: 'Logs mountinfo filtering decisions to dmesg.', detailRu: 'Уровень подробности логов скрытия mountinfo в dmesg (0 = тихо).' },
            { name: 'walk_dbg', type: 'int', live: true, shortEn: 'Path walk debug trace level', shortRu: 'Отладка обхода путей (walk_dbg)', detailEn: 'Logs sus_path hits to dmesg.', detailRu: 'Уровень отладки срабатывания sus_path в dmesg (0 = выкл).' }
        ]
    },
    {
        id: 'filters', titleEn: 'Mount, Map & UID Filters', titleRu: 'Фильтры Mount, Map и UID',
        items: [
            { name: 'min_mnt_id', type: 'num', live: true, shortEn: 'Minimum mount ID threshold', shortRu: 'Мин. порог mount_id', detailEn: 'Mounts with ID >= value are candidates for auto-hiding (0 = off).', detailRu: 'Порог mount_id для автоскрытия новых монтирований (0 = по правилам).' },
            { name: 'map_ino', type: 'num', live: true, shortEn: 'Watched inode for sus_map', shortRu: 'Целевой inode для sus_map', detailEn: 'Extra single inode number hidden in /proc/pid/maps.', detailRu: 'Дополнительный inode файла, скрываемый из /proc/pid/maps.' },
            { name: 'hide_modules', type: 'str', live: true, shortEn: 'Modules callback (add/del/set/clear)', shortRu: 'Callback списка модулей (.ko)', detailEn: 'Direct command interface for /proc/susfs_hide_modules.', detailRu: 'Прямой callback-параметр ядра: add/del/set/clear.' },
            { name: 'hide_mounts', type: 'str', live: true, shortEn: 'Mounts callback (add/del/reset)', shortRu: 'Callback префиксов mountinfo', detailEn: 'Direct command interface for /proc/susfs_hide_mounts.', detailRu: 'Прямой callback-параметр префиксов монтирования.' },
            { name: 'hide_list', type: 'str', live: true, shortEn: 'Paths callback (add/del/clear)', shortRu: 'Callback путей sus_path', detailEn: 'Direct command interface for sus_path rules.', detailRu: 'Прямой callback-параметр скрытых путей.' },
            { name: 'priority_filter', type: 'str', live: true, shortEn: 'Priority UID callback (add/del/cover-set)', shortRu: 'Callback priority_uid пакетов', detailEn: 'Direct command interface for priority UID package list.', detailRu: 'Прямой callback списка пакетов для фильтрации priority UID.' }
        ]
    },
    {
        id: 'selinux', titleEn: 'SELinux Contexts', titleRu: 'SELinux контексты',
        items: [
            { name: 'su_ctx', type: 'str', live: true, shortEn: 'SU process context', shortRu: 'Контекст SU процесса', detailEn: 'Default: u:r:su:s0.', detailRu: 'Строка SELinux-контекста root/SU (по умолчанию u:r:su:s0).' },
            { name: 'avc_su_ctx', type: 'str', live: true, shortEn: 'Source SU context for AVC spoof', shortRu: 'Исходный SU контекст AVC', detailEn: 'Audit source context masked by avc_spoof.', detailRu: 'Искомый SU-контекст в сообщениях audit для замены.' },
            { name: 'avc_priv_app_ctx', type: 'str', live: true, shortEn: 'Replacement priv_app AVC context', shortRu: 'Подменный контекст AVC', detailEn: 'Replacement context string shown instead of su in AVC logs.', detailRu: 'Нейтральный контекст, заменяющий su в AVC логах.' },
            { name: 'or_su_ctx', type: 'str', live: true, shortEn: 'SU context check for OpenRedirect', shortRu: 'Контекст SU для OpenRedirect', detailEn: 'Exempt root context check used by OpenRedirect scheme 2.', detailRu: 'Контекст, считающийся SU при фильтрации OpenRedirect.' },
            { name: 'or_entry', type: 'bool', live: false, shortEn: 'OpenRedirect entry hook mode (reboot)', shortRu: 'Режим entry-хука OpenRedirect', detailEn: 'Boot flag switching open_redirect syscall entry capture.', detailRu: 'Флаг загрузки способа перехвата openat.' }
        ]
    },
    {
        id: 'uname', titleEn: 'Uname & Bootconfig', titleRu: 'Uname и Bootconfig',
        items: [
            { name: 'uname_spoof_enabled', type: 'bool', live: true, shortEn: 'Enable uname release/version spoofing', shortRu: 'Включить подмену uname', detailEn: 'Master switch for uname() spoofing.', detailRu: 'Включает/отключает подмену release и version в uname().' },
            { name: 'release', type: 'str', live: true, shortEn: 'Spoofed utsname.release', shortRu: 'Строка release (uname -r)', detailEn: 'Max 64 chars; "default" resets to stock.', detailRu: 'Подменная строка версии ядра (до 64 симв., «default» = сброс).' },
            { name: 'version', type: 'str', live: true, shortEn: 'Spoofed utsname.version', shortRu: 'Строка version (uname -v)', detailEn: 'Max 64 chars; "default" resets to stock.', detailRu: 'Подменная строка сборки (до 64 симв., «default» = сброс).' },
            { name: 'bootconfig', type: 'str', live: true, shortEn: 'Fake cmdline / bootconfig text', shortRu: 'Подменный cmdline / bootconfig', detailEn: 'Returned to apps reading /proc/cmdline or /proc/bootconfig.', detailRu: 'Подменная строка для /proc/cmdline и /proc/bootconfig.' }
        ]
    }
];

const MANAGER_PROFILES = {
    bakasu: {
        label: 'BakaSU',
        native: new Set([
            'hide_sus_mnts', 'avc_spoof', 'enable_log', 'uname', 'bootconfig',
            'priority_uid_filter', 'sus_path_uid_filter', 'sus_path', 'sus_map',
            'sus_kstat', 'open_redirect'
        ])
    },
    sukisu_nova: {
        label: 'SukiSU-Nova',
        native: new Set(['hide_sus_mnts', 'avc_spoof', 'enable_log', 'uname', 'bootconfig', 'priority_uid_filter', 'sus_path_uid_filter', 'sus_path', 'sus_map', 'sus_kstat', 'open_redirect'])
    },
    sukisu_ultra: {
        label: 'SukiSU-Ultra',
        native: new Set(['hide_sus_mnts', 'avc_spoof', 'enable_log', 'uname', 'bootconfig', 'sus_path_uid_filter', 'sus_path', 'sus_map', 'sus_kstat'])
    },
    finasu: {
        label: 'FinaSU',
        native: new Set(['hide_sus_mnts', 'avc_spoof', 'enable_log', 'uname', 'bootconfig', 'sus_path', 'sus_kstat', 'sus_map'])
    },
    ksu_next: { label: 'KernelSU Next', native: new Set() },
    apatch: { label: 'APatch', native: new Set() },
    ksu: { label: 'KernelSU', native: new Set() },
    unknown: { label: 'Root Manager', native: new Set() }
};

function detectBrowserLang() {
    const s = localStorage.getItem('susfs_lang');
    return (s === 'ru' || s === 'en' || s === 'auto') ? s : 'auto';
}

const state = {
    langSetting: detectBrowserLang(),
    lang: (navigator.language || '').toLowerCase().startsWith('ru') ? 'ru' : 'en',
    featureScope: localStorage.getItem('susfs_feat_scope') || 'missing',
    paramsScope: localStorage.getItem('susfs_params_scope') || 'all',
    mgrProfile: localStorage.getItem('susfs_mgr_profile') || 'auto',
    activeView: 'view-home',
    dirtyBoot: false,
    snap: null,
    parsed: null,
    lkmScan: null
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

function toBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
}

function shQ(s) { return "'" + String(s).replace(/'/g, "'\"'\"'") + "'"; }

function cmdWriteFile(path, text) {
    return `mkdir -p ${CFGDIR} && printf '%s' ${shQ(toBase64(text))} | (base64 -d 2>/dev/null || toybox base64 -d) > ${shQ(path + '.tmp')} && mv -f ${shQ(path + '.tmp')} ${shQ(path)}`;
}

/* ---- Snapshot Command ---- */
const SNAPSHOT_CMD = [
    ['LOCALE', 'v=$(getprop persist.sys.locale 2>/dev/null); [ -n "$v" ] || v=$(getprop persist.sys.language 2>/dev/null); [ -n "$v" ] || v=$(getprop ro.product.locale 2>/dev/null); printf "%s\\n" "$v"'],
    ['SYS_LOADED', '[ -d /sys/module/susfs_guard_lkm ] && echo 1 || echo 0'],
    ['PROC_BUILTIN', '[ -e /proc/susfs_path ] && echo 1 || echo 0'],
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
    ['MGR_META', "for p in $(pm list packages 2>/dev/null | grep -iE 'sukisu|finasu|bakasu|resukisu|wildksu|rifsxd|kernelsu|apatch|kowsu' | cut -d: -f2); do echo \"PKG:$p\"; dumpsys package \"$p\" 2>/dev/null | grep -E 'versionName=' | head -n 1; done"],
    ['KSU_VER', '(ksud -V || /data/adb/ksu/bin/ksud -V || /data/adb/apd -V) 2>/dev/null || true'],
    ['MOD_IDS', 'ls -1 /data/adb/modules 2>/dev/null || true'],
    ['PERSIST_RT', `cat ${CFGDIR}/runtime.conf 2>/dev/null || true`],
    ['PERSIST_PARAMS', `cat ${CFGDIR}/params.conf 2>/dev/null || true`],
    ['PERSIST_BOOTCFG', `cat ${CFGDIR}/bootconfig.txt 2>/dev/null || true`],
    ['MGR_BOOTCFG', `K=$(command -v ksud 2>/dev/null || true); [ -x "$K" ] || K=/data/adb/ksu/bin/ksud; [ -x "$K" ] || K=/data/adb/ksud; if [ -x "$K" ] && raw=$("$K" susfs config cmdline_or_bootconfig list 2>/dev/null); then echo "OK:1"; p=""; raw=$(printf '%s' "$raw" | tr -d '\\r\\n'); case "$raw" in \\"*\\") p=\${raw#\\"}; p=\${p%\\"};; esac; printf 'PATH:%s\\n' "$p"; if [ -f ${CFGDIR}/.mgr_bootcfg.path ]; then printf 'SYNC:1:%s\\n' "$(head -n 1 ${CFGDIR}/.mgr_bootcfg.path 2>/dev/null | tr -d '\\r\\n')"; else echo "SYNC:0"; fi; if [ -n "$p" ] && [ -f "$p" ]; then echo "TXT:"; head -c 8192 "$p" 2>/dev/null || cat "$p" 2>/dev/null || true; fi; else echo "OK:0"; fi`],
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

const parseProp = (txt, key) => { const m = txt.match(new RegExp(`^${key}=(.*)$`, 'm')); return m ? m[1].trim() : ''; };
const parseKV = (txt) => {
    const out = {};
    for (const line of (txt || '').split(/\r?\n/)) {
        const s = line.trim();
        if (!s || s.startsWith('#')) continue;
        const eq = line.indexOf('=');
        if (eq > 0) out[line.slice(0, eq).trim()] = line.slice(eq + 1);
    }
    return out;
};
const parseLines = (txt) => (txt || '').split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith('#'));
const countNonEmpty = (txt) => txt ? txt.split(/\r?\n/).filter(l => l.trim().length > 0 && !l.trim().startsWith('#')).length : 0;
const boolVal = (v) => v === '1' || v === 'Y' || v === 'y' || v === 'true';

/* Fixed manager detection: BakaSU / ReSukiSU checked BEFORE SukiSU-Nova */
function detectManager(s) {
    const meta = (s.MGR_META || '').toLowerCase();
    const kver = (s.KSU_VER || '').toLowerCase();
    const combined = meta + '\n' + kver;
    const hasSusfs4Ksu = parseLines(s.MOD_IDS || '').includes('susfs4ksu');

    let key = 'unknown';
    if (combined.includes('bakasu') || combined.includes('resukisu')) key = 'bakasu';
    else if (combined.includes('finasu') || combined.includes('wildksu')) key = 'finasu';
    else if (combined.includes('nova')) key = 'sukisu_nova';
    else if (combined.includes('sukisu')) key = 'sukisu_ultra';
    else if (combined.includes('rifsxd') || combined.includes('next')) key = 'ksu_next';
    else if (combined.includes('apatch')) key = 'apatch';
    else if (combined.includes('kernelsu') || combined.includes('ksud')) key = 'ksu';

    const profile = MANAGER_PROFILES[key] || MANAGER_PROFILES.unknown;
    const native = new Set(profile.native);
    if (hasSusfs4Ksu) {
        ['hide_sus_mnts', 'avc_spoof', 'enable_log', 'uname', 'bootconfig', 'sus_path', 'sus_kstat', 'sus_map'].forEach(x => native.add(x));
    }
    return { key, label: profile.label, hasSusfs4Ksu, native };
}

function effectiveNativeSet(p) {
    if (state.mgrProfile === 'none') return new Set();
    if (state.mgrProfile === 'bakasu') return MANAGER_PROFILES.bakasu.native;
    if (state.mgrProfile === 'finasu') return MANAGER_PROFILES.finasu.native;
    if (state.mgrProfile === 'sukisu') return MANAGER_PROFILES.sukisu_nova.native;
    return p.manager.native;
}

function parseMgrBootcfg(raw) {
    const out = { supported: false, path: '', hasSynced: false, syncedPath: '', txt: '' };
    if (!raw) return out;
    const lines = raw.split(/\r?\n/);
    let inTxt = false;
    const txtLines = [];
    for (const line of lines) {
        if (inTxt) { txtLines.push(line); continue; }
        if (line === 'OK:1') out.supported = true;
        else if (line.startsWith('PATH:')) out.path = line.slice(5).trim();
        else if (line.startsWith('SYNC:1:')) { out.hasSynced = true; out.syncedPath = line.slice(7).trim(); }
        else if (line === 'SYNC:0') out.hasSynced = false;
        else if (line === 'TXT:') inTxt = true;
    }
    out.txt = txtLines.join('\n').trim();
    return out;
}

const KSUD_FIND = 'K=$(command -v ksud 2>/dev/null || true); [ -x "$K" ] || K=/data/adb/ksu/bin/ksud; [ -x "$K" ] || K=/data/adb/ksud';

async function syncManagerBootconfig(action, textVal) {
    const syncFile = `${CFGDIR}/.mgr_bootcfg.path`;
    const targetFile = `${CFGDIR}/bootconfig.txt`;
    if (action === 'set') {
        await runShell(cmdWriteFile(targetFile, textVal.trim() + '\n'));
        await execCtlOrProc(`bootconfig @${targetFile}`, null, null);
        await runShell(`${KSUD_FIND}; if [ -x "$K" ] && "$K" susfs config cmdline_or_bootconfig add ${shQ(targetFile)} >/dev/null 2>&1; then ${cmdWriteFile(syncFile, targetFile + '\n')}; fi`);
    } else if (action === 'reset') {
        await runShell(`rm -f ${shQ(targetFile)}`);
        await execCtlOrProc('bootconfig default', null, null);
        await runShell(`${KSUD_FIND}; if [ -x "$K" ] && "$K" susfs config cmdline_or_bootconfig remove >/dev/null 2>&1; then ${cmdWriteFile(syncFile, '')}; fi`);
    }
}

async function reconcileBootcfgOnRefresh(s) {
    const mb = parseMgrBootcfg(s.MGR_BOOTCFG || '');
    if (!mb.supported) return false;
    const syncFile = `${CFGDIR}/.mgr_bootcfg.path`;
    const localFile = `${CFGDIR}/bootconfig.txt`;
    const localTxt = (s.PERSIST_BOOTCFG || '').trim();
    let changed = false;

    if (!mb.hasSynced) {
        if (mb.path && mb.path !== localFile && !localTxt && mb.txt) {
            await runShell(cmdWriteFile(localFile, mb.txt + '\n'));
            await execCtlOrProc(`bootconfig @${localFile}`, null, null);
            await runShell(cmdWriteFile(syncFile, mb.path + '\n'));
            s.PERSIST_BOOTCFG = mb.txt + '\n';
            s.SYS_PARAMS = (s.SYS_PARAMS || '').replace(/^bootconfig=.*$/gm, '') + `\nbootconfig=${mb.txt.split(/\r?\n/)[0]}`;
            changed = true;
        } else if (!mb.path && localTxt) {
            const res = await execCmd(`${KSUD_FIND}; if [ -x "$K" ] && "$K" susfs config cmdline_or_bootconfig add ${shQ(localFile)} >/dev/null 2>&1; then ${cmdWriteFile(syncFile, localFile + '\n')} && echo SYNCED; fi`);
            if ((res.stdout || '').includes('SYNCED')) {
                s.MGR_BOOTCFG = `OK:1\nPATH:${localFile}\nSYNC:1:${localFile}\nTXT:\n${localTxt}`;
                changed = true;
            }
        } else {
            await runShell(cmdWriteFile(syncFile, mb.path ? (mb.path + '\n') : ''));
        }
    } else if (mb.path !== mb.syncedPath) {
        if (!mb.path) {
            await runShell(`rm -f ${shQ(localFile)}`);
            await execCtlOrProc('bootconfig default', null, null);
            await runShell(cmdWriteFile(syncFile, ''));
            s.PERSIST_BOOTCFG = '';
            s.SYS_PARAMS = (s.SYS_PARAMS || '').replace(/^bootconfig=.*$/gm, '');
            changed = true;
        } else if (mb.txt) {
            if (mb.path !== localFile) await runShell(cmdWriteFile(localFile, mb.txt + '\n'));
            await execCtlOrProc(`bootconfig @${localFile}`, null, null);
            await runShell(cmdWriteFile(syncFile, mb.path + '\n'));
            s.PERSIST_BOOTCFG = mb.txt + '\n';
            s.SYS_PARAMS = (s.SYS_PARAMS || '').replace(/^bootconfig=.*$/gm, '') + `\nbootconfig=${mb.txt.split(/\r?\n/)[0]}`;
            changed = true;
        }
    } else if (mb.path && mb.path !== localFile && mb.txt && mb.txt !== localTxt) {
        await runShell(cmdWriteFile(localFile, mb.txt + '\n'));
        await execCtlOrProc(`bootconfig @${localFile}`, null, null);
        s.PERSIST_BOOTCFG = mb.txt + '\n';
        s.SYS_PARAMS = (s.SYS_PARAMS || '').replace(/^bootconfig=.*$/gm, '') + `\nbootconfig=${mb.txt.split(/\r?\n/)[0]}`;
        changed = true;
    } else if (mb.path === localFile && !localTxt) {
        const res = await execCmd(`${KSUD_FIND}; if [ -x "$K" ] && "$K" susfs config cmdline_or_bootconfig remove >/dev/null 2>&1; then ${cmdWriteFile(syncFile, '')} && echo SYNCED; fi`);
        if ((res.stdout || '').includes('SYNCED')) {
            s.MGR_BOOTCFG = 'OK:1\nPATH:\nSYNC:1:\n';
        }
    }
    return changed;
}

function parseHideModulesNames(raw) {
    const m = (raw || '').match(/^names:(.*)$/m);
    if (!m) return [];
    return m[1].trim().split(/\s+/).filter(Boolean);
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

    const activeKmi = earlyActive && earlyLines[1] ? earlyLines[1].split(' ')[0] : (kmiMatches ? kmiMatches[kmiMatches.length - 1] : (s.KMI_OVERRIDE || ''));
    const sysParams = parseKV(s.SYS_PARAMS);
    const persistParams = parseKV(s.PERSIST_PARAMS);
    const persistRt = parseKV(s.PERSIST_RT);
    const klogVal = s.ENABLE_LOG || sysParams.enable_log || persistRt.enable_log || '';
    const avcVal = s.AVC_SPOOF || persistRt.avc_spoof || '';

    const activeHiddenMods = parseHideModulesNames(s.HIDE_MODULES);

    /* Clean human-readable layer summaries */
    const layers = Object.keys(LAYER_DETAILS).map(id => {
        let dot = 'off', meta = '', extraDetail = '';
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
            const ms = s.MOUNT_STAT || '';
            const hideOn = /\bhide=1\b/.test(ms);
            const probes = (ms.match(/show_probes=([0-9]+\/[0-9]+)/) || [])[1];
            const hits = parseInt((ms.match(/ident:\s*hits=(\d+)/) || [])[1] || '0', 10);
            const pref = parseInt((ms.match(/keep:\s*prefixes=(\d+)/) || [])[1] || '0', 10) || parseLines(s.PERSIST_HIDE_MNTS).length;
            dot = (hideOn || pref > 0) ? 'on' : ((sysLoaded || procBuiltin) ? 'mid' : 'off');
            if (hideOn) meta = tr(`${probes || '3/3'} hooks · ${hits} hidden`, `Хуки ${probes || '3/3'} · скрытий: ${hits}`);
            else if (pref > 0) meta = `${pref} ${tr('prefixes', 'префиксов')}`;
            else meta = (sysLoaded || procBuiltin) ? tr('Ready', 'Готов') : tr('Off', 'Выкл');
            extraDetail = ms;
        } else if (id === 'sus_map') {
            const n = parseLines(s.PERSIST_MAP).length;
            dot = (n > 0 || (sysParams.map_ino && sysParams.map_ino !== '0')) ? 'on' : ((sysLoaded || procBuiltin) ? 'mid' : 'off');
            meta = n ? `${n} ${tr('rules', 'правил')}` : tr('Armed', 'Готов');
        } else if (id === 'uname') {
            const on = boolVal(sysParams.uname_spoof_enabled || '');
            dot = on ? 'on' : ((sysLoaded || procBuiltin) ? 'mid' : 'off');
            meta = on ? (sysParams.release || persistRt.uname_release || tr('Custom', 'Свой')) : tr('Stock', 'Сток');
        } else if (id === 'spoof_cmdline') {
            const on = !!(sysParams.bootconfig || s.PERSIST_BOOTCFG);
            dot = on ? 'on' : ((sysLoaded || procBuiltin) ? 'mid' : 'off');
            meta = on ? tr('Spoofed', 'Подменён') : tr('Stock', 'Сток');
        } else if (id === 'priority_uid') {
            const pr = s.PRIORITY_UID || '';
            const filtMatch = pr.match(/filtered:\s*(\d+)\s+uid\(s\)/i);
            const hitsMatch = pr.match(/hits[=:]\s*(\d+)/i);
            const cnt = filtMatch ? parseInt(filtMatch[1], 10) : 0;
            const hits = hitsMatch ? parseInt(hitsMatch[1], 10) : 0;
            dot = cnt > 0 ? 'on' : ((sysLoaded || procBuiltin) ? 'mid' : 'off');
            meta = pr ? tr(`${cnt} UIDs filtered` + (hits ? ` · ${hits} hits` : ''), `Фильтр: ${cnt} UID` + (hits ? ` · ${hits} перехв.` : '')) : tr('Ready', 'Готов');
            extraDetail = pr;
        }
        const mgrBootcfg = parseMgrBootcfg(s.MGR_BOOTCFG || '');
    return { id, dot, meta, extraDetail };
    });

    const mgrBootcfg = parseMgrBootcfg(s.MGR_BOOTCFG || '');
    return {
        locale: s.LOCALE || '',
        sysLoaded, procBuiltin, loadState,
        koVer: s.KO_VER || '',
        modVer: parseProp(s.MOD_PROP, 'version'),
        updPending: s.UPD_PENDING === '1',
        kernel: s.KERNEL || '',
        kmis: (s.KMIS || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean),
        kmiOverride: s.KMI_OVERRIDE || '',
        activeKmi, kmiMode,
        probeMap: s.PROBE_MAP === '1',
        inProcModules: s.IN_PROC_MODULES === '1',
        exposeProc: s.EXPOSE_PROC ? boolVal(s.EXPOSE_PROC) : null,
        procNodes: parseInt(s.PROC_NODES || '0', 10) || 0,
        earlyCfg: s.EARLY_CFG === '1',
        klogOn: klogVal ? boolVal(klogVal) : false,
        avcOn: avcVal ? boolVal(avcVal) : false,
        hideMntsOn: persistRt.hide_sus_mnts ? boolVal(persistRt.hide_sus_mnts) : false,
        selinuxForceOn: sysParams.selinux_hide_force ? boolVal(sysParams.selinux_hide_force) : boolVal(persistRt.selinux_hide_force || '0'),
        ctlVer: s.CTL_VER || '', ctlVar: s.CTL_VAR || '',
        manager: detectManager(s),
        sysParams, persistParams, persistRt,
        persistBootcfg: s.PERSIST_BOOTCFG || '',
        mgrBootcfg,
        activeHiddenMods,
        lists: {
            sus_path: parseLines(s.PERSIST_PATH),
            sus_path_loop: parseLines(s.PERSIST_PATH_LOOP),
            sus_map: parseLines(s.PERSIST_MAP),
            sus_kstat: parseLines(s.PERSIST_KSTAT),
            open_redirect: parseLines(s.PERSIST_REDIR),
            hide_modules: parseLines(s.PERSIST_HIDE_MODS),
            hide_mounts: parseLines(s.PERSIST_HIDE_MNTS)
        },
        layers, loadLog, applyLog: s.APPLY_LOG || ''
    };
}

/* ---- Persistence + Live Execution ---- */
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

/* ---- Built-in LKM Scanner for hide_modules ---- */
const SUSPICIOUS_LKM_RE = /^(?:susfs|uran|nomount|kernelsu|ksu|apatch|magisk|zygisk|lsposed|shamiko|tricky|vpnhide|zkm|kpm|sukisu|bakasu|resukisu|finasu|stealth|spoofer?|hidemod|rootkit)|(?:_guard_lkm$|_lkm$|_kmod$|uranmount|susfs|kernelsu|nomount|vpnhide)/i;
const VENDOR_HW_RE = /(?:_dlkm$|^(?:camera|msm_|qca_|qcom_|cnss|rmnet_|ipam?$|ipa_|ipanetm$|lpass_|wcd9|swr_|aw88|tas25|tfa98|cs35l|goodix|focaltech|novatek|synaptics|oplus_|mi_|xiaomi_|mtk_|exynos|sec_|snd_|zram$|zsmalloc$|cfg80211$|mac80211$|bluetooth$|rfkill$|kheaders$|qrtr|qmi_|glink|rpmsg|rproc|remoteproc|smem|pdr_|gpr$|apr$|spcom|spf_|synx|wlan|bt_|btpower|slimbus|ufshcd|phy_|clk_|pinctrl|regmap|spmi|i2c_|spi_|iommu|smmu|dma_|nvmem|thermal|devfreq|cpufreq|watchdog|rtc_|pmic|qpnp|adsp|cdsp|slpi|mhi|pcie))/i;

const normKoName = (p) => (p.split('/').pop() || '')
    .replace(/\.ko(?:\.[a-z0-9]+)?$/i, '')
    .replace(/-/g, '_')
    .toLowerCase();

async function scanLoadedModules() {
    const cmd = [
        'printf "@@K:PROC@@\\n"; cat /proc/modules 2>/dev/null || true',
        'printf "\\n@@K:HIDE@@\\n"; cat /proc/susfs_hide_modules 2>/dev/null || true',
        'printf "\\n@@K:STOCK@@\\n"; find /vendor/lib/modules/. /vendor_dlkm/lib/modules/. /system_dlkm/lib/modules/. /odm/lib/modules/. /system/lib/modules/. /lib/modules/. -maxdepth 4 -name "*.ko*" 2>/dev/null || true',
        'printf "\\n@@K:ADBKO@@\\n"; find /data/adb/. -maxdepth 5 -name "*.ko" 2>/dev/null || true',
        'printf "\\n@@K:HWDRV@@\\n"; for d in /sys/module/*/drivers/*; do [ -e "$d" ] || continue; s=${d#/sys/module/}; printf "%s\\n" "${s%%/*}"; done',
        'printf "\\n@@K:SYS@@\\n"; ls -1 /sys/module 2>/dev/null || true'
    ].join('; ');
    const r = await execCmd(cmd);
    const sec = parseSections(r.stdout || '');

    const stockSet = new Set(parseLines(sec.STOCK).map(normKoName).filter(Boolean));
    const adbKoList = parseLines(sec.ADBKO).map(normKoName).filter(Boolean);
    const hwDrvSet = new Set(parseLines(sec.HWDRV).map(x => x.toLowerCase()));
    const matchesAdb = (norm) => adbKoList.some(a =>
        a && (a === norm || (norm.length >= 3 && (a.startsWith(norm + '_') || norm.startsWith(a + '_'))))
    );

    const loaded = [];
    const loadedNames = new Set();
    for (const line of parseLines(sec.PROC)) {
        const parts = line.split(/\s+/);
        const name = parts[0];
        if (!name || loadedNames.has(name)) continue;
        loadedNames.add(name);
        const norm = name.replace(/-/g, '_').toLowerCase();
        const isSuspicious = SUSPICIOUS_LKM_RE.test(name);
        const inAdb = matchesAdb(norm);
        const inStock = stockSet.has(norm);
        const isHw = hwDrvSet.has(norm) || VENDOR_HW_RE.test(name);
        const hasOot = /\([A-Z]*[OE][A-Z]*\)/.test(line);
        const oot = isSuspicious || inAdb || (!inStock && !isHw && hasOot);
        loaded.push({ name, oot });
    }

    const hiddenActive = new Set(parseHideModulesNames(sec.HIDE || ''));
    for (const sn of parseLines(sec.SYS)) {
        const norm = sn.replace(/-/g, '_').toLowerCase();
        if (!loadedNames.has(sn) && (SUSPICIOUS_LKM_RE.test(sn) || matchesAdb(norm))) {
            loaded.push({ name: sn, oot: true, sysOnly: true });
            loadedNames.add(sn);
        }
    }

    state.lkmScan = { loaded, hiddenActive, at: Date.now() };
    return state.lkmScan;
}

/* ---- Compact Card Builders ---- */
function makeChip(text, cls = '') {
    const c = document.createElement('span');
    c.className = 'md-chip' + (cls ? ' ' + cls : '');
    c.textContent = text;
    return c;
}

function makeInfoBtn(title, detailText) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'icon-action-btn ghost';
    b.setAttribute('aria-label', 'Info');
    const ic = document.createElement('md-icon');
    setIcon(ic, 'info');
    b.appendChild(ic);
    b.addEventListener('click', (e) => {
        e.stopPropagation();
        openInfoDialog(title, detailText);
    });
    return b;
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
    const col = document.createElement('div');
    col.className = 'feat-title-col';

    const line = document.createElement('div');
    line.className = 'feat-title-line';
    const h3 = document.createElement('h3');
    h3.className = 'feat-title';
    h3.textContent = tr(meta.titleEn, meta.titleRu);
    line.appendChild(h3);
    col.appendChild(line);

    const sub = document.createElement('p');
    sub.className = 'feat-summary';
    sub.textContent = tr(meta.shortEn, meta.shortRu);
    col.appendChild(sub);

    const chips = document.createElement('div');
    chips.className = 'chip-row';
    if (meta.lkmOnly) chips.appendChild(makeChip(t('badge_lkm'), 'primary'));
    else if (isNative) chips.appendChild(makeChip(t('badge_in_mgr')));
    else chips.appendChild(makeChip(t('badge_missing'), 'primary'));
    chips.appendChild(makeChip(t(meta.bootOnly ? 'badge_boot' : 'badge_live'), meta.bootOnly ? 'secondary' : 'ok'));
    col.appendChild(chips);
    top.appendChild(col);

    const acts = document.createElement('div');
    acts.className = 'feat-actions';
    acts.appendChild(makeInfoBtn(tr(meta.titleEn, meta.titleRu), tr(meta.detailEn, meta.detailRu)));
    if (meta.type === 'toggle') acts.appendChild(makeMdSwitch(meta.checked, meta.onToggle));
    top.appendChild(acts);
    card.appendChild(top);

    if (meta.renderControls) card.appendChild(meta.renderControls());
    return card;
}

/* ---- Render Home ---- */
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
        sub.textContent = `${p.manager.label} · ${activeLayers}/8 ${tr('layers active', 'слоёв активно')} · ${p.inProcModules ? tr('visible', 'виден') : tr('hidden', 'скрыт')}`;
    } else {
        hc.classList.add('inactive');
        setIcon(stIcon, 'error');
        title.textContent = p.loadState === 'failed' ? t('state_failed') : t('state_wait');
        badge.textContent = p.loadState === 'failed' ? 'ERR' : 'WAIT';
        sub.textContent = tr('Tap card to view load.log', 'Нажмите для просмотра load.log');
    }

    $('val-driver').textContent = `${p.koVer || (p.procBuiltin ? 'built-in' : '—')} (${p.modVer || '—'})`;
    $('val-kernel').textContent = `${p.kernel || '—'} [${p.activeKmi || '?'} · ${p.kmiMode}]`;
    $('val-stealth').textContent = `${p.sysLoaded ? (p.inProcModules ? t('mod_visible') : t('mod_hidden')) : '—'} · ${p.probeMap ? t('probe_ready') : t('probe_missing')} · ${p.procNodes} /proc`;
    $('val-manager').textContent = `${p.manager.label}${p.manager.hasSusfs4Ksu ? ' + susfs4ksu' : ''} · ${p.ctlVer ? `${p.ctlVer} ${p.ctlVar}` : tr('supercall n/a', 'supercall н/д')}`;

    const rb = $('reboot-banner');
    if (p.updPending || state.dirtyBoot) {
        $('reboot-banner-text').textContent = t('pending_reboot');
        rb.classList.add('show');
    } else rb.classList.remove('show');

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
        `;
        card.addEventListener('click', () => {
            const extra = l.extraDetail ? `\n\n${tr('Details:', 'Подробности:')}\n${l.extraDetail}` : '';
            openInfoDialog(l.id, `${tr(det.shortEn, det.shortRu)}\n\n${tr(det.detailEn, det.detailRu)}${extra}`);
        });
        lg.appendChild(card);
    }
}

/* ---- Render Features ---- */
function renderFeatures(p) {
    const native = effectiveNativeSet(p);
    const showAll = state.featureScope === 'all';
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
            } catch (_) { showToast(t('err_save')); }
            finally { btn.disabled = false; refresh(); }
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
                    try { await opts.onRemove(it); showToast(t('saved_live')); }
                    catch (_) { showToast(t('err_save')); }
                    finally { refresh(); }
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
            shortEn: 'Mask enforcing/SELinux domain leaks for apps', shortRu: 'Скрывать утечки SELinux и root-контекстов',
            detailEn: 'Forces SusFS LKM to hide SELinux/enforcing state mismatches from non-root apps, useful when a manager has no native toggle.',
            detailRu: 'Принудительно маскирует состояние SELinux и контексты su для приложений, если менеджер не делает этого сам. Рекомендуется включать при детектах SELinux.',
            checked: p.selinuxForceOn,
            onToggle: async (on) => {
                await persistKV(`${CFGDIR}/runtime.conf`, 'selinux_hide_force', on ? '1' : '0');
                await runShell(`[ -e /sys/module/susfs_guard_lkm/parameters/selinux_hide_force ] && printf '%s' ${on ? '1' : '0'} > /sys/module/susfs_guard_lkm/parameters/selinux_hide_force || true`);
            }
        },
        {
            id: 'hide_modules', lkmOnly: true, type: 'custom',
            titleEn: 'Hide Kernel Modules (.ko)', titleRu: 'Скрытие модулей ядра (.ko)',
            shortEn: 'Scan /proc/modules and tap any loaded module to hide it', shortRu: 'Сканируйте /proc/modules и скрывайте модули в 1 тап',
            detailEn: 'Click Scan to read /proc/modules and /sys/module automatically. Recommended (out-of-tree) modules appear first so you can hide/show them without typing names manually.',
            detailRu: 'Нажмите «Скан модулей» — WebUI сам прочитает /proc/modules и покажет сторонние/подозрительные модули (.ko), которые стоит скрыть от детекторов в одно нажатие.',
            renderControls: () => {
                const wrap = document.createElement('div');
                wrap.className = 'input-stack';

                const topRow = document.createElement('div');
                topRow.className = 'input-row';
                const scanBtn = document.createElement('button');
                scanBtn.type = 'button';
                scanBtn.className = 'btn-hot-action primary';
                scanBtn.textContent = state.lkmScan
                    ? tr('Rescan /proc/modules', 'Обновить скан')
                    : tr('Scan loaded LKM', 'Скан модулей');
                scanBtn.addEventListener('click', async () => {
                    scanBtn.disabled = true;
                    try { await scanLoadedModules(); renderFeatures(state.parsed); }
                    catch (_) { showToast(t('err_save')); }
                    finally { scanBtn.disabled = false; }
                });
                topRow.appendChild(scanBtn);
                if (state.lkmScan) {
                    topRow.appendChild(makeChip(`${state.lkmScan.loaded.length} ${tr('loaded', 'в ядре')}`, 'secondary'));
                }

                const manRow = document.createElement('div');
                manRow.className = 'input-row';
                const manInp = document.createElement('input');
                manInp.type = 'text';
                manInp.className = 'md-input mono';
                manInp.placeholder = tr('Module name manually...', 'Имя модуля вручную...');
                const manAdd = document.createElement('button');
                manAdd.type = 'button';
                manAdd.className = 'btn-hot-action tonal';
                manAdd.textContent = t('add');
                const doToggleMod = async (name, hide) => {
                    const next = hide
                        ? Array.from(new Set(p.lists.hide_modules.concat([name])))
                        : p.lists.hide_modules.filter(x => x !== name);
                    await persistList('hide_modules.list', next);
                    await execCtlOrProc(null, '/proc/susfs_hide_modules', `${hide ? 'add' : 'del'} ${name}`);
                    if (state.lkmScan) {
                        if (hide) state.lkmScan.hiddenActive.add(name);
                        else state.lkmScan.hiddenActive.delete(name);
                    }
                    showToast(t('saved_live'));
                    refresh();
                };
                manAdd.addEventListener('click', async () => {
                    const name = manInp.value.trim();
                    if (!name) return;
                    manAdd.disabled = true;
                    try { await doToggleMod(name, true); manInp.value = ''; }
                    catch (_) { showToast(t('err_save')); }
                    finally { manAdd.disabled = false; }
                });
                manRow.appendChild(manInp);
                manRow.appendChild(manAdd);
                wrap.appendChild(topRow);
                wrap.appendChild(manRow);

                /* Current persisted / active hidden chips */
                const hiddenSet = new Set(p.lists.hide_modules.concat(p.activeHiddenMods || []));
                if (state.lkmScan) state.lkmScan.hiddenActive.forEach(x => hiddenSet.add(x));
                if (hiddenSet.size > 0) {
                    const rowH = document.createElement('div');
                    rowH.className = 'chip-row';
                    for (const name of Array.from(hiddenSet).sort()) {
                        const btn = document.createElement('button');
                        btn.type = 'button';
                        btn.className = 'lkm-chip hidden';
                        btn.textContent = `✓ ${name} ×`;
                        btn.title = tr('Tap to unhide', 'Нажмите, чтобы убрать из скрытия');
                        btn.addEventListener('click', async () => {
                            btn.disabled = true;
                            try { await doToggleMod(name, false); } catch (_) { showToast(t('err_save')); btn.disabled = false; }
                        });
                        rowH.appendChild(btn);
                    }
                    wrap.appendChild(rowH);
                }

                /* Scanner results */
                if (state.lkmScan) {
                    const { loaded } = state.lkmScan;
                    const rec = loaded.filter(m => m.oot && !hiddenSet.has(m.name));
                    const rest = loaded.filter(m => !m.oot && !hiddenSet.has(m.name));
                    if (rec.length > 0) {
                        const lbl = document.createElement('div');
                        lbl.className = 'feat-summary';
                        lbl.textContent = tr(`Custom / suspicious LKM (${rec.length}):`, `Найдены LKM для скрытия (${rec.length}):`);
                        wrap.appendChild(lbl);
                        const rowR = document.createElement('div');
                        rowR.className = 'chip-row';
                        for (const m of rec) {
                            const b = document.createElement('button');
                            b.type = 'button';
                            b.className = 'lkm-chip warn';
                            b.textContent = `+ ${m.name}`;
                            b.addEventListener('click', async () => {
                                b.disabled = true;
                                try { await doToggleMod(m.name, true); } catch (_) { showToast(t('err_save')); b.disabled = false; }
                            });
                            rowR.appendChild(b);
                        }
                        wrap.appendChild(rowR);
                    } else {
                        const lbl = document.createElement('div');
                        lbl.className = 'feat-summary';
                        lbl.textContent = tr('No unhidden root/custom LKMs detected.', 'Других сторонних LKM не обнаружено.');
                        wrap.appendChild(lbl);
                    }
                    if (rest.length > 0) {
                        const det = document.createElement('details');
                        det.className = 'scan-sub-details';
                        const sum = document.createElement('summary');
                        sum.textContent = tr(`System & vendor drivers (${rest.length})`, `Системные драйверы в /proc/modules (${rest.length})`);
                        det.appendChild(sum);
                        const rowA = document.createElement('div');
                        rowA.className = 'chip-row';
                        rowA.style.marginTop = '6px';
                        for (const m of rest) {
                            const b = document.createElement('button');
                            b.type = 'button';
                            b.className = 'lkm-chip';
                            b.textContent = `+ ${m.name}`;
                            b.addEventListener('click', async () => {
                                b.disabled = true;
                                try { await doToggleMod(m.name, true); } catch (_) { showToast(t('err_save')); b.disabled = false; }
                            });
                            rowA.appendChild(b);
                        }
                        det.appendChild(rowA);
                        wrap.appendChild(det);
                    }
                }
                return wrap;
            }
        },
        {
            id: 'hide_mounts', lkmOnly: true, type: 'list',
            titleEn: 'Hidden Mount Prefixes', titleRu: 'Скрытие префиксов mountinfo',
            shortEn: 'Hide extra mount paths via /proc/susfs_hide_mounts', shortRu: 'Дополнительные пути для скрытия в mountinfo',
            detailEn: 'Any mount point starting with the added prefix is hidden from non-SU /proc/pid/mountinfo. Examples: /debug_ramdisk, /data/adb/modules.',
            detailRu: 'Любая точка монтирования с указанным префиксом скрывается из mountinfo обычных приложений. Примеры: /debug_ramdisk, /data/adb/modules.',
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
            titleEn: 'Hide SusFS Mounts', titleRu: 'Скрытие SusFS монтирований',
            shortEn: 'Hide root/overlay mounts for non-SU processes', shortRu: 'Скрывать монтирования от не-SU процессов',
            detailEn: 'Automatically hides root bind and overlay mounts for unprivileged processes using the SusFS supercall.',
            detailRu: 'Скрывает следы overlay и bind монтирований от обычных приложений через supercall ядра.',
            checked: p.hideMntsOn,
            onToggle: async (on) => {
                await persistKV(`${CFGDIR}/runtime.conf`, 'hide_sus_mnts', on ? '1' : '0');
                await execCtlOrProc(`hide-mounts ${on ? '1' : '0'}`, null, null);
            }
        },
        {
            id: 'avc_spoof', lkmOnly: false, type: 'toggle',
            titleEn: 'AVC Log Spoofing', titleRu: 'Маскировка AVC логов',
            shortEn: 'Replace su context in audit/AVC records', shortRu: 'Подмена su контекста в SELinux AVC',
            detailEn: 'Rewrites u:r:su:s0 to priv_app in kernel audit messages so logcat/auditd reveals no root traces.',
            detailRu: 'Заменяет u:r:su:s0 в SELinux audit-логах на нейтральный контекст priv_app.',
            checked: p.avcOn,
            onToggle: async (on) => {
                await persistKV(`${CFGDIR}/runtime.conf`, 'avc_spoof', on ? '1' : '0');
                await execCtlOrProc(`avc-spoof ${on ? '1' : '0'}`, '/proc/susfs_avc_spoof', on ? '1' : '0');
            }
        },
        {
            id: 'enable_log', lkmOnly: false, type: 'toggle',
            titleEn: 'Kernel Debug Log', titleRu: 'Логирование ядра (dmesg)',
            shortEn: 'Live SusFS hook tracing toggle', shortRu: 'Живое включение логов SusFS в dmesg',
            detailEn: 'Keep OFF for daily use; enable only when debugging path or mount hiding.',
            detailRu: 'В обычном режиме держите выключенным; включайте лишь при проверке срабатывания правил.',
            checked: p.klogOn,
            onToggle: async (on) => {
                await persistKV(`${CFGDIR}/runtime.conf`, 'enable_log', on ? '1' : '0');
                await execCtlOrProc(`log ${on ? '1' : '0'}`, '/proc/susfs_enable_log', on ? '1' : '0');
            }
        },
        {
            id: 'priority_uid_filter', lkmOnly: false, type: 'custom',
            titleEn: 'Priority UID Filter', titleRu: 'Фильтр Priority UID',
            shortEn: 'Hide manager/root apps from UID priority probes', shortRu: 'Скрыть пакеты от проверок UID в getpriority',
            detailEn: 'Comma-separated packages (e.g. org.lsposed.manager,com.termux). Makes getpriority/ioprio_* return -EINVAL for their UIDs.',
            detailRu: 'Укажите пакеты через запятую (например org.lsposed.manager,com.termux), чтобы детекторы не видели их UID через getpriority/ioprio_*.',
            renderControls: () => {
                const row = document.createElement('div');
                row.className = 'input-row';
                const inp = document.createElement('input');
                inp.type = 'text'; inp.className = 'md-input mono';
                inp.placeholder = 'org.lsposed.manager,com.termux';
                inp.value = p.persistRt.priority_uid_filter === '__CLEAR__' ? '' : (p.persistRt.priority_uid_filter || '');
                const applyB = document.createElement('button');
                applyB.type = 'button'; applyB.className = 'btn-hot-action primary'; applyB.textContent = t('apply');
                const clrB = document.createElement('button');
                clrB.type = 'button'; clrB.className = 'btn-hot-action tonal'; clrB.textContent = t('reset');
                applyB.addEventListener('click', async () => {
                    const v = inp.value.trim(); if (!v) return;
                    applyB.disabled = true;
                    try {
                        await persistKV(`${CFGDIR}/runtime.conf`, 'priority_uid_filter', v);
                        await execCtlOrProc(`priority-uid-filter ${shQ(v)}`, '/proc/susfs_priority_uid', `cover-set ${v}`);
                        showToast(t('saved_live'));
                    } catch (_) { showToast(t('err_save')); } finally { applyB.disabled = false; refresh(); }
                });
                clrB.addEventListener('click', async () => {
                    clrB.disabled = true;
                    try {
                        await persistKV(`${CFGDIR}/runtime.conf`, 'priority_uid_filter', null);
                        await execCtlOrProc(null, '/proc/susfs_priority_uid', 'clear');
                        showToast(t('saved_live'));
                    } catch (_) { showToast(t('err_save')); } finally { clrB.disabled = false; refresh(); }
                });
                row.appendChild(inp); row.appendChild(applyB); row.appendChild(clrB);
                return row;
            }
        },
        {
            id: 'sus_path_uid_filter', lkmOnly: false, type: 'custom',
            titleEn: 'SusPath UID Allowlist', titleRu: 'Исключения SusPath (пакеты)',
            shortEn: 'Exempt trusted packages from sus_path hiding', shortRu: 'Разрешить выбранным пакетам видеть sus_path',
            detailEn: 'Comma-separated packages that can still read paths hidden by sus_path.',
            detailRu: 'Указанные через запятую пакеты (например com.termux) продолжат видеть скрытые через sus_path файлы.',
            renderControls: () => {
                const row = document.createElement('div'); row.className = 'input-row';
                const inp = document.createElement('input');
                inp.type = 'text'; inp.className = 'md-input mono'; inp.placeholder = 'com.termux';
                inp.value = p.persistRt.sus_path_uid_filter || '';
                const btn = document.createElement('button');
                btn.type = 'button'; btn.className = 'btn-hot-action primary'; btn.textContent = t('apply');
                btn.addEventListener('click', async () => {
                    const v = inp.value.trim(); btn.disabled = true;
                    try {
                        await persistKV(`${CFGDIR}/runtime.conf`, 'sus_path_uid_filter', v || null);
                        if (v) await execCtlOrProc(`path-uid-filter ${shQ(v)}`, null, null);
                        showToast(t('saved_live'));
                    } catch (_) { showToast(t('err_save')); } finally { btn.disabled = false; refresh(); }
                });
                row.appendChild(inp); row.appendChild(btn);
                return row;
            }
        },
        {
            id: 'uname', lkmOnly: false, type: 'custom',
            titleEn: 'Uname Spoofing', titleRu: 'Подмена uname (-r / -v)',
            shortEn: 'Spoof utsname release & version ("default" resets)', shortRu: 'Подмена версии ядра («default» — сброс)',
            detailEn: 'Spoofs kernel release & build string returned by uname(). Leave either side "default" to keep stock.',
            detailRu: 'Заменяет строку версии ядра и сборки в uname(). Введите «default» или нажмите Сброс для возврата стока.',
            renderControls: () => {
                const wrap = document.createElement('div'); wrap.className = 'input-stack';
                const rel = document.createElement('input'); rel.type = 'text'; rel.className = 'md-input mono';
                rel.placeholder = `release (${p.kernel || '5.15.148'})`;
                rel.value = p.sysParams.release || p.persistRt.uname_release || '';
                const ver = document.createElement('input'); ver.type = 'text'; ver.className = 'md-input mono';
                ver.placeholder = 'version (#1 SMP PREEMPT ...)';
                ver.value = p.sysParams.version || p.persistRt.uname_version || '';
                const row = document.createElement('div'); row.className = 'input-row';
                const aB = document.createElement('button'); aB.type = 'button'; aB.className = 'btn-hot-action primary'; aB.textContent = t('apply');
                const rB = document.createElement('button'); rB.type = 'button'; rB.className = 'btn-hot-action tonal'; rB.textContent = t('reset');
                aB.addEventListener('click', async () => {
                    const r = rel.value.trim() || 'default', v = ver.value.trim() || 'default';
                    aB.disabled = true;
                    try {
                        await persistKV(`${CFGDIR}/runtime.conf`, 'uname_release', r);
                        await persistKV(`${CFGDIR}/runtime.conf`, 'uname_version', v);
                        await execCtlOrProc(`uname ${shQ(r)} ${shQ(v)}`, null, null);
                        showToast(t('saved_live'));
                    } catch (_) { showToast(t('err_save')); } finally { aB.disabled = false; refresh(); }
                });
                rB.addEventListener('click', async () => {
                    rB.disabled = true;
                    try {
                        await persistKV(`${CFGDIR}/runtime.conf`, 'uname_release', null);
                        await persistKV(`${CFGDIR}/runtime.conf`, 'uname_version', null);
                        await execCtlOrProc('uname default default', null, null);
                        showToast(t('saved_live'));
                    } catch (_) { showToast(t('err_save')); } finally { rB.disabled = false; refresh(); }
                });
                row.appendChild(aB); row.appendChild(rB);
                wrap.appendChild(rel); wrap.appendChild(ver); wrap.appendChild(row);
                return wrap;
            }
        },
        {
            id: 'bootconfig', lkmOnly: false, type: 'custom',
            titleEn: 'Cmdline / Bootconfig Spoof', titleRu: 'Подмена Cmdline / Bootconfig',
            shortEn: 'Replace /proc/cmdline & /proc/bootconfig (two-way sync with manager)',
            shortRu: 'Подмена cmdline/bootconfig (двусторонняя синхр. с менеджером)',
            detailEn: 'Replaces /proc/cmdline & /proc/bootconfig for non-SU apps. Saved to /data/adb/susfs_lkm/bootconfig.txt and synced automatically with BakaSU/SukiSU (which require a file path rather than raw text). Use "From /proc/cmdline (green)" to copy stock parameters with verifiedbootstate=green.',
            detailRu: 'Подменяет /proc/cmdline и /proc/bootconfig для приложений. Сохраняется в /data/adb/susfs_lkm/bootconfig.txt и автоматически синхронизируется с BakaSU/SukiSU (в самом менеджере нужно указывать путь к файлу, поэтому ввод сырой строки там даёт ошибку). Кнопка «Из /proc/cmdline (green)» подставит штатные параметры с verifiedbootstate=green.',
            renderControls: () => {
                const wrap = document.createElement('div'); wrap.className = 'input-stack';
                const ta = document.createElement('textarea'); ta.className = 'md-textarea mono';
                ta.placeholder = 'androidboot.verifiedbootstate=green ...';
                ta.value = p.persistBootcfg || p.sysParams.bootconfig || '';
                const helperRow = document.createElement('div'); helperRow.className = 'input-row';
                const fillB = document.createElement('button'); fillB.type = 'button'; fillB.className = 'btn-hot-action tonal';
                fillB.textContent = tr('From /proc/cmdline (green)', 'Из /proc/cmdline (green)');
                fillB.addEventListener('click', async () => {
                    fillB.disabled = true;
                    try {
                        const r = await runShell('cat /proc/cmdline 2>/dev/null || true');
                        let s = (r.stdout || '').replace(/[\r\n]+/g, ' ').trim();
                        const reps = [
                            [/\bandroidboot\.verifiedbootstate=\S+/g, 'androidboot.verifiedbootstate=green'],
                            [/\bandroidboot\.vbmeta\.device_state=\S+/g, 'androidboot.vbmeta.device_state=locked'],
                            [/\bandroidboot\.flash\.locked=\S+/g, 'androidboot.flash.locked=1'],
                            [/\bandroidboot\.veritymode=\S+/g, 'androidboot.veritymode=enforcing'],
                            [/\bandroidboot\.warranty_bit=\S+/g, 'androidboot.warranty_bit=0']
                        ];
                        for (const [re, rep] of reps) s = s.replace(re, rep);
                        if (!/\bandroidboot\.verifiedbootstate=/.test(s)) {
                            s = (s ? s + ' ' : '') + 'androidboot.verifiedbootstate=green';
                        }
                        ta.value = s;
                    } catch (_) { showToast(t('err_save')); }
                    finally { fillB.disabled = false; }
                });
                helperRow.appendChild(fillB);
                const row = document.createElement('div'); row.className = 'input-row';
                const aB = document.createElement('button'); aB.type = 'button'; aB.className = 'btn-hot-action primary'; aB.textContent = t('apply');
                const rB = document.createElement('button'); rB.type = 'button'; rB.className = 'btn-hot-action tonal'; rB.textContent = t('reset');
                aB.addEventListener('click', async () => {
                    const val = ta.value.trim();
                    if (!val) return;
                    aB.disabled = true;
                    try {
                        await syncManagerBootconfig('set', val);
                        showToast(t('saved_live'));
                    } catch (_) { showToast(t('err_save')); } finally { aB.disabled = false; refresh(); }
                });
                rB.addEventListener('click', async () => {
                    rB.disabled = true;
                    try {
                        await syncManagerBootconfig('reset');
                        showToast(t('saved_live'));
                    } catch (_) { showToast(t('err_save')); } finally { rB.disabled = false; refresh(); }
                });
                row.appendChild(aB); row.appendChild(rB);
                wrap.appendChild(ta);
                if (p.mgrBootcfg && p.mgrBootcfg.supported) {
                    const syncNote = document.createElement('div');
                    syncNote.className = 'param-meta mono';
                    const mp = p.mgrBootcfg.path;
                    syncNote.textContent = mp
                        ? `${tr('Synced with', 'Синхр. с')} ${p.manager.label}: ${mp}`
                        : `${p.manager.label}: ${tr('not set (sync on Apply)', 'не задано (синхр. при сохранении)')}`;
                    wrap.appendChild(syncNote);
                }
                wrap.appendChild(helperRow); wrap.appendChild(row);
                return wrap;
            }
        },
        {
            id: 'open_redirect', lkmOnly: false, type: 'list',
            titleEn: 'Open Redirect', titleRu: 'Open Redirect (подмена файлов)',
            shortEn: 'Redirect openat() from target to clean file', shortRu: 'Переадресация открытия файла по UID-схеме',
            detailEn: 'Schemes: 0=Non-app, 1=Root except SU, 2=All non-SU, 3=Umounted app, 4=Umounted all.',
            detailRu: 'Схемы UID: 0=Не-app, 1=Root кроме SU, 2=Все не-SU, 3=Размонтированные app, 4=Все размонтированные.',
            renderControls: makeRuleListControls({
                stack: true,
                fields: [
                    { type: 'text', placeholder: '/target/file' },
                    { type: 'text', placeholder: '/redirected/file' },
                    { type: 'select', options: [
                        { value: '0', label: '0: Non-app' }, { value: '1', label: '1: Root except SU' },
                        { value: '2', label: '2: Non-SU (all apps)' }, { value: '3', label: '3: Umounted app' },
                        { value: '4', label: '4: Umounted proc' }
                    ]}
                ],
                items: p.lists.open_redirect,
                onAdd: async ([tgt, dst, sch]) => {
                    if (!dst) throw new Error('missing');
                    const next = p.lists.open_redirect.filter(x => !x.startsWith(tgt + '|')).concat([`${tgt}|${dst}|${sch || '0'}`]);
                    await persistList('open_redirect.list', next);
                    await execCtlOrProc(`open-redirect ${shQ(tgt)} ${shQ(dst)} ${shQ(sch || '0')}`,
                        '/proc/susfs_open_redirect', `add_open_redirect ${tgt} ${dst} ${sch || '0'}`);
                },
                onRemove: async (it) => {
                    await persistList('open_redirect.list', p.lists.open_redirect.filter(x => x !== it));
                    await execCtlOrProc(null, '/proc/susfs_open_redirect', `del ${it.split('|')[0]}`);
                }
            })
        },
        {
            id: 'sus_path', lkmOnly: false, type: 'list',
            titleEn: 'SusPath & Loop', titleRu: 'Скрытие путей (SusPath)',
            shortEn: 'Hide files/dirs from unprivileged apps', shortRu: 'Скрытие файлов или папок по пути',
            detailEn: 'Use sus_path for normal files/folders or sus_path_loop for dynamic paths that get recreated.',
            detailRu: 'Стандартный sus_path подходит для обычных файлов; sus_path_loop — для пересоздаваемых путей.',
            renderControls: makeRuleListControls({
                fields: [
                    { type: 'text', placeholder: '/sdcard/TWRP' },
                    { type: 'select', options: [{ value: 'std', label: 'sus_path' }, { value: 'loop', label: 'loop' }] }
                ],
                items: p.lists.sus_path.map(x => `[path] ${x}`).concat(p.lists.sus_path_loop.map(x => `[loop] ${x}`)),
                onAdd: async ([path, mode]) => {
                    if (mode === 'loop') {
                        await persistList('sus_path_loop.list', Array.from(new Set(p.lists.sus_path_loop.concat([path]))));
                        await execCtlOrProc(`add-path-loop ${shQ(path)}`, null, null);
                    } else {
                        await persistList('sus_path.list', Array.from(new Set(p.lists.sus_path.concat([path]))));
                        await execCtlOrProc(`add-path ${shQ(path)}`, '/proc/susfs_path', `add ${path}`);
                    }
                },
                onRemove: async (it) => {
                    if (it.startsWith('[loop] ')) {
                        await persistList('sus_path_loop.list', p.lists.sus_path_loop.filter(x => x !== it.slice(7)));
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
            titleEn: 'SusMap (/proc/pid/maps)', titleRu: 'Скрытие .so из maps (SusMap)',
            shortEn: 'Hide .so libraries from memory map scans', shortRu: 'Удаление библиотек из /proc/pid/maps',
            detailEn: 'Prevents apps from seeing injected .so libraries in /proc/self/maps and smaps.',
            detailRu: 'Скрывает указанные .so файлы или сопоставления из /proc/<pid>/maps и smaps.',
            renderControls: makeRuleListControls({
                fields: [{ type: 'text', placeholder: '/data/adb/modules/.../lib.so' }],
                items: p.lists.sus_map,
                onAdd: async ([path]) => {
                    await persistList('sus_map.list', Array.from(new Set(p.lists.sus_map.concat([path]))));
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
            titleEn: 'SusKstat', titleRu: 'Подмена stat/inode (SusKstat)',
            shortEn: 'Spoof original file inode/mtime/statfs', shortRu: 'Сохранение оригинального stat перед заменой',
            detailEn: 'Run add_sus_kstat before modifying a system file, and update/full_clone after.',
            detailRu: 'Вызовите add_sus_kstat до подмены файла и full_clone/update после.',
            renderControls: makeRuleListControls({
                fields: [
                    { type: 'text', placeholder: '/system/bin/app_process64' },
                    { type: 'select', options: [{ value: 'add', label: 'add' }, { value: 'update', label: 'update' }, { value: 'full', label: 'full_clone' }] }
                ],
                items: p.lists.sus_kstat,
                onAdd: async ([path, mode]) => {
                    const val = mode === 'add' ? path : `${mode}|${path}`;
                    await persistList('sus_kstat.list', Array.from(new Set(p.lists.sus_kstat.concat([val]))));
                    if (mode === 'full') await execCtlOrProc(null, '/proc/susfs_kstat', `update_sus_kstat_full_clone ${path}`);
                    else if (mode === 'update') await execCtlOrProc(`update-kstat ${shQ(path)}`, '/proc/susfs_kstat', `update_sus_kstat ${path}`);
                    else await execCtlOrProc(`add-kstat ${shQ(path)}`, '/proc/susfs_kstat', `add_sus_kstat ${path}`);
                },
                onRemove: async (it) => {
                    await persistList('sus_kstat.list', p.lists.sus_kstat.filter(x => x !== it));
                    await execCtlOrProc(null, '/proc/susfs_kstat', `del ${it.includes('|') ? it.split('|')[1] : it}`);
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
        ? tr(`${p.manager.label} · showing all ${shown} controls`, `${p.manager.label} · все ${shown} функций`)
        : tr(`${p.manager.label} · ${shown} missing/LKM (${hiddenInMgr} in manager)`, `${p.manager.label} · ${shown} доп. функций (${hiddenInMgr} уже в менеджере)`);

    if (shown === 0) {
        const card = document.createElement('div');
        card.className = 'module-card';
        card.innerHTML = `<p class="feat-summary">${t('features_all_done')}</p>`;
        list.appendChild(card);
    }
}

/* ---- Render Kernel & 27 Params ---- */
function renderKernel(p) {
    $('sw-early').querySelector('input').checked = p.earlyCfg;
    $('pill-params-all').classList.toggle('selected', state.paramsScope === 'all');
    $('pill-params-mod').classList.toggle('selected', state.paramsScope === 'mod');

    const wrap = $('kmi-select-wrapper'), valEl = $('kmi-select-value'), menu = $('kmi-select-menu');
    const curKmi = (p.kmiOverride && p.kmis.includes(p.kmiOverride)) ? p.kmiOverride : '';
    valEl.textContent = curKmi || tr('Auto', 'Авто');
    menu.replaceChildren();
    const opts = [{ v: '', lbl: tr('Auto', 'Авто') }].concat(p.kmis.map(k => ({ v: k, lbl: k })));
    for (const o of opts) {
        const d = document.createElement('div');
        d.className = `custom-select-option ${o.v === curKmi ? 'selected' : ''}`;
        d.textContent = o.lbl;
        d.onclick = async (e) => {
            e.stopPropagation(); wrap.classList.remove('open');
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

    const list = $('params-list');
    list.innerHTML = '';
    const onlyMod = state.paramsScope === 'mod';

    for (const grp of MODULE_PARAM_GROUPS) {
        const items = grp.items.filter(it => !onlyMod || (p.persistParams[it.name] !== undefined && p.persistParams[it.name] !== ''));
        if (!items.length) continue;

        const det = document.createElement('details');
        det.className = 'param-group-card';
        if (onlyMod) det.open = true;
        const sum = document.createElement('summary');
        sum.innerHTML = `<span>${tr(grp.titleEn, grp.titleRu)} (${items.length})</span><span class="chev">▶</span>`;
        det.appendChild(sum);

        for (const it of items) {
            const row = document.createElement('div'); row.className = 'param-item';
            const meta = document.createElement('div'); meta.className = 'param-meta';
            const left = document.createElement('div');
            left.innerHTML = `<span class="param-name">${it.name}</span> · <span style="font-size:12.5px;font-weight:550">${tr(it.shortEn, it.shortRu)}</span>`;
            const right = document.createElement('div'); right.className = 'feat-actions';
            right.appendChild(makeInfoBtn(it.name, `${tr(it.shortEn, it.shortRu)}\n\n${tr(it.detailEn, it.detailRu)}`));
            right.appendChild(makeChip(t(it.live ? 'badge_live' : 'badge_boot'), it.live ? 'ok' : 'secondary'));
            meta.appendChild(left); meta.appendChild(right);
            row.appendChild(meta);

            const cur = p.sysParams[it.name], saved = p.persistParams[it.name];
            const curLine = document.createElement('div'); curLine.className = 'param-cur';
            curLine.textContent = `${tr('cur', 'сейчас')}: ${cur !== undefined && cur !== '' ? cur : '—'} | ${tr('cfg', 'конфиг')}: ${saved !== undefined && saved !== '' ? saved : tr('unset', 'авто')}`;
            row.appendChild(curLine);

            const ctrl = document.createElement('div'); ctrl.className = 'input-row';
            let input;
            if (it.type === 'bool') {
                input = document.createElement('select'); input.className = 'md-select';
                for (const [v, l] of [['1', '1 (on / Y)'], ['0', '0 (off / N)']]) {
                    const op = document.createElement('option'); op.value = v; op.textContent = l; input.appendChild(op);
                }
                input.value = boolVal((saved !== undefined ? saved : cur) || '0') ? '1' : '0';
            } else {
                input = document.createElement('input');
                input.type = (it.type === 'int' || it.type === 'num') ? 'number' : 'text';
                input.className = 'md-input mono';
                input.value = saved !== undefined ? saved : (cur !== undefined ? cur : '');
            }
            ctrl.appendChild(input);

            const applyB = document.createElement('button'); applyB.type = 'button'; applyB.className = 'btn-hot-action primary'; applyB.textContent = t('apply');
            applyB.addEventListener('click', async () => {
                const v = input.value.trim(); if (v === '') return;
                applyB.disabled = true;
                try {
                    await persistKV(`${CFGDIR}/params.conf`, it.name, v);
                    if (it.live) {
                        const sp = `/sys/module/susfs_guard_lkm/parameters/${it.name}`;
                        await runShell(`[ -e ${shQ(sp)} ] && printf '%s' ${shQ(v)} > ${shQ(sp)} || true`);
                        showToast(t('saved_live'));
                    } else { state.dirtyBoot = true; showToast(t('saved_boot')); }
                } catch (_) { showToast(t('err_save')); } finally { applyB.disabled = false; refresh(); }
            });
            ctrl.appendChild(applyB);

            const rstB = document.createElement('button'); rstB.type = 'button'; rstB.className = 'btn-hot-action tonal'; rstB.textContent = t('reset');
            rstB.addEventListener('click', async () => {
                rstB.disabled = true;
                try { await persistKV(`${CFGDIR}/params.conf`, it.name, null); state.dirtyBoot = true; showToast(t('saved_boot')); }
                catch (_) { showToast(t('err_save')); } finally { rstB.disabled = false; refresh(); }
            });
            ctrl.appendChild(rstB);

            row.appendChild(ctrl);
            det.appendChild(row);
        }
        list.appendChild(det);
    }

    if (onlyMod && !list.children.length) {
        const empty = document.createElement('div');
        empty.className = 'module-card';
        empty.innerHTML = `<p class="feat-summary">${tr('No parameters overridden yet.', 'Пока нет изменённых параметров.')}</p>`;
        list.appendChild(empty);
    }
}

/* ---- Pickers & Navigation ---- */
function renderPickers() {
    const lw = $('lang-select-wrapper'), lv = $('lang-select-value'), lm = $('lang-select-menu');
    lm.replaceChildren();
    for (const o of [{ k: 'auto', l: t('lang_auto') }, { k: 'ru', l: 'Русский' }, { k: 'en', l: 'English' }]) {
        if (o.k === state.langSetting) lv.textContent = o.l;
        const el = document.createElement('div'); el.className = `custom-select-option ${o.k === state.langSetting ? 'selected' : ''}`; el.textContent = o.l;
        el.onclick = (e) => {
            e.stopPropagation(); lw.classList.remove('open');
            state.langSetting = o.k; localStorage.setItem('susfs_lang', o.k);
            state.lang = o.k === 'auto' ? (((state.parsed?.locale || navigator.language || '').toLowerCase().startsWith('ru')) ? 'ru' : 'en') : o.k;
            render();
        };
        lm.appendChild(el);
    }

    const tw = $('theme-select-wrapper'), tv = $('theme-select-value'), tm = $('theme-select-menu');
    tm.replaceChildren();
    for (const k of ['system', 'light', 'dark', 'amoled']) {
        const lbl = t('theme_' + k);
        if (k === activeTheme) tv.textContent = lbl;
        const el = document.createElement('div'); el.className = `custom-select-option ${k === activeTheme ? 'selected' : ''}`; el.textContent = lbl;
        el.onclick = (e) => {
            e.stopPropagation(); tw.classList.remove('open');
            activeTheme = k; localStorage.setItem('susfs_theme', k);
            applyAppearance(); renderPickers();
        };
        tm.appendChild(el);
    }

    const mw = $('mgr-select-wrapper'), mv = $('mgr-select-value'), mm = $('mgr-select-menu');
    mm.replaceChildren();
    for (const k of ['auto', 'none', 'bakasu', 'finasu', 'sukisu']) {
        const lbl = t('mgr_' + k);
        if (k === state.mgrProfile) mv.textContent = lbl;
        const el = document.createElement('div'); el.className = `custom-select-option ${k === state.mgrProfile ? 'selected' : ''}`; el.textContent = lbl;
        el.onclick = (e) => {
            e.stopPropagation(); mw.classList.remove('open');
            state.mgrProfile = k; localStorage.setItem('susfs_mgr_profile', k);
            render();
        };
        mm.appendChild(el);
    }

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
    try { if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); showToast(t('copied')); return; } } catch (_) {}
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
        try { await reconcileBootcfgOnRefresh(state.snap); } catch (_) {}
        state.parsed = parseTelemetry(state.snap);
        if (state.langSetting === 'auto') {
            state.lang = (state.parsed.locale || navigator.language || '').toLowerCase().startsWith('ru') ? 'ru' : 'en';
        } else state.lang = state.langSetting;
        render();
    } catch (_) {
        applyStaticLabels();
        $('no-root-text').textContent = t('no_ksu');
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

    const pc = $('page-container'), bar = $('top-app-bar');
    pc.addEventListener('scroll', () => {
        const y = pc.scrollTop;
        bar.style.setProperty('--top-app-bar-opacity', String(Math.min(1, y / 44)));
        bar.style.setProperty('--top-app-title-opacity', String(Math.max(0, (y - 26) / 20)));
        bar.classList.toggle('show-title', y > 26);
    }, { passive: true });

    document.querySelectorAll('.bottom-nav .nav-item').forEach(item => {
        item.addEventListener('click', () => {
            const target = item.dataset.target;
            state.activeView = target;
            document.querySelectorAll('.view-content').forEach(v => v.classList.toggle('active', v.id === target));
            document.querySelectorAll('.bottom-nav .nav-item').forEach(n => {
                const active = n === item; n.classList.toggle('active', active);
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
    $('home-status-card').addEventListener('click', () => openInfoDialog('load.log', state.parsed?.loadLog));
    $('btn-view-loadlog').addEventListener('click', () => openInfoDialog('load.log', state.parsed?.loadLog));
    $('btn-view-applylog').addEventListener('click', () => openInfoDialog('apply.log', state.parsed?.applyLog));
    $('btn-info-close').addEventListener('click', () => $('dialog-info').classList.remove('show'));
    $('btn-info-copy').addEventListener('click', () => copyText($('dialog-info-body').textContent));
    $('dialog-info').addEventListener('click', (e) => { if (e.target === $('dialog-info')) $('dialog-info').classList.remove('show'); });

    $('pill-missing').addEventListener('click', () => { state.featureScope = 'missing'; localStorage.setItem('susfs_feat_scope', 'missing'); render(); });
    $('pill-all').addEventListener('click', () => { state.featureScope = 'all'; localStorage.setItem('susfs_feat_scope', 'all'); render(); });
    $('pill-params-all').addEventListener('click', () => { state.paramsScope = 'all'; localStorage.setItem('susfs_params_scope', 'all'); render(); });
    $('pill-params-mod').addEventListener('click', () => { state.paramsScope = 'mod'; localStorage.setItem('susfs_params_scope', 'mod'); render(); });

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

    $('sw-material').querySelector('input').addEventListener('change', (ev) => {
        isMaterial = ev.target.checked; localStorage.setItem('susfs_material', isMaterial ? 'true' : 'false');
        applyAppearance(); renderPickers();
    });

    $('custom-color-card').addEventListener('click', () => {
        const grid = $('color-presets-grid'); grid.replaceChildren();
        for (const c of COLOR_PRESETS) {
            const b = document.createElement('div'); b.className = `preset-swatch ${c === customColor ? 'selected' : ''}`;
            b.style.backgroundColor = c;
            b.onclick = () => {
                customColor = c; localStorage.setItem('susfs_custom_color', c);
                applyAppearance(); renderPickers(); $('dialog-color-presets').classList.remove('show');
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

    $('btn-apply-now').addEventListener('click', async () => {
        $('btn-apply-now').disabled = true;
        try { await runShell(`sh ${MODDIR}/apply-config.sh manual`); showToast(t('saved_live')); }
        catch (_) { showToast(t('err_save')); }
        finally { $('btn-apply-now').disabled = false; refresh(); }
    });
    $('btn-reset-all').addEventListener('click', async () => {
        $('btn-reset-all').disabled = true;
        try { await runShell(`rm -rf ${CFGDIR} && mkdir -p ${CFGDIR}`); state.dirtyBoot = true; showToast(t('saved_boot')); }
        catch (_) { showToast(t('err_save')); }
        finally { $('btn-reset-all').disabled = false; refresh(); }
    });
    $('btn-copy-diag').addEventListener('click', () => {
        const p = state.parsed;
        if (!p) return copyText('SusFS LKM Diagnostics (unavailable)');
        const paramLines = Object.keys(p.sysParams).sort().map(k => `  ${k}=${p.sysParams[k]}`);
        copyText([
            'SusFS LKM Diagnostics',
            `Status: ${p.loadState} | Manager: ${p.manager.label}${p.manager.hasSusfs4Ksu ? ' + susfs4ksu' : ''}`,
            `Supercall: ${p.ctlVer || '-'} ${p.ctlVar || ''} | .ko: ${p.koVer || '-'} | Module: ${p.modVer || '-'}`,
            `Kernel: ${p.kernel || '-'} (KMI=${p.activeKmi || '-'}, mode=${p.kmiMode}, override=${p.kmiOverride || 'auto'})`,
            `Early: ${p.earlyCfg ? 'on' : 'off'} | Probe map: ${p.probeMap ? 'ready' : 'missing'} | /proc/modules: ${p.inProcModules ? 'VISIBLE' : 'hidden'}`,
            'Layers:', ...p.layers.map(l => `  - ${l.id}: [${l.dot}] ${l.meta}`),
            '', '--- sysfs params ---', ...paramLines,
            '', '--- load.log ---', p.loadLog || '(empty)'
        ].join('\n'));
    });

    document.body.classList.remove('loading');
    refresh();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initUI);
else initUI();
