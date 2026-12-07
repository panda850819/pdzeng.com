"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const motionOk = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Motion() {
  const pathname = usePathname();

  // smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync
  useEffect(() => {
    if (!motionOk()) return;
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ lerp: 0.1 });
    window.__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      window.__lenis = undefined;
    };
  }, []);

  useEffect(() => {
    if (!motionOk()) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // signatures write themselves once they enter the viewport
      document.querySelectorAll<SVGSVGElement>(".sig").forEach((svg) => {
        const tl = gsap
          .timeline({ paused: true })
          .fromTo(svg.querySelector(".sig-reveal"), { attr: { width: 0 } }, { attr: { width: 760 }, ease: "power2.inOut", duration: 1.1 })
          .fromTo(svg.querySelector(".sig-swash"), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "power1.out", duration: 0.35 });
        ScrollTrigger.create({ trigger: svg, start: "top 85%", once: true, onEnter: () => void tl.play() });
      });
    });

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);

    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, [pathname]);

  return null;
}
