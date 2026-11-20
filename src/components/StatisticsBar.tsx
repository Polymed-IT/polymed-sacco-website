import React, { useState, useEffect } from 'react';
import { Users, TrendingUp, Award } from 'lucide-react';
import { motion } from 'framer-motion';

// Professional white outline icon showing a rising bar chart with an upward arrow
const LoanApprovalRateIcon: React.FC<{ className?: string }> = ({ className = "w-7 h-7" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="white"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-label="Loan Approval Rate Rising Chart"
  >
    {/* 3 Rising bars */}
    <rect x="3" y="14" width="3.5" height="7" rx="1" />
    <rect x="9.5" y="10" width="3.5" height="11" rx="1" />
    <rect x="16" y="6" width="3.5" height="15" rx="1" />
    {/* Upward trending arrow across the chart */}
    <path d="M3 10l6-5 6 3 6-5" />
    <path d="M17 3h4v4" />
  </svg>
);

const statsData = [
  {
    id: 'members',
    icon: Users,
    targetNum: 9000,
    decimals: 0,
    prefix: '',
    suffix: '+',
    label: '9,000+',
    title: 'Members',
    sublabel: 'Growing Together',
  },
  {
    id: 'assets',
    icon: TrendingUp,
    targetNum: 3.5,
    decimals: 1,
    prefix: 'MWK ',
    suffix: ' Billion+',
    label: 'MWK 3.5 Billion+',
    title: 'Total Assets',
    sublabel: 'Strong & Growing',
  },
  {
    id: 'approval',
    icon: LoanApprovalRateIcon,
    targetNum: 95,
    decimals: 0,
    prefix: '',
    suffix: '%',
    label: '95%',
    title: 'Loan Approval Rate',
    sublabel: 'Fast & Reliable',
  },
  {
    id: 'experience',
    icon: Award,
    targetNum: 30,
    decimals: 0,
    prefix: '',
    suffix: '+ Years',
    label: '30+ Years',
    title: 'Years of Service',
    sublabel: 'Trusted Since 1996',
  },
];

interface AnimatedCounterProps {
  targetNum: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  fallbackLabel: string;
  cycle: number;
}

const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  targetNum,
  decimals = 0,
  prefix = '',
  suffix = '',
  fallbackLabel,
  cycle,
}) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let animationFrameId: number;
    let startTime: number | null = null;
    const duration = 2200; // 2.2 seconds: smooth and professional count-up

    // Smooth cubic ease-out
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const step = (timestamp: number) => {
      if (startTime === null) {
        startTime = timestamp;
      }
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutCubic(progress);

      const factor = Math.pow(10, decimals);
      setCount(Math.round(targetNum * easedProgress * factor) / factor);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      } else {
        setCount(targetNum);
      }
    };

    animationFrameId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [cycle, targetNum, decimals]);

  const formattedCount = count.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span className="font-extrabold text-[#00AEEF]">
      {prefix}
      {formattedCount}
      {suffix}
    </span>
  );
};

export const StatisticsBar: React.FC = () => {
  const [animationCycle, setAnimationCycle] = useState(0);

  // Replay counting animation smoothly every 20 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setAnimationCycle((prev) => prev + 1);
    }, 20000); // exactly 20 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-3 pb-10 sm:pb-14">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-2xl sm:rounded-3xl shadow-sm border border-slate-200/80 p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 divide-y sm:divide-y-0 sm:divide-x divide-slate-100"
      >
        {statsData.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.id}
              className="flex items-center gap-4 pt-4 sm:pt-0 first:pt-0 sm:first:pl-0 sm:pl-6"
            >
              {/* Blue Circle Icon Badge */}
              <div className="w-14 h-14 rounded-full bg-[#00AEEF] text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                <Icon className="w-7 h-7" />
              </div>

              {/* Stat Text */}
              <div className="flex flex-col">
                <span className="text-xl sm:text-2xl font-extrabold tracking-tight font-heading text-[#071B35]">
                  <AnimatedCounter
                    targetNum={stat.targetNum}
                    decimals={stat.decimals}
                    prefix={stat.prefix}
                    suffix={stat.suffix}
                    fallbackLabel={stat.label}
                    cycle={animationCycle}
                  />
                </span>
                <span className="text-sm font-bold text-[#071B35]">
                  {stat.title}
                </span>
                <span className="text-xs text-[#475569] font-medium">
                  {stat.sublabel}
                </span>
              </div>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
};
