"use client";

import Image from "next/image";
import { DateBar } from "@/components/date-bar";

const PHONE = "+918129730777";
const WHATSAPP_URL =
  "https://wa.me/918129730777?text=Hello%20Rain%20Homestay%2C%20I%20would%20like%20to%20check%20availability%20and%20rates%20for%20the%20entire%20home.";

const facts = [
  { label: "The house", value: "One group at a time" },
  { label: "A night", value: "₹8,000", was: "₹12,000" },
  { label: "Transfer", value: "Pickup and drop · ₹1,500" },
  { label: "Meals", value: "₹200 a person" },
];

export function BookInvite() {
  return (
    <section className="cta" id="reserve" aria-labelledby="cta-title">
      <div className="cta-card">
        <Image
          src="/photos/balcony-swing-2.webp"
          alt=""
          fill
          sizes="100vw"
          className="cta-bg"
        />
        <div className="cta-body">
          <p className="cta-kicker">Private estate · Kakkanad</p>
          <h2 id="cta-title" className="cta-title">
            Reserve the <em>entire house.</em>
          </h2>
          <p className="cta-lead">
            4,000 sq ft in Satellite Township, Padamughal. Three rooms, three bathrooms, living halls, a kitchen,
            and parking for 8–10 cars. The house is never shared.
          </p>

          <ul className="cta-facts">
            {facts.map((fact) => (
              <li key={fact.label}>
                <span>{fact.label}</span>
                <strong>
                  {"was" in fact && <s>{fact.was}</s>} {fact.value}
                </strong>
              </li>
            ))}
          </ul>

          <div className="hero-booking-dock cta-dock">
            <DateBar />
          </div>

          <div className="cta-links">
            <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="is-whatsapp">
              WhatsApp the host
            </a>
            <a href={`tel:${PHONE}`}>Call +91 81297 30777</a>
          </div>

          <p className="cta-note">Nothing is charged on this site. The host confirms every booking.</p>
        </div>
      </div>
    </section>
  );
}
