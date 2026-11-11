import React, { useState } from 'react';
import { LoansHeader } from './LoansHeader';
import { LoansHamburgerDrawer } from './LoansHamburgerDrawer';
import { LoansDashboardPage } from './LoansDashboardPage';
import { LoansNewApplicationsPage } from './LoansNewApplicationsPage';
import { LoansApplicationsPage } from './LoansApplicationsPage';
import { LoansActivePage } from './LoansActivePage';
import { LoansProductsPage } from './LoansProductsPage';
import { LoansReportsPage } from './LoansReportsPage';
import { LoansAccountSettingsPage } from './LoansAccountSettingsPage';
import {
  initialLoanApplications,
  initialLoanProducts,
  LoanApplicationRecord,
  LoanProductRecord,
  LoanStatus,
  CURRENT_REPORTING_MONTH,
} from '../../../data/mockLoansData';
import { AuditLogEntry } from '../../../data/mockSystemAdmin';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

interface LoansDepartmentAppProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onLogout: () => void;
  userName?: string;
  userRole?: string;
}

export const LoansDepartmentApp: React.FC<LoansDepartmentAppProps> = ({
  currentPath,
  onNavigate,
  onLogout,
  userName = 'Chikondi Banda',
  userRole = 'Loans Manager',
}) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Applications & Products State (session-backed or initial)
  const [applications, setApplications] = useState<LoanApplicationRecord[]>(() => {
    try {
      const saved = sessionStorage.getItem('polymed_mock_loan_applications_v2');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return initialLoanApplications;
  });

  const [products, setProducts] = useState<LoanProductRecord[]>(() => {
    try {
      const saved = sessionStorage.getItem('polymed_mock_loan_products');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return initialLoanProducts;
  });

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  const showToast = (type: 'success' | 'error' | 'info', message: string) => {
    setToastMessage({ type, message });
    setTimeout(() => {
      setToastMessage((prev) => (prev?.message === message ? null : prev));
    }, 4000);
  };

  // Helper to record action in mock audit logs
  const recordAuditAction = (actionText: string, refNumber: string) => {
    const todayFormatted = CURRENT_REPORTING_MONTH.currentDate;
    const timeFormatted = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    
    const newEntry: AuditLogEntry = {
      id: `AUD-LD-${Date.now()}`,
      date: todayFormatted,
      time: timeFormatted,
      timestamp: new Date().toISOString(),
      user: userName || 'Loans Officer',
      userEmail: 'loans@polymedsacco.mw',
      department: 'Loans',
      category: 'System Changes',
      action: actionText,
      affectedItem: refNumber,
      details: `${actionText} for reference ${refNumber}`,
      result: 'Applied',
    };

    try {
      const savedLogs = sessionStorage.getItem('polymed_audit_logs');
      const currentLogs: AuditLogEntry[] = savedLogs ? JSON.parse(savedLogs) : [];
      const updatedLogs = [newEntry, ...currentLogs];
      sessionStorage.setItem('polymed_audit_logs', JSON.stringify(updatedLogs));
    } catch (e) {
      console.error('Failed to write mock audit log:', e);
    }
  };

  // Immediate status change handler (Approve / Reject)
  const handleUpdateApplicationStatus = (id: string, newStatus: LoanStatus) => {
    const todayFormatted = CURRENT_REPORTING_MONTH.currentDate;

    const targetApp = applications.find((a) => a.id === id);
    const ref = targetApp?.referenceNumber || targetApp?.id || id;

    const updated = applications.map((app) => {
      if (app.id === id) {
        return {
          ...app,
          status: newStatus,
          dateApproved: newStatus === 'Approved' ? todayFormatted : app.dateApproved,
        };
      }
      return app;
    });

    setApplications(updated);
    try {
      sessionStorage.setItem('polymed_mock_loan_applications_v2', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }

    if (newStatus === 'Approved') {
      showToast('success', `Loan application ${ref} approved successfully.`);
      recordAuditAction('Approved Loan Application', ref);
    } else if (newStatus === 'Rejected') {
      showToast('success', `Loan application ${ref} rejected.`);
      recordAuditAction('Rejected Loan Application', ref);
    }
  };

  // Product management handlers
  const handleAddProduct = (prod: Omit<LoanProductRecord, 'id'>) => {
    const newProduct: LoanProductRecord = {
      ...prod,
      id: `LP-${Date.now().toString().slice(-4)}`,
    };
    const updated = [newProduct, ...products];
    setProducts(updated);
    try {
      sessionStorage.setItem('polymed_mock_loan_products', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    showToast('success', `Loan product "${prod.productName || prod.name}" added successfully.`);
  };

  const handleEditProduct = (id: string, prod: Partial<LoanProductRecord>) => {
    const updated = products.map((p) => (p.id === id ? { ...p, ...prod } : p));
    setProducts(updated);
    try {
      sessionStorage.setItem('polymed_mock_loan_products', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    showToast('success', 'Loan product parameters updated successfully.');
  };

  // Render subpage based on current path
  const renderContent = () => {
    if (currentPath === '/staff/loans/applications/new' || currentPath === '/staff/loans/new') {
      return (
        <LoansNewApplicationsPage
          applications={applications}
          onUpdateApplicationStatus={handleUpdateApplicationStatus}
          onNavigate={onNavigate}
        />
      );
    }
    if (currentPath === '/staff/loans/applications') {
      return (
        <LoansApplicationsPage
          applications={applications}
          onUpdateApplicationStatus={handleUpdateApplicationStatus}
          onNavigate={onNavigate}
        />
      );
    }
    if (currentPath === '/staff/loans/active') {
      return (
        <LoansActivePage
          applications={applications}
          onUpdateApplicationStatus={handleUpdateApplicationStatus}
          onNavigate={onNavigate}
        />
      );
    }
    if (currentPath === '/staff/loans/products') {
      return (
        <LoansProductsPage
          products={products}
          onAddProduct={handleAddProduct}
          onEditProduct={handleEditProduct}
          onNavigate={onNavigate}
        />
      );
    }
    if (currentPath === '/staff/loans/reports') {
      return (
        <LoansReportsPage
          applications={applications}
          onNavigate={onNavigate}
        />
      );
    }
    if (currentPath === '/staff/loans/account') {
      return (
        <LoansAccountSettingsPage
          userName={userName}
          userRole={userRole}
          onNavigate={onNavigate}
        />
      );
    }

    // Default / Dashboard: /staff/loans
    return (
      <LoansDashboardPage
        applications={applications}
        onUpdateApplicationStatus={handleUpdateApplicationStatus}
        onNavigate={onNavigate}
      />
    );
  };

  const newCount = applications.filter((a) => a.status === 'New').length;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col selection:bg-[#1a56db]/20 selection:text-[#1a56db]">
      
      {/* Top Header */}
      <LoansHeader
        onToggleMenu={() => setIsDrawerOpen(true)}
        onNavigate={onNavigate}
        onLogout={onLogout}
        userName={userName}
        userRole={userRole}
      />

      {/* Hamburger Drawer Navigation */}
      <LoansHamburgerDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        currentPath={currentPath}
        onNavigate={onNavigate}
        onLogout={onLogout}
        newCount={newCount}
      />

      {/* Small Success Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 max-w-sm w-full animate-slide-in-right">
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xl flex items-center gap-3">
            <div className="flex-shrink-0">
              {toastMessage.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              ) : toastMessage.type === 'error' ? (
                <AlertCircle className="w-5 h-5 text-rose-600" />
              ) : (
                <Info className="w-5 h-5 text-blue-600" />
              )}
            </div>
            <div className="flex-1 text-xs font-bold text-slate-800">
              {toastMessage.message}
            </div>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {renderContent()}
      </main>

      {/* Footer */}
      <footer className="py-4 border-t border-slate-200 bg-white text-center text-xs text-slate-500">
        Polymed SACCO Internal Staff System • Loans Department Console • Secured Internal Session
      </footer>

    </div>
  );
};
