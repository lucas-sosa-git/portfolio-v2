import { useEffect } from "react";
import { createScope } from "animejs/scope";
import { scrambleText } from "animejs/text";
import { createTimeline } from "animejs/timeline";
import { set } from "animejs/utils";

const FINAL_TITLE = "Primero entiendo el problema.";

const ABOUT_MOTION = Object.freeze({
  observerThreshold: 0.18,
  titleDuration: 600,
  photoStart: 100,
});

export function AboutSectionMotion() {
  useEffect(() => {
    const section = document.getElementById("about");
    if (!section) return undefined;

    let scope = createScope({
      root: section,
      mediaQueries: {
        mobile: "(max-width: 760px)",
        reducedMotion: "(prefers-reduced-motion: reduce)",
      },
    }).add((self) => {
      const title = section.querySelector("[data-about-title]");
      const photo = section.querySelector("[data-about-photo]");

      if (!title || !photo) return undefined;

      if (self.matches.reducedMotion) {
        title.textContent = FINAL_TITLE;
        return undefined;
      }

      title.textContent = "Sobre mí";
      set(
        photo,
        self.matches.mobile
          ? { opacity: 0 }
          : { opacity: 0.98, clipPath: "inset(0 0 100% 0)" },
      );

      let hasPlayed = false;
      let observer = null;
      let timeline = null;

      const playSequence = () => {
        if (hasPlayed) return;
        hasPlayed = true;
        observer?.disconnect();

        timeline = createTimeline({
          autoplay: false,
          defaults: { ease: "out(4)" },
          onComplete: () => {
            title.textContent = FINAL_TITLE;
          },
        })
          .add(
            title,
            {
              innerHTML: scrambleText({
                text: FINAL_TITLE,
                chars: "A-Z0-9ÁÉÍÓÚÑ_",
                duration: ABOUT_MOTION.titleDuration,
                settleDuration: 260,
                settleRate: 28,
                perturbation: 0.08,
                seed: 29,
                override: false,
              }),
              duration: ABOUT_MOTION.titleDuration,
              ease: "linear",
            },
            0,
          )
          .add(
            photo,
            self.matches.mobile
              ? { opacity: [0, 1], duration: 500 }
              : {
                  opacity: [0.98, 1],
                  clipPath: ["inset(0 0 100% 0)", "inset(0 0 0% 0)"],
                  duration: 680,
                },
            ABOUT_MOTION.photoStart,
          );

        timeline.play();
      };

      if ("IntersectionObserver" in window) {
        observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              playSequence();
            }
          },
          {
            rootMargin: "0px 0px -10% 0px",
            threshold: ABOUT_MOTION.observerThreshold,
          },
        );
        observer.observe(section);
      } else {
        playSequence();
      }

      const onVisibilityChange = () => {
        if (!timeline) return;
        if (document.hidden) timeline.pause();
        else if (!timeline.completed) timeline.play();
      };

      document.addEventListener("visibilitychange", onVisibilityChange);

      return () => {
        observer?.disconnect();
        document.removeEventListener("visibilitychange", onVisibilityChange);
      };
    });

    return () => {
      scope.revert();
      scope = null;
    };
  }, []);

  return null;
}
