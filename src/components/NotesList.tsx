import React from 'react';
import {
  ArrowUpDown,
  CheckSquare,
  LayoutGrid,
  List,
  Menu,
  Pin,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { Folder, ListLayout, Note, SmartView, SortOption } from '../types';
import {
  formatRelativeDate,
  getNoteDisplayTitle,
  getNotePreview,
} from '../utils/format';

interface NotesListProps {
  heading: string;
  activeSmartView: SmartView | null;
  activeFolderId: string | null;
  notes: Note[];
  folders: Folder[];
  selectedNoteId: string | null;
  searchQuery: string;
  sortOption: SortOption;
  listLayout: ListLayout;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onSearchChange: (q: string) => void;
  onSortChange: (sort: SortOption) => void;
  onLayoutChange: (layout: ListLayout) => void;
  onSelectNote: (noteId: string) => void;
  onSelectFolderFilter: (folderId: string | null) => void;
  onCreateNote: () => void;
  onEmptyTrash: () => void;
  onOpenSidebar: () => void;
}

export const NotesList: React.FC<NotesListProps> = ({
  heading,
  activeSmartView,
  activeFolderId,
  notes,
  folders,
  selectedNoteId,
  searchQuery,
  sortOption,
  listLayout,
  searchInputRef,
  onSearchChange,
  onSortChange,
  onLayoutChange,
  onSelectNote,
  onSelectFolderFilter,
  onCreateNote,
  onEmptyTrash,
  onOpenSidebar,
}) => {
  const folderNameMap = React.useMemo(() => {
    const map: Record<string, string> = {};
    for (const f of folders) map[f.id] = f.name;
    return map;
  }, [folders]);

  const isTrashView = activeSmartView === 'trash' && activeFolderId === null;
  const isArchivedView = activeSmartView === 'archived' && activeFolderId === null;
  const showPinnedSplit = !isTrashView && !isArchivedView && !searchQuery.trim();

  const pinnedNotes = showPinnedSplit ? notes.filter((n) => n.isPinned) : [];
  const otherNotes = showPinnedSplit ? notes.filter((n) => !n.isPinned) : notes;

  const cycleSort = () => {
    const next: Record<SortOption, SortOption> = {
      updated_desc: 'created_desc',
      created_desc: 'title_asc',
      title_asc: 'updated_desc',
    };
    onSortChange(next[sortOption]);
  };

  const sortLabels: Record<SortOption, string> = {
    updated_desc: 'الأحدث تعديلاً',
    created_desc: 'الأحدث إنشاءً',
    title_asc: 'ترتيب أبجدي',
  };

  const renderNoteCard = (note: Note) => {
    const isSelected = note.id === selectedNoteId;
    const title = getNoteDisplayTitle(note);
    const preview = getNotePreview(note);
    const dateLabel = formatRelativeDate(note.updatedAt);
    const folderName = note.folderId ? folderNameMap[note.folderId] : null;
    const totalTasks = note.checklist.length;
    const doneTasks = note.checklist.filter((c) => c.completed).length;

    if (listLayout === 'grid') {
      return (
        <button
          key={note.id}
          type="button"
          onClick={() => onSelectNote(note.id)}
          className={`flex h-full w-full flex-col justify-between rounded-2xl p-3.5 text-right transition-all cursor-pointer border ${
            isSelected
              ? 'bg-blue-50/90 border-blue-300 shadow-xs'
              : 'bg-white border-slate-200/80 hover:border-blue-200 hover:bg-slate-50/70'
          }`}
        >
          <div className="min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3
                className={`text-sm font-semibold line-clamp-1 ${
                  isSelected ? 'text-blue-900' : 'text-slate-900'
                }`}
              >
                {title}
              </h3>
              {note.isPinned && !isTrashView && (
                <Pin className="h-3.5 w-3.5 shrink-0 text-blue-600 mt-0.5" aria-label="مثبتة" />
              )}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500 line-clamp-3">
              {preview}
            </p>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-400">
            <span className="tabular-nums">{dateLabel}</span>
            {totalTasks > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums text-blue-600/90">
                  <CheckSquare className="h-3 w-3" />
                  {doneTasks}/{totalTasks}
                </span>
              </>
            )}
            {folderName && !activeFolderId && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate max-w-[110px]">{folderName}</span>
              </>
            )}
          </div>
        </button>
      );
    }

    return (
      <button
        key={note.id}
        type="button"
        onClick={() => onSelectNote(note.id)}
        className={`group flex min-h-[68px] w-full flex-col justify-center rounded-xl px-3.5 py-3 text-right transition-colors cursor-pointer ${
          isSelected
            ? 'bg-blue-50 text-slate-900'
            : 'bg-transparent hover:bg-slate-100/90 text-slate-900'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <h3
            className={`truncate text-[15px] font-semibold ${
              isSelected ? 'text-blue-900' : 'text-slate-900'
            }`}
          >
            {title}
          </h3>
          {note.isPinned && !isTrashView && (
            <Pin className="h-3.5 w-3.5 shrink-0 text-blue-600" aria-label="مثبتة" />
          )}
        </div>

        <p className="mt-1 truncate text-[13px] text-slate-500">{preview}</p>

        <div className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-slate-400">
          <span className="tabular-nums whitespace-nowrap">{dateLabel}</span>
          {totalTasks > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums whitespace-nowrap text-blue-600/90">
                <CheckSquare className="h-3 w-3" />
                {doneTasks}/{totalTasks}
              </span>
            </>
          )}
          {folderName && !activeFolderId && (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate">{folderName}</span>
            </>
          )}
        </div>
      </button>
    );
  };

  return (
    <section className="flex h-full w-full flex-col bg-white border-l border-slate-200/80">
      {/* Header row */}
      <div className="flex h-16 shrink-0 items-center justify-between gap-2 px-4">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="فتح المجلدات والأقسام"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display truncate text-lg font-bold text-slate-900">
              {heading}
            </h1>
            <p className="text-[11.5px] text-slate-400 tabular-nums leading-tight">
              {notes.length === 0
                ? 'لا توجد ملاحظات'
                : notes.length === 1
                  ? 'ملاحظة واحدة'
                  : notes.length === 2
                    ? 'ملاحظتان'
                    : `${notes.length} ملاحظات`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isTrashView && notes.length > 0 ? (
            <button
              type="button"
              onClick={onEmptyTrash}
              className="flex min-h-[38px] items-center gap-1.5 rounded-xl bg-red-50 px-3 text-xs font-semibold text-red-600 hover:bg-red-100 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>إفراغ السلة</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onCreateNote}
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 text-sm font-medium text-white shadow-xs hover:bg-blue-700 active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span>جديدة</span>
            </button>
          )}
        </div>
      </div>

      {/* Search + sort + layout bar */}
      <div className="shrink-0 space-y-2.5 px-4 pb-3">
        <div className="relative">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ابحث في العناوين والمحتوى..."
            aria-label="البحث في الملاحظات"
            className="h-10 w-full rounded-xl bg-[#F5F7FA] pr-9 pl-9 text-sm text-slate-900 placeholder:text-slate-400 border border-transparent focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="مسح البحث"
              className="absolute left-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Mobile horizontal folder switcher (only when on "all" or folder view) */}
        {!isTrashView && !isArchivedView && folders.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:hidden [scrollbar-width:none]">
            <button
              type="button"
              onClick={() => onSelectFolderFilter(null)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                activeFolderId === null && activeSmartView === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              الكل
            </button>
            {folders.map((folder) => (
              <button
                key={folder.id}
                type="button"
                onClick={() => onSelectFolderFilter(folder.id)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  activeFolderId === folder.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {folder.name}
              </button>
            ))}
          </div>
        )}

        {/* Controls row */}
        <div className="flex items-center justify-between pt-0.5">
          <button
            type="button"
            onClick={cycleSort}
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-blue-600" />
            <span>{sortLabels[sortOption]}</span>
          </button>

          <div
            className="inline-flex items-center rounded-lg bg-[#F5F7FA] p-0.5"
            role="group"
            aria-label="طريقة العرض"
          >
            <button
              type="button"
              onClick={() => onLayoutChange('list')}
              aria-label="عرض قائمة"
              title="عرض قائمة"
              className={`flex h-7 w-8 items-center justify-center rounded-md transition-colors cursor-pointer ${
                listLayout === 'list'
                  ? 'bg-white text-blue-600 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onLayoutChange('grid')}
              aria-label="عرض شبكة"
              title="عرض شبكة"
              className={`flex h-7 w-8 items-center justify-center rounded-md transition-colors cursor-pointer ${
                listLayout === 'grid'
                  ? 'bg-white text-blue-600 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Hairline divider */}
      <div className="h-px w-full bg-slate-200/70 shrink-0" />

      {/* Scrollable notes feed */}
      <div className="flex-1 overflow-y-auto px-3 py-3 pb-24 md:pb-4">
        {isTrashView && (
          <p className="mb-3 rounded-xl bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-500">
            يمكنك استعادة أي ملاحظة من سلة المهملات أو حذفها نهائياً من جهازك.
          </p>
        )}

        {notes.length === 0 ? (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center px-6 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              {searchQuery ? (
                <Search className="h-5 w-5" />
              ) : isTrashView ? (
                <Trash2 className="h-5 w-5" />
              ) : (
                <Plus className="h-5 w-5" />
              )}
            </div>
            <p className="font-display text-sm font-semibold text-slate-800">
              {searchQuery
                ? 'لم نعثر على نتائج مطابقة'
                : isTrashView
                  ? 'سلة المهملات فارغة'
                  : isArchivedView
                    ? 'لا توجد ملاحظات مؤرشفة'
                    : 'لا توجد ملاحظات هنا بعد'}
            </p>
            <p className="mt-1 max-w-[230px] text-xs leading-relaxed text-slate-500">
              {searchQuery
                ? 'جرّب كلمات بحث أخرى أو امسح مربع البحث لعرض جميع الملاحظات.'
                : isTrashView
                  ? 'ستظهر هنا الملاحظات التي تحذفها قبل إزالتها نهائياً.'
                  : 'ابدأ بتدوين فكرتك أو قائمتك الأولى وسيتم حفظها محلياً فوراً.'}
            </p>
            {!searchQuery && !isTrashView && !isArchivedView && (
              <button
                type="button"
                onClick={onCreateNote}
                className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700 transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>ملاحظة جديدة</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {pinnedNotes.length > 0 && (
              <div>
                <h2 className="mb-1.5 flex items-center gap-1.5 px-2 text-xs font-semibold text-slate-500">
                  <Pin className="h-3 w-3 text-blue-600" />
                  <span>مثبتة</span>
                </h2>
                <div
                  className={
                    listLayout === 'grid'
                      ? 'grid grid-cols-2 gap-2.5'
                      : 'divide-y divide-slate-100'
                  }
                >
                  {pinnedNotes.map((note) => renderNoteCard(note))}
                </div>
              </div>
            )}

            {otherNotes.length > 0 && (
              <div>
                {pinnedNotes.length > 0 && (
                  <h2 className="mb-1.5 px-2 text-xs font-semibold text-slate-500">
                    ملاحظات أخرى
                  </h2>
                )}
                <div
                  className={
                    listLayout === 'grid'
                      ? 'grid grid-cols-2 gap-2.5'
                      : 'divide-y divide-slate-100'
                  }
                >
                  {otherNotes.map((note) => renderNoteCard(note))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
