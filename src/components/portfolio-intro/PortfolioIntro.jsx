import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate } from "animejs/animation";
import { onScroll } from "animejs/events";
import { createScope } from "animejs/scope";
import { createTimeline } from "animejs/timeline";
import { createParticles, logoOutline, particlePaths, shockFilaments } from "./supernova";
import { heroIntroState } from "./heroIntroState";
import { SUPERNOVA } from "./introConfig";
import "./portfolio-intro.css";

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
    const particles = createParticles(window.matchMedia("(max-width: 640px)").matches);
    const trails = stage.current.querySelectorAll(".supernova-trails path");
    const surface = stage.current.querySelector(".supernova-surface");
    const shock = stage.current.querySelector(".supernova-shock");
    const wave = stage.current.querySelector(".supernova-wave");
    const shockwave = { front: 0 };
    const render = ({ currentTime }) => {
      const paths = particlePaths(particles, currentTime / burst, (currentTime - burst) / expansion);
      trails.forEach((path, i) => path.setAttribute("d", paths[i]));
      if (currentTime >= burst) {
        wave.style.setProperty("--front", shockwave.front);
        shock.setAttribute("d", shockFilaments(shockwave.front));
      } else if (currentTime > hold && currentTime < compressed) {
        const squeeze = (currentTime - hold) / collapse;
        const pressure = Math.sin(Math.PI * squeeze ** 1.2);
        surface.setAttribute("d", logoOutline(pressure, currentTime / 1000));
      }
    };

    render({ currentTime: 0 });
    const scope = createScope({ root: stage.current }).add(() => {
      createTimeline({ autoplay: false, onRender: render, onComplete: finish })
        .add(".supernova-logo", {
          scale: [0.86, 1], rotateY: [-26, -7], rotateZ: [-8, 0],
          duration: hold, ease: "out(3)",
        }, 0)
        .add(".supernova-logo", {
          scale: [1, 1.085, 0.055], rotateY: [-7, 12, 0], rotateZ: [0, -5, 19],
          filter: ["brightness(1)", "brightness(2.8)"],
          duration: collapse, ease: "in(2)",
        }, hold)
        .add(".supernova-letters", {
          scale: [1, 0.1], rotate: [0, -24], opacity: [1, 0],
          duration: collapse * 0.85, ease: "in(2.4)",
        }, hold)
        .add(".supernova-core", {
          opacity: [0, 1], scale: [0.45, 1.65],
          duration: collapse * 0.6, ease: "in(3)",
        }, hold + collapse * 0.4)
        .add(".supernova-core", {
          scale: [1.65, 0.65], duration: pause, ease: "inOut(2)",
        }, compressed)
        .add(".supernova-flare", {
          opacity: [0, 1], scaleX: [0.15, 1],
          duration: pause, ease: "in(2)",
        }, compressed)
        .add(".supernova-sky, .supernova-logo", { opacity: 0, duration: 55 }, burst)
        .add(".supernova-core", {
          scale: 6, opacity: { to: 0, ease: "in(1.5)" }, duration: 285, ease: "out(3)",
        }, burst)
        .add(".supernova-flare", { scaleX: 1.5, opacity: 0, duration: 440 }, burst)
        .add(shockwave, {
          front: 1, duration: expansion, ease: "out(1.55)",
        }, burst)
        .add(".supernova-dust", {
          opacity: [1, 0], duration: expansion, ease: "in(2)",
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
      <svg className="supernova-dust" viewBox="-500 -500 1000 1000" fill="none" strokeLinecap="round">
        <g className="supernova-trails">
          <path stroke="#ffa57d" strokeWidth="0.68" opacity="0.6" />
          <path stroke="#ff4a30" strokeWidth="1.1" />
          <path stroke="#fff7dc" strokeWidth="1.25" />
        </g>
        <path className="supernova-shock" stroke="#ffac75" strokeWidth="1.1" opacity="0.85" />
      </svg>
      <svg className="supernova-logo" viewBox="-60 -60 120 120">
        <defs>
          <linearGradient id="ls-metal" x1="0" y1="0" x2="0.7" y2="1">
            <stop stopColor="#ff8873" />
            <stop offset="0.33" stopColor="#e53634" />
            <stop offset="0.77" stopColor="#b41524" />
            <stop offset="1" stopColor="#720a1d" />
          </linearGradient>
        </defs>
        <path className="supernova-surface" d={logoOutline(0, 0)} fill="url(#ls-metal)" stroke="#ff9780" strokeWidth="1.15" />
        <text className="supernova-letters" textAnchor="middle" y="16" fill="white">LS</text>
      </svg>
      <div className="supernova-core" />
      <div className="supernova-flare" />
    </div>
  );
}
