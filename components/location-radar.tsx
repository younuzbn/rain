import { nearby } from "@/lib/stay";

const MAPS_URL = "https://maps.app.goo.gl/D8LXB4B44b3U6n28A";
const DIRECTIONS_URL = "https://www.google.com/maps/dir/?api=1&destination=10.008771,76.333028";
const PHONE = "+918129730777";
const WHATSAPP_URL = "https://wa.me/918129730777?text=Hello%20Rain%20Homestay%2C%20I%20would%20like%20to%20enquire%20about%20booking%20dates.";
const EMAIL = "rainhomestaykochi@gmail.com";

export function LocationRadar() {
  return (
    <section className="loc" id="location" aria-labelledby="loc-title">
      <div className="loc-inner">
        <header className="loc-head">
          <p className="loc-kicker">
            <span>Enviable coordinates</span>
            <span>10.0088° N, 76.3330° E</span>
          </p>
          <h2 id="loc-title">
            Tucked into Satellite Township, <em>minutes from every landmark in Kochi.</em>
          </h2>
        </header>

        <div className="loc-grid">
          <div className="loc-map">
            <iframe
              title="Rain Homestay on the map"
              src="https://maps.google.com/maps?q=10.008771,76.333028&z=15&hl=en&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div className="loc-pin">
              <p className="loc-pin-label">Rain Homestay</p>
              <address>
                Indira Junction, Rajiv Junction, Satellite Township, Padamughal, Kakkanad, Kochi, Kerala 682030
              </address>
              <div className="loc-pin-actions">
                <a href={DIRECTIONS_URL} target="_blank" rel="noreferrer" className="is-solid">
                  Directions
                </a>
                <a href={MAPS_URL} target="_blank" rel="noreferrer">
                  Google Maps
                </a>
              </div>
            </div>
          </div>

          <div className="loc-side">
            <p className="loc-side-lede">
              A quiet pocket off the main traffic, with a short drive across the city.
            </p>
            <ol className="loc-times">
              {nearby.map((dest) => (
                <li key={dest.name}>
                  <span className="loc-name">{dest.name}</span>
                  <span className="loc-dist">
                    {dest.distance}
                    {dest.time ? <small>{dest.time}</small> : null}
                  </span>
                </li>
              ))}
            </ol>
            <div className="loc-contact">
              <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="is-whatsapp">
                WhatsApp
              </a>
              <a href={`tel:${PHONE}`}>+91 81297 30777</a>
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
