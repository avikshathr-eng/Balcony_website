/**
 * NOT YET WIRED INTO index.html.
 *
 * Scroll-driven Three.js film-reel scene for the homepage opening, built
 * ahead of the actual asset so integration is fast once it arrives.
 *
 * Expects a licensed .glb model at assets/models/film-reel.glb (not
 * present yet — this file does nothing harmful if that file is missing,
 * it just logs once and leaves the DOM alone so the page still renders
 * fine without it).
 *
 * To go live:
 *   1. Drop the model at assets/models/film-reel.glb
 *   2. Add <div id="reelPin"><div id="reelStage"><canvas id="reelCanvas"></canvas></div></div>
 *      to index.html in place of (or alongside) the current popcorn markup
 *   3. Add <script type="module" src="reel-scene.js"></script> to index.html
 *
 * Camera/lighting is set up so the only unknown is the model itself —
 * swap the model, not the rig.
 */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.165.0/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "https://cdn.jsdelivr.net/npm/three@0.165.0/examples/jsm/environments/RoomEnvironment.js";

(function () {
  "use strict";

  var MODEL_URL = "assets/models/film-reel.glb";
  var pin = document.getElementById("reelPin");
  var canvas = document.getElementById("reelCanvas");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!pin || !canvas) {
    // Scene not wired into the page yet — nothing to do.
    return;
  }
  if (reduceMotion) {
    // Respect reduced motion: leave whatever static fallback markup is
    // already in the DOM, don't boot WebGL at all.
    return;
  }

  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0.4, 6);

  // Procedural studio environment for believable PBR reflections —
  // no external HDRI file needed.
  var pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  // Balcony-brand lighting rig: warm key light (matches --accent/--gold),
  // cool rim light for separation, soft fill so it never looks flat.
  var key = new THREE.SpotLight(0xffb86b, 8, 20, Math.PI / 6, 0.4);
  key.position.set(3, 4, 4);
  scene.add(key);

  var rim = new THREE.SpotLight(0xff3658, 6, 20, Math.PI / 5, 0.5);
  rim.position.set(-4, 2, -3);
  scene.add(rim);

  var fill = new THREE.AmbientLight(0x404050, 0.6);
  scene.add(fill);

  var reel = null;
  var loader = new GLTFLoader();
  loader.load(
    MODEL_URL,
    function (gltf) {
      reel = gltf.scene;
      var box = new THREE.Box3().setFromObject(reel);
      var size = box.getSize(new THREE.Vector3());
      var scale = 2.2 / Math.max(size.x, size.y, size.z);
      reel.scale.setScalar(scale);
      var center = box.getCenter(new THREE.Vector3()).multiplyScalar(scale);
      reel.position.sub(center);
      scene.add(reel);
      initScrollTimeline();
    },
    undefined,
    function () {
      console.warn("reel-scene.js: film-reel.glb not found yet — scene left empty.");
    }
  );

  function resize() {
    var w = canvas.clientWidth || pin.clientWidth;
    var h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize, { passive: true });
  resize();

  function initScrollTimeline() {
    if (!window.gsap || !window.ScrollTrigger || !reel) return;
    gsap.registerPlugin(ScrollTrigger);

    // Scroll choreography: reel spins into frame, unspools (simulated via
    // rotation + a key light sweep), camera pushes in — all scrubbed
    // directly to scroll position, no autoplay, no hijacking.
    gsap.timeline({
      scrollTrigger: { trigger: pin, start: "top top", end: "bottom bottom", scrub: 0.6 },
    })
      .fromTo(reel.rotation, { y: -Math.PI * 1.5 }, { y: 0, ease: "none" }, 0)
      .fromTo(reel.position, { z: -2, y: 0.6 }, { z: 0, y: 0, ease: "none" }, 0)
      .fromTo(camera.position, { z: 8 }, { z: 4.2, ease: "none" }, 0)
      .fromTo(key, { intensity: 2 }, { intensity: 9, ease: "none" }, 0.1);
  }

  (function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
  })();
})();
