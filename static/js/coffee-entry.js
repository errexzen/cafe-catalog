function enableStills(scene) {
  scene.removeAttribute("data-preparing");
  for (const image of scene.querySelectorAll("[data-journey-still]")) {
    image.loading = "lazy";
    image.src = image.dataset.journeyStill;
    image.hidden = false;
  }
}

const scene = document.querySelector("[data-controller].coffee-motion");
if (scene) {
  if (!("IntersectionObserver" in window)) {
    enableStills(scene);
  } else {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    function syncPreparing() {
      scene.toggleAttribute("data-preparing", !preference.matches);
    }
    syncPreparing();
    preference.addEventListener("change", syncPreparing);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      preference.removeEventListener("change", syncPreparing);
      void import(scene.dataset.controller).catch(() => enableStills(scene));
    }, { rootMargin: "0px 0px -64px" });
    observer.observe(scene);
  }
}
