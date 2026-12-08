# Trợ lý Tra cứu & Cảnh báo Tương tác Thuốc

Ứng dụng web hỗ trợ sinh viên Dược thực hành rà soát đơn thuốc và tra cứu tương tác thuốc tiềm ẩn theo vai trò dược sĩ lâm sàng.

## Thông tin tác giả & Dự án

- **Tác giả:**
  - Đào Thanh Trúc — MSSV: `26250001`
  - Nguyễn Ngọc Thy — MSSV: `26250010`
- **Lớp:** `262501`
- **Đơn vị:** Khoa Khoa học sức khỏe — Trường Đại học Gia Định
- **Email:** Truc31026@gmail.com
- **GitHub Username:** `truc31026-lang`
- **Kho lưu trữ GitHub:** [ParmacyCheck-test](https://github.com/truc31026-lang/ParmacyCheck-test)

## Tính năng chính

- **Nhập liệu đơn thuốc linh hoạt:** Nhập danh sách thuốc theo từng dòng hoặc dấu phẩy, hỗ trợ thêm/xóa nhanh từng thuốc và bổ sung bối cảnh lâm sàng của bệnh nhân (tuổi, chức năng gan/thận...).
- **Ca lâm sàng mẫu:** Tích hợp sẵn các tình huống đa trị liệu phổ biến (Tim mạch & Chống đông, Macrolid & Statin, Tâm thần & Giảm đau, Triple Whammy) giúp sinh viên thực hành nhanh.
- **Phân tích tương tác chuẩn Dược sĩ lâm sàng:**
  - Chuẩn hóa tên thuốc sang hoạt chất quốc tế (INN) và phân nhóm dược lý.
  - Phát hiện các cặp tương tác tiềm ẩn và phân loại theo 3 mức độ: **Nghiêm trọng**, **Trung bình**, **Nhẹ**.
  - Giải thích ngắn gọn cơ chế dược động học (ADME) / dược lực học (PD), hậu quả lâm sàng và khuyến nghị xử trí.
  - Đính kèm điểm nhấn thực hành cho sinh viên Dược và **cảnh báo miễn trừ trách nhiệm y khoa** ở cuối kết quả.

## Công nghệ sử dụng

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React
- **Backend:** Express (`server.ts`), Google GenAI SDK (`@google/genai`)

## Cấu hình & Tùy chỉnh AI Agent

- **Mô hình LLM:** Cấu hình động qua biến môi trường `GEMINI_MODEL` (mặc định: `gemini-2.5-flash`).
- **Tham số sinh nội dung:** `temperature = 0.2` (đảm bảo tính nhất quán, bám sát kiến thức dược lý).
- **System Prompt:** Thiết lập vai trò Dược sĩ lâm sàng, bắt buộc phân loại 3 mức độ tương tác, từ chối câu hỏi ngoài phạm vi y dược và luôn đính kèm cảnh báo miễn trừ trách nhiệm.
- **Biến môi trường bắt buộc:** `GEMINI_API_KEY` và `GEMINI_MODEL` (cấu hình trong Google AI Studio Secrets và Vercel Environment Variables).

## Cấu trúc thư mục

```text
├── index.html
├── metadata.json
├── package.json
├── server.ts                  # Express server & endpoint /api/analyze-interactions
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── App.tsx                # Giao diện chính của ứng dụng
    ├── index.css              # Cấu hình font chữ & Tailwind CSS
    ├── main.tsx
    ├── components/
    │   ├── Header.tsx
    │   ├── MedicationInputPanel.tsx
    │   ├── AnalysisResultView.tsx
    │   ├── ClinicalReferenceSection.tsx
    │   └── SeverityIndicator.tsx
    ├── data/
    │   └── sampleCases.ts     # Dữ liệu ca lâm sàng mẫu & văn bản miễn trừ trách nhiệm
    └── types/
        └── drugInteraction.ts # Định nghĩa kiểu dữ liệu TypeScript
```

## Hướng dẫn chạy dự án

1. **Cài đặt thư viện:**
   ```bash
   npm install
   ```

2. **Cấu hình biến môi trường:**
   Tạo file `.env` dựa trên `.env.example` và điền khóa API cùng tên mô hình Gemini:
   ```env
   GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
   GEMINI_MODEL="gemini-2.5-flash"
   ```

3. **Chạy ở chế độ phát triển (cổng 3000):**
   ```bash
   npm run dev
   ```

4. **Kiểm tra kiểu dữ liệu & đóng gói bản build:**
   ```bash
   npm run lint
   npm run build
   ```

## Lưu ý miễn trừ trách nhiệm y khoa

Kết quả phân tích từ ứng dụng chỉ phục vụ mục đích học tập và tham khảo chuyên môn cho sinh viên Dược, không thay thế cho chẩn đoán, kê đơn hay quyết định điều trị chính thức của bác sĩ và dược sĩ lâm sàng.
