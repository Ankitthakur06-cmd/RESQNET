import type { MedicalInformation } from "../types";

const VERIFIED_AT = "2026-08-18";

export const MEDICAL_GUIDE: MedicalInformation[] = [
  {
    id: "emergency-check-call-care",
    category: "EMERGENCY_INSTRUCTIONS",
    title: "Start with Check → Call → Care",
    content:
      "First make sure the scene is safe. Check responsiveness, breathing and life-threatening bleeding. Call emergency services for an obvious life threat, then give care appropriate to your training while continuing to monitor the person.",
    warnings: [
      "Do not put yourself in danger while trying to help.",
      "In India, dial 112 for urgent police, fire, rescue or health assistance.",
    ],
    sourceName: "American Red Cross / Government of India ERSS",
    sourceUrl: "https://www.redcross.org/take-a-class/first-aid/performing-first-aid/first-aid-steps",
    lastVerifiedAt: VERIFIED_AT,
  },
  {
    id: "severe-bleeding",
    category: "FIRST_AID",
    title: "Severe bleeding",
    content:
      "Apply firm, direct pressure to the wound with gauze or clean available material. Keep steady pressure on the wound and get emergency medical help. A tourniquet may be used for life-threatening bleeding from a limb when one is available and the responder is trained to use it.",
    warnings: [
      "Life-threatening bleeding needs emergency medical treatment.",
      "Do not delay transport while trying to complete additional first-aid steps.",
    ],
    sourceName: "American Red Cross",
    sourceUrl: "https://www.redcross.org/take-a-class/resources/learn-first-aid/bleeding-life-threatening-external",
    lastVerifiedAt: VERIFIED_AT,
  },
  {
    id: "burns",
    category: "FIRST_AID",
    title: "Burns",
    content:
      "Stop the burning process and move to safety. Cool the burn with clean, cool running water. Remove clothing or jewellery only if it is not stuck to the burn, then cover the person with a clean cloth or sheet and seek medical care when the burn is serious.",
    warnings: [
      "Do not apply ice, oil, paste, turmeric or raw cotton to a burn.",
      "Large, deep, electrical, chemical or airway burns need urgent medical assessment.",
    ],
    sourceName: "World Health Organization",
    sourceUrl: "https://www.who.int/news-room/fact-sheets/detail/burns",
    lastVerifiedAt: VERIFIED_AT,
  },
  {
    id: "choking",
    category: "FIRST_AID",
    title: "Choking",
    content:
      "If a person cannot cough, speak or cry effectively, call for emergency help. For an adult or child with severe choking, use age-appropriate back blows and abdominal thrusts as taught in recognised first-aid training. Continue until the obstruction clears or the person becomes unresponsive.",
    warnings: [
      "Choking care differs for infants; use infant-specific first-aid guidance.",
      "If the person becomes unresponsive, follow your CPR training and emergency-dispatch instructions.",
    ],
    sourceName: "American Red Cross / WHO-ICRC",
    sourceUrl: "https://www.redcross.org/take-a-class/resources/learn-first-aid/adult-child-choking",
    lastVerifiedAt: VERIFIED_AT,
  },
  {
    id: "unresponsive-not-breathing",
    category: "EMERGENCY_INSTRUCTIONS",
    title: "Unresponsive and not breathing normally",
    content:
      "Check responsiveness and breathing for no more than about 10 seconds. If the person is unresponsive and not breathing or only gasping, call emergency services, get an AED if available, and start CPR according to your training or the emergency dispatcher's instructions.",
    warnings: [
      "If a head, neck or back injury is suspected, avoid unnecessary movement unless required for safety, CPR or bleeding control.",
    ],
    sourceName: "American Red Cross",
    sourceUrl: "https://www.redcross.org/take-a-class/resources/learn-first-aid/unresponsive-and-breathing-person",
    lastVerifiedAt: VERIFIED_AT,
  },
  {
    id: "dehydration-ors",
    category: "FIRST_AID",
    title: "Dehydration and oral rehydration",
    content:
      "For dehydration, oral rehydration solution (ORS) can help replace water and salts when the person is able to drink. Give ORS according to the product instructions. Continue breastfeeding for infants and seek medical care when dehydration is severe or the person cannot drink safely.",
    warnings: [
      "Repeated vomiting, confusion, severe weakness, very little urine or inability to drink needs medical assessment.",
      "Do not rely on homemade or improvised medicine doses when a standard ORS product is available.",
    ],
    sourceName: "World Health Organization — Community First Aid Response",
    sourceUrl: "https://cdn.who.int/media/docs/default-source/integrated-health-services-%28ihs%29/csy/cfar-pocketguide.pdf",
    lastVerifiedAt: VERIFIED_AT,
  },
  {
    id: "flood-injury-safety",
    category: "EMERGENCY_INSTRUCTIONS",
    title: "Flood-water and injury safety",
    content:
      "Avoid contact with flood water when possible because it may contain sewage, chemicals or other hazards. If you must walk through standing water, use a pole or stick to check the path and avoid open drains, manholes, debris and electrical hazards. Clean and cover wounds and seek medical care for serious injuries.",
    warnings: [
      "Never touch fallen electrical wires or electrical equipment while standing in water.",
      "Follow evacuation orders and move to a safer location when instructed by authorities.",
    ],
    sourceName: "National Centre for Disease Control, Ministry of Health & Family Welfare",
    sourceUrl: "https://ncdc.mohfw.gov.in/wp-content/uploads/2025/01/33_SAPCCHH_Haryana_21-10-24.pdf",
    lastVerifiedAt: VERIFIED_AT,
  },
  {
    id: "emergency-medicine-kit",
    category: "SUPPLY_INFORMATION",
    title: "Useful medicines and medical supplies for an emergency kit",
    content:
      "Keep personal prescription medicines and essential medical supplies ready in a waterproof, clearly labelled container. Government ambulance guidance also lists oral glucose, ORS, paracetamol, wound antiseptic/irrigation supplies and burn dressings among emergency supplies. Use medicines according to their approved indication, label and professional advice.",
    warnings: [
      "Do not start antibiotics, injections or other prescription medicines without qualified medical advice.",
      "Medicines intended for ambulance or clinical protocols are not automatically suitable for self-treatment.",
      "Keep a written list of medicines, allergies and important medical conditions with the kit.",
    ],
    sourceName: "National Health Mission, Ministry of Health & Family Welfare",
    sourceUrl: "https://nhm.gov.in/New-Update-2025-26/NAS-Guidline/NAS-guidline-June-2026.pdf",
    lastVerifiedAt: VERIFIED_AT,
  },
  {
    id: "first-aid-kit-basics",
    category: "SUPPLY_INFORMATION",
    title: "Core first-aid kit supplies",
    content:
      "A practical emergency kit should include items such as bandages and gauze, adhesive tape, gloves, antiseptic supplies, scissors, a thermometer, a flashlight and spare batteries, an emergency blanket, and the person's necessary medical supplies. Keep the kit accessible and check it regularly for expired or damaged items.",
    warnings: [
      "Add personal items for children, older adults, disability-related needs and chronic conditions.",
      "Keep prescription medicines in their original labelled containers when possible.",
    ],
    sourceName: "American Red Cross / WHO Community First Aid Response",
    sourceUrl: "https://www.redcross.org/get-help/how-to-prepare-for-emergencies/survival-kit-supplies.html",
    lastVerifiedAt: VERIFIED_AT,
  },
];

export const MEDICAL_SOURCE_LINKS = [
  {
    name: "WHO — Emergency Health Kits",
    url: "https://www.who.int/emergencies/emergency-health-kits",
  },
  {
    name: "WHO — Community First Aid Response",
    url: "https://cdn.who.int/media/docs/default-source/integrated-health-services-%28ihs%29/csy/cfar-pocketguide.pdf",
  },
  {
    name: "NHM — National Ambulance Service 2026",
    url: "https://nhm.gov.in/New-Update-2025-26/NAS-Guidline/NAS-guidline-June-2026.pdf",
  },
  {
    name: "NCDC / MoHFW — Flood Health Advisory",
    url: "https://ncdc.mohfw.gov.in/wp-content/uploads/2025/01/33_SAPCCHH_Haryana_21-10-24.pdf",
  },
  {
    name: "NDMA — SACHET Do's & Don'ts",
    url: "https://sachet.ndma.gov.in/DosDont",
  },
  {
    name: "Government of India — Emergency 112",
    url: "https://112.gov.in/",
  },
] as const;
