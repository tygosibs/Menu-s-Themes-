import React, { useMemo, useState } from 'react';
import { Check, ChefHat, Flame, Plus, Sparkles, X } from 'lucide-react';
import {
  Language,
  MenuAddon,
  MenuItem,
  RestaurantProfile,
} from '../../types/menu';
import { formatPrice } from '../../utils/media';
import { IMG_GRILL } from '../../data/seedData';

interface CustomMealBuilderModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  restaurant: RestaurantProfile;
  onAddCustomMeal: (item: MenuItem, addons: MenuAddon[], notes: string) => void;
}

interface BuilderOption {
  id: string;
  labelAr: string;
  labelEn: string;
  price: number;
  calories: number;
}

const BASES: BuilderOption[] = [
  { id: 'base-grill', labelAr: 'بوكس مشويات الفحم', labelEn: 'Charcoal Grill Box', price: 140, calories: 320 },
  { id: 'base-bowl', labelAr: 'باول مشوي صحي', labelEn: 'Artisan Protein Bowl', price: 115, calories: 250 },
  { id: 'base-skillet', labelAr: 'طاجن باستا بالفرن', labelEn: 'Oven Skillet Pasta', price: 125, calories: 380 },
];

const PROTEINS: BuilderOption[] = [
  { id: 'prot-kofta', labelAr: 'كفتة ضاني وشيش طاووق', labelEn: 'Lamb Kofta & Shish Tawook', price: 110, calories: 420 },
  { id: 'prot-ribeye', labelAr: 'شرائح ستيك ريب آي', labelEn: 'Sliced Ribeye Steak', price: 165, calories: 490 },
  { id: 'prot-chicken', labelAr: 'صدور دجاج متبلة بالزعتر', labelEn: 'Herb Grilled Chicken Breast', price: 85, calories: 310 },
  { id: 'prot-halloumi', labelAr: 'حلوم مشوي وخضار موسمية', labelEn: 'Grilled Halloumi & Veggies', price: 75, calories: 290 },
];

const SIDES: BuilderOption[] = [
  { id: 'side-rice', labelAr: 'أرز بسمتي بالزعفران', labelEn: 'Saffron Basmati Rice', price: 25, calories: 210 },
  { id: 'side-potato', labelAr: 'بطاطس ودجز بالأعشاب', labelEn: 'Herb Roasted Wedges', price: 30, calories: 240 },
  { id: 'side-salad', labelAr: 'تبولة وسلطة خضراء', labelEn: 'Tabbouleh & Garden Greens', price: 20, calories: 95 },
];

const SAUCES_EXTRAS: BuilderOption[] = [
  { id: 'ex-tahini', labelAr: 'صوص طحينة بالكمون', labelEn: 'Cumin Tahini Drizzle', price: 15, calories: 85 },
  { id: 'ex-toum', labelAr: 'ثومية سوري أصلية', labelEn: 'Classic Garlic Toum', price: 15, calories: 95 },
  { id: 'ex-truffle', labelAr: 'مايونيز ترافل فاخر', labelEn: 'Black Truffle Mayo', price: 28, calories: 110 },
  { id: 'ex-cheese', labelAr: 'طبقة موتزاريلا ذائبة', labelEn: 'Melted Mozzarella Crown', price: 35, calories: 160 },
];

