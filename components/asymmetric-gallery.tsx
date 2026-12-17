"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

type Frame = { key: string; src: string; title: string; shape: "wide" | "tall" };

const frames: Frame[] = [
  { key: "exterior", src: "/photos/exterior.webp", title: "The house", shape: "wide" },
  { key: "balcony", src: "/photos/balcony.webp", title: "Balcony", shape: "tall" },
  { key: "living", src: "/photos/living-wide.webp", title: "Living hall", shape: "wide" },
  { key: "swing", src: "/photos/balcony-swing-2.webp", title: "Swing terrace", shape: "tall" },
  { key: "teak", src: "/photos/bedroom-teak.webp", title: "Teak bedroom", shape: "wide" },
  { key: "dining", src: "/photos/dining-wide.webp", title: "Dining hall", shape: "wide" },
  { key: "sitting", src: "/photos/balcony-hall.webp", title: "Balcony sitting room", shape: "tall" },
  { key: "kitchen", src: "/photos/kitchen-wide.webp", title: "Kitchen", shape: "wide" },
  { key: "black", src: "/photos/bedroom-black.webp", title: "Black wood bedroom", shape: "tall" },
  { key: "drive", src: "/photos/exterior-drive.webp", title: "The driveway", shape: "wide" },
  { key: "living-side", src: "/photos/living.webp", title: "Living hall", shape: "tall" },
  { key: "wardrobe", src: "/photos/bedroom-wardrobe.webp", title: "Wardrobe bedroom", shape: "wide" },
  { key: "swing-side", src: "/photos/balcony-swing.webp", title: "Swing terrace", shape: "wide" },
  { key: "dining-basin", src: "/photos/dining-basin.webp", title: "Dining hall", shape: "tall" },
  { key: "teak-wide", src: "/photos/bedroom-teak-wide.webp", title: "Teak bedroom", shape: "wide" },
  { key: "kitchen-side", src: "/photos/kitchen.webp", title: "Kitchen", shape: "tall" },
  { key: "dining-side", src: "/photos/dining.webp", title: "Dining hall", shape: "wide" },
  { key: "wardrobe-close", src: "/photos/bedroom-wardrobe-close.webp", title: "Wardrobe bedroom", shape: "tall" },
];

const pad = (value: number) => String(value).padStart(2, "0");

