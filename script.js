(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- mobile nav ---------- */
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- count-up numbers ---------- */
  function formatNumber(n, format) {
    if (format === "comma") return Math.round(n).toLocaleString("en-US");
    return Math.round(n);
  }

  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    if (isNaN(target)) return;
    var prefix = el.getAttribute("data-prefix") || "";
    var suffix = el.getAttribute("data-suffix") || "";
    var format = el.getAttribute("data-format") || "";

    if (reduceMotion) {
      el.textContent = prefix + formatNumber(target, format) + suffix;
      return;
    }

    var duration = 1100;
    var start = null;

    function step(ts) {
      if (start === null) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = target * eased;
      el.textContent = prefix + formatNumber(value, format) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var countEls = document.querySelectorAll("[data-count]");
  if (countEls.length) {
    var countObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    countEls.forEach(function (el) {
      countObserver.observe(el);
    });
  }

  /* ---------- generic scroll reveal ---------- */
  var revealSelectors = ".reveal, .t-step, .j-step, .badge, .lb-row";
  var revealEls = document.querySelectorAll(revealSelectors);
  if (revealEls.length) {
    if (reduceMotion) {
      revealEls.forEach(function (el) {
        el.classList.add("in-view");
      });
    } else {
      var revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("in-view");
            }
          });
        },
        { threshold: 0.25, rootMargin: "0px 0px -60px 0px" }
      );
      revealEls.forEach(function (el, i) {
        if (el.classList.contains("badge") || el.classList.contains("lb-row")) {
          el.style.transitionDelay = Math.min(i * 60, 360) + "ms";
        }
        revealObserver.observe(el);
      });
    }
  }

  /* ---------- predict widget ---------- */
  var widget = document.getElementById("predictWidget");
  if (widget) {
    var options = widget.querySelectorAll(".pw-option");
    var result = document.getElementById("pwResult");
    var crowdText = document.getElementById("pwCrowdText");
    var potentialText = document.getElementById("pwPotential");
    var locked = false;

    options.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (locked) return;
        locked = true;

        var pct = parseFloat(btn.getAttribute("data-pct"));
        var cred = btn.getAttribute("data-cred");

        options.forEach(function (o) {
          var fill = o.querySelector(".pw-fill");
          var oPct = parseFloat(o.getAttribute("data-pct"));
          if (fill) fill.style.width = oPct + "%";
          o.setAttribute("disabled", "true");
        });
        btn.classList.add("locked-in");

        if (pct >= 50) {
          crowdText.textContent = "You went with the crowd on this one.";
        } else {
          crowdText.textContent = "You went against " + (100 - pct) + "% of the Balcony.";
        }
        potentialText.textContent = cred + " CRED";
        result.classList.add("show");
      });
    });
  }

  /* ---------- discovery filter ---------- */
  var tabs = document.querySelectorAll(".status-tab");
  var cards = document.querySelectorAll("#movieCarousel .mcard");
  if (tabs.length && cards.length) {
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) {
          t.classList.remove("active");
        });
        tab.classList.add("active");
        var filter = tab.getAttribute("data-filter");
        cards.forEach(function (card) {
          card.style.display = card.getAttribute("data-status") === filter ? "" : "none";
        });
      });
    });
  }
})();
