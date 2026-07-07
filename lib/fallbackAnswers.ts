/**
 * Offline fallback FAQ database for Smart Bharat.
 *
 * These answers power two quota-safe behaviours:
 *   1. FAQ-first: common questions are answered instantly WITHOUT calling
 *      Gemini (source "faq").
 *   2. Safe fallback: if the AI key is missing, quota is exhausted, cooldown is
 *      active, or a call fails, we still return a useful answer (source
 *      "fallback" / "rate-limit" / "daily-limit" / "cooldown").
 *
 * Matching is a lightweight lowercase keyword scorer — no external deps.
 * Government processes vary by state/city, so answers are practical general
 * guidance and intentionally avoid inventing official links. Each answer is
 * detailed enough to show directly to judges even without Gemini.
 */

export type FallbackFaq = {
  /** Stable id (kebab-case). */
  id: string;
  /** Human-readable topic, also returned as `matchedFaq`. */
  title: string;
  /** Grouping label for the topic. */
  category: string;
  /** A representative citizen question for this topic. */
  question: string;
  /** Lowercase keywords (single words score +1, phrases +2) used for matching. */
  keywords: string[];
  /** Structured, citizen-friendly answer. */
  answer: string;
};

function block(lines: string[]): string {
  return lines.join("\n");
}

