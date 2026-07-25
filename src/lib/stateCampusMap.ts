// State → Campus mapping (per Sunstone DB)
// Source: State_city_campus.xlsx provided by ops team

export interface CampusMapping {
  city: string;
  campusCode: string;
  campusId: number;
}

export const STATE_CAMPUS_MAP: Record<string, CampusMapping> = {
  "Andhra Pradesh": { city: "Amaravati", campusCode: "RITB", campusId: 14924 },
  "Arunachal Pradesh": { city: "Itanagar", campusCode: "ADTU", campusId: 16 },
  "Assam": { city: "Guwahati", campusCode: "ADTU", campusId: 16 },
  "Bihar": { city: "Patna", campusCode: "SAGE", campusId: 9 },
  "Chhattisgarh": { city: "Raipur", campusCode: "SAGE", campusId: 9 },
  "Goa": { city: "Panaji", campusCode: "RITB", campusId: 14924 },
  "Gujarat": { city: "Gandhinagar", campusCode: "VGUJ", campusId: 1123 },
  "Haryana": { city: "Sonipat", campusCode: "IITM", campusId: 14818 },
  "Himachal Pradesh": { city: "Shimla", campusCode: "RBU", campusId: 7 },
  "Jharkhand": { city: "Ranchi", campusCode: "SAGE", campusId: 9 },
  "Karnataka": { city: "Bengaluru", campusCode: "RITB", campusId: 14924 },
  "Kerala": { city: "Thiruvananthapuram", campusCode: "RITB", campusId: 14924 },
  "Madhya Pradesh": { city: "Indore", campusCode: "SAGE", campusId: 9 },
  "Maharashtra": { city: "Mumbai", campusCode: "RITB", campusId: 14924 },
  "Manipur": { city: "Imphal", campusCode: "ADTU", campusId: 16 },
  "Meghalaya": { city: "Shillong", campusCode: "ADTU", campusId: 16 },
  "Mizoram": { city: "Aizawl", campusCode: "ADTU", campusId: 16 },
  "Nagaland": { city: "Kohima", campusCode: "ADTU", campusId: 16 },
  "Odisha": { city: "Bhubaneswar", campusCode: "RITB", campusId: 14924 },
  "Punjab": { city: "Mohali", campusCode: "RBU", campusId: 7 },
  "Rajasthan": { city: "Jaipur", campusCode: "VGUJ", campusId: 1123 },
  "Sikkim": { city: "Gangtok", campusCode: "ADTU", campusId: 16 },
  "Tamil Nadu": { city: "Chennai", campusCode: "RITB", campusId: 14924 },
  "Telangana": { city: "Hyderabad", campusCode: "RITB", campusId: 14924 },
  "Tripura": { city: "Agartala", campusCode: "ADTU", campusId: 16 },
  "Uttar Pradesh": { city: "Ghaziabad", campusCode: "HITECH", campusId: 14817 },
  "Uttarakhand": { city: "Dehradun", campusCode: "ITM", campusId: 15667 },
  "West Bengal": { city: "Kolkata", campusCode: "HITECH", campusId: 14817 },
  // Union Territories
  "Delhi": { city: "Ghaziabad", campusCode: "HITECH", campusId: 14817 },
  "Chandigarh": { city: "Mohali", campusCode: "RBU", campusId: 7 },
  "Jammu and Kashmir": { city: "Mohali", campusCode: "RBU", campusId: 7 },
  "Ladakh": { city: "Mohali", campusCode: "RBU", campusId: 7 },
  "Puducherry": { city: "Chennai", campusCode: "RITB", campusId: 14924 },
  "Andaman and Nicobar Islands": { city: "Chennai", campusCode: "RITB", campusId: 14924 },
  "Lakshadweep": { city: "Thiruvananthapuram", campusCode: "RITB", campusId: 14924 },
  "Dadra and Nagar Haveli and Daman and Diu": { city: "Mumbai", campusCode: "RITB", campusId: 14924 },
};

export function getCampusForState(state?: string | null): CampusMapping | null {
  if (!state) return null;
  return STATE_CAMPUS_MAP[state] ?? null;
}

export const MAPPED_STATES = Object.keys(STATE_CAMPUS_MAP);