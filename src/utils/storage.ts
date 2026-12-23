import type { Folder, Note, NotesBackup } from '../types';

const NOTES_KEY = 'mufakkirati_notes_v1';
const FOLDERS_KEY = 'mufakkirati_folders_v1';
const INITIALIZED_KEY = 'mufakkirati_initialized_v1';

export function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function getStarterFolders(): Folder[] {
  const now = Date.now();
  return [
    { id: 'folder_personal', name: 'شخصي', createdAt: now - 1000 * 60 * 60 * 24 * 5 },
    { id: 'folder_work', name: 'العمل والمشاريع', createdAt: now - 1000 * 60 * 60 * 24 * 4 },
    { id: 'folder_ideas', name: 'أفكار ومقالات', createdAt: now - 1000 * 60 * 60 * 24 * 3 },
  ];
}

function getStarterNotes(): Note[] {
  const now = Date.now();
  const min = 1000 * 60;
  const hour = min * 60;
  const day = hour * 24;

  return [
    {
      id: 'note_welcome',
      title: 'مرحباً بك في مفكّرتي',
      body:
        'مساحة هادئة وسريعة لحفظ أفكارك ومعلوماتك اليومية محلياً على متصفحك دون الحاجة لإنشاء حساب أو الاتصال بالإنترنت.\n\n• كل ما تكتبه يُحفظ تلقائياً وفورياً داخل جهازك.\n• يمكنك تنظيم الملاحظات داخل مجلدات وتثبيت المهم منها في الأعلى.\n• أضف قوائم مهام تفاعلية لمتابعة إنجازاتك اليومية.\n• يمكنك تصدير نسخة احتياطية بصيغة JSON واستيرادها متى شئت.',
      checklist: [
        { id: 'chk_1', text: 'جرّب إضافة ملاحظة جديدة من الزر الأزرق', completed: false },
        { id: 'chk_2', text: 'أنشئ مجلداً خاصاً بمشروعك أو دراستك', completed: false },
        { id: 'chk_3', text: 'ثبّت ملاحظتك المهمة لتبقى في أعلى القائمة', completed: true },
      ],
      folderId: 'folder_personal',
      isPinned: true,
      isArchived: false,
      isTrashed: false,
      createdAt: now - 2 * day,
      updatedAt: now - 18 * min,
    },
    {
      id: 'note_weekly_list',
      title: 'مشتريات الأسبوع',
      body: 'قائمة الأغراض الأساسية للمنزل قبل نهاية الأسبوع:',
      checklist: [
        { id: 'chk_w1', text: 'قهوة عربية وهيل', completed: true },
        { id: 'chk_w2', text: 'فواكه موسمية وخضار طازجة', completed: true },
        { id: 'chk_w3', text: 'خبز أسمر وزيت زيتون', completed: false },
        { id: 'chk_w4', text: 'حليب ولبن طازج', completed: false },
        { id: 'chk_w5', text: 'أوراق ملاحظات وأقلام حبر زرقاء', completed: false },
      ],
      folderId: 'folder_personal',
      isPinned: false,
      isArchived: false,
      isTrashed: false,
      createdAt: now - day,
      updatedAt: now - 2 * hour,
    },
    {
      id: 'note_project_plan',
      title: 'ملخص اجتماع إطلاق المشروع',
      body:
        'النقاط الأساسية التي تم الاتفاق عليها خلال الاجتماع الأخير:\n\n1. مراجعة التصميم النهائي للواجهة الرئيسية يوم الأحد.\n2. التأكد من سرعة التحميل وسلاسة التصفح على الهواتف الذكية.\n3. تجهيز قائمة الأسئلة الشائعة ودليل الاستخدام المختصر باللغة العربية.\n\nالخطوة القادمة: مشاركة النسخة الأولية مع الفريق لجمع الملاحظات وتحسين تجربة المستخدم.',
      checklist: [
        { id: 'chk_p1', text: 'تحديث خطة العمل الأسبوعية', completed: true },
        { id: 'chk_p2', text: 'إرسال العرض التقديمي للمراجعة', completed: false },
      ],
      folderId: 'folder_work',
      isPinned: true,
      isArchived: false,
      isTrashed: false,
      createdAt: now - 3 * day,
      updatedAt: now - 5 * hour,
    },
    {
      id: 'note_reading',
      title: 'كتب أرغب بقراءتها هذا العام',
      body:
        'مجموعة من الكتب المختارة لتطوير المهارات وبناء العادات الإيجابية:\n\n— العادات الذرية (جيمس كلير)\n— العمل العميق (كال نيوبورت)\n— تصميم الأشياء اليومية (دون نورمان)\n— البداية والنهاية (قراءة تاريخية مختارة)\n\nملاحظة: تخصيص 25 دقيقة يومياً للقراءة قبل النوم مع تدوين أبرز الأفكار هنا.',
      checklist: [],
      folderId: 'folder_ideas',
      isPinned: false,
      isArchived: false,
      isTrashed: false,
      createdAt: now - 6 * day,
      updatedAt: now - 2 * day,
    },
  ];
}

export interface LoadedWorkspace {
  notes: Note[];
  folders: Folder[];
}

