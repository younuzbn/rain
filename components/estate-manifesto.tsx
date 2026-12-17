import Image from "next/image";
import Link from "next/link";
import { StayIcon } from "@/components/stay-icon";

const points = [
  {
    icon: "key",
    title: "Total group privacy",
    text: "One booking at a time. The house is never shared.",
  },
  {
    icon: "home",
    title: "Traditional Kerala craft",
    text: "Clay tile, teak pillars, and Athangudi floors.",
  },
  {
    icon: "pin",
    title: "Close to the city",
    text: "About 3 km to Infopark, with the airport about 25 km away.",
  },
];

const photos = [
  {
    src: "/photos/living-wide.webp",
    alt: "The living hall at Rain Homestay, with a long sofa for the group",
    title: "Living hall",
    note: "A sofa for the whole group",
    area: "lead",
  },
  {
    src: "/photos/dining.webp",
    alt: "The dining hall at Rain Homestay, with a glass-top table",
    title: "Dining hall",
    note: "A table for the group",
    area: "dining",
  },
  {
    src: "/photos/balcony.webp",
    alt: "The curved balcony looking into the trees",
    title: "Balcony",
    note: "Looking into the trees",
    area: "balcony",
  },
];

export function EstateManifesto() {
  return (
    <section className="phil" id="sanctuary" aria-labelledby="phil-title">
      <div className="phil-inner">
        <header className="phil-head">
          <p className="sec-kicker">
            <span>The Philosophy</span>
            <span>Padamughal · Kakkanad</span>
          </p>
          <h2 id="phil-title" className="sec-title">
            The entire estate. <em>Exclusively for your group.</em>
          </h2>
          <p className="sec-lede">
            A private house in Satellite Township. Three rooms, a maid room, living halls, a kitchen, and a gated compound —
            reserved for one group at a time.
          </p>
          <Link href="/book" className="sec-btn">
            Reserve the estate
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </header>

        <div className="phil-bento">
          {photos.map((photo) => (
            <figure key={photo.src} className={`phil-photo is-${photo.area}`}>
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes={photo.area === "lead" ? "(max-width: 900px) 92vw, 58vw" : "(max-width: 900px) 46vw, 28vw"}
              />
              <figcaption>
                <strong>{photo.title}</strong>
                <span>{photo.note}</span>
              </figcaption>
            </figure>
          ))}

          <ul className="phil-points">
            {points.map((point) => (
              <li key={point.title}>
                <span className="phil-icon">
                  <StayIcon name={point.icon} />
                </span>
                <div>
                  <strong>{point.title}</strong>
                  <p>{point.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
