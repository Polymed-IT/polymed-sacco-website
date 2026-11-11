import React, { useState, useRef } from 'react';
import {
  ArrowLeft,
  UserPlus,
  User,
  ShieldCheck,
  Building2,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  MoveUp,
  MoveDown,
  X,
  Check,
  Upload,
  AlertTriangle,
  LayoutGrid,
  GitBranch,
  Triangle,
  List,
  Users,
} from 'lucide-react';
import {
  BoardDirector,
  ManagementMember,
  INITIAL_MOCK_BOARD_DIRECTORS,
  INITIAL_MOCK_MANAGEMENT_MEMBERS,
} from '../../data/mockManagementTeam';
import { optimizeImageFile, OptimizedImageResult } from '../../utils/imageOptimizer';

interface ITAboutUsPageProps {
  onNavigate: (path: string) => void;
}

type TabType = 'board' | 'management';
type LayoutType = 'hierarchy' | 'pyramid' | 'grid' | 'inline';

interface PersonItem {
  id: string;
  fullName: string;
  position: string;
  photo: string;
  displayOrder: number;
  status: 'Published' | 'Hidden';
  createdAt: string;
  updatedAt: string;
}

export const ITAboutUsPage: React.FC<ITAboutUsPageProps> = ({ onNavigate }) => {
  // Tab State: 'board' | 'management'
  const [activeTab, setActiveTab] = useState<TabType>('board');

  // Layout View Mode State
  const [layoutMode, setLayoutMode] = useState<LayoutType>('grid');

  // Board of Directors State
  const [boardDirectors, setBoardDirectors] = useState<BoardDirector[]>(() => {
    try {
      const saved = sessionStorage.getItem('polymed_board_directors');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_MOCK_BOARD_DIRECTORS;
  });

  // Management Team State
  const [managementMembers, setManagementMembers] = useState<ManagementMember[]>(() => {
    try {
      const saved = sessionStorage.getItem('polymed_management_members');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_MOCK_MANAGEMENT_MEMBERS;
  });

  const saveDirectors = (updated: BoardDirector[]) => {
    setBoardDirectors(updated);
    try {
      sessionStorage.setItem('polymed_board_directors', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const saveManagement = (updated: ManagementMember[]) => {
    setManagementMembers(updated);
    try {
      sessionStorage.setItem('polymed_management_members', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingPerson, setEditingPerson] = useState<PersonItem | null>(null);
  const [deletingPerson, setDeletingPerson] = useState<PersonItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form states for Add / Edit
  const [formFullName, setFormFullName] = useState('');
  const [formPosition, setFormPosition] = useState('');
  const [formPhoto, setFormPhoto] = useState('');
  const [formDisplayOrder, setFormDisplayOrder] = useState<number>(1);
  const [formStatus, setFormStatus] = useState<'Published' | 'Hidden'>('Published');
  const [, setOptimizedUpload] = useState<OptimizedImageResult | null>(null);

  // Hidden file inputs
  const photoFileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Current active list sorted by displayOrder
  const currentList: PersonItem[] = (
    activeTab === 'board' ? boardDirectors : managementMembers
  ).sort((a, b) => a.displayOrder - b.displayOrder);

  // Toggle Show/Hide status
  const handleToggleStatus = (id: string) => {
    if (activeTab === 'board') {
      const updated = boardDirectors.map((d) => {
        if (d.id === id) {
          const nextStatus = d.status === 'Published' ? 'Hidden' : 'Published';
          showToast(`${d.fullName} is now ${nextStatus === 'Published' ? 'Visible (Published)' : 'Hidden'}`);
          return { ...d, status: nextStatus as 'Published' | 'Hidden' };
        }
        return d;
      });
      saveDirectors(updated);
    } else {
      const updated = managementMembers.map((m) => {
        if (m.id === id) {
          const nextStatus = m.status === 'Published' ? 'Hidden' : 'Published';
          showToast(`${m.fullName} is now ${nextStatus === 'Published' ? 'Visible (Published)' : 'Hidden'}`);
          return { ...m, status: nextStatus as 'Published' | 'Hidden' };
        }
        return m;
      });
      saveManagement(updated);
    }
  };

  // Move Display Order Up
  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const listCopy = [...currentList];
    const itemA = listCopy[index];
    const itemB = listCopy[index - 1];

    const tempOrder = itemA.displayOrder;
    itemA.displayOrder = itemB.displayOrder;
    itemB.displayOrder = tempOrder;

    if (activeTab === 'board') {
      saveDirectors(listCopy as BoardDirector[]);
    } else {
      saveManagement(listCopy as ManagementMember[]);
    }
    showToast(`Reordered ${itemA.fullName} to #${itemA.displayOrder}`);
  };

  // Move Display Order Down
  const handleMoveDown = (index: number) => {
    if (index === currentList.length - 1) return;
    const listCopy = [...currentList];
    const itemA = listCopy[index];
    const itemB = listCopy[index + 1];

    const tempOrder = itemA.displayOrder;
    itemA.displayOrder = itemB.displayOrder;
    itemB.displayOrder = tempOrder;

    if (activeTab === 'board') {
      saveDirectors(listCopy as BoardDirector[]);
    } else {
      saveManagement(listCopy as ManagementMember[]);
    }
    showToast(`Reordered ${itemA.fullName} to #${itemA.displayOrder}`);
  };

  // Open Add Modal
  const handleOpenAddModal = () => {
    const list = activeTab === 'board' ? boardDirectors : managementMembers;
    const nextOrder = list.length > 0 ? Math.max(...list.map((m) => m.displayOrder)) + 1 : 1;
    setFormFullName('');
    setFormPosition('');
    setFormPhoto('');
    setOptimizedUpload(null);
    setFormDisplayOrder(nextOrder);
    setFormStatus('Published');
    setIsAddModalOpen(true);
  };

  // Select Photo From Computer
  const handleSelectPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const result = await optimizeImageFile(file, {
        maxWidth: 800,
        maxHeight: 800,
        quality: 0.88,
      });

      setOptimizedUpload(result);
      setFormPhoto(result.dataUrl);
      showToast(`Selected photo "${file.name}" (${result.dimensions})`);
    } catch (err) {
      console.error(err);
      showToast('Failed to process image');
    }
  };

  // Submit Add Person
  const handleSaveNewPerson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formFullName.trim() || !formPosition.trim()) return;

    if (activeTab === 'board') {
      const newDirector: BoardDirector = {
        id: `bod-${Date.now()}`,
        fullName: formFullName.trim(),
        position: formPosition.trim(),
        photo: formPhoto.trim() || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
        displayOrder: Number(formDisplayOrder) || boardDirectors.length + 1,
        status: formStatus,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      saveDirectors([...boardDirectors, newDirector]);
      showToast(`Added ${newDirector.fullName} to Board of Directors`);
    } else {
      const newMember: ManagementMember = {
        id: `mgmt-${Date.now()}`,
        fullName: formFullName.trim(),
        position: formPosition.trim(),
        photo: formPhoto.trim() || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
        displayOrder: Number(formDisplayOrder) || managementMembers.length + 1,
        status: formStatus,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      saveManagement([...managementMembers, newMember]);
      showToast(`Added ${newMember.fullName} to Management`);
    }

    setIsAddModalOpen(false);
  };

  // Open Edit Modal
  const handleOpenEditModal = (person: PersonItem) => {
    setEditingPerson(person);
    setFormFullName(person.fullName);
    setFormPosition(person.position);
    setFormPhoto(person.photo);
    setOptimizedUpload(null);
    setFormDisplayOrder(person.displayOrder);
    setFormStatus(person.status);
  };

  // Submit Edit Person
  const handleSaveEditPerson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPerson || !formFullName.trim() || !formPosition.trim()) return;

    if (activeTab === 'board') {
      const updated = boardDirectors.map((d) => {
        if (d.id === editingPerson.id) {
          return {
            ...d,
            fullName: formFullName.trim(),
            position: formPosition.trim(),
            photo: formPhoto.trim() || d.photo,
            displayOrder: Number(formDisplayOrder) || d.displayOrder,
            status: formStatus,
            updatedAt: new Date().toISOString(),
          };
        }
        return d;
      });
      saveDirectors(updated);
    } else {
      const updated = managementMembers.map((m) => {
        if (m.id === editingPerson.id) {
          return {
            ...m,
            fullName: formFullName.trim(),
            position: formPosition.trim(),
            photo: formPhoto.trim() || m.photo,
            displayOrder: Number(formDisplayOrder) || m.displayOrder,
            status: formStatus,
            updatedAt: new Date().toISOString(),
          };
        }
        return m;
      });
      saveManagement(updated);
    }

    setEditingPerson(null);
    showToast(`Saved changes for ${formFullName.trim()}`);
  };

  // Submit Delete Person
  const handleConfirmDelete = () => {
    if (!deletingPerson) return;
    if (activeTab === 'board') {
      const updated = boardDirectors.filter((d) => d.id !== deletingPerson.id);
      saveDirectors(updated);
      showToast(`Deleted ${deletingPerson.fullName}`);
    } else {
      const updated = managementMembers.filter((m) => m.id !== deletingPerson.id);
      saveManagement(updated);
      showToast(`Deleted ${deletingPerson.fullName}`);
    }
    setDeletingPerson(null);
  };

  // Helper to render individual person card strictly containing: Photo, Full Name, Position/Title, and Actions: Edit, Delete, Show/Hide
  const renderPersonCard = (person: PersonItem, idx: number, extraClasses = '') => (
    <div
      key={person.id}
      id={`person-card-${person.id}`}
      className={`bg-white border rounded-2xl p-5 sm:p-6 shadow-xs hover:shadow-md transition-all flex flex-col items-center text-center relative group ${
        person.status === 'Published'
          ? 'border-slate-200 hover:border-[#1a56db]/50'
          : 'border-dashed border-slate-300 bg-slate-50/50 opacity-90'
      } ${extraClasses}`}
    >
      {/* DISPLAY ORDER BADGE & REORDER CONTROLS */}
      <div className="absolute top-3.5 left-3.5 flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-lg p-1">
        <span className="font-mono text-[11px] font-bold text-slate-700 px-1.5">
          #{person.displayOrder}
        </span>
        <div className="flex items-center gap-0.5 border-l border-slate-200 pl-1">
          <button
            type="button"
            onClick={() => handleMoveUp(idx)}
            disabled={idx === 0}
            title="Move Up"
            className="p-1 text-slate-500 hover:text-[#1a56db] disabled:opacity-30 disabled:hover:text-slate-500 cursor-pointer"
          >
            <MoveUp className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => handleMoveDown(idx)}
            disabled={idx === currentList.length - 1}
            title="Move Down"
            className="p-1 text-slate-500 hover:text-[#1a56db] disabled:opacity-30 disabled:hover:text-slate-500 cursor-pointer"
          >
            <MoveDown className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* STATUS BADGE / QUICK TOGGLE */}
      <div className="absolute top-3.5 right-3.5">
        <button
          type="button"
          onClick={() => handleToggleStatus(person.id)}
          title={`Click to ${person.status === 'Published' ? 'Hide' : 'Show'} on public website`}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
            person.status === 'Published'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
              : 'bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              person.status === 'Published' ? 'bg-emerald-500' : 'bg-slate-400'
            }`}
          />
          <span>{person.status === 'Published' ? 'Published' : 'Hidden'}</span>
        </button>
      </div>

      {/* 1. PHOTO */}
      <div className="mt-8 mb-4 relative">
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-slate-100 shadow-xs bg-slate-100 flex items-center justify-center">
          {person.photo ? (
            <img
              src={person.photo}
              alt={person.fullName}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          ) : (
            <User className="w-12 h-12 text-slate-400" />
          )}
        </div>
      </div>

      {/* 2. FULL NAME */}
      <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight font-heading leading-snug">
        {person.fullName}
      </h3>

      {/* 3. POSITION / TITLE */}
      <p className="text-xs sm:text-sm font-semibold text-slate-600 pt-1 pb-5">
        {person.position}
      </p>

      {/* ACTIONS: [ Edit ] [ Show/Hide ] [ Delete ] */}
      <div className="mt-auto w-full pt-3 border-t border-slate-100 grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => handleOpenEditModal(person)}
          className="inline-flex items-center justify-center gap-1 py-2 px-2 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-[#1a56db] font-bold text-xs rounded-xl border border-slate-200 hover:border-blue-200 transition-colors cursor-pointer"
          title="Edit details"
        >
          <Edit2 className="w-3.5 h-3.5" />
          <span>Edit</span>
        </button>

        <button
          type="button"
          onClick={() => handleToggleStatus(person.id)}
          className="inline-flex items-center justify-center gap-1 py-2 px-2 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition-colors cursor-pointer"
          title={person.status === 'Published' ? 'Hide' : 'Show'}
        >
          {person.status === 'Published' ? (
            <>
              <EyeOff className="w-3.5 h-3.5 text-slate-500" />
              <span>Hide</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5 text-emerald-600" />
              <span>Show</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setDeletingPerson(person)}
          className="inline-flex items-center justify-center gap-1 py-2 px-2 bg-slate-50 hover:bg-rose-50 text-slate-700 hover:text-rose-600 font-bold text-xs rounded-xl border border-slate-200 hover:border-rose-200 transition-colors cursor-pointer"
          title="Delete record"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Delete</span>
        </button>
      </div>
    </div>
  );

  // Inline List Item View
  const renderPersonInline = (person: PersonItem, idx: number) => (
    <div
      key={person.id}
      id={`person-inline-${person.id}`}
      className={`bg-white border rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        person.status === 'Published'
          ? 'border-slate-200 hover:border-[#1a56db]/50'
          : 'border-dashed border-slate-300 bg-slate-50/50 opacity-90'
      }`}
    >
      <div className="flex items-center gap-4">
        {/* DISPLAY ORDER & REORDER */}
        <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-lg p-1 shrink-0">
          <span className="font-mono text-xs font-bold text-slate-700 px-1.5">
            #{person.displayOrder}
          </span>
          <div className="flex items-center gap-0.5 border-l border-slate-200 pl-1">
            <button
              type="button"
              onClick={() => handleMoveUp(idx)}
              disabled={idx === 0}
              title="Move Up"
              className="p-1 text-slate-500 hover:text-[#1a56db] disabled:opacity-30 disabled:hover:text-slate-500 cursor-pointer"
            >
              <MoveUp className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => handleMoveDown(idx)}
              disabled={idx === currentList.length - 1}
              title="Move Down"
              className="p-1 text-slate-500 hover:text-[#1a56db] disabled:opacity-30 disabled:hover:text-slate-500 cursor-pointer"
            >
              <MoveDown className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* PHOTO */}
        <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-slate-200 shadow-2xs bg-slate-100 flex items-center justify-center shrink-0">
          {person.photo ? (
            <img src={person.photo} alt={person.fullName} className="w-full h-full object-cover" />
          ) : (
            <User className="w-6 h-6 text-slate-400" />
          )}
        </div>

        {/* DETAILS */}
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 font-heading">
              {person.fullName}
            </h3>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                person.status === 'Published'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-slate-100 text-slate-600 border-slate-300'
              }`}
            >
              {person.status}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-600">
            {person.position}
          </p>
        </div>
      </div>

      {/* ACTIONS */}
      <div className="flex items-center gap-2 self-end sm:self-center">
        <button
          type="button"
          onClick={() => handleOpenEditModal(person)}
          className="inline-flex items-center gap-1.5 py-2 px-3 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-[#1a56db] font-bold text-xs rounded-xl border border-slate-200 hover:border-blue-200 transition-colors cursor-pointer"
        >
          <Edit2 className="w-3.5 h-3.5" />
          <span>Edit</span>
        </button>

        <button
          type="button"
          onClick={() => handleToggleStatus(person.id)}
          className="inline-flex items-center gap-1.5 py-2 px-3 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition-colors cursor-pointer"
        >
          {person.status === 'Published' ? (
            <>
              <EyeOff className="w-3.5 h-3.5 text-slate-500" />
              <span>Hide</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5 text-emerald-600" />
              <span>Show</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setDeletingPerson(person)}
          className="inline-flex items-center gap-1.5 py-2 px-3 bg-slate-50 hover:bg-rose-50 text-slate-700 hover:text-rose-600 font-bold text-xs rounded-xl border border-slate-200 hover:border-rose-200 transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Delete</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto pb-12">
      {/* HIDDEN FILE INPUT FOR PHOTO UPLOAD DIRECTLY FROM COMPUTER */}
      <input
        type="file"
        ref={photoFileInputRef}
        onChange={handleSelectPhoto}
        accept="image/png, image/jpeg, image/webp, image/jpg"
        className="hidden"
      />

      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-slate-700 animate-slideUp">
          <Check className="w-4 h-4 text-emerald-400" />
          <span className="text-xs sm:text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* TOP NAVIGATION & HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-6">
        <div>
          <button
            onClick={() => onNavigate('/staff/it')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#1a56db] hover:text-[#1545b5] bg-blue-50 hover:bg-blue-100/80 px-3.5 py-2 rounded-xl border border-blue-200/80 transition-colors cursor-pointer mb-3"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to IT Dashboard</span>
          </button>

          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-50 text-[#1a56db] rounded-xl border border-blue-200 shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
                About Us
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 font-medium pt-0.5">
                Manage Polymed SACCO governance leadership and executive management.
              </p>
            </div>
          </div>
        </div>

        {/* METRICS SUMMARY */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="bg-white border border-slate-200 px-4 py-2.5 rounded-xl shadow-2xs flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#1a56db]" />
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                Total Leadership
              </span>
              <span className="text-sm font-black text-slate-900">
                {boardDirectors.length} Directors · {managementMembers.length} Management
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. TWO TABS: [ BOARD OF DIRECTORS ]   [ MANAGEMENT ]                      */}
      {/* (Inside About Us page, not in hamburger menu)                             */}
      {/* ========================================================================= */}
      <div className="bg-slate-100 p-1.5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-2">
          {/* TAB 1: BOARD OF DIRECTORS */}
          <button
            id="tab-board-directors"
            type="button"
            onClick={() => setActiveTab('board')}
            className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
              activeTab === 'board'
                ? 'bg-[#1a56db] text-white shadow-sm'
                : 'bg-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span className="tracking-wide uppercase">Board of Directors</span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                activeTab === 'board' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {boardDirectors.length}
            </span>
          </button>

          {/* TAB 2: MANAGEMENT */}
          <button
            id="tab-management"
            type="button"
            onClick={() => setActiveTab('management')}
            className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
              activeTab === 'management'
                ? 'bg-[#1a56db] text-white shadow-sm'
                : 'bg-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Users className="w-4 h-4" />
            <span className="tracking-wide uppercase">Management</span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                activeTab === 'management' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {managementMembers.length}
            </span>
          </button>
        </div>

        {/* 5. DISPLAY LAYOUT SELECTOR: Hierarchy | Pyramid | Grid | Inline */}
        <div className="flex items-center justify-center sm:justify-end gap-1 px-2 py-1 bg-white rounded-xl border border-slate-200/80">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2 hidden md:inline-block">
            Layout:
          </span>

          <button
            type="button"
            onClick={() => setLayoutMode('hierarchy')}
            title="Hierarchy Layout (Prominent Chairperson / CEO on top)"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              layoutMode === 'hierarchy'
                ? 'bg-blue-50 text-[#1a56db] border border-blue-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Hierarchy</span>
          </button>

          <button
            type="button"
            onClick={() => setLayoutMode('pyramid')}
            title="Pyramid Layout (Tiered descending apex structure)"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              layoutMode === 'pyramid'
                ? 'bg-blue-50 text-[#1a56db] border border-blue-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
            }`}
          >
            <Triangle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Pyramid</span>
          </button>

          <button
            type="button"
            onClick={() => setLayoutMode('grid')}
            title="Grid Layout (Multi-column cards)"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              layoutMode === 'grid'
                ? 'bg-blue-50 text-[#1a56db] border border-blue-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Grid</span>
          </button>

          <button
            type="button"
            onClick={() => setLayoutMode('inline')}
            title="Inline Layout (Horizontal list rows)"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              layoutMode === 'inline'
                ? 'bg-blue-50 text-[#1a56db] border border-blue-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Inline</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION CONTENT CONTAINER                                                */}
      {/* ========================================================================= */}
      <div className="space-y-6">
        {/* SECTION HEADER & ADD ACTION BUTTON */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div>
            {/* 2 & 3. SECTION TITLES */}
            <h2 className="text-xl font-extrabold text-slate-900 font-heading">
              {activeTab === 'board' ? 'Board of Directors' : 'Management'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium pt-0.5">
              {activeTab === 'board'
                ? `Governing board members overseeing strategic oversight (${boardDirectors.length} directors, ${
                    boardDirectors.filter((d) => d.status === 'Published').length
                  } published)`
                : `Executive management team driving day-to-day operations (${managementMembers.length} members, ${
                    managementMembers.filter((m) => m.status === 'Published').length
                  } published)`}
            </p>
          </div>

          {/* 2 & 3. ADD BUTTONS: "+ Add Board Director" vs "+ Add Management" */}
          <button
            id={activeTab === 'board' ? 'btn-add-board-director' : 'btn-add-management'}
            onClick={handleOpenAddModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1a56db] hover:bg-[#1545b5] text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-xs cursor-pointer active:scale-98 shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>
              {activeTab === 'board' ? '+ Add Board Director' : '+ Add Management'}
            </span>
          </button>
        </div>

        {/* EMPTY STATE IF NO RECORDS */}
        {currentList.length === 0 && (
          <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-blue-50 text-[#1a56db] flex items-center justify-center mx-auto">
              <User className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-900 font-heading">
              {activeTab === 'board' ? 'No Board Directors Added' : 'No Management Added'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              {activeTab === 'board'
                ? 'Get started by adding your first Board of Directors member.'
                : 'Get started by adding your first executive management member.'}
            </p>
            <button
              onClick={handleOpenAddModal}
              className="mt-2 inline-flex items-center gap-2 px-4 py-2 bg-[#1a56db] text-white font-bold text-xs rounded-xl shadow-xs hover:bg-[#1545b5] cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{activeTab === 'board' ? '+ Add Board Director' : '+ Add Management'}</span>
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 4 & 5. UNLIMITED EXPANDING DISPLAY LAYOUTS                                */}
        {/* ========================================================================= */}

        {/* 1. GRID LAYOUT */}
        {layoutMode === 'grid' && currentList.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
            {currentList.map((person, idx) => renderPersonCard(person, idx))}
          </div>
        )}

        {/* 2. INLINE LIST LAYOUT */}
        {layoutMode === 'inline' && currentList.length > 0 && (
          <div className="space-y-3">
            {currentList.map((person, idx) => renderPersonInline(person, idx))}
          </div>
        )}

        {/* 3. HIERARCHY LAYOUT: Leader on top, followed by secondary officers */}
        {layoutMode === 'hierarchy' && currentList.length > 0 && (
          <div className="space-y-6">
            {/* Top Leader Card (Order #1) */}
            <div className="max-w-md mx-auto">
              <div className="text-center mb-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1a56db] bg-blue-50 border border-blue-200 px-3 py-1 rounded-full inline-block">
                  Primary Leader (Tier 1)
                </span>
              </div>
              {renderPersonCard(currentList[0], 0, 'ring-2 ring-[#1a56db]/30 shadow-md')}
            </div>

            {/* Remaining Officers Grid */}
            {currentList.length > 1 && (
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <div className="text-center">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full inline-block">
                    Executive Officers & Members (Tier 2)
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6 pt-2">
                  {currentList.slice(1).map((person, idx) =>
                    renderPersonCard(person, idx + 1)
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4. PYRAMID LAYOUT: 1 on Apex, 2 on Tier 2, 3+ on Tier 3 */}
        {layoutMode === 'pyramid' && currentList.length > 0 && (
          <div className="space-y-8">
            {/* Apex (Item 1) */}
            <div className="max-w-md mx-auto">
              <div className="text-center mb-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1a56db] bg-blue-50 border border-blue-200 px-3 py-1 rounded-full inline-block">
                  Apex
                </span>
              </div>
              {renderPersonCard(currentList[0], 0, 'ring-2 ring-[#1a56db]/30 shadow-md')}
            </div>

            {/* Tier 2 (Items 2 & 3) */}
            {currentList.length > 1 && (
              <div className="max-w-2xl mx-auto space-y-2">
                <div className="text-center">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full inline-block">
                    Tier 2
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                  {currentList.slice(1, 3).map((person, idx) =>
                    renderPersonCard(person, idx + 1)
                  )}
                </div>
              </div>
            )}

            {/* Tier 3 (Items 4 and beyond) */}
            {currentList.length > 3 && (
              <div className="space-y-2">
                <div className="text-center">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full inline-block">
                    Tier 3
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
                  {currentList.slice(3).map((person, idx) =>
                    renderPersonCard(person, idx + 3)
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* ADD MODAL                                                                 */}
      {/* ========================================================================= */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-50 text-[#1a56db] rounded-lg">
                  <UserPlus className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-heading">
                  {activeTab === 'board' ? 'Add Board Director' : 'Add Management'}
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNewPerson} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formFullName}
                  onChange={(e) => setFormFullName(e.target.value)}
                  placeholder="e.g. Dr. Hastings Banda"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Position / Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formPosition}
                  onChange={(e) => setFormPosition(e.target.value)}
                  placeholder={
                    activeTab === 'board'
                      ? 'e.g. Board Chairperson / Non-Executive Director'
                      : 'e.g. Chief Executive Officer / Finance Manager'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none"
                />
              </div>

              {/* 6. SELECT PHOTO DIRECTLY FROM COMPUTER */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  Portrait Photo
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-slate-200 bg-slate-100 shrink-0 flex items-center justify-center">
                    {formPhoto ? (
                      <img src={formPhoto} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-6 h-6 text-slate-400" />
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => photoFileInputRef.current?.click()}
                    className="py-2 px-3.5 bg-blue-50 hover:bg-blue-100 text-[#1a56db] font-bold text-xs rounded-xl border border-blue-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Choose Photo from Computer</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Display Sequence
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formDisplayOrder}
                    onChange={(e) => setFormDisplayOrder(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Initial Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as 'Published' | 'Hidden')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none bg-white"
                  >
                    <option value="Published">Published</option>
                    <option value="Hidden">Hidden</option>
                  </select>
                </div>
              </div>

              {/* 7. MODAL BUTTONS */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#1a56db] hover:bg-[#1545b5] text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  {activeTab === 'board' ? 'Save Director' : 'Save Management'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. EDIT MODAL: MUST USE [ Cancel ] AND [ Save Changes ]                   */}
      {/* ========================================================================= */}
      {editingPerson && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-50 text-[#1a56db] rounded-lg">
                  <Edit2 className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-heading">
                  {activeTab === 'board' ? 'Edit Board Director' : 'Edit Management'}
                </h3>
              </div>
              <button
                onClick={() => setEditingPerson(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditPerson} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formFullName}
                  onChange={(e) => setFormFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Position / Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formPosition}
                  onChange={(e) => setFormPosition(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none"
                />
              </div>

              {/* 6. SELECT PHOTO DIRECTLY FROM COMPUTER */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  Portrait Photo
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-slate-200 bg-slate-100 shrink-0 flex items-center justify-center">
                    {formPhoto ? (
                      <img src={formPhoto} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-6 h-6 text-slate-400" />
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => photoFileInputRef.current?.click()}
                    className="py-2 px-3.5 bg-blue-50 hover:bg-blue-100 text-[#1a56db] font-bold text-xs rounded-xl border border-blue-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Choose Photo from Computer</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Display Sequence
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formDisplayOrder}
                    onChange={(e) => setFormDisplayOrder(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Visibility Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as 'Published' | 'Hidden')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none bg-white"
                  >
                    <option value="Published">Published (Visible)</option>
                    <option value="Hidden">Hidden</option>
                  </select>
                </div>
              </div>

              {/* 7. ACTION BUTTONS: [ Cancel ] [ Save Changes ] (NO "Update Member") */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingPerson(null)}
                  className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#1a56db] hover:bg-[#1545b5] text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* DELETE CONFIRMATION MODAL                                                 */}
      {/* ========================================================================= */}
      {deletingPerson && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-scaleUp">
            <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900 font-heading">
                {activeTab === 'board' ? 'Delete Board Director?' : 'Delete Management Member?'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 pt-1">
                Are you sure you want to remove <strong>{deletingPerson.fullName}</strong> ({deletingPerson.position}) from{' '}
                {activeTab === 'board' ? 'the Board of Directors' : 'Management'}?
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setDeletingPerson(null)}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
