import { profile } from "./content";

export const socials = [
  { id: "linkedin", label: "LinkedIn", url: profile.linkedin },
  { id: "github", label: "GitHub", url: profile.github },
  { id: "x", label: "X", url: "https://x.com/L0NE_W0LF___" },
  { id: "email", label: "Email", url: profile.gmailCompose },
] as const;

// Original lines for the footer, not attributed quotations.
export const quotes = [
  "A good question can outlast the first hundred answers.",
  "Build the smallest version that can teach you something.",
  "The gap between a prediction and a measurement is a place to start.",
  "Leave a clear trail for the next person who opens your notebook.",
  "Make one change. Watch closely. Let the result surprise you.",
  "Every working prototype began as a question someone took seriously.",
] as const;

const wind = "https://www.energy.gov/cmei/systems/how-do-wind-turbines-work";
const solar =
  "https://www.energy.gov/cmei/systems/solar-photovoltaic-technology-basics";
const grid =
  "https://www.eia.gov/energyexplained/electricity/delivery-to-consumers.php";
export const facts = [
  {
    text: "Some wind turbines skip the gearbox entirely. Their rotors turn the generator directly.",
    source: "U.S. Department of Energy",
    url: wind,
  },
  {
    text: "Solar panels produce direct current. An inverter converts it to the alternating current used by most household appliances.",
    source: "U.S. Department of Energy",
    url: solar,
  },
  {
    text: "Power travels more efficiently over long distances at high voltage. Transformers lower the voltage again for local distribution.",
    source: "U.S. EIA",
    url: grid,
  },
  {
    text: "A wind turbine blade works much like an aircraft wing. Air moving over the blade creates lift that turns the rotor.",
    source: "U.S. Department of Energy",
    url: wind,
  },
  {
    text: "A single photovoltaic cell is just one part of a panel. Connected cells form a module, and modules can be grouped into an array.",
    source: "U.S. Department of Energy",
    url: solar,
  },
] as const;
