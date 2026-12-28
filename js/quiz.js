/* =========================================================
   quiz.js – Quiz HTML / CSS / JavaScript (12 questions)
   Génère le formulaire, calcule la note et affiche la correction.
   ========================================================= */
(function () {
  "use strict";

  /* Chaque question : texte FR/EN, 4 options, index de la bonne réponse, explication */
  var QUESTIONS = [
    {
      q: { fr: "Que signifie le sigle HTML ?", en: "What does the acronym HTML stand for?" },
      o: ["HyperText Markup Language", "HighText Machine Language", "Hyperlinks and Text Markup Language", "Home Tool Markup Language"],
      a: 0,
      e: { fr: "HTML = HyperText Markup Language, le langage de balisage des pages web.", en: "HTML = HyperText Markup Language, the markup language of web pages." }
    },
    {
      q: { fr: "Quelle balise sémantique désigne le contenu principal d'une page ?", en: "Which semantic tag marks the main content of a page?" },
      o: ["<div id=\"main\">", "<content>", "<main>", "<center>"],
      a: 2,
      e: { fr: "<main> identifie le contenu principal unique du document.", en: "<main> identifies the unique main content of the document." }
    },
    {
      q: { fr: "Quelle propriété CSS modifie la couleur du texte ?", en: "Which CSS property changes the text colour?" },
      o: ["font-color", "text-color", "foreground", "color"],
      a: 3,
      e: { fr: "On utilise la propriété color, par exemple color: red;", en: "Use the color property, e.g. color: red;" }
    },
    {
      q: { fr: "Quel attribut HTML rend un champ de formulaire obligatoire ?", en: "Which HTML attribute makes a form field mandatory?" },
      o: ["mandatory", "required", "validate", "needed"],
      a: 1,
      e: { fr: "L'attribut booléen required empêche l'envoi si le champ est vide.", en: "The boolean required attribute blocks submission if the field is empty." }
    },
    {
      q: { fr: "Quel sélecteur CSS cible l'élément dont l'id est « menu » ?", en: "Which CSS selector targets the element whose id is “menu”?" },
      o: [".menu", "menu", "*menu", "#menu"],
      a: 3,
      e: { fr: "#menu cible un id ; .menu cible une classe.", en: "#menu targets an id; .menu targets a class." }
    },
    {
      q: { fr: "Quel mot-clé JavaScript déclare une constante ?", en: "Which JavaScript keyword declares a constant?" },
      o: ["let", "var", "static", "const"],
      a: 3,
      e: { fr: "const déclare une variable qui ne peut pas être réaffectée.", en: "const declares a variable that cannot be reassigned." }
    },
    {
      q: { fr: "Que renvoie typeof 42 en JavaScript ?", en: "What does typeof 42 return in JavaScript?" },
      o: ["\"int\"", "\"number\"", "\"integer\"", "\"numeric\""],
      a: 1,
      e: { fr: "JavaScript n'a qu'un seul type numérique : \"number\".", en: "JavaScript has a single numeric type: \"number\"." }
    },
    {
      q: { fr: "Quelle méthode sélectionne un élément à partir de son id ?", en: "Which method selects an element by its id?" },
      o: ["document.getElementById()", "document.query()", "document.findId()", "document.getElement()"],
      a: 0,
      e: { fr: "document.getElementById('monId') retourne l'élément correspondant.", en: "document.getElementById('myId') returns the matching element." }
    },
    {
      q: { fr: "Quelle déclaration CSS active la mise en page Flexbox ?", en: "Which CSS declaration enables the Flexbox layout?" },
      o: ["display: flexible;", "display: block-flex;", "display: flex;", "flex: display;"],
      a: 2,
      e: { fr: "display: flex; transforme le conteneur en conteneur flex.", en: "display: flex; turns the container into a flex container." }
    },
    {
      q: { fr: "Quel événement JavaScript se déclenche lors d'un clic de souris ?", en: "Which JavaScript event fires on a mouse click?" },
      o: ["press", "tap", "mouseon", "click"],
      a: 3,
      e: { fr: "element.addEventListener('click', ...) réagit au clic.", en: "element.addEventListener('click', ...) reacts to the click." }
    },
    {
      q: { fr: "Quelle balise définit une liste ordonnée (numérotée) ?", en: "Which tag defines an ordered (numbered) list?" },
      o: ["<ul>", "<ol>", "<dl>", "<li>"],
      a: 1,
      e: { fr: "<ol> = ordered list ; <ul> = liste à puces ; <li> = un élément de liste.", en: "<ol> = ordered list; <ul> = bulleted list; <li> = a list item." }
    },
    {
      q: { fr: "Quelle unité CSS est relative à la taille de police de l'élément racine ?", en: "Which CSS unit is relative to the root element's font size?" },
      o: ["px", "pt", "cm", "rem"],
      a: 3,
      e: { fr: "rem = root em, relatif à la taille de police de <html>.", en: "rem = root em, relative to the font size of <html>." }
    }
  ];

  var form = document.getElementById("quiz-form");
  if (!form) { return; }

  var box = document.getElementById("questions");
  var resultBox = document.getElementById("quiz-result");
  var progressFill = document.getElementById("progress-fill");
  var progressLabel = document.getElementById("progress-label");
  var submitted = false;

  var UI = {
    fr: {
      question: "Question", of: "sur", answered: "réponses données",
      right: "Bonne réponse", wrong: "Mauvaise réponse", skipped: "Sans réponse",
      correct: "Réponse correcte : ", yours: "Votre réponse : ", none: "aucune",
      score: "Votre note", on20: "soit", list: "Liste des réponses correctes",
      mention: ["À revoir : relisez le cours et retentez !", "Pas mal, encore un petit effort.", "Très bien joué !", "Excellent, quel score !"]
    },
    en: {
      question: "Question", of: "of", answered: "answers given",
      right: "Correct", wrong: "Wrong answer", skipped: "No answer",
      correct: "Correct answer: ", yours: "Your answer: ", none: "none",
      score: "Your score", on20: "i.e.", list: "List of correct answers",
      mention: ["Needs work: review the course and try again!", "Not bad, a little more effort.", "Well done!", "Excellent, great score!"]
    }
  };

  function lang() { return document.documentElement.getAttribute("lang") === "en" ? "en" : "fr"; }

  /* Échappe le HTML pour afficher littéralement <main>, <ul>, etc. */
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function fmtOption(s) {
    // Met en forme le code (balises, propriétés) avec <code>
    return /[<>:{}()#."]|^[a-z-]+$/i.test(s) && !/\s{2,}/.test(s) && s.length < 40 ? "<code>" + esc(s) + "</code>" : esc(s);
  }

  /* Conserve les réponses déjà choisies lors d'un changement de langue */
  function readAnswers() {
    return QUESTIONS.map(function (_, i) {
      var c = form.querySelector('input[name="q' + i + '"]:checked');
      return c ? Number(c.value) : null;
    });
  }

  function render(answers) {
    var L = UI[lang()];
    var html = "";
    QUESTIONS.forEach(function (item, i) {
      html += '<fieldset class="question" id="question-' + i + '">' +
        '<legend><span class="qnum">' + String(i + 1).padStart(2, "0") + '</span>' + esc(item.q[lang()]) + "</legend>" +
        '<div class="options">';
      item.o.forEach(function (opt, j) {
        var checked = answers && answers[i] === j ? " checked" : "";
        var disabled = submitted ? " disabled" : "";
        html += '<label class="option"><input type="radio" name="q' + i + '" value="' + j + '"' + checked + disabled + "> <span>" + fmtOption(opt) + "</span></label>";
      });
      html += '</div><div class="feedback" aria-live="polite"></div></fieldset>';
    });
    box.innerHTML = html;
    updateProgress();
    if (submitted) { grade(true); }
  }

  function updateProgress() {
    var L = UI[lang()];
    var n = readAnswers().filter(function (v) { return v !== null; }).length;
    progressFill.style.width = (n / QUESTIONS.length * 100) + "%";
    progressLabel.textContent = n + " / " + QUESTIONS.length + " " + L.answered;
  }

  function grade(silent) {
    var L = UI[lang()];
    var answers = readAnswers();
    var score = 0;
    var listHtml = "";

    QUESTIONS.forEach(function (item, i) {
      var fs = document.getElementById("question-" + i);
      var fb = fs.querySelector(".feedback");
      var opts = fs.querySelectorAll(".option");
      var given = answers[i];
      fs.classList.remove("correct", "wrong", "skipped");
      opts.forEach(function (o) { o.classList.remove("is-right", "is-wrong"); });
      opts[item.a].classList.add("is-right");

      var verdict;
      if (given === null) {
        fs.classList.add("skipped");
        verdict = '<strong class="skip">' + L.skipped + ".</strong> ";
      } else if (given === item.a) {
        score++; fs.classList.add("correct");
        verdict = '<strong class="ok">✔ ' + L.right + ".</strong> ";
      } else {
        fs.classList.add("wrong"); opts[given].classList.add("is-wrong");
        verdict = '<strong class="ko">✘ ' + L.wrong + ".</strong> ";
      }
      fb.innerHTML = verdict + L.correct + "<strong>" + fmtOption(item.o[item.a]) + "</strong>. " + esc(item.e[lang()]);
      fs.querySelectorAll("input").forEach(function (inp) { inp.disabled = true; });

      listHtml += "<li>" + esc(item.q[lang()]) + " → <strong>" + fmtOption(item.o[item.a]) + "</strong></li>";
    });

    var total = QUESTIONS.length;
    var on20 = (score / total * 20).toFixed(1).replace(/\.0$/, "");
    var tier = score / total < 0.4 ? 0 : score / total < 0.7 ? 1 : score / total < 0.9 ? 2 : 3;

    resultBox.hidden = false;
    resultBox.innerHTML =
      '<p class="eyebrow" style="margin:0">' + L.score + "</p>" +
      '<div class="score gradient-text">' + score + " / " + total + "</div>" +
      '<p class="sub">' + L.on20 + " <strong>" + on20 + " / 20</strong> — " + L.mention[tier] + "</p>" +
      '<div class="answers-list"><h3>' + L.list + "</h3><ol>" + listHtml + "</ol></div>";

    if (!silent) { resultBox.scrollIntoView({ behavior: "smooth", block: "start" }); }
    document.getElementById("btn-submit").hidden = true;
    document.getElementById("btn-reset").hidden = false;
  }

  form.addEventListener("change", function () { if (!submitted) { updateProgress(); } });

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (submitted) { return; }
    submitted = true;
    grade(false);
  });

  form.addEventListener("reset", function () {
    submitted = false;
    resultBox.hidden = true;
    resultBox.innerHTML = "";
    document.getElementById("btn-submit").hidden = false;
    document.getElementById("btn-reset").hidden = true;
    setTimeout(function () { render(null); window.scrollTo({ top: 0, behavior: "smooth" }); }, 0);
  });

  document.addEventListener("langchange", function () {
    var answers = readAnswers();
    render(answers);
  });

  render(null);
})();
