import React, { useRef, useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import {
  Check,
  ChefHat,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FileText,
  GripVertical,
  ImagePlus,
  Layers,
  Megaphone,
  Moon,
  Palette,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  Shuffle,
  Store,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ArabicFont,
  Category,
  DisplayMode,
  EnglishFont,
  KitchenOrderStatus,
  Language,
  MenuDataset,
  MenuItem,
  PromoBannerMotion,
  PromoBannerPlacement,
  Promotion,
  PromotionFormat,
  RestaurantBranch,
  SubmittedOrder,
  ThemeId,
} from '../../types/menu';
import { THEME_CATALOG, t } from '../../utils/i18n';
import { buildCustomerUrl } from '../../utils/media';
import {
  buildStandaloneHtmlMenu,
  buildThemeTokensCss,
  triggerFileDownload,
} from '../../utils/themeKitExporter';
import {
  ARABIC_FONTS,
  DENSITY_MODES,
  ENGLISH_FONTS,
  FONT_SCALES,
  IMAGE_SHAPES,
  MOTION_OVERRIDES,
  RADIUS_STYLES,
  STUDIO_COLOR_SKINS,
  SURFACE_STYLES,
  generateShuffledSettings,
} from '../../utils/themePresets';
import { resolveThemeById } from '../../utils/themeEngine';
import { KitchenDisplayBoard } from './KitchenDisplayBoard';
import { DEFAULT_BRAND_LOGO_SVG, IMG_GRILL, IMG_HERO_FEAST } from '../../data/seedData';

type StudioTab = 'themes' | 'builder' | 'promos' | 'qr' | 'kds';

interface StudioSidebarProps {
  dataset: MenuDataset;
  lang: Language;
  orders: SubmittedOrder[];
  onUpdateDataset: (updater: (prev: MenuDataset) => MenuDataset) => void;
  onRestoreDemo: () => void;
  onResetMenu: () => void;
  onOpenCustomerMode: () => void;
  onTriggerPopupPreview: (promo: Promotion) => void;
  onUpdateOrderStatus: (orderNumber: string, status: KitchenOrderStatus) => void;
  onClearOrders: () => void;
  onOpenHallQrManager: () => void;
}

const SortableCategoryRow: React.FC<{
  category: Category;
  lang: Language;
  isSelected: boolean;
  onSelect: () => void;
  onUpdateName: (nameAr: string, nameEn: string) => void;
  onDelete: () => void;
  onAddSubcategory: () => void;
}> = ({
  category,
  lang,
  isSelected,
  onSelect,
  onUpdateName,
  onDelete,
  onAddSubcategory,
}) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: category.id,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };
  const isAr = lang === 'ar';

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-lg border p-2.5 transition ${
        isSelected
          ? 'border-amber-500/70 bg-amber-500/5'
          : 'border-stone-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
      }`}
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label="Drag category"
          className="cursor-grab touch-none text-stone-400 hover:text-stone-700 dark:hover:text-zinc-200"
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onSelect}
          className="min-w-0 flex-1 text-start text-xs font-bold truncate"
        >
          {isAr ? category.nameAr : category.nameEn}
        </button>

        <button
          type="button"
          onClick={onAddSubcategory}
          title={isAr ? 'إضافة قسم فرعي' : 'Add Subcategory'}
          className="inline-flex h-7 items-center gap-1 rounded px-1.5 text-[11px] text-stone-500 hover:bg-stone-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          <Plus className="h-3 w-3" />
        </button>

        <button
          type="button"
          onClick={onDelete}
          aria-label="Delete category"
          className="inline-flex h-7 w-7 items-center justify-center rounded text-stone-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {isSelected && (
        <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-stone-100 pt-2.5 dark:border-zinc-800">
          <input
            type="text"
            value={category.nameAr}
            onChange={(e) => onUpdateName(e.target.value, category.nameEn)}
            placeholder="الاسم بالعربية"
            className="rounded border border-stone-200 bg-stone-50 px-2 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-800"
          />
          <input
            type="text"
            value={category.nameEn}
            onChange={(e) => onUpdateName(category.nameAr, e.target.value)}
            placeholder="English Name"
            className="rounded border border-stone-200 bg-stone-50 px-2 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-800"
          />
        </div>
      )}
    </div>
  );
};

const SortableItemRow: React.FC<{
  item: MenuItem;
  lang: Language;
  expanded: boolean;
  onToggleExpand: () => void;
  onUpdate: (patch: Partial<MenuItem>) => void;
  onDelete: () => void;
}> = ({ item, lang, expanded, onToggleExpand, onUpdate, onDelete }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: item.id,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };
  const isAr = lang === 'ar';

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="rounded-lg border border-stone-200 bg-white p-2.5 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label="Drag item"
          className="cursor-grab touch-none text-stone-400 hover:text-stone-700 dark:hover:text-zinc-200"
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onToggleExpand}
          className="min-w-0 flex-1 text-start"
        >
          <p className="truncate text-xs font-semibold">
            {isAr ? item.nameAr : item.nameEn}
          </p>
          <p className="text-[11px] text-stone-500 tabular-nums dark:text-zinc-400">
            {item.price} {isAr ? 'ج.م' : 'EGP'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onUpdate({ isAvailable: !item.isAvailable })}
          className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
            item.isAvailable
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              : 'bg-stone-200 text-stone-600 dark:bg-zinc-800 dark:text-zinc-400'
          }`}
        >
          {item.isAvailable ? (isAr ? 'متاح' : 'On') : isAr ? 'مخفي' : 'Off'}
        </button>

        <button
          type="button"
          onClick={onDelete}
          aria-label="Delete item"
          className="inline-flex h-7 w-7 items-center justify-center rounded text-stone-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {expanded && (
        <div className="mt-3 space-y-2 border-t border-stone-100 pt-3 text-xs dark:border-zinc-800">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={item.nameAr}
              onChange={(e) => onUpdate({ nameAr: e.target.value })}
              placeholder="الاسم بالعربية"
              className="rounded border border-stone-200 bg-stone-50 px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
            />
            <input
              type="text"
              value={item.nameEn}
              onChange={(e) => onUpdate({ nameEn: e.target.value })}
              placeholder="English Name"
              className="rounded border border-stone-200 bg-stone-50 px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-0.5">
              <span className="text-[10px] text-stone-500">
                {isAr ? 'السعر' : 'Price'}
              </span>
              <input
                type="number"
                min={0}
                value={item.price}
                onChange={(e) => onUpdate({ price: Number(e.target.value) || 0 })}
                className="w-full rounded border border-stone-200 bg-stone-50 px-2 py-1 tabular-nums dark:border-zinc-700 dark:bg-zinc-800"
              />
            </label>
            <label className="space-y-0.5">
              <span className="text-[10px] text-stone-500">
                {isAr ? 'السعر قبل الخصم' : 'Original Price'}
              </span>
              <input
                type="number"
                min={0}
                value={item.originalPrice ?? ''}
                onChange={(e) =>
                  onUpdate({
                    originalPrice: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                placeholder="-"
                className="w-full rounded border border-stone-200 bg-stone-50 px-2 py-1 tabular-nums dark:border-zinc-700 dark:bg-zinc-800"
              />
            </label>
          </div>

          <textarea
            rows={2}
            value={isAr ? item.descriptionAr : item.descriptionEn}
            onChange={(e) =>
              onUpdate(
                isAr
                  ? { descriptionAr: e.target.value }
                  : { descriptionEn: e.target.value }
              )
            }
            placeholder={isAr ? 'وصف الصنف...' : 'Item description...'}
            className="w-full rounded border border-stone-200 bg-stone-50 px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
          />

          <div className="flex gap-1.5">
            <input
              type="url"
              value={item.imageUrl.startsWith('data:') ? '' : item.imageUrl}
              onChange={(e) => onUpdate({ imageUrl: e.target.value })}
              placeholder={isAr ? 'رابط صورة الصنف (أو ارفع صورة)' : 'Dish Image URL (or upload)'}
              className="min-w-0 flex-1 rounded border border-stone-200 bg-stone-50 px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
            />
            <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-stone-200 bg-stone-100 px-2 py-1.5 text-[11px] font-semibold hover:bg-stone-200 dark:border-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 whitespace-nowrap">
              <ImagePlus className="h-3.5 w-3.5" />
              <span>{isAr ? 'رفع' : 'Upload'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => onUpdate({ imageUrl: String(reader.result) });
                  reader.readAsDataURL(file);
                  e.target.value = '';
                }}
              />
            </label>
          </div>

          <input
            type="url"
            value={item.videoUrl ?? ''}
            onChange={(e) => onUpdate({ videoUrl: e.target.value })}
            placeholder={
              isAr
                ? 'رابط فيديو MP4 أو YouTube (اختياري)'
                : 'Video URL: MP4 / YouTube / Vimeo (optional)'
            }
            className="w-full rounded border border-stone-200 bg-stone-50 px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
          />
        </div>
      )}
    </div>
  );
};

