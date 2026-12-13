import React from 'react';
import {
  AccountIllustrationKey,
  CoachingIllustrationKey,
  LoanIllustrationKey,
  SharesIllustrationKey,
} from '../data/polymedProductsData';

interface IllustrationProps {
  className?: string;
}

const PiggyCoinsSvg: React.FC<IllustrationProps> = ({ className = 'w-20 h-16' }) => (
  <svg viewBox="0 0 110 86" fill="none" className={className} aria-hidden="true">
    <ellipse cx="55" cy="76" rx="34" ry="5" fill="#DCEBFB" />
    {/* Coin */}
    <circle cx="52" cy="18" r="10" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
    <circle cx="52" cy="18" r="6.5" fill="#FDE68A" />
    <circle cx="67" cy="24" r="6.5" fill="#F59E0B" stroke="#D97706" strokeWidth="1.6" />
    {/* Piggy body */}
    <path
      d="M27 46c0-13 12-22 28-22 14 0 26 8 28 20l5 2c1.5.5 2.5 2 2.5 4v5c0 2-1.5 3.5-3.5 3.5h-4.5c-2.5 4.5-6.5 8-11.5 9.5v6h-8v-4.5H45V74h-8v-6.5c-6-3-10-10-10-21.5z"
      fill="#F9A8D4"
      stroke="#DB2777"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Ear */}
    <path d="M62 27l7-9 4 10" fill="#F472B6" stroke="#DB2777" strokeWidth="2" strokeLinejoin="round" />
    {/* Slot */}
    <rect x="44" y="28" width="16" height="3.2" rx="1.6" fill="#9D174D" />
    {/* Eye & smile */}
    <circle cx="71" cy="42" r="2.2" fill="#071B35" />
    <ellipse cx="86" cy="50" rx="2" ry="3.5" fill="#F472B6" stroke="#DB2777" strokeWidth="1.5" />
    {/* Tail */}
    <path d="M27 46c-5-1-7-5-4-8 2-2 5 0 3 3" stroke="#DB2777" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

const CalendarCoinsSvg: React.FC<IllustrationProps> = ({ className = 'w-20 h-16' }) => (
  <svg viewBox="0 0 110 86" fill="none" className={className} aria-hidden="true">
    <ellipse cx="55" cy="76" rx="34" ry="5" fill="#DCEBFB" />
    {/* Calendar card */}
    <rect x="20" y="18" width="52" height="50" rx="8" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
    <path d="M20 26a8 8 0 018-8h36a8 8 0 018 8v7H20v-7z" fill="#00AEEF" />
    <rect x="31" y="12" width="5" height="10" rx="2.5" fill="#071B35" />
    <rect x="56" y="12" width="5" height="10" rx="2.5" fill="#071B35" />
    {/* Calendar grid dots */}
    {[0, 1, 2, 3].map((col) =>
      [0, 1, 2].map((row) => (
        <rect
          key={`${col}-${row}`}
          x={27 + col * 10}
          y={40 + row * 8}
          width="6"
          height="5"
          rx="1.2"
          fill={col === 2 && row === 1 ? '#00AEEF' : '#CBD5E1'}
        />
      ))
    )}
    {/* Gold coin stacks */}
    <ellipse cx="75" cy="69" rx="13" ry="4.5" fill="#D97706" />
    <rect x="62" y="55" width="26" height="14" fill="#F59E0B" />
    <ellipse cx="75" cy="55" rx="13" ry="4.5" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
    <rect x="62" y="45" width="26" height="10" fill="#FBBF24" />
    <ellipse cx="75" cy="45" rx="13" ry="4.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
    <ellipse cx="57" cy="70" rx="11" ry="4" fill="#D97706" />
    <rect x="46" y="61" width="22" height="9" fill="#F59E0B" />
    <ellipse cx="57" cy="61" rx="11" ry="4" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
  </svg>
);

const GradCapBooksSvg: React.FC<IllustrationProps> = ({ className = 'w-20 h-16' }) => (
  <svg viewBox="0 0 110 86" fill="none" className={className} aria-hidden="true">
    <ellipse cx="55" cy="76" rx="34" ry="5" fill="#DCEBFB" />
    {/* Bottom book */}
    <rect x="26" y="56" width="58" height="13" rx="3" fill="#00AEEF" stroke="#071B35" strokeWidth="1.8" />
    <rect x="31" y="59" width="49" height="7" rx="1.5" fill="#E0F2FE" />
    {/* Top book */}
    <rect x="30" y="43" width="52" height="13" rx="3" fill="#F59E0B" stroke="#B45309" strokeWidth="1.8" />
    <rect x="35" y="46" width="43" height="7" rx="1.5" fill="#FEF3C7" />
    {/* Graduation Cap */}
    <path d="M36 28v10c0 4 8.5 7.5 19 7.5s19-3.5 19-7.5V28" fill="#1E293B" stroke="#071B35" strokeWidth="1.8" />
    <path d="M55 12L24 25l31 12 31-12-31-13z" fill="#0F172A" stroke="#334155" strokeWidth="1.8" strokeLinejoin="round" />
    {/* Tassel */}
    <path d="M79 28v16" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="79" cy="46" r="3" fill="#F59E0B" />
  </svg>
);

