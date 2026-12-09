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

  /* ---- 2. Tactile M3E press physics (--ps & 140ms hold) ---- */
  document.addEventListener("pointerdown", function (e) {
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

  /* ---- 4. Theme toggle with circular View Transitions reveal ---- */
  function isDarkActive() {
    var explicit = root.dataset.theme;
    if (explicit === "dark") return true;
    if (explicit === "light") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function syncThemeButtons() {
    var dark = isDarkActive();
    document.querySelectorAll(".theme-button").forEach(function (b) { b.classList.toggle("is-dark", dark); });
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.content = dark ? "#1a110f" : "#fff8f6";
  }
  syncThemeButtons();
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", syncThemeButtons);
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

  /* ---- 8. WAAPI Icon micro-animations & Damped spring bead on .art-chain ---- */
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

  var chainCard = document.querySelector(".art-chain");
  var route = document.getElementById("chain-route");
  var bead = document.querySelector(".chain-bead");
  if (chainCard && route && bead && route.getTotalLength && !reducedMotion) {
    var total = route.getTotalLength();
    var pos = 0, vel = 0, target = 0, raf = 0;
    function stepChain() {
      var acc = 70 * (target - pos) - 14.5 * vel;
      vel += acc * 0.016;
      pos += vel * 0.016;
      var pt = route.getPointAtLength(Math.max(0, Math.min(1, pos)) * total);
      bead.setAttribute("cx", pt.x.toFixed(1));
      bead.setAttribute("cy", pt.y.toFixed(1));
      if (Math.abs(target - pos) > 0.002 || Math.abs(vel) > 0.002) {
        raf = requestAnimationFrame(stepChain);
      } else {
        raf = 0;
      }
    }
    var driveBead = function (t) { target = t; if (!raf) raf = requestAnimationFrame(stepChain); };
    chainCard.addEventListener("mouseenter", function () { driveBead(1); });
    chainCard.addEventListener("mouseleave", function () { driveBead(0); });
  }

  /* ---- 9. Interactive Hero Probe Demo + Install Tabs + Copy ---- */
  var demo = document.getElementById("demo");
  if (demo) {
    demo.querySelectorAll("[data-v]").forEach(function (b) {
      b.addEventListener("click", function () {
        demo.dataset.view = b.dataset.v;
        demo.querySelectorAll("[data-v]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      });
    });
  }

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
