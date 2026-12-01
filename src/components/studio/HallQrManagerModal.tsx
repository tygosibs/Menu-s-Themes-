import React, { useMemo, useRef, useState } from 'react';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import {
  Check,
  Copy,
  Download,
  Grid2x2Plus,
  Layers,
  Plus,
  Printer,
  QrCode,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { DiningHall, DiningTable, Language, MenuDataset } from '../../types/menu';
import { buildCustomerUrl } from '../../utils/media';
import { DEFAULT_BRAND_LOGO_SVG } from '../../data/seedData';

interface HallQrManagerModalProps {
  open: boolean;
  onClose: () => void;
  dataset: MenuDataset;
  lang: Language;
  onUpdateHalls: (halls: DiningHall[]) => void;
}

export const HallQrManagerModal: React.FC<HallQrManagerModalProps> = ({
  open,
  onClose,
  dataset,
  lang,
  onUpdateHalls,
}) => {
  const isAr = lang === 'ar';
  const halls = dataset.halls ?? [];
  const [selectedHallId, setSelectedHallId] = useState<string>(halls[0]?.id ?? '');
  const [newHallAr, setNewHallAr] = useState('');
  const [newHallEn, setNewHallEn] = useState('');

  // Single table form
  const [singleLabelAr, setSingleLabelAr] = useState('');
  const [singleLabelEn, setSingleLabelEn] = useState('');
  const [singleSeats, setSingleSeats] = useState(4);

  // Batch tables form
  const [batchPrefixAr, setBatchPrefixAr] = useState(isAr ? 'ترابيزة ' : 'Table ');
  const [batchPrefixEn, setBatchPrefixEn] = useState('Table ');
  const [batchStart, setBatchStart] = useState(1);
  const [batchEnd, setBatchEnd] = useState(10);
  const [batchSeats, setBatchSeats] = useState(4);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [printSheetMode, setPrintSheetMode] = useState(false);

  const hiddenQrContainerRef = useRef<HTMLDivElement>(null);

  const activeHall = useMemo(
    () => halls.find((h) => h.id === selectedHallId) ?? halls[0],
    [halls, selectedHallId]
  );

  if (!open) return null;

  const hallDisplayName = activeHall
    ? isAr
      ? activeHall.nameAr
      : activeHall.nameEn
    : '';

  const hallUrl = activeHall
    ? buildCustomerUrl(dataset.settings.activeTheme, lang, 'customer', {
        hall: hallDisplayName,
      })
    : '';

  const handleAddHall = () => {
    const ar = newHallAr.trim() || (isAr ? `صالة ${halls.length + 1}` : `Hall ${halls.length + 1}`);
    const en = newHallEn.trim() || `Hall ${halls.length + 1}`;
    const newHall: DiningHall = {
      id: `hall-${Date.now()}`,
      nameAr: ar,
      nameEn: en,
      tables: [],
    };
    const next = [...halls, newHall];
    onUpdateHalls(next);
    setSelectedHallId(newHall.id);
    setNewHallAr('');
    setNewHallEn('');
  };

  const handleDeleteHall = (hallId: string) => {
    const next = halls.filter((h) => h.id !== hallId);
    onUpdateHalls(next);
    if (selectedHallId === hallId) {
      setSelectedHallId(next[0]?.id ?? '');
    }
  };

  const handleAddSingleTable = () => {
    if (!activeHall) return;
    const nextIndex = activeHall.tables.length + 1;
    const labelAr = singleLabelAr.trim() || `ترابيزة ${nextIndex}`;
    const labelEn = singleLabelEn.trim() || `Table ${nextIndex}`;
    const newTable: DiningTable = {
      id: `tbl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      labelAr,
      labelEn,
      seats: Math.max(1, singleSeats),
    };
    onUpdateHalls(
      halls.map((h) =>
        h.id === activeHall.id ? { ...h, tables: [...h.tables, newTable] } : h
      )
    );
    setSingleLabelAr('');
    setSingleLabelEn('');
  };

  const handleAddBatchTables = () => {
    if (!activeHall) return;
    const from = Math.max(1, Math.min(batchStart, batchEnd));
    const to = Math.min(from + 99, Math.max(batchStart, batchEnd));
    const created: DiningTable[] = [];
    for (let n = from; n <= to; n++) {
      created.push({
        id: `tbl-${Date.now()}-${n}-${Math.random().toString(36).slice(2, 5)}`,
        labelAr: `${batchPrefixAr}${n}`.trim(),
        labelEn: `${batchPrefixEn}${n}`.trim(),
        seats: Math.max(1, batchSeats),
      });
    }
    onUpdateHalls(
      halls.map((h) =>
        h.id === activeHall.id ? { ...h, tables: [...h.tables, ...created] } : h
      )
    );
  };

  const handleDeleteTable = (tableId: string) => {
    if (!activeHall) return;
    onUpdateHalls(
      halls.map((h) =>
        h.id === activeHall.id
          ? { ...h, tables: h.tables.filter((tItem) => tItem.id !== tableId) }
          : h
      )
    );
  };

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadCanvasById = (canvasWrapperId: string, filename: string) => {
    const wrapper = hiddenQrContainerRef.current?.querySelector(`[data-qr-id="${canvasWrapperId}"]`);
    const canvas = wrapper?.querySelector('canvas');
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = filename;
    a.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white text-stone-900 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-5 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <QrCode className="h-5 w-5" style={{ color: 'var(--primary-color)' }} />
            <div>
              <h2 className="text-base font-extrabold">
                {isAr
                  ? 'إدارة الصالات وكروت QR الترابيزات'
                  : 'Dining Halls & Table QR Batch Studio'}
              </h2>
              <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                {isAr
                  ? 'أضف صالات غير محدودة، وأنشئ ترابيزة بترابيزة أو مجموعات دفعة واحدة مع كود QR جاهز للطباعة.'
                  : 'Create unlimited halls, add single tables or ranges in one batch, and print QR table cards.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activeHall && (
              <button
                type="button"
                onClick={() => setPrintSheetMode((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs font-bold hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-800"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>
                  {printSheetMode
                    ? isAr
                      ? 'العودة للتحرير'
                      : 'Back to Editor'
                    : isAr
                      ? 'معاينة وطباعة كروت الصالة'
                      : 'Print Hall Cards Sheet'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 hover:bg-stone-100 dark:hover:bg-zinc-800"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Cards Sheet View OR Interactive Manager */}
        <div className="flex-1 overflow-y-auto p-5 studio-scroll">
          {printSheetMode && activeHall ? (
            <div className="space-y-5">
              <div className="no-print flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
                <p className="text-xs font-semibold">
                  {isAr
                    ? `جاهز للطباعة: كارت ${hallDisplayName} + ${activeHall.tables.length} كارت ترابيزة`
                    : `Print-Ready: ${hallDisplayName} Master Card + ${activeHall.tables.length} Table Cards`}
                </p>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold text-white"
                  style={{ backgroundColor: 'var(--primary-color)' }}
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>{isAr ? 'طباعة الآن' : 'Print Now'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {/* Hall Master Card */}
                <div className="flex flex-col items-center justify-between rounded-2xl border-2 border-stone-900 bg-white p-5 text-center text-stone-900 dark:border-amber-400">
                  <div className="space-y-1">
                    <img
                      src={dataset.restaurant.logoUrl || DEFAULT_BRAND_LOGO_SVG}
                      alt=""
                      className="mx-auto h-10 w-10 rounded-lg object-cover"
                    />
                    <h3 className="text-sm font-black">
                      {isAr ? dataset.restaurant.nameAr : dataset.restaurant.nameEn}
                    </h3>
                    <p className="text-xs font-bold text-amber-700">
                      {isAr ? 'QR الصالة العامة:' : 'Master Hall QR:'} {hallDisplayName}
                    </p>
                  </div>
                  <div className="my-4 rounded-xl border border-stone-200 bg-white p-3">
                    <QRCodeSVG
                      value={hallUrl}
                      size={140}
                      bgColor="#ffffff"
                      fgColor="#111827"
                      level="H"
                    />
                  </div>
                  <p className="text-[11px] font-semibold text-stone-600">
                    {isAr ? 'امسح الكود لتصفح المنيو والطلب فوراً' : 'Scan to browse full menu & order'}
                  </p>
                </div>

                {/* Individual Table Cards */}
                {activeHall.tables.map((table) => {
                  const tblLabel = isAr ? table.labelAr : table.labelEn;
                  const tblUrl = buildCustomerUrl(dataset.settings.activeTheme, lang, 'customer', {
                    hall: hallDisplayName,
                    table: tblLabel,
                  });
                  return (
                    <div
                      key={table.id}
                      className="flex flex-col items-center justify-between rounded-2xl border border-stone-300 bg-white p-5 text-center text-stone-900"
                    >
                      <div className="space-y-0.5">
                        <h4 className="text-xs font-bold text-stone-500">
                          {isAr ? dataset.restaurant.nameAr : dataset.restaurant.nameEn} · {hallDisplayName}
                        </h4>
                        <p className="text-lg font-black text-stone-950">{tblLabel}</p>
                      </div>
                      <div className="my-3 rounded-xl border border-stone-200 bg-white p-2.5">
                        <QRCodeSVG
                          value={tblUrl}
                          size={132}
                          bgColor="#ffffff"
                          fgColor="#111827"
                          level="H"
                        />
                      </div>
                      <p className="text-[11px] font-semibold text-stone-600">
                        {isAr ? 'امسح لطلب هذه الطاولة مباشرة' : 'Scan for instant table order'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left Column: Dining Halls List + Create Hall */}
              <div className="space-y-4 lg:col-span-4">
                <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
                  <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold">
                    <Layers className="h-3.5 w-3.5" style={{ color: 'var(--primary-color)' }} />
                    <span>{isAr ? 'إضافة صالة جديدة' : 'Create New Hall'}</span>
                  </h3>
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={newHallAr}
                      onChange={(e) => setNewHallAr(e.target.value)}
                      placeholder={isAr ? 'اسم الصالة بالعربية (مثال: الروف)' : 'Hall Name (AR)'}
                      className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                    />
                    <input
                      type="text"
                      value={newHallEn}
                      onChange={(e) => setNewHallEn(e.target.value)}
                      placeholder="Hall Name (English)"
                      className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                    />
                    <button
                      type="button"
                      onClick={handleAddHall}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold text-white"
                      style={{ backgroundColor: 'var(--primary-color)' }}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{isAr ? 'إضافة الصالة' : 'Add Dining Hall'}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold text-stone-500 dark:text-zinc-400">
                    {isAr ? `الصالات الحالية (${halls.length})` : `Active Halls (${halls.length})`}
                  </p>
                  {halls.map((hall) => {
                    const active = activeHall?.id === hall.id;
                    return (
                      <div
                        key={hall.id}
                        className={`flex items-center justify-between gap-2 rounded-xl border p-3 transition ${
                          active
                            ? 'border-amber-500 bg-amber-500/10'
                            : 'border-stone-200 bg-white hover:border-stone-300 dark:border-zinc-800 dark:bg-zinc-950'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedHallId(hall.id)}
                          className="min-w-0 flex-1 text-start"
                        >
                          <p className="truncate text-xs font-extrabold">
                            {isAr ? hall.nameAr : hall.nameEn}
                          </p>
                          <p className="mt-0.5 text-[11px] text-stone-500 tabular-nums dark:text-zinc-400">
                            {hall.tables.length} {isAr ? 'ترابيزات' : 'tables'}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteHall(hall.id)}
                          className="rounded p-1.5 text-stone-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                          aria-label="Delete hall"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Active Hall Master QR + Add Single/Batch Tables + Table Grid */}
              <div className="space-y-5 lg:col-span-8">
                {!activeHall ? (
                  <div className="rounded-xl border border-dashed border-stone-300 p-10 text-center text-xs text-stone-500 dark:border-zinc-700">
                    {isAr
                      ? 'أضف أول صالة للبدء في إنشاء الترابيزات وكروت الـ QR.'
                      : 'Create a dining hall to start generating hall and table QR codes.'}
                  </div>
                ) : (
                  <>
                    {/* Hall Master QR Banner */}
                    <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-stone-50 p-4 sm:flex-row dark:border-zinc-800 dark:bg-zinc-950">
                      <div className="flex items-center gap-4">
                        <div className="shrink-0 rounded-xl border border-stone-200 bg-white p-2">
                          <QRCodeSVG
                            value={hallUrl}
                            size={88}
                            bgColor="#ffffff"
                            fgColor="#111827"
                            level="H"
                          />
                        </div>
                        <div className="space-y-1">
                          <p className="text-[11px] font-bold text-amber-600 dark:text-amber-400">
                            {isAr ? 'QR موحّد للصالة كاملة' : 'Master Hall QR Code'}
                          </p>
                          <h3 className="text-base font-black">{hallDisplayName}</h3>
                          <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                            {isAr
                              ? 'أي زبون يمسحه يدخل على المنيو مع تحديد اسم الصالة تلقائياً.'
                              : 'Links customers directly to the menu tagged with this hall.'}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleDownloadCanvasById(
                              `hall-${activeHall.id}`,
                              `qr-hall-${activeHall.id}.png`
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-white"
                          style={{ backgroundColor: 'var(--primary-color)' }}
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>{isAr ? 'تحميل PNG' : 'Download PNG'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(`hall-${activeHall.id}`, hallUrl)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900"
                        >
                          {copiedKey === `hall-${activeHall.id}` ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>{isAr ? 'نسخ الرابط' : 'Copy Link'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Add Single Table OR Batch Range */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {/* Single Table */}
                      <div className="space-y-2.5 rounded-xl border border-stone-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
                        <h4 className="flex items-center gap-1.5 text-xs font-extrabold">
                          <Plus className="h-3.5 w-3.5" style={{ color: 'var(--primary-color)' }} />
                          <span>{isAr ? 'إضافة ترابيزة بترابيزة' : 'Add Single Table'}</span>
                        </h4>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={singleLabelAr}
                            onChange={(e) => setSingleLabelAr(e.target.value)}
                            placeholder={isAr ? 'مثال: ترابيزة VIP 1' : 'Table Label (AR)'}
                            className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                          />
                          <input
                            type="text"
                            value={singleLabelEn}
                            onChange={(e) => setSingleLabelEn(e.target.value)}
                            placeholder="Label (EN)"
                            className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <label className="flex items-center gap-1.5 text-[11px] text-stone-500">
                            <Users className="h-3.5 w-3.5" />
                            <span>{isAr ? 'الكراسي:' : 'Seats:'}</span>
                            <input
                              type="number"
                              min={1}
                              max={30}
                              value={singleSeats}
                              onChange={(e) => setSingleSeats(Number(e.target.value) || 2)}
                              className="w-14 rounded-lg border border-stone-200 bg-stone-50 px-2 py-1 text-xs tabular-nums dark:border-zinc-700 dark:bg-zinc-900"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={handleAddSingleTable}
                            className="flex-1 rounded-lg bg-stone-900 py-1.5 text-xs font-bold text-white hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
                          >
                            {isAr ? '+ إضافة الترابيزة' : '+ Add Table'}
                          </button>
                        </div>
                      </div>

                      {/* Batch Range */}
                      <div className="space-y-2.5 rounded-xl border border-stone-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
                        <h4 className="flex items-center gap-1.5 text-xs font-extrabold">
                          <Grid2x2Plus className="h-3.5 w-3.5" style={{ color: 'var(--primary-color)' }} />
                          <span>{isAr ? 'إضافة مجموعة ترابيزات دفعة واحدة' : 'Batch Add Range'}</span>
                        </h4>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={batchPrefixAr}
                            onChange={(e) => setBatchPrefixAr(e.target.value)}
                            placeholder={isAr ? 'بادئة الاسم' : 'Prefix (AR)'}
                            className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                          />
                          <input
                            type="text"
                            value={batchPrefixEn}
                            onChange={(e) => setBatchPrefixEn(e.target.value)}
                            placeholder="Prefix (EN)"
                            className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                          />
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <input
                            type="number"
                            min={1}
                            value={batchStart}
                            onChange={(e) => setBatchStart(Number(e.target.value) || 1)}
                            aria-label="From"
                            className="w-14 rounded-lg border border-stone-200 bg-stone-50 px-2 py-1 text-center tabular-nums dark:border-zinc-700 dark:bg-zinc-900"
                          />
                          <span className="text-stone-400">←</span>
                          <input
                            type="number"
                            min={1}
                            value={batchEnd}
                            onChange={(e) => setBatchEnd(Number(e.target.value) || 10)}
                            aria-label="To"
                            className="w-14 rounded-lg border border-stone-200 bg-stone-50 px-2 py-1 text-center tabular-nums dark:border-zinc-700 dark:bg-zinc-900"
                          />
                          <input
                            type="number"
                            min={1}
                            max={30}
                            value={batchSeats}
                            onChange={(e) => setBatchSeats(Number(e.target.value) || 4)}
                            title={isAr ? 'عدد المقاعد' : 'Seats'}
                            className="w-12 rounded-lg border border-stone-200 bg-stone-50 px-1.5 py-1 text-center tabular-nums dark:border-zinc-700 dark:bg-zinc-900"
                          />
                          <button
                            type="button"
                            onClick={handleAddBatchTables}
                            className="flex-1 rounded-lg py-1.5 text-xs font-bold text-white"
                            style={{ backgroundColor: 'var(--primary-color)' }}
                          >
                            {isAr ? 'توليد المجموعة' : 'Generate'}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Tables Grid inside Selected Hall */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-extrabold text-stone-600 dark:text-zinc-300">
                          {isAr
                            ? `ترابيزات ${hallDisplayName} (${activeHall.tables.length})`
                            : `${hallDisplayName} Tables (${activeHall.tables.length})`}
                        </h4>
                      </div>

                      {activeHall.tables.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-stone-300 p-8 text-center text-xs text-stone-500 dark:border-zinc-800">
                          {isAr
                            ? 'لا توجد ترابيزات في هذه الصالة بعد. أضف ترابيزة مفردة أو مجموعة بالأعلى.'
                            : 'No tables in this hall yet. Add one table or a full batch above.'}
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                          {activeHall.tables.map((table) => {
                            const tblLabel = isAr ? table.labelAr : table.labelEn;
                            const tblUrl = buildCustomerUrl(
                              dataset.settings.activeTheme,
                              lang,
                              'customer',
                              { hall: hallDisplayName, table: tblLabel }
                            );
                            return (
                              <div
                                key={table.id}
                                className="flex items-center gap-3 rounded-xl border border-stone-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950"
                              >
                                <div className="shrink-0 rounded-lg border border-stone-200 bg-white p-1.5">
                                  <QRCodeSVG
                                    value={tblUrl}
                                    size={56}
                                    bgColor="#ffffff"
                                    fgColor="#111827"
                                    level="M"
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-xs font-extrabold">{tblLabel}</p>
                                  <p className="text-[10px] text-stone-500 tabular-nums">
                                    {table.seats ?? 4} {isAr ? 'أفراد' : 'seats'}
                                  </p>
                                  <div className="mt-1.5 flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleDownloadCanvasById(
                                          table.id,
                                          `qr-${activeHall.id}-${table.id}.png`
                                        )
                                      }
                                      className="inline-flex h-6 w-6 items-center justify-center rounded border border-stone-200 hover:bg-stone-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                                      title={isAr ? 'تحميل PNG' : 'Download PNG'}
                                    >
                                      <Download className="h-3 w-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleCopy(table.id, tblUrl)}
                                      className="inline-flex h-6 w-6 items-center justify-center rounded border border-stone-200 hover:bg-stone-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                                      title={isAr ? 'نسخ الرابط' : 'Copy Link'}
                                    >
                                      {copiedKey === table.id ? (
                                        <Check className="h-3 w-3 text-emerald-600" />
                                      ) : (
                                        <Copy className="h-3 w-3" />
                                      )}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteTable(table.id)}
                                      className="inline-flex h-6 w-6 items-center justify-center rounded border border-stone-200 text-stone-400 hover:border-rose-300 hover:text-rose-600 dark:border-zinc-700"
                                      title={isAr ? 'حذف الترابيزة' : 'Delete table'}
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Hidden High-Resolution Canvases for Crisp PNG Downloads */}
        {activeHall && (
          <div ref={hiddenQrContainerRef} className="hidden">
            <div data-qr-id={`hall-${activeHall.id}`}>
              <QRCodeCanvas
                value={hallUrl}
                size={420}
                bgColor="#ffffff"
                fgColor="#111827"
                level="H"
                includeMargin
              />
            </div>
            {activeHall.tables.map((table) => {
              const tblLabel = isAr ? table.labelAr : table.labelEn;
              const tblUrl = buildCustomerUrl(dataset.settings.activeTheme, lang, 'customer', {
                hall: hallDisplayName,
                table: tblLabel,
              });
              return (
                <div key={table.id} data-qr-id={table.id}>
                  <QRCodeCanvas
                    value={tblUrl}
                    size={420}
                    bgColor="#ffffff"
                    fgColor="#111827"
                    level="H"
                    includeMargin
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
