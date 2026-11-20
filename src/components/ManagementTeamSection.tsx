import React, { useState } from 'react';
import { User } from 'lucide-react';

export interface ManagementProfile {
  id: string;
  name: string;
  position: string;
  image?: string;
  fallbackImage?: string;
}

export const MANAGEMENT_CEO: ManagementProfile = {
  id: 'ceo-mary-musona',
  name: 'Mary Musona',
  position: 'Chief Executive Officer',
  image: undefined,
};

export const MANAGEMENT_DIRECT_REPORTS: ManagementProfile[] = [
  {
    id: 'mgr-kettie-manganya',
    name: 'Kettie Manganya',
    position: 'Finance Manager',
    image: undefined,
  },
  {
    id: 'mgr-bdm-name-1',
    name: 'NAME 1',
    position: 'Business Development Manager',
    image: undefined,
  },
];

export const MANAGEMENT_OPERATIONAL_TEAM: ManagementProfile[] = [
  {
    id: 'staff-mayamiko-dube',
    name: 'Mayamiko Dube',
    position: 'Credit Analyst',
    image: undefined,
  },
  {
    id: 'staff-thandie-kasambo',
    name: 'Thandie Kasambo',
    position: 'Member Relations Officer',
    image: undefined,
  },
  {
    id: 'staff-isaac-kaliati',
    name: 'Isaac Kaliati',
    position: 'Operations and Branch Networks Manager',
    image: undefined,
  },
  {
    id: 'staff-marketing-name-2',
    name: 'NAME 2',
    position: 'Marketing Officer',
    image: undefined,
  },
  {
    id: 'staff-faith-chiipathenga',
    name: 'Faith Chiipathenga',
    position: 'Risk & Compliance',
    image: undefined,
  },
];

interface ManagementProfileCardProps {
  member: ManagementProfile;
  showTopDot?: boolean;
  showBottomDot?: boolean;
  className?: string;
}