export function AsymmetricGallery() {
  const trackRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, moved: false, startX: 0, startLeft: 0 });
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });
  const [dragging, setDragging] = useState(false);
  const [open, setOpen] = useState<number | null>(null);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    const left = track.scrollLeft;
    setProgress(max > 0 ? left / max : 0);
    setEdges({ start: left <= 4, end: left >= max - 4 });

    const slides = Array.from(track.children) as HTMLElement[];
    const anchor = left + (slides[0]?.offsetLeft ?? 0) + 8;
    let index = 0;
    slides.forEach((slide, i) => {
      if (slide.offsetLeft <= anchor) index = i;
    });
    setActive(left >= max - 4 ? slides.length - 1 : index);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    track.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [measure]);

  const step = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const slides = Array.from(track.children) as HTMLElement[];
    const target = slides[Math.min(slides.length - 1, Math.max(0, active + direction))];
    if (!target) return;
    track.scrollTo({ left: target.offsetLeft - (slides[0]?.offsetLeft ?? 0), behavior: "smooth" });
  };

  // Mouse drag on desktop; touch uses native swiping.
  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0 || !trackRef.current) return;
    drag.current = { active: true, moved: false, startX: event.clientX, startLeft: trackRef.current.scrollLeft };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    const track = trackRef.current;
    if (!state.active || !track) return;
    const delta = event.clientX - state.startX;
    if (!state.moved && Math.abs(delta) > 6) {
      state.moved = true;
      setDragging(true);
      track.setPointerCapture(event.pointerId);
    }
    if (state.moved) track.scrollLeft = state.startLeft - delta;
  };

  const endDrag = () => {
    if (!drag.current.active) return;
    drag.current.active = false;
    setDragging(false);
  };

  const openFrame = (index: number) => {
    if (drag.current.moved) {
      drag.current.moved = false;
      return;
    }
    setOpen(index);
  };

  useEffect(() => {
    if (open === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
      if (event.key === "ArrowRight") setOpen((value) => (value === null ? value : (value + 1) % frames.length));
      if (event.key === "ArrowLeft")
        setOpen((value) => (value === null ? value : (value - 1 + frames.length) % frames.length));
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const touchStart = useRef(0);
  const shown = open === null ? null : frames[open];

  return (
    <section className="gal" id="gallery" aria-labelledby="gal-title">
      <div className="gal-head">
        <div className="gal-copy">
          <p className="gal-kicker">
            <span>Visual archive</span>
            <span>Architectural perspectives</span>
          </p>
          <h2 id="gal-title">
            The house, <em>photographed as it is.</em>
          </h2>
          <p className="gal-lede">
            The front, the balcony, the halls, the kitchen, and the bedrooms. One house in Padamughal, Kakkanad.
          </p>
        </div>

        <div className="gal-controls">
          <p className="gal-count" aria-live="polite">
            <strong>{pad(active + 1)}</strong>
            <span>/ {pad(frames.length)}</span>
          </p>
          <div className="gal-arrows">
            <button type="button" onClick={() => step(-1)} disabled={edges.start} aria-label="Previous photos">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <button type="button" onClick={() => step(1)} disabled={edges.end} aria-label="Next photos">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div
        ref={trackRef}
        className={`gal-track ${dragging ? "is-dragging" : ""}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
        role="region"
        aria-roledescription="carousel"
        aria-label="Photos of the house"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault();
            step(1);
          }
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            step(-1);
          }
        }}
      >
        {frames.map((frame, index) => (
          <button
            key={frame.key}
            type="button"
            className={`gal-slide is-${frame.shape}`}
            aria-label={`Open photo ${index + 1} of ${frames.length}: ${frame.title}`}
            onClick={() => openFrame(index)}
            draggable={false}
          >
            <Image
              src={frame.src}
              alt=""
              fill
              draggable={false}
              sizes={frame.shape === "wide" ? "(max-width: 700px) 86vw, 46vw" : "(max-width: 700px) 64vw, 26vw"}
              loading={index < 4 ? "eager" : "lazy"}
            />
            <span className="gal-caption">
              <small>{pad(index + 1)}</small>
              {frame.title}
            </span>
          </button>
        ))}
      </div>

      <div className="gal-foot">
        <div className="gal-progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${Math.max(0.06, progress)})` }} />
        </div>
        <p className="gal-hint">Swipe or drag to see the house</p>
      </div>

      {shown && open !== null && (
        <div
          className="gal-box"
          role="dialog"
          aria-modal="true"
          aria-label={shown.title}
          onClick={() => setOpen(null)}
          onTouchStart={(event) => {
            touchStart.current = event.touches[0].clientX;
          }}
          onTouchEnd={(event) => {
            const delta = event.changedTouches[0].clientX - touchStart.current;
            if (Math.abs(delta) < 50) return;
            setOpen((open + (delta < 0 ? 1 : -1) + frames.length) % frames.length);
          }}
        >
          <div className="gal-box-bar" onClick={(event) => event.stopPropagation()}>
            <p>
              <strong>{shown.title}</strong>
              <span>
                {pad(open + 1)} / {pad(frames.length)}
              </span>
            </p>
            <button type="button" onClick={() => setOpen(null)} aria-label="Close photo">
              Close
            </button>
          </div>
          <div className="gal-box-stage" onClick={(event) => event.stopPropagation()}>
            <Image key={shown.key} src={shown.src} alt={shown.title} fill sizes="95vw" />
          </div>
          <button
            type="button"
            className="gal-box-nav is-prev"
            aria-label="Previous photo"
            onClick={(event) => {
              event.stopPropagation();
              setOpen((open - 1 + frames.length) % frames.length);
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button
            type="button"
            className="gal-box-nav is-next"
            aria-label="Next photo"
            onClick={(event) => {
              event.stopPropagation();
              setOpen((open + 1) % frames.length);
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}
    </section>
  );
}
