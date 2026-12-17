import React from 'react';

interface PdfImagesIconProps {
  className?: string;
}

export const PdfImagesIcon: React.FC<PdfImagesIconProps> = ({ className = 'w-4 h-4' }) => {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Back PDF Sheet */}
      <path
        d="M6.5 3.5H13.2L16.5 6.8V14.5C16.5 15.3284 15.8284 16 15 16H6.5C5.67157 16 5 15.3284 5 14.5V5C5 4.17157 5.67157 3.5 6.5 3.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        opacity="0.72"
      />
      <path
        d="M13 3.6V7H16.4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.72"
      />
      <line
        x1="7.8"
        y1="9.2"
        x2="13.2"
        y2="9.2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.72"
      />

      {/* Front Image Frame Overlay */}
      <rect
        x="8.5"
        y="9.5"
        width="11"
        height="11"
        rx="2.2"
        fill="#091118"
        fillOpacity="0.82"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {/* Mountain Horizon */}
      <path
        d="M10.4 18.2L13.1 15.1L15.1 17.2L16.6 15.6L18.1 18.2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Star/Sun Node */}
      <circle cx="16.4" cy="12.6" r="1.1" fill="currentColor" />
    </svg>
  );
};
