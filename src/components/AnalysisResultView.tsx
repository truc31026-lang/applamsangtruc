import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  RefreshCw,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { MEDICAL_DISCLAIMER_TEXT } from '../data/sampleCases.ts';
import type {
  InteractionAnalysisResult,
  SeverityLevel,
} from '../types/drugInteraction.ts';
import { SeverityIndicator } from './SeverityIndicator.tsx';

interface AnalysisResultViewProps {
  result: InteractionAnalysisResult | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

type SeverityFilter = 'Tất cả' | SeverityLevel;

export function AnalysisResultView({
  result,
  isLoading,
  error,
  onRetry,
}: AnalysisResultViewProps) {
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('Tất cả');

  const counts = useMemo(() => {
    if (!result) {
      return { total: 0, severe: 0, moderate: 0, mild: 0 };
    }
    const severe = result.interactions.filter((i) => i.severity === 'Nghiêm trọng').length;
    const moderate = result.interactions.filter((i) => i.severity === 'Trung bình').length;
    const mild = result.interactions.filter((i) => i.severity === 'Nhẹ').length;
    return {
      total: result.interactions.length,
      severe,
      moderate,
      mild,
    };
  }, [result]);

  const filteredInteractions = useMemo(() => {
    if (!result) return [];
    if (severityFilter === 'Tất cả') return result.interactions;
    return result.interactions.filter((item) => item.severity === severityFilter);
  }, [result, severityFilter]);

  if (isLoading) {
    return (
      <div
        className="rounded-xl border border-[#D5E4DF] bg-white p-6 sm:p-8"
        aria-busy="true"
        aria-live="polite"
      >
        <div className="flex items-center gap-3 pb-6 border-b border-[#E6F0EC]">
          <div className="h-9 w-9 rounded-lg bg-[#E8F4F1] border border-[#BFE0D8] flex items-center justify-center text-[#0D7A6F]">
            <Stethoscope className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-[#0F2926]">
              Dược sĩ lâm sàng đang rà soát phác đồ
            </h2>
            <p className="text-sm text-[#526E6A]">
              Đang chuẩn hóa hoạt chất, đối chiếu dược động học (CYP450, P-gp) và dược lực học...
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <div className="h-20 rounded-lg bg-[#ECF4F1] animate-pulse" />
          <div className="h-36 rounded-lg bg-[#ECF4F1] animate-pulse" />
          <div className="h-36 rounded-lg bg-[#ECF4F1] animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-rose-200 bg-white p-6 sm:p-8"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-rose-600 mt-0.5 shrink-0" aria-hidden="true" />
          <div className="flex-1">
            <h2 className="font-display text-base font-semibold text-[#0F2926]">
              Không thể hoàn tất phân tích
            </h2>
            <p className="mt-1.5 text-sm text-[#3B5955] leading-relaxed">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#C6DAD4] bg-white px-4 py-2 text-xs font-semibold text-[#284743] hover:bg-[#EDF6F3] hover:text-[#0D7A6F] cursor-pointer transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Thử phân tích lại</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="rounded-xl border border-[#D5E4DF] bg-white p-6 sm:p-8 space-y-8">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0D7A6F] mb-2">
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
            <span>Trạm thực hành Dược lâm sàng</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2926] text-balance">
            Kiểm tra tương tác thuốc tiềm ẩn & cơ chế dược lý
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#47635F] leading-relaxed">
            Nhập danh sách các thuốc bệnh nhân đang sử dụng ở cột bên trái (hoặc chọn một ca lâm sàng mẫu) rồi nhấn <strong className="font-semibold text-[#0D7A6F]">Phân tích</strong>. Dược sĩ AI sẽ rà soát từng cặp thuốc, phân loại mức độ nghiêm trọng và giải thích cơ chế ngắn gọn.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[#E6F0EC] pt-6">
          <div className="rounded-lg border border-rose-200 bg-rose-50/40 p-4">
            <SeverityIndicator severity="Nghiêm trọng" />
            <p className="mt-2.5 text-xs text-[#3B5955] leading-relaxed">
              Chống chỉ định hoặc nguy cơ biến cố nặng. Cần tránh phối hợp hoặc đổi thuốc thay thế an toàn hơn.
            </p>
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50/40 p-4">
            <SeverityIndicator severity="Trung bình" />
            <p className="mt-2.5 text-xs text-[#3B5955] leading-relaxed">
              Có ý nghĩa lâm sàng rõ rệt. Cần hiệu chỉnh liều, giãn cách giờ uống hoặc theo dõi sát cận lâm sàng.
            </p>
          </div>
          <div className="rounded-lg border border-teal-200 bg-teal-50/40 p-4">
            <SeverityIndicator severity="Nhẹ" />
            <p className="mt-2.5 text-xs text-[#3B5955] leading-relaxed">
              Ít ảnh hưởng đáng kể trên đa số bệnh nhân, chủ yếu lưu ý theo dõi đáp ứng điều trị thường quy.
            </p>
          </div>
        </div>

        <div
          role="note"
          className="rounded-lg border border-[#E5DEC9] bg-[#FDFBF4] px-4 py-3.5 text-xs text-[#5E5233] leading-relaxed flex items-start gap-2.5"
        >
          <ShieldAlert className="h-4 w-4 text-[#9A7B2C] mt-0.5 shrink-0" aria-hidden="true" />
          <span>{MEDICAL_DISCLAIMER_TEXT}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Executive Summary & Normalized Drugs */}
      <section className="rounded-xl border border-[#D5E4DF] bg-white p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-[#E6F0EC]">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F2926]">
              Kết quả phân tích tương tác thuốc
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#526E6A] font-mono tabular-nums">
              <span>{result.normalizedDrugs.length} thuốc đã rà soát</span>
              <span aria-hidden="true">·</span>
              <span>{counts.total} tương tác phát hiện</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-medium tabular-nums">
            <span className="text-rose-700">Nghiêm trọng: {counts.severe}</span>
            <span className="text-[#C6DAD4]" aria-hidden="true">/</span>
            <span className="text-amber-700">Trung bình: {counts.moderate}</span>
            <span className="text-[#C6DAD4]" aria-hidden="true">/</span>
            <span className="text-teal-700">Nhẹ: {counts.mild}</span>
          </div>
        </div>

        <p className="mt-4 text-sm sm:text-[15px] text-[#284743] leading-relaxed">
          {result.overallRiskSummary}
        </p>

        {result.normalizedDrugs.length > 0 && (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#D5E4DF] text-xs font-semibold text-[#526E6A]">
                  <th className="py-2 pr-4">Thuốc nhập</th>
                  <th className="py-2 pr-4">Hoạt chất chuẩn (INN)</th>
                  <th className="py-2">Nhóm dược lý</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBF3F0]">
                {result.normalizedDrugs.map((drug, index) => (
                  <tr key={`${drug.genericName}-${index}`}>
                    <td className="py-2.5 pr-4 text-[#47635F]">{drug.inputName}</td>
                    <td className="py-2.5 pr-4 font-semibold text-[#0F2926]">{drug.genericName}</td>
                    <td className="py-2.5 text-[#47635F]">{drug.pharmacologicalClass}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Filter Bar & Interaction Cards */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h3 className="font-display text-base font-semibold text-[#0F2926]">
            Chi tiết các cặp tương tác ({filteredInteractions.length})
          </h3>

          {counts.total > 0 && (
            <div
              className="inline-flex items-center gap-1 rounded-lg bg-[#E8F1EE] p-1 self-start sm:self-auto"
              role="tablist"
              aria-label="Lọc theo mức độ nghiêm trọng"
            >
              {(
                [
                  { key: 'Tất cả', label: `Tất cả (${counts.total})` },
                  { key: 'Nghiêm trọng', label: `Nghiêm trọng (${counts.severe})` },
                  { key: 'Trung bình', label: `Trung bình (${counts.moderate})` },
                  { key: 'Nhẹ', label: `Nhẹ (${counts.mild})` },
                ] as const
              ).map((tab) => {
                const active = severityFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSeverityFilter(tab.key)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer ${
                      active
                        ? 'bg-white text-[#0D7A6F] shadow-sm'
                        : 'text-[#47635F] hover:text-[#0F2926]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {counts.total === 0 ? (
          <div className="rounded-xl border border-teal-200 bg-[#EDF8F5] p-6 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-[#0D7A6F] mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <h4 className="font-display text-sm font-semibold text-[#0F2926]">
                Không phát hiện tương tác thuốc đáng kể
              </h4>
              <p className="mt-1 text-sm text-[#284743] leading-relaxed">
                Không ghi nhận tương tác dược động học hoặc dược lực học có ý nghĩa lâm sàng giữa các thuốc đã nhập. Tuy nhiên, vẫn cần rà soát liều dùng theo chức năng gan/thận và hỏi thêm về thực phẩm chức năng hoặc thuốc không kê đơn (OTC).
              </p>
            </div>
          </div>
        ) : filteredInteractions.length === 0 ? (
          <div className="rounded-xl border border-[#D5E4DF] bg-white p-6 text-sm text-[#47635F]">
            Không có cặp tương tác nào thuộc mức độ <strong className="font-semibold text-[#0F2926]">{severityFilter}</strong> trong đơn thuốc này.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredInteractions.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-[#D5E4DF] bg-white p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[#E6F0EC]">
                  <div>
                    <h4 className="font-display text-base sm:text-lg font-bold text-[#0F2926]">
                      {item.drugA} <span className="text-[#8CA6A1] font-normal mx-1">×</span> {item.drugB}
                    </h4>
                    <div className="mt-1 text-xs text-[#526E6A] font-medium">
                      {item.mechanismType}
                    </div>
                  </div>
                  <SeverityIndicator severity={item.severity} />
                </div>

                <div>
                  <h5 className="text-xs font-semibold text-[#526E6A] mb-1">
                    Cơ chế tương tác
                  </h5>
                  <p className="text-sm text-[#1E3B37] leading-relaxed">
                    {item.mechanismExplanation}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#E6F0EC]">
                  <div>
                    <h5 className="text-xs font-semibold text-[#526E6A] mb-1">
                      Hậu quả lâm sàng tiềm ẩn
                    </h5>
                    <p className="text-sm text-[#3B5955] leading-relaxed">
                      {item.clinicalConsequence}
                    </p>
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-[#0D7A6F] mb-1">
                      Khuyến nghị xử trí lâm sàng
                    </h5>
                    <p className="text-sm text-[#0F2926] font-medium leading-relaxed">
                      {item.managementRecommendation}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Clinical Study Notes */}
      {result.studyNotes.length > 0 && (
        <section className="rounded-xl border border-[#CBE2DB] bg-[#EEF7F4] p-5 sm:p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F2926] mb-3">
            <BookOpen className="h-4 w-4 text-[#0D7A6F]" aria-hidden="true" />
            <span>Điểm nhấn thực hành cho sinh viên Dược</span>
          </div>
          <ul className="space-y-2 text-sm text-[#284743] list-disc pl-5 leading-relaxed">
            {result.studyNotes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Mandatory Medical Disclaimer at the bottom of results */}
      <footer
        role="note"
        aria-label="Cảnh báo miễn trừ trách nhiệm y khoa"
        className="rounded-xl border border-[#E5DEC9] bg-[#FDFBF4] p-4 sm:p-5 flex items-start gap-3"
      >
        <ShieldAlert className="h-5 w-5 text-[#9A7B2C] mt-0.5 shrink-0" aria-hidden="true" />
        <div className="text-xs sm:text-sm text-[#5E5233] leading-relaxed">
          <p className="font-semibold mb-0.5 text-[#473D22]">Miễn trừ trách nhiệm y khoa</p>
          <p>{result.medicalDisclaimer || MEDICAL_DISCLAIMER_TEXT}</p>
        </div>
      </footer>
    </div>
  );
}
