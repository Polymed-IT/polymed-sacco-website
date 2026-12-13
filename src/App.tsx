import React, { useState, useEffect, useRef } from 'react';
import { LoadingSplashScreen } from './components/LoadingSplashScreen';
import { Header } from './components/Header';
import { Footer } from './components/Footer';

import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ApplicationsPage } from './pages/ApplicationsPage';
import { CareersPage } from './pages/CareersPage';
import { NewsPage } from './pages/NewsPage';
import { ContactPage } from './pages/ContactPage';
import { SavingsPage } from './pages/SavingsPage';
import { LoanProductsPage } from './pages/LoanProductsPage';
import { WelfareFundPage } from './pages/WelfareFundPage';
import { DigitalServicesPage } from './pages/DigitalServicesPage';
import { SharesInvestmentsPage } from './pages/SharesInvestmentsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { MemberPortalPage } from './pages/MemberPortalPage';
import { BecomeAMemberPage } from './pages/BecomeAMemberPage';
import { MembershipApplicationPage } from './pages/MembershipApplicationPage';
import { KycUpdatePage } from './pages/KycUpdatePage';
import { LoanApplicationPage } from './pages/LoanApplicationPage';
import { MobileBankingRegistrationPage } from './pages/MobileBankingRegistrationPage';
import { SavingsWithdrawalPage } from './pages/SavingsWithdrawalPage';
import { LoanCalculatorPage } from './pages/LoanCalculatorPage';
import { SupportEnquiriesPage } from './pages/SupportEnquiriesPage';
import { LoanApplicationModal } from './components/LoanApplicationModal';
import { MemberApplicationModal } from './components/MemberApplicationModal';
import { FloatingButtons } from './components/FloatingButtons';
import { AIChatDrawer } from './components/AIChatDrawer';
import { StaffAdminPortalPage } from './pages/StaffAdminPortalPage';

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window !== 'undefined' && window.location.pathname) {
      return window.location.pathname;
    }
    return '/';
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState<boolean>(false);
  const [isLoanModalOpen, setIsLoanModalOpen] = useState<boolean>(false);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState<boolean>(false);

  const isStaffPortal = /^\/(staff|admin)/i.test(currentPath || '/');

  const transitionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initial load splash screen
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  // Listen for browser back / forward button changes
  useEffect(() => {
    const handlePopState = () => {
      const targetPath = (typeof window !== 'undefined' && window.location.pathname) || '/';
      setCurrentPath(targetPath);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Listen for Google Maps Platform quota exhaustion events
  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  // Cleanup active transition timer on unmount
  useEffect(() => {
    return () => {
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
      }
    };
  }, []);

  const handleNavigate = (path: string) => {
    if (path === currentPath) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setCurrentPath(path);
    if (typeof window !== 'undefined' && window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const renderPageContent = () => {
    const cleanPath = (currentPath || '/').toLowerCase().replace(/\/$/, '') || '/';

    switch (cleanPath) {
      case '/':
        return (
          <HomePage
            onNavigate={handleNavigate}
            onOpenApplyLoan={() => setIsLoanModalOpen(true)}
            onOpenBecomeMember={() => setIsMemberModalOpen(true)}
          />
        );
      case '/about':
        return (
          <AboutPage
            onNavigate={handleNavigate}
            onOpenBecomeMember={() => setIsMemberModalOpen(true)}
          />
        );
      case '/applications':
      case '/downloads':
        return (
          <ApplicationsPage
            onNavigate={handleNavigate}
            onOpenBecomeMember={() => setIsMemberModalOpen(true)}
            onOpenApplyLoan={() => setIsLoanModalOpen(true)}
          />
        );
      case '/loan-calculator':
      case '/calculator':
        return <LoanCalculatorPage onNavigate={handleNavigate} />;
      case '/careers':
        return <CareersPage onNavigate={handleNavigate} />;
      case '/news':
        return <NewsPage onNavigate={handleNavigate} />;
      case '/contact':
        return <ContactPage onNavigate={handleNavigate} />;
      case '/savings':
      case '/account-types':
        return <SavingsPage onNavigate={handleNavigate} />;
      case '/loan-products':
      case '/loans':
        return <LoanProductsPage onNavigate={handleNavigate} />;
      case '/welfare':
      case '/welfare-fund':
      case '/funeral-cover':
        return <WelfareFundPage onNavigate={handleNavigate} />;
      case '/digital-services':
        return <DigitalServicesPage onNavigate={handleNavigate} />;
      case '/shares':
      case '/shares-investments':
      case '/shares-and-investments':
      case '/investments':
      case '/membership':
        return <SharesInvestmentsPage onNavigate={handleNavigate} />;
      case '/product':
      case '/product-detail':
      case '/education-savings':
      case '/financial-coaching':
        return <ProductDetailPage onNavigate={handleNavigate} />;
      case '/portal':
      case '/member-portal':
      case '/login':
        return <MemberPortalPage />;
      case '/become-a-member':
        return (
          <BecomeAMemberPage
            onNavigate={handleNavigate}
            onOpenBecomeMember={() => setIsMemberModalOpen(true)}
          />
        );
      case '/applications/membership':
      case '/become-a-member/ordinary':
      case '/become-a-member/youth':
      case '/membership-application':
        return <MembershipApplicationPage onNavigate={handleNavigate} />;
      case '/applications/kyc':
      case '/kyc':
      case '/kyc-update':
        return <KycUpdatePage onNavigate={handleNavigate} />;
      case '/applications/loan':
      case '/loan':
      case '/loan-application':
      case '/apply-loan':
      case '/apply-for-a-loan':
        return <LoanApplicationPage onNavigate={handleNavigate} />;
      case '/applications/mobile-banking':
      case '/mobile-banking':
      case '/mobile-banking-registration':
        return <MobileBankingRegistrationPage onNavigate={handleNavigate} />;
      case '/applications/savings-withdrawal':
      case '/savings-withdrawal':
      case '/member-savings-withdrawal':
        return <SavingsWithdrawalPage onNavigate={handleNavigate} />;
      case '/support':
      case '/support-enquiries':
      case '/support-and-enquiries':
        return <SupportEnquiriesPage />;
      case '/staff':
      case '/staff-admin':
      case '/admin':
        return <StaffAdminPortalPage />;
      default:
        // Gracefully fallback to HomePage for any unspecified or root path
        return (
          <HomePage
            onNavigate={handleNavigate}
            onOpenApplyLoan={() => setIsLoanModalOpen(true)}
            onOpenBecomeMember={() => setIsMemberModalOpen(true)}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 antialiased relative">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Loading Splash Screen */}
      <LoadingSplashScreen isVisible={isLoading} />

      {/* Header with Navigation Callbacks */}
      <Header currentPath={currentPath} onNavigate={handleNavigate} />

      {/* Main Content Router */}
      <main className="flex-1 w-full">
        {renderPageContent()}
      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* Interactive Application Modals */}
      <MemberApplicationModal
        isOpen={isMemberModalOpen}
        onClose={() => setIsMemberModalOpen(false)}
      />

      <LoanApplicationModal
        isOpen={isLoanModalOpen}
        onClose={() => setIsLoanModalOpen(false)}
      />

      {!isStaffPortal && (
        <>
          <FloatingButtons
            onOpenAIChat={() => setIsChatOpen(true)}
            isChatOpen={isChatOpen}
          />
          <AIChatDrawer
            isOpen={isChatOpen}
            onClose={() => setIsChatOpen(false)}
            onOpenApplyLoan={() => setIsLoanModalOpen(true)}
            onOpenBecomeMember={() => setIsMemberModalOpen(true)}
          />
        </>
      )}
    </div>
  );
}
