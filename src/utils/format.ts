import type { Note } from '../types';

export function formatRelativeDate(timestamp: number): string {
  const now = Date.now();
  const diffMs = now - timestamp;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 45) return 'الآن';
  if (diffMin < 60) {
    if (diffMin === 1) return 'منذ دقيقة';
    if (diffMin === 2) return 'منذ دقيقتين';
    return `منذ ${diffMin} دقيقة`;
  }
  if (diffHour < 24) {
    const date = new Date(timestamp);
    const today = new Date(now);
    const isSameDay =
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
    if (isSameDay) {
      return new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
        hour: 'numeric',
        minute: '2-digit',
      }).format(date);
    }
    return 'أمس';
  }
  if (diffDay === 1) return 'أمس';
  if (diffDay < 7) {
    return new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
      weekday: 'long',
    }).format(new Date(timestamp));
  }
  return new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
    day: 'numeric',
    month: 'short',
    year: new Date(timestamp).getFullYear() !== new Date(now).getFullYear() ? 'numeric' : undefined,
  }).format(new Date(timestamp));
}

export function formatFullDateTime(timestamp: number): string {
  return new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export function getNoteDisplayTitle(note: Note): string {
  const trimmed = note.title.trim();
  if (trimmed) return trimmed;
  const firstBodyLine = note.body
    .split('\n')
    .map((line) => line.trim())
    .find((line) => line.length > 0);
  if (firstBodyLine) {
    return firstBodyLine.length > 56 ? `${firstBodyLine.slice(0, 56)}…` : firstBodyLine;
  }
  if (note.checklist.length > 0 && note.checklist[0].text.trim()) {
    return note.checklist[0].text.trim();
  }
  return 'ملاحظة بدون عنوان';
}

export function getNotePreview(note: Note): string {
  const bodyClean = note.body
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .join(' ');

  if (bodyClean) {
    // If title was empty, skip duplicating the exact first line when body is short
    return bodyClean.length > 120 ? `${bodyClean.slice(0, 120)}…` : bodyClean;
  }
  if (note.checklist.length > 0) {
    const itemsText = note.checklist
      .map((i) => i.text.trim())
      .filter(Boolean)
      .slice(0, 3)
      .join(' · ');
    return itemsText || 'قائمة مهام فارغة';
  }
  return 'لا يوجد نص إضافي';
}

export function countWords(note: Note): number {
  const combined = [
    note.title,
    note.body,
    ...note.checklist.map((c) => c.text),
  ]
    .join(' ')
    .trim();

  if (!combined) return 0;
  return combined.split(/\s+/).filter(Boolean).length;
}

export function noteToPlainText(note: Note): string {
  const lines: string[] = [];
  if (note.title.trim()) {
    lines.push(note.title.trim());
    lines.push('');
  }
  if (note.body.trim()) {
    lines.push(note.body.trim());
    if (note.checklist.length > 0) lines.push('');
  }
  if (note.checklist.length > 0) {
    for (const item of note.checklist) {
      const mark = item.completed ? '[✓]' : '[ ]';
      lines.push(`${mark} ${item.text}`);
    }
  }
  return lines.join('\n').trim();
}

export function formatBytesArabic(bytes: number): string {
  if (bytes < 1024) return `${bytes} بايت`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} ك.ب`;
  return `${(kb / 1024).toFixed(2)} م.ب`;
}

export function sanitizeFilename(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, '_')
    .slice(0, 60);
  return cleaned || 'note';
}
