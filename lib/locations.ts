/**
 * Lightweight India location data for autocomplete suggestions.
 *
 * No external package or API — just curated lists rendered into native HTML
 * <datalist> elements. Used by the Report Issue and Scheme Finder forms to
 * help citizens fill in a complete address (city, state).
 */

export const INDIAN_STATES: string[] = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Jammu and Kashmir",
  "Ladakh",
  "Puducherry",
  "Chandigarh",
  "Andaman and Nicobar Islands",
];

export const MAJOR_CITIES: string[] = [
  "Mumbai",
  "Delhi",
  "Bengaluru",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Pune",
  "Ahmedabad",
  "Jaipur",
  "Surat",
  "Lucknow",
  "Kanpur",
  "Nagpur",
  "Indore",
  "Bhopal",
  "Patna",
  "Vadodara",
  "Ghaziabad",
  "Ludhiana",
  "Coimbatore",
  "Kochi",
  "Visakhapatnam",
  "Chandigarh",
  "Guwahati",
  "Bhubaneswar",
  "Thiruvananthapuram",
  "Ranchi",
  "Raipur",
  "Dehradun",
  "Varanasi",
  "Nashik",
  "Madurai",
  "Mysuru",
  "Amritsar",
];

/** State name suggestions for a <datalist>. */
export function getStateSuggestions(): string[] {
  return INDIAN_STATES;
}

/** City suggestions for a <datalist>. */
export function getCitySuggestions(): string[] {
  return MAJOR_CITIES;
}

/** Validate a 6-digit Indian pincode (must not start with 0). */
export function isValidPincode(pincode: string): boolean {
  return /^[1-9][0-9]{5}$/.test(pincode.trim());
}
