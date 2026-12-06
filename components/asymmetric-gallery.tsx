"use client";

import Image from "next/image";
import { useState } from "react";

const frames = [
  { key: "exterior", src: "/photos/exterior.webp", title: "The house" },
  { key: "drive", src: "/photos/exterior-drive.webp", title: "The driveway" },
  { key: "balcony", src: "/photos/balcony.webp", title: "Balcony" },
  { key: "swing", src: "/photos/balcony-swing-2.webp", title: "Swing terrace" },
  { key: "swing-side", src: "/photos/balcony-swing.webp", title: "Swing terrace" },
  { key: "sitting", src: "/photos/balcony-hall.webp", title: "Balcony sitting room" },
  { key: "living", src: "/photos/living-wide.webp", title: "Living hall" },
  { key: "living-side", src: "/photos/living.webp", title: "Living hall" },
  { key: "dining", src: "/photos/dining.webp", title: "Dining hall" },
  { key: "dining-wide", src: "/photos/dining-wide.webp", title: "Dining hall" },
  { key: "dining-basin", src: "/photos/dining-basin.webp", title: "Dining hall" },
  { key: "kitchen", src: "/photos/kitchen.webp", title: "Kitchen" },
  { key: "kitchen-wide", src: "/photos/kitchen-wide.webp", title: "Kitchen" },
  { key: "teak", src: "/photos/bedroom-teak.webp", title: "Teak bedroom" },
  { key: "teak-wide", src: "/photos/bedroom-teak-wide.webp", title: "Teak bedroom" },
  { key: "black", src: "/photos/bedroom-black.webp", title: "Black wood bedroom" },
  { key: "wardrobe", src: "/photos/bedroom-wardrobe.webp", title: "Wardrobe bedroom" },
  { key: "wardrobe-close", src: "/photos/bedroom-wardrobe-close.webp", title: "Wardrobe bedroom" },
];

export function AsymmetricGallery() {
  const [open, setOpen] = useState<(typeof frames)[number] | null>(null);

  return (
    <section className="asymmetric-gallery-section" id="gallery">
      <div className="archive">
        <div className="archive-copy">
          <p className="archive-kicker">
            <span>Visual archive</span>
            <span>Architectural perspectives</span>
          </p>
          <h2>The house, photographed as it is.</h2>
          <p>
            The front, the balcony, the halls, the kitchen, and the bedrooms.
            One house in Padamughal, Kakkanad.
          </p>
        </div>

        {frames.map((frame) => (
          <button
            key={frame.key}
            type="button"
            className="archive-frame"
            aria-label={frame.title}
            onClick={() => setOpen(frame)}
          >
            <Image
              src={frame.src}
              alt=""
              fill
              sizes="(max-width: 959px) 92vw, 40vw"
              style={{ objectFit: "cover" }}
            />
          </button>
        ))}
      </div>

      {open && (
        <div
          className="lightbox-overlay"
          onClick={() => setOpen(null)}
          role="dialog"
          aria-modal="true"
          aria-label={open.title}
        >
          <div className="lightbox-content" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setOpen(null)}
              aria-label="Close photo"
            >
              Close
            </button>
            <div className="lightbox-image-box">
              <Image
                src={open.src}
                alt={open.title}
                fill
                sizes="95vw"
                style={{ objectFit: "contain" }}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
