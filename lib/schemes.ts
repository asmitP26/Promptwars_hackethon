/**
 * Government scheme catalogue + local matching for Smart Bharat.
 *
 * This powers the Scheme Finder even when Gemini is unavailable (cooldown,
 * rate-limit, daily-limit, or error). Nothing here calls the network.
 *
 * IMPORTANT: eligibility is described cautiously ("may be suitable", "can
 * check eligibility"). Rules vary by state — citizens must verify on the
 * official portal or at a local office. No guaranteed-eligibility claims.
 */

export type Scheme = {
  id: string;
  name: string;
  category: string;
  description: string;
  bestFor: string[];
  possibleBenefits: string[];
  basicEligibility: string[];
  documents: string[];
  whereToApply: string;
  citizenTip: string;
};

/** Citizen profile collected by the Scheme Finder form. */
export type CitizenProfile = {
  ageGroup: string;
  state: string;
  areaType: string;
  occupation: string;
  income: string;
  category: string;
  conditions: string[];
};

export const SCHEMES: Scheme[] = [
  {
    id: "pm-awas-yojana",
    name: "Pradhan Mantri Awas Yojana (PMAY)",
    category: "Housing",
    description:
      "Financial assistance to help eligible families build or buy a pucca house.",
    bestFor: ["Low-income families", "First-time home buyers", "Rural households"],
    possibleBenefits: [
      "Financial assistance / subsidy towards a home",
      "Interest subsidy on home loans for eligible categories",
    ],
    basicEligibility: [
      "May be suitable if the family does not already own a pucca house",
      "Income-category conditions apply and vary by state",
    ],
    documents: ["Aadhaar", "Income proof", "Bank account details", "Property/plot details"],
    whereToApply: "Official PMAY portal, Urban Local Body, or Gram Panchayat",
    citizenTip:
      "Link your bank account with Aadhaar for smooth subsidy transfer; verify current rules on the official portal.",
  },
  {
    id: "ayushman-bharat",
    name: "Ayushman Bharat (PM-JAY)",
    category: "Health",
    description:
      "Health cover for eligible families for cashless treatment at empanelled hospitals.",
    bestFor: ["Low-income households", "BPL families", "Families needing health cover"],
    possibleBenefits: [
      "Cashless treatment at empanelled hospitals up to the covered limit",
      "Covers many secondary and tertiary care procedures",
    ],
    basicEligibility: [
      "Can check eligibility using mobile/ration/Aadhaar on the official PM-JAY portal",
      "Based on notified beneficiary criteria",
    ],
    documents: ["Aadhaar", "Ration card / eligibility reference", "Mobile number"],
    whereToApply: "Official PM-JAY portal, CSC, or an empanelled hospital help desk",
    citizenTip:
      "Confirm the hospital is empanelled before admission to get cashless benefits.",
  },
  {
    id: "pm-kisan",
    name: "PM Kisan Samman Nidhi",
    category: "Agriculture",
    description:
      "Income support to eligible landholding farmer families via direct bank transfer.",
    bestFor: ["Farmers", "Farmer families", "Rural households"],
    possibleBenefits: ["Income support in equal installments through the year"],
    basicEligibility: [
      "May be suitable for eligible landholding farmer families",
      "e-KYC and valid land records are required",
    ],
    documents: ["Aadhaar", "Land ownership records", "Aadhaar-linked bank account"],
    whereToApply: "Official PM-KISAN portal, agriculture department office, or CSC",
    citizenTip:
      "Complete e-KYC and keep land records updated, or installments may be held.",
  },
  {
    id: "national-scholarship",
    name: "National Scholarship Portal (NSP)",
    category: "Education",
    description:
      "A single portal for many central and state scholarships (merit and income based).",
    bestFor: ["Students", "Low-income students", "SC/ST/OBC/Minority students"],
    possibleBenefits: ["Scholarship amount towards tuition and study costs"],
    basicEligibility: [
      "Can check eligibility by class/course, category, and family income",
      "Rules and deadlines vary by scholarship and state",
    ],
    documents: [
      "Aadhaar",
      "Previous marksheet",
      "Income certificate",
      "Category certificate (if applicable)",
      "Bank passbook",
    ],
    whereToApply: "National Scholarship Portal (NSP) or your state scholarship portal",
    citizenTip:
      "Keep income and category certificates ready early — they cause the most delays.",
  },
  {
    id: "skill-india-pmkvy",
    name: "Skill India / PMKVY",
    category: "Skills & Employment",
    description:
      "Free/subsidised skill training and certification to improve job readiness.",
    bestFor: ["Students", "Unemployed youth", "Daily wage workers", "Job seekers"],
    possibleBenefits: [
      "Skill training in various trades",
      "Recognised certification that can help with jobs",
    ],
    basicEligibility: [
      "May be suitable for youth and job seekers looking to build skills",
      "Course availability varies by centre and state",
    ],
    documents: ["Aadhaar", "Bank account details", "Passport-size photo"],
    whereToApply: "Skill India portal or a nearby empanelled training centre",
    citizenTip:
      "Pick a trade with local job demand and check the centre's placement track record.",
  },
  {
    id: "startup-india",
    name: "Startup India",
    category: "Business",
    description:
      "Recognition and support for eligible startups, including certain tax and compliance benefits.",
    bestFor: ["Entrepreneurs", "Startup / small business owners", "Self employed"],
    possibleBenefits: [
      "Startup recognition and easier compliance",
      "Access to certain benefits and networking support",
    ],
    basicEligibility: [
      "May be suitable for eligible new businesses meeting the criteria",
      "Conditions on entity type and age of the business apply",
    ],
    documents: ["Business registration proof", "PAN", "Details of the business/founders"],
    whereToApply: "Official Startup India portal",
    citizenTip:
      "Keep your incorporation and PAN documents ready before applying for recognition.",
  },
  {
    id: "stand-up-india",
    name: "Stand-Up India",
    category: "Business",
    description:
      "Bank loans to support enterprises, with a focus on women and SC/ST entrepreneurs.",
    bestFor: ["Entrepreneurs", "Women entrepreneurs", "SC/ST business owners"],
    possibleBenefits: ["Bank loan support to set up an eligible enterprise"],
    basicEligibility: [
      "May be suitable for eligible first-time entrepreneurs meeting the criteria",
      "Loan approval depends on the bank's assessment",
    ],
    documents: ["Identity & address proof", "Business plan", "Bank documents"],
    whereToApply: "Your bank or the official Stand-Up India portal",
    citizenTip:
      "A clear, realistic business plan improves your chances with the bank.",
  },
  {
    id: "pm-mudra",
    name: "PM Mudra Yojana",
    category: "Business",
    description:
      "Collateral-free loans for small and micro non-farm businesses.",
    bestFor: ["Self employed", "Small business owners", "Entrepreneurs"],
    possibleBenefits: ["Working-capital or business loans in different tiers"],
    basicEligibility: [
      "May be suitable for small/micro business needs",
      "Loan amount and approval depend on the lender",
    ],
    documents: ["Identity & address proof", "Business proof", "Bank account details"],
    whereToApply: "Banks, NBFCs, or MFIs offering Mudra loans",
    citizenTip:
      "Keep simple business records — they help lenders assess your application faster.",
  },
  {
    id: "atal-pension-yojana",
    name: "Atal Pension Yojana (APY)",
    category: "Pension & Savings",
    description:
      "A pension scheme aimed at workers in the unorganised sector.",
    bestFor: ["Daily wage workers", "Self employed", "Unorganised sector workers"],
    possibleBenefits: ["A fixed pension after 60, based on contributions"],
    basicEligibility: [
      "May be suitable for eligible savers within the notified age range",
      "Contribution depends on the chosen pension slab",
    ],
    documents: ["Aadhaar", "Savings bank account", "Mobile number"],
    whereToApply: "Your bank or post office offering APY",
    citizenTip:
      "Starting younger means smaller monthly contributions for the same pension.",
  },
  {
    id: "old-age-pension",
    name: "Old Age Pension (NSAP)",
    category: "Pension & Welfare",
    description:
      "Monthly pension support for eligible senior citizens under the National Social Assistance Programme.",
    bestFor: ["Senior citizens", "Above 60", "Low-income elderly"],
    possibleBenefits: ["Monthly pension support"],
    basicEligibility: [
      "May be suitable for eligible senior citizens meeting age and income criteria",
      "Criteria vary by state",
    ],
    documents: ["Aadhaar / age proof", "Address proof", "Bank account details"],
    whereToApply: "State social welfare department, e-district portal, or CSC",
    citizenTip:
      "Keep your Aadhaar-linked bank account active so pension transfers are not held.",
  },
  {
    id: "widow-pension",
    name: "Widow Pension",
    category: "Pension & Welfare",
    description:
      "Monthly financial support for eligible widows through the state social welfare department.",
    bestFor: ["Widows", "Single parents", "Low-income households"],
    possibleBenefits: ["Monthly pension support"],
    basicEligibility: [
      "May be suitable for eligible widows meeting age and income criteria",
      "Rules vary by state",
    ],
    documents: [
      "Aadhaar",
      "Husband's death certificate",
      "Income proof",
      "Bank passbook",
    ],
    whereToApply: "State social welfare department, e-district portal, or CSC",
    citizenTip:
      "Verify the exact income limit for your state before applying.",
  },
  {
    id: "disability-support",
    name: "Disability Certificate & Pension Guidance",
    category: "Welfare",
    description:
      "A UDID/disability certificate unlocks scheme benefits, concessions, and possible disability pension.",
    bestFor: ["Persons with disability", "Families of persons with disability"],
    possibleBenefits: [
      "Access to disability benefits and concessions",
      "Possible disability pension where eligible",
    ],
    basicEligibility: [
      "May be suitable after medical certification of disability",
      "Pension criteria vary by state",
    ],
    documents: ["Aadhaar", "Address proof", "Medical records", "Passport-size photos"],
    whereToApply: "Official UDID portal or a designated government hospital",
    citizenTip:
      "The UDID card works across states, so you avoid repeat assessments.",
  },
  {
    id: "ration-card-pds",
    name: "Public Distribution System (Ration Card)",
    category: "Food & Welfare",
    description:
      "Subsidised food grains for eligible households through fair price shops.",
    bestFor: ["Low-income households", "BPL families", "Rural households"],
    possibleBenefits: ["Subsidised food grains", "Access to other linked benefits"],
    basicEligibility: [
      "May be suitable for eligible households under state criteria",
      "Category (e.g. priority/BPL) affects entitlements",
    ],
    documents: [
      "Aadhaar of family members",
      "Address proof",
      "Income proof",
      "Passport photo",
    ],
    whereToApply: "State Food & Civil Supplies department (portal or ration office)",
    citizenTip:
      "Link Aadhaar with the ration card to enable One Nation One Ration Card portability.",
  },
  {
    id: "ujjwala-yojana",
    name: "PM Ujjwala Yojana",
    category: "Welfare",
    description:
      "Support for a subsidised LPG connection for eligible low-income households.",
    bestFor: ["Low-income households", "Rural families", "Women-headed households"],
    possibleBenefits: ["Assistance towards a new LPG connection"],
    basicEligibility: [
      "May be suitable for eligible low-income households",
      "Criteria vary; verify at your gas distributor",
    ],
    documents: ["Aadhaar", "Ration card / eligibility proof", "Bank account details"],
    whereToApply: "Your LPG distributor or the official Ujjwala portal",
    citizenTip:
      "Ask your local gas agency what documents they currently need to speed things up.",
  },
  {
    id: "jan-dhan-yojana",
    name: "PM Jan Dhan Yojana (PMJDY)",
    category: "Banking & Financial Inclusion",
    description:
      "Basic no-frills bank accounts to bring more citizens into the banking system.",
    bestFor: ["Unbanked citizens", "Daily wage workers", "Low-income households"],
    possibleBenefits: [
      "Zero/low-balance bank account",
      "Access to direct benefit transfers and linked insurance features",
    ],
    basicEligibility: [
      "May be suitable for citizens without a bank account",
      "Basic KYC applies",
    ],
    documents: ["Aadhaar or accepted ID/address proof"],
    whereToApply: "Any participating bank branch or Bank Mitra",
    citizenTip:
      "A Jan Dhan account helps you receive government benefits directly and safely.",
  },
  {
    id: "pm-svanidhi",
    name: "PM SVANidhi (Street Vendors)",
    category: "Business",
    description:
      "Working-capital loans to help street vendors restart or grow their business.",
    bestFor: ["Street vendors", "Daily wage workers", "Small sellers"],
    possibleBenefits: [
      "Collateral-free working-capital loan",
      "Incentives for digital transactions and timely repayment",
    ],
    basicEligibility: [
      "May be suitable for eligible street vendors",
      "Vending certificate/ID may be required",
    ],
    documents: ["Aadhaar", "Vending certificate/ID (if available)", "Bank account details"],
    whereToApply: "Banks, urban local bodies, or the official PM SVANidhi portal",
    citizenTip:
      "Timely repayment and digital payments can help you qualify for a higher next loan.",
  },
  {
    id: "sukanya-samriddhi",
    name: "Sukanya Samriddhi Yojana",
    category: "Savings",
    description:
      "A long-term savings scheme for a girl child with attractive interest and tax benefits.",
    bestFor: ["Parents of a girl child", "Families planning for a daughter's future"],
    possibleBenefits: ["Attractive interest on savings", "Tax benefits as per rules"],
    basicEligibility: [
      "May be suitable for a girl child within the notified age at account opening",
      "Contribution limits apply",
    ],
    documents: [
      "Girl child's birth certificate",
      "Guardian's ID and address proof",
    ],
    whereToApply: "Post offices and participating banks",
    citizenTip:
      "Small regular deposits grow well over time thanks to compounding.",
  },
  {
    id: "csc-digital-india",
    name: "Common Service Centre (Digital India)",
    category: "Digital Services",
    description:
      "Local centres that help citizens access government and digital services.",
    bestFor: ["Citizens needing help with online applications", "Rural & semi-urban residents"],
    possibleBenefits: [
      "Assisted access to many government services",
      "Help with forms, certificates, and payments",
    ],
    basicEligibility: ["Open to all citizens needing assisted digital services"],
    documents: ["Depends on the specific service you need"],
    whereToApply: "Your nearest Common Service Centre (CSC)",
    citizenTip:
      "A CSC is useful if you are unsure how to apply online or lack a device.",
  },
];

