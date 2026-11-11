import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Check,
  Ban,
  ExternalLink,
  Plus,
  SlidersHorizontal,
  X,
  Calendar,
  Building2,
  MapPin,
  Clock,
  Users,
  Eye,
  Info,
  Send,
  FileText,
  AlertCircle,
} from 'lucide-react';
import {
  VacancyItem,
  PublicCareersDisplayMode,
  VacancySettings,
  loadVacancySettingsFromStorage,
  saveVacancySettingsToStorage,
  loadVacanciesFromStorage,
  saveVacanciesToStorage,
  formatClosingDateDisplay,
  VACANCIES_UPDATE_EVENT,
} from '../../data/mockVacancies';

interface ITVacanciesPageProps {
  onNavigate: (path: string) => void;
}

const DEPARTMENTS = [
  'Credit & Risk',
  'Information Technology',
  'Finance & Accounting',
  'Customer Care & Operations',
  'Internal Audit & Compliance',
  'Administration & HR',
  'Operations',
  'Executive / CEO',
];

const LOCATIONS = [
  'Blantyre, Head Office',
  'Lilongwe Branch',
  'Mzuzu Branch',
  'Zomba Agency',
  'Flexible / Hybrid',
];

const EMPLOYMENT_TYPES = ['Full-Time', 'Part-Time', 'Contract', 'Internship'];

