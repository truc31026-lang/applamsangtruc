export type SeverityLevel = 'Nhẹ' | 'Trung bình' | 'Nghiêm trọng';

export type ChatRole = 'user' | 'model';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: string;
  isError?: boolean;
}

export interface SampleClinicalCase {
  id: string;
  title: string;
  specialty: string;
  description: string;
  medicationsText: string;
  patientContext: string;
}

export interface QuickPromptItem {
  id: string;
  label: string;
  prompt: string;
}
