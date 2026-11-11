import React from 'react';
import { PROTECTED_PUBLIC_ASSETS } from '../utils/publicAssets';

interface PolymedLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  flat?: boolean;
  className?: string;
}

export const PolymedLogo: React.FC<PolymedLogoProps> = ({
  size = 'md',
  className = '',
}) => {
  const logoHeights = {
    sm: 'h-14 sm:h-16',
    md: 'h-20 sm:h-24',
    lg: 'h-28 sm:h-36',
    xl: 'h-40 sm:h-52',
  };

  const currentHeight = logoHeights[size];
  const logoAsset = PROTECTED_PUBLIC_ASSETS.POLYMED_LOGO;

  return (
    <div className={`flex items-center select-none ${className}`}>
      <img
        src={logoAsset.primaryUrl}
        onError={(e) => {
          if (logoAsset.fallbackPublicUrl && e.currentTarget.src !== logoAsset.fallbackPublicUrl && !e.currentTarget.src.endsWith(logoAsset.fallbackPublicUrl)) {
            e.currentTarget.src = logoAsset.fallbackPublicUrl;
          } else if (logoAsset.secondaryFallbackUrl && e.currentTarget.src !== logoAsset.secondaryFallbackUrl) {
            e.currentTarget.src = logoAsset.secondaryFallbackUrl;
          }
        }}
        alt="Polymed SACCO Official Logo"
        className={`${currentHeight} w-auto object-contain`}
        referrerPolicy="no-referrer"
      />
    </div>
  );
};


