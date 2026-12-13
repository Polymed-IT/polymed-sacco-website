import React from 'react';
import { useReducedMotion } from 'framer-motion';

export const StepConnectorLine: React.FC = React.memo(() => {
  const shouldReduceMotion = Boolean(useReducedMotion());

  return (
    <svg
      aria-hidden="true"
      className="hidden lg:block absolute top-[58px] left-[12.5%] w-[75%] h-[4px] -translate-y-1/2 z-0 pointer-events-none"
      preserveAspectRatio="none"
      viewBox="0 0 900 4"
      fill="none"
    >
      <line
        x1="0"
        y1="2"
        x2="900"
        y2="2"
        stroke="#00B1F0"
        strokeWidth="2.5"
        strokeDasharray="7 7"
        strokeLinecap="round"
        className={shouldReduceMotion ? undefined : 'animate-step-connector'}
      />
    </svg>
  );
});

StepConnectorLine.displayName = 'StepConnectorLine';
