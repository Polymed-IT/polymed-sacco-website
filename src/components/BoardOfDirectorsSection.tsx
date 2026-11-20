import React, { useState } from 'react';
import { User } from 'lucide-react';

export interface DirectorProfile {
  id: string;
  name: string;
  position: string;
  image?: string;
  fallbackImage?: string;
}

export const BOARD_CHAIRPERSON: DirectorProfile = {
  id: 'chairperson',
  name: 'Samson Kalulu',
  position: 'Chairperson',
  image: undefined,
};

export const BOARD_OFFICE_BEARERS: DirectorProfile[] = [
  {
    id: 'vice-chairperson',
    name: 'Sylvia Chiroma',
    position: 'Vice Chairperson',
    image: undefined,
  },
  {
    id: 'treasurer',
    name: 'Henry Chitsulo',
    position: 'Treasurer',
    image: undefined,
  },
  {
    id: 'secretary',
    name: 'Gloria Chisakasa',
    position: 'Secretary',
    image: undefined,
  },
];

export const BOARD_MEMBERS: DirectorProfile[] = [
  {
    id: 'board-member-1',
    name: 'Linduwe Tilika',
    position: 'Board Member',
    image: undefined,
  },
  {
    id: 'board-member-2',
    name: 'Gloria Chitsulo',
    position: 'Board Member',
    image: undefined,
  },
  {
    id: 'board-member-3',
    name: 'Henry Kamanga',
    position: 'Board Member',
    image: undefined,
  },
];

interface DirectorProfileCardProps {
  director: DirectorProfile;
  showTopDot?: boolean;
  showBottomDot?: boolean;
  className?: string;
}

export const DirectorProfileCard: React.FC<DirectorProfileCardProps> = ({
  director,
  showTopDot = false,
  showBottomDot = false,
  className = '',
}) => {
  const [imgSrc, setImgSrc] = useState(director.image || '');
  const [imgFailed, setImgFailed] = useState(!director.image);

  const handleImageError = () => {
    if (director.fallbackImage && imgSrc !== director.fallbackImage) {
      setImgSrc(director.fallbackImage);
    } else {
      setImgFailed(true);
    }
  };

  return (
    <article
      className={`bg-white rounded-2xl p-2 lg:p-2.5 border-2 border-[#00B1F0] shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-between text-center relative z-10 shrink-0 select-none ${className}`}
    >
      {/* Top Connector Junction Dot */}
      {showTopDot && (
        <span
          aria-hidden="true"
          className="hidden md:block absolute -top-[6px] left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#00B1F0] z-20 pointer-events-none"
        />
      )}

      {/* Bottom Connector Junction Dot (Chairperson) */}
      {showBottomDot && (
        <span
          aria-hidden="true"
          className="hidden md:block absolute -bottom-[6px] left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#00B1F0] z-20 pointer-events-none"
        />
      )}

      {/* Photograph at Top */}
      <div className="w-full flex-1 min-h-0 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/70 mb-2 flex items-center justify-center">
        {!imgFailed && imgSrc ? (
          <img
            src={imgSrc}
            alt={`${director.name} — ${director.position}`}
            referrerPolicy="no-referrer"
            onError={handleImageError}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <div className="w-full h-full bg-[#E5E7EB] flex items-center justify-center text-slate-500">
            <User className="w-11 h-11 opacity-60" />
          </div>
        )}
      </div>

      {/* Name Label (#00AEEF Sky Blue background, #FFFFFF text) */}
      <div
        title={director.name}
        className="w-full h-[30px] lg:h-[34px] rounded-lg px-2 bg-[#00AEEF] text-[#FFFFFF] font-bold text-[11px] lg:text-[13px] flex items-center justify-center text-center leading-tight shrink-0"
      >
        <span className="truncate">{director.name}</span>
      </div>

      {/* Position/Title Label (#E8F7FD Very Pale Sky Blue background, #071B35 Dark Navy text) */}
      <div
        title={director.position}
        className="w-full h-[30px] lg:h-[34px] rounded-lg px-2 bg-[#E8F7FD] text-[#071B35] font-semibold text-[10.5px] lg:text-[12px] flex items-center justify-center text-center leading-tight shrink-0 mt-1 lg:mt-1.5"
      >
        <span className="truncate">{director.position}</span>
      </div>
    </article>
  );
};

