import { useEffect, useRef } from "react";
import {
  BACKGROUND_SECTION_IDS,
  getSectionProgress,
} from "./backgroundState";
import { heroIntroState } from "../portfolio-intro/heroIntroState";
import "./site-background.css";

export function SiteBackground() {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const visual = document.querySelector(".hero-visual");
    if (!root || !canvas || !visual) return undefined;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    let disposed = false;
    let staticCurves = null;
    let reducedMotion = reducedMotionQuery.matches;
    let scene = null;
    let frame = 0;
    let lastRenderAt = 0;
    let sectionCenters = [];
    let layoutDirty = true;
    let scrollDirty = true;
    let layoutObserver = null;
    let themeObserver = null;

    const mobileQuery = window.matchMedia("(max-width: 640px)");
    const finePointerQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    );

    const measureLayout = () => {
      const { left, top, width, height } = visual.getBoundingClientRect();
      scene.resize(window.innerWidth, window.innerHeight, {
        left,
        top: top + window.scrollY,
        width,
        height,
      });
      sectionCenters = BACKGROUND_SECTION_IDS.map((id) =>
        document.getElementById(id),
      )
        .filter(Boolean)
        .map((section) => {
          const rect = section.getBoundingClientRect();
          return rect.top + window.scrollY + rect.height * 0.5;
        });
      layoutDirty = false;
      scrollDirty = true;
    };

    const updateScrollProgress = () => {
      scene.setScrollProgress(
        getSectionProgress(
          sectionCenters,
          window.scrollY,
          window.innerHeight,
        ),
      );
      scrollDirty = false;
    };

    const requestFrame = () => {
      if (!frame && !disposed && !document.hidden) {
        frame = window.requestAnimationFrame(renderFrame);
      }
    };

    function renderFrame(timestamp) {
      frame = 0;
      if (disposed || !scene || document.hidden) return;

      const minimumFrameTime = !reducedMotion && mobileQuery.matches ? 1000 / 30 : 0;
      if (lastRenderAt && timestamp - lastRenderAt < minimumFrameTime) {
        requestFrame();
        return;
      }

      if (layoutDirty) measureLayout();
      if (scrollDirty) updateScrollProgress();

      const delta = lastRenderAt
        ? Math.min((timestamp - lastRenderAt) / 1000, 0.08)
        : 1 / 60;
      lastRenderAt = timestamp;
      scene.render(timestamp / 1000, delta);
      if (!reducedMotion) requestFrame();
    }

    const onScroll = () => {
      scrollDirty = true;
      requestFrame();
    };
    const onResize = () => {
      layoutDirty = true;
      requestFrame();
    };
    const onPointerMove = (event) => {
      if (reducedMotion) return;
      scene?.setPointer(
        (event.clientX / window.innerWidth) * 2 - 1,
        (event.clientY / window.innerHeight) * 2 - 1,
      );
    };
    const onVisibilityChange = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(frame);
        frame = 0;
        return;
      }
      lastRenderAt = 0;
      requestFrame();
    };
    const onReducedMotionChange = (event) => {
      reducedMotion = event.matches;
      scene?.setReducedMotion(reducedMotion);
      scrollDirty = true;
      lastRenderAt = 0;
      requestFrame();
    };

    const removeSceneListeners = () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotionQuery.removeEventListener?.(
        "change",
        onReducedMotionChange,
      );
      layoutObserver?.disconnect();
      themeObserver?.disconnect();
    };

    const start = async () => {
      try {
        const { createSiteBackground, createStaticCurves } = await import(
          "./createSiteBackground"
        );
        if (disposed) return;

        scene = createSiteBackground(canvas, {
          isMobile: mobileQuery.matches,
          introState: heroIntroState,
          reducedMotion,
        });
        if (!scene) {
          staticCurves = createStaticCurves();
          if (staticCurves) visual.append(staticCurves);
          return;
        }
        scene.setTheme(document.body.classList.contains("light"));

        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onResize, { passive: true });
        document.addEventListener("visibilitychange", onVisibilityChange);
        reducedMotionQuery.addEventListener?.(
          "change",
          onReducedMotionChange,
        );
        if (finePointerQuery.matches) {
          window.addEventListener("pointermove", onPointerMove, {
            passive: true,
          });
        }

        const main = document.getElementById("main");
        if (main && "ResizeObserver" in window) {
          layoutObserver = new ResizeObserver(onResize);
          layoutObserver.observe(main);
          layoutObserver.observe(visual);
        }

        themeObserver = new MutationObserver(() => {
          scene?.setTheme(document.body.classList.contains("light"));
          requestFrame();
        });
        themeObserver.observe(document.body, {
          attributes: true,
          attributeFilter: ["class"],
        });

        root.dataset.mode = "webgl";
        requestFrame();
      } catch (error) {
        console.error("Unable to initialise the site background.", error);
        root.dataset.mode = "fallback";
        removeSceneListeners();
        scene?.dispose();
        scene = null;
      }
    };

    start();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      removeSceneListeners();
      scene?.dispose();
      staticCurves?.remove();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="site-background"
      data-mode="fallback"
      aria-hidden="true"
    >
      <div className="site-background__fallback" />
      <canvas ref={canvasRef} className="site-background__canvas" />
      <div className="site-background__vignette" />
    </div>
  );
}
