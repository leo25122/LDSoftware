// GearStudio site — language switch (EN / IT) and the mobile menu. No tracking, no cookies:
// the chosen language is kept in localStorage on the visitor's own browser only.
(function () {
  var root = document.documentElement;

  function apply(lang) {
    var it = lang === "it";
    root.classList.toggle("it", it);
    root.setAttribute("lang", it ? "it" : "en");
    document.querySelectorAll("[data-lang-btn]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang-btn") === (it ? "it" : "en")));
    });
    var t = document.querySelector('meta[name="title-' + (it ? "it" : "en") + '"]');
    if (t) document.title = t.getAttribute("content");
  }

  var saved = null;
  try { saved = localStorage.getItem("forge-lang"); } catch (e) { /* storage blocked */ }
  var initial = saved || ((navigator.language || "").toLowerCase().indexOf("it") === 0 ? "it" : "en");
  apply(initial);

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-lang-btn]");
    if (b) {
      var lang = b.getAttribute("data-lang-btn");
      apply(lang);
      try { localStorage.setItem("forge-lang", lang); } catch (err) { /* ignore */ }
      return;
    }
    var m = e.target.closest(".menu-btn");
    if (m) {
      var top = document.querySelector(".top");
      var open = top.classList.toggle("open");
      m.setAttribute("aria-expanded", String(open));
      return;
    }
    if (e.target.closest(".nav a")) document.querySelector(".top").classList.remove("open");
  });

  var y = document.querySelectorAll("[data-year]");
  y.forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  // Direct download. Every [data-download] link already points at the current setup, so it works
  // without JavaScript. On click we first ask GitHub for the newest release, so the button still
  // gives the latest setup after a new version even before this page is updated. Nothing is
  // requested from GitHub until the visitor clicks; if GitHub does not answer within 3 s, or the
  // answer has no setup, the link's own address is used.
  var LATEST = "https://api.github.com/repos/leo25122/GearStudio/releases/latest";
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-download]");
    if (!a || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (!window.fetch) return;
    e.preventDefault();
    var fallback = a.href, done = false;
    function go(url) { if (!done) { done = true; window.location.href = url; } }
    setTimeout(function () { go(fallback); }, 3000);
    fetch(LATEST, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rel) {
        var setup = rel && (rel.assets || []).filter(function (x) {
          return /^GearStudio_Setup_.*\.exe$/i.test(x.name);
        })[0];
        go(setup ? setup.browser_download_url : fallback);
      })
      .catch(function () { go(fallback); });
  });
})();