const GlobePassportSvg: React.FC<IllustrationProps> = ({ className = 'w-20 h-16' }) => (
  <svg viewBox="0 0 110 86" fill="none" className={className} aria-hidden="true">
    <ellipse cx="55" cy="76" rx="34" ry="5" fill="#DCEBFB" />
    {/* Globe */}
    <circle cx="46" cy="40" r="24" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
    <path d="M31 28c6-3 14-1 16 4 2 4-5 8-3 13 2 4 9 3 9 9 0 4-4 8-9 9-6-3-13-11-15-21-1-6 0-11 2-14z" fill="#34D399" />
    <path d="M53 21c7 3 13 10 14 18-4 2-9-1-12-4-4-4-5-9-2-14z" fill="#34D399" />
    <ellipse cx="46" cy="40" rx="24" ry="8" stroke="#BAE6FD" strokeWidth="1.5" />
    {/* Passport */}
    <rect x="55" y="34" width="28" height="38" rx="4" fill="#071B35" stroke="#0F172A" strokeWidth="2" />
    <circle cx="69" cy="50" r="6.5" stroke="#FBBF24" strokeWidth="1.6" />
    <path d="M62.5 50h13M69 43.5v13" stroke="#FBBF24" strokeWidth="1.3" />
    <rect x="61" y="61" width="16" height="2.5" rx="1" fill="#FBBF24" />
  </svg>
);

const RetirementEmblemSvg: React.FC<IllustrationProps> = ({ className = 'w-20 h-16' }) => (
  <svg viewBox="0 0 110 86" fill="none" className={className} aria-hidden="true">
    <ellipse cx="55" cy="76" rx="34" ry="5" fill="#DCEBFB" />
    {/* Warm horizon circle */}
    <circle cx="55" cy="42" r="26" fill="#EAF3FD" stroke="#00AEEF" strokeWidth="2" />
    {/* Sun / security arc */}
    <path d="M38 44a17 17 0 0134 0" fill="#FDE68A" stroke="#F59E0B" strokeWidth="1.8" />
    {/* Two stylized member silhouettes */}
    <circle cx="46" cy="37" r="6.5" fill="#071B35" />
    <path d="M34 57c0-6.5 5.4-11 12-11s12 4.5 12 11" fill="#0077B6" />
    <circle cx="65" cy="39" r="6" fill="#0F172A" />
    <path d="M53 57c0-6 5-10 12-10s12 4 12 10" fill="#00AEEF" />
  </svg>
);

const GroupPeopleSvg: React.FC<IllustrationProps> = ({ className = 'w-20 h-16' }) => (
  <svg viewBox="0 0 110 86" fill="none" className={className} aria-hidden="true">
    <ellipse cx="55" cy="76" rx="34" ry="5" fill="#DCEBFB" />
    {/* Left person */}
    <circle cx="33" cy="35" r="7.5" fill="#38BDF8" />
    <path d="M19 63c0-8 6.3-14 14-14s14 6 14 14" fill="#38BDF8" />
    {/* Right person */}
    <circle cx="77" cy="35" r="7.5" fill="#38BDF8" />
    <path d="M63 63c0-8 6.3-14 14-14s14 6 14 14" fill="#38BDF8" />
    {/* Center person */}
    <circle cx="55" cy="29" r="9.5" fill="#0095E8" stroke="#FFFFFF" strokeWidth="2" />
    <path d="M37 65c0-10 8-17 18-17s18 7 18 17" fill="#00AEEF" stroke="#FFFFFF" strokeWidth="2" />
  </svg>
);

