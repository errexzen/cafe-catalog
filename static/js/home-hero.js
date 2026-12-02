function installHeroMotion(hero) {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let isVisible = false;
  let heroTop = 0;
  let heroHeight = 1;
  let frame = null;

  function drawParallax() {
    frame = null;
    const progress = Math.min(1, Math.max(0, (scrollY - heroTop) / heroHeight));
    hero.style.setProperty("--hero-progress", progress.toFixed(4));
  }

  function queueParallax() {
    if (frame === null && hero.hasAttribute("data-effects-running")) {
      frame = requestAnimationFrame(drawParallax);
    }
  }

  function measureHero() {
    const bounds = hero.getBoundingClientRect();
    heroTop = bounds.top + scrollY;
    heroHeight = Math.max(1, bounds.height);
    queueParallax();
  }

  function syncMotion() {
    const running = isVisible && !document.hidden && !reducedMotion.matches;
    hero.toggleAttribute("data-effects-running", running);
    if (running) {
      hero.setAttribute("data-motion", "");
      measureHero();
      return;
    }
    if (frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
    }
    if (reducedMotion.matches) {
      hero.removeAttribute("data-motion");
      hero.style.removeProperty("--hero-progress");
    }
  }

  const visibility = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    syncMotion();
  });
  visibility.observe(hero);
  if ("ResizeObserver" in window) new ResizeObserver(measureHero).observe(hero);
  window.addEventListener("resize", measureHero, { passive: true });
  window.addEventListener("scroll", queueParallax, { passive: true });
  document.addEventListener("visibilitychange", syncMotion);
  reducedMotion.addEventListener("change", syncMotion);
}

const hero = document.querySelector("[data-home-hero]");
if (hero && "IntersectionObserver" in window) installHeroMotion(hero);