export const CustomMealBuilderModal: React.FC<CustomMealBuilderModalProps> = ({
  open,
  onClose,
  lang,
  restaurant,
  onAddCustomMeal,
}) => {
  const isAr = lang === 'ar';
  const [selectedBaseId, setSelectedBaseId] = useState(BASES[0].id);
  const [selectedProteinId, setSelectedProteinId] = useState(PROTEINS[0].id);
  const [selectedSideId, setSelectedSideId] = useState(SIDES[0].id);
  const [selectedExtraIds, setSelectedExtraIds] = useState<string[]>([SAUCES_EXTRAS[0].id]);
  const [customNotes, setCustomNotes] = useState('');

  const selectedBase = BASES.find((b) => b.id === selectedBaseId) ?? BASES[0];
  const selectedProtein = PROTEINS.find((p) => p.id === selectedProteinId) ?? PROTEINS[0];
  const selectedSide = SIDES.find((s) => s.id === selectedSideId) ?? SIDES[0];
  const selectedExtras = SAUCES_EXTRAS.filter((ex) => selectedExtraIds.includes(ex.id));

  const totals = useMemo(() => {
    const baseAndSide = selectedBase.price + selectedProtein.price + selectedSide.price;
    const extrasPrice = selectedExtras.reduce((sum, ex) => sum + ex.price, 0);
    const totalCalories =
      selectedBase.calories +
      selectedProtein.calories +
      selectedSide.calories +
      selectedExtras.reduce((sum, ex) => sum + ex.calories, 0);

    return {
      basePrice: baseAndSide,
      totalPrice: baseAndSide + extrasPrice,
      totalCalories,
    };
  }, [selectedBase, selectedProtein, selectedSide, selectedExtras]);

  if (!open) return null;

  const toggleExtra = (id: string) => {
    setSelectedExtraIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirmAdd = () => {
    const builtItem: MenuItem = {
      id: `custom-${selectedBase.id}-${selectedProtein.id}-${selectedSide.id}`,
      categoryId: 'cat-mains',
      nameAr: `${selectedBase.labelAr}: ${selectedProtein.labelAr}`,
      nameEn: `${selectedBase.labelEn}: ${selectedProtein.labelEn}`,
      descriptionAr: `${selectedSide.labelAr}${selectedExtras.length ? ' · ' + selectedExtras.map((e) => e.labelAr).join('، ') : ''}`,
      descriptionEn: `${selectedSide.labelEn}${selectedExtras.length ? ' · ' + selectedExtras.map((e) => e.labelEn).join(', ') : ''}`,
      price: totals.basePrice,
      imageUrl: IMG_GRILL,
      calories: totals.totalCalories,
      prepTimeMinutes: 18,
      isAvailable: true,
    };

    const addons: MenuAddon[] = selectedExtras.map((e) => ({
      id: e.id,
      labelAr: e.labelAr,
      labelEn: e.labelEn,
      price: e.price,
    }));

    onAddCustomMeal(builtItem, addons, customNotes);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white text-stone-900 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <ChefHat className="h-5 w-5" style={{ color: 'var(--primary-color)' }} />
            <div>
              <h2 className="text-base font-extrabold">
                {isAr ? 'صمّم وجبتك الخاصة خطوة بخطوة' : 'Build-Your-Own Meal Studio'}
              </h2>
              <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                {isAr
                  ? 'اختر الأساس والبروتين والجانب والصوصات مع حساب السعر والسعرات لحظياً'
                  : 'Customize base, protein, side & sauces with instant price and calorie tally'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 hover:bg-stone-100 dark:hover:bg-zinc-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5 studio-scroll">
          {/* Step 1: Base */}
          <section className="space-y-2">
            <h3 className="text-xs font-extrabold">
              1. {isAr ? 'اختر نوع الوجبة' : 'Choose Your Base Style'}
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {BASES.map((opt) => {
                const active = opt.id === selectedBaseId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedBaseId(opt.id)}
                    className={`rounded-xl border p-3 text-start transition ${
                      active
                        ? 'border-amber-500 bg-amber-500/10'
                        : 'border-stone-200 hover:border-stone-300 dark:border-zinc-800'
                    }`}
                  >
                    <p className="text-xs font-bold">{isAr ? opt.labelAr : opt.labelEn}</p>
                    <p className="mt-1 text-[11px] font-bold tabular-nums opacity-70">
                      {formatPrice(opt.price, lang, restaurant)}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 2: Protein */}
          <section className="space-y-2">
            <h3 className="text-xs font-extrabold">
              2. {isAr ? 'اختر البروتين الرئيسي' : 'Select Primary Protein'}
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {PROTEINS.map((opt) => {
                const active = opt.id === selectedProteinId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedProteinId(opt.id)}
                    className={`flex items-center justify-between rounded-xl border p-3 text-start transition ${
                      active
                        ? 'border-amber-500 bg-amber-500/10'
                        : 'border-stone-200 hover:border-stone-300 dark:border-zinc-800'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold">{isAr ? opt.labelAr : opt.labelEn}</p>
                      <p className="mt-0.5 text-[10px] opacity-60 tabular-nums">
                        {opt.calories} {isAr ? 'سعرة' : 'kcal'}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold tabular-nums">
                      +{formatPrice(opt.price, lang, restaurant)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 3: Side */}
          <section className="space-y-2">
            <h3 className="text-xs font-extrabold">
              3. {isAr ? 'اختر الطبق الجانبي' : 'Pick Your Side'}
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {SIDES.map((opt) => {
                const active = opt.id === selectedSideId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedSideId(opt.id)}
                    className={`rounded-xl border p-2.5 text-start transition ${
                      active
                        ? 'border-amber-500 bg-amber-500/10'
                        : 'border-stone-200 hover:border-stone-300 dark:border-zinc-800'
                    }`}
                  >
                    <p className="text-xs font-bold">{isAr ? opt.labelAr : opt.labelEn}</p>
                    <p className="mt-0.5 text-[11px] opacity-70 tabular-nums">
                      +{formatPrice(opt.price, lang, restaurant)}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 4: Sauces & Extras */}
          <section className="space-y-2">
            <h3 className="text-xs font-extrabold">
              4. {isAr ? 'الصوصات والإضافات' : 'Sauces & Extras'}
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SAUCES_EXTRAS.map((opt) => {
                const active = selectedExtraIds.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleExtra(opt.id)}
                    className={`flex items-center justify-between rounded-xl border p-2.5 text-xs transition ${
                      active
                        ? 'border-amber-500 bg-amber-500/10'
                        : 'border-stone-200 hover:border-stone-300 dark:border-zinc-800'
                    }`}
                  >
                    <span className="flex items-center gap-2 font-semibold">
                      <span
                        className={`inline-flex h-4 w-4 items-center justify-center rounded border ${
                          active ? 'border-transparent text-white' : 'border-stone-300 dark:border-zinc-600'
                        }`}
                        style={active ? { backgroundColor: 'var(--primary-color)' } : undefined}
                      >
                        {active && <Check className="h-3 w-3" />}
                      </span>
                      {isAr ? opt.labelAr : opt.labelEn}
                    </span>
                    <span className="font-bold tabular-nums">
                      +{formatPrice(opt.price, lang, restaurant)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <input
            type="text"
            value={customNotes}
            onChange={(e) => setCustomNotes(e.target.value)}
            placeholder={isAr ? 'توصية خاصة للشيف (مثال: تسوية ميديام ويل)...' : 'Chef note (e.g. medium-well grill)...'}
            className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs focus:outline-none dark:border-zinc-700 dark:bg-zinc-800"
          />
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 bg-stone-50 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="space-y-0.5">
            <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-500 tabular-nums dark:text-zinc-400">
              <Flame className="h-3.5 w-3.5 text-amber-500" />
              <span>{totals.totalCalories} {isAr ? 'سعرة حرارية' : 'kcal total'}</span>
            </p>
            <p className="text-lg font-black tabular-nums" style={{ color: 'var(--primary-color)' }}>
              {formatPrice(totals.totalPrice, lang, restaurant)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleConfirmAdd}
            className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: 'var(--primary-color)' }}
          >
            <Sparkles className="h-4 w-4" />
            <Plus className="h-4 w-4 -ms-1" />
            <span>{isAr ? 'أضف وجبتي للسلة' : 'Add Custom Meal to Cart'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