export const FALLBACK_FAQS: FallbackFaq[] = [
  {
    id: "birth-certificate",
    title: "Birth certificate",
    category: "Certificates",
    question: "How do I get a birth certificate?",
    keywords: ["birth", "newborn", "born", "janm"],
    answer: block([
      "Short answer: A birth certificate is issued by your local municipal body or gram panchayat, usually within 21 days of birth.",
      "",
      "Steps:",
      "1. Register the birth at the hospital or with your local registrar.",
      "2. Fill the birth registration form (online portal or municipal office).",
      "3. Submit proof of birth and parents' identity.",
      "4. Collect the certificate or download it once issued.",
      "",
      "Documents: Hospital discharge/birth proof, parents' ID (Aadhaar), address proof.",
      "Where to apply: Municipal Corporation, Nagar Palika, or Gram Panchayat; many states offer an online civil registration portal.",
      "Timeline: 7–21 days if registered on time.",
      "Tip: Register within 21 days to avoid late fees or extra verification.",
    ]),
  },
  {
    id: "death-certificate",
    title: "Death certificate",
    category: "Certificates",
    question: "How do I get a death certificate?",
    keywords: ["death", "deceased", "mrityu", "died", "expired"],
    answer: block([
      "Short answer: A death certificate is issued by the local municipal/panchayat registrar, ideally registered within 21 days.",
      "",
      "Steps:",
      "1. Report the death to the local registrar (hospitals report institutional deaths).",
      "2. Fill the death registration form.",
      "3. Submit medical cause-of-death proof and applicant ID.",
      "4. Collect or download the certificate once issued.",
      "",
      "Documents: Medical proof of death, deceased's ID/Aadhaar, applicant's ID, address proof.",
      "Where to apply: Municipal Corporation, Nagar Palika, or Gram Panchayat (or state civil registration portal).",
      "Timeline: 7–21 days.",
      "Tip: Ask for multiple certified copies — they are needed for insurance, pension, and property matters.",
    ]),
  },
  {
    id: "voter-id",
    title: "Voter ID",
    category: "Identity & Documents",
    question: "What documents are needed for voter ID?",
    keywords: ["voter", "id", "epic", "election", "electoral", "matdata"],
    answer: block([
      "Short answer: Apply for a Voter ID (EPIC) if you are an Indian citizen aged 18+ using Form 6 on the national voter services portal.",
      "",
      "Steps:",
      "1. Register on the Election Commission's voter services portal.",
      "2. Fill Form 6 for a new voter registration.",
      "3. Upload a photo, age proof, and address proof.",
      "4. Track the application; a Booth Level Officer may verify details.",
      "",
      "Documents: Age proof (birth certificate/10th marksheet), address proof, passport-size photo.",
      "Where to apply: Election Commission voter services portal or your local electoral office.",
      "Timeline: A few weeks after verification.",
      "Tip: You can download an e-EPIC (digital Voter ID) once your application is approved.",
    ]),
  },
  {
    id: "aadhaar-update",
    title: "Aadhaar address update",
    category: "Identity & Documents",
    question: "How can I update my Aadhaar address?",
    keywords: ["aadhaar", "aadhar", "uidai", "update", "biometric", "enrolment", "enrollment"],
    answer: block([
      "Short answer: Update Aadhaar details (address, mobile, name, DOB) online or at an Aadhaar Seva Kendra.",
      "",
      "Steps:",
      "1. For address changes, use the official myAadhaar online portal.",
      "2. For name/DOB/biometric updates, visit an Aadhaar Seva Kendra.",
      "3. Submit valid supporting proof for the field you are changing.",
      "4. Note the URN/SRN and track the update status.",
      "",
      "Documents: Proof of identity/address as required for the specific field.",
      "Where to apply: myAadhaar online portal (UIDAI) or an Aadhaar Seva Kendra.",
      "Timeline: Usually updated within a few days to two weeks.",
      "Tip: Keep your mobile number linked to Aadhaar for OTP-based services.",
    ]),
  },
  {
    id: "pan-card",
    title: "PAN card",
    category: "Identity & Documents",
    question: "How do I apply for a PAN card?",
    keywords: ["pan", "nsdl", "utiitsl", "e-pan"],
    answer: block([
      "Short answer: Apply for a PAN card online (Form 49A for residents) through the authorized income-tax service providers.",
      "",
      "Steps:",
      "1. Fill Form 49A on an authorized PAN service portal.",
      "2. Provide identity, address, and date-of-birth proof.",
      "3. Complete e-KYC/e-sign or send physical documents.",
      "4. Receive e-PAN by email and the physical card by post.",
      "",
      "Documents: Aadhaar/ID proof, address proof, DOB proof, photo.",
      "Where to apply: Authorized PAN service providers (online) or their centres.",
      "Timeline: e-PAN in a few days; physical card in about two weeks.",
      "Tip: Instant e-PAN via Aadhaar is available for free on the income-tax portal if your mobile is linked to Aadhaar.",
    ]),
  },
  {
    id: "passport",
    title: "Passport",
    category: "Identity & Documents",
    question: "How do I apply for a passport?",
    keywords: ["passport", "psk", "popsk", "tatkal", "visa"],
    answer: block([
      "Short answer: Apply for a passport online via Passport Seva, then visit a Passport Seva Kendra (PSK) for verification.",
      "",
      "Steps:",
      "1. Register and log in on the Passport Seva portal.",
      "2. Fill the application and pay the fee online.",
      "3. Book an appointment at a PSK or Post Office PSK.",
      "4. Attend with originals; police verification may follow.",
      "",
      "Documents: Proof of identity, address proof, DOB proof (Aadhaar, birth certificate, etc.).",
      "Where to apply: Passport Seva portal, then a PSK/POPSK.",
      "Timeline: Normal service in a few weeks; Tatkal is faster.",
      "Tip: Ensure your name and address match across documents to avoid delays in police verification.",
    ]),
  },
  {
    id: "driving-license",
    title: "Driving license",
    category: "Identity & Documents",
    question: "How do I apply for a driving license?",
    keywords: ["driving", "license", "licence", "learner", "rto", "parivahan", "sarathi"],
    answer: block([
      "Short answer: Get a Learner's License first, then apply for a permanent Driving License after a driving test at the RTO.",
      "",
      "Steps:",
      "1. Apply for a Learner's License on the Parivahan Sarathi portal.",
      "2. Pass the online learner's test on traffic rules.",
      "3. After the mandatory waiting period, apply for the permanent DL.",
      "4. Pass the driving test at the RTO.",
      "",
      "Documents: Age proof, address proof, passport-size photos, Learner's License.",
      "Where to apply: Parivahan Sarathi portal and your regional RTO.",
      "Timeline: Learner's is quick; permanent DL after the driving test.",
      "Tip: Practise the driving test route and carry your own vehicle if the RTO requires it.",
    ]),
  },
  {
    id: "ration-card",
    title: "Ration card",
    category: "Schemes & Welfare",
    question: "How do I get a ration card?",
    keywords: ["ration", "pds", "grain", "fps"],
    answer: block([
      "Short answer: Apply for a ration card through your state's Food & Civil Supplies department for subsidized food grains.",
      "",
      "Steps:",
      "1. Visit your state's food/PDS portal or the local ration office.",
      "2. Fill the application and add family member details.",
      "3. Submit identity, address, and income proof.",
      "4. Complete verification and collect the card.",
      "",
      "Documents: Aadhaar of family members, address proof, income proof, passport photo.",
      "Where to apply: State Food & Civil Supplies department (online portal or ration office).",
      "Timeline: A few weeks after verification.",
      "Tip: Link Aadhaar with the ration card to enable One Nation One Ration Card portability.",
    ]),
  },
  {
    id: "income-certificate",
    title: "Income certificate",
    category: "Certificates",
    question: "What documents are needed for income certificate?",
    keywords: ["income", "salary", "earning", "aay"],
    answer: block([
      "Short answer: An income certificate proves your family's annual income and is issued by your state revenue authority (Tehsildar/SDM).",
      "",
      "Steps:",
      "1. Apply on your state's e-district/citizen services portal.",
      "2. Fill income details and the purpose.",
      "3. Upload identity, address, and income proofs.",
      "4. Collect the digitally signed certificate after verification.",
      "",
      "Documents: Aadhaar, address proof, income proof (salary slip/ITR/affidavit), ration card if asked.",
      "Where to apply: State e-district portal, Tehsil office, or CSC (Common Service Centre).",
      "Timeline: About 7–15 days.",
      "Tip: Income certificates are usually valid for a limited period (often one year) — check your state's rule.",
    ]),
  },
  {
    id: "caste-certificate",
    title: "Caste certificate",
    category: "Certificates",
    question: "How do I get a caste certificate?",
    keywords: ["caste", "sc", "st", "obc", "jaati", "reservation"],
    answer: block([
      "Short answer: A caste certificate (SC/ST/OBC) is issued by your state revenue authority and is used for reservations and welfare schemes.",
      "",
      "Steps:",
      "1. Apply on your state's e-district/citizen services portal.",
      "2. Provide caste details and family reference proof.",
      "3. Upload identity, address, and caste proof.",
      "4. Collect the certificate after verification.",
      "",
      "Documents: Aadhaar, address proof, family member's caste certificate or old records, application form.",
      "Where to apply: State e-district portal, Tehsil/SDM office, or CSC.",
      "Timeline: About 15–30 days.",
      "Tip: A blood-relative's existing caste certificate greatly speeds up verification.",
    ]),
  },
  {
    id: "domicile-certificate",
    title: "Domicile certificate",
    category: "Certificates",
    question: "How do I get a domicile certificate?",
    keywords: ["domicile", "residence", "resident", "nivas"],
    answer: block([
      "Short answer: A domicile/residence certificate proves you are a permanent resident of a state and is issued by the revenue authority.",
      "",
      "Steps:",
      "1. Apply on your state's e-district/citizen services portal.",
      "2. Enter residence details and duration of stay.",
      "3. Upload identity, address, and proof of continuous residence.",
      "4. Collect the certificate after verification.",
      "",
      "Documents: Aadhaar, address proof, proof of stay (voter ID/school records/utility bills), photo.",
      "Where to apply: State e-district portal, Tehsil/SDM office, or CSC.",
      "Timeline: About 7–21 days.",
      "Tip: Domicile certificates are often required for state education quotas and government jobs.",
    ]),
  },
  {
    id: "pm-awas-yojana",
    title: "PM Awas Yojana",
    category: "Schemes & Welfare",
    question: "How do I apply for PM Awas Yojana?",
    keywords: ["awas", "yojana", "pmay", "housing", "pucca", "ghar", "low-income"],
    answer: block([
      "Short answer: Pradhan Mantri Awas Yojana (PMAY) helps eligible families get financial assistance for a pucca house.",
      "",
      "Steps:",
      "1. Check eligibility (income category, no pucca house owned).",
      "2. Apply via the official PMAY portal or through your ULB/gram panchayat.",
      "3. Provide Aadhaar and income details.",
      "4. Track approval and the sanctioned assistance.",
      "",
      "Documents: Aadhaar, income proof, bank account details, property/plot details.",
      "Where to apply: Official PMAY portal, Urban Local Body, or Gram Panchayat.",
      "Timeline: Varies by state and beneficiary verification.",
      "Tip: Ensure your bank account is linked to Aadhaar for smooth subsidy transfer; check your state or city's official portal for current rules.",
    ]),
  },
  {
    id: "ayushman-bharat",
    title: "Ayushman Bharat",
    category: "Schemes & Welfare",
    question: "How do I apply for Ayushman Bharat?",
    keywords: ["ayushman", "pmjay", "health", "hospital", "cashless", "medical"],
    answer: block([
      "Short answer: Ayushman Bharat (PM-JAY) gives eligible families health cover for cashless treatment at empanelled hospitals.",
      "",
      "Steps:",
      "1. Check eligibility using your mobile/ration/Aadhaar on the official PM-JAY portal.",
      "2. Complete e-KYC to generate your Ayushman card.",
      "3. Download the card or collect it from a CSC/empanelled hospital.",
      "4. Use it for cashless treatment at empanelled hospitals.",
      "",
      "Documents: Aadhaar, ration card/eligibility reference, mobile number.",
      "Where to apply: Official PM-JAY portal, CSC, or empanelled hospital help desk.",
      "Timeline: Card generation is often same-day after e-KYC.",
      "Tip: Confirm the hospital is empanelled before admission to get cashless benefits.",
    ]),
  },
  {
    id: "pm-kisan",
    title: "PM Kisan",
    category: "Schemes & Welfare",
    question: "How do I apply for PM Kisan?",
    keywords: ["kisan", "pmkisan", "farmer", "agriculture", "krishi", "samman"],
    answer: block([
      "Short answer: PM-KISAN gives eligible landholding farmer families income support in equal installments via direct bank transfer.",
      "",
      "Steps:",
      "1. Register on the official PM-KISAN portal or via your local agriculture office/CSC.",
      "2. Provide Aadhaar, land records, and bank details.",
      "3. Complete mandatory e-KYC.",
      "4. Track beneficiary status and installment credits.",
      "",
      "Documents: Aadhaar, land ownership records, Aadhaar-linked bank account.",
      "Where to apply: Official PM-KISAN portal, agriculture department office, or CSC.",
      "Timeline: Installments are released periodically through the year.",
      "Tip: Complete e-KYC and keep land records updated, or installments may be held.",
    ]),
  },
  {
    id: "streetlight-complaint",
    title: "Streetlight complaint",
    category: "Public Complaints",
    question: "How do I report a broken streetlight?",
    keywords: ["streetlight", "street light", "lamp", "lamppost", "pole"],
    answer: block([
      "Short answer: Report a broken or non-working streetlight to your municipal corporation's grievance system.",
      "",
      "Steps:",
      "1. Note the exact pole number/location and the problem.",
      "2. Raise a complaint on your city's municipal app/portal or helpline.",
      "3. Save the complaint ID for tracking.",
      "4. Follow up if it is not resolved in the promised time.",
      "",
      "Documents: None usually; a photo and location help.",
      "Where to apply: Municipal corporation grievance app/portal or city helpline.",
      "Timeline: Typically a few days depending on the ward.",
      "Tip: Sharing a photo and a nearby landmark speeds up field-team action.",
    ]),
  },
  {
    id: "garbage-complaint",
    title: "Garbage complaint",
    category: "Public Complaints",
    question: "How can I report garbage collection issues?",
    keywords: ["garbage", "waste", "trash", "swachh", "dustbin", "kachra", "collection"],
    answer: block([
      "Short answer: Report uncollected garbage or sanitation issues to your municipal body, often via the Swachhata grievance channels.",
      "",
      "Steps:",
      "1. Note the location and type of issue (uncollected waste, overflowing bin, etc.).",
      "2. File a complaint on your city's municipal/Swachhata app or helpline.",
      "3. Attach a photo if possible and save the complaint ID.",
      "4. Track and escalate if unresolved.",
      "",
      "Documents: None; a photo and location help.",
      "Where to apply: Municipal corporation app/portal or the Swachhata grievance channel.",
      "Timeline: Usually 1–3 days.",
      "Tip: Report recurring hotspots so the ward can schedule regular pickups.",
    ]),
  },
  {
    id: "water-supply-issue",
    title: "Water supply issue",
    category: "Public Complaints",
    question: "How do I report a water supply problem?",
    keywords: ["water", "pipeline", "tap", "leak", "shortage", "jal", "drinking"],
    answer: block([
      "Short answer: Report no-water, low-pressure, or pipeline leak issues to your local water board or municipal water department.",
      "",
      "Steps:",
      "1. Identify the issue (no supply, contamination, leakage) and location.",
      "2. Contact your water board/municipal helpline or portal.",
      "3. Provide your connection number if available and save the complaint ID.",
      "4. Follow up until restored.",
      "",
      "Documents: Water connection/consumer number if available.",
      "Where to apply: Local water board or municipal water department helpline/portal.",
      "Timeline: Emergencies (major leaks/contamination) are prioritized.",
      "Tip: For suspected contamination, avoid drinking the water and report immediately.",
    ]),
  },
  {
    id: "road-damage-complaint",
    title: "Road damage complaint",
    category: "Public Complaints",
    question: "How do I complain about road damage?",
    keywords: ["road", "pothole", "potholes", "pavement", "footpath", "sadak"],
    answer: block([
      "Short answer: Report potholes and damaged roads to your municipal body or the concerned roads/PWD authority.",
      "",
      "Steps:",
      "1. Note the exact road stretch and the hazard.",
      "2. File a complaint on the municipal app/portal or helpline.",
      "3. Attach a photo and save the complaint ID.",
      "4. Escalate if the hazard is dangerous and unaddressed.",
      "",
      "Documents: None; photo and location help.",
      "Where to apply: Municipal corporation or the roads/PWD authority for that stretch.",
      "Timeline: Dangerous potholes are usually prioritized.",
      "Tip: Mention if it is near a school, hospital, or sharp turn to flag it as high-risk.",
    ]),
  },
  {
    id: "property-tax",
    title: "Property tax",
    category: "Taxes",
    question: "How do I pay property tax?",
    keywords: ["property", "tax", "house tax", "assessment", "sampatti"],
    answer: block([
      "Short answer: Property tax is paid annually to your municipal body, usually online using your property/assessment ID.",
      "",
      "Steps:",
      "1. Find your property ID/assessment number on a past receipt.",
      "2. Open your municipal corporation's property tax portal.",
      "3. Verify dues and pay online.",
      "4. Download the payment receipt for records.",
      "",
      "Documents: Property ID/assessment number, previous receipt, owner details.",
      "Where to apply: Municipal corporation property tax portal or ward office.",
      "Timeline: Payment is instant; early payment may get a rebate.",
      "Tip: Pay before the due date to claim rebates and avoid penalties; check your city's official portal for slabs.",
    ]),
  },
  {
    id: "senior-citizen-benefits",
    title: "Senior citizen benefits",
    category: "Schemes & Welfare",
    question: "What benefits are available for senior citizens?",
    keywords: ["senior", "citizen", "old age", "elderly", "vridha"],
    answer: block([
      "Short answer: Senior citizens can access old-age pension, health benefits, tax relief, and priority services through central/state schemes.",
      "",
      "Steps:",
      "1. Identify relevant schemes (old-age pension, health cover, travel concessions).",
      "2. Apply on your state's social welfare/e-district portal or at the local office.",
      "3. Submit age and identity proof.",
      "4. Track approval and benefit disbursal.",
      "",
      "Documents: Aadhaar/age proof, address proof, bank account details, photo.",
      "Where to apply: State social welfare department, e-district portal, or CSC.",
      "Timeline: Varies by scheme and verification.",
      "Tip: Ask your bank about senior-citizen fixed deposit rates and higher tax exemption limits; rules vary by state.",
    ]),
  },
  {
    id: "widow-pension",
    title: "Widow pension",
    category: "Schemes & Welfare",
    question: "How do I apply for a widow pension?",
    keywords: ["widow", "vidhwa", "widowed"],
    answer: block([
      "Short answer: A widow pension provides monthly financial support to eligible widows through your state's social welfare department.",
      "",
      "Steps:",
      "1. Check eligibility (age and income criteria vary by state).",
      "2. Apply on your state's social welfare/e-district portal or at the local office.",
      "3. Submit the husband's death certificate and your identity/bank details.",
      "4. Track approval; pension is credited to your bank account.",
      "",
      "Documents: Aadhaar, husband's death certificate, income proof, bank passbook, photo.",
      "Where to apply: State social welfare department, e-district portal, or CSC.",
      "Timeline: A few weeks to a couple of months after verification.",
      "Tip: Keep your Aadhaar-linked bank account active so pension transfers are not held; rules vary by state.",
    ]),
  },
  {
    id: "disability-certificate",
    title: "Disability certificate",
    category: "Certificates",
    question: "How do I get a disability certificate?",
    keywords: ["disability", "divyang", "handicap", "udid", "pwd"],
    answer: block([
      "Short answer: A disability certificate and UDID card certify a person's disability and unlock scheme benefits and concessions.",
      "",
      "Steps:",
      "1. Register on the official UDID portal or apply at a designated government hospital.",
      "2. Book a medical assessment by the authorized medical board.",
      "3. Attend the assessment; the disability percentage is certified.",
      "4. Receive the disability certificate and UDID card.",
      "",
      "Documents: Aadhaar, address proof, passport-size photos, relevant medical records.",
      "Where to apply: Official UDID portal or a designated government hospital/CMO office.",
      "Timeline: Depends on the medical board appointment.",
      "Tip: The UDID card works across states, so you avoid repeat assessments; check your state's official portal.",
    ]),
  },
  {
    id: "scholarship",
    title: "Student scholarship",
    category: "Schemes & Welfare",
    question: "How do I apply for a government scholarship?",
    keywords: ["scholarship", "scholarships", "student", "nsp", "chatravritti", "education"],
    answer: block([
      "Short answer: Students can apply for central and state scholarships (merit or income based) through the National Scholarship Portal (NSP) or state portals.",
      "",
      "Steps:",
      "1. Check eligibility for the scholarship (class/course, category, income).",
      "2. Register on the National Scholarship Portal or your state scholarship portal.",
      "3. Fill the form and upload academic, income, and category documents.",
      "4. Submit before the deadline and track the application.",
      "",
      "Documents: Aadhaar, previous marksheet, income certificate, category certificate (if applicable), bank passbook.",
      "Where to apply: National Scholarship Portal (NSP) or your state scholarship portal.",
      "Timeline: Verified over the academic session; deadlines are strict.",
      "Tip: Get your income and category certificates ready early — they are the most common cause of delays.",
    ]),
  },
  {
    id: "police-complaint",
    title: "Police complaint guidance",
    category: "Public Complaints",
    question: "How do I file a police complaint or FIR?",
    keywords: ["police", "fir", "crime", "theft", "cyber", "1930"],
    answer: block([
      "Short answer: You can file a complaint/FIR at the local police station; many states also allow online complaints for non-emergencies.",
      "",
      "Steps:",
      "1. For an emergency or crime in progress, call the police helpline (112) immediately.",
      "2. For non-emergencies, visit the local police station or your state police online portal.",
      "3. Give a clear written account of what happened, with date, time, and place.",
      "4. Collect a copy of the FIR/complaint and note the reference number.",
      "",
      "Documents: Your ID proof and any evidence (photos, documents, details of the incident).",
      "Where to apply: Local police station, state police portal, or the 112 helpline for emergencies.",
      "Timeline: FIR registration for cognizable offences should be immediate.",
      "Tip: For online fraud, report quickly on the national cybercrime helpline (1930) to improve chances of recovery.",
    ]),
  },
  {
    id: "drainage-sewage-issue",
    title: "Drainage/sewage issue",
    category: "Public Complaints",
    question: "How do I report a drainage or sewage problem?",
    keywords: ["drainage", "sewage", "sewer", "drain", "blockage", "overflow", "nala"],
    answer: block([
      "Short answer: Report blocked drains, sewage overflow, or waterlogging to your municipal body or sewerage board.",
      "",
      "Steps:",
      "1. Note the exact location and the problem (blockage, overflow, waterlogging).",
      "2. File a complaint on your city's municipal app/portal or helpline.",
      "3. Attach a photo if possible and save the complaint ID.",
      "4. Escalate during monsoon or health-risk situations.",
      "",
      "Documents: None; a photo and location help.",
      "Where to apply: Municipal corporation or the local sewerage/water board.",
      "Timeline: Health-hazard cases are usually prioritized.",
      "Tip: Overflowing sewage near homes is a health risk — mention this so it is treated as urgent.",
    ]),
  },
  {
    id: "electricity-complaint",
    title: "Electricity complaint",
    category: "Public Complaints",
    question: "How do I report a power cut or electricity problem?",
    keywords: ["electricity", "power", "current", "bijli", "outage", "meter", "discom", "transformer"],
    answer: block([
      "Short answer: Report power cuts, faulty meters, or billing issues to your local electricity distribution company (DISCOM).",
      "",
      "Steps:",
      "1. Note your consumer/account number from a past electricity bill.",
      "2. Contact your DISCOM's helpline, app, or online complaint portal.",
      "3. Describe the issue (no power, fluctuation, meter fault, wrong bill) and location.",
      "4. Save the complaint/docket number and follow up.",
      "",
      "Documents: Consumer/account number; a recent bill helps.",
      "Where to apply: Your local electricity distribution company (DISCOM) helpline or portal.",
      "Timeline: Outages are usually attended quickly; billing corrections take longer.",
      "Tip: For a dangerous sparking wire or fallen line, report it as an emergency and keep people away; check your DISCOM's official portal.",
    ]),
  },
  {
    id: "marriage-certificate",
    title: "Marriage certificate",
    category: "Certificates",
    question: "How do I get a marriage certificate?",
    keywords: ["marriage", "wedding", "shaadi", "vivah", "spouse"],
    answer: block([
      "Short answer: A marriage certificate is the legal proof of marriage, registered with your local registrar or municipal authority.",
      "",
      "Steps:",
      "1. Apply for marriage registration on your state's portal or at the registrar's office.",
      "2. Fill the form with both spouses' details.",
      "3. Submit proofs along with witnesses as required.",
      "4. Attend the appointment; collect the certificate after verification.",
      "",
      "Documents: Age/identity proof of both spouses, address proof, marriage proof/photos, witnesses' ID.",
      "Where to apply: Sub-Registrar/Marriage Registrar office or your state's registration portal.",
      "Timeline: From a few days to a few weeks depending on the Act and state.",
      "Tip: Registering soon after marriage makes documentation for visas, banks, and insurance much easier.",
    ]),
  },
  {
    id: "land-record",
    title: "Land record guidance",
    category: "Land & Property",
    question: "How do I check my land records?",
    keywords: ["land", "record", "records", "khata", "khasra", "patta", "mutation", "bhulekh", "7/12"],
    answer: block([
      "Short answer: Land records (ownership, plot details, mutation) are maintained by your state's revenue department and are often available online.",
      "",
      "Steps:",
      "1. Open your state's land records portal (names vary, e.g. Bhulekh/Dharani/Bhoomi).",
      "2. Search using district, village, and survey/khasra or khata number.",
      "3. View or download the record (RoR / 7-12 / khata extract).",
      "4. For changes after sale/inheritance, apply for mutation at the revenue office.",
      "",
      "Documents: Survey/khasra/khata number; for mutation, sale deed or succession proof.",
      "Where to apply: Your state's land records portal or the local revenue/Tehsil office.",
      "Timeline: Viewing is instant; mutation takes a few weeks.",
      "Tip: Names of portals differ by state — check your state or city's official portal for the exact one.",
    ]),
  },
  {
    id: "public-transport-complaint",
    title: "Public transport complaint",
    category: "Public Complaints",
    question: "How do I complain about public transport (bus/metro/train)?",
    keywords: ["bus", "metro", "train", "transport", "conductor", "auto", "rickshaw", "fare", "overcharging"],
    answer: block([
      "Short answer: Report bus/metro/auto issues (rash driving, overcharging, misbehaviour) to the operating transport authority.",
      "",
      "Steps:",
      "1. Note the vehicle/route number, time, and place of the incident.",
      "2. Use the transport corporation's helpline, app, or complaint portal.",
      "3. Describe the issue clearly and attach a photo/ticket if possible.",
      "4. Save the complaint reference and follow up.",
      "",
      "Documents: Ticket/pass details and vehicle/route number, if available.",
      "Where to apply: The relevant State Road Transport Corporation, metro operator, or RTO (for autos/taxis).",
      "Timeline: Varies by operator; safety issues are prioritized.",
      "Tip: For railways, use the official Rail Madad grievance channel; note the train and coach number.",
    ]),
  },
  {
    id: "gas-subsidy",
    title: "Gas subsidy",
    category: "Schemes & Welfare",
    question: "How do I get my LPG gas subsidy?",
    keywords: ["gas", "lpg", "subsidy", "cylinder", "ujjwala", "dbt", "connection"],
    answer: block([
      "Short answer: LPG subsidy is credited directly to your bank account (DBT) if your Aadhaar and bank details are linked to your gas connection.",
      "",
      "Steps:",
      "1. Ensure your bank account and Aadhaar are linked to your LPG consumer ID.",
      "2. Complete e-KYC with your gas distributor if requested.",
      "3. Book cylinders normally; the subsidy (if applicable) is credited after delivery.",
      "4. Check your bank statement or the gas provider's app for the credit.",
      "",
      "Documents: LPG consumer number, Aadhaar, Aadhaar-linked bank account.",
      "Where to apply: Your LPG distributor or the official oil company (gas provider) app/portal.",
      "Timeline: Subsidy is credited around each refill, if eligible.",
      "Tip: Low-income families can check eligibility for a new connection under PM Ujjwala Yojana; check the official portal.",
    ]),
  },
];

