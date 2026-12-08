import type {
  QuickPromptItem,
  SampleClinicalCase,
} from '../types/drugInteraction.ts';

export const QUICK_PROMPTS: QuickPromptItem[] = [
  {
    id: 'qp-warfarin-aspirin',
    label: 'Kiểm tra tương tác Warfarin + Aspirin',
    prompt: 'Kiểm tra tương tác Warfarin + Aspirin',
  },
  {
    id: 'qp-spacing',
    label: 'Nên uống các thuốc này cách nhau bao lâu?',
    prompt: 'Nên uống các thuốc này cách nhau bao lâu?',
  },
  {
    id: 'qp-food',
    label: 'Có thực phẩm nào cần kiêng không?',
    prompt: 'Có thực phẩm nào cần kiêng không?',
  },
];

export const SAMPLE_CLINICAL_CASES: SampleClinicalCase[] = [
  {
    id: 'cardio-anticoag',
    title: 'Tim mạch & Chống đông',
    specialty: 'Nội tim mạch',
    description: 'Bệnh nhân rung nhĩ dùng thuốc kháng đông đường uống kèm kháng kết tập tiểu cầu và PPI.',
    medicationsText: 'Warfarin 5mg, Aspirin 81mg, Omeprazole 20mg, Amiodarone 200mg',
    patientContext: 'Nam, 68 tuổi, rung nhĩ mạn tính và tiền sử loét dạ dày',
  },
  {
    id: 'absorption-chelation',
    title: 'Kháng sinh Quinolon & Khoáng chất',
    specialty: 'Hô hấp / Tiết niệu',
    description: 'Phác đồ phối hợp kháng sinh Fluoroquinolon với viên uống bổ sung Canxi và Sắt.',
    medicationsText: 'Ciprofloxacin 500mg, Canxi carbonat 500mg, Sắt fumarat 200mg',
    patientContext: 'Nữ, 45 tuổi, nhiễm khuẩn tiết niệu và đang bổ sung vi chất',
  },
  {
    id: 'neuro-pain',
    title: 'Tâm thần & Giảm đau',
    specialty: 'Thần kinh / Cơ xương khớp',
    description: 'Phác đồ trầm cảm phối hợp thuốc giảm đau tác động trung ương và NSAID.',
    medicationsText: 'Fluoxetine 20mg, Tramadol 50mg, Ibuprofen 400mg',
    patientContext: 'Nữ, 54 tuổi, trầm cảm nhẹ kèm đau thắt lưng cấp',
  },
  {
    id: 'renal-acei',
    title: 'Bộ ba nguy cơ thận (Triple Whammy)',
    specialty: 'Thận / Nội tiết',
    description: 'Phác đồ tăng huyết áp, suy tim kèm dùng thuốc giảm đau kháng viêm không steroid.',
    medicationsText: 'Enalapril 10mg, Furosemide 40mg, Diclofenac 50mg, Metformin 850mg',
    patientContext: 'Nam, 72 tuổi, đái tháo đường type 2, suy giảm chức năng thận nhẹ',
  },
];

export const MEDICAL_DISCLAIMER_TEXT =
  'Lưu ý: Thông tin chỉ mang tính chất tham khảo học thuật, không thay thế tư vấn của bác sĩ hoặc dược sĩ.';
