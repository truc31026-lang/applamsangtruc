import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { Chat, Content, GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen', 'gemini-3.1-flash-lite'];

const MEDICAL_DISCLAIMER =
  'Lưu ý: Thông tin chỉ mang tính chất tham khảo học thuật, không thay thế tư vấn của bác sĩ hoặc dược sĩ.';

const SYSTEM_INSTRUCTION =
  'Bạn là một Dược sĩ lâm sàng giàu kinh nghiệm tại Việt Nam. Nhiệm vụ của bạn là phân tích tương tác thuốc, phân loại rõ 3 mức độ (Nhẹ, Trung bình, Nghiêm trọng), giải thích cơ chế ngắn gọn bằng tiếng Việt dễ hiểu, đề xuất thời điểm uống thuốc hợp lý nếu có tương tác hấp thu. Khi phân tích danh sách thuốc hoặc cặp thuốc, hãy trình bày kết quả dưới dạng bảng tóm tắt Markdown (gồm các cột: Cặp thuốc, Mức độ, Cơ chế ngắn gọn, Thời điểm uống hợp lý) kèm gạch đầu dòng rõ ràng về hậu quả lâm sàng và hướng xử trí. Với các câu hỏi nối tiếp trong cùng cuộc trò chuyện, hãy ghi nhớ toàn bộ các thuốc và bối cảnh bệnh nhân đã trao đổi trước đó. Nếu người dùng hỏi nội dung không liên quan đến y dược, hãy lịch sự từ chối. Luôn kết thúc bằng dòng cảnh báo: Lưu ý: Thông tin chỉ mang tính chất tham khảo học thuật, không thay thế tư vấn của bác sĩ hoặc dược sĩ.';

interface StoredSession {
  chat: Chat;
  model: string;
  history: ClientHistoryItem[];
  updatedAt: number;
}

interface ClientHistoryItem {
  role: 'user' | 'model';
  content: string;
}

const chatSessions = new Map<string, StoredSession>();
const SESSION_TTL_MS = 2 * 60 * 60 * 1000;

function cleanupExpiredSessions() {
  const now = Date.now();
  for (const [id, session] of chatSessions.entries()) {
    if (now - session.updatedAt > SESSION_TTL_MS) {
      chatSessions.delete(id);
    }
  }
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

function shouldFallbackModel(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return isRetryableError(err) || msg.includes('404') || msg.includes('NOT_FOUND');
}

function buildChatConfig(modelName: string): Record<string, unknown> {
  const isGemini4 = modelName.startsWith('gemini-4');
  const usesThinkingLevel = modelName.startsWith('gemini-3.1') || isGemini4;

  const config: Record<string, unknown> = {
    systemInstruction: SYSTEM_INSTRUCTION,
  };

  if (!isGemini4) {
    config.temperature = 0.2;
  }
  if (usesThinkingLevel) {
    config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
  }

  return config;
}

function normalizeHistory(priorHistory: ClientHistoryItem[]): ClientHistoryItem[] {
  return priorHistory
    .filter(
      (item) =>
        (item.role === 'user' || item.role === 'model') &&
        typeof item.content === 'string' &&
        item.content.trim().length > 0
    )
    .slice(-24);
}

function createChatSession(
  ai: GoogleGenAI,
  modelName: string,
  priorHistory: ClientHistoryItem[]
): Chat {
  const formattedHistory: Content[] = normalizeHistory(priorHistory).map((item) => ({
    role: item.role,
    parts: [{ text: item.content }],
  }));

  return ai.chats.create({
    model: modelName,
    config: buildChatConfig(modelName),
    history: formattedHistory.length > 0 ? formattedHistory : undefined,
  });
}

async function sendMessageWithRetry(
  chat: Chat,
  message: string,
  maxAttempts = 3
) {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await chat.sendMessage({ message });
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts && isRetryableError(err)) {
        const delayMs = 700 * Math.pow(2, attempt - 1);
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

  app.post('/api/chat', async (req, res) => {
    try {
      cleanupExpiredSessions();

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(500).json({
          error:
            'Chưa cấu hình khóa API Gemini trên máy chủ. Vui lòng kiểm tra mục Settings > Secrets.',
        });
        return;
      }

      const configuredModel = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
      const candidateModels = Array.from(new Set([configuredModel, ...FALLBACK_MODELS]));

      const { sessionId, message, history } = req.body as {
        sessionId?: string;
        message?: string;
        history?: ClientHistoryItem[];
      };

      if (!sessionId || typeof sessionId !== 'string' || !sessionId.trim()) {
        res.status(400).json({ error: 'Thiếu mã phiên hội thoại (sessionId).' });
        return;
      }

      if (!message || typeof message !== 'string' || !message.trim()) {
        res.status(400).json({ error: 'Vui lòng nhập nội dung câu hỏi hoặc danh sách thuốc.' });
        return;
      }

      const cleanedSessionId = sessionId.trim().slice(0, 128);
      const cleanedMessage = message.trim().slice(0, 4000);
      const clientHistory = Array.isArray(history) ? normalizeHistory(history) : [];

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const existingSession = chatSessions.get(cleanedSessionId);
      const baseHistory =
        existingSession && existingSession.history.length >= clientHistory.length
          ? existingSession.history
          : clientHistory;

      let responseText = '';
      let activeChat: Chat | null = null;
      let activeModel = configuredModel;
      let lastError: unknown;

      for (const candidateModel of candidateModels) {
        try {
          const canReuseExisting =
            existingSession && existingSession.model === candidateModel;
          const chatToUse = canReuseExisting
            ? existingSession.chat
            : createChatSession(ai, candidateModel, baseHistory);

          const response = await sendMessageWithRetry(chatToUse, cleanedMessage, 3);
          const text = (response.text ?? '').trim();
          if (text) {
            responseText = text;
            activeChat = chatToUse;
            activeModel = candidateModel;
            break;
          }
        } catch (err) {
          lastError = err;
          if (shouldFallbackModel(err)) {
            continue;
          }
          throw err;
        }
      }

      if (!responseText || !activeChat) {
        if (lastError) {
          throw lastError;
        }
        res.status(502).json({
          error: 'Dược sĩ AI chưa trả về nội dung phản hồi. Vui lòng thử lại.',
        });
        return;
      }

      if (!responseText.includes('không thay thế tư vấn của bác sĩ hoặc dược sĩ')) {
        responseText = `${responseText}\n\n${MEDICAL_DISCLAIMER}`;
      }

      chatSessions.set(cleanedSessionId, {
        chat: activeChat,
        model: activeModel,
        history: normalizeHistory([
          ...baseHistory,
          { role: 'user', content: cleanedMessage },
          { role: 'model', content: responseText },
        ]),
        updatedAt: Date.now(),
      });

      res.json({
        sessionId: cleanedSessionId,
        reply: responseText,
      });
    } catch (err: unknown) {
      console.error('Error in /api/chat:', err);
      const message =
        err instanceof Error ? err.message : 'Lỗi không xác định khi xử lý hội thoại.';

      if (message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
        res.status(403).json({
          error:
            'Khóa API Gemini không hợp lệ hoặc thiếu quyền truy cập. Vui lòng kiểm tra trong Settings > Secrets.',
        });
        return;
      }
      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        res.status(429).json({
          error:
            'Hệ thống đang quá tải hoặc vượt hạn mức yêu cầu. Vui lòng thử lại sau ít phút.',
        });
        return;
      }
      if (message.includes('503') || message.includes('UNAVAILABLE')) {
        res.status(503).json({
          error:
            'Máy chủ AI đang có lượng truy cập cao tạm thời. Vui lòng nhấn "Gửi lại câu hỏi" sau vài giây.',
        });
        return;
      }

      res.status(500).json({
        error: `Không thể xử lý câu hỏi: ${message}`,
      });
    }
  });

  app.post('/api/chat/reset', (req, res) => {
    const { sessionId } = req.body as { sessionId?: string };
    if (sessionId && typeof sessionId === 'string') {
      chatSessions.delete(sessionId.trim());
    }
    res.json({ ok: true });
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
