/**
 * Document readiness data + helpers for Smart Bharat.
 *
 * Fully local — the Document Checker never calls the AI/backend, so it uses no
 * API quota. Requirements are general guidance and can vary by state, city, and
 * the specific issuing authority.
 */

export type ServiceDocumentRequirement = {
  service: string;
  description: string;
  requiredDocuments: string[];
  optionalDocuments: string[];
  whereToApply: string;
  citizenTip: string;
};

export const DOCUMENT_REQUIREMENTS: ServiceDocumentRequirement[] = [
  {
    service: "Birth Certificate",
    description:
      "Official record of a birth, issued by the local municipal body or gram panchayat.",
    requiredDocuments: [
      "Hospital/birth proof",
      "Parents' identity proof (Aadhaar)",
      "Address proof",
    ],
    optionalDocuments: ["Parents' marriage certificate", "Affidavit (for late registration)"],
    whereToApply: "Municipal Corporation, Nagar Palika, or Gram Panchayat",
    citizenTip: "Register within 21 days of birth to avoid late fees or extra verification.",
  },
  {
    service: "Voter ID",
    description:
      "Elector Photo Identity Card (EPIC) for Indian citizens aged 18 and above.",
    requiredDocuments: ["Age proof", "Address proof", "Passport-size photo"],
    optionalDocuments: ["Aadhaar", "Existing family member's EPIC reference"],
    whereToApply: "Election Commission voter services portal or local electoral office",
    citizenTip: "You can download an e-EPIC once your application is approved.",
  },
  {
    service: "Aadhaar Address Update",
    description: "Update the address recorded on your Aadhaar.",
    requiredDocuments: ["Aadhaar number", "Valid address proof"],
    optionalDocuments: ["Registered mobile number for OTP"],
    whereToApply: "myAadhaar online portal (UIDAI) or an Aadhaar Seva Kendra",
    citizenTip: "Keep your mobile number linked to Aadhaar for OTP-based updates.",
  },
  {
    service: "Passport",
    description: "Travel document issued via Passport Seva.",
    requiredDocuments: ["Proof of identity", "Address proof", "Date-of-birth proof"],
    optionalDocuments: ["Old passport (for renewal)", "Non-ECR proof (education certificate)"],
    whereToApply: "Passport Seva portal, then a PSK/POPSK appointment",
    citizenTip: "Ensure your name and address match across documents to avoid police-verification delays.",
  },
  {
    service: "Driving License",
    description: "Learner's and permanent driving license via the RTO.",
    requiredDocuments: ["Age proof", "Address proof", "Passport-size photos"],
    optionalDocuments: ["Learner's License (for permanent DL)", "Medical certificate (if applicable)"],
    whereToApply: "Parivahan Sarathi portal and your regional RTO",
    citizenTip: "Practise the driving test route; carry your own vehicle if the RTO requires it.",
  },
  {
    service: "Ration Card",
    description: "Card for subsidised food grains via the Public Distribution System.",
    requiredDocuments: [
      "Aadhaar of family members",
      "Address proof",
      "Income proof",
      "Passport-size photo",
    ],
    optionalDocuments: ["Cancelled cheque / bank passbook"],
    whereToApply: "State Food & Civil Supplies department (portal or ration office)",
    citizenTip: "Link Aadhaar with the ration card to enable One Nation One Ration Card portability.",
  },
  {
    service: "Income Certificate",
    description: "Certificate proving your family's annual income, issued by the revenue authority.",
    requiredDocuments: ["Aadhaar", "Address proof", "Income proof (salary slip/ITR/affidavit)"],
    optionalDocuments: ["Ration card", "Employer certificate"],
    whereToApply: "State e-district portal, Tehsil office, or CSC",
    citizenTip: "Income certificates are usually valid for a limited period — check your state's rule.",
  },
  {
    service: "Caste Certificate",
    description: "SC/ST/OBC certificate used for reservations and welfare schemes.",
    requiredDocuments: ["Aadhaar", "Address proof", "Caste proof / old records"],
    optionalDocuments: ["Family member's caste certificate", "School leaving certificate"],
    whereToApply: "State e-district portal, Tehsil/SDM office, or CSC",
    citizenTip: "A blood-relative's existing caste certificate greatly speeds up verification.",
  },
  {
    service: "Domicile Certificate",
    description: "Certificate proving permanent residence in a state.",
    requiredDocuments: ["Aadhaar", "Address proof", "Proof of continuous residence"],
    optionalDocuments: ["School records", "Utility bills", "Voter ID"],
    whereToApply: "State e-district portal, Tehsil/SDM office, or CSC",
    citizenTip: "Often required for state education quotas and government jobs.",
  },
  {
    service: "PM Awas Yojana",
    description: "Financial assistance for eligible families to build or buy a pucca house.",
    requiredDocuments: ["Aadhaar", "Income proof", "Bank account details"],
    optionalDocuments: ["Property/plot details", "Caste certificate (if applicable)"],
    whereToApply: "Official PMAY portal, Urban Local Body, or Gram Panchayat",
    citizenTip: "Link your bank account with Aadhaar for smooth subsidy transfer.",
  },
  {
    service: "Ayushman Bharat",
    description: "Health cover (PM-JAY) for eligible families at empanelled hospitals.",
    requiredDocuments: ["Aadhaar", "Mobile number"],
    optionalDocuments: ["Ration card / eligibility reference"],
    whereToApply: "Official PM-JAY portal, CSC, or an empanelled hospital help desk",
    citizenTip: "Confirm the hospital is empanelled before admission for cashless benefits.",
  },
  {
    service: "PM Kisan",
    description: "Income support for eligible landholding farmer families.",
    requiredDocuments: ["Aadhaar", "Land ownership records", "Aadhaar-linked bank account"],
    optionalDocuments: ["Ration card"],
    whereToApply: "Official PM-KISAN portal, agriculture department office, or CSC",
    citizenTip: "Complete e-KYC and keep land records updated, or installments may be held.",
  },
];

