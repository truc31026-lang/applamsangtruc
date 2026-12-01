import { useState, type FormEvent } from 'react';
import { Loader2, Plus, Search, X } from 'lucide-react';
import { SAMPLE_CLINICAL_CASES } from '../data/sampleCases.ts';
import type { SampleClinicalCase } from '../types/drugInteraction.ts';

interface MedicationInputPanelProps {
  medicationsText: string;
  onMedicationsTextChange: (value: string) => void;
  patientContext: string;
  onPatientContextChange: (value: string) => void;
  onAnalyze: () => void;
  onSelectSampleCase: (sample: SampleClinicalCase) => void;
  isLoading: boolean;
}

export function parseDrugTokens(text: string): string[] {
  return text
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function MedicationInputPanel({
  medicationsText,
  onMedicationsTextChange,
  patientContext,
  onPatientContextChange,
  onAnalyze,
  onSelectSampleCase,
  isLoading,
}: MedicationInputPanelProps) {
  const [quickDrugInput, setQuickDrugInput] = useState('');

  const parsedDrugs = parseDrugTokens(medicationsText);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!medicationsText.trim() || isLoading) return;
    onAnalyze();
  };

  const handleAddQuickDrug = () => {
    const trimmed = quickDrugInput.trim();
    if (!trimmed) return;
    const updated = medicationsText.trim()
      ? `${medicationsText.trim()}\n${trimmed}`
      : trimmed;
    onMedicationsTextChange(updated);
    setQuickDrugInput('');
  };

  const handleRemoveDrugAt = (indexToRemove: number) => {
    const updated = parsedDrugs.filter((_, index) => index !== indexToRemove).join('\n');
    onMedicationsTextChange(updated);
  };

  return (
    <aside className="w-full lg:w-[400px] xl:w-[420px] shrink-0 space-y-6">
      <div className="rounded-xl border border-[#D5E4DF] bg-white p-5 sm:p-6">
        <div className="mb-4">
          <h2 className="font-display text-lg font-semibold text-[#0F2926]">
            Danh sách thuốc đang dùng
          </h2>
          <p className="mt-1 text-sm text-[#47635F] leading-relaxed">
            Nhập tên hoạt chất hoặc biệt dược, mỗi thuốc một dòng hoặc cách nhau bằng dấu phẩy.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="medications-input"
              className="block text-xs font-semibold text-[#284743] mb-1.5"
            >
              Các thuốc trong đơn ({parsedDrugs.length} thuốc)
            </label>
            <textarea
              id="medications-input"
              rows={5}
              value={medicationsText}
              onChange={(e) => onMedicationsTextChange(e.target.value)}
              placeholder={'Ví dụ:\nWarfarin 5mg\nAspirin 81mg\nOmeprazole 20mg'}
              className="w-full rounded-lg border border-[#C6DAD4] bg-white px-3.5 py-2.5 text-sm text-[#0F2926] placeholder:text-[#7E9994] focus:border-[#0D7A6F] focus:outline-none focus:ring-2 focus:ring-[#0D7A6F]/20 resize-y font-sans"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={quickDrugInput}
              onChange={(e) => setQuickDrugInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddQuickDrug();
                }
              }}
              placeholder="Thêm nhanh một thuốc..."
              aria-label="Thêm nhanh một thuốc"
              className="min-w-0 flex-1 rounded-lg border border-[#C6DAD4] bg-[#F5F9F8] px-3 py-2 text-sm text-[#0F2926] placeholder:text-[#7E9994] focus:border-[#0D7A6F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D7A6F]/20"
            />
            <button
              type="button"
              onClick={handleAddQuickDrug}
              disabled={!quickDrugInput.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C6DAD4] bg-white px-3.5 py-2 text-xs font-semibold text-[#284743] hover:bg-[#EDF6F3] hover:text-[#0D7A6F] disabled:opacity-45 disabled:pointer-events-none whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Thêm</span>
            </button>
          </div>

          {parsedDrugs.length > 0 && (
            <div className="border-t border-[#E6F0EC] pt-3">
              <div className="text-xs font-medium text-[#526E6A] mb-2">
                Danh sách đã nhận diện:
              </div>
              <ul className="divide-y divide-[#E6F0EC] border border-[#D5E4DF] rounded-lg bg-[#F5F9F8]/80">
                {parsedDrugs.map((drug, index) => (
                  <li
                    key={`${drug}-${index}`}
                    className="flex items-center justify-between gap-2 px-3 py-1.5 text-sm text-[#0F2926]"
                  >
                    <span className="truncate">
                      <span className="font-mono text-xs text-[#6B8883] mr-2 tabular-nums">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      {drug}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveDrugAt(index)}
                      aria-label={`Xóa ${drug}`}
                      className="rounded p-1 text-[#6B8883] hover:bg-[#DCEBE6] hover:text-[#0F2926] transition-colors shrink-0 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <label
              htmlFor="patient-context-input"
              className="block text-xs font-semibold text-[#284743] mb-1.5"
            >
              Bối cảnh lâm sàng (tuỳ chọn)
            </label>
            <input
              id="patient-context-input"
              type="text"
              value={patientContext}
              onChange={(e) => onPatientContextChange(e.target.value)}
              placeholder="Ví dụ: Nam 68 tuổi, suy thận nhẹ eGFR 48 mL/phút"
              className="w-full rounded-lg border border-[#C6DAD4] bg-white px-3.5 py-2 text-sm text-[#0F2926] placeholder:text-[#7E9994] focus:border-[#0D7A6F] focus:outline-none focus:ring-2 focus:ring-[#0D7A6F]/20"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || parsedDrugs.length === 0}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0D7A6F] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0A6259] disabled:bg-[#C6DAD4] disabled:text-[#526E6A] disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D7A6F] focus-visible:ring-offset-2 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Đang phân tích...</span>
              </>
            ) : (
              <>
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>Phân tích</span>
              </>
            )}
          </button>
        </form>
      </div>

      <section id="ca-mau" className="rounded-xl border border-[#D5E4DF] bg-white p-5 sm:p-6">
        <div className="mb-3">
          <h3 className="font-display text-sm font-semibold text-[#0F2926]">
            Ca lâm sàng mẫu cho sinh viên
          </h3>
          <p className="mt-1 text-xs text-[#526E6A]">
            Chọn nhanh một tình huống đa trị liệu để thực hành kiểm tra tương tác.
          </p>
        </div>

        <div className="space-y-2">
          {SAMPLE_CLINICAL_CASES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSelectSampleCase(sample)}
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
    </aside>
  );
}