export const ITVacanciesPage: React.FC<ITVacanciesPageProps> = ({ onNavigate }) => {
  // Load current saved display settings & vacancy records
  const [settings, setSettings] = useState<VacancySettings>(() => loadVacancySettingsFromStorage());
  const [vacancies, setVacancies] = useState<VacancyItem[]>(() => loadVacanciesFromStorage());
  
  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals for managing & adding vacancies
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New vacancy form state
  const [newTitle, setNewTitle] = useState('');
  const [newDepartment, setNewDepartment] = useState(DEPARTMENTS[1]); // Information Technology
  const [newLocation, setNewLocation] = useState(LOCATIONS[0]);
  const [newEmploymentType, setNewEmploymentType] = useState('Full-Time');
  const [newPositions, setNewPositions] = useState(1);
  const [newClosingDate, setNewClosingDate] = useState('2026-11-30');
  const [newDescription, setNewDescription] = useState('');
  const [newResponsibilities, setNewResponsibilities] = useState('');
  const [newQualifications, setNewQualifications] = useState('');
  const [newExperience, setNewExperience] = useState('');
  const [newSkills, setNewSkills] = useState('');
  const [newHowToApply, setNewHowToApply] = useState(
    'Submit your detailed curriculum vitae, cover letter, and copies of academic certificates to recruitment@polymedsacco.mw.'
  );

  // Normalize current selection to either 'Active Opening' or 'No Vacancies'
  const currentMode: 'Active Opening' | 'No Vacancies' =
    settings.displayMode === 'No Vacancies' ? 'No Vacancies' : 'Active Opening';

  // Listen for changes from other tabs or components
  useEffect(() => {
    const handleUpdate = () => {
      setSettings(loadVacancySettingsFromStorage());
      setVacancies(loadVacanciesFromStorage());
    };

    window.addEventListener(VACANCIES_UPDATE_EVENT, handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener(VACANCIES_UPDATE_EVENT, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Handle selecting the global Public Careers Display switch
  const handleSelectOption = (mode: 'Active Opening' | 'No Vacancies') => {
    if (mode === currentMode) return;

    // Switching between options does NOT publish, unpublish, delete, or modify individual vacancy records
    const newSettings: VacancySettings = {
      ...settings,
      displayMode: mode,
      lastUpdated: new Date().toISOString(),
    };

    setSettings(newSettings);
    saveVacancySettingsToStorage(newSettings);

    showToast('Careers display updated successfully.');
  };

  // Toggle individual vacancy publication (Publish or Unpublish)
  const handleTogglePublication = (vacancyId: string) => {
    const target = vacancies.find((v) => v.id === vacancyId);
    if (!target) return;

    const willPublish = target.status !== 'Published';
    const nowStr = new Date().toISOString().split('T')[0];

    const updated = vacancies.map((v) => {
      if (v.id === vacancyId) {
        return {
          ...v,
          status: willPublish ? ('Published' as const) : ('Draft' as const),
          publishedAt: willPublish ? nowStr : v.publishedAt,
          lastUpdated: nowStr,
        };
      }
      return v;
    });

    setVacancies(updated);
    saveVacanciesToStorage(updated);

    if (willPublish) {
      if (currentMode === 'Active Opening') {
        showToast(
          `"${target.title}" published successfully! It is automatically live on the public Careers page.`
        );
      } else {
        showToast(
          `"${target.title}" published! (Note: Public Display is currently set to "No Vacancies").`
        );
      }
    } else {
      showToast(`"${target.title}" unpublished and moved to Draft.`);
    }
  };

  // Handle adding and optionally publishing a vacancy directly
  const handleCreateVacancy = (shouldPublishImmediately: boolean) => {
    if (!newTitle.trim()) {
      showToast('Please enter a job title.');
      return;
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const newId = `vac-${Date.now().toString().slice(-4)}`;

    const respArray = newResponsibilities
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const reqArray = newQualifications
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const skillsArray = newSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const createdItem: VacancyItem = {
      id: newId,
      title: newTitle.trim(),
      department: newDepartment,
      location: newLocation,
      employmentType: newEmploymentType,
      positions: Number(newPositions) || 1,
      closingDate: newClosingDate || '2026-11-30',
      status: shouldPublishImmediately ? 'Published' : 'Draft',
      publishedAt: shouldPublishImmediately ? todayStr : undefined,
      createdAt: todayStr,
      lastUpdated: todayStr,
      orderIndex: 0, // place at top
      description:
        newDescription.trim() ||
        `Exciting career opportunity for a ${newTitle.trim()} to join Polymed SACCO's ${newDepartment} team.`,
      responsibilities:
        respArray.length > 0
          ? respArray
          : [
              'Execute daily core duties aligned with department goals and SACCO policies.',
              'Maintain excellent service delivery standards for Polymed SACCO members.',
            ],
      requirements:
        reqArray.length > 0
          ? reqArray
          : [
              'Relevant academic qualification or professional certifications.',
              'Strong ethical grounding and demonstrated commitment to SACCO principles.',
            ],
      experience: newExperience.trim() || '2+ years relevant professional experience',
      skills: skillsArray.length > 0 ? skillsArray : ['Communication', 'Teamwork', 'Attention to Detail'],
      howToApply: newHowToApply.trim(),
    };

    // Prepend new vacancy so it's newest
    const updated = [createdItem, ...vacancies];
    setVacancies(updated);
    saveVacanciesToStorage(updated);

    // Reset form
    setNewTitle('');
    setNewDescription('');
    setNewResponsibilities('');
    setNewQualifications('');
    setNewExperience('');
    setNewSkills('');
    setIsAddModalOpen(false);

    if (shouldPublishImmediately) {
      if (currentMode === 'Active Opening') {
        showToast(
          `"${createdItem.title}" published successfully! It is automatically live on the public Careers page.`
        );
      } else {
        showToast(
          `"${createdItem.title}" published! (Note: Public Display is currently set to "No Vacancies").`
        );
      }
    } else {
      showToast(`"${createdItem.title}" saved as Draft.`);
    }
  };

  const publishedCount = vacancies.filter((v) => v.status === 'Published').length;
  const draftCount = vacancies.filter((v) => v.status === 'Draft').length;

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto pb-16">
      
      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-slate-700 animate-slideUp max-w-md">
          <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <Check className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs sm:text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* TOP NAVIGATION & HEADER */}
      <div className="border-b border-slate-200/80 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => onNavigate('/staff/it')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#1a56db] hover:text-[#1545b5] bg-blue-50 hover:bg-blue-100/80 px-3.5 py-2 rounded-xl border border-blue-200/80 transition-colors cursor-pointer mb-3"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to IT Dashboard</span>
          </button>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
              Vacancies & Careers
            </h1>
            <p className="text-sm text-slate-600 font-medium pt-1">
              Choose what visitors see on the public Careers page.
            </p>
          </div>
        </div>

        {/* TOP ACTIONS */}
        <div className="flex items-center gap-2.5 flex-wrap self-start md:self-center">
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1a56db] hover:bg-[#1242b3] text-white text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Vacancy</span>
          </button>

          <button
            type="button"
            onClick={() => setIsManageModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-bold shadow-2xs hover:border-slate-300 transition-all cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
            <span>Manage Vacancies ({publishedCount} Published)</span>
          </button>

          <button
            onClick={() => onNavigate('/careers')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-bold shadow-2xs hover:border-slate-300 transition-all cursor-pointer"
            title="Preview Public Website Careers Page"
          >
            <span>Preview Careers</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
          </button>
        </div>
      </div>

      {/* PUBLIC CAREERS DISPLAY SECTION */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 sm:p-8 space-y-6">
        
        {/* Section Title */}
        <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
              CONTROL PANEL
            </span>
            <h2 className="text-lg font-bold text-slate-900 font-heading">
              PUBLIC CAREERS DISPLAY
            </h2>
          </div>

          <span className="text-xs text-slate-500 font-medium bg-slate-50 border border-slate-200/80 px-3 py-1 rounded-lg self-start sm:self-auto">
            {publishedCount} published vacancies in system
          </span>
        </div>

        {/* Two Large Clean Selectable Cards / Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          
          {/* Option 1: Active Opening */}
          <button
            type="button"
            onClick={() => handleSelectOption('Active Opening')}
            className={`text-left p-6 sm:p-7 rounded-2xl border-2 transition-all cursor-pointer relative flex flex-col justify-between min-h-[170px] ${
              currentMode === 'Active Opening'
                ? 'border-[#1a56db] bg-blue-50/50 shadow-md ring-2 ring-blue-500/20'
                : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60 shadow-xs'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      currentMode === 'Active Opening'
                        ? 'bg-[#1a56db] text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 font-heading">
                    Active Opening
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 pt-2 leading-relaxed">
                  Display all published vacancies to visitors on the public Careers page.
                </p>
              </div>

              {/* Selection Checkmark */}
              <div className="shrink-0 mt-1">
                {currentMode === 'Active Opening' ? (
                  <div className="w-6 h-6 rounded-full bg-[#1a56db] text-white flex items-center justify-center shadow-xs">
                    <CheckCircle2 className="w-4 h-4 fill-white text-[#1a56db]" />
                  </div>
                ) : (
                  <div className="w-6 h-6 rounded-full border-2 border-slate-300 bg-white" />
                )}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
              <span
                className={`font-semibold ${
                  currentMode === 'Active Opening' ? 'text-[#1a56db]' : 'text-slate-500'
                }`}
              >
                {currentMode === 'Active Opening' ? 'Currently Selected' : 'Click to select'}
              </span>
              {currentMode === 'Active Opening' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-[#1a56db]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1a56db]" />
                  Active
                </span>
              )}
            </div>
          </button>

          {/* Option 2: No Vacancies */}
          <button
            type="button"
            onClick={() => handleSelectOption('No Vacancies')}
            className={`text-left p-6 sm:p-7 rounded-2xl border-2 transition-all cursor-pointer relative flex flex-col justify-between min-h-[170px] ${
              currentMode === 'No Vacancies'
                ? 'border-[#1a56db] bg-blue-50/50 shadow-md ring-2 ring-blue-500/20'
                : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60 shadow-xs'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      currentMode === 'No Vacancies'
                        ? 'bg-[#1a56db] text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <Ban className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 font-heading">
                    No Vacancies
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 pt-2 leading-relaxed">
                  Hide all published vacancies and display the clean "No Current Vacancies" message.
                </p>
              </div>

              {/* Selection Checkmark */}
              <div className="shrink-0 mt-1">
                {currentMode === 'No Vacancies' ? (
                  <div className="w-6 h-6 rounded-full bg-[#1a56db] text-white flex items-center justify-center shadow-xs">
                    <CheckCircle2 className="w-4 h-4 fill-white text-[#1a56db]" />
                  </div>
                ) : (
                  <div className="w-6 h-6 rounded-full border-2 border-slate-300 bg-white" />
                )}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
              <span
                className={`font-semibold ${
                  currentMode === 'No Vacancies' ? 'text-[#1a56db]' : 'text-slate-500'
                }`}
              >
                {currentMode === 'No Vacancies' ? 'Currently Selected' : 'Click to select'}
              </span>
              {currentMode === 'No Vacancies' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-[#1a56db]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1a56db]" />
                  Active
                </span>
              )}
            </div>
          </button>

        </div>

        {/* Current Status Display */}
        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">Status:</span>
            <span className="text-sm font-bold text-slate-800">
              Currently displaying:{' '}
              <span className="text-[#1a56db] font-extrabold">{currentMode}</span>
            </span>
          </div>

          <p className="text-xs text-slate-500">
            Changes apply instantly to the public Polymed SACCO website.
          </p>
        </div>

      </div>

      {/* CLARITY CALLOUT: PUBLICATION LOGIC */}
      <div className="bg-blue-50/70 border border-blue-200/80 rounded-2xl p-5 sm:p-6 text-slate-700 space-y-3">
        <div className="flex items-center gap-2.5 text-[#1a56db]">
          <Info className="w-5 h-5 shrink-0" />
          <h3 className="font-bold text-sm sm:text-base font-heading">
            How The Publication Logic Works
          </h3>
        </div>
        <ul className="text-xs sm:text-sm text-slate-600 space-y-2 pl-1 leading-relaxed">
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1a56db] mt-2 shrink-0" />
            <span>
              <strong>Global Visibility Switch:</strong> <em>Active Opening</em> displays all published vacancies. <em>No Vacancies</em> hides them and shows the "No Current Vacancies" notice.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1a56db] mt-2 shrink-0" />
            <span>
              <strong>Automatic Live Display:</strong> When IT publishes a vacancy, it automatically becomes visible on the public Careers page if the display is already set to <em>Active Opening</em>. You do <strong>not</strong> need to re-click "Active Opening".
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1a56db] mt-2 shrink-0" />
            <span>
              <strong>Records Preserved:</strong> Switching between <em>Active Opening</em> and <em>No Vacancies</em> never modifies, unpublishes, or deletes individual vacancy records.
            </span>
          </li>
        </ul>
      </div>

      {/* ========================================================= */}
      {/* MODAL 1: MANAGE VACANCIES & PUBLICATION STATUS           */}
      {/* ========================================================= */}
      {isManageModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-100 overflow-hidden">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/50">
              <div>
                <h3 className="font-bold text-lg text-slate-900 font-heading">
                  Manage Vacancy Records
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Publish or unpublish individual vacancies. Publishing immediately reflects on the public page when set to Active Opening.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsManageModalOpen(false)}
                className="p-2 rounded-full hover:bg-slate-200/80 text-slate-500 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal List */}
            <div className="p-6 overflow-y-auto space-y-3.5 divide-y divide-slate-100">
              {vacancies.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-sm">
                  No vacancy records found. Click "Add Vacancy" to create one.
                </div>
              ) : (
                vacancies.map((item) => (
                  <div
                    key={item.id}
                    className="pt-3.5 first:pt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-bold text-[#1a56db] bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                          {item.department}
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm sm:text-base font-heading">
                          {item.title}
                        </h4>
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                            item.status === 'Published'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                        <span>📍 {item.location}</span>
                        <span>•</span>
                        <span>{item.employmentType}</span>
                        <span>•</span>
                        <span>
                          Deadline: {formatClosingDateDisplay(item.closingDate)}
                        </span>
                        {item.publishedAt && (
                          <>
                            <span>•</span>
                            <span className="text-emerald-700 font-medium">
                              Published: {item.publishedAt}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleTogglePublication(item.id)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          item.status === 'Published'
                            ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-[#1a56db] hover:bg-[#1242b3] text-white shadow-2xs'
                        }`}
                      >
                        {item.status === 'Published' ? 'Unpublish' : 'Publish Vacancy'}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
              <span className="text-xs text-slate-500">
                {publishedCount} Published · {draftCount} Draft
              </span>
              <button
                type="button"
                onClick={() => setIsManageModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: ADD & PUBLISH NEW VACANCY                        */}
      {/* ========================================================= */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-100 overflow-hidden">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/50">
              <div>
                <h3 className="font-bold text-lg text-slate-900 font-heading">
                  Create New Vacancy
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Publishing makes it live automatically if Public Display is set to Active Opening.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-2 rounded-full hover:bg-slate-200/80 text-slate-500 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <div className="p-6 overflow-y-auto space-y-4 text-left">
              
              {/* Job Title */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Job Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Network Administrator"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-[#1a56db] focus:outline-none"
                />
              </div>

              {/* Department & Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Department *
                  </label>
                  <select
                    value={newDepartment}
                    onChange={(e) => setNewDepartment(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-[#1a56db] focus:outline-none bg-white"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Location *
                  </label>
                  <select
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-[#1a56db] focus:outline-none bg-white"
                  >
                    {LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Employment Type & Positions & Closing Date */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Employment Type
                  </label>
                  <select
                    value={newEmploymentType}
                    onChange={(e) => setNewEmploymentType(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-[#1a56db] focus:outline-none bg-white"
                  >
                    {EMPLOYMENT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Positions
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newPositions}
                    onChange={(e) => setNewPositions(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-[#1a56db] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Closing Date
                  </label>
                  <input
                    type="date"
                    value={newClosingDate}
                    onChange={(e) => setNewClosingDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-[#1a56db] focus:outline-none"
                  />
                </div>
              </div>

              {/* Job Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Job Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Summary of the role and objective..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs sm:text-sm focus:ring-2 focus:ring-[#1a56db] focus:outline-none"
                />
              </div>

              {/* Key Responsibilities */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Responsibilities (one per line)
                </label>
                <textarea
                  rows={2}
                  placeholder="Manage core servers&#10;Ensure cyber defense safeguards&#10;Support branch networks"
                  value={newResponsibilities}
                  onChange={(e) => setNewResponsibilities(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs sm:text-sm focus:ring-2 focus:ring-[#1a56db] focus:outline-none"
                />
              </div>

              {/* Requirements & Qualifications */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Qualifications (one per line)
                </label>
                <textarea
                  rows={2}
                  placeholder="Bachelor's Degree in IT or Systems Engineering&#10;Certified Network Associate (CCNA)"
                  value={newQualifications}
                  onChange={(e) => setNewQualifications(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs sm:text-sm focus:ring-2 focus:ring-[#1a56db] focus:outline-none"
                />
              </div>

              {/* Experience & Skills */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Experience
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 3+ years in enterprise IT systems"
                    value={newExperience}
                    onChange={(e) => setNewExperience(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-[#1a56db] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Skills (comma separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Network Security, Cisco, SQL"
                    value={newSkills}
                    onChange={(e) => setNewSkills(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-[#1a56db] focus:outline-none"
                  />
                </div>
              </div>

            </div>

            {/* Modal Actions */}
            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => handleCreateVacancy(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
              >
                Save as Draft
              </button>

              <button
                type="button"
                onClick={() => handleCreateVacancy(true)}
                className="px-5 py-2.5 rounded-xl bg-[#1a56db] hover:bg-[#1242b3] text-white text-xs font-bold shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Publish Vacancy</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