export const ManagementProfileCard: React.FC<ManagementProfileCardProps> = ({
  member,
  showTopDot = false,
  showBottomDot = false,
  className = '',
}) => {
  const [imgSrc, setImgSrc] = useState(member.image || '');
  const [imgFailed, setImgFailed] = useState(!member.image);

  const handleImageError = () => {
    if (member.fallbackImage && imgSrc !== member.fallbackImage) {
      setImgSrc(member.fallbackImage);
    } else {
      setImgFailed(true);
    }
  };

  return (
    <article
      className={`bg-white rounded-2xl p-2 xl:p-2.5 border-2 border-[#00B1F0] shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-between text-center relative z-10 shrink-0 select-none ${className}`}
    >
      {/* Top Circular Junction Dot (#00B1F0) */}
      {showTopDot && (
        <span
          aria-hidden="true"
          className="hidden lg:block absolute -top-[6px] left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#00B1F0] z-20 pointer-events-none"
        />
      )}

      {/* Bottom Circular Junction Dot (#00B1F0) */}
      {showBottomDot && (
        <span
          aria-hidden="true"
          className="hidden lg:block absolute -bottom-[6px] left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#00B1F0] z-20 pointer-events-none"
        />
      )}

      {/* Portrait Photograph at Top */}
      <div className="w-full flex-1 min-h-0 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/70 mb-2 flex items-center justify-center">
        {!imgFailed && imgSrc ? (
          <img
            src={imgSrc}
            alt={`${member.name} — ${member.position}`}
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

      {/* Sky-Blue Name Label (#00AEEF, White Text) */}
      <div
        title={member.name}
        className="w-full h-[30px] xl:h-[32px] rounded-lg px-2 bg-[#00AEEF] text-[#FFFFFF] font-bold text-[11.5px] xl:text-[12.5px] flex items-center justify-center text-center leading-tight shrink-0"
      >
        <span className="truncate">{member.name}</span>
      </div>

      {/* Pale Sky-Blue Job Title Label (#E8F7FD, Dark Navy Text) */}
      <div
        title={member.position}
        className="w-full min-h-[34px] xl:min-h-[38px] rounded-lg px-1.5 py-1 bg-[#E8F7FD] text-[#071B35] font-semibold text-[10px] xl:text-[10.5px] flex items-center justify-center text-center leading-[1.15] shrink-0 mt-1"
      >
        <span>{member.position}</span>
      </div>
    </article>
  );
};

export const ManagementTeamSection: React.FC = () => {
  return (
    <section
      id="management-team"
      aria-labelledby="management-team-heading"
      className="relative w-full overflow-hidden bg-[#E7F4FD] py-14 sm:py-16 lg:py-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <h2
            id="management-team-heading"
            className="text-2xl sm:text-3xl md:text-[36px] font-black text-[#000000] font-heading tracking-tight"
          >
            Meet Our Management Team
          </h2>
          <div className="w-16 h-1.5 bg-[#00B1F0] mx-auto rounded-full mt-2.5" />
        </div>

        {/* DESKTOP ORGANISATIONAL CHART (lg:block hidden) */}
        <div className="hidden lg:block w-full max-w-[1040px] mx-auto relative">
          {/* TOP LEVEL: CHIEF EXECUTIVE OFFICER CENTRED AT 50% */}
          <div className="relative w-full h-[230px] xl:h-[248px]">
            <div className="absolute left-1/2 -translate-x-1/2 top-0">
              <ManagementProfileCard
                member={MANAGEMENT_CEO}
                showBottomDot
                className="w-[168px] h-[230px] xl:w-[180px] xl:h-[248px]"
              />
            </div>
          </div>

          {/* CONNECTORS: CEO (500) -> KETTIE (100), NAME 1 (500), AND DIRECT BYPASS LINE TO FAITH (900) */}
          <div className="relative w-full h-[54px]">
            <svg
              viewBox="0 0 1000 50"
              preserveAspectRatio="none"
              className="w-full h-full block"
              fill="none"
              aria-hidden="true"
            >
              {/* Straight vertical line from CEO (500) directly to Business Development Manager (500) */}
              <path
                d="M 500 0 L 500 50"
                stroke="#00B1F0"
                strokeWidth="3"
                shapeRendering="crispEdges"
                vectorEffect="non-scaling-stroke"
              />
              {/* Horizontal distributor spanning Finance Manager (100) across to Faith Chiipathenga direct drop (900) */}
              <path
                d="M 100 50 L 100 24 L 900 24 L 900 50"
                stroke="#00B1F0"
                strokeWidth="3"
                strokeLinejoin="miter"
                shapeRendering="crispEdges"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {/* Circular Sky-Blue Junction Dot at Central Split */}
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#00B1F0] pointer-events-none z-10"
            />
          </div>

          {/* MANAGEMENT ROW: FINANCE MANAGER (10%, LEFT), BUSINESS DEVELOPMENT MANAGER (50%, CENTRE) + FAITH DIRECT BYPASS LINE (90%, RIGHT) */}
          <div className="relative w-full h-[230px] xl:h-[248px]">
            {/* Continuous 3px vertical sky-blue connector bypassing Row 2 on the far right (90%) down to Faith Chiipathenga */}
            <div
              aria-hidden="true"
              className="absolute left-[90%] -translate-x-1/2 top-0 bottom-0 w-[3px] bg-[#00B1F0] pointer-events-none z-0"
            />

            {/* Left: Kettie Manganya – Finance Manager (10%) */}
            <div className="absolute left-[10%] -translate-x-1/2 top-0">
              <ManagementProfileCard
                member={MANAGEMENT_DIRECT_REPORTS[0]}
                showTopDot
                showBottomDot
                className="w-[168px] h-[230px] xl:w-[180px] xl:h-[248px]"
              />
            </div>

            {/* Centre: NAME 1 – Business Development Manager (50% — directly below CEO) */}
            <div className="absolute left-1/2 -translate-x-1/2 top-0">
              <ManagementProfileCard
                member={MANAGEMENT_DIRECT_REPORTS[1]}
                showTopDot
                showBottomDot
                className="w-[168px] h-[230px] xl:w-[180px] xl:h-[248px]"
              />
            </div>
          </div>

          {/* CONNECTORS: KETTIE (100) -> MAYAMIKO (100), NAME 1 (500) -> THANDIE (300), ISAAC (500), NAME 2 (700), AND FAITH BYPASS (900) */}
          <div className="relative w-full h-[54px]">
            <svg
              viewBox="0 0 1000 50"
              preserveAspectRatio="none"
              className="w-full h-full block"
              fill="none"
              aria-hidden="true"
            >
              {/* Finance Manager (100) straight vertical down to Credit Analyst (100) */}
              <path
                d="M 100 0 L 100 50"
                stroke="#00B1F0"
                strokeWidth="3"
                shapeRendering="crispEdges"
                vectorEffect="non-scaling-stroke"
              />
              {/* Business Development Manager (500) straight vertical down to Operations & Branch Networks Manager (500) */}
              <path
                d="M 500 0 L 500 50"
                stroke="#00B1F0"
                strokeWidth="3"
                shapeRendering="crispEdges"
                vectorEffect="non-scaling-stroke"
              />
              {/* Horizontal branch connecting Member Relations Officer (300) through Marketing Officer (700) with 90-degree corners */}
              <path
                d="M 300 50 L 300 24 L 700 24 L 700 50"
                stroke="#00B1F0"
                strokeWidth="3"
                strokeLinejoin="miter"
                shapeRendering="crispEdges"
                vectorEffect="non-scaling-stroke"
              />
              {/* Faith Chiipathenga direct vertical connector continuing down to her card (900) */}
              <path
                d="M 900 0 L 900 50"
                stroke="#00B1F0"
                strokeWidth="3"
                shapeRendering="crispEdges"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {/* Circular Sky-Blue Junction Dot at Business Development Split */}
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#00B1F0] pointer-events-none z-10"
            />
          </div>

          {/* OPERATIONAL ROW: FIVE EQUALLY SPACED CARDS IN ONE HORIZONTAL ROW (10%, 30%, 50%, 70%, 90%) */}
          <div className="relative w-full h-[230px] xl:h-[248px]">
            {/* 1. Mayamiko Dube – Credit Analyst (10%) */}
            <div className="absolute left-[10%] -translate-x-1/2 top-0">
              <ManagementProfileCard
                member={MANAGEMENT_OPERATIONAL_TEAM[0]}
                showTopDot
                className="w-[168px] h-[230px] xl:w-[180px] xl:h-[248px]"
              />
            </div>

            {/* 2. Thandie Kasambo – Member Relations Officer (30%) */}
            <div className="absolute left-[30%] -translate-x-1/2 top-0">
              <ManagementProfileCard
                member={MANAGEMENT_OPERATIONAL_TEAM[1]}
                showTopDot
                className="w-[168px] h-[230px] xl:w-[180px] xl:h-[248px]"
              />
            </div>

            {/* 3. Isaac Kaliati – Operations and Branch Networks Manager (50%) */}
            <div className="absolute left-1/2 -translate-x-1/2 top-0">
              <ManagementProfileCard
                member={MANAGEMENT_OPERATIONAL_TEAM[2]}
                showTopDot
                className="w-[168px] h-[230px] xl:w-[180px] xl:h-[248px]"
              />
            </div>

            {/* 4. NAME 2 – Marketing Officer (70%) */}
            <div className="absolute left-[70%] -translate-x-1/2 top-0">
              <ManagementProfileCard
                member={MANAGEMENT_OPERATIONAL_TEAM[3]}
                showTopDot
                className="w-[168px] h-[230px] xl:w-[180px] xl:h-[248px]"
              />
            </div>

            {/* 5. Faith Chiipathenga – Risk & Compliance (90% — far right with direct CEO bypass line) */}
            <div className="absolute left-[90%] -translate-x-1/2 top-0">
              <ManagementProfileCard
                member={MANAGEMENT_OPERATIONAL_TEAM[4]}
                showTopDot
                className="w-[168px] h-[230px] xl:w-[180px] xl:h-[248px]"
              />
            </div>
          </div>
        </div>

        {/* MOBILE & TABLET ORGANISATIONAL HIERARCHY (< 1024px) */}
        <div className="lg:hidden w-full flex flex-col items-center">
          {/* CEO */}
          <div className="flex flex-col items-center">
            <ManagementProfileCard
              member={MANAGEMENT_CEO}
              className="w-[186px] h-[248px]"
            />
            <div aria-hidden="true" className="w-[3px] h-7 bg-[#00B1F0]" />
            <div
              aria-hidden="true"
              className="w-3.5 h-3.5 rounded-full bg-[#00B1F0] -my-1.5 z-20"
            />
          </div>

          {/* 3 Direct Branches: Finance (left), Business Development (centre), Risk & Compliance (right) */}
          <div className="w-full max-w-4xl border-t-[3px] border-[#00B1F0] pt-6 grid grid-cols-1 md:grid-cols-3 gap-8 items-start justify-items-center">
            {/* Branch 1: Finance (Kettie Manganya -> Mayamiko Dube) */}
            <div className="flex flex-col items-center">
              <div
                aria-hidden="true"
                className="w-3.5 h-3.5 rounded-full bg-[#00B1F0] -mb-1.5 z-20"
              />
              <ManagementProfileCard
                member={MANAGEMENT_DIRECT_REPORTS[0]}
                className="w-[186px] h-[248px]"
              />
              <div aria-hidden="true" className="w-[3px] h-6 bg-[#00B1F0]" />
              <div
                aria-hidden="true"
                className="w-3.5 h-3.5 rounded-full bg-[#00B1F0] -my-1.5 z-20"
              />
              <ManagementProfileCard
                member={MANAGEMENT_OPERATIONAL_TEAM[0]}
                className="w-[186px] h-[248px]"
              />
            </div>

            {/* Branch 2: Business Development (NAME 1 -> Thandie, Isaac, NAME 2) */}
            <div className="flex flex-col items-center w-full">
              <div
                aria-hidden="true"
                className="w-3.5 h-3.5 rounded-full bg-[#00B1F0] -mb-1.5 z-20"
              />
              <ManagementProfileCard
                member={MANAGEMENT_DIRECT_REPORTS[1]}
                className="w-[186px] h-[248px]"
              />
              <div aria-hidden="true" className="w-[3px] h-6 bg-[#00B1F0]" />
              <div
                aria-hidden="true"
                className="w-3.5 h-3.5 rounded-full bg-[#00B1F0] -my-1.5 z-20"
              />
              <div className="w-full max-w-xs border-t-[3px] border-[#00B1F0] pt-5 flex flex-col gap-4 items-center">
                {MANAGEMENT_OPERATIONAL_TEAM.slice(1, 4).map((staff) => (
                  <ManagementProfileCard
                    key={staff.id}
                    member={staff}
                    className="w-[186px] h-[248px]"
                  />
                ))}
              </div>
            </div>

            {/* Branch 3: Direct Risk & Compliance (Faith Chiipathenga) */}
            <div className="flex flex-col items-center">
              <div
                aria-hidden="true"
                className="hidden md:block w-[3px] h-8 bg-[#00B1F0] -mt-6"
              />
              <div
                aria-hidden="true"
                className="w-3.5 h-3.5 rounded-full bg-[#00B1F0] -mb-1.5 z-20"
              />
              <ManagementProfileCard
                member={MANAGEMENT_OPERATIONAL_TEAM[4]}
                className="w-[186px] h-[248px]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ManagementTeamSection;
