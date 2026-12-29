import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate } from "animejs/animation";
import { onScroll } from "animejs/events";
import { createScope } from "animejs/scope";
import { createTimeline } from "animejs/timeline";
import logo from "../../../assets/favicon.svg";
import { heroIntroState } from "./heroIntroState";
import { SUPERNOVA } from "./introConfig";
import "./portfolio-intro.css";

// A single path per layer keeps the streaks off the per-frame update path.
function starTrails(count, length) {
  let path = "";
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 1; i <= count; i++) {
    const angle = i * goldenAngle;
    const radius = 38 + 465 * ((i * 0.754877666) % 1);
    const tail = length * (0.15 + 0.85 * Math.sin(i * 17) ** 4);
    const x = Math.cos(angle);
    const y = Math.sin(angle);
    path += `M${(x * radius).toFixed(2)} ${(y * radius).toFixed(2)}l${(x * tail).toFixed(2)} ${(y * tail).toFixed(2)}`;
  }
  return path;
}

export function PortfolioIntro() {
  const stage = useRef(null);
  const [playing, setPlaying] = useState(() =>
    document.documentElement.classList.contains("hero-motion-pending"),
  );

  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero) return;
    const scope = createScope({
      root: hero,
      mediaQueries: { reducedMotion: "(prefers-reduced-motion: reduce)" },
    }).add((self) => {
      if (self.matches.reducedMotion) return;
      animate(".hero-copy", {
        y: [0, -24],
        opacity: [1, 0.74],
        ease: "linear",
        autoplay: onScroll({
          target: hero,
          enter: { target: "top", container: "top" },
          leave: { target: "bottom", container: "top" },
          sync: true,
          repeat: true,
        }),
      });
    });
    return () => scope.revert();
  }, []);

  useLayoutEffect(() => {
    if (!playing) return;

    const root = document.documentElement;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finish = () => setPlaying(false);
    const { hold, collapse, pause, expansion } = SUPERNOVA;
    const compressed = hold + collapse;
    const burst = compressed + pause;
    const scope = createScope({ root: stage.current }).add(() => {
      createTimeline({ autoplay: false, onComplete: finish })
        .add(".supernova-logo", {
          opacity: [0, 1], scale: [0.92, 1], rotateY: [-26, -10],
          duration: hold, ease: "out(3)",
        }, 0)
        .add(".supernova-logo", {
          scale: [1, 0.055], rotateY: [-10, 0], filter: ["brightness(1)", "brightness(3)"],
          duration: collapse, ease: "in(3)",
        }, hold)
        .add(".supernova-dust", {
          scale: [1.25, 0.015], rotate: [-8, 0],
          duration: compressed, ease: "in(3)",
        }, 0)
        .add(".supernova-core", {
          opacity: [0, 1], scale: [0.45, 1],
          duration: 220, ease: "in(3)",
        }, compressed - 220)
        .add(".supernova-flare", {
          opacity: [0, 1], scaleX: [0.15, 1],
          duration: pause, ease: "in(2)",
        }, compressed)
        .add(".supernova-sky, .supernova-logo", { opacity: 0, duration: 55 }, burst)
        .add(".supernova-core", { scale: 5, opacity: 0, duration: 320, ease: "out(2)" }, burst)
        .add(".supernova-flare", { scaleX: 1.5, opacity: 0, duration: 440 }, burst)
        .add(".supernova-wave", {
          "--front": [0, 1], duration: expansion, ease: "out(1.55)",
        }, burst)
        .add(".supernova-dust", {
          scale: 1.6, opacity: { to: 0, ease: "in(1.5)" },
          duration: expansion, ease: "out(2)",
        }, burst)
        .add(heroIntroState, {
          reveal: [0.45, 1], energy: [0.6, 1], regularity: [0.2, 1], environment: [0.1, 1],
          duration: expansion, ease: "out(3)",
        }, burst)
        .play();
    });

    const events = new AbortController();
    const { signal } = events;
    window.addEventListener("click", finish, { signal });
    window.addEventListener("scroll", finish, { signal, passive: true });
    window.addEventListener("keydown", finish, { signal });
    motion.addEventListener("change", finish, { signal });
    if (motion.matches || !root.classList.contains("hero-motion-pending")) finish();

    return () => {
      events.abort();
      scope.revert();
      Object.assign(heroIntroState, { reveal: 1, energy: 1, regularity: 1, environment: 1 });
      clearTimeout(window.introTimeout);
      root.classList.remove("hero-motion-pending");
    };
  }, [playing]);

  if (!playing) return null;
  return (
    <div className="supernova" ref={stage} aria-hidden="true">
      <div className="supernova-wave" />
      <div className="supernova-sky" />
      <div className="supernova-dust">
        <svg viewBox="-500 -500 1000 1000" fill="none" strokeLinecap="round">
          <path d={starTrails(1450, 1)} stroke="#ffb6a1" strokeWidth="0.8" opacity="0.55" />
          <path d={starTrails(310, 17)} stroke="#ff4b39" strokeWidth="0.6" opacity="0.8" />
          <path d={starTrails(85, 6)} stroke="#fff4da" strokeWidth="1" />
        </svg>
      </div>
      <div className="supernova-logo">
        <img src={logo} alt="" />
      </div>
      <div className="supernova-core" />
      <div className="supernova-flare" />
    </div>
  );
}
