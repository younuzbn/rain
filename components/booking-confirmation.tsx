"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import QRCode from "qrcode";
import { formatStayDate } from "@/components/date-bar";
import { house, siteUrl } from "@/lib/site";
import { inr } from "@/lib/stay";

export type Confirmation = {
  id: string;
  stored: boolean;
  name: string;
  arrive: string;
  depart: string;
  guests: number;
  nights: number;
  total: number;
  whatsapp: string;
  mailto: string;
};

/** What the QR code holds: enough for the host to find the booking at a glance. */
function qrText(c: Confirmation) {
  return [
    `${house.name} booking ${c.id}`,
    `Guest: ${c.name}`,
    `Check-in: ${formatStayDate(c.arrive)}`,
    `Check-out: ${formatStayDate(c.depart)}`,
    `Guests: ${c.guests}`,
    `Total: ${inr(c.total)}`,
  ].join("\n");
}

const nightsLabel = (n: number) => `${n} ${n === 1 ? "night" : "nights"}`;
const guestsLabel = (n: number) => `${n} ${n === 1 ? "guest" : "guests"}`;

/** Draws the whole confirmation as one PNG, so guests can keep it without a screenshot. */
async function confirmationImage(c: Confirmation): Promise<string> {
  const scale = 2;
  const width = 540;
  const height = 900;
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available.");
  ctx.scale(scale, scale);

  const font = (weight: number, size: number) =>
    `${weight} ${size}px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, "Segoe UI", Roboto, Arial, sans-serif`;
  const round = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  };

  // Page and header
  ctx.fillStyle = "#F6F4EF";
  ctx.fillRect(0, 0, width, height);
  const header = ctx.createLinearGradient(0, 0, width, 220);
  header.addColorStop(0, "#214F3A");
  header.addColorStop(1, "#0D2217");
  ctx.fillStyle = header;
  round(0, 0, width, 230, 0);
  ctx.fill();

  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.font = font(600, 13);
  ctx.fillText(`${house.name.toUpperCase()} · BOOKING REQUEST`, 36, 56);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = font(700, 34);
  ctx.fillText(c.stored ? "Request received" : "Request ready", 36, 104);
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.font = font(400, 15);
  ctx.fillText("The host will confirm on WhatsApp or email.", 36, 136);

  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.font = font(600, 12);
  ctx.fillText("BOOKING ID", 36, 182);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = font(700, 26);
  ctx.fillText(c.id, 36, 212);

  // Card
  ctx.fillStyle = "#FFFFFF";
  round(24, 260, width - 48, 570, 26);
  ctx.fill();
  ctx.strokeStyle = "#E6E2D9";
  ctx.lineWidth = 1;
  ctx.stroke();

  const rows: [string, string][] = [
    ["Guest", c.name],
    ["Check-in", formatStayDate(c.arrive)],
    ["Check-out", formatStayDate(c.depart)],
    ["Stay", `${nightsLabel(c.nights)} · ${guestsLabel(c.guests)}`],
    ["Total", inr(c.total)],
  ];
  let y = 304;
  rows.forEach(([label, value], index) => {
    ctx.fillStyle = "#8A918C";
    ctx.font = font(500, 14);
    ctx.fillText(label, 52, y);
    ctx.fillStyle = "#1A1F1C";
    ctx.font = font(index === rows.length - 1 ? 700 : 600, index === rows.length - 1 ? 18 : 15);
    const text = value.length > 32 ? `${value.slice(0, 31)}…` : value;
    ctx.fillText(text, width - 52 - ctx.measureText(text).width, y);
    if (index < rows.length - 1) {
      ctx.fillStyle = "#EEEAE2";
      ctx.fillRect(52, y + 16, width - 104, 1);
    }
    y += 40;
  });

  // QR code
  const qr = document.createElement("canvas");
  await QRCode.toCanvas(qr, qrText(c), { width: 200 * scale, margin: 1, color: { dark: "#0F2419", light: "#FFFFFF" } });
  const qrSize = 200;
  ctx.drawImage(qr, (width - qrSize) / 2, 520, qrSize, qrSize);
  ctx.fillStyle = "#8A918C";
  ctx.font = font(400, 13);
  const caption = "Show this code or the booking ID to the host.";
  ctx.fillText(caption, (width - ctx.measureText(caption).width) / 2, 752);
  ctx.font = font(400, 12);
  const contact = `${house.phone} · ${house.email}`;
  ctx.fillText(contact, (width - ctx.measureText(contact).width) / 2, 800);

  // Where to read the house rules
  ctx.fillStyle = "#1F4D38";
  ctx.font = font(600, 13);
  const guide = `House guide and rules: ${siteUrl.replace(/^https?:\/\//, "")}/house-guide`;
  ctx.fillText(guide, (width - ctx.measureText(guide).width) / 2, 870);

  return canvas.toDataURL("image/png");
}

