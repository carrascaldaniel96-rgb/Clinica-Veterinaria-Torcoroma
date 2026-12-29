import { useState } from 'react';
import { TORCOROMA_LOGO_URL } from '../data/seedData';

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = 'w-12 h-12 rounded-md' }: BrandLogoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${className} bg-primary text-on-primary flex items-center justify-center border border-outline-variant shrink-0`}
        aria-label="Logo Clínica Veterinaria Torcoroma"
      >
        <svg
          viewBox="0 0 36 36"
          className="w-7 h-7"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M18 4C11 4 6 10 6 17.5C6 24.5 11.5 30 18 32C24.5 30 30 24.5 30 17.5C30 10 25 4 18 4Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path
            d="M18 11V23M12 17H24"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={TORCOROMA_LOGO_URL}
      alt="Logo Clínica Veterinaria Torcoroma"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover border border-outline-variant shrink-0 bg-surface-container`}
    />
  );
}
