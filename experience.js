(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  if (hasGsap) window.gsap.registerPlugin(window.ScrollTrigger);

  /* =====================================================================
     Premium scroll reveals (GSAP where available, instant otherwise —
     never permanently hidden if the CDN fails to load or is blocked)
     ===================================================================== */
  if (hasGsap && !reduceMotion) {
    var heroItems = document.querySelectorAll(".gsap-hero > *");
    if (heroItems.length) {
      gsap.from(heroItems, {
        opacity: 0,
        y: 26,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.12,
        delay: 0.1,
      });
    }

    document.querySelectorAll(".gsap-reveal").forEach(function (el) {
      gsap.from(el, {
        opacity: 0,
        y: 24,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" },
      });
    });

    // Per-section "moving item": as the Varanasi section becomes the
    // scroll context, its poster is the thing that moves — a slow
    // scroll-scrubbed push-in, not an on-load animation.
    var posterWrap = document.querySelector(".film-poster-wrap img");
    if (posterWrap) {
      gsap.fromTo(
        posterWrap,
        { scale: 1.12, yPercent: -4 },
        {
          scale: 1,
          yPercent: 0,
          ease: "none",
          scrollTrigger: { trigger: "#predict", start: "top bottom", end: "top 30%", scrub: true },
        }
      );
    }
  }

  /* ---------- Mobile sticky download CTA ---------- */
  var stickyCta = document.getElementById("mobileStickyCta");
  var heroSection = document.querySelector(".opening");
  var footerEl = document.querySelector(".footer");
  if (stickyCta && heroSection) {
    var pastHero = false;
    var overFooter = false;
    var heroObs = new IntersectionObserver(
      function (entries) {
        pastHero = !entries[0].isIntersecting && entries[0].boundingClientRect.top < 0;
        stickyCta.classList.toggle("show", pastHero && !overFooter);
      },
      { threshold: 0 }
    );
    heroObs.observe(heroSection);

    if (footerEl) {
      var footerObs = new IntersectionObserver(
        function (entries) {
          overFooter = entries[0].isIntersecting;
          stickyCta.classList.toggle("show", pastHero && !overFooter);
        },
        { threshold: 0 }
      );
      footerObs.observe(footerEl);
    }
  }

  /* =====================================================================
     SCENE ONE — scroll-driven popcorn opening
     Normal document scroll only (no preventDefault / scroll hijacking).
     Progress 0→1 across the tall .popcorn-pin container; a sticky inner
     stage reads that progress and drives CSS custom properties that the
     stylesheet turns into transforms.
     ===================================================================== */
  var pin = document.getElementById("popcornPin");
  var stage = document.getElementById("popcornStage");

  function clamp01(n) {
    return Math.max(0, Math.min(1, n));
  }
  function remap(p, start, end) {
    if (end === start) return p >= end ? 1 : 0;
    return clamp01((p - start) / (end - start));
  }

  if (pin && stage && !reduceMotion) {
    var ticking = false;

    function update() {
      ticking = false;
      var rect = pin.getBoundingClientRect();
      var scrollable = rect.height - window.innerHeight;
      var progress = scrollable > 0 ? clamp01(-rect.top / scrollable) : 0;

      // Continuous slow push-in on the background photo for the whole
      // pinned scroll (the "camera movement"); icons settle into place
      // and fade in during the back half of the scroll.
      stage.style.setProperty("--dolly", progress);
      stage.style.setProperty("--reveal", remap(progress, 0.55, 0.92));
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    update();
  }

  /* =====================================================================
     SCENE TWO — Varanasi prediction demo (configurable)
     ===================================================================== */
  var FEATURED_FILM = {
    title: "VARANASI",
    credits: "Directed by S. S. Rajamouli · Starring Mahesh Babu, Priyanka Chopra Jonas, Prithviraj Sukumaran",
    year: "2027",
    poster: "assets/varanasi/varanasi-poster.jpg",
    youtubeId: "Bep_O4420yo",
  };

  var glimpseToggle = document.getElementById("glimpseToggle");
  var glimpseEmbed = document.getElementById("glimpseEmbed");
  if (glimpseToggle && glimpseEmbed) {
    var loaded = false;
    glimpseToggle.addEventListener("click", function () {
      var showing = glimpseEmbed.classList.toggle("show");
      if (showing && !loaded) {
        var iframe = document.createElement("iframe");
        iframe.src = "https://www.youtube.com/embed/" + FEATURED_FILM.youtubeId;
        iframe.title = FEATURED_FILM.title + " — Official Glimpse";
        iframe.allow = "encrypted-media; picture-in-picture";
        iframe.loading = "lazy";
        iframe.referrerPolicy = "strict-origin-when-cross-origin";
        iframe.allowFullscreen = true;
        glimpseEmbed.appendChild(iframe);
        loaded = true;
      }
      glimpseToggle.textContent = showing ? "Hide Glimpse" : "Watch Official Glimpse";
    });
  }

  var predictChoices = document.querySelectorAll(".predict-choice");
  var lockBtn = document.getElementById("lockPrediction");
  var predictReveal = document.getElementById("predictReveal");
  var burstLayer = document.getElementById("burstLayer");
  var selectedCall = null;

  predictChoices.forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (btn.disabled) return;
      selectedCall = btn.getAttribute("data-call");
      predictChoices.forEach(function (b) {
        b.classList.toggle("selected", b === btn);
      });
      if (lockBtn) lockBtn.disabled = false;
    });
  });

  function spawnBurst() {
    if (!burstLayer || reduceMotion) return;
    burstLayer.innerHTML = "";
    var count = 12;
    for (var i = 0; i < count; i++) {
      var angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      var dist = 60 + Math.random() * 60;
      var p = document.createElement("span");
      p.className = "burst-particle";
      p.style.setProperty("--bx", Math.cos(angle) * dist + "px");
      p.style.setProperty("--by", Math.sin(angle) * dist + "px");
      p.style.setProperty("--br", Math.round(Math.random() * 180) + "deg");
      p.style.animationDelay = Math.random() * 0.1 + "s";
      burstLayer.appendChild(p);
    }
  }

  if (lockBtn) {
    lockBtn.addEventListener("click", function () {
      if (!selectedCall || lockBtn.disabled) return;
      predictChoices.forEach(function (b) {
        b.disabled = true;
      });
      lockBtn.disabled = true;
      lockBtn.textContent = "Call Locked";
      spawnBurst();
      if (predictReveal) predictReveal.classList.add("show");
      var revealEl = document.getElementById("predictRevealSection");
      if (revealEl) {
        revealEl.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      }
    });
  }

  /* =====================================================================
     SCENE THREE — Balcony 3 interactive polls (illustrative data only,
     nothing stored, nothing sent anywhere)
     ===================================================================== */
  var POLLS = [
    {
      label: "Question 01 — OTT vs Theatres",
      question:
        "If a movie releases on OTT four weeks after its theatrical release, would you still watch it in theatres?",
      options: [
        { label: "Yes, absolutely.", pct: 38 },
        { label: "Depends on the movie.", pct: 47 },
        { label: "No, I'll wait for OTT.", pct: 15 },
      ],
      insight:
        "A filmmaker could read this as: theatrical exclusivity still matters to a meaningful share of the audience, but “depends on the movie” is the largest group — worth segmenting by genre or scale before fixing a release window.",
    },
    {
      label: "Question 02 — Cinema Beyond Language",
      question: "Would you watch a dubbed movie in theatres as readily as a movie in your own language?",
      options: [
        { label: "Yes, good cinema has no language.", pct: 44 },
        { label: "Only if the reviews are excellent.", pct: 41 },
        { label: "I prefer the original language.", pct: 15 },
      ],
      insight:
        "This suggests pan-regional and dubbed releases could have real headroom — but reviews and word-of-mouth may matter more than the dub itself for a large share of viewers.",
    },
    {
      label: "Question 03 — Reimagining Cinema",
      question: "Would you pay to watch a restored classic in theatres?",
      options: [
        { label: "Definitely.", pct: 29 },
        { label: "Only my favorite classics.", pct: 52 },
        { label: "No, I'd rather watch something new.", pct: 19 },
      ],
      insight:
        "Re-releases look like a title-specific bet, not a general strategy — the majority want it only for classics they already love, which argues for a curated, fandom-led approach over a broad re-release slate.",
    },
  ];

  var pollCard = document.getElementById("pollCard");
  var pollDots = document.getElementById("pollProgress");
  var pollIndex = 0;

  function renderPoll(i) {
    if (!pollCard) return;
    var poll = POLLS[i];
    var html =
      '<div class="poll-num">' + poll.label + "</div>" +
      "<h3>" + poll.question + "</h3>" +
      '<div class="poll-options">' +
      poll.options
        .map(function (opt, idx) {
          return (
            '<button type="button" class="poll-option-btn" data-idx="' + idx + '">' +
            '<span class="pob-fill"></span>' +
            '<span class="pob-label">' + opt.label + "</span>" +
            '<span class="pob-pct">' + opt.pct + "%</span>" +
            "</button>"
          );
        })
        .join("") +
      "</div>" +
      '<div class="poll-insight" id="pollInsight" style="display:none">' + poll.insight + "</div>" +
      '<div class="poll-next-row"><button type="button" class="cta secondary" id="pollNextBtn" disabled>' +
      (i < POLLS.length - 1 ? "Next Question →" : "That's Balcony 3 — new questions every week") +
      "</button></div>";
    pollCard.innerHTML = html;

    var optionButtons = pollCard.querySelectorAll(".poll-option-btn");
    var insightEl = document.getElementById("pollInsight");
    var nextBtn = document.getElementById("pollNextBtn");

    optionButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (pollCard.classList.contains("voted")) return;
        pollCard.classList.add("voted");
        var chosenIdx = Number(btn.getAttribute("data-idx"));
        optionButtons.forEach(function (b, idx) {
          var opt = poll.options[idx];
          b.disabled = true;
          b.classList.add("voted");
          if (idx === chosenIdx) b.classList.add("my-vote");
          var fill = b.querySelector(".pob-fill");
          if (fill) {
            if (hasGsap && !reduceMotion) {
              gsap.to(fill, { width: opt.pct + "%", duration: 0.9, ease: "power3.out", delay: idx * 0.06 });
            } else {
              fill.style.width = opt.pct + "%";
            }
          }
        });
        if (insightEl) insightEl.style.display = "block";
        if (nextBtn) nextBtn.disabled = false;
      });
    });

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        if (i < POLLS.length - 1) {
          pollIndex = i + 1;
          renderPoll(pollIndex);
        }
      });
    }

    if (pollDots) {
      var dots = pollDots.querySelectorAll("span");
      dots.forEach(function (d, idx) {
        d.classList.toggle("active", idx === i);
        d.classList.toggle("done", idx < i);
      });
    }
  }

  if (pollCard) {
    renderPoll(0);
  }

  /* =====================================================================
     SCENE FIVE — illustrative dashboard bars animate in on scroll
     ===================================================================== */
  var dashBars = document.querySelectorAll(".dm-bar span[data-value]");
  if (dashBars.length) {
    if (reduceMotion) {
      dashBars.forEach(function (el) {
        el.style.width = el.getAttribute("data-value") + "%";
      });
    } else {
      var dashObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.style.width = entry.target.getAttribute("data-value") + "%";
              dashObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      dashBars.forEach(function (el) {
        dashObserver.observe(el);
      });
    }
  }
})();
