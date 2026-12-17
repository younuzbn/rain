import { StayIcon } from "@/components/stay-icon";

const services = [
  {
    index: "01",
    icon: "pin",
    title: "Airport and station",
    text: "A private car from the gate to the house.",
    highlight: { value: "₹1,500", label: "Pickup and drop" },
    facts: ["Airport · 25 km", "Ernakulam Junction · 9 km"],
  },
  {
    index: "02",
    icon: "utensils",
    title: "Kerala meals",
    text: "Home cooking, arranged before you arrive.",
    highlight: { value: "₹200", label: "Breakfast, lunch, or dinner, a person" },
    facts: ["Kitchen is yours to use", "Swiggy and Zomato deliver"],
  },
  {
    index: "03",
    icon: "wifi",
    title: "Near Infopark",
    text: "Quiet rooms, about 3 km from the tech campuses.",
    highlight: { value: "3 km", label: "To Infopark" },
    facts: ["Fibre Wi-Fi", "Parking for 8–10 cars"],
  },
  {
    index: "04",
    icon: "spark",
    title: "Around Kochi",
    text: "The old city and the mall are a short drive.",
    highlight: { value: "13 km", label: "To Fort Kochi" },
    facts: ["LuLu Mall · 7 km", "Backwater trips on request"],
  },
];

export function Experiences() {
  return (
    <section className="hosp" id="experiences" aria-labelledby="hosp-title">
      <div className="hosp-inner">
        <header className="hosp-head">
          <div>
            <p className="sec-kicker">
              <span>Bespoke hospitality</span>
              <span>Kerala transfers and meals</span>
            </p>
            <h2 id="hosp-title" className="sec-title">
              Thoughtful touches that turn a stay <em>into an unforgettable memory.</em>
            </h2>
          </div>
          <p className="sec-lede">
            Whether you land late or gather the family, the caretakers look after the whole group.
          </p>
        </header>
      </div>

      <div className="hosp-track" role="list">
        {services.map((service) => (
          <article key={service.index} className="hosp-card" role="listitem">
            <div className="hosp-card-top">
              <span className="hosp-icon">
                <StayIcon name={service.icon} />
              </span>
              <span className="hosp-index">{service.index}</span>
            </div>
            <h3>{service.title}</h3>
            <p>{service.text}</p>
            <div className="hosp-highlight">
              <strong>{service.highlight.value}</strong>
              <span>{service.highlight.label}</span>
            </div>
            <ul>
              {service.facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
