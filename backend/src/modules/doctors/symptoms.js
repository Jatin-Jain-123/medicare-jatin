/**
 * Symptom → specialization mapping used by doctor search
 * (e.g. searching "fever" also returns General Physicians).
 * Keys are matched as case-insensitive substrings of the search term.
 */
export const SYMPTOM_MAP = {
  fever: ['General Physician'],
  cold: ['General Physician', 'ENT Specialist'],
  cough: ['General Physician', 'ENT Specialist'],
  flu: ['General Physician'],
  infection: ['General Physician'],
  diabetes: ['General Physician'],
  sugar: ['General Physician'],
  chest: ['Cardiologist'],
  heart: ['Cardiologist'],
  bp: ['Cardiologist', 'General Physician'],
  'blood pressure': ['Cardiologist', 'General Physician'],
  palpitation: ['Cardiologist'],
  breath: ['Cardiologist', 'General Physician'],
  skin: ['Dermatologist'],
  rash: ['Dermatologist'],
  acne: ['Dermatologist'],
  itch: ['Dermatologist'],
  hair: ['Dermatologist'],
  child: ['Pediatrician'],
  baby: ['Pediatrician'],
  vaccin: ['Pediatrician'],
  bone: ['Orthopedic'],
  joint: ['Orthopedic'],
  knee: ['Orthopedic'],
  fracture: ['Orthopedic'],
  'back pain': ['Orthopedic'],
  headache: ['Neurologist', 'General Physician'],
  migraine: ['Neurologist'],
  seizure: ['Neurologist'],
  numb: ['Neurologist'],
  dizz: ['Neurologist', 'ENT Specialist'],
  ear: ['ENT Specialist'],
  nose: ['ENT Specialist'],
  throat: ['ENT Specialist', 'General Physician'],
  sinus: ['ENT Specialist'],
  pregnan: ['Gynecologist'],
  period: ['Gynecologist'],
  pcos: ['Gynecologist'],
  anxiety: ['Psychiatrist'],
  depress: ['Psychiatrist'],
  stress: ['Psychiatrist'],
  sleep: ['Psychiatrist'],
};

/** Word-prefix match so "fevers" → fever, "vaccination" → vaccin, but "heart" ≠ "ear". */
export function specializationsForSymptom(term) {
  const text = term.toLowerCase().trim();
  const words = text.split(/[^a-z]+/).filter(Boolean);
  const out = new Set();
  for (const [symptom, specs] of Object.entries(SYMPTOM_MAP)) {
    const hit = symptom.includes(' ')
      ? text.includes(symptom)
      : words.some((w) => w.startsWith(symptom) || (w.length >= 3 && symptom.startsWith(w)));
    if (hit) specs.forEach((s) => out.add(s));
  }
  return [...out];
}
