import { useLayoutEffect, useRef } from "react";

// Full-width announcement strip above the fixed nav. It publishes how much of
// itself is still on screen as --banner-offset so the nav can sit just below it
// and settle to the top of the viewport once the bar scrolls out of view.
export function AnnouncementBar() {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const update = () => {
      const height = ref.current?.offsetHeight ?? 0;
      root.style.setProperty(
        "--banner-offset",
        `${Math.max(0, height - window.scrollY)}px`,
      );
    };
    update();
    // The bar's height changes as fonts and styles load or the text re-wraps.
    const observer = new ResizeObserver(update);
    if (ref.current) observer.observe(ref.current);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      root.style.removeProperty("--banner-offset");
    };
  }, []);

  return (
    <div
      ref={ref}
      className="bg-brand px-gutter py-2.5 text-center text-sm text-brand-fg"
    >
      <p className="mx-auto max-w-4xl text-pretty">
        Announcing additional investment to tackle the public records crisis, plus the launch of AI video redaction.{" "}
        <a
          href="/madison-ai-secures-new-funding/"
          className="whitespace-nowrap font-semibold underline underline-offset-4"
        >
          Read more →
        </a>
      </p>
    </div>
  );
}
