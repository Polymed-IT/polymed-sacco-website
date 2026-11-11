import React, { useState, useEffect } from 'react';
import { X, Sparkles } from 'lucide-react';

interface FloatingButtonsProps {
  onOpenAIChat?: () => void;
  isChatOpen?: boolean;
  phoneNumber?: string;
  defaultMessage?: string;
}

export const FloatingButtons: React.FC<FloatingButtonsProps> = ({
  onOpenAIChat,
  isChatOpen = false,
  phoneNumber = '265883335340',
  defaultMessage = 'Hello Polymed SACCO, I would like to make an enquiry.',
}) => {
  const [showGreeting, setShowGreeting] = useState<boolean>(false);
  const encodedMessage = encodeURIComponent(defaultMessage);
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

  // Automatic greeting bubble logic:
  // - Appears ~3 seconds after page loads
  // - Stays visible for ~6 seconds, then automatically hides
  // - Shown only once per page visit (sessionStorage flag)
  useEffect(() => {
    // Check if greeting was already shown or dismissed this session
    try {
      const alreadyShown = sessionStorage.getItem('polymed_greeting_shown');
      if (alreadyShown) {
        return;
      }
    } catch {
      // Ignore storage access errors
    }

    // Appear after 3 seconds
    const appearTimer = setTimeout(() => {
      setShowGreeting(true);
      try {
        sessionStorage.setItem('polymed_greeting_shown', 'true');
      } catch {
        // Ignore storage access errors
      }
    }, 3000);

    // Automatically hide 6 seconds later (3s + 6s = 9s total)
    const hideTimer = setTimeout(() => {
      setShowGreeting(false);
    }, 9000);

    return () => {
      clearTimeout(appearTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  // When chatbot conversation is opened, dismiss greeting bubble immediately
  useEffect(() => {
    if (isChatOpen && showGreeting) {
      setShowGreeting(false);
    }
  }, [isChatOpen, showGreeting]);

  const handleOpenChat = () => {
    setShowGreeting(false);
    try {
      sessionStorage.setItem('polymed_greeting_shown', 'true');
    } catch {
      // Ignore
    }
    onOpenAIChat?.();
  };

  const handleDismissGreeting = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowGreeting(false);
    try {
      sessionStorage.setItem('polymed_greeting_shown', 'true');
    } catch {
      // Ignore
    }
  };

  const isAnimationActive = !isChatOpen;

  return (
    <>
      {/* Scoped CSS animations for the friendly robot character with reduced-motion compliance */}
      <style>{`
        @keyframes robotHeadSequence {
          0%, 14% {
            transform: translate(0, 0) rotate(0deg);
          }
          22% {
            transform: translate(-2.8px, 0.4px) rotate(-3.5deg);
          }
          34% {
            transform: translate(-2.8px, 0.4px) rotate(-3.5deg);
          }
          46% {
            transform: translate(2.8px, 0.4px) rotate(3.5deg);
          }
          56% {
            transform: translate(2.8px, 0.4px) rotate(3.5deg);
          }
          66%, 74% {
            transform: translate(0, 0) rotate(0deg);
          }
          82% {
            transform: translate(0, -0.6px) rotate(-6.5deg);
          }
          90% {
            transform: translate(0, 0) rotate(0deg);
          }
          100% {
            transform: translate(0, 0) rotate(0deg);
          }
        }

        @keyframes robotEyesBlinkSequence {
          0%, 67% {
            transform: scaleY(1);
          }
          70% {
            transform: scaleY(0.12);
          }
          73% {
            transform: scaleY(1);
          }
          76% {
            transform: scaleY(0.12);
          }
          79%, 100% {
            transform: scaleY(1);
          }
        }

        @keyframes robotAntennaPulseSequence {
          0%, 100% {
            opacity: 0.75;
            transform: scale(0.9);
          }
          50% {
            opacity: 1;
            transform: scale(1.2);
          }
        }

        .robot-head-motion {
          transform-origin: 22px 28px;
          animation: robotHeadSequence 6.5s ease-in-out infinite;
        }

        .robot-eyes-motion {
          transform-origin: 22px 19.5px;
          animation: robotEyesBlinkSequence 6.5s ease-in-out infinite;
        }

        .robot-antenna-motion {
          transform-origin: 22px 6.5px;
          animation: robotAntennaPulseSequence 2.5s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .robot-head-motion,
          .robot-eyes-motion,
          .robot-antenna-motion {
            animation: none !important;
            transform: none !important;
          }
        }
      `}</style>

      <aside
        aria-label="Contact options"
        className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 flex flex-col items-center gap-3 pointer-events-none select-none"
      >
        {/* 1. Chatbot Widget (Polymed AI Assistant) with Animated Robot Character */}
        {onOpenAIChat && (
          <div className="relative flex items-center justify-center pointer-events-auto group">
            {/* Automatic Greeting Speech Bubble */}
            {showGreeting && (
              <div
                role="alert"
                onClick={handleOpenChat}
                className="absolute right-[calc(100%+14px)] top-1/2 -translate-y-1/2 z-50 bg-white border border-[#00AEEF]/40 shadow-xl shadow-[#071B35]/15 rounded-2xl py-2.5 px-3.5 flex items-center gap-2.5 cursor-pointer transition-all duration-300 animate-in fade-in slide-in-from-right-3 max-w-[240px] sm:max-w-[280px]"
              >
                {/* Pointer Arrow pointing toward chatbot */}
                <div
                  aria-hidden="true"
                  className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-3 h-3 bg-white border-t border-r border-[#00AEEF]/40 rotate-45"
                />

                <div className="flex-1 min-w-0 pr-1">
                  <p className="text-[13px] font-semibold text-[#071B35] leading-snug">
                    Hello! Need help? Chat with us.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleDismissGreeting}
                  aria-label="Dismiss greeting"
                  title="Dismiss greeting"
                  className="text-slate-400 hover:text-[#071B35] p-1 rounded-full hover:bg-slate-100 transition-colors shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Hover Tooltip (shown on desktop hover when greeting is not active) */}
            {!showGreeting && (
              <div
                role="tooltip"
                className="absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 hidden sm:flex items-center pointer-events-none opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 ease-out z-50"
              >
                <div className="bg-[#071B35] text-white text-xs font-semibold px-3 py-1.5 rounded-xl whitespace-nowrap shadow-lg border border-slate-700/80 flex items-center gap-1.5">
                  <span>Polymed AI Assistant</span>
                  <Sparkles className="w-3.5 h-3.5 text-[#00AEEF]" />
                  <div className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-2 bg-[#071B35] rotate-45 border-t border-r border-slate-700/80" />
                </div>
              </div>
            )}

            {/* 52px Circular Chatbot Button - Polymed SACCO sky blue (#00AEEF) and white */}
            <button
              type="button"
              onClick={handleOpenChat}
              aria-label="Open Polymed AI Assistant"
              title="Open Polymed AI Assistant"
              className="w-[52px] h-[52px] rounded-full bg-[#00AEEF] hover:bg-[#009bda] text-white shadow-lg shadow-[#00AEEF]/25 hover:shadow-xl hover:shadow-[#00AEEF]/35 flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer relative overflow-hidden"
            >
              {/* Friendly Vector Robot Character (Head and facial features animated only) */}
              <svg
                viewBox="0 0 44 44"
                className="w-8 h-8 overflow-visible"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                {/* Robot Neck Collar */}
                <path
                  d="M19 35.5H25"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Animated Robot Head Group */}
                <g className={isAnimationActive ? 'robot-head-motion' : ''}>
                  {/* Antenna Stem */}
                  <path
                    d="M22 13V7.5"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  {/* Antenna Glowing Tip */}
                  <circle
                    cx="22"
                    cy="6.5"
                    r="2.5"
                    fill="#FFFFFF"
                  />
                  <circle
                    cx="22"
                    cy="6.5"
                    r="1.3"
                    fill="#00AEEF"
                    className={isAnimationActive ? 'robot-antenna-motion' : ''}
                  />

                  {/* Robot Side Ears */}
                  <rect x="7" y="19" width="3" height="8" rx="1.5" fill="#FFFFFF" />
                  <rect x="34" y="19" width="3" height="8" rx="1.5" fill="#FFFFFF" />

                  {/* Robot Head Body (White chassis) */}
                  <rect
                    x="9.5"
                    y="13"
                    width="25"
                    height="20"
                    rx="6"
                    fill="#FFFFFF"
                  />

                  {/* Robot Face Visor Screen (Navy background for high clarity and charm) */}
                  <rect
                    x="12"
                    y="15.5"
                    width="20"
                    height="15"
                    rx="4"
                    fill="#071B35"
                  />

                  {/* Animated Eyes Group (Blinking) */}
                  <g className={isAnimationActive ? 'robot-eyes-motion' : ''}>
                    {/* Left Eye */}
                    <rect
                      x="14.8"
                      y="18.5"
                      width="4.2"
                      height="4.5"
                      rx="2.1"
                      fill="#00AEEF"
                    />
                    <circle cx="16" cy="19.6" r="0.8" fill="#FFFFFF" />

                    {/* Right Eye */}
                    <rect
                      x="25"
                      y="18.5"
                      width="4.2"
                      height="4.5"
                      rx="2.1"
                      fill="#00AEEF"
                    />
                    <circle cx="26.2" cy="19.6" r="0.8" fill="#FFFFFF" />
                  </g>

                  {/* Friendly Robot Smile */}
                  <path
                    d="M18.5 25.5C19.8 27.2 24.2 27.2 25.5 25.5"
                    stroke="#00AEEF"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </g>
              </svg>
            </button>
          </div>
        )}

        {/* 2. WhatsApp Widget - Exactly 52px, perfectly circular, centered below Chatbot */}
        <div className="relative flex items-center justify-center pointer-events-auto group">
          {/* Tooltip on hover: "Chat with us on WhatsApp" */}
          <div
            role="tooltip"
            className="absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 hidden sm:flex items-center pointer-events-none opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 ease-out z-50"
          >
            <div className="bg-[#071B35] text-white text-xs font-bold px-3.5 py-2 rounded-xl whitespace-nowrap shadow-xl border border-slate-700/80 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse" />
              <span>Chat with us on WhatsApp</span>
              <div className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-2 bg-[#071B35] rotate-45 border-t border-r border-slate-700/80" />
            </div>
          </div>

          {/* 52px Circular WhatsApp Button - Official WhatsApp green with white logo */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with us on WhatsApp"
            title="Chat with us on WhatsApp"
            className="w-[52px] h-[52px] rounded-full bg-[#25D366] hover:bg-[#20BA5A] text-white shadow-lg shadow-emerald-950/25 hover:shadow-xl hover:shadow-emerald-900/35 flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
          >
            {/* Official WhatsApp Vector Logo */}
            <svg
              className="w-[26px] h-[26px] text-white fill-current translate-x-[0.5px]"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
            </svg>
          </a>
        </div>
      </aside>
    </>
  );
};
