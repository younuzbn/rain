import Image from "next/image";
import Link from "next/link";
import { StayIcon } from "@/components/stay-icon";

const rooms = [
  {
    index: "01",
    name: "Teak bedroom",
    bed: "Teak bed",
    view: "Air conditioned",
    image: "/photos/bedroom-teak.webp",
    alt: "Bedroom with a teak bed and white linen",
  },
  {
    index: "02",
    name: "Black wood bedroom",
    bed: "Black wood bed",
    view: "Air conditioned",
    image: "/photos/bedroom-black.webp",
    alt: "Bedroom with a black wood bed",
  },
  {
    index: "03",
    name: "Wardrobe bedroom",
    bed: "Wardrobe and mirror",
    view: "Air conditioned",
    image: "/photos/bedroom-wardrobe.webp",
    alt: "Bedroom with a wardrobe and a dressing mirror",
  },
];

const kitchen = [
  { icon: "pot", label: "Gas stove" },
  { icon: "fridge", label: "Fridge" },
  { icon: "fryer", label: "Air fryer" },
  { icon: "kettle", label: "Kettle" },
  { icon: "water", label: "Water purifier" },
  { icon: "table", label: "Dining table" },
];

export function SuitesShowcase() {
  return (
    <section className="rooms" id="suites" aria-labelledby="rooms-title">
      <div className="rooms-inner">
        <header className="rooms-head">
          <div>
            <p className="sec-kicker">
              <span>Accommodations</span>
              <span>Three rooms and a maid room</span>
            </p>
            <h2 id="rooms-title" className="sec-title">
              Spaces designed for deep rest, <em>surrounded by gentle rain.</em>
            </h2>
          </div>
          <p className="sec-lede">
            When you reserve Rain Homestay, you reserve the three rooms and the maid room. The three rooms have air
            conditioning. The house is yours alone.
          </p>
        </header>
      </div>

      <div className="rooms-track" role="list" aria-label="The bedrooms">
        {rooms.map((room) => (
          <article key={room.index} className="room-card" role="listitem">
            <Image src={room.image} alt={room.alt} fill sizes="(max-width: 700px) 80vw, 32vw" />
            <span className="room-index">{room.index}</span>
            <div className="room-info">
              <h3>{room.name}</h3>
              <ul>
                <li>{room.bed}</li>
                <li>
                  <StayIcon name="snow" />
                  {room.view}
                </li>
              </ul>
            </div>
          </article>
        ))}
      </div>

      <div className="rooms-inner">
        <article className="kitchen">
          <div className="kitchen-photo">
            <Image
              src="/photos/kitchen.webp"
              alt="The kitchen with a gas stove, fridge, and sink"
              fill
              sizes="(max-width: 900px) 92vw, 56vw"
            />
          </div>
          <div className="kitchen-copy">
            <p className="sec-kicker">
              <span>The whole house</span>
            </p>
            <h3>
              The kitchen, <em>for the whole group.</em>
            </h3>
            <p>
              A gas stove, fridge, and sink stay with the booking. The dining hall next door has a glass-top table for the
              group.
            </p>
            <ul className="kitchen-list">
              {kitchen.map((item) => (
                <li key={item.label}>
                  <StayIcon name={item.icon} />
                  {item.label}
                </li>
              ))}
            </ul>
            <Link href="/book" className="sec-btn">
              Request dates
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
