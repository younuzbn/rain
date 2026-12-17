"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { formatStayDate, StayCalendar } from "@/components/date-bar";
import { PlaceStory } from "@/components/place-story";
import { house } from "@/lib/site";
import { inr, parseEnquiry, quoteStay, rates, type EnquiryInput, type StayQuote } from "@/lib/stay";

type Picking = "arrive" | "depart";
type Receipt = { id: string; quote: StayQuote };

const facts = [
  { value: "4,000", label: "sq ft, entire home" },
  { value: "3 + 1", label: "rooms and a maid room" },
  { value: "3", label: "bathrooms" },
  { value: `${rates.maxGuests}`, label: "guests at most" },
];

const gallery = [
  { src: "/photos/living-wide.webp", alt: "The living hall" },
  { src: "/photos/balcony.webp", alt: "The curved balcony" },
  { src: "/photos/bedroom-teak.webp", alt: "A bedroom with a teak bed" },
  { src: "/photos/dining-wide.webp", alt: "The dining room" },
  { src: "/photos/kitchen-wide.webp", alt: "The kitchen" },
];

const promises = [
  "Nothing is charged on this website",
  "The host confirms your dates",
  "The house is never shared",
];

function monthStart(iso: string) {
  const [year, month] = iso.split("-").map(Number);
  return new Date(year, month - 1, 1);
}

function readInitial(params: { get: (key: string) => string | null }): EnquiryInput {
  const guestsRaw = params.get("guests") ?? "";
  const guests = Number(guestsRaw.replace("+", ""));
  const suite = params.get("suite");
  return {
    name: "",
    phone: "",
    email: "",
    arrive: params.get("arrive") ?? "",
    depart: params.get("depart") ?? "",
    guests: Number.isInteger(guests) && guests >= 1 && guests <= rates.maxGuests ? guests : 2,
    note: suite ? `Interested in: ${suite}` : "",
  };
}

export function Enquire() {
  const params = useSearchParams();
  return <StayPage key={params.toString()} initial={readInitial(params)} />;
}