export function loadWorkspace(): LoadedWorkspace {
  try {
    const initialized = localStorage.getItem(INITIALIZED_KEY);
    if (!initialized) {
      const folders = getStarterFolders();
      const notes = getStarterNotes();
      localStorage.setItem(FOLDERS_KEY, JSON.stringify(folders));
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
      localStorage.setItem(INITIALIZED_KEY, 'true');
      return { notes, folders };
    }

    const rawNotes = localStorage.getItem(NOTES_KEY);
    const rawFolders = localStorage.getItem(FOLDERS_KEY);

    const parsedNotes: unknown = rawNotes ? JSON.parse(rawNotes) : [];
    const parsedFolders: unknown = rawFolders ? JSON.parse(rawFolders) : [];

    const folders: Folder[] = Array.isArray(parsedFolders)
      ? parsedFolders.filter(
          (f): f is Folder =>
            typeof f === 'object' && f !== null && typeof f.id === 'string' && typeof f.name === 'string'
        )
      : [];

    const notes: Note[] = Array.isArray(parsedNotes)
      ? parsedNotes
          .filter(
            (n): n is Partial<Note> & { id: string } =>
              typeof n === 'object' && n !== null && typeof n.id === 'string'
          )
          .map((n) => ({
            id: n.id,
            title: typeof n.title === 'string' ? n.title : '',
            body: typeof n.body === 'string' ? n.body : '',
            checklist: Array.isArray(n.checklist)
              ? n.checklist.filter(
                  (c): c is { id: string; text: string; completed: boolean } =>
                    typeof c === 'object' &&
                    c !== null &&
                    typeof c.id === 'string' &&
                    typeof c.text === 'string' &&
                    typeof c.completed === 'boolean'
                )
              : [],
            folderId: typeof n.folderId === 'string' ? n.folderId : null,
            isPinned: Boolean(n.isPinned),
            isArchived: Boolean(n.isArchived),
            isTrashed: Boolean(n.isTrashed),
            createdAt: typeof n.createdAt === 'number' ? n.createdAt : Date.now(),
            updatedAt: typeof n.updatedAt === 'number' ? n.updatedAt : Date.now(),
          }))
      : [];

    return { notes, folders };
  } catch {
    return { notes: [], folders: [] };
  }
}

export function saveNotes(notes: Note[]): boolean {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    localStorage.setItem(INITIALIZED_KEY, 'true');
    return true;
  } catch {
    return false;
  }
}

export function saveFolders(folders: Folder[]): boolean {
  try {
    localStorage.setItem(FOLDERS_KEY, JSON.stringify(folders));
    localStorage.setItem(INITIALIZED_KEY, 'true');
    return true;
  } catch {
    return false;
  }
}

export function buildBackupPayload(notes: Note[], folders: Folder[]): NotesBackup {
  return {
    version: 1,
    exportedAt: Date.now(),
    folders,
    notes,
  };
}

export function parseBackupPayload(rawText: string): NotesBackup | null {
  try {
    const parsed: unknown = JSON.parse(rawText);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const obj = parsed as Record<string, unknown>;
    if (!Array.isArray(obj.notes)) return null;

    const folders: Folder[] = Array.isArray(obj.folders)
      ? obj.folders
          .filter(
            (f): f is Record<string, unknown> =>
              typeof f === 'object' && f !== null && typeof (f as Record<string, unknown>).name === 'string'
          )
          .map((f) => ({
            id: typeof f.id === 'string' && f.id.trim() ? f.id : generateId('folder'),
            name: String(f.name).trim(),
            createdAt: typeof f.createdAt === 'number' ? f.createdAt : Date.now(),
          }))
          .filter((f) => f.name.length > 0)
      : [];

    const notes: Note[] = obj.notes
      .filter((n): n is Record<string, unknown> => typeof n === 'object' && n !== null)
      .map((n) => ({
        id: typeof n.id === 'string' && n.id.trim() ? n.id : generateId('note'),
        title: typeof n.title === 'string' ? n.title : '',
        body: typeof n.body === 'string' ? n.body : '',
        checklist: Array.isArray(n.checklist)
          ? n.checklist
              .filter(
                (c): c is Record<string, unknown> =>
                  typeof c === 'object' && c !== null && typeof (c as Record<string, unknown>).text === 'string'
              )
              .map((c) => ({
                id: typeof c.id === 'string' ? c.id : generateId('chk'),
                text: String(c.text),
                completed: Boolean(c.completed),
              }))
          : [],
        folderId: typeof n.folderId === 'string' ? n.folderId : null,
        isPinned: Boolean(n.isPinned),
        isArchived: Boolean(n.isArchived),
        isTrashed: Boolean(n.isTrashed),
        createdAt: typeof n.createdAt === 'number' ? n.createdAt : Date.now(),
        updatedAt: typeof n.updatedAt === 'number' ? n.updatedAt : Date.now(),
      }));

    return {
      version: 1,
      exportedAt: typeof obj.exportedAt === 'number' ? obj.exportedAt : Date.now(),
      folders,
      notes,
    };
  } catch {
    return null;
  }
}

export function estimateStorageBytes(): number {
  try {
    const notesBytes = (localStorage.getItem(NOTES_KEY) ?? '').length * 2;
    const foldersBytes = (localStorage.getItem(FOLDERS_KEY) ?? '').length * 2;
    return notesBytes + foldersBytes;
  } catch {
    return 0;
  }
}
