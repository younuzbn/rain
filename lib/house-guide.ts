/**
 * The guest guide and house rules, merged from the host's two documents
 * ("Guest Guidelines & House Rules" and "Welcome Home") into one guide.
 */

export type RuleGroup = { id: string; title: string; icon: GuideIcon; items: string[] };
export type GuideIcon =
  | "clock"
  | "people"
  | "moon"
  | "smoke"
  | "sparkle"
  | "chair"
  | "paw"
  | "kitchen"
  | "bolt"
  | "shield"
  | "car"
  | "map"
  | "food"
  | "bag"
  | "pill";

export const welcome = [
  "A very warm welcome to the house. We are delighted to host you, and we have arranged it so you and your group have comfort, privacy and a stay worth remembering.",
  "Whether you are here for a holiday, a family gathering, work or simply to rest, we hope you feel completely at home. To keep the stay pleasant for everyone and the house in good condition, please read the guidelines below.",
];

/** House rules, in the order a guest meets them. */
export const rules: RuleGroup[] = [
  {
    id: "check-in",
    title: "Check-in and check-out",
    icon: "clock",
    items: [
      "Please keep to the check-in and check-out times agreed with the host.",
      "Early check-in or late check-out depends on availability and needs the host's approval first.",
      "Lock all doors and windows whenever you leave the house.",
    ],
  },
  {
    id: "guests",
    title: "Guests and visitors",
    icon: "people",
    items: [
      "Only the guests registered in the booking may stay overnight.",
      "Additional guests or visitors need the host's approval in advance.",
      "The booking can't be sublet or passed on to anyone else.",
      "The house must not be used for any unlawful activity.",
    ],
  },
  {
    id: "quiet",
    title: "Quiet hours and the neighbourhood",
    icon: "moon",
    items: [
      "Please keep the house peaceful, especially between 10 PM and 7 AM.",
      "Loud music, shouting and anything that disturbs the neighbours is not allowed.",
      "Parties and events need the host's written permission first. This is a residential street.",
      "Bachelor parties are not allowed.",
    ],
  },
  {
    id: "smoking",
    title: "Smoking and alcohol",
    icon: "smoke",
    items: [
      "No smoking inside the bedrooms or the indoor living areas.",
      "Where smoking is allowed, it is only in the outdoor areas the host points out.",
      "Please drink responsibly, so that no one else is disturbed.",
    ],
  },
  {
    id: "clean",
    title: "Cleanliness",
    icon: "sparkle",
    items: [
      "Keep the bedrooms, bathrooms, kitchen and shared areas clean.",
      "Please don't eat or drink on the beds.",
      "Use the bins for all waste, and don't litter inside or around the house.",
      "Hang wet towels where they are meant to dry.",
      "Tell the host straight away about any damage or anything that needs repair.",
    ],
  },
  {
    id: "property",
    title: "Furniture and the house",
    icon: "chair",
    items: [
      "Handle the furniture, appliances, electronics and fittings with care.",
      "Don't move heavy furniture or take anything out of the house.",
      "Don't take indoor furniture or linen outdoors.",
      "Guests are responsible for damage or loss caused by negligence or misuse.",
    ],
  },
  {
    id: "pets",
    title: "Pets",
    icon: "paw",
    items: ["Pets are welcome only with the host's approval before you arrive."],
  },
];

export const kitchen = [
  "The kitchen and everything in it is yours to use.",
  "Please clean the utensils and appliances after use.",
  "Turn off the gas stove after cooking, and switch off appliances you aren't using.",
  "Don't leave food waste or dirty dishes in the kitchen overnight.",
  "Please leave the kitchen clean when you are done.",
];

export const resources = [
  "Switch off air conditioners, fans and lights when you leave a room.",
  "Keep doors and windows closed while the air conditioning is on.",
  "Use water and electricity thoughtfully.",
  "Don't flush sanitary products, wipes or anything else into the toilets.",
  "Sort waste and put it in the right bins.",
];

export const safety = [
  "Get to know the main entrance and the way out when you arrive.",
  "Keep the entrance, exits and passages clear at all times.",
  "Lock the main door and all doors whenever you leave.",
  "Don't share keys or access codes with anyone outside your group.",
  "Don't tamper with cameras, locks, electrical panels or safety equipment.",
  "Tell the host straight away about any accident, damage or safety concern.",
];

export const emergencyNumbers = [
  { label: "Police", number: "112" },
  { label: "Fire and rescue", number: "101" },
  { label: "Ambulance", number: "108" },
];

export const localHelp: { icon: GuideIcon; text: string }[] = [
  { icon: "car", text: "Taxis and airport transfers" },
  { icon: "map", text: "Sightseeing around Kochi" },
  { icon: "food", text: "Restaurant suggestions" },
  { icon: "bag", text: "Shops and supermarkets" },
  { icon: "pill", text: "Doctors and pharmacies" },
  { icon: "car", text: "Car rental and local transport" },
];

export const checkout = [
  "Check that you have all your belongings.",
  "Switch off the air conditioners, lights and appliances.",
  "Turn off the gas stove.",
  "Throw away food waste.",
  "Return the keys, or follow the check-out steps the host gave you.",
  "Let the host know when you are leaving.",
];

export const notice = [
  "The host may take appropriate action if a rule is seriously broken, the house is damaged, or anyone's safety or comfort is put at risk.",
  "Any extra charge for damage, loss or unusual cleaning will be explained to you.",
];

export const sections = [
  { id: "at-a-glance", label: "At a glance" },
  { id: "house-rules", label: "House rules" },
  { id: "kitchen", label: "Kitchen" },
  { id: "power-water", label: "Power and water" },
  { id: "safety", label: "Safety" },
  { id: "local-help", label: "Local help" },
  { id: "check-out", label: "Check-out" },
];
