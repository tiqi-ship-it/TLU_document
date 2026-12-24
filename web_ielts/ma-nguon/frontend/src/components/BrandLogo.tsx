import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  forceDark?: boolean;
  onClick?: () => void;
}

/**
 * 100% Original LexiLibre. flagship wordmark:
 * Crisp display "LexiLibre" + warm coral period dot (#ef8585) + tracked Vietnamese sub-label.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  compact = false,
  forceDark = false,
  onClick,
}) => {
  const Wrapper = onClick ? 'button' : 'div';
  const titleColor = forceDark
    ? 'text-[#f3eee6]'
    : 'text-[#0f2524] dark:text-[#f3eee6]';
  const subColor = forceDark
    ? 'text-[#93a2a3]'
    : 'text-[#557472] dark:text-[#93a2a3]';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`group inline-flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4cc8bb] rounded-xl ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-[1.42rem] sm:text-[1.55rem] font-extrabold tracking-[-0.04em] transition-opacity group-hover:opacity-90 ${titleColor}`}
        >
          LexiLibre<span className="text-[#ef8585]">.</span>
        </span>
        {!compact && (
          <span
            className={`mt-1 hidden text-[9.5px] font-bold uppercase tracking-[0.16em] sm:block ${subColor}`}
          >
            TỪ ĐIỂN &amp; LỘ TRÌNH MỞ
          </span>
        )}
      </span>
    </Wrapper>
  );
};