const byService: Record<string, ServiceDocumentRequirement> = Object.fromEntries(
  DOCUMENT_REQUIREMENTS.map((d) => [d.service, d]),
);

/** Get requirements for one service, or null if unknown. */
export function getDocumentRequirements(
  service: string,
): ServiceDocumentRequirement | null {
  return byService[service] ?? null;
}

/** List of all services with document guidance. */
export function getAllServices(): string[] {
  return DOCUMENT_REQUIREMENTS.map((d) => d.service);
}

export type ReadinessResult = {
  service: string;
  readyDocuments: string[];
  missingDocuments: string[];
  optionalDocuments: string[];
  readinessScore: number;
  summary: string;
};

/**
 * Compare selected documents against a service's required list and score
 * readiness as the percentage of required documents the citizen has.
 */
export function checkDocumentReadiness(
  service: string,
  selectedDocuments: string[],
): ReadinessResult {
  const requirement = getDocumentRequirements(service);
  const selected = new Set(selectedDocuments);

  if (!requirement) {
    return {
      service,
      readyDocuments: [],
      missingDocuments: [],
      optionalDocuments: [],
      readinessScore: 0,
      summary: "No document guidance found for this service.",
    };
  }

  const readyDocuments = requirement.requiredDocuments.filter((d) =>
    selected.has(d),
  );
  const missingDocuments = requirement.requiredDocuments.filter(
    (d) => !selected.has(d),
  );

  const total = requirement.requiredDocuments.length;
  const readinessScore =
    total === 0 ? 100 : Math.round((readyDocuments.length / total) * 100);

  let summary: string;
  if (readinessScore >= 80) {
    summary = "You are almost ready to apply.";
  } else if (readinessScore >= 40) {
    summary =
      "You have some documents ready. Please arrange the missing ones.";
  } else {
    summary = "You need to collect more documents before applying.";
  }

  return {
    service,
    readyDocuments,
    missingDocuments,
    optionalDocuments: requirement.optionalDocuments,
    readinessScore,
    summary,
  };
}
