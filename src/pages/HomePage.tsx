import React from 'react';
import { HeroSlider } from '../components/HeroSlider';
import { StatisticsBar } from '../components/StatisticsBar';
import { ProductsSection } from '../components/ProductsSection';
import { WhyChooseUs } from '../components/WhyChooseUs';
import { JoinBanner } from '../components/JoinBanner';

interface HomePageProps {
  onNavigate?: (path: string) => void;
  onOpenApplyLoan?: () => void;
  onOpenBecomeMember?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate = () => {},
  onOpenApplyLoan = () => {},
  onOpenBecomeMember = () => {},
}) => {
  return (
    <div className="w-full">
      <HeroSlider
        onNavigate={onNavigate}
        onOpenApplyLoan={onOpenApplyLoan}
        onOpenBecomeMember={onOpenBecomeMember}
      />
      <StatisticsBar />
      <ProductsSection onNavigate={onNavigate} />
      <WhyChooseUs />
      <JoinBanner onOpenBecomeMember={onOpenBecomeMember} />
    </div>
  );
};
