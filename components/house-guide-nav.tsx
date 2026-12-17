"use client";

import { useEffect, useState } from "react";

type Section = { id: string; label: string };

/** Section list that follows the reader: a sticky sidebar on wide screens, a scrolling chip row on phones. */
export function HouseGuideNav({ sections }: { sections: Section[] }) {
  const [active, setActive] = useState(sections[0]?.id ?? "");

  useEffect(() => {
    const targets = sections
      .map((section) => document.getElementById(section.id))
      .filter((el): el is HTMLElement => Boolean(el));
    let frame = 0;
    // The current section is the last one whose top has passed a line under the header.
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.3;
      let current = targets[0]?.id ?? "";
      for (const target of targets) {
        if (target.getBoundingClientRect().top <= line) current = target.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [sections]);

  // Keep the active chip in view on phones.
  useEffect(() => {
    const chip = document.querySelector<HTMLElement>(`.hg-nav a[data-id="${active}"]`);
    const rail = chip?.parentElement;
    if (!chip || !rail || rail.scrollWidth <= rail.clientWidth) return;
    rail.scrollTo({ left: chip.offsetLeft - 16, behavior: "smooth" });
  }, [active]);

  return (
    <nav className="hg-nav" aria-label="House guide sections">
      <p className="hg-nav-title">In this guide</p>
      <div className="hg-nav-list">
        {sections.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            data-id={section.id}
            className={section.id === active ? "is-active" : undefined}
            aria-current={section.id === active ? "location" : undefined}
          >
            {section.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

export function PrintGuideButton() {
  return (
    <button type="button" className="hg-print" onClick={() => window.print()}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5a1 1 0 0 1-1 1h-2M7 14h10v6H7z" />
      </svg>
      Print or save as PDF
    </button>
  );
}
