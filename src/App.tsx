import { useState } from 'react';
import { AnalysisResultView } from './components/AnalysisResultView.tsx';
import { ClinicalReferenceSection } from './components/ClinicalReferenceSection.tsx';
import { Header } from './components/Header.tsx';
import { MedicationInputPanel } from './components/MedicationInputPanel.tsx';
import type {
  InteractionAnalysisResult,
  SampleClinicalCase,
} from './types/drugInteraction.ts';

export default function App() {
  const [medicationsText, setMedicationsText] = useState('');
  const [patientContext, setPatientContext] = useState('');
  const [result, setResult] = useState<InteractionAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runAnalysis = async (medsToAnalyze: string, contextToAnalyze: string) => {
    if (!medsToAnalyze.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze-interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicationsText: medsToAnalyze,
          patientContext: contextToAnalyze,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Không thể phân tích đơn thuốc. Vui lòng thử lại.');
      }

      setResult(data as InteractionAnalysisResult);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Đã xảy ra lỗi kết nối máy chủ khi phân tích tương tác thuốc.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalyze = () => {
    void runAnalysis(medicationsText, patientContext);
  };

  const handleSelectSampleCase = (sample: SampleClinicalCase) => {
    setMedicationsText(sample.medicationsText);
    setPatientContext(sample.patientContext);
    setError(null);
    void runAnalysis(sample.medicationsText, sample.patientContext);
  };

  const handleReset = () => {
    setMedicationsText('');
    setPatientContext('');
    setResult(null);
    setError(null);
  };

  const hasContent = Boolean(medicationsText.trim() || patientContext.trim() || result || error);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F9F8] text-[#0F2926]">
      <Header onReset={handleReset} hasContent={hasContent} />

      <main className="flex-1 mx-auto w-full max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8">
        <section id="phan-tich" className="scroll-mt-20">
          <div className="mb-8 max-w-3xl">
            <div className="mb-2 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#47635F]">
              <span className="font-semibold text-[#0D7A6F]">Đào Thanh Trúc</span>
              <span className="text-[#B8CEC8]" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">MSSV: 26250001</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F2926] text-balance">
              Trợ lý Tra cứu & Cảnh báo Tương tác Thuốc
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#47635F] leading-relaxed">
              Công cụ hỗ trợ sinh viên Dược rà soát tương tác thuốc tiềm ẩn theo vai trò dược sĩ lâm sàng, phân tầng mức độ nghiêm trọng và giải thích cơ chế dược lý.
            </p>
          </div>

          <div className="flex flex-col lg:flex-row items-start gap-6 lg:gap-8">
            <MedicationInputPanel
              medicationsText={medicationsText}
              onMedicationsTextChange={setMedicationsText}
              patientContext={patientContext}
              onPatientContextChange={setPatientContext}
              onAnalyze={handleAnalyze}
              onSelectSampleCase={handleSelectSampleCase}
              isLoading={isLoading}
            />

            <div className="w-full flex-1 min-w-0">
              <AnalysisResultView
                result={result}
                isLoading={isLoading}
                error={error}
                onRetry={handleAnalyze}
              />
            </div>
          </div>
        </section>

        <ClinicalReferenceSection />
      </main>

      <footer className="border-t border-[#D5E4DF] bg-white mt-12">
        <div className="mx-auto max-w-[1360px] px-4 py-5 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#526E6A]">
          <span>Trợ lý Tra cứu & Cảnh báo Tương tác Thuốc · Học liệu hỗ trợ sinh viên Dược</span>
          <span>Chỉ phục vụ mục đích học tập và tham khảo chuyên môn</span>
        </div>
      </footer>
    </div>
  );
}
