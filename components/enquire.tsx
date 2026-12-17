"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { BookingConfirmation, type Confirmation } from "@/components/booking-confirmation";
import { formatStayDate, StayCalendar } from "@/components/date-bar";
import { PlaceStory } from "@/components/place-story";
import { StayIcon } from "@/components/stay-icon";
import { lastDepartFor, rangeIsFree, refreshUnavailable, useUnavailable } from "@/lib/availability";
import { house } from "@/lib/site";
import { inr, parseEnquiry, quoteStay, rates, type EnquiryInput, type StayQuote, inrLine } from "@/lib/stay";

type Picking = "arrive" | "depart";

const facts = [
  { value: "4,100", label: "sq ft, entire home" },
  { value: "3", label: "air-conditioned rooms" },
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
    groupEvent: false,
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
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [dock, setDock] = useState(false);
  const stayRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLElement>(null);

  const quote = useMemo(() => quoteStay(fields), [fields]);
  const unavailable = useUnavailable();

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
      if (unavailable.has(iso)) return;
      setFields((prev) => ({
        ...prev,
        arrive: iso,
        depart: prev.depart && iso >= prev.depart ? "" : prev.depart,
      }));
      setPicking("depart");
      setError("");
      return;
    }
    const limit = lastDepartFor(fields.arrive, unavailable);
    if (limit && iso > limit) return;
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
    if (!rangeIsFree(parsed.value.arrive, parsed.value.depart, unavailable)) {
      setError("Some of those nights are already booked. Choose other dates.");
      stayRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      setOpen(true);
      setPicking("arrive");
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
      const payload = (await response.json()) as {
        id?: string;
        quote?: StayQuote;
        error?: string;
        stored?: boolean;
      };
      if (response.status === 409) refreshUnavailable();
      if (!response.ok || !payload.id || !payload.quote) {
        setError(payload.error || "The request could not be sent. Try again.");
        return;
      }
      const sent = parsed.value;
      const text = composeMessage(sent, payload.quote, payload.id);
      setConfirmation({
        id: payload.id,
        stored: payload.stored !== false,
        name: sent.name,
        arrive: sent.arrive,
        depart: sent.depart,
        guests: sent.guests,
        nights: payload.quote.nights,
        total: payload.quote.total,
        whatsapp: `${house.whatsapp}?text=${encodeURIComponent(text)}`,
        mailto: `mailto:${house.email}?subject=${encodeURIComponent(`Stay request ${payload.id}`)}&body=${encodeURIComponent(text)}`,
      });
      // Start the next request from a clean form.
      setFields({ name: "", phone: "", email: "", arrive: "", depart: "", guests: 2, note: "", groupEvent: false });
      setOpen(false);
      setPicking("arrive");
      setHover("");
      refreshUnavailable();
    } catch {
      setError("The request could not reach the server. Try again.");
    } finally {
      setSending(false);
    }
  };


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
      {confirmation && <BookingConfirmation confirmation={confirmation} onClose={() => setConfirmation(null)} />}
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
            One group at a time. A quiet, private home with a 360 sq ft verandah, a full kitchen, and parking for 8–10 cars.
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

      <div className="rsv-flow">
        <header className="rsv-intro">
          <h2>Request to book</h2>
          <p>Choose your dates, tell the host who is coming, and send the request. It takes a minute.</p>
        </header>
        <section className="rsv-sec" aria-labelledby="rsv-trip-title">
          <h2 id="rsv-trip-title">Your trip</h2>

          <div className="rsv-row" ref={stayRef}>
            <div>
              <h3>Dates</h3>
              <p className={fields.arrive && fields.depart ? "" : "is-empty"}>
                {fields.arrive && fields.depart
                  ? `${formatStayDate(fields.arrive, false)} – ${formatStayDate(fields.depart, false)} · ${nightsText}`
                  : fields.arrive
                    ? `${formatStayDate(fields.arrive, false)} – add check-out`
                    : "Add your check-in and check-out"}
              </p>
            </div>
            <button
              type="button"
              className="rsv-link"
              aria-expanded={open}
              onClick={() => openCalendar(fields.arrive && !fields.depart ? "depart" : "arrive")}
            >
              {fields.arrive ? "Edit" : "Add"}
            </button>
          </div>

          <div className="rsv-row">
            <div>
              <h3>Guests</h3>
              <p>
                {guestsText} · up to {rates.maxGuests}
              </p>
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

        <section className="rsv-sec" aria-labelledby="rsv-details-title">
          <h2 id="rsv-details-title">Your details</h2>
          <p className="rsv-sec-note">The host replies on WhatsApp or email to confirm.</p>

          <div className="rsv-fields">
            <label className="rsv-field">
              <span>Full name</span>
              <input
                required
                autoComplete="name"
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
                value={fields.phone}
                onChange={(event) => patch({ phone: event.target.value })}
              />
            </label>
            <label className="rsv-field">
              <span>
                Email <em>optional</em>
              </span>
              <input
                type="email"
                autoComplete="email"
                value={fields.email}
                onChange={(event) => patch({ email: event.target.value })}
              />
            </label>
          </div>

          <label className="rsv-message">
            <span>
              Message to the host <em>optional</em>
            </span>
            <textarea
              rows={3}
              placeholder="Arrival time, the occasion, anything the host should know"
              value={fields.note}
              onChange={(event) => patch({ note: event.target.value })}
            />
          </label>

          <label className="rsv-event">
            <input
              type="checkbox"
              checked={fields.groupEvent}
              onChange={(event) => patch({ groupEvent: event.target.checked })}
            />
            <span>
              <strong>Booking for a group event?</strong>
              <small>Group events need a refundable deposit of {inr(rates.eventDeposit)}.</small>
            </span>
          </label>
          <p className="rsv-rule">Bachelor parties are not allowed.</p>
        </section>

        <aside className="rsv-aside" ref={summaryRef} id="rsv-summary" aria-labelledby="rsv-price-title">
          <div className="rsv-summary">
            <div className="rsv-listing">
              <figure>
                <Image src="/photos/living-wide.webp" alt="" fill sizes="120px" />
              </figure>
              <div>
                <p className="rsv-listing-kicker">Entire home</p>
                <h3>Rain Homestay</h3>
                <p>Kakkanad, Kochi</p>
              </div>
            </div>

            <ul className="rsv-specs">
              <li>
                <strong>3</strong>
                <span>rooms</span>
              </li>
              <li>
                <strong>3</strong>
                <span>baths</span>
              </li>
              <li>
                <strong>{rates.maxGuests}</strong>
                <span>guests max</span>
              </li>
            </ul>

            <div className="rsv-price-block">
              <h2 id="rsv-price-title">Price details</h2>
              {quote.nights > 0 ? (
                <dl className="rsv-bill">
                  {quote.lines.map((line) => (
                    <div key={line.label} className={line.discount ? "is-discount" : undefined}>
                      <dt>{line.label}</dt>
                      <dd>{inrLine(line.amount)}</dd>
                    </div>
                  ))}
                  <div className="is-total">
                    <dt>Total (INR)</dt>
                    <dd>{inr(quote.total)}</dd>
                  </div>
                </dl>
              ) : (
                <p className="rsv-price-empty">
                  <strong>
                    <s>{inr(rates.listNightly)}</s> {inr(rates.nightly)}
                  </strong>
                  <span>a night for the whole house. Add your dates to see the total.</span>
                </p>
              )}
            </div>

            <ul className="rsv-assure">
              <li>
                <StayIcon name="check" />
                Nothing is charged on this website
              </li>
              <li>
                <StayIcon name="check" />
                The host confirms your dates
              </li>
              <li>
                <StayIcon name="check" />
                The house is never shared
              </li>
            </ul>
          </div>
        </aside>

        <div className="rsv-confirm">
          <p className="rsv-fine">
            By sending this request you are asking the host to hold these dates, and you agree to the{" "}
            <a href="/house-guide#house-rules" target="_blank" rel="noopener">
              house rules
            </a>
            . The host replies to confirm before anything is paid.
          </p>

          {error && (
            <p className="rsv-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="rsv-submit" disabled={sending}>
            {sending ? "Checking the total…" : "Request to book"}
          </button>

        </div>
      </div>

      <section className="rsv-house" aria-labelledby="rsv-house-title">
        <div className="rsv-house-inner">
          <header className="rsv-house-head">
            <p>The house</p>
            <h2 id="rsv-house-title">What you are booking</h2>
          </header>
          <div className="rsv-gallery">
            {gallery.map((photo, index) => (
              <figure key={photo.src}>
                <Image src={photo.src} alt={photo.alt} fill sizes={index === 0 ? "(max-width: 760px) 100vw, 40vw" : "20vw"} />
              </figure>
            ))}
          </div>
          <PlaceStory showRates={false} />
        </div>
      </section>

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
          Request to book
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
          unavailable={unavailable}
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
    fields.groupEvent ? "Group event: yes" : "",
    "",
    ...quote.lines.map((line) => `${line.label}: ${inrLine(line.amount)}`),
    quote.nights > 0 ? `Total: ${inr(quote.total)}` : "Total: add dates",
    "",
    fields.note.trim() ? `Note: ${fields.note.trim()}` : "",
    "Please confirm whether the house is free. Nothing has been paid on the website.",
  ];
  return lines.filter((line) => line !== "").join("\n");
}
