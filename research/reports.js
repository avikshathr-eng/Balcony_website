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
      poster: "/assets/research/ene-repeat-poster.jpg",
      reportUrl: "/research/ene-repeat",
      downloadUrl: "/assets/research/ENE-Repeat-Beyond-the-Box-Office.pptx",
      downloadLabel: "Download Presentation (.pptx)",
      publicationDate: "December 2026",
    },
  ];

  var list = document.getElementById("report-list");
  if (!list) return;

  REPORTS.forEach(function (r) {
    var card = document.createElement("article");
    // No .reveal gating: this is the page's only content, near the very
    // top -- hiding it behind a scroll/IntersectionObserver timing race
    // is exactly what made this page read as "empty" on first glance.
    card.className = "report-card";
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
})();