const SmeStorefrontSvg: React.FC<IllustrationProps> = ({ className = 'w-20 h-16' }) => (
  <svg viewBox="0 0 110 86" fill="none" className={className} aria-hidden="true">
    <ellipse cx="55" cy="76" rx="38" ry="5" fill="#DCEBFB" />
    {/* Building */}
    <rect x="24" y="34" width="62" height="37" rx="4" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
    {/* Striped awning */}
    <path d="M18 34l6-14h62l6 14H18z" fill="#00AEEF" stroke="#0369A1" strokeWidth="2" strokeLinejoin="round" />
    <path d="M33 20l-3 14M48 20l-1 14M62 20l1 14M77 20l3 14" stroke="#FFFFFF" strokeWidth="2.5" />
    {/* Signboard */}
    <rect x="37" y="11" width="36" height="10" rx="2.5" fill="#071B35" />
    <text x="55" y="18.5" textAnchor="middle" fill="#FFFFFF" fontSize="7" fontWeight="800" fontFamily="sans-serif">
      SME
    </text>
    {/* Door & window */}
    <rect x="33" y="45" width="18" height="26" rx="2" fill="#0284C7" />
    <rect x="57" y="45" width="21" height="16" rx="2" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
  </svg>
);

const HouseHomeSvg: React.FC<IllustrationProps> = ({ className = 'w-20 h-16' }) => (
  <svg viewBox="0 0 110 86" fill="none" className={className} aria-hidden="true">
    <ellipse cx="55" cy="76" rx="36" ry="5" fill="#DCEBFB" />
    {/* House body */}
    <rect x="27" y="38" width="56" height="33" rx="3" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
    {/* Roof */}
    <path d="M20 40L55 15l35 25H20z" fill="#00AEEF" stroke="#0369A1" strokeWidth="2" strokeLinejoin="round" />
    {/* Door & windows */}
    <rect x="48" y="49" width="14" height="22" rx="2" fill="#071B35" />
    <rect x="33" y="47" width="10" height="10" rx="1.5" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
    <rect x="67" y="47" width="10" height="10" rx="1.5" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
  </svg>
);

const EmergencyCrossSvg: React.FC<IllustrationProps> = ({ className = 'w-20 h-16' }) => (
  <svg viewBox="0 0 110 86" fill="none" className={className} aria-hidden="true">
    <ellipse cx="55" cy="76" rx="34" ry="5" fill="#DCEBFB" />
    <rect x="26" y="24" width="58" height="44" rx="9" fill="#00AEEF" stroke="#0284C7" strokeWidth="2" />
    <path d="M43 24v-5a4 4 0 014-4h16a4 4 0 014 4v5" stroke="#071B35" strokeWidth="2.5" />
    <rect x="50" y="34" width="10" height="24" rx="2" fill="#FFFFFF" />
    <rect x="43" y="41" width="24" height="10" rx="2" fill="#FFFFFF" />
  </svg>
);

const ChartCoinsSvg: React.FC<IllustrationProps> = ({ className = 'w-20 h-16' }) => (
  <svg viewBox="0 0 110 86" fill="none" className={className} aria-hidden="true">
    <ellipse cx="55" cy="76" rx="36" ry="5" fill="#DCEBFB" />
    <rect x="24" y="49" width="11" height="20" rx="2" fill="#7DD3FC" />
    <rect x="39" y="39" width="11" height="30" rx="2" fill="#38BDF8" />
    <rect x="54" y="29" width="11" height="40" rx="2" fill="#00AEEF" />
    <rect x="69" y="20" width="11" height="49" rx="2" fill="#0284C7" />
    <path d="M22 36l22-14 13 6 21-15" stroke="#071B35" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M70 13h8v8" stroke="#071B35" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    {/* Coins */}
    <ellipse cx="77" cy="69" rx="11" ry="4" fill="#D97706" />
    <rect x="66" y="56" width="22" height="13" fill="#FBBF24" />
    <ellipse cx="77" cy="56" rx="11" ry="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
  </svg>
);

const ClipboardCalculatorSvg: React.FC<IllustrationProps> = ({ className = 'w-20 h-16' }) => (
  <svg viewBox="0 0 110 86" fill="none" className={className} aria-hidden="true">
    <ellipse cx="55" cy="76" rx="36" ry="5" fill="#DCEBFB" />
    {/* Clipboard */}
    <rect x="26" y="16" width="44" height="54" rx="5" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
    <rect x="39" y="11" width="18" height="8" rx="3" fill="#00AEEF" />
    <path d="M34 32l4 4 7-7M34 45l4 4 7-7M34 58l4 4 7-7" stroke="#00AEEF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M50 34h13M50 47h13M50 60h11" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
    {/* Calculator */}
    <rect x="61" y="34" width="26" height="36" rx="4" fill="#071B35" stroke="#0F172A" strokeWidth="1.8" />
    <rect x="65" y="39" width="18" height="7" rx="1.5" fill="#BAE6FD" />
    {[0, 1, 2].map((col) =>
      [0, 1, 2].map((row) => (
        <rect
          key={`${col}-${row}`}
          x={65 + col * 6.5}
          y={50 + row * 5.5}
          width="4.5"
          height="3.5"
          rx="0.8"
          fill={col === 2 && row === 2 ? '#00AEEF' : '#94A3B8'}
        />
      ))
    )}
  </svg>
);

