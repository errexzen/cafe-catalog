function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.async = false;
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
}

function loadMotionStyles(url) {
  return new Promise((resolve, reject) => {
    const sheet = document.createElement("link");
    sheet.rel = "stylesheet";
    sheet.href = url;
    sheet.onload = resolve;
    sheet.onerror = reject;
    document.head.append(sheet);
  });
}

const imageRequests = new WeakMap();
function loadImage(image, url) {
  if (!imageRequests.has(image)) {
    image.src = url;
    imageRequests.set(image, image.decode().then(() => {
      image.hidden = false;
      return true;
    }, () => false));
  }
  return imageRequests.get(image);
}

function loadStill(frame) {
  const image = frame.querySelector("[data-journey-still]");
  return loadImage(image, image.dataset.journeyStill);
}

async function loadPlate(frame, readiness = true) {
  const image = frame.querySelector("[data-journey-plate]");
  const [photo, effects] = await Promise.all([loadImage(image, image.dataset.journeyPlate), readiness]);
  const loaded = photo && effects;
  if (loaded) {
    const receiver = frame.querySelector("[data-coffee-receiver]");
    if (receiver) receiver.getContext("2d").drawImage(image, 0, 1020, 878, 540, 0, 0, receiver.width, receiver.height);
    frame.dataset.plate = "motion";
  } else {
    await loadStill(frame);
  }
  return loaded;
}

