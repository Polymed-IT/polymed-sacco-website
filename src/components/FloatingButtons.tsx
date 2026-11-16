import React, { useState, useEffect } from 'react';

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
  const [isWhatsAppActivated, setIsWhatsAppActivated] = useState(false);

  const encodedMessage = encodeURIComponent(defaultMessage);
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

  useEffect(() => {
    if (!isWhatsAppActivated) return;
    const timer = setTimeout(() => {
      setIsWhatsAppActivated(false);
    }, 6000);
    return () => clearTimeout(timer);
  }, [isWhatsAppActivated]);

  const handleOpenChat = () => {
    onOpenAIChat?.();
  };

  const handleActivateWhatsApp = () => {
    setIsWhatsAppActivated(true);
  };

  const isRobotAnimationActive = !isChatOpen;
  const isWhatsAppAnimationActive = !isWhatsAppActivated;

  return (
    <>
      {/* Scoped keyframes strictly targeting the inner characters/symbols only */}
      <style>{`
        /* 1. Chatbot Blue Robot Animations */
        @keyframes robotHeadMotion {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          16% {
            transform: translateY(-1.2px) rotate(-4.5deg);
          }
          34% {
            transform: translateY(-0.4px) rotate(-3deg);
          }
          50% {
            transform: translateY(-1.3px) rotate(4.5deg);
          }
          68% {
            transform: translateY(-0.4px) rotate(3deg);
          }
          84% {
            transform: translateY(-1px) rotate(-1.5deg);
          }
        }

        @keyframes robotEyesLook {
          0%, 10% {
            transform: translateX(0px);
          }
          20%, 34% {
            transform: translateX(-1.3px);
          }
          48%, 64% {
            transform: translateX(1.3px);
          }
          76%, 100% {
            transform: translateX(0px);
          }
        }

        @keyframes robotEyesBlink {
          0%, 40%, 46%, 82%, 88%, 100% {
            transform: scaleY(1);
          }
          43%, 85% {
            transform: scaleY(0.1);
          }
        }

        @keyframes robotAntennaSway {
          0%, 100% {
            transform: rotate(0deg);
          }
          20% {
            transform: rotate(-7deg);
          }
          52% {
            transform: rotate(7deg);
          }
          82% {
            transform: rotate(-3deg);
          }
        }

        @keyframes robotAntennaGlow {
          0%, 100% {
            opacity: 0.75;
            transform: scale(0.92);
          }
          50% {
            opacity: 1;
            transform: scale(1.15);
          }
        }

        @keyframes robotNeutralMouth {
          0%, 52%, 90%, 100% {
            opacity: 1;
          }
          58%, 84% {
            opacity: 0;
          }
        }

        @keyframes robotFriendlySmile {
          0%, 52%, 90%, 100% {
            opacity: 0;
            transform: scale(0.92);
          }
          58%, 84% {
            opacity: 1;
            transform: scale(1);
          }
        }

        .robot-head-motion {
          transform-origin: 22px 34px;
          animation: robotHeadMotion 5.75s ease-in-out infinite;
        }

        .robot-eyes-look {
          animation: robotEyesLook 5.75s ease-in-out infinite;
        }

        .robot-eyes-blink {
          transform-origin: 22px 21.2px;
          animation: robotEyesBlink 5.75s ease-in-out infinite;
        }

        .robot-antenna-sway {
          transform-origin: 22px 13.5px;
          animation: robotAntennaSway 5.75s ease-in-out infinite;
        }

        .robot-antenna-glow {
          transform-origin: 22px 7px;
          animation: robotAntennaGlow 2.8s ease-in-out infinite;
        }

        .robot-mouth-neutral {
          animation: robotNeutralMouth 5.75s ease-in-out infinite;
        }

        .robot-mouth-smile {
          transform-origin: 22px 26.8px;
          animation: robotFriendlySmile 5.75s ease-in-out infinite;
        }

        /* 2. WhatsApp Inner Symbol Two-State Transition Animations */
        @keyframes waLogoCycle {
          0%, 42%, 94%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50%, 86% {
            opacity: 0;
            transform: scale(0.78);
          }
        }

        @keyframes waBubbleCycle {
          0%, 42%, 94%, 100% {
            opacity: 0;
            transform: scale(0.78);
          }
          50%, 86% {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes waTypingDotBounce {
          0%, 45%, 85%, 100% {
            transform: translateY(0px);
            opacity: 0.75;
          }
          62% {
            transform: translateY(-1.8px);
            opacity: 1;
          }
        }

        .wa-logo-active {
          transform-origin: center;
          animation: waLogoCycle 7.2s ease-in-out infinite;
        }

        .wa-bubble-active {
          transform-origin: center;
          animation: waBubbleCycle 7.2s ease-in-out infinite;
        }

        .wa-dot-1 {
          animation: waTypingDotBounce 1.4s ease-in-out infinite;
        }

        .wa-dot-2 {
          animation: waTypingDotBounce 1.4s ease-in-out 0.2s infinite;
        }

        .wa-dot-3 {
          animation: waTypingDotBounce 1.4s ease-in-out 0.4s infinite;
        }

        /* Reduced-motion accessibility compliance */
        @media (prefers-reduced-motion: reduce) {
          .robot-head-motion,
          .robot-eyes-look,
          .robot-eyes-blink,
          .robot-antenna-sway,
          .robot-antenna-glow,
          .robot-mouth-neutral,
          .robot-mouth-smile,
          .wa-logo-active,
          .wa-bubble-active,
          .wa-dot-1,
          .wa-dot-2,
          .wa-dot-3 {
            animation: none !important;
            transform: none !important;
          }
          .robot-mouth-neutral,
          .wa-logo-active {
            opacity: 1 !important;
          }
          .robot-mouth-smile,
          .wa-bubble-active {
            opacity: 0 !important;
          }
        }
      `}</style>

      <aside
        aria-label="Contact options"
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-center gap-3 select-none"
      >
        {/* 1. Chatbot Widget – Stationary 52px Sky-Blue Circle (#00AEEF) with Animated White Robot Inside */}
        {onOpenAIChat && (
          <button
            type="button"
            onClick={handleOpenChat}
            aria-label="Open Polymed SACCO Chatbot"
            title="Chat with Polymed SACCO"
            className="w-[52px] h-[52px] rounded-full bg-[#00AEEF] hover:bg-[#009bda] text-white shadow-lg shadow-[#00AEEF]/25 hover:shadow-xl hover:shadow-[#00AEEF]/35 flex items-center justify-center transition-colors duration-200 cursor-pointer relative overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#071B35]"
          >
            <svg
              viewBox="0 0 44 44"
              className="w-9 h-9"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              {/* Stationary Robot Neck Base */}
              <path
                d="M18.5 36.5H25.5"
                stroke="#FFFFFF"
                strokeWidth="2.4"
                strokeLinecap="round"
              />

              {/* Animated Robot Head Group (Gentle Tilt + Bobbing) */}
              <g className={isRobotAnimationActive ? 'robot-head-motion' : ''}>
                {/* Subtle Swaying Antenna */}
                <g className={isRobotAnimationActive ? 'robot-antenna-sway' : ''}>
                  <path
                    d="M22 13.5V8"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle cx="22" cy="7" r="2.3" fill="#FFFFFF" />
                  <circle
                    cx="22"
                    cy="7"
                    r="1.1"
                    fill="#00AEEF"
                    className={isRobotAnimationActive ? 'robot-antenna-glow' : ''}
                  />
                </g>

                {/* Robot Ears */}
                <rect x="7" y="19" width="2.8" height="7.5" rx="1.4" fill="#FFFFFF" />
                <rect x="34.2" y="19" width="2.8" height="7.5" rx="1.4" fill="#FFFFFF" />

                {/* White Robot Head Chassis */}
                <rect x="9.5" y="13.5" width="25" height="20" rx="6" fill="#FFFFFF" />

                {/* Dark Visor Screen */}
                <rect x="12" y="16" width="20" height="15" rx="4" fill="#071B35" />

                {/* Animated Eyes: Side-to-Side Look + Occasional Blink */}
                <g className={isRobotAnimationActive ? 'robot-eyes-blink' : ''}>
                  <g className={isRobotAnimationActive ? 'robot-eyes-look' : ''}>
                    {/* Left Eye */}
                    <rect
                      x="15.3"
                      y="19"
                      width="3.8"
                      height="4.4"
                      rx="1.9"
                      fill="#00AEEF"
                    />
                    <circle cx="16.5" cy="20.1" r="0.7" fill="#FFFFFF" />

                    {/* Right Eye */}
                    <rect
                      x="24.9"
                      y="19"
                      width="3.8"
                      height="4.4"
                      rx="1.9"
                      fill="#00AEEF"
                    />
                    <circle cx="26.1" cy="20.1" r="0.7" fill="#FFFFFF" />
                  </g>
                </g>

                {/* Mouth: Calm Resting Expression -> Friendly Smile */}
                <path
                  d="M19.8 26.8H24.2"
                  stroke="#00AEEF"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  className={isRobotAnimationActive ? 'robot-mouth-neutral' : 'opacity-100'}
                />
                <path
                  d="M18.2 25.8C19.6 28.2 24.4 28.2 25.8 25.8"
                  stroke="#00AEEF"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  className={isRobotAnimationActive ? 'robot-mouth-smile' : 'opacity-0'}
                />
              </g>
            </svg>
          </button>
        )}

        {/* 2. WhatsApp Widget – Stationary 52px Green Circle (#25D366) with Smooth Inner Symbol Transition */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleActivateWhatsApp}
          aria-label="Chat with Polymed SACCO on WhatsApp"
          title="Chat with us on WhatsApp"
          className="w-[52px] h-[52px] rounded-full bg-[#25D366] hover:bg-[#20BA5A] text-white shadow-lg shadow-emerald-950/25 hover:shadow-xl hover:shadow-emerald-900/35 flex items-center justify-center transition-colors duration-200 cursor-pointer relative overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#071B35]"
        >
          <span className="relative w-[28px] h-[28px] flex items-center justify-center">
            {/* State 1: Standard White WhatsApp Symbol */}
            <svg
              className={`absolute inset-0 m-auto w-[25px] h-[25px] text-white fill-current ${
                isWhatsAppAnimationActive ? 'wa-logo-active' : 'opacity-100 scale-100'
              }`}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
            </svg>

            {/* State 2: White Message Bubble with Three Green Typing Dots */}
            <svg
              className={`absolute inset-0 m-auto w-[27px] h-[27px] ${
                isWhatsAppAnimationActive ? 'wa-bubble-active' : 'opacity-0 scale-75'
              }`}
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
            >
              {/* White Rounded Speech Bubble */}
              <path
                d="M9 5H19C21.7614 5 24 7.23858 24 10V15C24 17.7614 21.7614 20 19 20H10.4L6.2 23.15C5.65 23.56 4.9 23.12 5.0 22.45L5.4 19.2C4.52 18.28 4 16.96 4 15.5V10C4 7.23858 6.23858 5 9 5Z"
                fill="#FFFFFF"
              />

              {/* Three Small Green Typing Dots */}
              <circle
                cx="9.5"
                cy="12.5"
                r="1.65"
                fill="#25D366"
                className={isWhatsAppAnimationActive ? 'wa-dot-1' : ''}
              />
              <circle
                cx="14"
                cy="12.5"
                r="1.65"
                fill="#25D366"
                className={isWhatsAppAnimationActive ? 'wa-dot-2' : ''}
              />
              <circle
                cx="18.5"
                cy="12.5"
                r="1.65"
                fill="#25D366"
                className={isWhatsAppAnimationActive ? 'wa-dot-3' : ''}
              />
            </svg>
          </span>
        </a>
      </aside>
    </>
  );
};