const ShieldCoinsSvg: React.FC<IllustrationProps> = ({ className = 'w-20 h-16' }) => (
  <svg viewBox="0 0 110 86" fill="none" className={className} aria-hidden="true">
    <ellipse cx="55" cy="76" rx="34" ry="5" fill="#DCEBFB" />
    <path
      d="M52 14L27 24v19c0 16 11 26 25 30 14-4 25-14 25-30V24L52 14z"
      fill="#00AEEF"
      stroke="#0284C7"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M41 43l8 8 15-15" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    {/* Coins */}
    <ellipse cx="75" cy="69" rx="11" ry="4" fill="#D97706" />
    <rect x="64" y="53" width="22" height="16" fill="#FBBF24" />
    <ellipse cx="75" cy="53" rx="11" ry="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
  </svg>
);

const ConstructionMaterialsSvg: React.FC<IllustrationProps> = ({ className = 'w-20 h-16' }) => (
  <svg viewBox="0 0 110 86" fill="none" className={className} aria-hidden="true">
    <ellipse cx="55" cy="76" rx="34" ry="5" fill="#DCEBFB" />
    {/* Brick / construction stack */}
    <rect x="24" y="54" width="28" height="14" rx="2.5" fill="#0284C7" stroke="#071B35" strokeWidth="1.6" />
    <rect x="56" y="54" width="28" height="14" rx="2.5" fill="#00AEEF" stroke="#071B35" strokeWidth="1.6" />
    <rect x="38" y="38" width="34" height="14" rx="2.5" fill="#38BDF8" stroke="#071B35" strokeWidth="1.6" />
    {/* Hardhat */}
    <path d="M37 32a18 18 0 0136 0H37z" fill="#FBBF24" stroke="#B45309" strokeWidth="1.8" />
    <rect x="33" y="31" width="44" height="5" rx="2.5" fill="#F59E0B" stroke="#B45309" strokeWidth="1.6" />
  </svg>
);

const FarmInputsSvg: React.FC<IllustrationProps> = ({ className = 'w-20 h-16' }) => (
  <svg viewBox="0 0 110 86" fill="none" className={className} aria-hidden="true">
    <ellipse cx="55" cy="76" rx="34" ry="5" fill="#DCEBFB" />
    {/* Sprouting leaves & bag */}
    <path d="M36 32h38l4 36H32l4-36z" fill="#00AEEF" stroke="#0284C7" strokeWidth="2" strokeLinejoin="round" />
    <path d="M40 24h30l-3 8H43l-3-8z" fill="#0284C7" />
    <path d="M55 58V40" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
    <path d="M55 46c-8-1-12-6-10-12 6 0 10 5 10 12z" fill="#A7F3D0" stroke="#059669" strokeWidth="1.5" />
    <path d="M55 42c8-1 12-6 10-12-6 0-10 5-10 12z" fill="#6EE7B7" stroke="#059669" strokeWidth="1.5" />
  </svg>
);

const FastCashClockSvg: React.FC<IllustrationProps> = ({ className = 'w-20 h-16' }) => (
  <svg viewBox="0 0 110 86" fill="none" className={className} aria-hidden="true">
    <ellipse cx="55" cy="76" rx="34" ry="5" fill="#DCEBFB" />
    <circle cx="48" cy="42" r="22" fill="#E0F2FE" stroke="#00AEEF" strokeWidth="2.5" />
    <path d="M48 28v14l9 6" stroke="#071B35" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <ellipse cx="75" cy="66" rx="12" ry="4" fill="#D97706" />
    <rect x="63" y="51" width="24" height="15" fill="#FBBF24" />
    <ellipse cx="75" cy="51" rx="12" ry="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
  </svg>
);

