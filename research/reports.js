(function () {
  "use strict";

  /**
   * Add future reports here. Each entry renders as a report card on the
   * research hub without any other changes to this page.
   */
  var REPORTS = [
    {
      caseNumber: "Research Case 001",
      title: "ENE Repeat — Beyond the Box Office",
      category: "Illustrative Research Edition · Limited Public Data",
      description:
        "An independent film strategy case study examining sequel expectations, creative reception, standout scenes, promotional campaigns, release timing, regional performance and strategic learnings for future films.",
      poster: "../assets/research/ene-repeat-poster.jpg",
      reportUrl: "ene-repeat.html",
      downloadUrl: "../assets/research/ENE-Repeat-Beyond-the-Box-Office.pptx",
      downloadLabel: "Download Presentation (.pptx)",
      publicationDate: "December 2026",
    },
  ];

  var list = document.getElementById("report-list");
  if (!list) return;

  REPORTS.forEach(function (r) {
    var card = document.createElement("article");
    card.className = "report-card reveal";
    card.innerHTML =
      '<div class="rc-poster"><img src="' + r.poster + '" alt="' + r.title + ' poster" loading="lazy"></div>' +
      '<div>' +
        '<div class="rc-tag">' + r.caseNumber + ' &middot; ' + r.category + '</div>' +
        '<h3>' + r.title + '</h3>' +
        '<p>' + r.description + '</p>' +
        '<div class="rc-actions">' +
          '<a class="cta secondary" href="' + r.reportUrl + '">Read Report</a>' +
          '<a class="cta ghost" href="' + r.downloadUrl + '" download>' + r.downloadLabel + '</a>' +
        '</div>' +
        '<div class="rc-meta">Published ' + r.publicationDate + '</div>' +
      '</div>';
    list.appendChild(card);
  });

  // Re-run reveal-on-scroll for the cards we just inserted.
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cards = list.querySelectorAll(".reveal");
  if (reduceMotion) {
    cards.forEach(function (el) { el.classList.add("in-view"); });
  } else if (cards.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) entry.target.classList.add("in-view");
        });
      },
      { threshold: 0.2 }
    );
    cards.forEach(function (el) { observer.observe(el); });
  }
})();
