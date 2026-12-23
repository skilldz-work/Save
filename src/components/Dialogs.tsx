import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import type { NotesBackup, ToastMessage } from '../types';

interface FolderDialogProps {
  open: boolean;
  mode: 'create' | 'rename';
  initialName?: string;
  onClose: () => void;
  onSubmit: (name: string) => void;
}

export const FolderDialog: React.FC<FolderDialogProps> = ({
  open,
  mode,
  initialName = '',
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState(initialName);

  useEffect(() => {
    if (open) setName(initialName);
  }, [open, initialName]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="folder-dialog-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl border border-slate-200/80"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 id="folder-dialog-title" className="font-display text-lg font-bold text-slate-900">
            {mode === 'create' ? 'مجلد جديد' : 'إعادة تسمية المجلد'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4">
          <label htmlFor="folder-name-input" className="block text-xs font-medium text-slate-600 mb-1.5">
            اسم المجلد
          </label>
          <input
            id="folder-name-input"
            type="text"
            autoFocus
            maxLength={40}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="مثال: الدراسة، السفر، أفكار..."
            className="h-11 w-full rounded-xl bg-[#F5F7FA] px-3.5 text-sm text-slate-900 placeholder:text-slate-400 border border-slate-200 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
          />

          <div className="mt-5 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-xl px-4 text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="min-h-[40px] rounded-xl bg-blue-600 px-5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {mode === 'create' ? 'إنشاء' : 'حفظ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel,
  destructive = false,
  onClose,
  onConfirm,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl border border-slate-200/80"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="confirm-dialog-title" className="font-display text-lg font-bold text-slate-900">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-xl px-4 text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[40px] rounded-xl px-5 text-sm font-medium text-white transition-colors cursor-pointer ${
              destructive
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

interface ImportDialogProps {
  backup: NotesBackup | null;
  onClose: () => void;
  onMerge: () => void;
  onReplace: () => void;
}

export const ImportDialog: React.FC<ImportDialogProps> = ({
  backup,
  onClose,
  onMerge,
  onReplace,
}) => {
  if (!backup) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-dialog-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200/80"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="import-dialog-title" className="font-display text-lg font-bold text-slate-900">
          استيراد نسخة احتياطية
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          تم العثور على{' '}
          <strong className="font-semibold text-slate-900 tabular-nums">
            {backup.notes.length}
          </strong>{' '}
          ملاحظة و{' '}
          <strong className="font-semibold text-slate-900 tabular-nums">
            {backup.folders.length}
          </strong>{' '}
          مجلد في الملف. كيف تود استيرادها؟
        </p>

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={onMerge}
            className="min-h-[44px] w-full rounded-xl bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700 transition-colors cursor-pointer"
          >
            دمج مع الملاحظات الحالية
          </button>
          <button
            type="button"
            onClick={onReplace}
            className="min-h-[44px] w-full rounded-xl bg-slate-100 px-4 text-sm font-medium text-slate-800 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            استبدال جميع الملاحظات الحالية
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] w-full rounded-xl px-4 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
};

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed bottom-20 left-1/2 z-[60] flex w-full max-w-sm -translate-x-1/2 flex-col items-center gap-2 px-4 md:bottom-6"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="animate-fade-slide pointer-events-auto flex w-full items-center justify-between gap-3 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-lg"
        >
          <span className="flex items-center gap-2 min-w-0">
            {toast.type === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-400" />}
            {toast.type === 'error' && <XCircle className="h-4 w-4 shrink-0 text-red-400" />}
            {toast.type === 'info' && <Info className="h-4 w-4 shrink-0 text-blue-300" />}
            <span className="truncate">{toast.text}</span>
          </span>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="إغلاق التنبيه"
            className="shrink-0 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
