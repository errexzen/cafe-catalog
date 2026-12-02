function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
}

function installCoffeeMotion(root, gsap, ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia(root);
  media.add("(prefers-reduced-motion: no-preference)", () => {
    const frames = root.querySelectorAll("[data-coffee-frame]");
    const photos = root.querySelectorAll("[data-coffee-photo]");
    root.dataset.animated = "true";
    gsap.set(frames, { opacity: 0 });
    gsap.set(frames[0], { opacity: 1 });

    const timeline = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: true },
    });

    photos.forEach((photo, index) => {
      timeline.to(photo, { scale: 1.075, yPercent: -2, duration: 1 }, index);
      if (index) {
        const transition = index - 0.25;
        timeline.to(frames[index - 1], { opacity: 0, duration: 0.34 }, transition);
        timeline.to(frames[index], { opacity: 1, duration: 0.34 }, transition);
      }
    });

    timeline.to(root.querySelectorAll("[data-coffee-bean]"), {
      yPercent: (index) => [-40, -55, 35][index],
      xPercent: (index) => [50, -42, 28][index],
      rotation: (index) => [27, -40, 24][index],
      duration: 0.95,
    }, 0);

    timeline.fromTo(root.querySelectorAll("[data-coffee-dust]"),
      { opacity: 0, y: 20, scale: 0.65 },
      { opacity: 0.82, y: -36, scale: 1.25, stagger: 0.04, duration: 0.7 },
      0.86,
    );
    timeline.fromTo(root.querySelector("[data-coffee-pour]"),
      { opacity: 0, scaleY: 0.16 }, { opacity: 0.78, scaleY: 1, duration: 0.84 }, 1.91,
    );
    timeline.fromTo(root.querySelector("[data-coffee-glow]"),
      { opacity: 0, scale: 0.72 }, { opacity: 0.68, scale: 1.2, duration: 0.86 }, 3.03,
    );
    timeline.fromTo(root.querySelector("[data-coffee-progress]"),
      { scaleX: 0 }, { scaleX: 1, duration: 4 }, 0,
    );

    return () => { delete root.dataset.animated; };
  });
}

const root = document.querySelector(".coffee-motion");
if (root && "IntersectionObserver" in window) {
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  let nearViewport = false;
  let loaded = false;

  async function prepareAnimation() {
    if (loaded || !nearViewport || preference.matches) return;
    loaded = true;
    try {
      await loadScript(root.dataset.gsap);
      await loadScript(root.dataset.scrollTrigger);
      installCoffeeMotion(root, window.gsap, window.ScrollTrigger);
      preference.removeEventListener("change", prepareAnimation);
    } catch {
      // The four stills are also the fallback when the local scripts cannot load.
      delete root.dataset.animated;
      loaded = false;
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    nearViewport = true;
    observer.disconnect();
    void prepareAnimation();
  }, { rootMargin: "220px 0px -150px" });

  observer.observe(root);
  preference.addEventListener("change", prepareAnimation);
}