const byId: Record<string, Scheme> = Object.fromEntries(
  SCHEMES.map((s) => [s.id, s]),
);

function pick(ids: string[]): Scheme[] {
  return ids.map((id) => byId[id]).filter((s): s is Scheme => Boolean(s));
}

function hasCondition(profile: CitizenProfile, keyword: string): boolean {
  const needle = keyword.toLowerCase();
  return profile.conditions.some((c) => c.toLowerCase().includes(needle));
}

function isLowIncome(profile: CitizenProfile): boolean {
  return (
    profile.income === "Below ₹1 lakh" ||
    profile.income === "₹1 lakh – ₹3 lakh" ||
    hasCondition(profile, "bpl") ||
    hasCondition(profile, "low-income") ||
    hasCondition(profile, "economically")
  );
}

/**
 * Match 3–6 relevant schemes to a citizen profile using simple, transparent
 * rules. Always returns at least 3 schemes.
 */
export function getFallbackSchemes(profile: CitizenProfile): Scheme[] {
  const ids = new Set<string>();
  const add = (list: string[]) => list.forEach((id) => ids.add(id));

  const occupation = profile.occupation.toLowerCase();
  const isSenior = profile.ageGroup === "Above 60" || hasCondition(profile, "senior");
  const isRural = profile.areaType === "Rural";

  if (occupation.includes("farmer") || hasCondition(profile, "farmer")) {
    add(["pm-kisan", "ration-card-pds"]);
  }
  if (occupation.includes("student") || hasCondition(profile, "student")) {
    add(["national-scholarship", "skill-india-pmkvy"]);
  }
  if (isLowIncome(profile)) {
    add(["ayushman-bharat", "ration-card-pds", "pm-awas-yojana"]);
  }
  if (isSenior || occupation.includes("senior")) {
    add(["old-age-pension", "atal-pension-yojana"]);
  }
  if (
    occupation.includes("entrepreneur") ||
    occupation.includes("self employed") ||
    hasCondition(profile, "startup") ||
    hasCondition(profile, "business")
  ) {
    add(["pm-mudra", "startup-india", "stand-up-india"]);
  }
  if (hasCondition(profile, "widow") || hasCondition(profile, "single parent")) {
    add(["widow-pension"]);
  }
  if (hasCondition(profile, "disability")) {
    add(["disability-support"]);
  }
  if (isRural && isLowIncome(profile)) {
    add(["pm-awas-yojana", "ration-card-pds", "ujjwala-yojana"]);
  }
  if (
    occupation.includes("daily wage") ||
    occupation.includes("street") ||
    hasCondition(profile, "street vendor")
  ) {
    add(["pm-svanidhi", "jan-dhan-yojana"]);
  }
  if (hasCondition(profile, "home buyer") || hasCondition(profile, "first-time home")) {
    add(["pm-awas-yojana"]);
  }

  // Sensible defaults so we always return at least 3 useful schemes.
  add(["jan-dhan-yojana", "csc-digital-india", "ayushman-bharat"]);

  const matched = pick(Array.from(ids));
  return matched.slice(0, 6);
}

