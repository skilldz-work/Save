import React, { useEffect, useRef, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  Calendar,
  Check,
  CheckSquare,
  ChevronRight,
  Copy,
  CopyPlus,
  Download,
  Folder as FolderIcon,
  List,
  Minus,
  Pin,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import type { ChecklistItem, Folder, Note } from '../types';
import { countWords, formatFullDateTime } from '../utils/format';
import { generateId } from '../utils/storage';

interface NoteEditorProps {
  note: Note | null;
  folders: Folder[];
  onBackMobile: () => void;
  onUpdateNote: (noteId: string, patch: Partial<Note>) => void;
  onTogglePin: (noteId: string) => void;
  onToggleArchive: (noteId: string) => void;
  onMoveToTrash: (noteId: string) => void;
  onRestoreNote: (noteId: string) => void;
  onDeletePermanently: (noteId: string) => void;
  onDuplicateNote: (noteId: string) => void;
  onCopyNote: (note: Note) => void;
  onDownloadTxt: (note: Note) => void;
  onCreateNote: () => void;
}

export const NoteEditor: React.FC<NoteEditorProps> = ({
  note,
  folders,
  onBackMobile,
  onUpdateNote,
  onTogglePin,
  onToggleArchive,
  onMoveToTrash,
  onRestoreNote,
  onDeletePermanently,
  onDuplicateNote,
  onCopyNote,
  onDownloadTxt,
  onCreateNote,
}) => {
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const newItemInputRef = useRef<HTMLInputElement>(null);
  const [newTaskText, setNewTaskText] = useState('');
  const [showTaskComposer, setShowTaskComposer] = useState(false);

  // Auto-resize title & body textareas whenever note changes
  useEffect(() => {
    if (titleRef.current) {
      titleRef.current.style.height = 'auto';
      titleRef.current.style.height = `${titleRef.current.scrollHeight}px`;
    }
    if (bodyRef.current) {
      bodyRef.current.style.height = 'auto';
      bodyRef.current.style.height = `${Math.max(bodyRef.current.scrollHeight, 180)}px`;
    }
  }, [note?.id, note?.title, note?.body]);

  useEffect(() => {
    setNewTaskText('');
    setShowTaskComposer(false);
  }, [note?.id]);

  if (!note) {
    return (
      <main className="hidden h-full flex-1 flex-col items-center justify-center bg-white px-8 text-center md:flex">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <Plus className="h-6 w-6" />
        </div>
        <h2 className="font-display text-xl font-bold text-slate-900">
          اختر ملاحظة أو ابدأ واحدة جديدة
        </h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
          جميع ملاحظاتك وقوائم مهامك تُحفظ مباشرة على متصفحك لتبقى سريعة ومتاحة لك في أي وقت دون اتصال.
        </p>
        <button
          type="button"
          onClick={onCreateNote}
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-medium text-white shadow-xs hover:bg-blue-700 active:scale-[0.98] transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>ملاحظة جديدة</span>
        </button>
      </main>
    );
  }

  const wordCount = countWords(note);
  const doneCount = note.checklist.filter((c) => c.completed).length;
  const totalCount = note.checklist.length;
  const progressPercent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const insertTextAtCursor = (snippet: string) => {
    if (note.isTrashed) return;
    const el = bodyRef.current;
    if (!el) {
      onUpdateNote(note.id, { body: `${note.body}${snippet}` });
      return;
    }
    const start = el.selectionStart ?? note.body.length;
    const end = el.selectionEnd ?? note.body.length;
    const nextBody = note.body.slice(0, start) + snippet + note.body.slice(end);
    onUpdateNote(note.id, { body: nextBody });
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleOpenTaskInput = () => {
    if (note.isTrashed) return;
    setShowTaskComposer(true);
    requestAnimationFrame(() => {
      newItemInputRef.current?.focus();
    });
  };

  const handleAddChecklistItem = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = newTaskText.trim();
    if (!trimmed || note.isTrashed) return;
    const newItem: ChecklistItem = {
      id: generateId('chk'),
      text: trimmed,
      completed: false,
    };
    onUpdateNote(note.id, { checklist: [...note.checklist, newItem] });
    setNewTaskText('');
    requestAnimationFrame(() => newItemInputRef.current?.focus());
  };

  const handleToggleChecklistItem = (itemId: string) => {
    if (note.isTrashed) return;
    const updated = note.checklist.map((item) =>
      item.id === itemId ? { ...item, completed: !item.completed } : item
    );
    onUpdateNote(note.id, { checklist: updated });
  };

  const handleChangeChecklistText = (itemId: string, text: string) => {
    if (note.isTrashed) return;
    const updated = note.checklist.map((item) =>
      item.id === itemId ? { ...item, text } : item
    );
    onUpdateNote(note.id, { checklist: updated });
  };

  const handleDeleteChecklistItem = (itemId: string) => {
    if (note.isTrashed) return;
    const updated = note.checklist.filter((item) => item.id !== itemId);
    onUpdateNote(note.id, { checklist: updated });
  };

  const handleInsertDate = () => {
    const today = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date());
    insertTextAtCursor(`${note.body && !note.body.endsWith('\n') ? '\n' : ''}${today}: `);
  };

  return (
    <main className="flex h-full flex-1 flex-col bg-white overflow-hidden">
      {/* Top toolbar */}
      <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-slate-200/80 px-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onBackMobile}
            className="flex min-h-[40px] items-center gap-1 rounded-xl px-2 text-sm font-medium text-blue-600 hover:bg-blue-50 md:hidden cursor-pointer whitespace-nowrap"
          >
            <ChevronRight className="h-5 w-5" />
            <span>الملاحظات</span>
          </button>

          {!note.isTrashed && (
            <div className="relative flex items-center">
              <FolderIcon className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-slate-400" />
              <select
                value={note.folderId ?? ''}
                onChange={(e) =>
                  onUpdateNote(note.id, { folderId: e.target.value || null })
                }
                aria-label="اختيار المجلد"
                className="h-9 max-w-[155px] truncate rounded-lg bg-[#F5F7FA] pr-8 pl-6 text-xs font-medium text-slate-700 hover:bg-slate-200/60 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-colors cursor-pointer sm:max-w-[190px]"
              >
                <option value="">بدون مجلد</option>
                {folders.map((folder) => (
                  <option key={folder.id} value={folder.id}>
                    {folder.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-1 shrink-0">
          {note.isTrashed ? (
            <>
              <button
                type="button"
                onClick={() => onRestoreNote(note.id)}
                className="flex min-h-[38px] items-center gap-1.5 rounded-xl bg-blue-600 px-3 text-xs font-medium text-white hover:bg-blue-700 transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>استعادة</span>
              </button>
              <button
                type="button"
                onClick={() => onDeletePermanently(note.id)}
                className="flex min-h-[38px] items-center gap-1.5 rounded-xl bg-red-50 px-3 text-xs font-medium text-red-600 hover:bg-red-100 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>حذف نهائي</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onTogglePin(note.id)}
                title={note.isPinned ? 'إلغاء التثبيت' : 'تثبيت في الأعلى'}
                aria-label={note.isPinned ? 'إلغاء التثبيت' : 'تثبيت الملاحظة'}
                className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors cursor-pointer ${
                  note.isPinned
                    ? 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Pin className="h-[18px] w-[18px]" />
              </button>

              <button
                type="button"
                onClick={() => onCopyNote(note)}
                title="نسخ النص"
                aria-label="نسخ نص الملاحظة"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <Copy className="h-[18px] w-[18px]" />
              </button>

              <button
                type="button"
                onClick={() => onDownloadTxt(note)}
                title="تنزيل كملف نصي"
                aria-label="تنزيل الملاحظة كملف نصي"
                className="hidden h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors sm:flex cursor-pointer"
              >
                <Download className="h-[18px] w-[18px]" />
              </button>

              <button
                type="button"
                onClick={() => onDuplicateNote(note.id)}
                title="إنشاء نسخة مطابقة"
                aria-label="إنشاء نسخة مطابقة"
                className="hidden h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors sm:flex cursor-pointer"
              >
                <CopyPlus className="h-[18px] w-[18px]" />
              </button>

              <button
                type="button"
                onClick={() => onToggleArchive(note.id)}
                title={note.isArchived ? 'إلغاء الأرشفة' : 'أرشفة الملاحظة'}
                aria-label={note.isArchived ? 'إلغاء الأرشفة' : 'أرشفة الملاحظة'}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
              >
                {note.isArchived ? (
                  <ArchiveRestore className="h-[18px] w-[18px] text-blue-600" />
                ) : (
                  <Archive className="h-[18px] w-[18px]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => onMoveToTrash(note.id)}
                title="نقل إلى سلة المهملات"
                aria-label="نقل الملاحظة إلى سلة المهملات"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
              >
                <Trash2 className="h-[18px] w-[18px]" />
              </button>
            </>
          )}
        </div>
      </header>

      {/* Trashtalk notice */}
      {note.isTrashed && (
        <div className="shrink-0 border-b border-slate-200/80 bg-slate-50 px-6 py-2.5 text-center text-xs text-slate-600">
          هذه الملاحظة موجودة في سلة المهملات. استعدها إذا أردت تعديلها مجدداً.
        </div>
      )}

      {/* Scrollable writing paper */}
      <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-10 sm:py-8">
        <div className="mx-auto max-w-3xl pb-12">
          {/* Quiet unboxed metadata line */}
          <div className="mb-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
            <span className="tabular-nums">{formatFullDateTime(note.updatedAt)}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {wordCount === 0
                ? 'فارغة'
                : wordCount === 1
                  ? 'كلمة واحدة'
                  : wordCount === 2
                    ? 'كلمتان'
                    : `${wordCount} كلمة`}
            </span>
            {!note.isTrashed && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-blue-600/80">محفوظة محلياً</span>
              </>
            )}
          </div>

          {/* Note title */}
          <textarea
            ref={titleRef}
            rows={1}
            readOnly={note.isTrashed}
            value={note.title}
            onChange={(e) => onUpdateNote(note.id, { title: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                bodyRef.current?.focus();
              }
            }}
            placeholder="عنوان الملاحظة"
            aria-label="عنوان الملاحظة"
            className="font-display w-full resize-none overflow-hidden bg-transparent text-2xl font-bold leading-snug text-slate-900 placeholder:text-slate-300 focus:outline-none sm:text-[28px]"
          />

          {/* Note body */}
          <textarea
            ref={bodyRef}
            readOnly={note.isTrashed}
            value={note.body}
            onChange={(e) => onUpdateNote(note.id, { body: e.target.value })}
            placeholder="اكتب أفكارك، معلوماتك، أو ملاحظاتك هنا..."
            aria-label="محتوى الملاحظة"
            className="mt-4 min-h-[180px] w-full resize-none overflow-hidden bg-transparent text-[16px] leading-[1.85] text-slate-800 placeholder:text-slate-300 focus:outline-none"
          />

          {/* Interactive checklist section */}
          {(note.checklist.length > 0 || showTaskComposer) && (
            <section className="mt-6 border-t border-slate-100 pt-5" aria-label="قائمة المهام">
              <div className="mb-3 flex items-center justify-between gap-4">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <CheckSquare className="h-4 w-4 text-blue-600" />
                  <span>قائمة المهام</span>
                </h2>
                {totalCount > 0 && (
                  <span className="text-xs text-slate-500 tabular-nums">
                    مكتمل {doneCount} من {totalCount}
                  </span>
                )}
              </div>

              {totalCount > 0 && (
                <div className="mb-4 h-1 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full bg-blue-600 transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              )}

              <ul className="space-y-1.5">
                {note.checklist.map((item) => (
                  <li
                    key={item.id}
                    className="group flex min-h-[44px] items-center gap-3 rounded-xl px-2 py-1 hover:bg-slate-50 transition-colors"
                  >
                    <button
                      type="button"
                      disabled={note.isTrashed}
                      onClick={() => handleToggleChecklistItem(item.id)}
                      aria-label={item.completed ? 'تحديد كغير مكتملة' : 'تحديد كمكتملة'}
                      aria-pressed={item.completed}
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-all cursor-pointer disabled:cursor-default ${
                        item.completed
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-300 bg-white hover:border-blue-400'
                      }`}
                    >
                      {item.completed && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                    </button>

                    <input
                      type="text"
                      readOnly={note.isTrashed}
                      value={item.text}
                      onChange={(e) => handleChangeChecklistText(item.id, e.target.value)}
                      className={`flex-1 bg-transparent text-[15px] leading-relaxed focus:outline-none ${
                        item.completed ? 'text-slate-400 line-through' : 'text-slate-800'
                      }`}
                    />

                    {!note.isTrashed && (
                      <button
                        type="button"
                        onClick={() => handleDeleteChecklistItem(item.id)}
                        aria-label="حذف المهمة"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-300 hover:bg-red-50 hover:text-red-500 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>

              {!note.isTrashed && (
                <form onSubmit={handleAddChecklistItem} className="mt-2.5 flex items-center gap-2 px-2">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-300 text-slate-400">
                    <Plus className="h-3.5 w-3.5" />
                  </div>
                  <input
                    ref={newItemInputRef}
                    type="text"
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    placeholder="أضف مهمة جديدة واضغط Enter..."
                    className="h-10 flex-1 bg-transparent text-[15px] text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                  {newTaskText.trim() && (
                    <button
                      type="submit"
                      className="min-h-[34px] rounded-lg bg-blue-600 px-3 text-xs font-medium text-white hover:bg-blue-700 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      إضافة
                    </button>
                  )}
                </form>
              )}
            </section>
          )}
        </div>
      </div>

      {/* Bottom quick-formatting bar (thumb zone on mobile, clean footer strip on desktop) */}
      {!note.isTrashed && (
        <div className="shrink-0 border-t border-slate-200/80 bg-[#F5F7FA]/85 backdrop-blur-sm px-3 py-2 pb-safe">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 overflow-x-auto [scrollbar-width:none]">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleOpenTaskInput}
                className="flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-blue-600 hover:bg-blue-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                <CheckSquare className="h-4 w-4 shrink-0" />
                <span>قائمة مهام</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  insertTextAtCursor(
                    `${note.body && !note.body.endsWith('\n') ? '\n' : ''}• `
                  )
                }
                className="flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-slate-600 hover:bg-white hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer"
              >
                <List className="h-4 w-4 shrink-0" />
                <span>نقطة</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  insertTextAtCursor(
                    `${note.body && !note.body.endsWith('\n') ? '\n' : ''}──────────\n`
                  )
                }
                className="flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-slate-600 hover:bg-white hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Minus className="h-4 w-4 shrink-0" />
                <span>فاصل</span>
              </button>

              <button
                type="button"
                onClick={handleInsertDate}
                className="flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-slate-600 hover:bg-white hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Calendar className="h-4 w-4 shrink-0" />
                <span>التاريخ</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onCreateNote}
              className="hidden min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-slate-500 hover:bg-white hover:text-blue-600 transition-colors whitespace-nowrap sm:flex cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>ملاحظة جديدة</span>
            </button>
          </div>
        </div>
      )}
    </main>
  );
};
