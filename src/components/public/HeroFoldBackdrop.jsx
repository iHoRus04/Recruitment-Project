import { useEffect, useRef } from "react";

function HeroFoldBackdrop({ containerRef, variant = "hero" }) {
  const layerARef = useRef(null);
  const layerBRef = useRef(null);

  useEffect(() => {
    const container = containerRef?.current;
    if (!container || typeof window === "undefined") return undefined;

    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    );
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!finePointer.matches || reducedMotion.matches) {
      return undefined;
    }

    let rafId = null;
    let targetX = 0;
    let targetY = 0;

    const applyTransform = () => {
      rafId = null;
      if (layerARef.current) {
        layerARef.current.style.transform = `translate3d(${(targetX * 14).toFixed(2)}px, ${(targetY * 10).toFixed(2)}px, 0)`;
      }
      if (layerBRef.current) {
        layerBRef.current.style.transform = `translate3d(${(targetX * -18).toFixed(2)}px, ${(targetY * -12).toFixed(2)}px, 0)`;
      }
    };

    const handlePointerMove = (event) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyTransform);
      }
    };

    const handlePointerLeave = () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyTransform);
      }
    };

    container.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    container.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [containerRef]);

  return (
    <svg
      className={`ed-hero__fold ed-fold-reveal${variant === "hero" ? " ed-fold-interactive" : ""}`}
      viewBox="0 0 1440 520"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <g ref={layerARef} className="ed-fold-plane">
        <polygon points="-40,-20 460,540 -40,540" fill="rgba(255,255,255,0.10)" />
        <polygon
          points="440,-20 980,540 440,540"
          fill="rgba(11,12,16,0.15)"
        />
        <line
          x1="440"
          y1="-20"
          x2="440"
          y2="540"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1"
        />
      </g>
      <g ref={layerBRef} className="ed-fold-plane">
        <polygon
          points="900,-20 1480,-20 1480,540"
          fill="rgba(124,134,245,0.24)"
        />
        <polygon
          points="1080,-20 1480,360 940,540"
          fill="rgba(255,255,255,0.07)"
        />
        <line
          x1="980"
          y1="-20"
          x2="980"
          y2="540"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1"
        />
      </g>
    </svg>
  );
}

export default HeroFoldBackdrop;
