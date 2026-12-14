import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { followScrollLock } from "@/lib/scroll-lock";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

gsap.registerPlugin(ScrollTrigger);

export function startSmoothScrollOnGsapTicker() {
  const lenis = new Lenis({ lerp: 0.1 });
  window.__lenis = lenis;
  lenis.on("scroll", ScrollTrigger.update);
  const unfollowScrollLock = followScrollLock((locked) => (locked ? lenis.stop() : lenis.start()));
  const raf = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  return () => {
    unfollowScrollLock();
    gsap.ticker.remove(raf);
    lenis.destroy();
    window.__lenis = undefined;
  };
}

export function revealSignaturesOnScroll() {
  const ctx = gsap.context(() => {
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
}