export function BookingConfirmation({ confirmation, onClose }: { confirmation: Confirmation; onClose: () => void }) {
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let live = true;
    QRCode.toDataURL(qrText(confirmation), { width: 440, margin: 1, color: { dark: "#0F2419", light: "#FFFFFF" } })
      .then((url) => live && setQr(url))
      .catch(() => live && setQr(""));
    return () => {
      live = false;
    };
  }, [confirmation]);

  // Lock the page behind the popup, close on Escape, and start with focus inside.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const download = async () => {
    setSaving(true);
    try {
      const url = await confirmationImage(confirmation);
      const link = document.createElement("a");
      link.href = url;
      link.download = `rain-homestay-${confirmation.id}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } finally {
      setSaving(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(confirmation.id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const c = confirmation;
  return createPortal(
    <div className="bkc" role="presentation" onClick={onClose}>
      <div
        className="bkc-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bkc-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button ref={closeRef} type="button" className="bkc-close" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <header className="bkc-head">
          <span className="bkc-tick" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
          <h2 id="bkc-title">{c.stored ? "Request received" : "Your request is ready"}</h2>
          <p>
            {c.stored
              ? "Your dates are held. The host will confirm on WhatsApp or email."
              : "Send it to the host on WhatsApp or email to hold these dates."}
          </p>
        </header>

        <div className="bkc-id">
          <span>Booking ID</span>
          <strong>{c.id}</strong>
          <button type="button" onClick={copy}>
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        <div className="bkc-body">
          <dl className="bkc-facts">
            <div>
              <dt>Check-in</dt>
              <dd>{formatStayDate(c.arrive)}</dd>
            </div>
            <div>
              <dt>Check-out</dt>
              <dd>{formatStayDate(c.depart)}</dd>
            </div>
            <div>
              <dt>Stay</dt>
              <dd>
                {nightsLabel(c.nights)} · {guestsLabel(c.guests)}
              </dd>
            </div>
            <div className="is-total">
              <dt>Total</dt>
              <dd>{inr(c.total)}</dd>
            </div>
          </dl>

          <figure className="bkc-qr">
            {qr ? (
              // eslint-disable-next-line @next/next/no-img-element -- a generated data URL, not a site asset
              <img src={qr} alt={`QR code for booking ${c.id}`} width={176} height={176} />
            ) : (
              <span className="bkc-qr-wait" />
            )}
            <figcaption>Take a screenshot or download this to keep your booking ID.</figcaption>
          </figure>
        </div>

        <Link href="/house-guide" className="bkc-guide" target="_blank" rel="noopener">
          <span className="bkc-guide-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h6M8 11h6" />
            </svg>
          </span>
          <span>
            <strong>Read the house guide</strong>
            <small>House rules, check-out steps and emergency numbers</small>
          </span>
          <svg viewBox="0 0 24 24" aria-hidden="true" className="bkc-guide-arrow">
            <path d="M9 6l6 6-6 6" />
          </svg>
        </Link>

        <div className="bkc-actions">
          <button type="button" className="bkc-download" onClick={download} disabled={saving}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14" />
            </svg>
            {saving ? "Preparing…" : "Download confirmation"}
          </button>
          <a href={c.whatsapp} target="_blank" rel="noreferrer" className="bkc-whatsapp">
            {c.stored ? "Message the host on WhatsApp" : "Send on WhatsApp"}
          </a>
          {!c.stored && (
            <a href={c.mailto} className="bkc-link">
              Send by email instead
            </a>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
