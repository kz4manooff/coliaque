interface BrandLogoProps {
  variant?: 'dark' | 'light';
  className?: string;
}

export function BrandLogo({ variant = 'dark', className = '' }: BrandLogoProps) {
  const isLight = variant === 'light';
  const primaryText = isLight ? 'text-white' : 'text-[#07552F]';
  const dotText = isLight ? 'text-[#A8DF76]' : 'text-[#78B943]';
  const wheatStroke = isLight ? '#E6F0D7' : '#07552F';
  const slashStroke = '#78B943';
  const leafFill = isLight ? '#78B943' : '#78B943';
  const leafAccent = isLight ? '#E6F0D7' : '#07552F';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="34"
        height="34"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Soft botanical ring */}
        <circle
          cx="20"
          cy="20"
          r="18"
          stroke={isLight ? 'rgba(230,240,215,0.45)' : '#78B943'}
          strokeWidth="1.5"
          fill={isLight ? 'rgba(255,255,255,0.08)' : '#E6F0D7'}
        />
        {/* Natural leaves curving from bottom-left */}
        <path
          d="M11 28C11 22 14 18 18 17C18 22 15 26 11 28Z"
          fill={leafFill}
          opacity="0.92"
        />
        <path
          d="M29 14C26 14 23.5 16 23 19C26 19 28.5 17 29 14Z"
          fill={leafAccent}
          opacity="0.88"
        />
        {/* Minimal wheat ear */}
        <path
          d="M20 30V11"
          stroke={wheatStroke}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="M20 14C17.8 13.5 16.8 12.2 17.2 10.6C18.8 11 20 12.2 20 14Z"
          fill={wheatStroke}
        />
        <path
          d="M20 14C22.2 13.5 23.2 12.2 22.8 10.6C21.2 11 20 12.2 20 14Z"
          fill={wheatStroke}
        />
        <path
          d="M20 19C17.6 18.4 16.5 17 17 15.2C18.8 15.7 20 17 20 19Z"
          fill={wheatStroke}
        />
        <path
          d="M20 19C22.4 18.4 23.5 17 23 15.2C21.2 15.7 20 17 20 19Z"
          fill={wheatStroke}
        />
        <path
          d="M20 24C17.8 23.5 16.8 22.2 17.2 20.6C18.8 21 20 22.2 20 24Z"
          fill={wheatStroke}
        />
        <path
          d="M20 24C22.2 23.5 23.2 22.2 22.8 20.6C21.2 21 20 22.2 20 24Z"
          fill={wheatStroke}
        />
        {/* Clean crossed-out gluten-free bar */}
        <path
          d="M9.5 9.5L30.5 30.5"
          stroke={isLight ? '#053E22' : '#FFFFFF'}
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M9.5 9.5L30.5 30.5"
          stroke={slashStroke}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
      <span className={`font-display text-[1.35rem] font-semibold tracking-tight leading-none ${primaryText}`}>
        Coliaque<span className={dotText}>.ma</span>
      </span>
    </span>
  );
}
