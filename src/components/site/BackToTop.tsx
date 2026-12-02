import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";

const SHOW_AFTER_PX = 600;

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > SHOW_AFTER_PX);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    // The button hides at the top, so hand keyboard focus to the logo link.
    document.querySelector<HTMLElement>('header a[href="/"]')?.focus({ preventScroll: true });
  };

  return (
    <button
      type="button"
      aria-label="Back to top"
      title="Back to top"
      onClick={scrollToTop}
      className={`group fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-40 flex size-12 cursor-pointer items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg ring-2 ring-background transition-[opacity,translate,visibility,background-color] duration-300 hover:bg-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary active:bg-navy-deep motion-reduce:transition-none print:hidden ${
        visible ? "visible translate-y-0 opacity-100" : "invisible translate-y-3 opacity-0"
      }`}
    >
      <ArrowUp
        className="size-5 transition-transform group-hover:-translate-y-0.5 motion-reduce:transition-none"
        aria-hidden
      />
    </button>
  );
}