const TopUpWalletSvg: React.FC<IllustrationProps> = ({ className = 'w-20 h-16' }) => (
  <svg viewBox="0 0 110 86" fill="none" className={className} aria-hidden="true">
    <ellipse cx="55" cy="76" rx="34" ry="5" fill="#DCEBFB" />
    <rect x="24" y="26" width="56" height="40" rx="7" fill="#071B35" stroke="#0F172A" strokeWidth="2" />
    <rect x="24" y="20" width="44" height="12" rx="4" fill="#00AEEF" />
    <rect x="64" y="40" width="20" height="14" rx="4" fill="#38BDF8" />
    <circle cx="71" cy="47" r="3" fill="#FFFFFF" />
    <circle cx="45" cy="48" r="7" fill="#FBBF24" />
    <path d="M45 44v8M41 48h8" stroke="#071B35" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const SpecialEnterpriseSvg: React.FC<IllustrationProps> = ({ className = 'w-20 h-16' }) => (
  <svg viewBox="0 0 110 86" fill="none" className={className} aria-hidden="true">
    <ellipse cx="55" cy="76" rx="34" ry="5" fill="#DCEBFB" />
    <rect x="24" y="22" width="62" height="46" rx="5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
    <rect x="33" y="30" width="12" height="10" rx="1.5" fill="#00AEEF" />
    <rect x="49" y="30" width="12" height="10" rx="1.5" fill="#00AEEF" />
    <rect x="65" y="30" width="12" height="10" rx="1.5" fill="#00AEEF" />
    <rect x="33" y="45" width="12" height="10" rx="1.5" fill="#00AEEF" />
    <rect x="65" y="45" width="12" height="10" rx="1.5" fill="#00AEEF" />
    <rect x="48" y="47" width="14" height="21" rx="2" fill="#071B35" />
  </svg>
);

const ShareCertificateSvg: React.FC<IllustrationProps> = ({ className = 'w-20 h-16' }) => (
  <svg viewBox="0 0 110 86" fill="none" className={className} aria-hidden="true">
    <ellipse cx="55" cy="76" rx="34" ry="5" fill="#DCEBFB" />
    <rect x="24" y="18" width="58" height="46" rx="6" fill="#FFFFFF" stroke="#00AEEF" strokeWidth="2.2" />
    <path d="M33 30h30M33 39h24M33 48h18" stroke="#071B35" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="71" cy="52" r="11" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
    <path d="M66 61l-2 11 7-4 7 4-2-11" fill="#00AEEF" />
  </svg>
);

export const AccountIllustration: React.FC<{ kind: AccountIllustrationKey; className?: string }> = ({
  kind,
  className,
}) => {
  switch (kind) {
    case 'ordinary-savings':
      return <PiggyCoinsSvg className={className} />;
    case 'fixed-deposit':
      return <CalendarCoinsSvg className={className} />;
    case 'youth-saver':
      return <GradCapBooksSvg className={className} />;
    case 'diaspora':
      return <GlobePassportSvg className={className} />;
    case 'retirement':
      return <RetirementEmblemSvg className={className} />;
    case 'group':
      return <GroupPeopleSvg className={className} />;
    case 'sme':
      return <SmeStorefrontSvg className={className} />;
  }
};

export const LoanIllustration: React.FC<{ kind: LoanIllustrationKey; className?: string }> = ({
  kind,
  className,
}) => {
  switch (kind) {
    case 'emergency':
      return <EmergencyCrossSvg className={className} />;
    case 'somemore':
      return <TopUpWalletSvg className={className} />;
    case 'ndiphushe':
      return <FastCashClockSvg className={className} />;
    case 'investment':
      return <ChartCoinsSvg className={className} />;
    case 'maziko':
      return <HouseHomeSvg className={className} />;
    case 'business':
      return <SmeStorefrontSvg className={className} />;
    case 'special-enterprise':
      return <SpecialEnterpriseSvg className={className} />;
    case 'material':
      return <ConstructionMaterialsSvg className={className} />;
    case 'farm-inputs':
      return <FarmInputsSvg className={className} />;
  }
};

export const SharesIllustration: React.FC<{ kind: SharesIllustrationKey; className?: string }> = ({
  kind,
  className,
}) => {
  switch (kind) {
    case 'share-capital':
      return <ShareCertificateSvg className={className} />;
    case 'annual-dividends':
      return <ChartCoinsSvg className={className} />;
    case 'voluntary-shares':
      return <PiggyCoinsSvg className={className} />;
    case 'fixed-term':
      return <CalendarCoinsSvg className={className} />;
  }
};

export const CoachingIllustration: React.FC<{ kind: CoachingIllustrationKey; className?: string }> = ({
  kind,
  className,
}) => {
  switch (kind) {
    case 'saving-smart':
      return <PiggyCoinsSvg className={className} />;
    case 'investing-wisely':
      return <ChartCoinsSvg className={className} />;
    case 'budgeting-planning':
      return <ClipboardCalculatorSvg className={className} />;
    case 'debt-management':
      return <ShieldCoinsSvg className={className} />;
  }
};
