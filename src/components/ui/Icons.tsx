import React from 'react';
import type { GalleryMediaType } from '../../data/galleryData';

export const CloseIcon: React.FC = () => (
  <svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16">
    <path
      d="M5.5 5.5l9 9m0-9l-9 9"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

export const ChevronLeftIcon: React.FC = () => (
  <svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16">
    <path
      d="M12.5 4.5L7 10l5.5 5.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const ChevronRightIcon: React.FC = () => (
  <svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16">
    <path
      d="M7.5 4.5L13 10l-5.5 5.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const GalleryPlaceholderIcon: React.FC<{
  type: GalleryMediaType;
  className?: string;
}> = ({ type, className }) =>
  type === 'video' ? (
    <svg aria-hidden="true" viewBox="0 0 48 48" width="32" height="32" className={className}>
      <circle
        cx="24"
        cy="24"
        r="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeDasharray="3 3"
      />
      <polygon points="20,16 33,24 20,32" fill="currentColor" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 48 48" width="32" height="32" className={className}>
      <rect
        x="7"
        y="10"
        width="34"
        height="28"
        rx="4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <circle cx="17" cy="20" r="3" fill="currentColor" />
      <path
        d="M10 34l10-9 7 6 5-4 7 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
