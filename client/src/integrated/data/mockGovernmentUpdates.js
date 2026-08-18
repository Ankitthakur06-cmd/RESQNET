// -----------------------------------------------------------------------
// mockGovernmentUpdates — DEMO / SEED DATA ONLY.
//
// BhairavX is not currently connected to any official government
// alert/advisory feed (NDMA/SACHET, IMD, CWC, INCOIS, SDMA/DDMA, etc).
// The records below are clearly-labelled placeholders so the
// Government Updates UI can be built and demoed end-to-end now.
//
// Every record is shaped the way a real feed would return it, and is
// only ever read through governmentUpdatesService — so wiring up a real
// official API/feed later is a services-only change; nothing in
// components/ or pages/ needs to change.
//
// DO NOT present this data as live/real government output anywhere in
// the UI — always pair it with the "Demo Data" / "Verified Government
// Source" labelling already used elsewhere in the app.
// -----------------------------------------------------------------------

const hoursAgo = (h) => new Date(Date.now() - h * 60 * 60 * 1000).toISOString();
const hoursFromNow = (h) => new Date(Date.now() + h * 60 * 60 * 1000).toISOString();

export const governmentAlerts = [
  {
    id: "GOV-ALT-1",
    title: "Flash Flood Warning — Subarnarekha River Basin",
    disasterType: "Flood",
    severity: "CRITICAL",
    sourceAuthority: "Central Water Commission (CWC)",
    affectedArea: "East Singhbhum District, Jharkhand",
    issuedAt: hoursAgo(2),
    validUntil: hoursFromNow(22),
    description:
      "Water levels in the Subarnarekha river have crossed the danger mark following sustained heavy rainfall upstream. Low-lying areas near Mango and Kadma sectors are at risk of flash flooding over the next 24 hours.",
    sourceUrl: "https://cwc.gov.in/",
  },
  {
    id: "GOV-ALT-2",
    title: "Severe Cyclone Warning — Coastal Odisha & Adjoining Areas",
    disasterType: "Cyclone",
    severity: "HIGH",
    sourceAuthority: "India Meteorological Department (IMD)",
    affectedArea: "Coastal Odisha, extending inland to South Jharkhand",
    issuedAt: hoursAgo(6),
    validUntil: hoursFromNow(36),
    description:
      "A well-marked low-pressure area has intensified into a cyclonic storm. Gale-force winds and heavy rainfall are expected; fishermen are advised not to venture into the sea until further notice.",
    sourceUrl: "https://mausam.imd.gov.in/",
  },
  {
    id: "GOV-ALT-3",
    title: "Lightning & Thunderstorm Alert",
    disasterType: "Lightning",
    severity: "MEDIUM",
    sourceAuthority: "India Meteorological Department (IMD)",
    affectedArea: "Jamshedpur & surrounding districts",
    issuedAt: hoursAgo(1),
    validUntil: hoursFromNow(8),
    description:
      "Isolated to scattered thunderstorms with lightning are likely this evening. Residents in open or elevated areas are advised to seek sturdy shelter during the alert window.",
    sourceUrl: "https://mausam.imd.gov.in/",
  },
];

export const governmentAdvisories = [
  {
    id: "GOV-ADV-1",
    title: "Flood Advisory — Low-Lying Residential Zones",
    hazardType: "Flood",
    source: "State Disaster Management Authority",
    affectedArea: "Mango Sector, Kadma Sector",
    date: hoursAgo(3),
    description:
      "Residents in low-lying pockets are advised to move essential belongings to higher floors and avoid non-essential travel through waterlogged roads until water levels recede.",
    sourceUrl: "https://ndma.gov.in/",
  },
  {
    id: "GOV-ADV-2",
    title: "Heavy Rainfall Advisory",
    hazardType: "Heavy Rainfall",
    source: "India Meteorological Department (IMD)",
    affectedArea: "Jharkhand — statewide",
    date: hoursAgo(10),
    description:
      "Heavy to very heavy rainfall is likely at isolated places over the next 48 hours. District administrations are on standby for waterlogging and minor landslide response.",
    sourceUrl: "https://mausam.imd.gov.in/",
  },
  {
    id: "GOV-ADV-3",
    title: "Cyclone Preparedness Advisory",
    hazardType: "Cyclone",
    source: "National Disaster Management Authority (NDMA)",
    affectedArea: "Coastal & near-coastal districts",
    date: hoursAgo(18),
    description:
      "Households in vulnerable zones are advised to keep emergency kits ready, identify the nearest cyclone shelter, and follow local administration instructions on evacuation timing.",
    sourceUrl: "https://ndma.gov.in/",
  },
  {
    id: "GOV-ADV-4",
    title: "Lightning Safety Advisory",
    hazardType: "Lightning",
    source: "SACHET (NDMA Common Alerting Protocol)",
    affectedArea: "Jamshedpur & surrounding districts",
    date: hoursAgo(5),
    description:
      "With thunderstorm activity forecast this evening, outdoor workers and farmers are advised to plan activity around the alert window and avoid open fields or water bodies.",
    sourceUrl: "https://sachet.ndma.gov.in/",
  },
];

