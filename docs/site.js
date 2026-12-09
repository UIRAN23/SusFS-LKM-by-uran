/* SusFS LKM by uran — M3 Expressive motion, theme View Transitions, scrollspy, chain spring & interactions */
(function () {
  "use strict";

  var REPO_OVERRIDE = "UIRAN23/SusFS-LKM-by-uran";
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;

  /* ---- 1. Repo link wiring ---- */
  var repo = REPO_OVERRIDE;
  if (!repo) {
    var m = location.hostname.match(/^([^.]+)\.github\.io$/);
    var seg = location.pathname.split("/")[1];
    if (m && seg) repo = m[1] + "/" + seg;
  }
  if (repo) {
    document.querySelectorAll("[data-gh]").forEach(function (a) {
      a.href = "https://github.com/" + repo + a.getAttribute("data-gh");
    });
  }

  /* ---- 2. Tactile M3E press physics (--ps & 140ms hold) & keyboard-only focus tracking ---- */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Tab") root.classList.add("kbd");
  }, true);
  document.addEventListener("pointerdown", function (e) {
    root.classList.remove("kbd");
    var el = e.target.closest(".st");
    if (!el || reducedMotion) return;
    var w = el.offsetWidth || 80;
    var ps = Math.max(0.94, 1 - 10 / w);
    el.style.setProperty("--ps", ps.toFixed(4));
    el.classList.add("is-pressed");
    el.dataset.pressAt = String(Date.now());
  });

  function clearPress(el) {
    if (!el || !el.classList.contains("is-pressed")) return;
    var elapsed = Date.now() - Number(el.dataset.pressAt || 0);
    var wait = Math.max(0, 140 - elapsed);
    setTimeout(function () { el.classList.remove("is-pressed"); }, wait);
  }
  document.addEventListener("pointerup", function () {
    document.querySelectorAll(".st.is-pressed").forEach(clearPress);
  });
  document.addEventListener("pointercancel", function () {
    document.querySelectorAll(".st.is-pressed").forEach(clearPress);
  });

  /* ---- 3. Language switcher (EN / RU) ---- */
  var TITLES = {
    ru: "SusFS LKM by uran · SUSFS v2.4.0 для Android GKI",
    en: "SusFS LKM by uran · SUSFS v2.4.0 for Android GKI"
  };
  function applyLang(l, save) {
    root.lang = l;
    document.title = TITLES[l] || TITLES.ru;
    document.querySelectorAll(".lang-cur").forEach(function (el) { el.textContent = l.toUpperCase(); });
    if (save) try { localStorage.setItem("susfs_site_lang", l); } catch (e) {}
  }
  applyLang(root.lang === "en" ? "en" : "ru", false);

  function bindLang(btnId, menuId) {
    var btn = document.getElementById(btnId);
    var menu = document.getElementById(menuId);
    if (!btn || !menu) return;
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = menu.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
    menu.querySelectorAll("[data-lang]").forEach(function (item) {
      item.addEventListener("click", function () {
        applyLang(item.dataset.lang, true);
        menu.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      });
    });
  }
  bindLang("rail-lang-btn", "rail-lang-menu");
  bindLang("mob-lang-btn", "mob-lang-menu");
  document.addEventListener("click", function () {
    document.querySelectorAll(".lang-menu.open").forEach(function (m) { m.classList.remove("open"); });
    document.querySelectorAll(".lang-button[aria-expanded='true']").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
  });

  /* ---- 4. System AccentColor M3E Palette & Theme toggle with View Transitions ---- */
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    var h = 0, s = 0, l = (max + min) / 2;
    if (d) {
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      h = max === r ? ((g - b) / d + (g < b ? 6 : 0)) : (max === g ? (b - r) / d + 2 : (r - g) / d + 4);
      h *= 60;
    }
    return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
  }
  function hslHex(h, s, l) {
    s /= 100; l /= 100;
    var k = function (n) { return (n + h / 30) % 12; };
    var a = s * Math.min(l, 1 - l);
    var f = function (n) {
      var x = l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
      return Math.round(255 * x).toString(16).padStart(2, "0");
    };
    return "#" + f(0) + f(8) + f(4);
  }
  function detectSystemAccent() {
    if (!window.CSS || !CSS.supports || !CSS.supports("color", "AccentColor")) return null;
    var probe = document.createElement("span");
    probe.style.cssText = "position:fixed;opacity:0;pointer-events:none;color:AccentColor";
    (document.body || document.documentElement).appendChild(probe);
    var cs = getComputedStyle(probe).color;
    probe.remove();
    var m = cs && cs.match(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)/i);
    if (!m) return null;
    var hsl = rgbToHsl(Number(m[1]), Number(m[2]), Number(m[3]));
    return hsl.s >= 12 ? hsl : null;
  }
  function buildM3Scheme(h, s, dark) {
    var h3 = (h + 42) % 360;
    if (!dark) {
      return {
        "--surface": hslHex(h, Math.min(28, s * 0.25), 98),
        "--surface-lowest": "#ffffff",
        "--surface-low": hslHex(h, Math.min(34, s * 0.3), 96),
        "--surface-mid": hslHex(h, Math.min(34, s * 0.3), 94),
        "--surface-high": hslHex(h, Math.min(32, s * 0.28), 91),
        "--surface-highest": hslHex(h, Math.min(30, s * 0.26), 88),
        "--on-surface": hslHex(h, 16, 12),
        "--on-surface-variant": hslHex(h, 14, 30),
        "--outline": hslHex(h, 12, 48),
        "--outline-variant": hslHex(h, 16, 78),
        "--primary": hslHex(h, Math.min(82, Math.max(45, s)), 40),
        "--on-primary": "#ffffff",
        "--primary-container": hslHex(h, Math.min(85, s * 0.85), 90),
        "--on-primary-container": hslHex(h, Math.min(85, s), 16),
        "--secondary": hslHex(h, Math.min(36, s * 0.45), 38),
        "--secondary-container": hslHex(h, Math.min(48, s * 0.55), 89),
        "--on-secondary-container": hslHex(h, Math.min(45, s * 0.5), 18),
        "--tertiary-container": hslHex(h3, Math.min(55, s * 0.6), 88),
        "--on-tertiary-container": hslHex(h3, Math.min(55, s * 0.55), 18)
      };
    }
    return {
      "--surface": hslHex(h, Math.min(24, s * 0.22), 8),
      "--surface-lowest": hslHex(h, Math.min(24, s * 0.22), 5),
      "--surface-low": hslHex(h, Math.min(24, s * 0.22), 11),
      "--surface-mid": hslHex(h, Math.min(24, s * 0.22), 13),
      "--surface-high": hslHex(h, Math.min(22, s * 0.2), 17),
      "--surface-highest": hslHex(h, Math.min(22, s * 0.2), 22),
      "--on-surface": hslHex(h, 18, 90),
      "--on-surface-variant": hslHex(h, 16, 77),
      "--outline": hslHex(h, 14, 58),
      "--outline-variant": hslHex(h, 16, 30),
      "--primary": hslHex(h, Math.min(85, Math.max(52, s)), 79),
      "--on-primary": hslHex(h, Math.min(85, s), 18),
      "--primary-container": hslHex(h, Math.min(62, s * 0.7), 29),
      "--on-primary-container": hslHex(h, Math.min(85, s * 0.85), 90),
      "--secondary": hslHex(h, Math.min(42, s * 0.45), 76),
      "--secondary-container": hslHex(h, Math.min(40, s * 0.45), 27),
      "--on-secondary-container": hslHex(h, Math.min(50, s * 0.55), 89),
      "--tertiary-container": hslHex(h3, Math.min(42, s * 0.48), 26),
      "--on-tertiary-container": hslHex(h3, Math.min(58, s * 0.6), 88)
    };
  }
  var PAL_KEYS = [
    "--surface", "--surface-lowest", "--surface-low", "--surface-mid", "--surface-high", "--surface-highest",
    "--on-surface", "--on-surface-variant", "--outline", "--outline-variant",
    "--primary", "--on-primary", "--primary-container", "--on-primary-container",
    "--secondary", "--secondary-container", "--on-secondary-container", "--tertiary-container", "--on-tertiary-container"
  ];
  var sysAccent = detectSystemAccent();

  function isDarkActive() {
    var explicit = root.dataset.theme;
    if (explicit === "dark") return true;
    if (explicit === "light") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function applyDynamicPalette(dark) {
    if (!sysAccent) {
      PAL_KEYS.forEach(function (k) { root.style.removeProperty(k); });
      return dark ? "#1a110f" : "#fff8f6";
    }
    var active = buildM3Scheme(sysAccent.h, sysAccent.s, dark);
    var light = buildM3Scheme(sysAccent.h, sysAccent.s, false);
    var dpal = buildM3Scheme(sysAccent.h, sysAccent.s, true);
    PAL_KEYS.forEach(function (k) { root.style.setProperty(k, active[k]); });
    var mapW = {
      bg: "--surface", surf: "--surface-mid", "surf-hi": "--surface-high", ink: "--on-surface",
      muted: "--on-surface-variant", prim: "--primary", "on-prim": "--on-primary",
      "sec-c": "--secondary-container", "on-sec-c": "--on-secondary-container", out: "--outline"
    };
    Object.keys(mapW).forEach(function (wk) {
      root.style.setProperty("--w-light-" + wk, light[mapW[wk]]);
      root.style.setProperty("--w-dark-" + wk, dpal[mapW[wk]]);
    });
    return active["--surface"];
  }
  function syncThemeButtons() {
    var dark = isDarkActive();
    document.querySelectorAll(".theme-button").forEach(function (b) { b.classList.toggle("is-dark", dark); });
    var surfColor = applyDynamicPalette(dark);
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.content = surfColor;
    var pw = document.getElementById("webui-preview");
    if (pw && !pw.dataset.manual) pw.setAttribute("data-pw-theme", dark ? "dark" : "light");
  }
  syncThemeButtons();
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () {
      sysAccent = detectSystemAccent();
      syncThemeButtons();
    });
  }

  function toggleTheme(btn) {
    var next = isDarkActive() ? "light" : "dark";
    var commit = function () {
      root.dataset.theme = next;
      root.style.colorScheme = next;
      try { localStorage.setItem("susfs_site_theme", next); } catch (e) {}
      syncThemeButtons();
    };
    if (reducedMotion || typeof document.startViewTransition !== "function") {
      commit();
      return;
    }
    var r = btn.getBoundingClientRect();
    var cx = r.left + r.width / 2;
    var cy = r.top + r.height / 2;
    var rad = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
    var vt = document.startViewTransition(commit);
    vt.ready.then(function () {
      document.documentElement.animate(
        { clipPath: ["circle(0px at " + cx + "px " + cy + "px)", "circle(" + rad + "px at " + cx + "px " + cy + "px)"] },
        { duration: 720, easing: "cubic-bezier(.25, .1, .1, 1)", pseudoElement: "::view-transition-new(root)" }
      );
    }, function () {});
  }
  document.querySelectorAll(".theme-button").forEach(function (b) {
    b.addEventListener("click", function () { toggleTheme(b); });
  });

  /* ---- 5. Mobile Drawer ---- */
  var drawer = document.getElementById("drawer");
  var mobMenuBtn = document.getElementById("mob-menu-btn");
  var drawerClose = document.getElementById("drawer-close");
  if (mobMenuBtn && drawer) mobMenuBtn.addEventListener("click", function () { drawer.showModal(); });
  if (drawerClose && drawer) drawerClose.addEventListener("click", function () { drawer.close(); });
  if (drawer) {
    drawer.addEventListener("click", function (e) { if (e.target === drawer) drawer.close(); });
    drawer.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { drawer.close(); }); });
  }

  /* ---- 6. Scrollspy, Mobile Topbar & To-Top FAB ---- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".rail-nav .nav-item"));
  var sections = navLinks.map(function (a) { return document.getElementById(a.dataset.nav); }).filter(Boolean);
  var topbar = document.getElementById("topbar");
  var toTop = document.getElementById("to-top");

  function onScroll() {
    var y = window.scrollY || 0;
    if (topbar) {
      var p = Math.min(1, y / 44);
      var t = Math.min(1, Math.max(0, (y - 24) / 28));
      topbar.style.setProperty("--bg", p.toFixed(2));
      topbar.style.setProperty("--sh", p.toFixed(2));
      topbar.style.setProperty("--tt", t.toFixed(2));
    }
    if (toTop) toTop.classList.toggle("show", y > window.innerHeight * 0.9);
    var cur = sections[0] ? sections[0].id : "top";
    var mid = y + window.innerHeight * 0.34;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].offsetTop <= mid) cur = sections[i].id;
    }
    navLinks.forEach(function (a) {
      if (a.dataset.nav === cur) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" }); });

  /* ---- 7. Touch-device scroll live-art reveal ---- */
  if (!reducedMotion && window.matchMedia && window.matchMedia("(hover: none)").matches && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (ent) { ent.target.classList.toggle("live", ent.isIntersecting); });
    }, { rootMargin: "-25% 0px -25% 0px" });
    document.querySelectorAll(".bento-card").forEach(function (c) { io.observe(c); });
  }

  /* ---- 8. WAAPI nav icon micro-animations & Interactive WebUI preview + Direct GitHub Releases ---- */
  document.querySelectorAll(".nav-item").forEach(function (item) {
    item.addEventListener("mouseenter", function () {
      if (reducedMotion) return;
      var ico = item.querySelector(".ico");
      if (ico && ico.animate) {
        ico.animate(
          [{ transform: "scale(1)" }, { transform: "scale(1.18) translateY(-2px)" }, { transform: "scale(0.95)" }, { transform: "scale(1)" }],
          { duration: 420, easing: "cubic-bezier(.42, 1.67, .21, .9)" }
        );
      }
    });
  });

  /* Live interactive Hero WebUI mockup controls */
  var pwBox = document.getElementById("webui-preview");
  var pwThemeBtn = document.getElementById("pw-theme-btn");
  var pwRefreshBtn = document.getElementById("pw-refresh-btn");
  var pwEarlySwitch = document.getElementById("pw-early-switch");
  var pwStateTxt = document.getElementById("pw-state-txt");
  if (pwThemeBtn && pwBox) {
    pwThemeBtn.addEventListener("click", function () {
      pwBox.dataset.manual = "1";
      var cur = pwBox.getAttribute("data-pw-theme") || (isDarkActive() ? "dark" : "light");
      pwBox.setAttribute("data-pw-theme", cur === "dark" ? "light" : "dark");
    });
  }
  if (pwRefreshBtn) {
    pwRefreshBtn.addEventListener("click", function () {
      var svg = pwRefreshBtn.querySelector("svg");
      if (!reducedMotion && svg && svg.animate) {
        svg.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(380deg)" }, { transform: "rotate(360deg)" }], { duration: 480, easing: "cubic-bezier(.38, 1.21, .22, 1)" });
      }
    });
  }
  if (pwEarlySwitch && pwStateTxt) {
    pwEarlySwitch.addEventListener("click", function () {
      var on = pwEarlySwitch.getAttribute("aria-pressed") === "true";
      pwEarlySwitch.setAttribute("aria-pressed", String(!on));
      pwStateTxt.innerHTML = !on
        ? '<span lang="ru">Ранняя загрузка</span><span lang="en">Early Loaded</span>'
        : '<span lang="ru">Активен (service)</span><span lang="en">Active (service)</span>';
    });
  }

  /* Dynamic Release Resolution: release.json (no API rate limit) + changelog.md + live GitHub Release description (rel.body) */
  function fmtMB(bytes) {
    return bytes ? (bytes / (1024 * 1024)).toFixed(1) + " MB" : "";
  }
  function parseSemCode(tag) {
    var m = String(tag || "").match(/(\d+)\.(\d+)\.(\d+)(?:-r(\d+))?/);
    if (!m) return 0;
    return Number(m[1]) * 1000000 + Number(m[2]) * 10000 + Number(m[3]) * 100 + Number(m[4] || 0);
  }
  function escapeHtml(s) {
    return String(s || "").replace(/[&<>"]/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c];
    });
  }
  function formatInlineCode(s) {
    return escapeHtml(s).replace(/`([^`]+)`/g, "<code>$1</code>");
  }
  function parseBodySections(body) {
    var en = [], ru = [], other = [], cur = "other";
    String(body || "").split(/\r?\n/).forEach(function (ln) {
      var s = ln.trim();
      if (!s) return;
      var mh = s.match(/^#{2,4}\s+(.+)$/);
      if (mh) {
        var lbl = mh[1].trim().toLowerCase();
        if (lbl === "english" || lbl === "en") cur = "en";
        else if (lbl === "русский" || lbl === "russian" || lbl === "ru") cur = "ru";
        else cur = "other";
        return;
      }
      if (/^(?:[-*•]+\s*)?(?:\*\*)?Full Changelog\b/i.test(s)) return;
      var item = s.replace(/^(?:[-•]+|\d+[.)]|\*+(?=\s))\s*/, "").trim();
      if (!item) return;
      if (cur === "en") en.push(item);
      else if (cur === "ru") ru.push(item);
      else other.push(item);
    });
    if (!en.length && other.length) en = other;
    return { en: en, ru: ru };
  }
  function parseChangelogMd(md) {
    var cleaned = String(md || "").replace(/^#\s+Changelog\s*/i, "").trim();
    if (!cleaned) return [];
    return cleaned.split(/(?=^##\s+)/m).map(function (sec) {
      sec = sec.trim();
      if (!sec) return null;
      var lines = sec.split(/\r?\n/);
      var m = lines[0].match(/^##\s+(\S+)/);
      if (!m) return null;
      var notes = parseBodySections(lines.slice(1).join("\n"));
      return { tag: m[1].trim(), en: notes.en, ru: notes.ru };
    }).filter(Boolean).slice(0, 12);
  }
  function renderBullets(items) {
    if (!items || !items.length) return "";
    return '<ul class="cl-bullets">' + items.map(function (x) { return "<li>" + formatInlineCode(x) + "</li>"; }).join("") + "</ul>";
  }
  function renderChangelog(history, latestTag, latestDate) {
    var box = document.getElementById("changelog-list");
    if (!box || !Array.isArray(history) || !history.length) return;
    var first = history[0];
    var en0 = first.en && first.en.length ? first.en : first.ru;
    var ru0 = first.ru && first.ru.length ? first.ru : first.en;
    var html = [];
    html.push(
      '<article class="card cl-latest">' +
        '<div class="cl-head">' +
          '<div class="cl-title-row">' +
            '<span class="cl-tag">' + escapeHtml(first.tag || latestTag) + '</span>' +
            '<span class="cl-badge">Latest</span>' +
          '</div>' +
          (latestDate ? '<span class="cl-date">' + escapeHtml(latestDate) + '</span>' : '') +
        '</div>' +
        '<div lang="ru">' + (renderBullets(ru0) || '<p class="muted-note">Релиз ' + escapeHtml(first.tag || latestTag) + '</p>') + '</div>' +
        '<div lang="en">' + (renderBullets(en0) || '<p class="muted-note">Release ' + escapeHtml(first.tag || latestTag) + '</p>') + '</div>' +
      '</article>'
    );
    if (history.length > 1) {
      html.push('<div class="accordion cl-history">');
      history.slice(1, 8).forEach(function (item) {
        var enI = item.en && item.en.length ? item.en : item.ru;
        var ruI = item.ru && item.ru.length ? item.ru : item.en;
        html.push(
          '<details>' +
            '<summary>' +
              '<span class="cl-tag">' + escapeHtml(item.tag) + '</span>' +
              '<span class="disclosure" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
            '</summary>' +
            '<div class="faq-body">' +
              '<div lang="ru">' + (renderBullets(ruI) || '<p>Release ' + escapeHtml(item.tag) + '</p>') + '</div>' +
              '<div lang="en">' + (renderBullets(enI) || '<p>Release ' + escapeHtml(item.tag) + '</p>') + '</div>' +
            '</div>' +
          '</details>'
        );
      });
      html.push('</div>');
    }
    box.innerHTML = html.join("");
  }

  var stateRel = { sem: 0, code: 0, tag: "", history: [], date: "" };
  function applyDynamicData(d) {
    if (!d || !d.tag) return;
    var sem = parseSemCode(d.tag);
    var code = Number(d.versionCode || 0);
    if (stateRel.sem) {
      if (sem < stateRel.sem) return;
      if (sem === stateRel.sem && code && stateRel.code && code < stateRel.code) return;
    }
    stateRel.sem = sem || stateRel.sem;
    if (code > stateRel.code) stateRel.code = code;
    stateRel.tag = d.tag;
    if (d.date) stateRel.date = d.date;
    if (Array.isArray(d.history) && d.history.length) stateRel.history = d.history;

    var tagEl = document.getElementById("rel-tag");
    if (tagEl) tagEl.textContent = d.tag;
    var pwMod = document.getElementById("pw-mod-ver");
    if (pwMod) pwMod.textContent = "v2.4.0 · " + d.tag;

    var zipBtn = document.getElementById("dl-zip-btn");
    var zipMeta = document.getElementById("dl-zip-meta");
    if (zipBtn) {
      zipBtn.href = d.zipUrl || ("https://github.com/" + repo + "/releases/download/" + d.tag + "/SusFS-LKM-by-uran-" + d.tag + ".zip");
      zipBtn.setAttribute("download", "");
    }
    if (zipMeta && d.zipSize) zipMeta.textContent = fmtMB(d.zipSize);

    var assetMap = {};
    if (Array.isArray(d.assets)) {
      d.assets.forEach(function (a) {
        if (a && a.kmi) assetMap[a.kmi] = a;
      });
    }
    document.querySelectorAll("#ko-list [data-kmi]").forEach(function (link) {
      var kmi = link.getAttribute("data-kmi");
      var hit = assetMap[kmi];
      link.href = (hit && hit.url) || ("https://github.com/" + repo + "/releases/download/" + d.tag + "/SusFS-LKM-by-uran-" + d.tag + "-" + kmi + ".ko");
      link.setAttribute("download", "");
      var sz = link.querySelector(".ko-sz");
      if (sz && hit && hit.size) sz.textContent = fmtMB(hit.size);
    });

    renderChangelog(stateRel.history, d.tag, stateRel.date);
  }

  if (repo && typeof fetch === "function") {
    var cacheKey = "susfs_rel_api_v2";
    var cached = null;
    try {
      var raw = JSON.parse(localStorage.getItem(cacheKey) || "null");
      if (raw && raw.ts && (Date.now() - raw.ts) < 600000) cached = raw.data;
    } catch (e) {}
    if (cached) applyDynamicData(cached);

    var stamp = Math.floor(Date.now() / 60000);
    fetch("./release.json?t=" + stamp)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(applyDynamicData)
      .catch(function () {});

    fetch("https://raw.githubusercontent.com/" + repo + "/main/docs/release.json?t=" + stamp)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(applyDynamicData)
      .catch(function () {});

    fetch("https://raw.githubusercontent.com/" + repo + "/main/update.json?t=" + stamp)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (upd) {
        if (upd && upd.version) applyDynamicData({ tag: upd.version, versionCode: upd.versionCode, zipUrl: upd.zipUrl });
      })
      .catch(function () {});

    // Optional live GitHub API check: picks up manual release edits / rel.body descriptions when not rate-limited
    if (!cached) {
      fetch("https://api.github.com/repos/" + repo + "/releases/latest", { headers: { Accept: "application/vnd.github+json" } })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (rel) {
          if (!rel || !rel.tag_name) return;
          var parsedBody = parseBodySections(rel.body || "");
          var assets = [];
          var zip = (rel.assets || []).find(function (a) { return /\.zip$/i.test(a.name || ""); });
          (rel.assets || []).forEach(function (a) {
            var m = (a.name || "").match(/(android\d+-\d+\.\d+)\.ko$/);
            if (m) assets.push({ kmi: m[1], name: a.name, size: a.size, url: a.browser_download_url });
          });
          var hist = stateRel.history.slice();
          if (parsedBody.en.length || parsedBody.ru.length) {
            var topEntry = { tag: rel.tag_name, en: parsedBody.en, ru: parsedBody.ru };
            hist = [topEntry].concat(hist.filter(function (x) { return x.tag !== rel.tag_name; }));
          }
          var payload = {
            tag: rel.tag_name,
            versionCode: stateRel.tag === rel.tag_name ? stateRel.code : 0,
            date: (rel.published_at || "").slice(0, 10),
            zipUrl: zip ? zip.browser_download_url : "",
            zipSize: zip ? zip.size : 0,
            assets: assets,
            history: hist
          };
          applyDynamicData(payload);
          try { localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data: payload })); } catch (e) {}
        })
        .catch(function () {});
    }
  }

  /* ---- 9. Install Tabs + Copy ---- */

  var tabs = Array.prototype.slice.call(document.querySelectorAll(".seg-tab"));
  tabs.forEach(function (t) {
    t.addEventListener("click", function () {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute("aria-selected", String(on));
        var panel = document.getElementById(x.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
    });
  });

  document.querySelectorAll(".copy-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var pre = btn.parentElement.querySelector("pre");
      var text = pre ? pre.innerText.replace(/\n$/, "") : "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          btn.classList.add("done");
          setTimeout(function () { btn.classList.remove("done"); }, 1400);
        }, function () {});
      }
    });
  });
})();
