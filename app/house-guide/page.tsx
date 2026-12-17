import type { Metadata } from "next";
import Link from "next/link";
import { HouseGuideNav, PrintGuideButton } from "@/components/house-guide-nav";
import {
  checkout,
  emergencyNumbers,
  kitchen,
  localHelp,
  notice,
  resources,
  rules,
  safety,
  sections,
  welcome,
  type GuideIcon,
} from "@/lib/house-guide";
import { house } from "@/lib/site";
import "./guide.css";

export const metadata: Metadata = {
  title: "House guide and rules — Rain Homestay",
  description:
    "Everything to know before and during your stay at Rain Homestay in Kakkanad: house rules, kitchen, safety, emergency numbers and check-out.",
  alternates: { canonical: "/house-guide" },
};

const icons: Record<GuideIcon, string> = {
  clock: "M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z",
  people: "M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM21 19v-1a4 4 0 0 0-3-3.87M16 4.13a3 3 0 0 1 0 5.75",
  moon: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z",
  smoke: "M3 15h13v3H3zM19 15v3M22 15v3M18 11c0-2-2-2-2-4s1-2 1-3M21 11c0-2-2-2-2-4",
  sparkle: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z",
  chair: "M6 11V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v6M4 11h16v4H4zM6 15v5M18 15v5",
  paw: "M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM16 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM19 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM12 13c-3 0-5 3-5 5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2c0-2-2-5-5-5z",
  kitchen: "M4 3v8a3 3 0 0 0 6 0V3M7 3v18M17 3c-2 0-3 3-3 7h3v11",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
  car: "M5 16h14M6 16l1.5-5h9L18 16M5 16v3h2v-3M17 16v3h2v-3M7.5 13.5h.01M16.5 13.5h.01",
  map: "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14",
  food: "M3 11h18a9 9 0 0 1-18 0zM12 4v3M8 5v2M16 5v2",
  bag: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2",
  pill: "M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7zM7 10l7 7",
};

function Icon({ name }: { name: GuideIcon }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="hg-icon">
      <path d={icons[name]} />
    </svg>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="hg-list">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export default function HouseGuidePage() {
  return (
    <main id="content" className="hg">
      <header className="hg-hero">
        <div className="hg-hero-inner">
          <p className="hg-kicker">{house.name} · House guide</p>
          <h1>
            Welcome home.
            <span> Everything to know for your stay.</span>
          </h1>
          {welcome.map((line) => (
            <p key={line} className="hg-lead">
              {line}
            </p>
          ))}
          <div className="hg-hero-actions">
            <a href={`${house.whatsapp}?text=${encodeURIComponent("Hello, I have a question about my stay at Rain Homestay.")}`} target="_blank" rel="noreferrer" className="hg-cta">
              Message the host
            </a>
            <PrintGuideButton />
          </div>
        </div>
      </header>

      <div className="hg-layout">
        <HouseGuideNav sections={sections} />

        <div className="hg-content">
          <section id="at-a-glance" className="hg-section" aria-labelledby="hg-glance">
            <h2 id="hg-glance">Your stay at a glance</h2>
            <dl className="hg-glance">
              <div>
                <dt>Address</dt>
                <dd>
                  <a href={house.maps} target="_blank" rel="noreferrer">
                    {house.address}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Host</dt>
                <dd>
                  <a href={`tel:${house.phoneTel}`}>{house.phone}</a>
                  <a href={`mailto:${house.email}`}>{house.email}</a>
                </dd>
              </div>
              <div>
                <dt>Check-in and check-out</dt>
                <dd>At the times the host confirms with your booking.</dd>
              </div>
              <div>
                <dt>Wi-Fi</dt>
                <dd>The network name and password are shared with you at check-in.</dd>
              </div>
            </dl>
            <p className="hg-note">
              Need help with an appliance, or anything else during your stay? Call or WhatsApp the host at{" "}
              <a href={`tel:${house.phoneTel}`}>{house.phone}</a>.
            </p>
          </section>

          <section id="house-rules" className="hg-section" aria-labelledby="hg-rules">
            <h2 id="hg-rules">House rules</h2>
            <p className="hg-intro">A few simple requests, so the stay is pleasant for you, for the neighbours, and for the next group.</p>
            <div className="hg-rules">
              {rules.map((group, index) => (
                <article key={group.id} className="hg-rule">
                  <header>
                    <span className="hg-rule-icon">
                      <Icon name={group.icon} />
                    </span>
                    <span className="hg-rule-num">{String(index + 1).padStart(2, "0")}</span>
                  </header>
                  <h3>{group.title}</h3>
                  <List items={group.items} />
                </article>
              ))}
            </div>
          </section>

          <section id="kitchen" className="hg-section hg-split" aria-labelledby="hg-kitchen">
            <div className="hg-split-head">
              <span className="hg-rule-icon">
                <Icon name="kitchen" />
              </span>
              <h2 id="hg-kitchen">Kitchen</h2>
            </div>
            <List items={kitchen} />
          </section>

          <section id="power-water" className="hg-section hg-split" aria-labelledby="hg-power">
            <div className="hg-split-head">
              <span className="hg-rule-icon">
                <Icon name="bolt" />
              </span>
              <h2 id="hg-power">Power, water and waste</h2>
            </div>
            <List items={resources} />
          </section>

          <section id="safety" className="hg-section" aria-labelledby="hg-safety">
            <div className="hg-split-head">
              <span className="hg-rule-icon">
                <Icon name="shield" />
              </span>
              <h2 id="hg-safety">Safety and security</h2>
            </div>
            <List items={safety} />
            <div className="hg-emergency" role="group" aria-label="Emergency numbers">
              <p>Emergency numbers</p>
              <div>
                {emergencyNumbers.map((item) => (
                  <a key={item.number} href={`tel:${item.number}`}>
                    <strong>{item.number}</strong>
                    <span>{item.label}</span>
                  </a>
                ))}
                <a href={`tel:${house.phoneTel}`} className="is-host">
                  <strong>{house.phone}</strong>
                  <span>Host</span>
                </a>
              </div>
            </div>
          </section>

          <section id="local-help" className="hg-section" aria-labelledby="hg-local">
            <h2 id="hg-local">Local help</h2>
            <p className="hg-intro">The host is happy to help you with any of these. Just ask.</p>
            <ul className="hg-help">
              {localHelp.map((item) => (
                <li key={item.text}>
                  <Icon name={item.icon} />
                  {item.text}
                </li>
              ))}
            </ul>
          </section>

          <section id="check-out" className="hg-section" aria-labelledby="hg-checkout">
            <h2 id="hg-checkout">Before you leave</h2>
            <p className="hg-intro">Please keep to the agreed check-out time. A quick checklist:</p>
            <ol className="hg-steps">
              {checkout.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>

          <aside className="hg-notice" aria-label="Important notice">
            <p className="hg-notice-title">Important</p>
            {notice.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </aside>

          <footer className="hg-thanks">
            <h2>Thank you.</h2>
            <p>
              We hope you enjoy your stay, feel at home, and leave with wonderful memories. If you did, an honest review on the platform you
              booked through means a great deal to us. We look forward to welcoming you again.
            </p>
            <p className="hg-sign">Warm regards, the {house.name} team</p>
            <Link href="/book" className="hg-cta is-dark">
              Book your next stay
            </Link>
          </footer>
        </div>
      </div>
    </main>
  );
}
