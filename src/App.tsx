/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import {
  ConfirmDialog,
  FolderDialog,
  ImportDialog,
  ToastContainer,
} from './components/Dialogs';
import { MobileBottomNav } from './components/MobileBottomNav';
import { NoteEditor } from './components/NoteEditor';
import { NotesList } from './components/NotesList';
import { Sidebar, type SidebarCounts } from './components/Sidebar';
import type {
  Folder,
  ListLayout,
  Note,
  NotesBackup,
  SmartView,
  SortOption,
  ToastMessage,
  ToastType,
} from './types';
import {
  getNoteDisplayTitle,
  noteToPlainText,
  sanitizeFilename,
} from './utils/format';
import {
  buildBackupPayload,
  estimateStorageBytes,
  generateId,
  loadWorkspace,
  parseBackupPayload,
  saveFolders,
  saveNotes,
} from './utils/storage';

export default function App() {
  const initialData = useMemo(() => loadWorkspace(), []);
  const [notes, setNotes] = useState<Note[]>(initialData.notes);
  const [folders, setFolders] = useState<Folder[]>(initialData.folders);
  const [storageBytes, setStorageBytes] = useState<number>(() => estimateStorageBytes());

  const [activeSmartView, setActiveSmartView] = useState<SmartView | null>('all');
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(() => {
    const first = initialData.notes
      .filter((n) => !n.isTrashed && !n.isArchived)
      .sort((a, b) => Number(b.isPinned) - Number(a.isPinned) || b.updatedAt - a.updatedAt)[0];
    return first?.id ?? null;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('updated_desc');
  const [listLayout, setListLayout] = useState<ListLayout>('list');

  // Responsive navigation state
  const [mobileShowEditor, setMobileShowEditor] = useState(false);
  const [sidebarDrawerOpen, setSidebarDrawerOpen] = useState(false);

  // Dialog & toast states
  const [folderDialog, setFolderDialog] = useState<{
    open: boolean;
    mode: 'create' | 'rename';
    target?: Folder;
  }>({ open: false, mode: 'create' });

  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    destructive?: boolean;
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    description: '',
    confirmLabel: 'تأكيد',
    onConfirm: () => {},
  });

  const [pendingImport, setPendingImport] = useState<NotesBackup | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const pushToast = useCallback((text: string, type: ToastType = 'info') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev.slice(-2), { id, text, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist notes and folders locally whenever they change
  useEffect(() => {
    const ok = saveNotes(notes);
    if (!ok) {
      pushToast('تعذر حفظ التغييرات، مساحة التخزين المحلي قد تكون ممتلئة.', 'error');
    }
    setStorageBytes(estimateStorageBytes());
  }, [notes, pushToast]);

  useEffect(() => {
    saveFolders(folders);
    setStorageBytes(estimateStorageBytes());
  }, [folders]);

  // Keyboard shortcuts: Ctrl/Cmd + K for search, Escape to close overlays
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setMobileShowEditor(false);
        requestAnimationFrame(() => searchInputRef.current?.focus());
      } else if (e.key === 'Escape') {
        if (folderDialog.open) setFolderDialog({ open: false, mode: 'create' });
        else if (confirmState.open) setConfirmState((s) => ({ ...s, open: false }));
        else if (pendingImport) setPendingImport(null);
        else if (sidebarDrawerOpen) setSidebarDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [folderDialog.open, confirmState.open, pendingImport, sidebarDrawerOpen]);

  // Compute counts for sidebar
  const counts = useMemo<SidebarCounts>(() => {
    const byFolder: Record<string, number> = {};
    let all = 0;
    let pinned = 0;
    let tasks = 0;
    let archived = 0;
    let trash = 0;

    for (const n of notes) {
      if (n.isTrashed) {
        trash++;
        continue;
      }
      if (n.isArchived) {
        archived++;
        continue;
      }
      all++;
      if (n.isPinned) pinned++;
      if (n.checklist.length > 0) tasks++;
      if (n.folderId) {
        byFolder[n.folderId] = (byFolder[n.folderId] ?? 0) + 1;
      }
    }

    return { all, pinned, tasks, archived, trash, byFolder };
  }, [notes]);

  // Filter & sort notes for the active view
  const filteredNotes = useMemo(() => {
    const folderNameMap: Record<string, string> = {};
    for (const f of folders) folderNameMap[f.id] = f.name;

    let list = notes.filter((note) => {
      if (activeFolderId !== null) {
        return !note.isTrashed && !note.isArchived && note.folderId === activeFolderId;
      }
      switch (activeSmartView) {
        case 'pinned':
          return !note.isTrashed && !note.isArchived && note.isPinned;
        case 'tasks':
          return !note.isTrashed && !note.isArchived && note.checklist.length > 0;
        case 'archived':
          return !note.isTrashed && note.isArchived;
        case 'trash':
          return note.isTrashed;
        case 'all':
        default:
          return !note.isTrashed && !note.isArchived;
      }
    });

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((note) => {
        const folderName = note.folderId ? (folderNameMap[note.folderId] ?? '') : '';
        return (
          note.title.toLowerCase().includes(q) ||
          note.body.toLowerCase().includes(q) ||
          folderName.toLowerCase().includes(q) ||
          note.checklist.some((item) => item.text.toLowerCase().includes(q))
        );
      });
    }

    return [...list].sort((a, b) => {
      // Keep pinned notes first in standard views
      if (activeSmartView !== 'trash' && activeSmartView !== 'archived' && !q) {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      }
      if (sortOption === 'created_desc') return b.createdAt - a.createdAt;
      if (sortOption === 'title_asc') {
        return getNoteDisplayTitle(a).localeCompare(getNoteDisplayTitle(b), 'ar');
      }
      return b.updatedAt - a.updatedAt;
    });
  }, [notes, folders, activeSmartView, activeFolderId, searchQuery, sortOption]);

  const activeHeading = useMemo(() => {
    if (activeFolderId !== null) {
      return folders.find((f) => f.id === activeFolderId)?.name ?? 'مجلد';
    }
    switch (activeSmartView) {
      case 'pinned':
        return 'المثبتة';
      case 'tasks':
        return 'قوائم المهام';
      case 'archived':
        return 'المؤرشفة';
      case 'trash':
        return 'سلة المهملات';
      case 'all':
      default:
        return 'كل الملاحظات';
    }
  }, [activeFolderId, activeSmartView, folders]);

  const selectedNote = useMemo(
    () => notes.find((n) => n.id === selectedNoteId) ?? null,
    [notes, selectedNoteId]
  );

  // CRUD handlers for notes
  const handleCreateNote = useCallback(() => {
    const now = Date.now();
    const targetFolder = activeFolderId;
    const isPinnedDefault = activeSmartView === 'pinned' && activeFolderId === null;
    const newNote: Note = {
      id: generateId('note'),
      title: '',
      body: '',
      checklist: activeSmartView === 'tasks' ? [{ id: generateId('chk'), text: '', completed: false }] : [],
      folderId: targetFolder,
      isPinned: isPinnedDefault,
      isArchived: false,
      isTrashed: false,
      createdAt: now,
      updatedAt: now,
    };

    setNotes((prev) => [newNote, ...prev]);
    if (activeSmartView === 'trash' || activeSmartView === 'archived') {
      setActiveSmartView('all');
      setActiveFolderId(null);
    }
    setSearchQuery('');
    setSelectedNoteId(newNote.id);
    setMobileShowEditor(true);
  }, [activeFolderId, activeSmartView]);

  const handleUpdateNote = useCallback((noteId: string, patch: Partial<Note>) => {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === noteId
          ? {
              ...note,
              ...patch,
              updatedAt: Date.now(),
            }
          : note
      )
    );
  }, []);

  const handleTogglePin = useCallback(
    (noteId: string) => {
      setNotes((prev) =>
        prev.map((note) =>
          note.id === noteId ? { ...note, isPinned: !note.isPinned } : note
        )
      );
      const current = notes.find((n) => n.id === noteId);
      if (current) {
        pushToast(current.isPinned ? 'تم إلغاء تثبيت الملاحظة' : 'تم تثبيت الملاحظة في الأعلى', 'info');
      }
    },
    [notes, pushToast]
  );

  const handleToggleArchive = useCallback(
    (noteId: string) => {
      const current = notes.find((n) => n.id === noteId);
      if (!current) return;
      const nextArchived = !current.isArchived;
      setNotes((prev) =>
        prev.map((n) =>
          n.id === noteId
            ? { ...n, isArchived: nextArchived, isPinned: nextArchived ? false : n.isPinned, updatedAt: Date.now() }
            : n
        )
      );
      pushToast(nextArchived ? 'تم نقل الملاحظة إلى الأرشيف' : 'تمت استعادة الملاحظة من الأرشيف', 'success');
      if (nextArchived && selectedNoteId === noteId) {
        setMobileShowEditor(false);
      }
    },
    [notes, selectedNoteId, pushToast]
  );

  const handleMoveToTrash = useCallback(
    (noteId: string) => {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === noteId
            ? { ...n, isTrashed: true, isPinned: false, updatedAt: Date.now() }
            : n
        )
      );
      setMobileShowEditor(false);
      pushToast('تم نقل الملاحظة إلى سلة المهملات', 'info');
      if (selectedNoteId === noteId) {
        const next = filteredNotes.find((n) => n.id !== noteId);
        setSelectedNoteId(next?.id ?? null);
      }
    },
    [filteredNotes, selectedNoteId, pushToast]
  );

  const handleRestoreNote = useCallback(
    (noteId: string) => {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === noteId ? { ...n, isTrashed: false, isArchived: false, updatedAt: Date.now() } : n
        )
      );
      pushToast('تمت استعادة الملاحظة بنجاح', 'success');
    },
    [pushToast]
  );

  const handleDeletePermanently = useCallback(
    (noteId: string) => {
      setConfirmState({
        open: true,
        title: 'حذف الملاحظة نهائياً؟',
        description: 'لا يمكن التراجع عن هذا الإجراء بعد تأكيده، وستتم إزالة الملاحظة من جهازك.',
        confirmLabel: 'حذف نهائي',
        destructive: true,
        onConfirm: () => {
          setNotes((prev) => prev.filter((n) => n.id !== noteId));
          setConfirmState((s) => ({ ...s, open: false }));
          if (selectedNoteId === noteId) {
            setSelectedNoteId(null);
            setMobileShowEditor(false);
          }
          pushToast('تم حذف الملاحظة نهائياً', 'info');
        },
      });
    },
    [selectedNoteId, pushToast]
  );

  const handleEmptyTrash = useCallback(() => {
    setConfirmState({
      open: true,
      title: 'إفراغ سلة المهملات؟',
      description: 'سيتم حذف جميع الملاحظات الموجودة في سلة المهملات نهائياً ولا يمكن استرجاعها.',
      confirmLabel: 'إفراغ السلة',
      destructive: true,
      onConfirm: () => {
        setNotes((prev) => prev.filter((n) => !n.isTrashed));
        setConfirmState((s) => ({ ...s, open: false }));
        setSelectedNoteId(null);
        setMobileShowEditor(false);
        pushToast('تم إفراغ سلة المهملات', 'success');
      },
    });
  }, [pushToast]);

  const handleDuplicateNote = useCallback(
    (noteId: string) => {
      const target = notes.find((n) => n.id === noteId);
      if (!target) return;
      const now = Date.now();
      const copy: Note = {
        ...target,
        id: generateId('note'),
        title: target.title ? `${target.title} (نسخة)` : 'ملاحظة (نسخة)',
        checklist: target.checklist.map((c) => ({ ...c, id: generateId('chk') })),
        isPinned: false,
        createdAt: now,
        updatedAt: now,
      };
      setNotes((prev) => [copy, ...prev]);
      setSelectedNoteId(copy.id);
      pushToast('تم إنشاء نسخة من الملاحظة', 'success');
    },
    [notes, pushToast]
  );

  const handleCopyNote = useCallback(
    async (note: Note) => {
      const text = noteToPlainText(note);
      if (!text) {
        pushToast('الملاحظة فارغة ولا يوجد نص لنسخه', 'info');
        return;
      }
      try {
        await navigator.clipboard.writeText(text);
        pushToast('تم نسخ نص الملاحظة', 'success');
      } catch {
        pushToast('تعذر النسخ التلقائي إلى الحافظة', 'error');
      }
    },
    [pushToast]
  );

  const handleDownloadTxt = useCallback(
    (note: Note) => {
      const text = noteToPlainText(note);
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${sanitizeFilename(getNoteDisplayTitle(note))}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      pushToast('تم تنزيل الملاحظة كملف نصي', 'success');
    },
    [pushToast]
  );

  // Folder handlers
  const handleFolderSubmit = useCallback(
    (name: string) => {
      if (folderDialog.mode === 'create') {
        const newFolder: Folder = {
          id: generateId('folder'),
          name,
          createdAt: Date.now(),
        };
        setFolders((prev) => [...prev, newFolder]);
        setActiveFolderId(newFolder.id);
        setActiveSmartView(null);
        pushToast(`تم إنشاء مجلد «${name}»`, 'success');
      } else if (folderDialog.target) {
        const targetId = folderDialog.target.id;
        setFolders((prev) =>
          prev.map((f) => (f.id === targetId ? { ...f, name } : f))
        );
        pushToast(`تم تحديث اسم المجلد إلى «${name}»`, 'success');
      }
      setFolderDialog({ open: false, mode: 'create' });
    },
    [folderDialog, pushToast]
  );

  const handleDeleteFolder = useCallback(
    (folder: Folder) => {
      setConfirmState({
        open: true,
        title: `حذف مجلد «${folder.name}»؟`,
        description: 'لن تُحذف الملاحظات الموجودة داخله، بل ستبقى محفوظة في قسم «كل الملاحظات».',
        confirmLabel: 'حذف المجلد',
        destructive: true,
        onConfirm: () => {
          setFolders((prev) => prev.filter((f) => f.id !== folder.id));
          setNotes((prev) =>
            prev.map((n) => (n.folderId === folder.id ? { ...n, folderId: null } : n))
          );
          if (activeFolderId === folder.id) {
            setActiveFolderId(null);
            setActiveSmartView('all');
          }
          setConfirmState((s) => ({ ...s, open: false }));
          pushToast(`تم حذف مجلد «${folder.name}»`, 'info');
        },
      });
    },
    [activeFolderId, pushToast]
  );

  // Export & Import JSON backup
  const handleExportBackup = useCallback(() => {
    const payload = buildBackupPayload(notes, folders);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `mufakkirati_backup_${dateStamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    pushToast('تم تصدير النسخة الاحتياطية بنجاح', 'success');
  }, [notes, folders, pushToast]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseBackupPayload(text);
      if (!parsed) {
        pushToast('ملف النسخة الاحتياطية غير صالح أو تالف.', 'error');
        return;
      }
      setPendingImport(parsed);
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleMergeImport = () => {
    if (!pendingImport) return;
    setFolders((prev) => {
      const existingIds = new Set(prev.map((f) => f.id));
      const added = pendingImport.folders.filter((f) => !existingIds.has(f.id));
      return [...prev, ...added];
    });
    setNotes((prev) => {
      const existingIds = new Set(prev.map((n) => n.id));
      const added = pendingImport.notes.filter((n) => !existingIds.has(n.id));
      return [...added, ...prev];
    });
    pushToast(`تم دمج ${pendingImport.notes.length} ملاحظة بنجاح`, 'success');
    setPendingImport(null);
  };

  const handleReplaceImport = () => {
    if (!pendingImport) return;
    setFolders(pendingImport.folders);
    setNotes(pendingImport.notes);
    setSelectedNoteId(pendingImport.notes[0]?.id ?? null);
    setActiveFolderId(null);
    setActiveSmartView('all');
    setMobileShowEditor(false);
    pushToast('تم استبدال الملاحظات بالنسخة الاحتياطية', 'success');
    setPendingImport(null);
  };

  const handleSelectSmartView = (view: SmartView) => {
    setActiveSmartView(view);
    setActiveFolderId(null);
    setMobileShowEditor(false);
  };

  const handleSelectFolder = (folderId: string) => {
    setActiveFolderId(folderId);
    setActiveSmartView(null);
    setMobileShowEditor(false);
  };

  const handleSelectNote = (noteId: string) => {
    setSelectedNoteId(noteId);
    setMobileShowEditor(true);
  };

  const sidebarProps = {
    activeSmartView,
    activeFolderId,
    folders,
    counts,
    storageBytes,
    onSelectSmartView: handleSelectSmartView,
    onSelectFolder: handleSelectFolder,
    onCreateFolder: () => setFolderDialog({ open: true, mode: 'create' }),
    onRenameFolder: (folder: Folder) =>
      setFolderDialog({ open: true, mode: 'rename', target: folder }),
    onDeleteFolder: handleDeleteFolder,
    onExportBackup: handleExportBackup,
    onTriggerImport: () => fileInputRef.current?.click(),
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F5F7FA] text-[#0F172A]">
      {/* Hidden file input for JSON import */}
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Desktop persistent sidebar (RTL start / right side) */}
      <div className="hidden h-full w-[252px] shrink-0 lg:block">
        <Sidebar {...sidebarProps} />
      </div>

      {/* Tablet & Mobile slide-over drawer for folders */}
      {sidebarDrawerOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-slate-900/35 backdrop-blur-[2px] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="المجلدات والأقسام"
          onClick={() => setSidebarDrawerOpen(false)}
        >
          <div
            className="animate-drawer-rtl h-full w-[280px] max-w-[82vw] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Sidebar
              {...sidebarProps}
              onCloseMobile={() => setSidebarDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Middle notes list pane */}
      <div
        className={`h-full w-full shrink-0 md:w-[310px] lg:w-[330px] ${
          mobileShowEditor ? 'hidden md:block' : 'block'
        }`}
      >
        <NotesList
          heading={activeHeading}
          activeSmartView={activeSmartView}
          activeFolderId={activeFolderId}
          notes={filteredNotes}
          folders={folders}
          selectedNoteId={selectedNoteId}
          searchQuery={searchQuery}
          sortOption={sortOption}
          listLayout={listLayout}
          searchInputRef={searchInputRef}
          onSearchChange={setSearchQuery}
          onSortChange={setSortOption}
          onLayoutChange={setListLayout}
          onSelectNote={handleSelectNote}
          onSelectFolderFilter={(fid) => {
            if (fid === null) {
              setActiveFolderId(null);
              setActiveSmartView('all');
            } else {
              setActiveFolderId(fid);
              setActiveSmartView(null);
            }
          }}
          onCreateNote={handleCreateNote}
          onEmptyTrash={handleEmptyTrash}
          onOpenSidebar={() => setSidebarDrawerOpen(true)}
        />
      </div>

      {/* Main editor canvas */}
      <div
        className={`h-full min-w-0 flex-1 ${
          mobileShowEditor ? 'flex' : 'hidden md:flex'
        }`}
      >
        <NoteEditor
          note={selectedNote}
          folders={folders}
          onBackMobile={() => setMobileShowEditor(false)}
          onUpdateNote={handleUpdateNote}
          onTogglePin={handleTogglePin}
          onToggleArchive={handleToggleArchive}
          onMoveToTrash={handleMoveToTrash}
          onRestoreNote={handleRestoreNote}
          onDeletePermanently={handleDeletePermanently}
          onDuplicateNote={handleDuplicateNote}
          onCopyNote={handleCopyNote}
          onDownloadTxt={handleDownloadTxt}
          onCreateNote={handleCreateNote}
        />
      </div>

      {/* Mobile thumb-zone floating compose button + bottom tab bar (list view only) */}
      {!mobileShowEditor && (
        <>
          {activeSmartView !== 'trash' && (
            <button
              type="button"
              onClick={handleCreateNote}
              aria-label="إنشاء ملاحظة جديدة"
              className="fixed bottom-20 left-5 z-30 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/30 hover:bg-blue-700 active:scale-95 transition-all md:hidden cursor-pointer"
            >
              <Plus className="h-6 w-6" />
            </button>
          )}
          <MobileBottomNav
            activeSmartView={activeSmartView}
            activeFolderId={activeFolderId}
            onSelectSmartView={handleSelectSmartView}
            onOpenFolders={() => setSidebarDrawerOpen(true)}
          />
        </>
      )}

      {/* Custom accessible dialogs & toast alerts */}
      <FolderDialog
        open={folderDialog.open}
        mode={folderDialog.mode}
        initialName={folderDialog.target?.name ?? ''}
        onClose={() => setFolderDialog({ open: false, mode: 'create' })}
        onSubmit={handleFolderSubmit}
      />

      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        description={confirmState.description}
        confirmLabel={confirmState.confirmLabel}
        destructive={confirmState.destructive}
        onClose={() => setConfirmState((s) => ({ ...s, open: false }))}
        onConfirm={confirmState.onConfirm}
      />

      <ImportDialog
        backup={pendingImport}
        onClose={() => setPendingImport(null)}
        onMerge={handleMergeImport}
        onReplace={handleReplaceImport}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