function installJourney(root, frames, makeJourneyEffects) {
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia(root);
  media.add("(prefers-reduced-motion: no-preference)", () => {
    const sticky = root.querySelector(".coffee-sticky");
    const titles = frames.map(frame => frame.querySelector(".coffee-caption"));
    const beans = [...root.querySelectorAll(".coffee-bean")];
    const wisps = root.querySelectorAll(".coffee-vapor span");
    const effects = makeJourneyEffects(root);
    const bridge = root.parentElement.querySelector(".coffee-handoff");
    const photos = frames.map(frame => frame.querySelector("[data-coffee-photo]"));
    const haze = root.querySelector(".coffee-ground-haze");
    root.dataset.animated = "true";
    bridge.hidden = false;
    gsap.set(frames, { autoAlpha: 0, "--coffee-reveal": "0%" });
    gsap.set(frames[0], { autoAlpha: 1, "--coffee-reveal": "140%" });
    gsap.set(titles.slice(1), { opacity: 0, y: 8 });
    gsap.set(beans, { rotation: (index) => [51, -38, 21, -64][index] });
    gsap.set(photos[0], { scale: 1.15, yPercent: -4.2, transformOrigin: "50% 68%" });
    gsap.set(photos[1], { scale: 1.105, yPercent: -2.4, transformOrigin: "50% 80%" });

    const timeline = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: root,
        start: "top top",
        end: () => `+=${root.offsetHeight - sticky.offsetHeight}`,
        scrub: true,
        invalidateOnRefresh: true,
      },
    });

    const cutTimes = [0.72, 1.70, 2.72];
    for (let index = 1; index < frames.length; index++) {
      const start = cutTimes[index - 1];
      timeline.set(frames[index], { autoAlpha: 1, "--coffee-mask": "var(--coffee-matte)" }, start);
      timeline.to(frames[index], { "--coffee-reveal": "140%", duration: 0.47, ease: "sine.inOut" }, start);
      timeline.to(titles[index - 1], { opacity: 0, y: -7, duration: 0.24, ease: "sine.in" }, start + 0.05);
      timeline.to(titles[index], { opacity: 1, y: 0, duration: 0.28, ease: "sine.out" }, start + 0.25);
      timeline.set(frames[index - 1], { autoAlpha: 0 }, start + 0.47);
      timeline.set(frames[index], { "--coffee-mask": "none" }, start + 0.47);
    }

    const entrance = gsap.timeline({
      scrollTrigger: { trigger: root.parentElement, start: "top 52%", end: "top top", scrub: true },
    });
    entrance.fromTo(bridge, { opacity: 0, yPercent: -5 },
      { opacity: 0.58, yPercent: 0, duration: 0.67, ease: "sine.out" }, 0);
    entrance.to(bridge, { opacity: 0.12, yPercent: 2, duration: 0.33, ease: "sine.inOut" }, 0.67);

    timeline.to(photos[0], { scale: 1.18, yPercent: -5.3, duration: 1.12, ease: "sine.inOut" }, 0);
    timeline.to(photos[1], { scale: 1.175, yPercent: -3.1, duration: 0.79, ease: "sine.out" }, 0.72);
    timeline.to(beans, {
      xPercent: (index) => [7, -13, -7, 17][index],
      yPercent: (index) => [-9, -15, -21, -29][index],
      rotation: (index) => [60, -57, 34, -42][index],
      scale: (index) => [1.01, 1.05, 1.08, 1.14][index],
      ease: "sine.inOut",
      duration: 0.65,
    }, 0);
    beans.forEach((bean, index) => {
      const movement = 0.64 + index * 0.023;
      timeline.to(bean, {
        x: () => sticky.clientWidth * 0.51 - bean.offsetLeft - bean.offsetWidth / 2,
        y: () => sticky.clientHeight * 0.665 - bean.offsetTop - bean.offsetHeight / 2,
        xPercent: 0, yPercent: 0, rotation: [88, -92, 83, -115][index], scale: 0.08,
        duration: 0.39, ease: "power1.in",
      }, movement);
      timeline.to(bean, { autoAlpha: 0, duration: 0.17, ease: "sine.in" }, movement + 0.25);
    });

    timeline.fromTo(haze, { opacity: 0, scale: 0.49 },
      { opacity: 0.92, scale: 1.07, duration: 0.47, ease: "power1.out" }, 0.71);
    timeline.to(haze, { opacity: 0.05, scale: 1.24, yPercent: 8, duration: 0.71, ease: "sine.inOut" }, 1.18);

    timeline.fromTo(root.querySelector(".coffee-foam"), { "--coffee-foam": "0%" },
      { "--coffee-foam": "142%", duration: 0.51, ease: "sine.inOut" }, 3.14);
    timeline.fromTo(wisps[0],
      { opacity: 0, yPercent: 3, scaleX: 0.77, skewX: -5 },
      { opacity: 0.36, yPercent: -6, scaleX: 1.02, skewX: 4, duration: 0.37, ease: "sine.inOut" },
      3.25,
    );
    timeline.to(wisps[0], { opacity: 0.14, yPercent: -11, scaleY: 1.12, skewX: -8, duration: 0.38, ease: "sine.inOut" }, 3.62);
    timeline.fromTo(wisps[1],
      { opacity: 0, scale: 0.62, xPercent: 7, yPercent: -3 },
      { opacity: 0.17, scale: 0.9, xPercent: -3, yPercent: -13, skewX: 8, duration: 0.39, ease: "sine.inOut" },
      3.38,
    );
    timeline.to(wisps[1], { opacity: 0, duration: 0.23 }, 3.77);
    timeline.fromTo(root.querySelector(".coffee-cup-light"),
      { opacity: 0.10, scale: 0.9 },
      { opacity: 0.46, scale: 1.04, duration: 0.56, ease: "sine.inOut" },
      3.02,
    );
    timeline.to(root.querySelector(".coffee-cup-light"), { opacity: 0.02, duration: 0.42, ease: "sine.inOut" }, 3.58);
    timeline.to(titles[3], { opacity: 0, y: -10, duration: 0.29, ease: "sine.inOut" }, 3.65);
    timeline.to(frames[3], { opacity: 0.56, yPercent: -1.15, duration: 0.23, ease: "sine.inOut" }, 3.77);
    timeline.fromTo(root.querySelector("[data-coffee-progress]"), { scaleX: 0 }, { scaleX: 1, duration: 4 }, 0);
    timeline.to(root.querySelector(".coffee-progress"), { opacity: 0.24, duration: 0.20, ease: "sine.in" }, 3.80);

    const menu = root.parentElement.nextElementSibling;
    const cards = menu?.querySelectorAll(".category-grid > li");
    if (cards?.length) {
      gsap.fromTo(cards, { y: 7 }, {
        y: 0, ease: "sine.out", stagger: 0.08,
        scrollTrigger: { trigger: menu, start: "top 97%", end: "top 61%", scrub: true },
      });
    }

    let warmed = 2;
    let active = true;
    function paintCurrent() {
      if (active && !document.hidden) effects.paint(timeline.time());
    }
    function update() {
      if (document.hidden) return;
      const time = timeline.time();
      const needed = time > 0.88 ? 4 : time > 0.12 ? 3 : 2;
      if (warmed === 2 && needed > 2) {
        warmed++;
        void loadPlate(frames[2], effects.loadExtraction()).then(paintCurrent);
      }
      if (warmed === 3 && needed === 4) {
        warmed++;
        effects.loadFoam();
        void loadPlate(frames[3]);
      }
      paintCurrent();
    }
    timeline.eventCallback("onUpdate", update);
    document.addEventListener("visibilitychange", update);
    let width = sticky.clientWidth;
    let height = sticky.clientHeight;
    // Mobile ScrollTrigger can ignore height-only resizes. Refresh when the sticky box actually changes.
    const resize = new ResizeObserver(() => {
      const nextWidth = sticky.clientWidth;
      const nextHeight = sticky.clientHeight;
      if (width === nextWidth && height === nextHeight) return;
      width = nextWidth;
      height = nextHeight;
      ScrollTrigger.refresh();
    });
    resize.observe(sticky);
    ScrollTrigger.refresh();
    update();

    return () => {
      active = false;
      delete root.dataset.animated;
      bridge.hidden = true;
      resize.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  });
}

