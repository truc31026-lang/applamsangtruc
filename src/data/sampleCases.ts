import type { SampleClinicalCase } from '../types/drugInteraction.ts';

export const SAMPLE_CLINICAL_CASES: SampleClinicalCase[] = [
  {
    id: 'cardio-anticoag',
    title: 'Tim mạch & Chống đông',
    specialty: 'Nội tim mạch',
    description: 'Bệnh nhân rung nhĩ dùng thuốc kháng đông đường uống kèm kháng kết tập tiểu cầu và PPI.',
    medicationsText: 'Warfarin 5mg\nAspirin 81mg\nOmeprazole 20mg\nAmiodarone 200mg',
    patientContext: 'Nam, 68 tuổi, rung nhĩ mạn tính và tiền sử loét dạ dày',
  },
  {
    id: 'infection-statin',
    title: 'Kháng sinh Macrolid & Statin',
    specialty: 'Hô hấp / Chuyển hóa',
    description: 'Phối hợp điều trị viêm phổi cộng đồng ở bệnh nhân đang kiểm soát rối loạn lipid máu.',
    medicationsText: 'Clarithromycin 500mg\nSimvastatin 40mg\nAmlodipine 5mg',
    patientContext: 'Nữ, 61 tuổi, tăng huyết áp, rối loạn lipid máu, mới khởi trị kháng sinh',
  },
  {
    id: 'neuro-pain',
    title: 'Tâm thần & Giảm đau',
    specialty: 'Thần kinh / Cơ xương khớp',
    description: 'Phác đồ trầm cảm phối hợp thuốc giảm đau tác động trung ương và NSAID.',
    medicationsText: 'Fluoxetine 20mg\nTramadol 50mg\nIbuprofen 400mg',
    patientContext: 'Nữ, 54 tuổi, trầm cảm nhẹ kèm đau thắt lưng cấp',
  },
  {
    id: 'renal-acei',
    title: 'Bộ ba nguy cơ thận (Triple Whammy)',
    specialty: 'Thận / Nội tiết',
    description: 'Phác đồ tăng huyết áp, suy tim kèm dùng thuốc giảm đau kháng viêm không steroid.',
    medicationsText: 'Enalapril 10mg\nFurosemide 40mg\nDiclofenac 50mg\nMetformin 850mg',
    patientContext: 'Nam, 72 tuổi, đái tháo đường type 2, suy giảm chức năng thận nhẹ',
  },
];

export const MEDICAL_DISCLAIMER_TEXT =
  'Cảnh báo miễn trừ trách nhiệm y khoa: Kết quả phân tích từ hệ thống chỉ nhằm mục đích tham khảo và hỗ trợ học tập cho sinh viên Dược. Thông tin này không thay thế cho chẩn đoán, kê đơn hay quyết định chuyên môn chính thức của bác sĩ và dược sĩ lâm sàng trên thực tế điều trị.';
