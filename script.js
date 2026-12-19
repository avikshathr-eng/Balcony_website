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

  /* ---------- generic scroll reveal ---------- */
  var revealSelectors = ".reveal, .t-step";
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
      revealEls.forEach(function (el) {
        revealObserver.observe(el);
      });

      // Direct navigation (e.g. a link landing on index.html#balcony3)
      // shouldn't show a blank section while waiting on the observer --
      // reveal the target and anything inside it immediately.
      if (window.location.hash) {
        var target = document.querySelector(window.location.hash);
        if (target) {
          target.classList.add("in-view");
          target.querySelectorAll(".reveal, .t-step").forEach(function (el) {
            el.classList.add("in-view");
          });
        }
      }
    }
  }

  /* ---------- platform-aware download CTAs ---------- */
  var APP_STORE_URL = "https://apps.apple.com/app/id6809554627";
  var ANDROID_WAITLIST_URL = "https://balcony-android-waitlist.vercel.app";

  function detectPlatform() {
    var ua = navigator.userAgent || "";
    var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (isIOS) return "ios";
    if (/Android/.test(ua)) return "android";
    return "other";
  }

  var platform = detectPlatform();
  document.querySelectorAll("[data-smart-download]").forEach(function (el) {
    if (platform === "android") {
      el.href = ANDROID_WAITLIST_URL;
      var androidLabel = el.getAttribute("data-android-label");
      if (androidLabel) el.textContent = androidLabel;
      el.classList.add("is-android-cta");
      return;
    }

    el.href = APP_STORE_URL;

    // iOS and desktop/unrecognized visitors both land on the App Store
    // link alone otherwise, with no visible path to the Android waitlist --
    // show it immediately next to the primary CTA instead. Skipped inside
    // the mobile sticky bar, where space is too tight for a second button.
    if (!el.closest(".mobile-sticky-cta")) {
      var alt = document.createElement("a");
      alt.href = ANDROID_WAITLIST_URL;
      alt.target = "_blank";
      alt.rel = "noopener";
      alt.className = "store-btn android smart-download-alt";
      alt.innerHTML =
        '<span class="sb-eyebrow">Coming New Year 2027</span><span class="sb-label">Join Android Waitlist</span>';
      el.insertAdjacentElement("afterend", alt);
    }
  });
})();
