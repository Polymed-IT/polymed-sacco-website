import React from 'react';
import { MapPin, CornerUpRight } from 'lucide-react';

export interface BranchLocationConfig {
  id: 'blantyre' | 'lilongwe';
  city: string;
  cardTitle: string;
  officialAddress: string;
  embedUrl: string;
}

export const POLYMED_BRANCH_LOCATIONS: BranchLocationConfig[] = [
  {
    id: 'blantyre',
    city: 'Blantyre',
    cardTitle: 'Polymed SACCO – Blantyre',
    officialAddress: 'Polymed House, Chisitu Road, Blantyre, Malawi',
    embedUrl:
      'https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1sChipatala+Avenue,+Blantyre,+Malawi!6i15',
  },
  {
    id: 'lilongwe',
    city: 'Lilongwe',
    cardTitle: 'Polymed SACCO – Lilongwe',
    officialAddress: 'Mpikisano House, Room 7, Area 3, Lilongwe, Malawi',
    embedUrl:
      'https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1sMpikisano+House,+Area+3,+Lilongwe,+Malawi!6i15',
  },
];

export const FindUsSection: React.FC = () => {
  return (
    <section className="pb-12 sm:pb-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Heading & Subtitle */}
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-[#000000] font-heading tracking-tight">
            Find Us
          </h2>
          <div className="w-16 h-1 bg-[#00B1F0] mx-auto rounded-full mt-2.5" />
          <p className="mt-3.5 text-slate-700 text-sm sm:text-base font-medium">
            Visit Polymed SACCO at our branches in Blantyre and Lilongwe.
          </p>
        </div>

        {/* Two Equal-Sized Branch Location Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-7 items-stretch">
          {POLYMED_BRANCH_LOCATIONS.map((branch) => {
            const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
              branch.officialAddress
            )}`;

            return (
              <div
                key={branch.id}
                className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-md shadow-sky-950/10 flex flex-col"
              >
                {/* Sky-Blue Header Banner */}
                <div className="bg-[#00B1F0] px-5 sm:px-6 py-3.5 flex items-center gap-2.5">
                  <MapPin className="w-5 h-5 text-white shrink-0 stroke-[2.4]" />
                  <h3 className="text-lg sm:text-xl font-extrabold text-white font-heading tracking-tight">
                    {branch.city}
                  </h3>
                </div>

                {/* Interactive Google Map Embed Container */}
                <div className="relative w-full h-[310px] sm:h-[330px] overflow-hidden bg-[#EAF3FA]">
                  <iframe
                    title={`${branch.cardTitle} Interactive Map`}
                    src={branch.embedUrl}
                    className="w-full h-full border-0 block"
                    loading="eager"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>

                {/* Branch Address & Directions Action Row */}
                <div className="px-5 py-3.5 bg-white border-t border-slate-100 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0 text-left">
                    <MapPin className="w-4 h-4 text-[#00B1F0] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-[#071B35] leading-tight truncate">
                        {branch.cardTitle}
                      </p>
                      <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5 leading-snug">
                        {branch.officialAddress}
                      </p>
                    </div>
                  </div>
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Get directions to ${branch.cardTitle}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#00B1F0] hover:bg-[#009cd6] text-white text-xs font-bold transition-colors shrink-0"
                  >
                    <CornerUpRight className="w-3.5 h-3.5" />
                    <span>Directions</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
