import React from 'react';
import {
  Archive,
  CheckSquare,
  Download,
  FileText,
  Folder as FolderIcon,
  FolderPlus,
  Pencil,
  Pin,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { Folder, SmartView } from '../types';
import { formatBytesArabic } from '../utils/format';

export interface SidebarCounts {
  all: number;
  pinned: number;
  tasks: number;
  archived: number;
  trash: number;
  byFolder: Record<string, number>;
}

interface SidebarProps {
  activeSmartView: SmartView | null;
  activeFolderId: string | null;
  folders: Folder[];
  counts: SidebarCounts;
  storageBytes: number;
  onSelectSmartView: (view: SmartView) => void;
  onSelectFolder: (folderId: string) => void;
  onCreateFolder: () => void;
  onRenameFolder: (folder: Folder) => void;
  onDeleteFolder: (folder: Folder) => void;
  onExportBackup: () => void;
  onTriggerImport: () => void;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSmartView,
  activeFolderId,
  folders,
  counts,
  storageBytes,
  onSelectSmartView,
  onSelectFolder,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  onExportBackup,
  onTriggerImport,
  onCloseMobile,
}) => {
  const smartItems: Array<{
    id: SmartView;
    label: string;
    count: number;
    icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'all', label: 'كل الملاحظات', count: counts.all, icon: FileText },
    { id: 'pinned', label: 'المثبتة', count: counts.pinned, icon: Pin },
    { id: 'tasks', label: 'قوائم المهام', count: counts.tasks, icon: CheckSquare },
    { id: 'archived', label: 'المؤرشفة', count: counts.archived, icon: Archive },
    { id: 'trash', label: 'سلة المهملات', count: counts.trash, icon: Trash2 },
  ];

  const handleSelectSmart = (view: SmartView) => {
    onSelectSmartView(view);
    onCloseMobile?.();
  };

  const handleSelectFolderClick = (id: string) => {
    onSelectFolder(id);
    onCloseMobile?.();
  };

  return (
    <aside className="flex h-full w-full flex-col bg-[#F5F7FA] border-l border-slate-200/80 select-none">
      {/* Brand header */}
      <div className="flex h-16 shrink-0 items-center justify-between px-5">
        <span className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap">
          مفكّرتي
        </span>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="إغلاق القائمة"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Scrollable navigation sections */}
      <div className="flex-1 overflow-y-auto px-3 pb-4">
        {/* Smart views */}
        <nav aria-label="الأقسام الرئيسية" className="space-y-0.5">
          {smartItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSmartView === item.id && activeFolderId === null;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSmart(item.id)}
                className={`group flex min-h-[42px] w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-slate-200/60 hover:text-slate-900'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      isActive ? 'text-white' : 'text-blue-600/85 group-hover:text-blue-600'
                    }`}
                  />
                  <span className="truncate whitespace-nowrap">{item.label}</span>
                </span>
                <span
                  className={`tabular-nums text-xs shrink-0 mr-2 ${
                    isActive ? 'text-blue-100' : 'text-slate-400'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Folders section */}
        <div className="mt-7">
          <div className="mb-1.5 flex items-center justify-between px-3">
            <h2 className="text-xs font-semibold text-slate-500">المجلدات</h2>
            <button
              type="button"
              onClick={onCreateFolder}
              title="إنشاء مجلد جديد"
              aria-label="إنشاء مجلد جديد"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
            >
              <FolderPlus className="h-[17px] w-[17px]" />
            </button>
          </div>

          {folders.length === 0 ? (
            <button
              type="button"
              onClick={onCreateFolder}
              className="flex w-full items-center gap-2 rounded-xl border border-dashed border-slate-300 px-3 py-3 text-xs font-medium text-slate-500 hover:border-blue-400 hover:text-blue-600 transition-colors cursor-pointer"
            >
              <FolderPlus className="h-4 w-4 shrink-0" />
              <span>أضف مجلدك الأول</span>
            </button>
          ) : (
            <div className="space-y-0.5">
              {folders.map((folder) => {
                const isActive = activeFolderId === folder.id;
                const count = counts.byFolder[folder.id] ?? 0;
                return (
                  <div
                    key={folder.id}
                    className={`group flex min-h-[42px] items-center rounded-xl transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-700 hover:bg-slate-200/60 hover:text-slate-900'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectFolderClick(folder.id)}
                      className="flex min-w-0 flex-1 items-center justify-between px-3 py-2 text-sm font-medium cursor-pointer"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <FolderIcon
                          className={`h-[18px] w-[18px] shrink-0 ${
                            isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-blue-600'
                          }`}
                        />
                        <span className="truncate whitespace-nowrap">{folder.name}</span>
                      </span>
                      <span
                        className={`tabular-nums text-xs shrink-0 mr-2 ${
                          isActive ? 'text-blue-600/80' : 'text-slate-400'
                        }`}
                      >
                        {count}
                      </span>
                    </button>

                    <div className="flex items-center pl-1.5 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => onRenameFolder(folder)}
                        title="إعادة تسمية"
                        aria-label={`إعادة تسمية مجلد ${folder.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white hover:text-blue-600 transition-colors cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteFolder(folder)}
                        title="حذف المجلد"
                        aria-label={`حذف مجلد ${folder.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Footer: quiet backup actions + local storage footprint */}
      <div className="shrink-0 border-t border-slate-200/80 px-4 py-3.5">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onExportBackup}
            className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-white px-2.5 text-xs font-medium text-slate-700 border border-slate-200/90 hover:border-blue-300 hover:text-blue-600 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span>تصدير</span>
          </button>
          <button
            type="button"
            onClick={onTriggerImport}
            className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-white px-2.5 text-xs font-medium text-slate-700 border border-slate-200/90 hover:border-blue-300 hover:text-blue-600 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5 shrink-0" />
            <span>استيراد</span>
          </button>
        </div>
        <p className="mt-2.5 text-center text-[11px] text-slate-400 tabular-nums">
          حفظ محلي على جهازك · {formatBytesArabic(storageBytes)}
        </p>
      </div>
    </aside>
  );
};
