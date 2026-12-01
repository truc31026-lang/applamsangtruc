import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MEDICAL_DISCLAIMER =
  'Cảnh báo miễn trừ trách nhiệm y khoa: Kết quả phân tích từ hệ thống chỉ nhằm mục đích tham khảo và hỗ trợ học tập cho sinh viên Dược. Thông tin này không thay thế cho chẩn đoán, kê đơn hay quyết định chuyên môn chính thức của bác sĩ và dược sĩ lâm sàng trên thực tế điều trị.';

const SYSTEM_INSTRUCTION = `Bạn là một Dược sĩ Lâm sàng giàu kinh nghiệm đang hướng dẫn sinh viên Dược thực hành phân tích đơn thuốc và kiểm tra tương tác thuốc (Drug-Drug Interactions - DDI).

Nhiệm vụ của bạn khi nhận danh sách các thuốc bệnh nhân đang dùng (và thông tin lâm sàng nếu có):
1. Chuẩn hóa tên từng thuốc trong danh sách đầu vào sang tên hoạt chất quốc tế (INN / Generic name) và phân nhóm dược lý chính. Nếu người dùng nhập tên biệt dược phổ biến tại Việt Nam hoặc tên tiếng Việt, hãy nhận diện chính xác hoạt chất.
2. Kiểm tra toàn diện tất cả các cặp thuốc có tương tác tiềm ẩn (cả tương tác dược động học ADME như CYP450, P-gp, hấp thu tạo chelat, cạnh tranh thải trừ qua thận; và tương tác dược lực học như hiệp đồng tăng độc tính, đối kháng, kéo dài khoảng QT, tăng nguy cơ xuất huyết, hội chứng serotonin, tăng kali máu, suy thận cấp...).
3. Phân loại mức độ nghiêm trọng CHÍNH XÁC theo đúng 3 mức độ quy chuẩn sau:
   - "Nghiêm trọng": Chống chỉ định phối hợp hoặc nguy cơ đe dọa tính mạng/tổn thương cơ quan nặng, cần tránh phối hợp hoặc thay đổi phác đồ ngay.
   - "Trung bình": Có ý nghĩa lâm sàng rõ rệt, cần điều chỉnh liều, giãn cách thời gian uống hoặc theo dõi sát chỉ số xét nghiệm/lâm sàng.
   - "Nhẹ": Tương tác mức độ nhẹ, ít ảnh hưởng lâm sàng đáng kể hoặc chỉ cần lưu ý theo dõi thông thường.
4. Giải thích cơ chế tương tác ngắn gọn, súc tích, chính xác về mặt dược lý học (nêu rõ enzym/transporter hoặc receptor/đích tác động nếu có) để sinh viên Dược dễ nắm bắt.
5. Nêu hậu quả lâm sàng tiềm ẩn và khuyến nghị xử trí thực tế của dược sĩ lâm sàng (theo dõi xét nghiệm gì, đổi thuốc gì, hoặc cách dùng thuốc hợp lý).
6. Sắp xếp danh sách tương tác theo thứ tự ưu tiên từ "Nghiêm trọng" -> "Trung bình" -> "Nhẹ". Nếu phác đồ thực sự không có tương tác thuốc đáng kể nào, trả về mảng interactions rỗng và giải thích rõ trong overallRiskSummary.
7. Luôn trả lời hoàn toàn bằng tiếng Việt chuẩn y khoa, đầy đủ nội dung thực tế, tuyệt đối không dùng ký tự giữ chỗ như "...".
8. Luôn điền đầy đủ trường medicalDisclaimer với nội dung miễn trừ trách nhiệm y khoa.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    normalizedDrugs: {
      type: Type.ARRAY,
      description: 'Danh sách các thuốc đã được chuẩn hóa hoạt chất và nhóm dược lý.',
      items: {
        type: Type.OBJECT,
        properties: {
          inputName: { type: Type.STRING, description: 'Tên thuốc gốc người dùng đã nhập' },
          genericName: { type: Type.STRING, description: 'Tên hoạt chất chuẩn (INN)' },
          pharmacologicalClass: { type: Type.STRING, description: 'Nhóm dược lý chính bằng tiếng Việt' },
        },
        required: ['inputName', 'genericName', 'pharmacologicalClass'],
      },
    },
    overallRiskSummary: {
      type: Type.STRING,
      description: 'Tóm tắt đánh giá tổng quan mức độ an toàn của đơn thuốc (2-3 câu).',
    },
    interactions: {
      type: Type.ARRAY,
      description: 'Danh sách các cặp tương tác thuốc phát hiện được, sắp xếp từ Nghiêm trọng đến Nhẹ.',
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: 'Mã định danh ngắn cho cặp tương tác (vd: ddi-1)' },
          drugA: { type: Type.STRING, description: 'Tên hoạt chất thứ nhất' },
          drugB: { type: Type.STRING, description: 'Tên hoạt chất thứ hai' },
          severity: {
            type: Type.STRING,
            enum: ['Nhẹ', 'Trung bình', 'Nghiêm trọng'],
            description: 'Mức độ nghiêm trọng của tương tác',
          },
          mechanismType: {
            type: Type.STRING,
            description: 'Phân loại cơ chế ngắn gọn (vd: Dược động học · Ức chế CYP2C9 hoặc Dược lực học · Hiệp đồng tác dụng)',
          },
          mechanismExplanation: {
            type: Type.STRING,
            description: 'Giải thích cơ chế dược lý ngắn gọn, rõ ràng (2-3 câu).',
          },
          clinicalConsequence: {
            type: Type.STRING,
            description: 'Hậu quả lâm sàng và triệu chứng/biến cố cần cảnh giác.',
          },
          managementRecommendation: {
            type: Type.STRING,
            description: 'Khuyến nghị xử trí lâm sàng cho dược sĩ (thay thế, chỉnh liều, giãn liều hoặc thông số theo dõi).',
          },
        },
        required: [
          'id',
          'drugA',
          'drugB',
          'severity',
          'mechanismType',
          'mechanismExplanation',
          'clinicalConsequence',
          'managementRecommendation',
        ],
      },
    },
    studyNotes: {
      type: Type.ARRAY,
      description: '2-3 ghi chú thực hành dược lâm sàng giúp sinh viên ghi nhớ nguyên tắc kiểm tra phác đồ này.',
      items: { type: Type.STRING },
    },
    medicalDisclaimer: {
      type: Type.STRING,
      description: 'Dòng cảnh báo miễn trừ trách nhiệm y khoa bắt buộc.',
    },
  },
  required: [
    'normalizedDrugs',
    'overallRiskSummary',
    'interactions',
    'studyNotes',
    'medicalDisclaimer',
  ],
};

function normalizeSeverity(value: string): 'Nhẹ' | 'Trung bình' | 'Nghiêm trọng' {
  const lower = value.toLowerCase().trim();
  if (lower.includes('nghiêm trọng') || lower.includes('nặng') || lower.includes('severe') || lower.includes('major')) {
    return 'Nghiêm trọng';
  }
  if (lower.includes('trung bình') || lower.includes('moderate')) {
    return 'Trung bình';
  }
  return 'Nhẹ';
}

function isRetryableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('429') ||
    msg.includes('overloaded') ||
    msg.includes('high demand')
  );
}

async function generateWithRetry(
  ai: GoogleGenAI,
  prompt: string,
  maxAttempts = 3
) {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts && isRetryableError(err)) {
        const delayMs = 800 * Math.pow(2, attempt - 1);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/analyze-interactions', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(500).json({
          error: 'Chưa cấu hình khóa API Gemini trên máy chủ. Vui lòng kiểm tra mục Settings > Secrets.',
        });
        return;
      }

      const { medicationsText, patientContext } = req.body as {
        medicationsText?: string;
        patientContext?: string;
      };

      if (!medicationsText || typeof medicationsText !== 'string' || !medicationsText.trim()) {
        res.status(400).json({
          error: 'Vui lòng nhập ít nhất hai loại thuốc hoặc danh sách thuốc đang sử dụng để phân tích.',
        });
        return;
      }

      const cleanedMeds = medicationsText.trim().slice(0, 3000);
      const cleanedContext = typeof patientContext === 'string' ? patientContext.trim().slice(0, 1000) : '';

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const prompt = [
        `Danh sách thuốc bệnh nhân đang dùng:\n${cleanedMeds}`,
        cleanedContext ? `Thông tin lâm sàng bổ sung của bệnh nhân:\n${cleanedContext}` : '',
        'Hãy đóng vai dược sĩ lâm sàng phân tích toàn bộ tương tác thuốc tiềm ẩn giữa các thuốc trên, phân loại mức độ nghiêm trọng (Nhẹ, Trung bình, Nghiêm trọng), giải thích cơ chế ngắn gọn và đính kèm khuyến nghị xử trí.',
      ]
        .filter(Boolean)
        .join('\n\n');

      const response = await generateWithRetry(ai, prompt, 3);

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: 'Hệ thống AI không trả về dữ liệu phân tích. Vui lòng thử lại.',
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      const severityOrder = { 'Nghiêm trọng': 0, 'Trung bình': 1, 'Nhẹ': 2 };

      const normalizedInteractions = Array.isArray(parsed.interactions)
        ? parsed.interactions
            .map((item: Record<string, unknown>, idx: number) => ({
              id: typeof item.id === 'string' && item.id ? item.id : `ddi-${idx + 1}`,
              drugA: String(item.drugA ?? ''),
              drugB: String(item.drugB ?? ''),
              severity: normalizeSeverity(String(item.severity ?? 'Nhẹ')),
              mechanismType: String(item.mechanismType ?? 'Tương tác dược lý'),
              mechanismExplanation: String(item.mechanismExplanation ?? ''),
              clinicalConsequence: String(item.clinicalConsequence ?? ''),
              managementRecommendation: String(item.managementRecommendation ?? ''),
            }))
            .sort((a: { severity: keyof typeof severityOrder }, b: { severity: keyof typeof severityOrder }) =>
              severityOrder[a.severity] - severityOrder[b.severity]
            )
        : [];

      res.json({
        normalizedDrugs: Array.isArray(parsed.normalizedDrugs) ? parsed.normalizedDrugs : [],
        overallRiskSummary: String(parsed.overallRiskSummary ?? ''),
        interactions: normalizedInteractions,
        studyNotes: Array.isArray(parsed.studyNotes) ? parsed.studyNotes.map(String) : [],
        medicalDisclaimer: MEDICAL_DISCLAIMER,
      });
    } catch (err: unknown) {
      console.error('Error analyzing drug interactions:', err);
      const message = err instanceof Error ? err.message : 'Lỗi không xác định khi phân tích tương tác thuốc.';

      if (message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
        res.status(403).json({
          error: 'Khóa API Gemini không hợp lệ hoặc thiếu quyền truy cập. Vui lòng kiểm tra trong Settings > Secrets.',
        });
        return;
      }
      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        res.status(429).json({
          error: 'Hệ thống đang quá tải hoặc vượt hạn mức yêu cầu. Vui lòng thử lại sau ít phút.',
        });
        return;
      }

      res.status(500).json({
        error: `Không thể hoàn tất phân tích tương tác thuốc: ${message}`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