/** Build the AI prompt for scheme recommendations from a citizen profile. */
export function createSchemePrompt(profile: CitizenProfile): string {
  const conditions =
    profile.conditions.length > 0 ? profile.conditions.join(", ") : "None";

  return [
    "Recommend relevant Indian government schemes or public services for this citizen profile.",
    "",
    `Age group: ${profile.ageGroup}`,
    `State: ${profile.state || "Not specified"}`,
    `Area type: ${profile.areaType}`,
    `Occupation: ${profile.occupation}`,
    `Annual family income: ${profile.income}`,
    `Category: ${profile.category}`,
    `Special conditions: ${conditions}`,
    "",
    "For each recommended scheme, use these numbered sections:",
    "1. Scheme name",
    "2. Why it may fit this citizen",
    "3. Possible benefits",
    "4. Basic eligibility (use cautious wording like 'may be suitable')",
    "5. Required documents",
    "6. Where to apply — name the OFFICIAL government portal or department (e.g. the official scheme portal, National Scholarship Portal, PM-KISAN portal). Do NOT invent exact URLs; give the portal/department NAME.",
    "7. Next steps",
    "",
    "Recommend 3 to 6 schemes. Do NOT guarantee eligibility. Remind the citizen that",
    "rules vary by state and final eligibility depends on official rules — they should",
    "verify on the official portal or at a local office. Do not invent official links.",
  ].join("\n");
}

/** Readable plain-text recommendation used when AI output is not available. */
export function formatFallbackSchemeAnswer(
  schemes: Scheme[],
  profile: CitizenProfile,
): string {
  const header = [
    "Based on the details you shared, here are schemes you may want to check:",
    `(Profile: ${profile.ageGroup}, ${profile.occupation}, ${profile.areaType}, ${profile.income})`,
    "",
  ];

  const body = schemes.map((s, i) => {
    return [
      `${i + 1}. ${s.name} — ${s.category}`,
      `Why it may fit: ${s.bestFor.join(", ")}`,
      `Possible benefits: ${s.possibleBenefits.join("; ")}`,
      `Basic eligibility: ${s.basicEligibility.join("; ")}`,
      `Documents: ${s.documents.join(", ")}`,
      `Where to apply: ${s.whereToApply}`,
      `Tip: ${s.citizenTip}`,
      "",
    ].join("\n");
  });

  const footer = [
    "Note: These are suggestions to check, not a guarantee of eligibility.",
    "Rules vary by state — please verify on the official portal or at your local office.",
  ];

  return [...header, ...body, ...footer].join("\n");
}
