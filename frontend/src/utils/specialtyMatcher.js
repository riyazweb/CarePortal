export const SPECIALTY_KEYWORDS = {
  "GastroIntestinal Surgeon": [
    "gallbladder", "gallstone", "appendix", "hernia", "colon", "bowel",
    "gi", "pancreas", "liver", "stomach", "abdomen", "ulcer", "intestinal", "fistula", "piles"
  ],
  "Gastroenterologist": [
    "stomach", "abdomen", "liver", "acid", "reflux", "gerd", "ulcer",
    "gastritis", "digestion", "constipation", "diarrhea", "jaundice", "nausea", "bloating", "ibs", "gastro"
  ],
  "General Physician": [
    "fever", "cold", "flu", "cough", "fatigue", "weakness", "viral",
    "infection", "allergy", "asthma", "headache", "checkup", "dengue", "malaria", "typhoid"
  ],
  "General Surgeon": [
    "surgery", "hernia", "appendix", "lump", "cyst", "abscess", "tumor",
    "wound", "biopsy", "piles", "hemorrhoids", "varicose", "thyroid nodule", "lipoma"
  ],
  "Gynecologist/Obstetrician": [
    "pregnancy", "pregnant", "period", "menstrual", "pcos", "pcod",
    "uterus", "ovary", "pelvic", "fertility", "prenatal", "maternity", "gynec", "fibroid", "cramps"
  ],
  "Internal Medicine": [
    "diabetes", "hypertension", "blood pressure", "bp", "cholesterol",
    "thyroid", "kidney", "anemia", "chronic", "arthritis", "autoimmune", "heart", "glucose"
  ],
  "Laparoscopic Surgeon": [
    "laparoscopic", "gallstone", "gallbladder", "appendix", "hernia",
    "keyhole", "minimally invasive", "bariatric", "weight loss"
  ],
  "Pain Management Specialist": [
    "pain", "chronic pain", "back pain", "neck pain", "sciatica",
    "nerve pain", "neuropathy", "migraine", "joint pain", "fibromyalgia", "spine", "knee pain"
  ],
  "Plastic Surgeon": [
    "burn", "scar", "keloid", "reconstructive", "skin graft", "cleft",
    "cosmetic", "facial", "trauma", "hand injury", "rhinoplasty", "wound"
  ],
};

export function matchSpecialtiesFromText(text) {
  const lower = (text || "").toLowerCase();
  if (!lower.trim()) return [];

  const scored = [];
  for (const [specialty, keywords] of Object.entries(SPECIALTY_KEYWORDS)) {
    const score = keywords.reduce((acc, kw) => (lower.includes(kw) ? acc + 1 : acc), 0);
    if (score > 0) {
      scored.push({ specialty, score });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.map((item) => item.specialty);
}

export function getRecommendedDoctorIds(text, doctors) {
  const matchedSpecialties = matchSpecialtiesFromText(text);
  if (matchedSpecialties.length === 0) return [];

  const specSet = new Set(matchedSpecialties.map((s) => s.toLowerCase()));
  return doctors
    .filter((d) => specSet.has((d.specialization || "").toLowerCase()))
    .sort((a, b) => b.experience_years - a.experience_years)
    .map((d) => d.id);
}
