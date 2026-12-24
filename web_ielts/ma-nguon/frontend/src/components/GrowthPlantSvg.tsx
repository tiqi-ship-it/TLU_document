import React from 'react';

interface GrowthPlantSvgProps {
  stage: number; // 1..6
  stageName: string;
  isPreview?: boolean;
  onResetPreview?: () => void;
}

/**
 * 100% Original 6-Stage Animated Botanical Growth Vector Art for LexiLibre:
 * 1: Hạt giống (seed) -> 2: Nảy mầm (sprout) -> 3: Phát triển thân (stem)
 * -> 4: Phân cành (branches) -> 5: Ra lá (lush canopy) -> 6: Kết trái (fruiting tree)
 */
export const GrowthPlantSvg: React.FC<GrowthPlantSvgProps> = ({
  stage,
  stageName,
  isPreview = false,
  onResetPreview,
}) => {
  const s = Math.max(1, Math.min(6, stage));

  return (
    <div className="relative flex h-full min-h-[290px] sm:min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-[26px] border border-[#b6d3d0] bg-gradient-to-b from-[#0b353b] via-[#0d3c41] to-[#08292e] p-5 dark:border-[#2f5f5e]">
      {/* Subtle stage caption top-left */}
      <div className="absolute left-4 top-4 z-10 flex items-center gap-2">
        <span className="rounded-full border border-[#2f5f5e] bg-[#092f35]/85 px-3 py-1 text-[11px] font-bold tracking-wide text-[#4cc8bb] backdrop-blur-xs">
          Chặng 0{s} · {stageName}
        </span>
        {isPreview && onResetPreview && (
          <button
            type="button"
            onClick={onResetPreview}
            className="rounded-full border border-[#f6ad29]/50 bg-[#f6ad29]/15 px-2.5 py-1 text-[10.5px] font-bold text-[#f6ad29] hover:bg-[#f6ad29]/25 cursor-pointer"
          >
            Xem trước · Quay lại thực tế
          </button>
        )}
      </div>

      <svg
        viewBox="0 0 420 320"
        className="w-full max-w-[390px] h-auto select-none"
        role="img"
        aria-label={`Minh họa cây học tập giai đoạn ${s}: ${stageName}`}
      >
        <defs>
          <radialGradient id="lexiSunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f6ad29" stopOpacity="0.65" />
            <stop offset="45%" stopColor="#f6ad29" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#f6ad29" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="lexiCanopyGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#4cc8bb" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#4cc8bb" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="lexiSoilGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#264b4c" />
            <stop offset="100%" stopColor="#122c2e" />
          </linearGradient>
          <linearGradient id="lexiLeafLight" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#55ded0" />
            <stop offset="100%" stopColor="#1fa699" />
          </linearGradient>
          <linearGradient id="lexiLeafDeep" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2ac8bb" />
            <stop offset="100%" stopColor="#136e6b" />
          </linearGradient>
          <linearGradient id="lexiTrunkGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#8c6244" />
            <stop offset="55%" stopColor="#b0805c" />
            <stop offset="100%" stopColor="#6e4b33" />
          </linearGradient>
        </defs>

        {/* Ambient Sun Orb */}
        <circle
          cx="326"
          cy="76"
          r={48 + s * 4}
          fill="url(#lexiSunGlow)"
          className="animate-orb-pulse"
        />
        <circle cx="326" cy="76" r="19" fill="#f6ad29" opacity="0.92" />
        <circle cx="320" cy="71" r="6" fill="#fde3a7" opacity="0.7" />

        {/* Subtle botanical background halo */}
        <circle cx="210" cy="185" r={60 + s * 14} fill="url(#lexiCanopyGlow)" />

        {/* Floating ambient pollen dots */}
        <g fill="#55ded0" opacity="0.45">
          <circle cx="92" cy="110" r="2.2" />
          <circle cx="136" cy="78" r="1.6" />
          <circle cx="288" cy="142" r="2" />
          <circle cx="348" cy="176" r="1.8" />
          <circle cx="76" cy="198" r="1.6" />
        </g>

        {/* Ground Horizon & Layered Soil Mound */}
        <ellipse cx="210" cy="272" rx="145" ry="26" fill="#072125" opacity="0.65" />
        <path
          d="M 88 268 Q 145 236 210 236 Q 275 236 332 268 Q 274 282 210 282 Q 146 282 88 268 Z"
          fill="url(#lexiSoilGrad)"
          stroke="#2f5f5e"
          strokeWidth="1.5"
        />
        {/* Decorative soil pebbles */}
        <ellipse cx="164" cy="260" rx="7" ry="3.2" fill="#18383a" />
        <ellipse cx="256" cy="263" rx="9" ry="3.5" fill="#18383a" />
        <ellipse cx="215" cy="271" rx="5.5" ry="2.4" fill="#1b4042" />

        {/* Plant Artwork per Stage */}
        <g className="animate-botanical-sway">
          {/* STAGE 1: Hạt giống (Seed) */}
          {s === 1 && (
            <g>
              <circle cx="210" cy="238" r="26" fill="#f6ad29" opacity="0.14" />
              <path
                d="M210 218 C222 224 226 240 218 249 C212 255 202 254 198 247 C192 237 198 223 210 218 Z"
                fill="#d89b48"
                stroke="#f6ad29"
                strokeWidth="2"
              />
              <path
                d="M208 224 C213 231 213 240 207 247"
                stroke="#f3eee6"
                strokeWidth="1.8"
                strokeLinecap="round"
                fill="none"
                opacity="0.7"
              />
              {/* Tiny upward glow hint */}
              <path
                d="M210 205 L210 197 M200 209 L195 203 M220 209 L225 203"
                stroke="#4cc8bb"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.7"
              />
            </g>
          )}

          {/* STAGE 2: Nảy mầm (Sprout) */}
          {s === 2 && (
            <g>
              <path
                d="M210 245 Q208 214 210 192"
                stroke="#37c6b8"
                strokeWidth="5.5"
                strokeLinecap="round"
                fill="none"
              />
              {/* Left tender leaf */}
              <path
                d="M210 198 C192 184 172 186 168 199 C181 209 197 207 210 198 Z"
                fill="url(#lexiLeafLight)"
              />
              {/* Right tender leaf */}
              <path
                d="M210 194 C228 176 248 179 253 193 C240 204 223 203 210 194 Z"
                fill="url(#lexiLeafDeep)"
              />
              <path
                d="M210 198 Q191 195 178 197 M210 194 Q229 189 242 191"
                stroke="#092f35"
                strokeWidth="1.4"
                strokeLinecap="round"
                fill="none"
                opacity="0.45"
              />
            </g>
          )}

          {/* STAGE 3: Phát triển thân (Growing Stem) */}
          {s === 3 && (
            <g>
              <path
                d="M210 246 C206 212 214 176 210 140"
                stroke="#2eb9ab"
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
              />
              {/* Lower pair */}
              <path
                d="M209 208 C184 196 166 202 162 216 C178 224 196 220 209 208 Z"
                fill="url(#lexiLeafDeep)"
              />
              <path
                d="M211 202 C236 190 254 196 258 210 C242 218 224 214 211 202 Z"
                fill="url(#lexiLeafLight)"
              />
              {/* Upper pair */}
              <path
                d="M209 166 C183 148 164 152 160 168 C177 178 196 175 209 166 Z"
                fill="url(#lexiLeafLight)"
              />
              <path
                d="M211 160 C237 142 256 146 260 162 C243 172 224 169 211 160 Z"
                fill="url(#lexiLeafDeep)"
              />
              {/* Crown bud */}
              <path
                d="M210 142 C202 126 206 112 210 106 C214 112 218 126 210 142 Z"
                fill="#55ded0"
              />
            </g>
          )}

          {/* STAGE 4: Phân cành (Branching Sapling) */}
          {s === 4 && (
            <g>
              {/* Woody Trunk & Branches */}
              <path
                d="M204 248 Q206 198 209 144 Q212 198 216 248 Z"
                fill="url(#lexiTrunkGrad)"
              />
              <path
                d="M208 196 Q180 178 162 156"
                stroke="#9e704e"
                strokeWidth="6.5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M212 184 Q242 164 260 142"
                stroke="#9e704e"
                strokeWidth="6.5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M210 156 Q204 128 210 108"
                stroke="#9e704e"
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
              />

              {/* Leaf Clusters on branches */}
              <g>
                <circle cx="154" cy="150" r="24" fill="url(#lexiLeafDeep)" />
                <circle cx="172" cy="138" r="18" fill="url(#lexiLeafLight)" />
                <circle cx="266" cy="136" r="24" fill="url(#lexiLeafDeep)" />
                <circle cx="248" cy="126" r="18" fill="url(#lexiLeafLight)" />
                <circle cx="210" cy="100" r="28" fill="url(#lexiLeafLight)" />
                <circle cx="195" cy="112" r="18" fill="url(#lexiLeafDeep)" opacity="0.9" />
                <circle cx="226" cy="110" r="17" fill="#55ded0" opacity="0.85" />
              </g>
            </g>
          )}

          {/* STAGE 5: Ra lá (Full Lush Canopy) */}
          {s === 5 && (
            <g>
              {/* Strong Tree Trunk */}
              <path
                d="M198 250 Q204 200 205 142 L215 142 Q216 200 222 250 Z"
                fill="url(#lexiTrunkGrad)"
              />
              <path
                d="M206 184 Q175 162 156 144"
                stroke="#8f6343"
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M214 180 Q246 158 264 140"
                stroke="#8f6343"
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
              />

              {/* Multi-layered lush foliage */}
              <circle cx="148" cy="148" r="34" fill="#157a75" />
              <circle cx="272" cy="148" r="34" fill="#157a75" />
              <circle cx="210" cy="138" r="46" fill="#198f87" />
              <circle cx="170" cy="118" r="36" fill="url(#lexiLeafDeep)" />
              <circle cx="250" cy="118" r="36" fill="url(#lexiLeafDeep)" />
              <circle cx="210" cy="92" r="42" fill="url(#lexiLeafLight)" />
              <circle cx="182" cy="108" r="24" fill="#55ded0" opacity="0.55" />
              <circle cx="238" cy="104" r="22" fill="#55ded0" opacity="0.45" />
            </g>
          )}

          {/* STAGE 6: Kết trái (Flourishing Fruiting Tree) */}
          {s === 6 && (
            <g>
              {/* Majestic Trunk + Roots */}
              <path
                d="M192 252 Q203 205 204 140 L216 140 Q217 205 228 252 Z"
                fill="url(#lexiTrunkGrad)"
              />
              <path
                d="M205 182 Q170 158 150 138"
                stroke="#8c6244"
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M215 178 Q250 154 270 134"
                stroke="#8c6244"
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
              />

              {/* Rich Full Crown */}
              <circle cx="142" cy="146" r="38" fill="#14736f" />
              <circle cx="278" cy="146" r="38" fill="#14736f" />
              <circle cx="210" cy="136" r="50" fill="#1a9188" />
              <circle cx="166" cy="112" r="40" fill="url(#lexiLeafDeep)" />
              <circle cx="254" cy="112" r="40" fill="url(#lexiLeafDeep)" />
              <circle cx="210" cy="84" r="46" fill="url(#lexiLeafLight)" />
              <circle cx="185" cy="98" r="24" fill="#55ded0" opacity="0.5" />

              {/* Golden Amber & Warm Coral Fruits */}
              <g>
                <circle cx="152" cy="144" r="8.5" fill="#f6ad29" />
                <circle cx="149" cy="141" r="2.5" fill="#fff2cc" />

                <circle cx="186" cy="104" r="8" fill="#ef8585" />
                <circle cx="183" cy="101" r="2.2" fill="#ffe1e1" />

                <circle cx="228" cy="86" r="8.5" fill="#f6ad29" />
                <circle cx="225" cy="83" r="2.5" fill="#fff2cc" />

                <circle cx="264" cy="132" r="8" fill="#ef8585" />
                <circle cx="261" cy="129" r="2.2" fill="#ffe1e1" />

                <circle cx="212" cy="132" r="8.5" fill="#f6ad29" />
                <circle cx="209" cy="129" r="2.5" fill="#fff2cc" />

                <circle cx="242" cy="156" r="7.5" fill="#f6ad29" />
                <circle cx="240" cy="153" r="2" fill="#fff2cc" />
              </g>

              {/* Harvest sparkles */}
              <g stroke="#f6ad29" strokeWidth="2" strokeLinecap="round" opacity="0.9">
                <path d="M126 92 L126 102 M121 97 L131 97" />
                <path d="M294 96 L294 106 M289 101 L299 101" />
                <path d="M210 26 L210 34 M206 30 L214 30" />
              </g>
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};
