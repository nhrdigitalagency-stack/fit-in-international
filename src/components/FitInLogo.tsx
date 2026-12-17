import React from 'react';

interface FitInLogoProps {
  className?: string;
  showSlogan?: boolean;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'light' | 'dark' | 'auto';
}

export const FitInLogo: React.FC<FitInLogoProps> = ({
  className = '',
  showSlogan = false,
  size = 'md',
  tone = 'light',
}) => {
  const heightClass = size === 'sm' ? 'h-5' : size === 'lg' ? 'h-9' : 'h-6';
  const pathToneClass =
    tone === 'auto'
      ? 'fill-[#081B48] dark:fill-[#F5F5F7]'
      : tone === 'dark'
        ? 'fill-[#081B48]'
        : 'fill-[#F5F5F7]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        viewBox="0 0 184 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${heightClass} w-auto`}
        aria-label="FIT IN International"
        role="img"
      >
        <path
          d="M11 36L17.4 8H39.5L38.1 14.1H22.8L21.3 20.4H34.4L33 26.3H19.9L17.7 36H11Z"
          className={pathToneClass}
        />
        <path
          d="M52.8 5L40.4 23.2H49.3L42.2 39.5L60.2 19.6H51.1L59.4 5H52.8Z"
          fill="#C5A059"
        />
        <path
          d="M66.2 14.1L67.6 8H94.4L93 14.1H83.1L78.1 36H71.3L76.3 14.1H66.2Z"
          className={pathToneClass}
        />
        <path d="M111.5 36L117.9 8H124.7L118.3 36H111.5Z" className={pathToneClass} />
        <path
          d="M133.2 36L139.6 8H146.5L155.1 24.7L158.9 8H165.6L159.2 36H152.5L143.7 18.8L139.8 36H133.2Z"
          className={pathToneClass}
        />
      </svg>
      {showSlogan && (
        <span className="text-[11px] font-medium tracking-[0.22em] text-[#C5A059] whitespace-nowrap">
          GO FOR IT
        </span>
      )}
    </span>
  );
};
