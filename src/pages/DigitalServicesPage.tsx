import React, { useState } from 'react';
import { Globe, Hash, MessageCircle, Smartphone } from 'lucide-react';
import { StandardInnerPageHeader } from '../components/StandardInnerPageHeader';

export interface DigitalServicesPageProps {
  onNavigate?: (path: string) => void;
}

type DigitalTabId = 'mobile-app' | 'ussd-327' | 'whatsapp-banking' | 'website-banking';

interface DigitalServiceTab {
  id: DigitalTabId;
  label: string;
}

const DIGITAL_SERVICE_TABS: DigitalServiceTab[] = [
  { id: 'mobile-app', label: 'Mobile App' },
  { id: 'ussd-327', label: '*327# Banking' },
  { id: 'whatsapp-banking', label: 'WhatsApp Banking' },
  { id: 'website-banking', label: 'Website Banking' },
];

const TabNavIcon: React.FC<{ tabId: DigitalTabId }> = ({ tabId }) => {
  switch (tabId) {
    case 'mobile-app':
      return <Smartphone className="w-[18px] h-[18px] shrink-0 stroke-[2.1]" aria-hidden="true" />;
    case 'ussd-327':
      return (
        <svg
          viewBox="0 0 24 24"
          className="w-[18px] h-[18px] shrink-0"
          fill="currentColor"
          aria-hidden="true"
        >
          <circle cx="6" cy="5.5" r="2" />
          <circle cx="12" cy="5.5" r="2" />
          <circle cx="18" cy="5.5" r="2" />
          <circle cx="6" cy="11.5" r="2" />
          <circle cx="12" cy="11.5" r="2" />
          <circle cx="18" cy="11.5" r="2" />
          <circle cx="6" cy="17.5" r="2" />
          <circle cx="12" cy="17.5" r="2" />
          <circle cx="18" cy="17.5" r="2" />
        </svg>
      );
    case 'whatsapp-banking':
      return (
        <svg
          viewBox="0 0 24 24"
          className="w-[18px] h-[18px] shrink-0"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 3.25A8.75 8.75 0 0 0 4.54 16.56L3.5 20.5l4.06-1.02A8.75 8.75 0 1 0 12 3.25Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M9.4 8.85c-.22 0-.56.08-.85.4-.29.32-1.1 1.07-1.1 2.61 0 1.54 1.13 3.03 1.29 3.24.16.21 2.18 3.49 5.38 4.75 2.66 1.05 3.2.84 3.78.79.58-.05 1.86-.76 2.12-1.49.26-.73.26-1.36.18-1.49-.08-.13-.29-.21-.6-.37-.32-.16-1.86-.92-2.15-1.02-.29-.11-.5-.16-.71.16-.21.32-.81 1.02-.99 1.23-.18.21-.37.24-.68.08-.32-.16-1.33-.49-2.54-1.56-.94-.84-1.57-1.87-1.75-2.19-.18-.32-.02-.49.14-.65.14-.14.32-.37.47-.55.16-.18.21-.32.32-.53.1-.21.05-.4-.03-.55-.08-.16-.69-1.72-.97-2.34-.24-.55-.49-.49-.68-.5h-.43Z"
            fill="currentColor"
          />
        </svg>
      );
    case 'website-banking':
      return <Globe className="w-[18px] h-[18px] shrink-0 stroke-[2.1]" aria-hidden="true" />;
    default:
      return <Globe className="w-[18px] h-[18px] shrink-0 stroke-[2.1]" aria-hidden="true" />;
  }
};

const DigitalServiceIcon: React.FC<{ tabId: DigitalTabId }> = ({ tabId }) => {
  const iconClass = 'w-11 h-11 text-[#00B1F0] stroke-[2]';

  switch (tabId) {
    case 'mobile-app':
      return <Smartphone className={iconClass} aria-hidden="true" />;
    case 'ussd-327':
      return <Hash className={iconClass} aria-hidden="true" />;
    case 'whatsapp-banking':
      return <MessageCircle className={iconClass} aria-hidden="true" />;
    case 'website-banking':
      return <Globe className={iconClass} aria-hidden="true" />;
    default:
      return <Globe className={iconClass} aria-hidden="true" />;
  }
};

export const DigitalServicesPage: React.FC<DigitalServicesPageProps> = ({ onNavigate }) => {
  const [activeTabId, setActiveTabId] = useState<DigitalTabId>('mobile-app');
  const activeTab =
    DIGITAL_SERVICE_TABS.find((tab) => tab.id === activeTabId) ?? DIGITAL_SERVICE_TABS[0];

  return (
    <div className="w-full min-h-screen bg-[#F1F8FD] text-[#071B35] font-sans antialiased">
      {/* Standard Light-Blue Page Header */}
      <StandardInnerPageHeader
        breadcrumbLabel="Digital Services"
        titlePrefix="Explore Our"
        titleHighlight="Digital Services"
        description="Bank conveniently anytime and anywhere across Polymed SACCO digital channels."
        onNavigate={onNavigate}
      />

      {/* Digital Services Tabs Section */}
      <section className="py-12 sm:py-16 bg-[#F1F8FD]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Four Digital Channel Tabs with Icons & Thin Vertical Dividers */}
          <div
            role="tablist"
            aria-label="Digital Banking Channels"
            className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-200"
          >
            {DIGITAL_SERVICE_TABS.map((tab) => {
              const isSelected = tab.id === activeTabId;

              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTabId(tab.id)}
                  className={`w-full px-4 py-3.5 text-xs sm:text-sm font-bold transition-colors duration-200 cursor-pointer flex items-center justify-center gap-2.5 whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#00B1F0] text-white'
                      : 'bg-white text-[#071B35] hover:bg-[#F1F8FD]'
                  }`}
                >
                  <TabNavIcon tabId={tab.id} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Identical Spacious White Content Box Across All Four Tabs */}
          <div
            role="tabpanel"
            aria-label={activeTab.label}
            className="w-full min-h-[340px] sm:min-h-[360px] bg-white rounded-3xl border border-slate-200/80 shadow-sm px-6 sm:px-12 py-12 sm:py-16 flex flex-col items-center justify-center text-center"
          >
            {/* Relevant Sky-Blue Icon */}
            <div className="w-20 h-20 rounded-2xl bg-[#F1F8FD] border border-[#D4ECFC] flex items-center justify-center mb-6">
              <DigitalServiceIcon tabId={activeTab.id} />
            </div>

            {/* Service Name */}
            <h2 className="text-2xl sm:text-3xl font-black text-[#071B35] font-heading tracking-tight mb-5">
              {activeTab.label}
            </h2>

            {/* Prominent COMING SOON Message */}
            <div className="inline-flex items-center justify-center rounded-full bg-[#00B1F0] px-8 py-3 shadow-xs">
              <span className="text-sm sm:text-base font-black text-white tracking-[0.16em] uppercase">
                COMING SOON
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DigitalServicesPage;
