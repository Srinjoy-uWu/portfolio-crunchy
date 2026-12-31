import { forwardRef } from 'react';

interface RailwayStampProps {
  topText: string;
  centerText: string;
  bottomText: string;
  className?: string;
}

export const RailwayStamp = forwardRef<SVGSVGElement, RailwayStampProps>(
  ({ topText, centerText, bottomText, className = '' }, ref) => {
    return (
      <svg
        ref={ref}
        className={`railway-stamp ${className}`}
        viewBox="0 0 140 140"
        width="116"
        height="116"
        role="img"
        aria-label={`${topText}, ${centerText}`}
      >
        <defs>
          <path
            id="stampTopArc"
            d="M 24,70 A 46,46 0 1,1 116,70"
            fill="none"
          />
          <path
            id="stampBottomArc"
            d="M 116,70 A 46,46 0 1,1 24,70"
            fill="none"
          />
        </defs>

        <circle
          cx="70"
          cy="70"
          r="64"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeDasharray="6 2 3 2"
        />
        <circle
          cx="70"
          cy="70"
          r="56"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <circle
          cx="70"
          cy="70"
          r="34"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.1"
        />

        <text
          fill="currentColor"
          fontSize="10"
          fontWeight="600"
          letterSpacing="2.2"
          fontFamily="var(--font-mono)"
        >
          <textPath href="#stampTopArc" startOffset="50%" textAnchor="middle">
            {topText}
          </textPath>
        </text>

        <text
          fill="currentColor"
          fontSize="9.5"
          fontWeight="600"
          letterSpacing="2"
          fontFamily="var(--font-mono)"
        >
          <textPath href="#stampBottomArc" startOffset="50%" textAnchor="middle">
            {bottomText}
          </textPath>
        </text>

        <line x1="40" y1="58" x2="100" y2="58" stroke="currentColor" strokeWidth="0.9" opacity="0.65" />
        <text
          x="70"
          y="75"
          textAnchor="middle"
          fill="currentColor"
          fontSize="12.5"
          fontWeight="700"
          letterSpacing="0.8"
          fontFamily="var(--font-mono)"
          style={{ fontVariantNumeric: 'slashed-zero tabular-nums' }}
        >
          {centerText}
        </text>
        <line x1="40" y1="83" x2="100" y2="83" stroke="currentColor" strokeWidth="0.9" opacity="0.65" />
      </svg>
    );
  }
);

RailwayStamp.displayName = 'RailwayStamp';