function prepareJourney(root) {
  const frames = [...root.querySelectorAll("[data-coffee-frame]")];
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  if (!("IntersectionObserver" in window) || !("ResizeObserver" in window)) {
    for (const frame of frames) {
      frame.querySelector("[data-journey-still]").loading = "lazy";
      void loadStill(frame);
    }
    return;
  }

  let nearby = false;
  let started = false;
  let motionUnavailable = false;
  let installed = false;
  const stills = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      stills.unobserve(entry.target);
      void loadStill(entry.target);
    }
  }, { rootMargin: "140px 0px -64px" });

  async function activate() {
    if (!nearby || document.hidden || preference.matches || started) return;
    started = true;
    try {
      const vendors = Promise.all([loadScript(root.dataset.gsap), loadScript(root.dataset.scrollTrigger)]);
      const [effects, , , plates] = await Promise.all([
        import(root.dataset.effects), vendors, loadMotionStyles(root.dataset.motionCss),
        Promise.all(frames.slice(0, 2).map(frame => loadPlate(frame))),
      ]);
      if (plates.includes(false)) throw new Error("A lead photograph could not be decoded");
      installJourney(root, frames, effects.makeJourneyEffects);
      installed = true;
    } catch {
      motionUnavailable = true;
      delete root.dataset.animated;
    }
    sync();
  }

  function sync() {
    const useStills = preference.matches || motionUnavailable;
    root.toggleAttribute("data-preparing", !useStills && !installed);
    if (useStills) {
      for (const frame of frames) stills.observe(frame);
      return;
    }
    stills.disconnect();
    void activate();
  }

  const approach = new IntersectionObserver(([entry]) => {
    nearby = entry.isIntersecting;
    if (nearby) void activate();
  }, { rootMargin: "0px 0px -64px" });
  approach.observe(root);
  preference.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  sync();
}

const root = document.querySelector(".coffee-motion");
if (root) prepareJourney(root);
