import { SeverityIndicator } from './SeverityIndicator.tsx';

export function ClinicalReferenceSection() {
  return (
    <div className="mt-16 space-y-12 border-t border-slate-200 pt-12">
      <section id="phan-loai-muc-do" className="scroll-mt-20">
        <div className="max-w-2xl mb-6">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Thang phân loại mức độ tương tác thuốc
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Quy ước phân tầng nguy cơ lâm sàng giúp sinh viên Dược ưu tiên thứ tự can thiệp khi duyệt đơn thuốc.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <SeverityIndicator severity="Nghiêm trọng" />
            <p className="text-sm text-slate-700 leading-relaxed">
              Tương tác có thể gây độc tính đe dọa tính mạng, tổn thương cơ quan không hồi phục hoặc làm mất hoàn toàn hiệu quả điều trị. Thường chống chỉ định phối hợp.
            </p>
            <p className="text-xs text-slate-500">
              Hướng xử trí: Ngừng hoặc thay thế ngay một thuốc trong cặp tương tác.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <SeverityIndicator severity="Trung bình" />
            <p className="text-sm text-slate-700 leading-relaxed">
              Làm thay đổi rõ rệt nồng độ thuốc trong huyết tương hoặc đáp ứng dược lực học, đòi hỏi theo dõi chặt chẽ chỉ số lâm sàng hay cận lâm sàng.
            </p>
            <p className="text-xs text-slate-500">
              Hướng xử trí: Giãn cách thời điểm uống, hiệu chỉnh liều hoặc theo dõi INR, creatinin, điện giải.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <SeverityIndicator severity="Nhẹ" />
            <p className="text-sm text-slate-700 leading-relaxed">
              Tác động lâm sàng hạn chế, ít có khả năng dẫn đến biến cố bất lợi đáng kể nhưng vẫn cần lưu ý khi bệnh nhân có nhiều yếu tố nguy cơ nền.
            </p>
            <p className="text-xs text-slate-500">
              Hướng xử trí: Tiếp tục phác đồ hiện tại, dặn dò bệnh nhân dấu hiệu tự theo dõi.
            </p>
          </div>
        </div>
      </section>

      <section id="nguyen-tac-ddi" className="scroll-mt-20">
        <div className="max-w-2xl mb-6">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Nguyên tắc rà soát cơ chế Dược động học & Dược lực học
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Hai trụ cột phân tích cơ chế tương tác thuốc trong thực hành dược lâm sàng.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900">
              01. Tương tác Dược động học (ADME)
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Một thuốc làm thay đổi quá trình Hấp thu, Phân bố, Chuyển hóa hoặc Thải trừ của thuốc dùng kèm, dẫn đến tăng hoặc giảm nồng độ tại đích tác dụng.
            </p>
            <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
              <li>Hấp thu: Tạo phức chelat không tan với ion kim loại (Fe, Ca, Mg, Al), thay đổi pH dạ dày.</li>
              <li>Chuyển hóa: Ức chế hoặc cảm ứng hệ enzym gan CYP450 (CYP3A4, CYP2C9, CYP2D6, CYP2C19).</li>
              <li>Vận chuyển & Thải trừ: Cạnh tranh P-glycoprotein (P-gp) hoặc bài tiết qua ống thận.</li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900">
              02. Tương tác Dược lực học (PD)
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Các thuốc cùng tác động lên một thụ thể, một con đường sinh lý hoặc cùng gây tác dụng bất lợi cộng gộp dù nồng độ huyết tương không đổi.
            </p>
            <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
              <li>Hiệp đồng tăng độc tính: Xuất huyết tiêu hóa (NSAID + Kháng đông), suy thận cấp (ACEi + Lợi tiểu + NSAID).</li>
              <li>Biến cố điện sinh lý & thần kinh: Kéo dài khoảng QT gây xoắn đỉnh, hội chứng Serotonin.</li>
              <li>Đối kháng tác dụng: Giảm hiệu quả hạ huyết áp của thuốc ức chế beta khi dùng kèm NSAID.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
