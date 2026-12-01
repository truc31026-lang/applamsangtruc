export type SeverityLevel = 'Nhẹ' | 'Trung bình' | 'Nghiêm trọng';

export interface NormalizedDrug {
  inputName: string;
  genericName: string;
  pharmacologicalClass: string;
}

export interface DrugInteractionItem {
  id: string;
  drugA: string;
  drugB: string;
  severity: SeverityLevel;
  mechanismType: string;
  mechanismExplanation: string;
  clinicalConsequence: string;
  managementRecommendation: string;
}

export interface InteractionAnalysisResult {
  normalizedDrugs: NormalizedDrug[];
  overallRiskSummary: string;
  interactions: DrugInteractionItem[];
  studyNotes: string[];
  medicalDisclaimer: string;
}

export interface SampleClinicalCase {
  id: string;
  title: string;
  specialty: string;
  description: string;
  medicationsText: string;
  patientContext: string;
}
