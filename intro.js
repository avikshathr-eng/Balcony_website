/**
 * Theater intro: a real WebGL2 scene (theater.js) driven by scroll
 * progress over the #introPin wrapper. By default the page renders a
 * plain static section (still.jpg as the canvas's own CSS background) --
 * this script only *upgrades* it into the scroll-driven 3D version when
 * motion is allowed and WebGL2 actually works, so the page is always
 * fully visible and functional with zero JS, reduced motion, or an old
 * browser.
 *
 * Known gap: no approved landscape "First Look" still/trailer-frame
 * exists yet for Varanasi (only the portrait poster used elsewhere on
 * the page), so the screen keeps the module's procedural sunrise rather
 * than forcing a mismatched-aspect image onto it. Swap it in via
 * view.setArtwork(image) once a real landscape asset is supplied.
 */
import { createBalcony } from "./theater.js";

(function () {
  "use strict";

  var pin = document.getElementById("introPin");
  var canvas = document.getElementById("theaterCanvas");
  var textEarly = document.getElementById("introTextEarly");
  var textLate = document.getElementById("introTextLate");
  if (!pin || !canvas) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return; // Stay in the default static, full-height-free state.

  function clamp01(n) {
    return Math.max(0, Math.min(1, n));
  }

  function localProgress() {
    var rect = pin.getBoundingClientRect();
    var scrollable = rect.height - window.innerHeight;
    return scrollable > 0 ? clamp01(-rect.top / scrollable) : 0;
  }

  function updateText(p) {
    if (textEarly) {
      textEarly.style.opacity = p < 0.14 ? "1" : String(Math.max(0, 1 - (p - 0.14) / 0.06));
    }
    if (textLate) {
      textLate.style.opacity = p > 0.7 ? String(Math.min(1, (p - 0.7) / 0.12)) : "0";
    }
  }

  var view = null;
  var usingVideoFallback = false;
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var p = localProgress();
      updateText(p);
      if (view) view.setProgress(p);
    });
  }

  function mountVideoFallback() {
    if (usingVideoFallback) return;
    usingVideoFallback = true;
    var isMobile = window.innerWidth < 700;
    var video = document.createElement("video");
    video.src = isMobile ? "assets/intro/theater-mobile.mp4" : "assets/intro/theater-desktop.mp4";
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.setAttribute("aria-hidden", "true");
    video.className = canvas.className;
    video.id = "";
    video.addEventListener("loadedmetadata", function () {
      try {
        video.currentTime = Math.max(0, video.duration - 1 / 30);
      } catch (e) {
        /* seeking can fail before the clip is fully buffered -- harmless */
      }
    });
    canvas.replaceWith(video);
    updateText(0.85);
  }

  pin.classList.add("is-cinematic");

  try {
    view = createBalcony(canvas, {
      onError: function (err) {
        console.warn("theater.js:", err);
        mountVideoFallback();
      },
    });
  } catch (err) {
    console.warn("theater.js init failed:", err);
    mountVideoFallback();
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  onScroll();
})();