export const StudioSidebar: React.FC<StudioSidebarProps> = ({
  dataset,
  lang,
  orders,
  onUpdateDataset,
  onRestoreDemo,
  onResetMenu,
  onOpenCustomerMode,
  onTriggerPopupPreview,
  onUpdateOrderStatus,
  onClearOrders,
  onOpenHallQrManager,
}) => {
  const copy = t(lang);
  const isAr = lang === 'ar';
  const [activeTab, setActiveTab] = useState<StudioTab>('themes');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    dataset.categories[0]?.id ?? ''
  );
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [importError, setImportError] = useState('');
  const [themeSearch, setThemeSearch] = useState('');

  const qrCanvasRef = useRef<HTMLDivElement>(null);
  const jsonFileInputRef = useRef<HTMLInputElement>(null);
  const pdfFileInputRef = useRef<HTMLInputElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const customerUrl = buildCustomerUrl(dataset.settings.activeTheme, lang, 'customer');

  const handleThemeSelect = (themeId: ThemeId) => {
    const meta = THEME_CATALOG.find((tMeta) => tMeta.id === themeId);
    onUpdateDataset((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        activeTheme: themeId,
        displayMode:
          meta?.layoutType === 'brochure-3d'
            ? '3d-flip'
            : prev.settings.displayMode === '3d-flip'
              ? 'animated'
              : prev.settings.displayMode,
        colorMode: meta?.recommendedMode ?? prev.settings.colorMode,
        arabicFont: meta?.arabicFont ?? prev.settings.arabicFont,
        englishFont: meta?.englishFont ?? prev.settings.englishFont,
        primaryColor: meta?.tokens['--color-primary'] ?? prev.settings.primaryColor,
        secondaryColor: meta?.tokens['--color-secondary'] ?? prev.settings.secondaryColor,
        accentColor: meta?.tokens['--color-accent'] ?? prev.settings.accentColor,
        baseBgColor: undefined,
        surfaceColor: undefined,
        borderColor: undefined,
        textColor: undefined,
        motionOverride: meta?.motionPreset,
      },
    }));
  };

  const handleCategoryDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    onUpdateDataset((prev) => {
      const oldIndex = prev.categories.findIndex((c) => c.id === active.id);
      const newIndex = prev.categories.findIndex((c) => c.id === over.id);
      if (oldIndex < 0 || newIndex < 0) return prev;
      return {
        ...prev,
        categories: arrayMove(prev.categories, oldIndex, newIndex),
      };
    });
  };

  const handleItemDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    onUpdateDataset((prev) => {
      const oldIndex = prev.items.findIndex((i) => i.id === active.id);
      const newIndex = prev.items.findIndex((i) => i.id === over.id);
      if (oldIndex < 0 || newIndex < 0) return prev;
      return {
        ...prev,
        items: arrayMove(prev.items, oldIndex, newIndex),
      };
    });
  };

  const handleAddCategory = () => {
    const id = `cat-${Date.now()}`;
    onUpdateDataset((prev) => ({
      ...prev,
      categories: [
        ...prev.categories,
        {
          id,
          nameAr: 'قسم جديد',
          nameEn: 'New Section',
          subcategories: [],
        },
      ],
    }));
    setSelectedCategoryId(id);
  };

  const handleAddItem = () => {
    const targetCatId = selectedCategoryId || dataset.categories[0]?.id;
    if (!targetCatId) return;
    const id = `item-${Date.now()}`;
    onUpdateDataset((prev) => ({
      ...prev,
      items: [
        {
          id,
          categoryId: targetCatId,
          nameAr: 'طبق جديد مميز',
          nameEn: 'Chef Special Dish',
          descriptionAr: 'وصف الطبق والمكونات الطازجة...',
          descriptionEn: 'Fresh seasonal ingredients prepared to order...',
          price: 150,
          imageUrl: IMG_GRILL,
          isAvailable: true,
        },
        ...prev.items,
      ],
    }));
    setExpandedItemId(id);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(dataset, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `soufra-menu-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as MenuDataset;
        if (!parsed.restaurant || !Array.isArray(parsed.categories) || !Array.isArray(parsed.items)) {
          setImportError(isAr ? 'ملف JSON غير صالح.' : 'Invalid menu JSON structure.');
          return;
        }
        setImportError('');
        onUpdateDataset(() => parsed);
      } catch {
        setImportError(isAr ? 'تعذر قراءة الملف.' : 'Failed to parse JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      onUpdateDataset((prev) => ({
        ...prev,
        restaurant: {
          ...prev.restaurant,
          pdfUrl: dataUrl,
          pdfFileName: file.name,
        },
      }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDownloadQr = () => {
    const canvas = qrCanvasRef.current?.querySelector('canvas');
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `soufra-qr-${dataset.settings.activeTheme}.png`;
    a.click();
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(customerUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  const currentCatItems = dataset.items.filter(
    (i) => !selectedCategoryId || i.categoryId === selectedCategoryId
  );

  return (
    <div className="flex h-full flex-col bg-stone-50 text-stone-900 dark:bg-zinc-900 dark:text-zinc-100">
      {/* Studio Tabs */}
      <div className="grid grid-cols-5 gap-1 border-b border-stone-200 bg-white p-1.5 dark:border-zinc-800 dark:bg-zinc-950">
        {[
          { id: 'themes' as const, label: copy.tabs.themes, icon: Palette },
          { id: 'builder' as const, label: copy.tabs.builder, icon: Layers },
          { id: 'promos' as const, label: copy.tabs.promos, icon: Megaphone },
          { id: 'qr' as const, label: copy.tabs.qrData, icon: QrCode },
          { id: 'kds' as const, label: copy.tabs.kds, icon: ChefHat },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          const pendingCount =
            tab.id === 'kds'
              ? orders.filter((o) => (o.status ?? 'preparing') === 'preparing').length
              : 0;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-[10px] font-semibold transition ${
                active
                  ? 'bg-stone-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'text-stone-600 hover:bg-stone-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="truncate max-w-full">{tab.label}</span>
              {pendingCount > 0 && (
                <span className="absolute top-1 end-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[9px] font-black text-white tabular-nums">
                  {pendingCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Scrollable Tab Content */}
      <div className="flex-1 space-y-5 overflow-y-auto p-4 studio-scroll">
        {activeTab === 'themes' && (
          <>
            {/* Theme Selector */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-stone-700 dark:text-zinc-300">
                  {copy.tabs.themes}
                </h3>
                <span className="text-[11px] font-semibold text-stone-400 tabular-nums">
                  {THEME_CATALOG.length}
                </span>
              </div>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 start-2.5 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
                <input
                  type="search"
                  value={themeSearch}
                  onChange={(e) => setThemeSearch(e.target.value)}
                  placeholder={copy.searchThemesPlaceholder}
                  className="w-full rounded-lg border border-stone-200 bg-white py-1.5 ps-8 pe-2.5 text-xs focus:border-stone-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
              <div className="max-h-72 space-y-2 overflow-y-auto pe-1 studio-scroll">
                {THEME_CATALOG.filter((theme) => {
                  if (!themeSearch.trim()) return true;
                  const q = themeSearch.trim().toLowerCase();
                  return `${theme.nameAr} ${theme.nameEn} ${theme.tagAr} ${theme.tagEn} ${theme.source ?? ''} ${theme.category}`
                    .toLowerCase()
                    .includes(q);
                }).map((theme) => {
                  const active = dataset.settings.activeTheme === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => handleThemeSelect(theme.id)}
                      className={`w-full rounded-xl border p-3 text-start transition ${
                        active
                          ? 'border-stone-900 bg-white shadow-xs dark:border-amber-400 dark:bg-zinc-950'
                          : 'border-stone-200 bg-white/70 hover:border-stone-300 dark:border-zinc-800 dark:bg-zinc-950/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-bold">
                          {isAr ? theme.nameAr : theme.nameEn}
                        </span>
                        <div className="flex shrink-0 items-center gap-1">
                          <span
                            className="h-2.5 w-2.5 rounded-full border border-black/10"
                            style={{ backgroundColor: theme.tokens['--color-primary'] }}
                          />
                          <span
                            className="h-2.5 w-2.5 rounded-full border border-black/10"
                            style={{ backgroundColor: theme.tokens['--color-secondary'] }}
                          />
                          <span
                            className="h-2.5 w-2.5 rounded-full border border-black/10"
                            style={{ backgroundColor: theme.tokens['--color-accent'] }}
                          />
                        </div>
                      </div>
                      <p className="mt-1 text-[10px] font-medium text-stone-400 dark:text-zinc-500">
                        {isAr ? theme.tagAr : theme.tagEn}
                        {theme.source ? ` · ${theme.source}` : ''}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-stone-500 dark:text-zinc-400">
                        {isAr ? theme.summaryAr : theme.summaryEn}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Display & Animation Mode */}
            <section className="space-y-2 border-t border-stone-200 pt-4 dark:border-zinc-800">
              <h3 className="text-xs font-bold text-stone-700 dark:text-zinc-300">
                {copy.displayModes.label}
              </h3>
              <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-stone-200/70 p-1 dark:bg-zinc-800">
                {(
                  [
                    { id: 'static', label: copy.displayModes.static },
                    { id: 'animated', label: copy.displayModes.animated },
                    { id: '3d-flip', label: copy.displayModes.flip3d },
                  ] as Array<{ id: DisplayMode; label: string }>
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() =>
                      onUpdateDataset((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, displayMode: mode.id },
                      }))
                    }
                    className={`rounded-md px-2 py-1.5 text-[11px] font-semibold transition whitespace-nowrap ${
                      dataset.settings.displayMode === mode.id
                        ? 'bg-white text-stone-900 shadow-xs dark:bg-zinc-950 dark:text-white'
                        : 'text-stone-600 dark:text-zinc-400'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Infinite Look Multiplier: Skins + Surface + Radius + Image + Fonts */}
            <section className="space-y-3.5 border-t border-stone-200 pt-4 dark:border-zinc-800">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-stone-800 dark:text-zinc-200">
                  {copy.studioPresetsTitle}
                </p>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateDataset((prev) => ({
                        ...prev,
                        settings: generateShuffledSettings(prev.settings),
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold text-white"
                    style={{ backgroundColor: 'var(--primary-color)' }}
                  >
                    <Shuffle className="h-3 w-3" />
                    <span>{copy.shuffleStyle}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const baseTheme = resolveThemeById(dataset.settings.activeTheme);
                      onUpdateDataset((prev) => ({
                        ...prev,
                        settings: {
                          ...prev.settings,
                          colorMode: baseTheme.recommendedMode,
                          arabicFont: baseTheme.arabicFont,
                          englishFont: baseTheme.englishFont,
                          primaryColor: baseTheme.tokens['--color-primary'],
                          secondaryColor: baseTheme.tokens['--color-secondary'],
                          accentColor: baseTheme.tokens['--color-accent'],
                          baseBgColor: undefined,
                          surfaceColor: undefined,
                          borderColor: undefined,
                          textColor: undefined,
                          radiusStyle: undefined,
                          surfaceStyle: undefined,
                          fontScale: undefined,
                          imageShape: undefined,
                          densityMode: undefined,
                          motionOverride: undefined,
                        },
                      }));
                    }}
                    title={copy.resetThemeDefaults}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-stone-200 bg-white text-stone-600 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {/* 16 Instant Palette Skins */}
              <div className="grid grid-cols-4 gap-1.5">
                {STUDIO_COLOR_SKINS.map((skin) => (
                  <button
                    key={skin.id}
                    type="button"
                    onClick={() =>
                      onUpdateDataset((prev) => ({
                        ...prev,
                        settings: {
                          ...prev.settings,
                          colorMode: skin.mode,
                          baseBgColor: skin.base100,
                          surfaceColor: skin.base200,
                          borderColor: skin.base300,
                          textColor: skin.baseContent,
                          primaryColor: skin.primary,
                          secondaryColor: skin.secondary,
                          accentColor: skin.accent,
                        },
                      }))
                    }
                    title={isAr ? skin.nameAr : skin.nameEn}
                    className="group rounded-lg border border-stone-200 p-1.5 text-center transition hover:border-amber-500 dark:border-zinc-800"
                    style={{ backgroundColor: skin.base100, color: skin.baseContent }}
                  >
                    <div className="flex items-center justify-center gap-0.5">
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: skin.primary }} />
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: skin.secondary }} />
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: skin.accent }} />
                    </div>
                    <p className="mt-1 truncate text-[9px] font-bold">
                      {isAr ? skin.nameAr.split(' ')[0] : skin.nameEn.split(' ')[0]}
                    </p>
                  </button>
                ))}
              </div>

              {/* Day / Night Mode */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDataset((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        colorMode: 'light',
                        baseBgColor: undefined,
                        surfaceColor: undefined,
                        borderColor: undefined,
                        textColor: undefined,
                      },
                    }))
                  }
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-semibold transition ${
                    dataset.settings.colorMode === 'light'
                      ? 'border-stone-900 bg-white text-stone-900'
                      : 'border-stone-200 text-stone-500 dark:border-zinc-800 dark:text-zinc-400'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" />
                  <span>{copy.dayMode}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDataset((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        colorMode: 'dark',
                        baseBgColor: undefined,
                        surfaceColor: undefined,
                        borderColor: undefined,
                        textColor: undefined,
                      },
                    }))
                  }
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-semibold transition ${
                    dataset.settings.colorMode === 'dark'
                      ? 'border-amber-400 bg-zinc-950 text-white'
                      : 'border-stone-200 text-stone-500 dark:border-zinc-800 dark:text-zinc-400'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  <span>{copy.nightMode}</span>
                </button>
              </div>

              {/* Primary / Secondary / Accent Colors */}
              <div>
                <p className="mb-1.5 text-xs font-bold text-stone-700 dark:text-zinc-300">
                  {copy.colorsLabel}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { key: 'primaryColor', label: copy.primary },
                      { key: 'secondaryColor', label: copy.secondary },
                      { key: 'accentColor', label: copy.accent },
                    ] as const
                  ).map((c) => (
                    <label
                      key={c.key}
                      className="flex flex-col items-center gap-1 rounded-lg border border-stone-200 bg-white p-2 text-[11px] dark:border-zinc-800 dark:bg-zinc-950"
                    >
                      <input
                        type="color"
                        value={dataset.settings[c.key]}
                        onChange={(e) =>
                          onUpdateDataset((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, [c.key]: e.target.value },
                          }))
                        }
                        className="h-7 w-full cursor-pointer rounded border-0 bg-transparent"
                      />
                      <span>{c.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Canvas / Surface / Ink Text Colors */}
              <div>
                <p className="mb-1.5 text-xs font-bold text-stone-700 dark:text-zinc-300">
                  {copy.surfaceColorsLabel}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      {
                        key: 'baseBgColor',
                        label: copy.baseBgLabel,
                        fallback: resolveThemeById(dataset.settings.activeTheme).tokens['--color-base-100'],
                      },
                      {
                        key: 'surfaceColor',
                        label: copy.surfaceCardLabel,
                        fallback: resolveThemeById(dataset.settings.activeTheme).tokens['--color-base-200'],
                      },
                      {
                        key: 'textColor',
                        label: copy.textColorLabel,
                        fallback: resolveThemeById(dataset.settings.activeTheme).tokens['--color-base-content'],
                      },
                    ] as const
                  ).map((c) => (
                    <label
                      key={c.key}
                      className="flex flex-col items-center gap-1 rounded-lg border border-stone-200 bg-white p-2 text-[11px] dark:border-zinc-800 dark:bg-zinc-950"
                    >
                      <input
                        type="color"
                        value={dataset.settings[c.key] || c.fallback}
                        onChange={(e) =>
                          onUpdateDataset((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, [c.key]: e.target.value },
                          }))
                        }
                        className="h-6 w-full cursor-pointer rounded border-0 bg-transparent"
                      />
                      <span>{c.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Radius & Surface Treatment */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold text-stone-700 dark:text-zinc-300">
                  {copy.radiusStyleLabel}
                </p>
                <div className="grid grid-cols-4 gap-1">
                  {RADIUS_STYLES.map((r) => {
                    const active = dataset.settings.radiusStyle === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() =>
                          onUpdateDataset((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, radiusStyle: r.id },
                          }))
                        }
                        className={`rounded-md border py-1 text-[10px] font-bold transition ${
                          active
                            ? 'border-stone-900 bg-stone-900 text-white dark:border-amber-400 dark:bg-amber-500 dark:text-black'
                            : 'border-stone-200 bg-white text-stone-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
                        }`}
                      >
                        {isAr ? r.labelAr : r.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-bold text-stone-700 dark:text-zinc-300">
                  {copy.surfaceStyleLabel}
                </p>
                <div className="grid grid-cols-4 gap-1">
                  {SURFACE_STYLES.map((s) => {
                    const active = (dataset.settings.surfaceStyle ?? 'bordered') === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() =>
                          onUpdateDataset((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, surfaceStyle: s.id },
                          }))
                        }
                        className={`rounded-md border py-1 text-[10px] font-bold transition ${
                          active
                            ? 'border-stone-900 bg-stone-900 text-white dark:border-amber-400 dark:bg-amber-500 dark:text-black'
                            : 'border-stone-200 bg-white text-stone-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
                        }`}
                      >
                        {isAr ? s.labelAr : s.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dish Image Shape */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold text-stone-700 dark:text-zinc-300">
                  {copy.imageShapeLabel}
                </p>
                <div className="grid grid-cols-4 gap-1">
                  {IMAGE_SHAPES.map((imgOpt) => {
                    const active = (dataset.settings.imageShape ?? 'default') === imgOpt.id;
                    return (
                      <button
                        key={imgOpt.id}
                        type="button"
                        onClick={() =>
                          onUpdateDataset((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, imageShape: imgOpt.id },
                          }))
                        }
                        className={`rounded-md border py-1 text-[10px] font-bold transition ${
                          active
                            ? 'border-stone-900 bg-stone-900 text-white dark:border-amber-400 dark:bg-amber-500 dark:text-black'
                            : 'border-stone-200 bg-white text-stone-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
                        }`}
                      >
                        {isAr ? imgOpt.labelAr : imgOpt.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Font Scale & Spacing Density */}
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-stone-500 dark:text-zinc-400">
                    {copy.fontScaleLabel}
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    {FONT_SCALES.map((fs) => {
                      const active = (dataset.settings.fontScale ?? 'md') === fs.id;
                      return (
                        <button
                          key={fs.id}
                          type="button"
                          onClick={() =>
                            onUpdateDataset((prev) => ({
                              ...prev,
                              settings: { ...prev.settings, fontScale: fs.id },
                            }))
                          }
                          className={`rounded border py-1 text-[10px] font-bold ${
                            active
                              ? 'border-stone-900 bg-stone-900 text-white dark:border-amber-400 dark:bg-amber-500 dark:text-black'
                              : 'border-stone-200 bg-white text-stone-600 dark:border-zinc-800 dark:bg-zinc-950'
                          }`}
                        >
                          {isAr ? fs.labelAr : fs.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-stone-500 dark:text-zinc-400">
                    {copy.densityLabel}
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    {DENSITY_MODES.map((dm) => {
                      const active = (dataset.settings.densityMode ?? 'comfortable') === dm.id;
                      return (
                        <button
                          key={dm.id}
                          type="button"
                          onClick={() =>
                            onUpdateDataset((prev) => ({
                              ...prev,
                              settings: { ...prev.settings, densityMode: dm.id },
                            }))
                          }
                          className={`rounded border py-1 text-[10px] font-bold ${
                            active
                              ? 'border-stone-900 bg-stone-900 text-white dark:border-amber-400 dark:bg-amber-500 dark:text-black'
                              : 'border-stone-200 bg-white text-stone-600 dark:border-zinc-800 dark:bg-zinc-950'
                          }`}
                        >
                          {isAr ? dm.labelAr : dm.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Magic UI Motion Override */}
              <label className="block space-y-1">
                <span className="text-[11px] font-bold text-stone-700 dark:text-zinc-300">
                  {copy.motionPresetLabel}
                </span>
                <select
                  value={
                    dataset.settings.motionOverride ??
                    resolveThemeById(dataset.settings.activeTheme).motionPreset
                  }
                  onChange={(e) =>
                    onUpdateDataset((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        motionOverride: e.target.value as typeof prev.settings.motionOverride,
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                >
                  {MOTION_OVERRIDES.map((m) => (
                    <option key={m.id} value={m.id}>
                      {isAr ? m.labelAr : m.labelEn}
                    </option>
                  ))}
                </select>
              </label>
            </section>

            {/* Google Fonts */}
            <section className="grid grid-cols-2 gap-2.5 border-t border-stone-200 pt-4 dark:border-zinc-800">
              <label className="space-y-1">
                <span className="text-[11px] font-bold text-stone-700 dark:text-zinc-300">
                  {copy.arabicFontLabel}
                </span>
                <select
                  value={dataset.settings.arabicFont}
                  onChange={(e) =>
                    onUpdateDataset((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        arabicFont: e.target.value as ArabicFont,
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                >
                  {ARABIC_FONTS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[11px] font-bold text-stone-700 dark:text-zinc-300">
                  {copy.englishFontLabel}
                </span>
                <select
                  value={dataset.settings.englishFont}
                  onChange={(e) =>
                    onUpdateDataset((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        englishFont: e.target.value as EnglishFont,
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                >
                  {ENGLISH_FONTS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </label>
            </section>

            {/* Restaurant Info */}
            <section className="space-y-2 border-t border-stone-200 pt-4 text-xs dark:border-zinc-800">
              <h3 className="font-bold text-stone-700 dark:text-zinc-300">
                {copy.restaurantInfo}
              </h3>
              <input
                type="text"
                value={dataset.restaurant.nameAr}
                onChange={(e) =>
                  onUpdateDataset((prev) => ({
                    ...prev,
                    restaurant: { ...prev.restaurant, nameAr: e.target.value },
                  }))
                }
                placeholder="اسم المطعم بالعربية"
                className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 dark:border-zinc-700 dark:bg-zinc-950"
              />
              <input
                type="text"
                value={dataset.restaurant.nameEn}
                onChange={(e) =>
                  onUpdateDataset((prev) => ({
                    ...prev,
                    restaurant: { ...prev.restaurant, nameEn: e.target.value },
                  }))
                }
                placeholder="Restaurant Name (English)"
                className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 dark:border-zinc-700 dark:bg-zinc-950"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={dataset.restaurant.phone}
                  onChange={(e) =>
                    onUpdateDataset((prev) => ({
                      ...prev,
                      restaurant: { ...prev.restaurant, phone: e.target.value },
                    }))
                  }
                  placeholder="Phone"
                  className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 tabular-nums dark:border-zinc-700 dark:bg-zinc-950"
                />
                <input
                  type="text"
                  value={dataset.restaurant.whatsapp}
                  onChange={(e) =>
                    onUpdateDataset((prev) => ({
                      ...prev,
                      restaurant: { ...prev.restaurant, whatsapp: e.target.value },
                    }))
                  }
                  placeholder="WhatsApp (2010...)"
                  className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 tabular-nums dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
              <div className="space-y-2 pt-1">
                <div className="flex items-center gap-2">
                  <img
                    src={dataset.restaurant.logoUrl || DEFAULT_BRAND_LOGO_SVG}
                    alt="Brand Logo"
                    className="h-10 w-10 shrink-0 rounded-lg border border-stone-200 object-cover dark:border-zinc-700"
                  />
                  <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-[11px] font-semibold hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-950">
                    <ImagePlus className="h-3.5 w-3.5" />
                    <span>{isAr ? 'رفع لوجو المطعم (يظهر بالـ QR)' : 'Upload Logo (QR & Header)'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () =>
                          onUpdateDataset((prev) => ({
                            ...prev,
                            restaurant: { ...prev.restaurant, logoUrl: String(reader.result) },
                          }));
                        reader.readAsDataURL(file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>

                <label className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-[11px] font-semibold hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-950">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>{isAr ? 'رفع صورة غلاف البراند' : 'Upload Brand Cover Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () =>
                        onUpdateDataset((prev) => ({
                          ...prev,
                          restaurant: {
                            ...prev.restaurant,
                            coverImageUrl: String(reader.result),
                          },
                        }));
                      reader.readAsDataURL(file);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="url"
                  value={dataset.restaurant.social.facebook ?? ''}
                  onChange={(e) =>
                    onUpdateDataset((prev) => ({
                      ...prev,
                      restaurant: {
                        ...prev.restaurant,
                        social: { ...prev.restaurant.social, facebook: e.target.value },
                      },
                    }))
                  }
                  placeholder="Facebook URL"
                  className="rounded-lg border border-stone-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-950"
                />
                <input
                  type="url"
                  value={dataset.restaurant.social.instagram ?? ''}
                  onChange={(e) =>
                    onUpdateDataset((prev) => ({
                      ...prev,
                      restaurant: {
                        ...prev.restaurant,
                        social: { ...prev.restaurant.social, instagram: e.target.value },
                      },
                    }))
                  }
                  placeholder="Instagram URL"
                  className="rounded-lg border border-stone-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
            </section>

            {/* Multi-Branch & Delivery Zones */}
            <section className="space-y-2.5 border-t border-stone-200 pt-4 text-xs dark:border-zinc-800">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 font-bold text-stone-700 dark:text-zinc-300">
                  <Store className="h-3.5 w-3.5" />
                  <span>{isAr ? 'الفروع ومناطق التوصيل' : 'Branches & Delivery Zones'}</span>
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    const newBranch: RestaurantBranch = {
                      id: `branch-${Date.now()}`,
                      nameAr: 'فرع جديد',
                      nameEn: 'New Branch',
                      addressAr: 'العنوان بالتفصيل',
                      addressEn: 'Branch Street Address',
                      phone: dataset.restaurant.phone,
                      whatsapp: dataset.restaurant.whatsapp,
                      hoursAr: '١٠ ص – ١٢ ص',
                      hoursEn: '10 AM – 12 AM',
                      isOpen: true,
                      deliveryZones: [
                        {
                          id: `z-${Date.now()}`,
                          nameAr: 'نطاق قريب',
                          nameEn: 'Local Zone',
                          fee: 25,
                          estimatedMinutes: 30,
                        },
                      ],
                    };
                    onUpdateDataset((prev) => ({
                      ...prev,
                      branches: [...(prev.branches ?? []), newBranch],
                      activeBranchId: prev.activeBranchId ?? newBranch.id,
                    }));
                  }}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-white"
                  style={{ backgroundColor: 'var(--primary-color)' }}
                >
                  <Plus className="h-3 w-3" />
                  <span>{isAr ? 'فرع' : 'Add'}</span>
                </button>
              </div>

              <div className="space-y-2">
                {(dataset.branches ?? []).map((branch) => (
                  <div
                    key={branch.id}
                    className="space-y-2 rounded-xl border border-stone-200 bg-white p-2.5 dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <input
                        type="text"
                        value={isAr ? branch.nameAr : branch.nameEn}
                        onChange={(e) =>
                          onUpdateDataset((prev) => ({
                            ...prev,
                            branches: (prev.branches ?? []).map((b) =>
                              b.id === branch.id
                                ? isAr
                                  ? { ...b, nameAr: e.target.value }
                                  : { ...b, nameEn: e.target.value }
                                : b
                            ),
                          }))
                        }
                        className="min-w-0 flex-1 rounded border border-stone-200 bg-stone-50 px-2 py-1 text-[11px] font-bold dark:border-zinc-700 dark:bg-zinc-900"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateDataset((prev) => ({
                            ...prev,
                            branches: (prev.branches ?? []).map((b) =>
                              b.id === branch.id ? { ...b, isOpen: !b.isOpen } : b
                            ),
                          }))
                        }
                        className={`rounded px-2 py-1 text-[10px] font-semibold ${
                          branch.isOpen
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-stone-200 text-stone-600 dark:bg-zinc-800'
                        }`}
                      >
                        {branch.isOpen ? (isAr ? 'مفتوح' : 'Open') : isAr ? 'مغلق' : 'Closed'}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        value={branch.whatsapp}
                        onChange={(e) =>
                          onUpdateDataset((prev) => ({
                            ...prev,
                            branches: (prev.branches ?? []).map((b) =>
                              b.id === branch.id ? { ...b, whatsapp: e.target.value } : b
                            ),
                          }))
                        }
                        placeholder="WhatsApp"
                        className="rounded border border-stone-200 bg-stone-50 px-2 py-1 text-[11px] tabular-nums dark:border-zinc-700 dark:bg-zinc-900"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateDataset((prev) => ({
                            ...prev,
                            branches: (prev.branches ?? []).map((b) =>
                              b.id === branch.id
                                ? {
                                    ...b,
                                    deliveryZones: [
                                      ...b.deliveryZones,
                                      {
                                        id: `z-${Date.now()}`,
                                        nameAr: 'منطقة جديدة',
                                        nameEn: 'New Zone',
                                        fee: 35,
                                        estimatedMinutes: 35,
                                      },
                                    ],
                                  }
                                : b
                            ),
                          }))
                        }
                        className="rounded border border-stone-200 bg-stone-50 px-2 py-1 text-[11px] font-semibold hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900"
                      >
                        + {isAr ? 'منطقة توصيل' : 'Add Zone'}
                      </button>
                    </div>

                    <div className="space-y-1">
                      {branch.deliveryZones.map((zone) => (
                        <div key={zone.id} className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={isAr ? zone.nameAr : zone.nameEn}
                            onChange={(e) =>
                              onUpdateDataset((prev) => ({
                                ...prev,
                                branches: (prev.branches ?? []).map((b) =>
                                  b.id === branch.id
                                    ? {
                                        ...b,
                                        deliveryZones: b.deliveryZones.map((z) =>
                                          z.id === zone.id
                                            ? isAr
                                              ? { ...z, nameAr: e.target.value }
                                              : { ...z, nameEn: e.target.value }
                                            : z
                                        ),
                                      }
                                    : b
                                ),
                              }))
                            }
                            className="min-w-0 flex-1 rounded border border-stone-200 bg-stone-50 px-2 py-0.5 text-[11px] dark:border-zinc-700 dark:bg-zinc-900"
                          />
                          <input
                            type="number"
                            min={0}
                            value={zone.fee}
                            onChange={(e) =>
                              onUpdateDataset((prev) => ({
                                ...prev,
                                branches: (prev.branches ?? []).map((b) =>
                                  b.id === branch.id
                                    ? {
                                        ...b,
                                        deliveryZones: b.deliveryZones.map((z) =>
                                          z.id === zone.id
                                            ? { ...z, fee: Number(e.target.value) || 0 }
                                            : z
                                        ),
                                      }
                                    : b
                                ),
                              }))
                            }
                            className="w-14 rounded border border-stone-200 bg-stone-50 px-1.5 py-0.5 text-center text-[11px] tabular-nums dark:border-zinc-700 dark:bg-zinc-900"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateDataset((prev) => ({
                                ...prev,
                                branches: (prev.branches ?? []).map((b) =>
                                  b.id === branch.id
                                    ? {
                                        ...b,
                                        deliveryZones: b.deliveryZones.filter(
                                          (z) => z.id !== zone.id
                                        ),
                                      }
                                    : b
                                ),
                              }))
                            }
                            className="text-stone-400 hover:text-rose-600"
                            aria-label="Remove zone"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {activeTab === 'builder' && (
          <>
            {/* Drag & Drop Categories */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-stone-700 dark:text-zinc-300">
                  {copy.categoriesLabel}
                </h3>
                <button
                  type="button"
                  onClick={handleAddCategory}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold text-white"
                  style={{ backgroundColor: 'var(--primary-color)' }}
                >
                  <Plus className="h-3 w-3" />
                  <span>{copy.addCategory}</span>
                </button>
              </div>

              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleCategoryDragEnd}
              >
                <SortableContext
                  items={dataset.categories.map((c) => c.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-1.5">
                    {dataset.categories.map((cat) => (
                      <SortableCategoryRow
                        key={cat.id}
                        category={cat}
                        lang={lang}
                        isSelected={selectedCategoryId === cat.id}
                        onSelect={() => setSelectedCategoryId(cat.id)}
                        onUpdateName={(nameAr, nameEn) =>
                          onUpdateDataset((prev) => ({
                            ...prev,
                            categories: prev.categories.map((c) =>
                              c.id === cat.id ? { ...c, nameAr, nameEn } : c
                            ),
                          }))
                        }
                        onAddSubcategory={() =>
                          onUpdateDataset((prev) => ({
                            ...prev,
                            categories: prev.categories.map((c) =>
                              c.id === cat.id
                                ? {
                                    ...c,
                                    subcategories: [
                                      ...c.subcategories,
                                      {
                                        id: `sub-${Date.now()}`,
                                        nameAr: 'فرعي جديد',
                                        nameEn: 'Subcategory',
                                      },
                                    ],
                                  }
                                : c
                            ),
                          }))
                        }
                        onDelete={() =>
                          onUpdateDataset((prev) => ({
                            ...prev,
                            categories: prev.categories.filter((c) => c.id !== cat.id),
                            items: prev.items.filter((i) => i.categoryId !== cat.id),
                          }))
                        }
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            </section>

            {/* Drag & Drop Menu Items */}
            <section className="space-y-2.5 border-t border-stone-200 pt-4 dark:border-zinc-800">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-stone-700 dark:text-zinc-300">
                  {copy.itemsLabel}
                </h3>
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold text-white"
                  style={{ backgroundColor: 'var(--primary-color)' }}
                >
                  <Plus className="h-3 w-3" />
                  <span>{copy.addItem}</span>
                </button>
              </div>

              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleItemDragEnd}
              >
                <SortableContext
                  items={currentCatItems.map((i) => i.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2">
                    {currentCatItems.map((item) => (
                      <SortableItemRow
                        key={item.id}
                        item={item}
                        lang={lang}
                        expanded={expandedItemId === item.id}
                        onToggleExpand={() =>
                          setExpandedItemId((prev) => (prev === item.id ? null : item.id))
                        }
                        onUpdate={(patch) =>
                          onUpdateDataset((prev) => ({
                            ...prev,
                            items: prev.items.map((it) =>
                              it.id === item.id ? { ...it, ...patch } : it
                            ),
                          }))
                        }
                        onDelete={() =>
                          onUpdateDataset((prev) => ({
                            ...prev,
                            items: prev.items.filter((it) => it.id !== item.id),
                          }))
                        }
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            </section>
          </>
        )}

        {activeTab === 'promos' && (
          <>
            {/* Admin Sticky / Floating Promo Banner Controller */}
            <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-950">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-stone-800 dark:text-zinc-200">
                  {copy.promoBannerAdmin.title}
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDataset((prev) => ({
                      ...prev,
                      promoBanner: {
                        ...prev.promoBanner,
                        enabled: !prev.promoBanner.enabled,
                      },
                    }))
                  }
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                    dataset.promoBanner.enabled
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-stone-200 text-stone-600 dark:bg-zinc-800 dark:text-zinc-400'
                  }`}
                >
                  {dataset.promoBanner.enabled
                    ? isAr
                      ? 'مفعّل'
                      : 'Enabled'
                    : isAr
                      ? 'معطّل'
                      : 'Disabled'}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                <label className="space-y-1">
                  <span className="text-[11px] font-semibold text-stone-500 dark:text-zinc-400">
                    {copy.promoBannerAdmin.placementLabel}
                  </span>
                  <select
                    value={dataset.promoBanner.placement}
                    onChange={(e) =>
                      onUpdateDataset((prev) => ({
                        ...prev,
                        promoBanner: {
                          ...prev.promoBanner,
                          placement: e.target.value as PromoBannerPlacement,
                        },
                      }))
                    }
                    className="w-full rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  >
                    {(
                      Object.keys(copy.promoBannerAdmin.placements) as PromoBannerPlacement[]
                    ).map((key) => (
                      <option key={key} value={key}>
                        {copy.promoBannerAdmin.placements[key]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="text-[11px] font-semibold text-stone-500 dark:text-zinc-400">
                    {copy.promoBannerAdmin.motionLabel}
                  </span>
                  <select
                    value={dataset.promoBanner.motion}
                    onChange={(e) =>
                      onUpdateDataset((prev) => ({
                        ...prev,
                        promoBanner: {
                          ...prev.promoBanner,
                          motion: e.target.value as PromoBannerMotion,
                        },
                      }))
                    }
                    className="w-full rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  >
                    {(
                      Object.keys(copy.promoBannerAdmin.motions) as PromoBannerMotion[]
                    ).map((key) => (
                      <option key={key} value={key}>
                        {copy.promoBannerAdmin.motions[key]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="text-[11px] font-semibold text-stone-500 dark:text-zinc-400">
                    {copy.promoBannerAdmin.textLabel}
                  </span>
                  <input
                    type="text"
                    value={isAr ? dataset.promoBanner.textAr : dataset.promoBanner.textEn}
                    onChange={(e) =>
                      onUpdateDataset((prev) => ({
                        ...prev,
                        promoBanner: {
                          ...prev.promoBanner,
                          ...(isAr
                            ? { textAr: e.target.value }
                            : { textEn: e.target.value }),
                        },
                      }))
                    }
                    className="w-full rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </label>

                <div className="grid grid-cols-3 gap-2">
                  <label className="space-y-1">
                    <span className="text-[10px] font-semibold text-stone-500 dark:text-zinc-400">
                      {copy.promoBannerAdmin.codeLabel}
                    </span>
                    <input
                      type="text"
                      value={dataset.promoBanner.code ?? ''}
                      onChange={(e) =>
                        onUpdateDataset((prev) => ({
                          ...prev,
                          promoBanner: { ...prev.promoBanner, code: e.target.value },
                        }))
                      }
                      placeholder="SOUFRA20"
                      className="w-full rounded-lg border border-stone-200 bg-stone-50 px-2 py-1.5 text-xs uppercase dark:border-zinc-700 dark:bg-zinc-900"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="text-[10px] font-semibold text-stone-500 dark:text-zinc-400">
                      {copy.promoBannerAdmin.bgLabel}
                    </span>
                    <input
                      type="color"
                      value={dataset.promoBanner.bgColor}
                      onChange={(e) =>
                        onUpdateDataset((prev) => ({
                          ...prev,
                          promoBanner: { ...prev.promoBanner, bgColor: e.target.value },
                        }))
                      }
                      className="h-8 w-full cursor-pointer rounded border border-stone-200 bg-transparent dark:border-zinc-700"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="text-[10px] font-semibold text-stone-500 dark:text-zinc-400">
                      {copy.promoBannerAdmin.fgLabel}
                    </span>
                    <input
                      type="color"
                      value={dataset.promoBanner.textColor}
                      onChange={(e) =>
                        onUpdateDataset((prev) => ({
                          ...prev,
                          promoBanner: { ...prev.promoBanner, textColor: e.target.value },
                        }))
                      }
                      className="h-8 w-full cursor-pointer rounded border border-stone-200 bg-transparent dark:border-zinc-700"
                    />
                  </label>
                </div>
              </div>
            </section>

            {/* Promotions Builder */}
            <section className="space-y-3 border-t border-stone-200 pt-4 dark:border-zinc-800">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-stone-700 dark:text-zinc-300">
                  {isAr ? 'العروض والبانرات الترويجية' : 'Promotional Banners'}
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDataset((prev) => ({
                      ...prev,
                      promotions: [
                        ...prev.promotions,
                        {
                          id: `promo-${Date.now()}`,
                          titleAr: 'عرض خاص جديد',
                          titleEn: 'New Special Offer',
                          subtitleAr: 'تفاصيل العرض الترويجي هنا',
                          subtitleEn: 'Promotion details here',
                          code: 'SAVE10',
                          discountPercent: 10,
                          format: 'slider',
                          mediaUrl: IMG_HERO_FEAST,
                          active: true,
                        },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold text-white"
                  style={{ backgroundColor: 'var(--primary-color)' }}
                >
                  <Plus className="h-3 w-3" />
                  <span>{isAr ? 'عرض جديد' : 'Add Promo'}</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {dataset.promotions.map((promo) => (
                  <div
                    key={promo.id}
                    className="space-y-2 rounded-xl border border-stone-200 bg-white p-3 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <select
                        value={promo.format}
                        onChange={(e) =>
                          onUpdateDataset((prev) => ({
                            ...prev,
                            promotions: prev.promotions.map((p) =>
                              p.id === promo.id
                                ? { ...p, format: e.target.value as PromotionFormat }
                                : p
                            ),
                          }))
                        }
                        className="rounded border border-stone-200 bg-stone-50 px-2 py-1 text-[11px] font-semibold dark:border-zinc-700 dark:bg-zinc-900"
                      >
                        <option value="ticker">{isAr ? 'شريط علوي' : 'Top Ticker'}</option>
                        <option value="slider">{isAr ? 'سلايدر عروض' : 'Hero Slider'}</option>
                        <option value="popup">{isAr ? 'نافذة منبثقة' : 'Popup Modal'}</option>
                      </select>

                      <div className="flex items-center gap-1.5">
                        {promo.format === 'popup' && (
                          <button
                            type="button"
                            onClick={() => onTriggerPopupPreview(promo)}
                            className="rounded border border-stone-200 px-2 py-1 text-[11px] font-medium hover:bg-stone-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                          >
                            {isAr ? 'معاينة' : 'Preview'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDataset((prev) => ({
                              ...prev,
                              promotions: prev.promotions.map((p) =>
                                p.id === promo.id ? { ...p, active: !p.active } : p
                              ),
                            }))
                          }
                          className={`rounded px-2 py-1 text-[10px] font-semibold ${
                            promo.active
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'bg-stone-200 text-stone-600 dark:bg-zinc-800'
                          }`}
                        >
                          {promo.active ? (isAr ? 'مفعّل' : 'Active') : isAr ? 'معطل' : 'Off'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDataset((prev) => ({
                              ...prev,
                              promotions: prev.promotions.filter((p) => p.id !== promo.id),
                            }))
                          }
                          className="text-stone-400 hover:text-rose-600"
                          aria-label="Delete promo"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={isAr ? promo.titleAr : promo.titleEn}
                      onChange={(e) =>
                        onUpdateDataset((prev) => ({
                          ...prev,
                          promotions: prev.promotions.map((p) =>
                            p.id === promo.id
                              ? isAr
                                ? { ...p, titleAr: e.target.value }
                                : { ...p, titleEn: e.target.value }
                              : p
                          ),
                        }))
                      }
                      className="w-full rounded border border-stone-200 bg-stone-50 px-2 py-1 dark:border-zinc-700 dark:bg-zinc-900"
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Owner-Only PDF Attachment for Al-Gadaana Theme */}
            <section className="space-y-2.5 border-t border-stone-200 pt-4 text-xs dark:border-zinc-800">
              <div className="flex items-center gap-1.5 font-bold text-stone-700 dark:text-zinc-300">
                <FileText className="h-4 w-4" />
                <span>{copy.ownerPdfSectionTitle}</span>
              </div>
              <p className="text-[11px] leading-relaxed text-stone-500 dark:text-zinc-400">
                {copy.ownerPdfHint}
              </p>

              <input
                ref={pdfFileInputRef}
                type="file"
                accept="application/pdf"
                onChange={handlePdfUpload}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => pdfFileInputRef.current?.click()}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 font-semibold hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-950 dark:hover:bg-zinc-800"
              >
                <ImagePlus className="h-4 w-4" />
                <span>{copy.uploadPdf}</span>
              </button>

              <input
                type="url"
                value={dataset.restaurant.pdfUrl.startsWith('data:') ? '' : dataset.restaurant.pdfUrl}
                onChange={(e) =>
                  onUpdateDataset((prev) => ({
                    ...prev,
                    restaurant: {
                      ...prev.restaurant,
                      pdfUrl: e.target.value,
                      pdfFileName: 'owner-menu.pdf',
                    },
                  }))
                }
                placeholder={isAr ? 'أو الصق رابط ملف PDF للمطعم' : 'Or paste restaurant PDF URL'}
                className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 dark:border-zinc-700 dark:bg-zinc-950"
              />

              {dataset.restaurant.pdfUrl && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDataset((prev) => ({
                      ...prev,
                      restaurant: { ...prev.restaurant, pdfUrl: '', pdfFileName: '' },
                    }))
                  }
                  className="w-full rounded-lg border border-stone-200 px-3 py-1.5 text-[11px] font-medium text-stone-600 hover:bg-stone-100 dark:border-zinc-800 dark:text-zinc-400"
                >
                  {copy.clearPdf}
                </button>
              )}
            </section>
          </>
        )}

        {activeTab === 'qr' && (
          <>
            {/* Local QR Generator */}
            <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-4 text-center dark:border-zinc-800 dark:bg-zinc-950">
              <div className="mx-auto inline-flex rounded-xl border border-stone-200 bg-white p-3">
                <QRCodeSVG
                  value={customerUrl}
                  size={164}
                  bgColor="#ffffff"
                  fgColor="#111827"
                  level="H"
                  imageSettings={{
                    src: dataset.restaurant.logoUrl || DEFAULT_BRAND_LOGO_SVG,
                    height: 36,
                    width: 36,
                    excavate: true,
                  }}
                />
              </div>

              {/* Hidden high-res canvas with restaurant logo for PNG export */}
              <div ref={qrCanvasRef} className="hidden">
                <QRCodeCanvas
                  value={customerUrl}
                  size={512}
                  bgColor="#ffffff"
                  fgColor="#111827"
                  level="H"
                  includeMargin
                  imageSettings={{
                    src: dataset.restaurant.logoUrl || DEFAULT_BRAND_LOGO_SVG,
                    height: 108,
                    width: 108,
                    excavate: true,
                  }}
                />
              </div>

              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadQr}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-white"
                  style={{ backgroundColor: 'var(--primary-color)' }}
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{copy.downloadQr}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-200 px-3 py-2 text-xs font-semibold hover:bg-stone-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
                >
                  {copiedUrl ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedUrl ? copy.copied : copy.copyLink}</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenCustomerMode}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-200 px-3 py-2 text-xs font-semibold hover:bg-stone-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>{copy.openCustomerView}</span>
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `${isAr ? dataset.restaurant.nameAr : dataset.restaurant.nameEn} - ${customerUrl}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <span>{copy.shareWhatsapp}</span>
                </a>
              </div>
            </section>

            {/* Dining Halls & Batch Table QR Manager */}
            <section className="space-y-2.5 rounded-xl border border-amber-500/40 bg-amber-500/5 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-extrabold">{copy.hallsQrBtn}</h3>
                <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                  {(dataset.halls ?? []).length} {isAr ? 'صالات' : 'Halls'} ·{' '}
                  {(dataset.halls ?? []).reduce((s, h) => s + h.tables.length, 0)}{' '}
                  {isAr ? 'طاولة' : 'Tables'}
                </span>
              </div>
              <p className="text-[11px] leading-relaxed text-stone-600 dark:text-zinc-400">
                {copy.hallsQrDesc}
              </p>
              <button
                type="button"
                onClick={onOpenHallQrManager}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-extrabold text-white transition hover:opacity-95"
                style={{ backgroundColor: 'var(--primary-color)' }}
              >
                <QrCode className="h-3.5 w-3.5" />
                <span>{copy.hallsQrBtn}</span>
              </button>
            </section>

            {/* No-DB JSON Export / Import + Reset / Demo Restore */}
            <section className="space-y-2.5 border-t border-stone-200 pt-4 dark:border-zinc-800">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-950"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{copy.exportJson}</span>
                </button>

                <button
                  type="button"
                  onClick={() => jsonFileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-950"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{copy.importJson}</span>
                </button>
                <input
                  ref={jsonFileInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImportJson}
                  className="hidden"
                />
              </div>

              {importError && (
                <p className="text-xs font-medium text-rose-600">{importError}</p>
              )}

              {/* Standalone Export Theme Kit (HTML + CSS) */}
              <div className="space-y-2 border-t border-stone-200 pt-3 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() =>
                    triggerFileDownload(
                      `soufra-menu-${dataset.settings.activeTheme}.html`,
                      buildStandaloneHtmlMenu(dataset, lang),
                      'text/html;charset=utf-8'
                    )
                  }
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-white transition hover:opacity-95"
                  style={{ backgroundColor: 'var(--primary-color)' }}
                >
                  <FileCode2 className="h-3.5 w-3.5" />
                  <span>{copy.exportStandaloneHtml}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerFileDownload(
                      `soufra-tokens-${dataset.settings.activeTheme}.css`,
                      buildThemeTokensCss(dataset),
                      'text/css;charset=utf-8'
                    )
                  }
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-950"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>{copy.exportThemeCss}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onRestoreDemo}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-950"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{copy.restoreDemo}</span>
              </button>

              {!confirmingReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmingReset(true)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{copy.resetMenu}</span>
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetMenu();
                      setConfirmingReset(false);
                    }}
                    className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    {copy.confirmReset}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold dark:border-zinc-700 dark:bg-zinc-950"
                  >
                    {copy.cancel}
                  </button>
                </div>
              )}
            </section>
          </>
        )}

        {activeTab === 'kds' && (
          <KitchenDisplayBoard
            orders={orders}
            lang={lang}
            restaurant={dataset.restaurant}
            onUpdateStatus={onUpdateOrderStatus}
            onClearOrders={onClearOrders}
          />
        )}
      </div>
    </div>
  );
};