function StayPage({ initial }: { initial: EnquiryInput }) {
  const [fields, setFields] = useState<EnquiryInput>(initial);
  const [open, setOpen] = useState(false);
  const [picking, setPicking] = useState<Picking>("arrive");
  const [hover, setHover] = useState("");
  const [today, setToday] = useState("");
  const [cursor, setCursor] = useState<Date | null>(null);
  const [wide, setWide] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [dock, setDock] = useState(false);
  const stayRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLElement>(null);

  const quote = useMemo(() => quoteStay(fields), [fields]);

  useEffect(() => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    setToday(`${now.getFullYear()}-${month}-${day}`);
    const focus = initial.arrive ? monthStart(initial.arrive) : new Date(now.getFullYear(), now.getMonth(), 1);
    setCursor(focus);
    const onResize = () => setWide(window.innerWidth >= 760);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [initial.arrive]);

  // The mobile dock shows only while the summary card is still below the screen.
  useEffect(() => {
    const target = summaryRef.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => {
      setDock(!entry.isIntersecting && entry.boundingClientRect.top > 0);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (popRef.current?.contains(target) || stayRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const patch = (next: Partial<EnquiryInput>) => {
    setFields((prev) => ({ ...prev, ...next }));
    setReceipt(null);
  };

  const openCalendar = (field: Picking) => {
    if (open && picking === field) {
      setOpen(false);
      return;
    }
    const focus = fields.arrive ? monthStart(fields.arrive) : cursor ?? new Date();
    setCursor(new Date(focus.getFullYear(), focus.getMonth(), 1));
    setPicking(field);
    setHover("");
    setOpen(true);
    setError("");
  };

  const chooseDay = (iso: string) => {
    if (iso < today) return;
    if (picking === "arrive" || !fields.arrive || iso <= fields.arrive) {
      setFields((prev) => ({
        ...prev,
        arrive: iso,
        depart: prev.depart && iso >= prev.depart ? "" : prev.depart,
      }));
      setPicking("depart");
      setError("");
      setReceipt(null);
      return;
    }
    patch({ depart: iso });
    setOpen(false);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = parseEnquiry(fields);
    if (!parsed.ok) {
      setError(parsed.error);
      if (parsed.error.includes("check-in")) {
        stayRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        setOpen(true);
        setPicking(fields.arrive ? "depart" : "arrive");
      }
      return;
    }
    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(parsed.value),
      });
      const payload = (await response.json()) as { id?: string; quote?: StayQuote; error?: string };
      if (!response.ok || !payload.id || !payload.quote) {
        setError(payload.error || "The request could not be priced. Try again.");
        return;
      }
      setReceipt({ id: payload.id, quote: payload.quote });
    } catch {
      setError("The request could not reach the server. Try again.");
    } finally {
      setSending(false);
    }
  };

  const message = composeMessage(fields, receipt?.quote ?? quote, receipt?.id);
  const mailto = `mailto:${house.email}?subject=${encodeURIComponent(
    `Stay request ${receipt?.id ?? ""} ${fields.arrive}`.trim(),
  )}&body=${encodeURIComponent(message)}`;
  const whatsapp = `${house.whatsapp}?text=${encodeURIComponent(message)}`;

  const rangeEnd = picking === "depart" && hover && hover > fields.arrive ? hover : fields.depart;
  const now = today ? monthStart(today) : null;
  const canGoBack = Boolean(
    cursor &&
      now &&
      (cursor.getFullYear() > now.getFullYear() ||
        (cursor.getFullYear() === now.getFullYear() && cursor.getMonth() > now.getMonth())),
  );

  const nightsText = quote.nights > 0 ? `${quote.nights} ${quote.nights === 1 ? "night" : "nights"}` : "";
  const guestsText = `${fields.guests} ${fields.guests === 1 ? "guest" : "guests"}`;

  return (
    <form className="rsv" onSubmit={submit} noValidate>
      <section className="rsv-hero">
        <Image
          src="/content-hero.webp"
          alt="Rain Homestay on a monsoon evening"
          fill
          priority
          sizes="100vw"
          className="rsv-hero-img"
        />
        <div className="rsv-hero-copy">
          <p className="rsv-eyebrow">Satellite Township · Kakkanad · Kochi</p>
          <h1>
            Reserve <em>the whole house.</em>
          </h1>
          <p className="rsv-hero-lede">
            One group at a time. A quiet, private home with an 80 ft verandah, a full kitchen, and parking for 8–10 cars.
          </p>
        </div>
        <ul className="rsv-facts">
          {facts.map((fact) => (
            <li key={fact.label}>
              <strong>{fact.value}</strong>
              <span>{fact.label}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="rsv-layout">
        <section className="rsv-step rsv-area-stay" aria-labelledby="rsv-stay-title">
          <header className="rsv-step-head">
            <span className="rsv-num">01</span>
            <div>
              <h2 id="rsv-stay-title">Your stay</h2>
              <p>Choose your dates and the size of your group.</p>
            </div>
          </header>

          <div className="rsv-dates" ref={stayRef}>
            <button
              type="button"
              className={`rsv-date ${open && picking === "arrive" ? "is-active" : ""}`}
              aria-expanded={open && picking === "arrive"}
              onClick={() => openCalendar("arrive")}
            >
              <span>Check-in</span>
              <strong className={fields.arrive ? "" : "is-empty"}>
                {fields.arrive ? formatStayDate(fields.arrive) : "Add date"}
              </strong>
            </button>
            <span className="rsv-dates-arrow" aria-hidden="true">
              {nightsText || "→"}
            </span>
            <button
              type="button"
              className={`rsv-date ${open && picking === "depart" ? "is-active" : ""}`}
              aria-expanded={open && picking === "depart"}
              onClick={() => openCalendar("depart")}
            >
              <span>Check-out</span>
              <strong className={fields.depart ? "" : "is-empty"}>
                {fields.depart ? formatStayDate(fields.depart) : "Add date"}
              </strong>
            </button>
          </div>

          <div className="rsv-guests">
            <div>
              <strong>Guests</strong>
              <span>Up to {rates.maxGuests} in the house</span>
            </div>
            <div className="rsv-stepper">
              <button
                type="button"
                aria-label="Fewer guests"
                disabled={fields.guests <= 1}
                onClick={() => patch({ guests: fields.guests - 1 })}
              >
                −
              </button>
              <output aria-live="polite">{fields.guests}</output>
              <button
                type="button"
                aria-label="More guests"
                disabled={fields.guests >= rates.maxGuests}
                onClick={() => patch({ guests: fields.guests + 1 })}
              >
                +
              </button>
            </div>
          </div>
        </section>

        <section className="rsv-step rsv-area-details" aria-labelledby="rsv-details-title">
          <header className="rsv-step-head">
            <span className="rsv-num">02</span>
            <div>
              <h2 id="rsv-details-title">Your details</h2>
              <p>The host replies on WhatsApp or email to confirm.</p>
            </div>
          </header>

          <div className="rsv-fields">
            <label className="rsv-field">
              <span>Full name</span>
              <input
                required
                autoComplete="name"
                placeholder="As on your ID"
                value={fields.name}
                onChange={(event) => patch({ name: event.target.value })}
              />
            </label>
            <label className="rsv-field">
              <span>Phone or WhatsApp</span>
              <input
                required
                type="tel"
                autoComplete="tel"
                placeholder="+91"
                value={fields.phone}
                onChange={(event) => patch({ phone: event.target.value })}
              />
            </label>
            <label className="rsv-field rsv-field-wide">
              <span>Email</span>
              <input
                required
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={fields.email}
                onChange={(event) => patch({ email: event.target.value })}
              />
            </label>
            <label className="rsv-field rsv-field-wide">
              <span>
                Message to the host <em>optional</em>
              </span>
              <textarea
                rows={4}
                placeholder="Arrival time, the occasion, anything the host should know"
                value={fields.note}
                onChange={(event) => patch({ note: event.target.value })}
              />
            </label>
          </div>
        </section>

        <aside className="rsv-area-summary" ref={summaryRef} id="rsv-summary">
          <div className="rsv-card">
            <div className="rsv-card-top">
              <figure>
                <Image src="/photos/living-wide.webp" alt="" fill sizes="96px" />
              </figure>
              <div>
                <p className="rsv-card-kicker">Entire home</p>
                <h3>Rain Homestay</h3>
                <p>Kakkanad, Kochi</p>
              </div>
            </div>

            <p className="rsv-price">
              <strong>{inr(rates.nightly)}</strong>
              <span>a night · the whole house</span>
            </p>

            <dl className="rsv-trip">
              <div>
                <dt>Dates</dt>
                <dd>
                  {fields.arrive && fields.depart
                    ? `${formatStayDate(fields.arrive, false)} – ${formatStayDate(fields.depart, false)}`
                    : "Not chosen"}
                </dd>
              </div>
              <div>
                <dt>Guests</dt>
                <dd>{guestsText}</dd>
              </div>
            </dl>

            {quote.nights > 0 ? (
              <dl className="rsv-bill">
                {quote.lines.map((line) => (
                  <div key={line.label}>
                    <dt>{line.label}</dt>
                    <dd>{inr(line.amount)}</dd>
                  </div>
                ))}
                <div className="is-total">
                  <dt>Total</dt>
                  <dd>{inr(quote.total)}</dd>
                </div>
              </dl>
            ) : (
              <p className="rsv-wait">Add a check-in and check-out to see the total.</p>
            )}

            {error && (
              <p className="rsv-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="rsv-submit" disabled={sending}>
              {sending ? "Checking the total…" : "Request to book"}
            </button>
            <p className="rsv-fine">You won&apos;t be charged yet.</p>

            {receipt && (
              <div className="rsv-receipt" role="status">
                <p className="rsv-receipt-id">Request {receipt.id}</p>
                <p>
                  Total {inr(receipt.quote.total)} for {receipt.quote.nights}{" "}
                  {receipt.quote.nights === 1 ? "night" : "nights"}. Send it to the host to hold the dates.
                </p>
                <div>
                  <a href={whatsapp} target="_blank" rel="noreferrer" className="is-primary">
                    WhatsApp the host
                  </a>
                  <a href={mailto}>Send by email</a>
                </div>
              </div>
            )}
          </div>

          <ul className="rsv-promises">
            {promises.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </aside>

        <section className="rsv-area-house" aria-labelledby="rsv-house-title">
          <header className="rsv-house-head">
            <p className="rsv-eyebrow is-dark">The house</p>
            <h2 id="rsv-house-title">
              What you are <em>booking.</em>
            </h2>
          </header>
          <div className="rsv-gallery">
            {gallery.map((photo, index) => (
              <figure key={photo.src}>
                <Image src={photo.src} alt={photo.alt} fill sizes={index === 0 ? "(max-width: 760px) 100vw, 40vw" : "20vw"} />
              </figure>
            ))}
          </div>
          <PlaceStory showRates={false} />
        </section>
      </div>

      <div className={`rsv-dock ${dock ? "is-shown" : ""}`} aria-hidden={!dock}>
        <p>
          <strong>{quote.nights > 0 ? inr(quote.total) : inr(rates.nightly)}</strong>
          <span>{quote.nights > 0 ? `${nightsText} · ${guestsText}` : "a night · whole house"}</span>
        </p>
        <button
          type="button"
          tabIndex={dock ? 0 : -1}
          onClick={() => summaryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
        >
          Review request
        </button>
      </div>

      {open && cursor && today && (
        <StayCalendar
          popRef={popRef}
          anchor={stayRef.current}
          cursor={cursor}
          months={wide ? 2 : 1}
          arrive={fields.arrive}
          depart={fields.depart}
          rangeEnd={rangeEnd}
          today={today}
          picking={picking}
          canGoBack={canGoBack}
          onPrev={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
          onNext={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
          onPick={chooseDay}
          onHover={setHover}
          onClear={() => {
            patch({ arrive: "", depart: "" });
            setPicking("arrive");
            setHover("");
          }}
        />
      )}
    </form>
  );
}

function composeMessage(fields: EnquiryInput, quote: StayQuote, id?: string) {
  const lines = [
    id ? `Rain Homestay request ${id}` : "Rain Homestay stay request",
    "Entire home, Satellite Township, Padamughal, Kakkanad",
    "",
    `Name: ${fields.name || "Guest"}`,
    `Phone: ${fields.phone || "Not added"}`,
    `Email: ${fields.email || "Not added"}`,
    `Check-in: ${fields.arrive ? formatStayDate(fields.arrive) : "Not chosen"}`,
    `Check-out: ${fields.depart ? formatStayDate(fields.depart) : "Not chosen"}`,
    `Guests: ${fields.guests}`,
    "",
    ...quote.lines.map((line) => `${line.label}: ${inr(line.amount)}`),
    quote.nights > 0 ? `Total: ${inr(quote.total)}` : "Total: add dates",
    "",
    fields.note.trim() ? `Note: ${fields.note.trim()}` : "",
    "Please confirm whether the house is free. Nothing has been paid on the website.",
  ];
  return lines.filter((line) => line !== "").join("\n");
}
