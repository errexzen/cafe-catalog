"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function CoffeeMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;

    let cancelled = false;
    let nearViewport = false;
    let loaded = false;
    let revert: (() => void) | undefined;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");

    async function prepareAnimation() {
      if (
        !element ||
        cancelled ||
        loaded ||
        !nearViewport ||
        preference.matches
      )
        return;
      loaded = true;

      try {
        const [{ gsap }, { ScrollTrigger }] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (cancelled) return;

        gsap.registerPlugin(ScrollTrigger);
        const context = gsap.matchMedia(element);
        revert = () => context.revert();

        context.add("(prefers-reduced-motion: no-preference)", () => {
          const frame = gsap.utils.toArray<HTMLElement>(
            "[data-coffee-frame]",
            element,
          );
          const photo = gsap.utils.toArray<HTMLElement>(
            "[data-coffee-photo]",
            element,
          );
          element.dataset.animated = "true";
          gsap.set(frame, { opacity: 0 });
          gsap.set(frame[0], { opacity: 1 });

          const timeline = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: element,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
            },
          });

          photo.forEach((image, index) => {
            timeline.to(
              image,
              { scale: 1.075, yPercent: -2, duration: 1 },
              index,
            );
            if (index > 0) {
              const transition = index - 0.25;
              timeline.to(
                frame[index - 1],
                { opacity: 0, duration: 0.34 },
                transition,
              );
              timeline.to(
                frame[index],
                { opacity: 1, duration: 0.34 },
                transition,
              );
            }
          });

          timeline.to(
            "[data-coffee-bean]",
            {
              yPercent: (index) => [-40, -55, 35][index],
              xPercent: (index) => [50, -42, 28][index],
              rotation: (index) => [27, -40, 24][index],
              duration: 0.95,
            },
            0,
          );

          timeline.fromTo(
            "[data-coffee-dust]",
            { opacity: 0, y: 20, scale: 0.65 },
            {
              opacity: 0.82,
              y: -36,
              scale: 1.25,
              stagger: 0.04,
              duration: 0.7,
            },
            0.86,
          );

          timeline.fromTo(
            "[data-coffee-pour]",
            { opacity: 0, scaleY: 0.16 },
            {
              opacity: 0.78,
              scaleY: 1,
              duration: 0.84,
            },
            1.91,
          );

          timeline.fromTo(
            "[data-coffee-glow]",
            { opacity: 0, scale: 0.72 },
            {
              opacity: 0.68,
              scale: 1.2,
              duration: 0.86,
            },
            3.03,
          );

          timeline.fromTo(
            "[data-coffee-progress]",
            { scaleX: 0 },
            { scaleX: 1, duration: 4 },
            0,
          );

          return () => {
            delete element.dataset.animated;
          };
        });
      } catch {
        loaded = false;
        revert?.();
        delete element.dataset.animated;
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        nearViewport = true;
        observer.disconnect();
        void prepareAnimation();
      },
      { rootMargin: "220px 0px -150px" },
    );

    observer.observe(element);
    preference.addEventListener("change", prepareAnimation);

    return () => {
      cancelled = true;
      observer.disconnect();
      preference.removeEventListener("change", prepareAnimation);
      revert?.();
    };
  }, []);

  return (
    <div className="coffee-motion" ref={root}>
      {children}
    </div>
  );
}