// Safety Guidelines — grouped by hazard category. `illustrationTone` picks
// a themed color from the shared design tokens (see theme/colors.js) for
// the icon banner; swap in a real `image` URL per category later without
// touching the component.
export const safetyGuidelines = [
  {
    id: "GUIDE-FLOOD",
    category: "Flood",
    authority: "National Disaster Management Authority (NDMA)",
    illustrationTone: "brand",
    dos: [
      "Move to higher ground or an upper floor as soon as a flood warning is issued.",
      "Keep an emergency kit ready — drinking water, medicines, torch, and documents.",
      "Switch off electricity and gas supply before water enters your home.",
    ],
    donts: [
      "Don't walk or drive through flooded roads — even shallow, fast-moving water can sweep you away.",
      "Don't touch electrical equipment or switches if you are standing in water.",
      "Don't drink flood water; use only stored or purified water.",
    ],
  },
  {
    id: "GUIDE-FIRE",
    category: "Fire",
    authority: "National Disaster Management Authority (NDMA)",
    illustrationTone: "critical",
    dos: [
      "Alert others and evacuate immediately using the nearest safe exit.",
      "Crawl low under smoke where the air is clearer.",
      "Call the fire brigade as soon as you are safely outside.",
    ],
    donts: [
      "Don't use elevators during a fire — always use the stairs.",
      "Don't open a door that feels hot to the touch.",
      "Don't go back inside for belongings once you're out.",
    ],
  },
  {
    id: "GUIDE-EARTHQUAKE",
    category: "Earthquake",
    authority: "National Disaster Management Authority (NDMA)",
    illustrationTone: "warning",
    dos: [
      "Drop, Cover, and Hold On — get under sturdy furniture until shaking stops.",
      "Stay away from windows, glass, and heavy objects that could fall.",
      "If outdoors, move to an open area away from buildings and power lines.",
    ],
    donts: [
      "Don't run outside during shaking — falling debris is a major risk.",
      "Don't use elevators immediately after an earthquake.",
      "Don't re-enter damaged buildings until officially cleared.",
    ],
  },
  {
    id: "GUIDE-CYCLONE",
    category: "Cyclone",
    authority: "India Meteorological Department (IMD)",
    illustrationTone: "purple",
    dos: [
      "Secure loose objects around your home and reinforce doors and windows.",
      "Keep a battery-powered radio or phone charged for official updates.",
      "Move to the nearest designated cyclone shelter if evacuation is advised.",
    ],
    donts: [
      "Don't venture out during the storm, especially near the coast or riverbanks.",
      "Don't ignore evacuation orders from local authorities.",
      "Don't use candles near gas leaks caused by storm damage.",
    ],
  },
  {
    id: "GUIDE-LANDSLIDE",
    category: "Landslide",
    authority: "State Disaster Management Authority",
    illustrationTone: "success",
    dos: [
      "Watch for warning signs — cracks in the ground, tilting trees, or sudden water flow changes.",
      "Move away and uphill immediately if you hear rumbling or see moving debris.",
      "Report visible ground cracks or slope movement to the local administration.",
    ],
    donts: [
      "Don't build or stay in structures directly below steep, unstable slopes.",
      "Don't ignore small, recurring landslides — they can signal a larger one.",
      "Don't return to the area until authorities confirm it's safe.",
    ],
  },
  {
    id: "GUIDE-LIGHTNING",
    category: "Lightning",
    authority: "India Meteorological Department (IMD)",
    illustrationTone: "warning",
    dos: [
      "Seek shelter in a sturdy building or hard-topped vehicle at the first sign of thunder.",
      "Stay indoors for at least 30 minutes after the last thunderclap.",
      "Unplug sensitive electronic devices during a thunderstorm.",
    ],
    donts: [
      "Don't shelter under isolated trees, near water, or in open fields.",
      "Don't use corded phones or plumbing during a lightning storm.",
      "Don't carry umbrellas or metal objects in open areas during a storm.",
    ],
  },
];