/**
 * Generic message used when no FAQ matches confidently.
 */
export const GENERIC_FALLBACK = block([
  "AI service is temporarily unavailable, but here are general steps you can follow:",
  "",
  "1. Identify the exact service or issue you need help with.",
  "2. Visit your state or city's official government portal, or the nearest citizen service centre (CSC).",
  "3. Keep common documents ready: Aadhaar, address proof, and any relevant certificates.",
  "4. For public issues (streetlight, garbage, water, roads, drainage, electricity), use your municipal corporation or utility's grievance app/helpline and note the complaint ID.",
  "5. For welfare schemes, check eligibility on the official scheme portal before applying.",
  "",
  "Note: Rules and portals vary by state and city — always confirm on your local official portal.",
]);

/** Normalize text into lowercase word tokens. */
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Find the best fallback answer for a user message using keyword overlap.
 * Single-word keywords score +1; multi-word phrases score +2 (they are more
 * specific). Returns the best confident match, or null when nothing matches.
 */
export function findFallbackAnswer(
  message: string,
): { title: string; answer: string; category: string } | null {
  const tokens = new Set(tokenize(message));
  if (tokens.size === 0) return null;

  const lowerMessage = message.toLowerCase();
  let best: FallbackFaq | null = null;
  let bestScore = 0;

  for (const faq of FALLBACK_FAQS) {
    let score = 0;
    for (const keyword of faq.keywords) {
      if (keyword.includes(" ")) {
        if (lowerMessage.includes(keyword)) score += 2;
      } else if (tokens.has(keyword)) {
        score += 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = faq;
    }
  }

  if (best && bestScore >= 1) {
    return { title: best.title, answer: best.answer, category: best.category };
  }
  return null;
}

/** A short list of common FAQ questions for the UI suggestion chips. */
export function getPopularFaqs(): string[] {
  return [
    "How do I get a birth certificate?",
    "What documents are needed for voter ID?",
    "How can I update Aadhaar address?",
    "How do I report a broken streetlight?",
    "How can I report garbage collection issues?",
    "Which schemes can help low-income families?",
    "How do I apply for Ayushman Bharat?",
    "What documents are needed for income certificate?",
    "How do I apply for PM Kisan?",
    "How do I complain about road damage?",
    "How do I get a ration card?",
    "How do I apply for a driving license?",
  ];
}

/**
 * Short note (in the selected language) shown above an English FAQ/fallback
 * answer, so a non-English user understands the detailed steps are in English.
 * The FAQ database is not machine-translated — this only sets expectations.
 */
const UNAVAILABLE_NOTES: Record<string, string> = {
  hindi:
    "विस्तृत उत्तर अभी अंग्रेज़ी में उपलब्ध है। यहाँ सामान्य मार्गदर्शन दिया गया है:",
  tamil:
    "விரிவான பதில் தற்போது ஆங்கிலத்தில் உள்ளது. பொதுவான வழிகாட்டுதல் இங்கே:",
  kannada:
    "ವಿವರವಾದ ಉತ್ತರ ಸದ್ಯಕ್ಕೆ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಲಭ್ಯವಿದೆ. ಸಾಮಾನ್ಯ ಮಾರ್ಗದರ್ಶನ ಇಲ್ಲಿದೆ:",
  telugu:
    "వివరమైన సమాధానం ప్రస్తుతం ఆంగ్లంలో అందుబాటులో ఉంది. సాధారణ మార్గదర్శకం ఇక్కడ ఉంది:",
  marathi:
    "सविस्तर उत्तर सध्या इंग्रजीत उपलब्ध आहे. येथे सर्वसाधारण मार्गदर्शन दिले आहे:",
};

/**
 * Prepend a localized note when the selected language is not English, so the
 * user knows the (English) fallback text below is general guidance.
 */
export function localizeFallbackAnswer(
  answer: string,
  language: string,
): string {
  const note = UNAVAILABLE_NOTES[language.trim().toLowerCase()];
  return note ? `${note}\n\n${answer}` : answer;
}
