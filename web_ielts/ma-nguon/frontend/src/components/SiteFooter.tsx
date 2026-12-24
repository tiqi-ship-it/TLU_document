import React from 'react';
import { BrandLogo } from './BrandLogo';

interface SiteFooterProps {
  onOpenSources: () => void;
  onOpenGuide: () => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ onOpenSources, onOpenGuide }) => (
  <footer className="mx-auto mt-12 w-full max-w-[1340px] px-4 pb-11 sm:px-6 lg:px-8">
    <div className="relative overflow-hidden rounded-[26px] bg-[#082e34] px-6 py-8 sm:px-9">
      <svg
        aria-hidden="true"
        viewBox="0 0 420 220"
        className="pointer-events-none absolute left-1/2 top-0 hidden h-full -translate-x-1/2 lg:block"
      >
        <circle cx="120" cy="190" r="62" fill="#1a5652" />
        <circle cx="92" cy="92" r="17" fill="#ef8585" />
        <circle cx="150" cy="48" r="13" fill="#2f6f5f" />
        <circle cx="318" cy="62" r="25" fill="#f6ad29" />
        <circle cx="352" cy="160" r="17" fill="#4cc8bb" />
        <path d="M60 176C140 60 220 210 372 104" fill="none" stroke="#f6ad29" strokeWidth="9" strokeLinecap="round" />
        <g transform="rotate(-8 218 112)">
          <rect x="172" y="74" width="92" height="76" rx="13" fill="#f3eee6" />
          <text x="218" y="126" textAnchor="middle" fontSize="38" fontWeight="700" fill="#092f35">Aa</text>
        </g>
      </svg>
      <div className="relative flex min-h-36 flex-col justify-between gap-6 sm:flex-row sm:items-center">
        <h2 className="font-display text-[22px] leading-tight text-white">
          Bắt đầu hành trình
          <br />
          tiếng Anh với LexiLibre
        </h2>
        <div className="flex flex-col gap-2 text-xs font-semibold text-[#c7e0db] sm:items-end">
          <BrandLogo forceDark />
          <button type="button" onClick={onOpenSources} className="mt-2 min-h-7 hover:text-white cursor-pointer">
            Nguồn dữ liệu và giấy phép mở
          </button>
          <button type="button" onClick={onOpenGuide} className="min-h-7 text-left hover:text-white cursor-pointer">
            Hướng dẫn
          </button>
        </div>
      </div>
    </div>
  </footer>
);