export const BoardOfDirectorsSection: React.FC = () => {
  return (
    <section
      id="board-of-directors"
      aria-labelledby="board-of-directors-heading"
      className="relative w-full overflow-hidden bg-[#F1F4F6] py-14 sm:py-16 lg:py-20 border-b border-[#DCE5EC]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Centred Black Heading (#000000) + Short Sky-Blue Underline (#00B1F0) */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <h2
            id="board-of-directors-heading"
            className="text-2xl sm:text-3xl md:text-[36px] font-black text-[#000000] font-heading tracking-tight"
          >
            Meet Our Board of Directors
          </h2>
          <div className="w-16 h-1.5 bg-[#00B1F0] mx-auto rounded-full mt-2.5" />
        </div>

        {/* DESKTOP & TABLET ORGANISATIONAL CHART */}
        <div className="hidden md:block w-full max-w-[1040px] mx-auto">
          {/* LEVEL 1: CHAIRPERSON CENTRED AT 50% */}
          <div className="relative w-full h-[222px] lg:h-[258px]">
            <div className="absolute left-1/2 -translate-x-1/2 top-0">
              <DirectorProfileCard
                director={BOARD_CHAIRPERSON}
                showBottomDot
                className="w-[162px] h-[222px] lg:w-[204px] lg:h-[258px]"
              />
            </div>
          </div>

          {/* CONNECTORS: CHAIRPERSON (500) -> LEVEL 2 OFFICE BEARERS (200, 500, 800) */}
          <div className="relative w-full h-[46px] lg:h-[56px]">
            <svg
              viewBox="0 0 1000 50"
              preserveAspectRatio="none"
              className="w-full h-full block"
              fill="none"
              aria-hidden="true"
            >
              {/* Straight vertical line from Samson Kalulu (500) directly to Henry Chitsulo (500) */}
              <path
                d="M 500 0 L 500 50"
                stroke="#00B1F0"
                strokeWidth="3"
                shapeRendering="crispEdges"
                vectorEffect="non-scaling-stroke"
              />
              {/* Horizontal branch connecting Vice Chairperson (200) through Secretary (800) with clean 90-degree corners */}
              <path
                d="M 200 50 L 200 22 L 800 22 L 800 50"
                stroke="#00B1F0"
                strokeWidth="3"
                strokeLinejoin="miter"
                shapeRendering="crispEdges"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>

          {/* LEVEL 2: THREE BOARD OFFICE BEARERS (SYMMETRIC 20%, 50%, 80%) */}
          <div className="relative w-full h-[212px] lg:h-[246px]">
            {/* 1. Sylvia Chiroma – Vice Chairperson (20%) */}
            <div className="absolute left-[20%] -translate-x-1/2 top-0">
              <DirectorProfileCard
                director={BOARD_OFFICE_BEARERS[0]}
                showTopDot
                className="w-[152px] h-[212px] lg:w-[192px] lg:h-[246px]"
              />
            </div>

            {/* 2. Henry Chitsulo – Treasurer (50%) */}
            <div className="absolute left-1/2 -translate-x-1/2 top-0">
              <DirectorProfileCard
                director={BOARD_OFFICE_BEARERS[1]}
                showTopDot
                className="w-[152px] h-[212px] lg:w-[192px] lg:h-[246px]"
              />
            </div>

            {/* 3. Gloria Chisakasa – Secretary (80%) */}
            <div className="absolute left-[80%] -translate-x-1/2 top-0">
              <DirectorProfileCard
                director={BOARD_OFFICE_BEARERS[2]}
                showTopDot
                className="w-[152px] h-[212px] lg:w-[192px] lg:h-[246px]"
              />
            </div>
          </div>

          {/* VERTICAL SPACING PRESERVING LEVEL 3 CARD POSITIONS */}
          <div aria-hidden="true" className="w-full h-[46px] lg:h-[56px]" />

          {/* LEVEL 3: THREE BOARD MEMBERS (CENTRED & ALIGNED AT 20%, 50%, 80%) */}
          <div className="relative w-full h-[212px] lg:h-[246px]">
            {/* 1. Linduwe Tilika (20%) */}
            <div className="absolute left-[20%] -translate-x-1/2 top-0">
              <DirectorProfileCard
                director={BOARD_MEMBERS[0]}
                className="w-[152px] h-[212px] lg:w-[192px] lg:h-[246px]"
              />
            </div>

            {/* 2. Gloria Chitsulo (50%) */}
            <div className="absolute left-1/2 -translate-x-1/2 top-0">
              <DirectorProfileCard
                director={BOARD_MEMBERS[1]}
                className="w-[152px] h-[212px] lg:w-[192px] lg:h-[246px]"
              />
            </div>

            {/* 3. Henry Kamanga (80%) */}
            <div className="absolute left-[80%] -translate-x-1/2 top-0">
              <DirectorProfileCard
                director={BOARD_MEMBERS[2]}
                className="w-[152px] h-[212px] lg:w-[192px] lg:h-[246px]"
              />
            </div>
          </div>
        </div>

        {/* MOBILE ORGANISATIONAL HIERARCHY (< 768px) */}
        <div className="md:hidden w-full flex flex-col items-center">
          {/* Level 1: Chairperson */}
          <div className="flex justify-center">
            <DirectorProfileCard
              director={BOARD_CHAIRPERSON}
              className="w-[196px] h-[248px]"
            />
          </div>

          <div aria-hidden="true" className="w-[3px] h-7 bg-[#00B1F0]" />

          {/* Level 2: Office Bearers */}
          <div className="w-full max-w-xl border-t-[3px] border-[#00B1F0] pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 justify-items-center">
              {BOARD_OFFICE_BEARERS.map((officer) => (
                <DirectorProfileCard
                  key={officer.id}
                  director={officer}
                  className="w-[192px] sm:w-full max-w-[192px] h-[242px]"
                />
              ))}
            </div>
          </div>

          {/* Level 3: Three Board Members (Centred) */}
          <div className="w-full max-w-xl mt-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 justify-items-center">
              {BOARD_MEMBERS.map((member) => (
                <DirectorProfileCard
                  key={member.id}
                  director={member}
                  className="w-[192px] sm:w-full max-w-[192px] h-[242px]"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BoardOfDirectorsSection;
