(function () {
  "use strict";

  var TYPE_LABELS = {
    "submit-film": "Submit a movie",
    "ask-question": "Submit an audience question",
    "audience-insights": "Request audience insights",
    "pre-release": "Request pre-release analytics",
    "post-release": "Request post-release analytics",
    "promotion": "Request film promotion",
    "general": "General filmmaker enquiry",
  };

  var form = document.getElementById("enquiryForm");
  if (!form) return;

  var typeSelect = document.getElementById("enquiryType");
  var conditionalBlocks = form.querySelectorAll(".conditional-fields");
  var statusEl = document.getElementById("formStatus");
  var submitBtn = document.getElementById("submitBtn");

  function applyType(type) {
    if (!TYPE_LABELS[type]) return;
    typeSelect.value = type;
    conditionalBlocks.forEach(function (block) {
      block.classList.toggle("active", block.getAttribute("data-for") === type);
    });
  }

  var params = new URLSearchParams(window.location.search);
  applyType(params.get("type") || "general");

  typeSelect.addEventListener("change", function () {
    applyType(typeSelect.value);
  });

  function setError(fieldId, show) {
    var wrapper = document.getElementById("field-" + fieldId) || document.getElementById(fieldId).closest(".form-field");
    if (!wrapper) return;
    wrapper.classList.toggle("has-error", show);
  }

  function showStatus(kind, message) {
    statusEl.className = "form-status show " + kind;
    statusEl.textContent = message;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    statusEl.className = "form-status";
    statusEl.textContent = "";

    var honeypot = document.getElementById("website").value.trim();

    var name = document.getElementById("name").value.trim();
    var email = document.getElementById("email").value.trim();
    var message = document.getElementById("message").value.trim();
    var type = typeSelect.value;

    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    var hasError = false;
    ["name", "email", "message"].forEach(function (id) {
      setError(id, false);
    });

    if (!name) {
      setError("name", true);
      hasError = true;
    }
    if (!email || !emailOk) {
      setError("email", true);
      hasError = true;
    }
    if (!message) {
      setError("message", true);
      hasError = true;
    }

    var filmTitle = document.getElementById("filmTitle").value.trim();
    var filmLanguage = document.getElementById("filmLanguage").value.trim();
    if (type === "submit-film" && (!filmTitle || !filmLanguage)) {
      hasError = true;
    }

    var proposedQuestion = document.getElementById("proposedQuestion").value.trim();
    if (type === "ask-question" && !proposedQuestion) {
      hasError = true;
    }

    if (hasError) {
      showStatus("error", "Please fill in the required fields before sending.");
      var firstError = form.querySelector(".has-error input, .has-error textarea");
      if (firstError) firstError.focus();
      return;
    }

    if (honeypot) {
      // Likely a bot. Don't build/open a mailto link, but don't reveal
      // the check either.
      showStatus(
        "success",
        "Your email app should now open with your enquiry pre-filled. Review it and hit send to reach us."
      );
      form.reset();
      applyType("general");
      return;
    }

    var lines = [];
    lines.push("Enquiry type: " + (TYPE_LABELS[type] || type));
    lines.push("Name: " + name);
    lines.push("Email: " + email);

    var role = document.getElementById("role").value.trim();
    if (role) lines.push("Role: " + role);
    var company = document.getElementById("company").value.trim();
    if (company) lines.push("Production company: " + company);
    var project = document.getElementById("project").value.trim();
    if (project) lines.push("Movie / project name: " + project);

    if (type === "submit-film") {
      lines.push("Movie title: " + filmTitle);
      lines.push("Language: " + filmLanguage);
      var releaseDate = document.getElementById("filmReleaseDate").value.trim();
      if (releaseDate) lines.push("Expected release date: " + releaseDate);
      var posterLinks = document.getElementById("filmPosterLinks").value.trim();
      if (posterLinks) lines.push("Poster / promo links: " + posterLinks);
      var trailerLinks = document.getElementById("filmTrailerLinks").value.trim();
      if (trailerLinks) lines.push("Trailer / announcement links: " + trailerLinks);
    }

    if (type === "ask-question") {
      lines.push("Proposed question: " + proposedQuestion);
      var answerChoices = document.getElementById("answerChoices").value.trim();
      if (answerChoices) lines.push("Suggested answer choices: " + answerChoices);
      var relatedFilm = document.getElementById("relatedFilm").value.trim();
      if (relatedFilm) lines.push("Related film: " + relatedFilm);
      var researchObjective = document.getElementById("researchObjective").value.trim();
      if (researchObjective) lines.push("Research objective: " + researchObjective);
    }

    lines.push("");
    lines.push("Message:");
    lines.push(message);

    var subject = "[Balcony] " + (TYPE_LABELS[type] || "Filmmaker enquiry") + " from " + name;
    var body = lines.join("\n");
    var mailto =
      "mailto:support.balconyapp@gmail.com?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body);

    submitBtn.disabled = true;
    submitBtn.textContent = "Opening your email app...";

    window.location.href = mailto;

    window.setTimeout(function () {
      submitBtn.disabled = false;
      submitBtn.textContent = "Send Enquiry";
      showStatus(
        "success",
        "Your email app should now open with your enquiry pre-filled. Please review it and hit send to reach us — nothing is sent until you do. If nothing opened, email support.balconyapp@gmail.com directly."
      );
    }, 500);
  });
})();
