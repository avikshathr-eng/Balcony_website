/**
 * Theater intro: one continuous cinematic sequence driven by a single
 * scroll progress value (0->1) over #introPin -- camera, screen artwork,
 * typography and the interactive prediction panel all read from it.
 *
 * Default state (no JS / reduced motion / WebGL2 unavailable): a plain
 * static section, still.jpg as the canvas's own CSS background, the
 * seat headline + download CTA + the interactive prediction panel all
 * visible at once, no scroll-pin. This script only *upgrades* that into
 * the scroll-driven sequence -- the page is always fully functional.
 *
 * Beats (progress ranges), matching theater.js's existing camera easing
 * (pull 0-.38, turn .12-.635, rise .02-.55, push .66-1) rather than
 * introducing new camera phases:
 *   0.00-0.10  Scene 1 - the seat: "Your movie journey doesn't start here."
 *   0.15-0.46  Scene 2 - the turn: "It starts long before the lights go down."
 *   0.46-0.68  Scene 3 - the first look: "It starts with the first look."
 *              + the Varanasi artwork is bound to the screen itself
 *   0.52-1.00  Film title/credits/glimpse docks in as the screen resolves
 *   0.76-1.00  Scene 4 - the real Positive/Mixed/Negative prediction panel
 *   1.00       Canvas unpins into Scene 5 (the rest of the page)
 */
import { createBalcony } from "./theater.js";

(function () {
  "use strict";

  var pin = document.getElementById("introPin");
  var canvas = document.getElementById("theaterCanvas");
  if (!pin || !canvas) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return; // Stay in the default static, full-height-free state.

  var beat1 = document.getElementById("introBeat1");
  var beat2 = document.getElementById("introBeat2");
  var beat3 = document.getElementById("introBeat3");
  var filmPanel = document.getElementById("introFilmPanel");
  var predictPanel = document.getElementById("introPredictPanel");
  var jumpLink = document.getElementById("introJump");

  // "Make a Prediction" quick-jump: a plain #hash anchor can't reliably
  // land at a given scroll *progress* here, since the target lives inside
  // a position:sticky stage (its on-screen position barely moves across
  // the whole pinned range) -- compute the real target scrollY instead.
  //
  // One-shot scrollTo isn't enough on its own: mobile browsers resize
  // window.innerHeight as the address-bar/toolbar collapses *during* the
  // scroll, so a Y computed from the pre-scroll viewport can settle at a
  // different progress than intended. After the native smooth scroll
  // actually finishes, re-measure and nudge (instantly, no new smooth
  // animation) if it landed outside the panel's visible window.
  if (jumpLink) {
    var JUMP_PROGRESS = 0.9;

    var targetYForProgress = function (progress) {
      var rect = pin.getBoundingClientRect();
      var scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) return null;
      return rect.top + window.scrollY + progress * scrollable;
    };

    var correctJumpLanding = function (attempt) {
      var p = localProgress();
      if (Math.abs(p - JUMP_PROGRESS) <= 0.04 || attempt >= 3) return;
      var y = targetYForProgress(JUMP_PROGRESS);
      if (y == null) return;
      window.scrollTo({ top: y, behavior: "auto" });
      window.setTimeout(function () {
        correctJumpLanding(attempt + 1);
      }, 180);
    };

    jumpLink.addEventListener("click", function (e) {
      e.preventDefault();
      var y = targetYForProgress(JUMP_PROGRESS);
      if (y == null) return;
      window.scrollTo({ top: y, behavior: "smooth" });
      if ("onscrollend" in window) {
        window.addEventListener(
          "scrollend",
          function handler() {
            window.removeEventListener("scrollend", handler);
            correctJumpLanding(0);
          },
          { once: true }
        );
      } else {
        window.setTimeout(function () {
          correctJumpLanding(0);
        }, 500);
      }
    });
  }

  function clamp01(n) {
    return Math.max(0, Math.min(1, n));
  }
  function remap(p, start, end) {
    if (end === start) return p >= end ? 1 : 0;
    return clamp01((p - start) / (end - start));
  }
  function fadeWindow(p, inStart, inEnd, outStart, outEnd) {
    var fadeIn = remap(p, inStart, inEnd);
    var fadeOut = outEnd != null ? 1 - remap(p, outStart, outEnd) : 1;
    return Math.min(fadeIn, fadeOut);
  }
  function setVisible(el, opacity, interactive) {
    if (!el) return;
    el.style.opacity = String(opacity);
    el.style.pointerEvents = interactive && opacity > 0.05 ? "auto" : "none";
  }

  function localProgress() {
    var rect = pin.getBoundingClientRect();
    var scrollable = rect.height - window.innerHeight;
    return scrollable > 0 ? clamp01(-rect.top / scrollable) : 0;
  }

  function updateBeats(p) {
    setVisible(beat1, fadeWindow(p, 0, 0, 0.1, 0.16), false);
    setVisible(beat2, fadeWindow(p, 0.15, 0.21, 0.4, 0.46), false);
    setVisible(beat3, fadeWindow(p, 0.46, 0.52, 0.62, 0.68), false);
    setVisible(filmPanel, fadeWindow(p, 0.52, 0.6, 1, null), true);
    setVisible(predictPanel, fadeWindow(p, 0.76, 0.84, 1, null), true);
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
      updateBeats(p);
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
    video.addEventListener("loadedmetadata", function () {
      try {
        video.currentTime = Math.max(0, video.duration - 1 / 30);
      } catch (e) {
        /* seeking can fail before the clip is fully buffered -- harmless */
      }
    });
    canvas.replaceWith(video);
    // With no live 3D scene, skip straight to the settled, interactive state.
    setVisible(beat1, 0, false);
    setVisible(beat2, 0, false);
    setVisible(beat3, 0, false);
    setVisible(filmPanel, 1, true);
    setVisible(predictPanel, 1, true);
  }

  pin.classList.add("is-cinematic");

  try {
    view = createBalcony(canvas, {
      onError: function (err) {
        console.warn("theater.js:", err);
        mountVideoFallback();
      },
    });

    // Known-good asset: a landscape composite of the real Varanasi poster
    // (blurred/extended to the screen's own aspect ratio so the shader's
    // cover-fit doesn't crop it into a sliver). Replaces the procedural
    // sunrise once it decodes; if it fails to load for any reason the
    // sunrise just stays, which is a perfectly fine fallback.
    var art = new Image();
    art.src = "assets/varanasi/varanasi-screen.jpg";
    art.decode()
      .then(function () {
        if (view) view.setArtwork(art);
      })
      .catch(function (err) {
        console.warn("intro.js: first-look artwork failed to load:", err);
      });
  } catch (err) {
    console.warn("theater.js init failed:", err);
    mountVideoFallback();
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  onScroll();
})();
