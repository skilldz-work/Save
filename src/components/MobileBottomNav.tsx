import React from 'react';
import { FileText, Folder, Pin, Trash2 } from 'lucide-react';
import type { SmartView } from '../types';

interface MobileBottomNavProps {
  activeSmartView: SmartView | null;
  activeFolderId: string | null;
  onSelectSmartView: (view: SmartView) => void;
  onOpenFolders: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeSmartView,
  activeFolderId,
  onSelectSmartView,
  onOpenFolders,
}) => {
  const items: Array<{
    id: string;
    label: string;
    active: boolean;
    icon: React.FC<{ className?: string }>;
    onClick: () => void;
  }> = [
    {
      id: 'all',
      label: 'الملاحظات',
      active: activeSmartView === 'all' && activeFolderId === null,
      icon: FileText,
      onClick: () => onSelectSmartView('all'),
    },
    {
      id: 'pinned',
      label: 'المثبتة',
      active: activeSmartView === 'pinned' && activeFolderId === null,
      icon: Pin,
      onClick: () => onSelectSmartView('pinned'),
    },
    {
      id: 'folders',
      label: 'المجلدات',
      active: activeFolderId !== null,
      icon: Folder,
      onClick: onOpenFolders,
    },
    {
      id: 'trash',
      label: 'المهملات',
      active: activeSmartView === 'trash' && activeFolderId === null,
      icon: Trash2,
      onClick: () => onSelectSmartView('trash'),
    },
  ];

  return (
    <nav
      aria-label="التنقل السفلي"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200/90 bg-white/95 backdrop-blur-md pb-safe md:hidden"
    >
      <div className="grid h-16 grid-cols-4 items-center">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                item.active ? 'text-blue-600' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="h-[21px] w-[21px]" />
              <span className="text-[11px] font-medium leading-none">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
