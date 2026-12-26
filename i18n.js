(function () {
  var SUPPORTED = ["en", "es", "ca", "fr", "de", "it"];
  var NAV_LABELS = {
    en: { privacy: "Privacy Policy", deletion: "Account Deletion" },
    es: { privacy: "Política de Privacidad", deletion: "Eliminación de cuenta" },
    ca: { privacy: "Política de Privacitat", deletion: "Eliminació del compte" },
    fr: { privacy: "Confidentialité", deletion: "Suppression du compte" },
    de: { privacy: "Datenschutz", deletion: "Konto löschen" },
    it: { privacy: "Privacy", deletion: "Eliminazione account" }
  };

  function normalizeLang(raw) {
    if (!raw || typeof raw !== "string") return null;
    var code = raw.toLowerCase().split(/[-_]/)[0];
    return SUPPORTED.indexOf(code) !== -1 ? code : null;
  }

  function detectInitialLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      var queryLang = normalizeLang(params.get("lang"));
      if (queryLang) return queryLang;
    } catch (_) {}

    var candidates = [];
    if (Array.isArray(navigator.languages)) {
      candidates = candidates.concat(navigator.languages);
    }
    if (navigator.language) {
      candidates.push(navigator.language);
    }
    for (var i = 0; i < candidates.length; i++) {
      var match = normalizeLang(candidates[i]);
      if (match) return match;
    }
    return "en";
  }

  var activeLang = detectInitialLang();
  document.documentElement.setAttribute("data-pref-lang", activeLang);
  document.documentElement.lang = activeLang;

  function applyLang(lang, updateQuery) {
    var safeLang = SUPPORTED.indexOf(lang) !== -1 ? lang : "en";
    activeLang = safeLang;
    document.documentElement.setAttribute("data-pref-lang", safeLang);
    document.documentElement.lang = safeLang;

    var activeSection = document.querySelector('section[data-lang="' + safeLang + '"]');
    if (activeSection && activeSection.dataset.title) {
      document.title = activeSection.dataset.title;
    }

    var labels = NAV_LABELS[safeLang] || NAV_LABELS.en;
    var privacyLink = document.querySelector('nav a[data-nav="privacy"]');
    var deleteLink = document.querySelector('nav a[data-nav="delete"]');
    if (privacyLink) {
      privacyLink.textContent = labels.privacy;
      privacyLink.setAttribute("href", "./privacy.html?lang=" + safeLang);
    }
    if (deleteLink) {
      deleteLink.textContent = labels.deletion;
      deleteLink.setAttribute("href", "./delete-account.html?lang=" + safeLang);
    }

    var inlineLinks = document.querySelectorAll("a[data-keep-lang]");
    for (var j = 0; j < inlineLinks.length; j++) {
      var base = inlineLinks[j].getAttribute("data-base-href") || inlineLinks[j].getAttribute("href").split("?")[0];
      inlineLinks[j].setAttribute("data-base-href", base);
      inlineLinks[j].setAttribute("href", base + "?lang=" + safeLang);
    }

    var buttons = document.querySelectorAll(".lang-btn[data-set-lang]");
    for (var k = 0; k < buttons.length; k++) {
      var isCurrent = buttons[k].getAttribute("data-set-lang") === safeLang;
      buttons[k].classList.toggle("active", isCurrent);
      buttons[k].setAttribute("aria-pressed", isCurrent ? "true" : "false");
    }

    if (updateQuery) {
      try {
        var url = new URL(window.location.href);
        url.searchParams.set("lang", safeLang);
        window.history.replaceState(null, "", url.toString());
      } catch (_) {}
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyLang(activeLang, false);
    var buttons = document.querySelectorAll(".lang-btn[data-set-lang]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function () {
        applyLang(this.getAttribute("data-set-lang"), true);
      });
    }
  });
})();
