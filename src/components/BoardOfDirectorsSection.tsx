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
    name: 'NAME 1',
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
  {
    id: 'board-member-4',
    name: 'Mercy Banda',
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

      {/* Name Label (#00B1F0 Sky Blue background, #FFFFFF text) */}
      <div
        title={director.name}
        className="w-full h-[30px] lg:h-[34px] rounded-lg px-2 bg-[#00B1F0] text-white font-bold text-[11px] lg:text-[13px] flex items-center justify-center text-center leading-tight shrink-0"
      >
        <span className="truncate">{director.name}</span>
      </div>

      {/* Position/Title Label (#0056D6 Polymed Royal Blue background, #FFFFFF text) */}
      <div
        title={director.position}
        className="w-full h-[30px] lg:h-[34px] rounded-lg px-2 bg-[#0056D6] text-white font-bold text-[10.5px] lg:text-[12px] flex items-center justify-center text-center leading-tight shrink-0 mt-1 lg:mt-1.5"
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
      className="relative w-full overflow-hidden bg-[#E7F4FD] py-14 sm:py-16 lg:py-20 border-b border-[#DCE5EC]"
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
          {/* TOP ROW: CHAIRPERSON CENTRED ON EXACT SAME VERTICAL AXIS AS HEADING & UNDERLINE (50%) */}
          <div className="relative w-full h-[222px] lg:h-[258px]">
            <div className="absolute left-1/2 -translate-x-1/2 top-0">
              <DirectorProfileCard
                director={BOARD_CHAIRPERSON}
                showBottomDot
                className="w-[162px] h-[222px] lg:w-[204px] lg:h-[258px]"
              />
            </div>
          </div>

          {/* CONNECTORS: CHAIRPERSON (500) -> STRAIGHT TO TREASURER (500) + HORIZONTAL OFFICE BEARER BRANCH (200..800) + BYPASS (375) */}
          <div className="relative w-full h-[46px] lg:h-[56px]">
            <svg
              viewBox="0 0 1000 50"
              preserveAspectRatio="none"
              className="w-full h-full block"
              fill="none"
              aria-hidden="true"
            >
              {/* Continuous perfectly straight vertical line from Samson Kalulu bottom centre (500) directly to Henry Chitsulo top centre (500) */}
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
              {/* Independent vertical bypass connector starting down toward Gloria Chitsulo (375) */}
              <path
                d="M 375 22 L 375 50"
                stroke="#00B1F0"
                strokeWidth="3"
                shapeRendering="crispEdges"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>

          {/* MIDDLE ROW: THREE BOARD OFFICE BEARERS (SYMMETRIC 20%, 50%, 80%) + BYPASS SPINE AT 37.5% */}
          <div className="relative w-full h-[212px] lg:h-[246px]">
            {/* Vertical connector continuing straight down at 37.5% between Sylvia & Henry, bypassing all office bearers */}
            <div
              aria-hidden="true"
              className="absolute left-[37.5%] -translate-x-1/2 top-0 bottom-0 w-[3px] bg-[#00B1F0] pointer-events-none z-0"
            />

            {/* 1. Sylvia Chiroma – Vice Chairperson (20%) */}
            <div className="absolute left-[20%] -translate-x-1/2 top-0">
              <DirectorProfileCard
                director={BOARD_OFFICE_BEARERS[0]}
                showTopDot
                className="w-[152px] h-[212px] lg:w-[192px] lg:h-[246px]"
              />
            </div>

            {/* 2. Henry Chitsulo – Treasurer (50% — straight vertical line directly from Chairperson) */}
            <div className="absolute left-1/2 -translate-x-1/2 top-0">
              <DirectorProfileCard
                director={BOARD_OFFICE_BEARERS[1]}
                showTopDot
                className="w-[152px] h-[212px] lg:w-[192px] lg:h-[246px]"
              />
            </div>

            {/* 3. Memory Banda – Secretary (80%) */}
            <div className="absolute left-[80%] -translate-x-1/2 top-0">
              <DirectorProfileCard
                director={BOARD_OFFICE_BEARERS[2]}
                showTopDot
                className="w-[152px] h-[212px] lg:w-[192px] lg:h-[246px]"
              />
            </div>
          </div>

          {/* CONNECTORS: BYPASS SPINE (375) -> GLORIA CHITSULO (375) & ALL FOUR BOARD MEMBERS */}
          <div className="relative w-full h-[46px] lg:h-[56px]">
            <svg
              viewBox="0 0 1000 50"
              preserveAspectRatio="none"
              className="w-full h-full block"
              fill="none"
              aria-hidden="true"
            >
              {/* Straight vertical continuation directly onto Gloria Chitsulo's card (375) */}
              <path
                d="M 375 0 L 375 50"
                stroke="#00B1F0"
                strokeWidth="3"
                shapeRendering="crispEdges"
                vectorEffect="non-scaling-stroke"
              />
              {/* Bottom horizontal distributor across all four Board Members (125 to 875) with clean 90-degree corners */}
              <path
                d="M 125 50 L 125 24 L 875 24 L 875 50"
                stroke="#00B1F0"
                strokeWidth="3"
                strokeLinejoin="miter"
                shapeRendering="crispEdges"
                vectorEffect="non-scaling-stroke"
              />
              {/* Drop into Henry Kamanga (625) */}
              <path
                d="M 625 24 L 625 50"
                stroke="#00B1F0"
                strokeWidth="3"
                shapeRendering="crispEdges"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>

          {/* BOTTOM ROW: FOUR BOARD MEMBERS (CENTRED & EVENLY SPACED) */}
          <div className="relative w-full h-[212px] lg:h-[246px]">
            {/* 1. Linduwe Tilika (12.5%) */}
            <div className="absolute left-[12.5%] -translate-x-1/2 top-0">
              <DirectorProfileCard
                director={BOARD_MEMBERS[0]}
                showTopDot
                className="w-[152px] h-[212px] lg:w-[192px] lg:h-[246px]"
              />
            </div>

            {/* 2. Gloria Chitsulo (37.5% — directly aligned with vertical bypass spine) */}
            <div className="absolute left-[37.5%] -translate-x-1/2 top-0">
              <DirectorProfileCard
                director={BOARD_MEMBERS[1]}
                showTopDot
                className="w-[152px] h-[212px] lg:w-[192px] lg:h-[246px]"
              />
            </div>

            {/* 3. Henry Kamanga (62.5%) */}
            <div className="absolute left-[62.5%] -translate-x-1/2 top-0">
              <DirectorProfileCard
                director={BOARD_MEMBERS[2]}
                showTopDot
                className="w-[152px] h-[212px] lg:w-[192px] lg:h-[246px]"
              />
            </div>

            {/* 4. Mercy Banda (87.5%) */}
            <div className="absolute left-[87.5%] -translate-x-1/2 top-0">
              <DirectorProfileCard
                director={BOARD_MEMBERS[3]}
                showTopDot
                className="w-[152px] h-[212px] lg:w-[192px] lg:h-[246px]"
              />
            </div>
          </div>
        </div>

        {/* MOBILE ORGANISATIONAL HIERARCHY (< 768px) */}
        <div className="md:hidden w-full flex flex-col items-center">
          {/* Chairperson */}
          <div className="flex justify-center">
            <DirectorProfileCard
              director={BOARD_CHAIRPERSON}
              className="w-[196px] h-[248px]"
            />
          </div>

          <div aria-hidden="true" className="w-[3px] h-7 bg-[#00B1F0]" />

          {/* Office Bearers */}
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

          <div aria-hidden="true" className="w-[3px] h-7 bg-[#00B1F0] mt-4" />

          {/* Board Members */}
          <div className="w-full max-w-md border-t-[3px] border-[#00B1F0] pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 justify-items-center">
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
