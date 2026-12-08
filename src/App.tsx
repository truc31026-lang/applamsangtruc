import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import {
  AlertCircle,
  Loader2,
  RefreshCw,
  Send,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  User,
} from 'lucide-react';
import { ClinicalReferenceSection } from './components/ClinicalReferenceSection.tsx';
import { Header } from './components/Header.tsx';
import { MarkdownMessage } from './components/MarkdownMessage.tsx';
import { SeverityIndicator } from './components/SeverityIndicator.tsx';
import {
  MEDICAL_DISCLAIMER_TEXT,
  QUICK_PROMPTS,
  SAMPLE_CLINICAL_CASES,
} from './data/sampleCases.ts';
import type { ChatMessage, SampleClinicalCase } from './types/drugInteraction.ts';

function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function formatTimeNow(): string {
  return new Date().toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function App() {
  const [sessionId, setSessionId] = useState<string>(() => generateSessionId());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, isLoading]);

  const sendMessage = async (rawText: string, skipAppendUser = false) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    setLastFailedPrompt(null);

    const priorHistory = messages
      .filter((m) => !m.isError)
      .map((m) => ({ role: m.role, content: m.content }));

    if (!skipAppendUser) {
      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: trimmed,
        timestamp: formatTimeNow(),
      };
      setMessages((prev) => [...prev.filter((m) => !m.isError), userMsg]);
      setInputValue('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    } else {
      setMessages((prev) => prev.filter((m) => !m.isError));
    }

    setIsLoading(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 45000);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          sessionId,
          message: trimmed,
          history: priorHistory,
        }),
      });

      const rawBody = await response.text();
      let data: { reply?: string; error?: string } = {};
      if (rawBody) {
        try {
          data = JSON.parse(rawBody) as { reply?: string; error?: string };
        } catch {
          data = { error: 'Phản hồi từ máy chủ không hợp lệ. Vui lòng thử lại.' };
        }
      }

      if (!response.ok) {
        throw new Error(
          data.error || 'Không thể kết nối tới Dược sĩ AI. Vui lòng thử lại.'
        );
      }

      const replyContent = String(data.reply ?? '').trim();
      if (!replyContent) {
        throw new Error('Dược sĩ AI chưa trả về nội dung. Vui lòng thử lại.');
      }

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'model',
        content: replyContent,
        timestamp: formatTimeNow(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: unknown) {
      const isTimeout = err instanceof DOMException && err.name === 'AbortError';
      const errorText = isTimeout
        ? 'Yêu cầu mất quá nhiều thời gian phản hồi. Vui lòng nhấn "Gửi lại câu hỏi".'
        : err instanceof Error
          ? err.message
          : 'Đã xảy ra lỗi kết nối máy chủ khi gửi câu hỏi.';
      setLastFailedPrompt(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'model',
          content: errorText,
          timestamp: formatTimeNow(),
          isError: true,
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  const handleTextareaKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (inputValue.trim() && !isLoading) {
        void sendMessage(inputValue);
      }
    }
  };

  const handleTextareaChange = (value: string) => {
    setInputValue(value);
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
    }
  };

  const handleSelectSampleCase = (sample: SampleClinicalCase) => {
    const promptText = `Hãy phân tích tương tác thuốc cho bệnh nhân (${sample.patientContext}) đang sử dụng các thuốc sau: ${sample.medicationsText}`;
    void sendMessage(promptText);
  };

  const handleNewConversation = async () => {
    const oldSessionId = sessionId;
    const nextSessionId = generateSessionId();

    setMessages([]);
    setInputValue('');
    setLastFailedPrompt(null);
    setSessionId(nextSessionId);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    try {
      await fetch('/api/chat/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: oldSessionId }),
      });
    } catch {
      // Ignore network reset errors since client has already started a fresh sessionId
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F9F8] text-[#0F2926]">
      <Header
        onNewConversation={() => void handleNewConversation()}
        hasMessages={messages.length > 0}
        isLoading={isLoading}
      />

      <main className="flex-1 mx-auto w-full max-w-[1360px] px-4 py-6 sm:py-8 sm:px-6 lg:px-8">
        <section id="tro-ly-chat" className="scroll-mt-20">
          {/* Student Attribution & Page Heading */}
          <div className="mb-6 max-w-3xl">
            <div className="mb-3 space-y-1 text-xs sm:text-sm text-[#47635F]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[#0D7A6F]">Đào Thanh Trúc</span>
                <span className="text-[#B8CEC8]" aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">MSSV: 26250001</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[#0D7A6F]">Nguyễn Ngọc Thy</span>
                <span className="text-[#B8CEC8]" aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">MSSV: 26250010</span>
              </div>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F2926] text-balance">
              Trợ lý Tra cứu & Cảnh báo Tương tác Thuốc
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#47635F] leading-relaxed">
              Hội thoại đa lượt cùng Dược sĩ lâm sàng AI: nhập danh sách thuốc để kiểm tra tương tác, hỏi tiếp về thời điểm uống thuốc, kiêng kỵ thực phẩm hoặc xử trí theo ngữ cảnh bệnh nhân.
            </p>
          </div>

          <div className="flex flex-col lg:flex-row items-stretch gap-6">
            {/* Left Sidebar: Sample Cases & Severity Guide */}
            <aside className="w-full lg:w-[320px] xl:w-[340px] shrink-0 space-y-5">
              <section
                id="ca-mau"
                className="rounded-xl border border-[#D5E4DF] bg-white p-5 scroll-mt-20"
              >
                <div className="mb-3">
                  <h2 className="font-display text-sm font-semibold text-[#0F2926]">
                    Ca lâm sàng mẫu cho sinh viên
                  </h2>
                  <p className="mt-1 text-xs text-[#526E6A]">
                    Nhấn vào một ca để gửi ngay vào khung chat và tiếp tục hỏi đáp theo ngữ cảnh.
                  </p>
                </div>

                <div className="space-y-2">
                  {SAMPLE_CLINICAL_CASES.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => handleSelectSampleCase(sample)}
                      disabled={isLoading}
                      className="w-full text-left rounded-lg border border-[#DCEAE5] bg-[#F5F9F8]/70 px-3.5 py-2.5 transition-colors hover:border-[#0D7A6F]/50 hover:bg-[#E8F4F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D7A6F] cursor-pointer disabled:opacity-50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#0F2926] truncate">
                          {sample.title}
                        </span>
                        <span className="text-xs text-[#0D7A6F] font-medium whitespace-nowrap shrink-0">
                          {sample.specialty}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#47635F] line-clamp-2">
                        {sample.description}
                      </p>
                    </button>
                  ))}
                </div>
              </section>

              <div className="rounded-xl border border-[#D5E4DF] bg-white p-5 space-y-3">
                <h2 className="font-display text-sm font-semibold text-[#0F2926]">
                  Quy ước 3 mức độ cảnh báo
                </h2>
                <div className="space-y-2.5 text-xs text-[#3B5955]">
                  <div className="flex items-start gap-2.5">
                    <SeverityIndicator severity="Nghiêm trọng" />
                    <span className="leading-relaxed">Tránh phối hợp hoặc thay thế thuốc ngay.</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <SeverityIndicator severity="Trung bình" />
                    <span className="leading-relaxed">Chỉnh liều, giãn giờ uống hoặc theo dõi sát.</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <SeverityIndicator severity="Nhẹ" />
                    <span className="leading-relaxed">Ít ảnh hưởng đáng kể, theo dõi thường quy.</span>
                  </div>
                </div>
              </div>
            </aside>

            {/* Main Multi-turn Chat Window */}
            <section
              aria-label="Khung hội thoại với Dược sĩ lâm sàng AI"
              className="flex-1 min-w-0 flex flex-col rounded-xl border border-[#D5E4DF] bg-white overflow-hidden min-h-[600px] lg:h-[680px]"
            >
              {/* Chat Subheader */}
              <div className="flex items-center justify-between gap-4 border-b border-[#E6F0EC] bg-[#FAFCFB] px-5 py-3.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-8 w-8 rounded-lg bg-[#E8F4F1] border border-[#BFE0D8] flex items-center justify-center text-[#0D7A6F] shrink-0">
                    <Stethoscope className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-sm font-semibold text-[#0F2926] truncate">
                      Dược sĩ Lâm sàng AI
                    </div>
                    <div className="text-xs text-[#526E6A] truncate">
                      Ghi nhớ ngữ cảnh trong phiên · Bảng tóm tắt & gạch đầu dòng
                    </div>
                  </div>
                </div>

                <div className="text-xs font-mono text-[#526E6A] tabular-nums whitespace-nowrap shrink-0">
                  {messages.filter((m) => !m.isError).length} tin nhắn
                </div>
              </div>

              {/* Scrollable Message Bubbles Area */}
              <div
                ref={messagesContainerRef}
                className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 space-y-5 bg-[#FBFDFC]"
              >
                {messages.length === 0 && !isLoading ? (
                  <div className="h-full flex flex-col justify-center items-start max-w-2xl mx-auto py-6 space-y-5">
                    <div className="rounded-2xl rounded-bl-sm border border-[#D5E4DF] bg-[#F5F9F8] p-5 space-y-3 w-full">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#0D7A6F]">
                        <Stethoscope className="h-4 w-4" aria-hidden="true" />
                        <span>Dược sĩ lâm sàng AI</span>
                      </div>
                      <p className="text-sm sm:text-[15px] text-[#1E3B37] leading-relaxed">
                        Chào bạn! Hãy gửi cho tôi danh sách các loại thuốc bệnh nhân đang dùng (hoặc chọn một ca lâm sàng mẫu bên cạnh). Tôi sẽ kiểm tra tương tác, phân loại 3 mức độ (<strong className="font-semibold text-[#0F2926]">Nhẹ, Trung bình, Nghiêm trọng</strong>), đề xuất thời điểm uống hợp lý và trả lời các câu hỏi nối tiếp của bạn trong cùng phiên hội thoại này.
                      </p>
                      <div className="rounded-lg border border-[#E5DEC9] bg-[#FDFBF4] px-3.5 py-2.5 text-xs text-[#5E5233] flex items-start gap-2">
                        <ShieldAlert className="h-4 w-4 text-[#9A7B2C] mt-0.5 shrink-0" aria-hidden="true" />
                        <span>{MEDICAL_DISCLAIMER_TEXT}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  messages.map((msg) => {
                    if (msg.role === 'user') {
                      return (
                        <div key={msg.id} className="flex justify-end">
                          <div className="max-w-[85%] sm:max-w-[75%] space-y-1">
                            <div className="flex items-center justify-end gap-1.5 text-[11px] text-[#526E6A]">
                              <span className="font-mono tabular-nums">{msg.timestamp}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#0D7A6F]">Bạn</span>
                              <User className="h-3 w-3 text-[#0D7A6F]" aria-hidden="true" />
                            </div>
                            <div className="rounded-2xl rounded-br-sm bg-[#0D7A6F] px-4 py-3 text-sm sm:text-[15px] text-white leading-relaxed whitespace-pre-wrap shadow-xs">
                              {msg.content}
                            </div>
                          </div>
                        </div>
                      );
                    }

                    if (msg.isError) {
                      return (
                        <div key={msg.id} className="flex justify-start">
                          <div
                            role="alert"
                            className="max-w-[92%] sm:max-w-[85%] rounded-2xl rounded-bl-sm border border-rose-200 bg-rose-50/70 px-4 py-3.5 space-y-2.5"
                          >
                            <div className="flex items-start gap-2 text-sm text-rose-900">
                              <AlertCircle className="h-4 w-4 text-rose-600 mt-0.5 shrink-0" aria-hidden="true" />
                              <span>{msg.content}</span>
                            </div>
                            {lastFailedPrompt && (
                              <button
                                type="button"
                                onClick={() => void sendMessage(lastFailedPrompt, true)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-50 cursor-pointer transition-colors"
                              >
                                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                                <span>Gửi lại câu hỏi</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div key={msg.id} className="flex justify-start">
                        <div className="max-w-[95%] sm:max-w-[88%] space-y-1">
                          <div className="flex items-center gap-1.5 text-[11px] text-[#526E6A]">
                            <Stethoscope className="h-3.5 w-3.5 text-[#0D7A6F]" aria-hidden="true" />
                            <span className="font-semibold text-[#0D7A6F]">Dược sĩ lâm sàng AI</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{msg.timestamp}</span>
                          </div>
                          <div className="rounded-2xl rounded-bl-sm border border-[#D5E4DF] bg-[#F5F9F8] px-4 py-3.5 sm:px-5 sm:py-4">
                            <MarkdownMessage content={msg.content} />
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                {isLoading && (
                  <div className="flex justify-start" aria-live="polite" aria-busy="true">
                    <div className="max-w-[85%] space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#526E6A]">
                        <Stethoscope className="h-3.5 w-3.5 text-[#0D7A6F]" aria-hidden="true" />
                        <span className="font-semibold text-[#0D7A6F]">Dược sĩ lâm sàng AI</span>
                      </div>
                      <div className="inline-flex items-center gap-2.5 rounded-2xl rounded-bl-sm border border-[#D5E4DF] bg-[#F5F9F8] px-4 py-3 text-sm text-[#284743]">
                        <Loader2 className="h-4 w-4 animate-spin text-[#0D7A6F]" aria-hidden="true" />
                        <span>Dược sĩ AI đang trả lời...</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Prompts + Input Dock */}
              <div className="border-t border-[#D5E4DF] bg-white px-4 py-3.5 sm:px-5 space-y-3">
                {/* 3 Quick Prompts directly above the input box */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#526E6A] mr-0.5">
                    <Sparkles className="h-3.5 w-3.5 text-[#0D7A6F]" aria-hidden="true" />
                    <span>Gợi ý nhanh:</span>
                  </span>
                  {QUICK_PROMPTS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      disabled={isLoading}
                      onClick={() => void sendMessage(item.prompt)}
                      className="rounded-lg border border-[#CFE0DB] bg-[#F5F9F8] px-3 py-1.5 text-xs font-medium text-[#284743] transition-colors hover:border-[#0D7A6F] hover:bg-[#E8F4F1] hover:text-[#0D7A6F] disabled:opacity-45 disabled:pointer-events-none cursor-pointer text-left"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                {/* Chat Message Input Form */}
                <form onSubmit={handleFormSubmit} className="flex items-end gap-2.5">
                  <div className="flex-1 min-w-0">
                    <label htmlFor="chat-input" className="sr-only">
                      Nhập danh sách thuốc hoặc câu hỏi cho Dược sĩ AI
                    </label>
                    <textarea
                      ref={textareaRef}
                      id="chat-input"
                      rows={1}
                      value={inputValue}
                      onChange={(e) => handleTextareaChange(e.target.value)}
                      onKeyDown={handleTextareaKeyDown}
                      disabled={isLoading}
                      placeholder="Nhập danh sách thuốc hoặc câu hỏi nối tiếp... (Nhấn Enter để gửi, Shift + Enter để xuống dòng)"
                      className="w-full rounded-xl border border-[#C6DAD4] bg-[#FBFDFC] px-4 py-2.5 text-sm text-[#0F2926] placeholder:text-[#7E9994] focus:border-[#0D7A6F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D7A6F]/20 resize-none max-h-[140px] leading-relaxed disabled:opacity-60"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isLoading || !inputValue.trim()}
                    aria-label="Gửi tin nhắn"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D7A6F] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0A6259] disabled:bg-[#C6DAD4] disabled:text-[#526E6A] disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D7A6F] focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer h-[42px]"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Gửi</span>
                  </button>
                </form>
              </div>
            </section>
          </div>
        </section>

        <ClinicalReferenceSection />
      </main>

      <footer className="border-t border-[#D5E4DF] bg-white mt-12">
        <div className="mx-auto max-w-[1360px] px-4 py-5 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#526E6A]">
          <span>Trợ lý Tra cứu & Cảnh báo Tương tác Thuốc · Học liệu hỗ trợ sinh viên Dược</span>
          <span>{MEDICAL_DISCLAIMER_TEXT}</span>
        </div>
      </footer>
    </div>
  );
}
