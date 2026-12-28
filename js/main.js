/* =========================================================
   main.js – langue FR/EN, menu mobile, animations, contact
   ========================================================= */
(function () {
  "use strict";

  var STORAGE_KEY = "yk-portfolio-lang";
  var root = document.documentElement;

  /* ---------- Language ---------- */
  function savedLang() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }
  function currentLang() { return root.getAttribute("lang") === "en" ? "en" : "fr"; }

  function applyAttrs(lang) {
    // Attributs traduisibles : data-placeholder-fr / -en, data-aria-fr / -en
    document.querySelectorAll("[data-placeholder-" + lang + "]").forEach(function (el) {
      el.setAttribute("placeholder", el.getAttribute("data-placeholder-" + lang));
    });
    document.querySelectorAll("[data-aria-" + lang + "]").forEach(function (el) {
      el.setAttribute("aria-label", el.getAttribute("data-aria-" + lang));
    });
    var t = document.querySelector("title");
    if (t && t.getAttribute("data-" + lang)) { document.title = t.getAttribute("data-" + lang); }
  }

  function setLang(lang) {
    root.setAttribute("lang", lang);
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* ignore */ }
    document.querySelectorAll(".lang-switch button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false");
    });
    applyAttrs(lang);
    document.dispatchEvent(new CustomEvent("langchange", { detail: { lang: lang } }));
  }

  var initial = savedLang();
  if (initial !== "fr" && initial !== "en") { initial = "fr"; }
  setLang(initial);

  document.querySelectorAll(".lang-switch button").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
  });

  /* ---------- Mobile nav ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* ---------- Footer year ---------- */
  var y = document.getElementById("year");
  if (y) { y.textContent = new Date().getFullYear(); }

  /* ---------- Reveal on scroll ---------- */
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Contact form (page contact.html) ---------- */
  var form = document.getElementById("contact-form");
  if (form) {
    var MSG = {
      fr: {
        name: "Veuillez saisir votre nom (2 caractères minimum).",
        email: "Veuillez saisir une adresse e-mail valide.",
        subject: "Veuillez saisir un objet.",
        message: "Votre message doit contenir au moins 10 caractères.",
        ok: "Votre messagerie va s'ouvrir avec le message prêt à être envoyé. Merci !"
      },
      en: {
        name: "Please enter your name (at least 2 characters).",
        email: "Please enter a valid email address.",
        subject: "Please enter a subject.",
        message: "Your message must contain at least 10 characters.",
        ok: "Your mail app will open with the message ready to send. Thank you!"
      }
    };
    var RECIPIENT = "yketata949@gmail.com";

    var validators = {
      name: function (v) { return v.trim().length >= 2; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); },
      subject: function (v) { return v.trim().length >= 2; },
      message: function (v) { return v.trim().length >= 10; }
    };

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var lang = currentLang();
      var valid = true;
      Object.keys(validators).forEach(function (k) {
        var field = form.elements[k];
        var err = document.getElementById("err-" + k);
        var ok = validators[k](field.value);
        err.textContent = ok ? "" : MSG[lang][k];
        field.setAttribute("aria-invalid", ok ? "false" : "true");
        if (!ok) { valid = false; }
      });
      var status = document.getElementById("form-status");
      if (!valid) { status.className = "notice warn"; status.hidden = true; return; }

      var body = form.elements.message.value + "\n\n— " + form.elements.name.value +
                 " (" + form.elements.email.value + ")";
      var href = "mailto:" + RECIPIENT +
                 "?subject=" + encodeURIComponent(form.elements.subject.value) +
                 "&body=" + encodeURIComponent(body);
      status.hidden = false;
      status.className = "notice ok";
      status.textContent = MSG[lang].ok;
      window.location.href = href;
    });
  }
})();
