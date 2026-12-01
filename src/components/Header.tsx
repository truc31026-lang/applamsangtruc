import { RotateCcw } from 'lucide-react';

interface HeaderProps {
  onReset: () => void;
  hasContent: boolean;
}

export function Header({ onReset, hasContent }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#D5E4DF] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        <a
          href="#phan-tich"
          className="font-display text-lg font-bold tracking-tight text-[#0D7A6F] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D7A6F] focus-visible:ring-offset-2 rounded"
        >
          Dược Lâm Sàng
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#3B5955]" aria-label="Điều hướng chính">
          <a
            href="#phan-tich"
            className="hover:text-[#0D7A6F] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Tra cứu
          </a>
          <a
            href="#ca-mau"
            className="hover:text-[#0D7A6F] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Ca lâm sàng mẫu
          </a>
          <a
            href="#phan-loai-muc-do"
            className="hover:text-[#0D7A6F] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Phân loại mức độ
          </a>
          <a
            href="#nguyen-tac-ddi"
            className="hover:text-[#0D7A6F] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Nguyên tắc DDI
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onReset}
            disabled={!hasContent}
            className="inline-flex items-center gap-2 rounded-lg border border-[#CFE0DB] bg-white px-4 py-2 text-xs font-semibold text-[#284743] transition-colors hover:bg-[#EDF6F3] hover:text-[#0D7A6F] disabled:opacity-45 disabled:pointer-events-none whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D7A6F] focus-visible:ring-offset-2 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Làm mới đơn</span>
          </button>
        </div>
      </div>
    </header>
  );
}
