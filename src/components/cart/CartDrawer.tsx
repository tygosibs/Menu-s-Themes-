import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Download,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  Printer,
  ShoppingBag,
  Store,
  Tag,
  Trash2,
  User,
  Users,
  Utensils,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CartItem,
  CustomerProfile,
  Language,
  LoyaltyCardState,
  OrderType,
  PromoBannerConfig,
  Promotion,
  RestaurantBranch,
  RestaurantProfile,
  SubmittedOrder,
} from '../../types/menu';
import { t } from '../../utils/i18n';
import { buildWhatsappOrderLink, formatPrice } from '../../utils/media';
import { playOrderConfirmChime } from '../../utils/soundEffects';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  restaurant: RestaurantProfile;
  branches?: RestaurantBranch[];
  activeBranchId?: string;
  onSelectBranch?: (branchId: string) => void;
  promotions?: Promotion[];
  promoBanner?: PromoBannerConfig;
  cart: CartItem[];
  customerProfile: CustomerProfile;
  loyalty?: LoyaltyCardState;
  activePreparingCount?: number;
  onSaveCustomerProfile: (profile: CustomerProfile) => void;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onUpdateGuestTag?: (cartKey: string, guestTag: string) => void;
  onRemoveItem: (cartKey: string) => void;
  onClearCart: () => void;
  onOrderSubmitted?: (order: SubmittedOrder) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  lang,
  restaurant,
  branches = [],
  activeBranchId,
  onSelectBranch,
  promotions = [],
  promoBanner,
  cart,
  customerProfile,
  loyalty = { stamps: 0, totalOrders: 0, rewardsUnlocked: 0 },
  activePreparingCount = 0,
  onSaveCustomerProfile,
  onUpdateQty,
  onUpdateGuestTag,
  onRemoveItem,
  onClearCart,
  onOrderSubmitted,
}) => {
  const copy = t(lang);
  const isAr = lang === 'ar';

  const [orderType, setOrderType] = useState<OrderType>(
    customerProfile.preferredOrderType || 'dine-in'
  );
  const [hallName, setHallName] = useState(customerProfile.hallName || '');
  const [tableNumber, setTableNumber] = useState(
    customerProfile.lastTableNumber || '12'
  );
  const [name, setName] = useState(customerProfile.name || '');
  const [phone, setPhone] = useState(customerProfile.phone || '');
  const [address, setAddress] = useState(customerProfile.address || '');
  const [notes, setNotes] = useState('');
  const [saveProfile, setSaveProfile] = useState(true);
  const [validationError, setValidationError] = useState('');
  const [receipt, setReceipt] = useState<SubmittedOrder | null>(null);

  // Branch & Delivery Zone state
  const activeBranch =
    branches.find((b) => b.id === activeBranchId) ?? branches[0];
  const [selectedZoneId, setSelectedZoneId] = useState<string>(
    activeBranch?.deliveryZones[0]?.id ?? ''
  );

  // Split Bill & Group Table Ordering state
  const [splitMode, setSplitMode] = useState<'none' | 'equal' | 'by-guest'>('none');
  const [splitGuests, setSplitGuests] = useState<number>(2);
  const [tipPercent, setTipPercent] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Promo Code Redemption state
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; percent: number } | null>(null);
  const [promoError, setPromoError] = useState('');

  const selectedZone = useMemo(() => {
    if (!activeBranch || activeBranch.deliveryZones.length === 0) return undefined;
    return (
      activeBranch.deliveryZones.find((z) => z.id === selectedZoneId) ??
      activeBranch.deliveryZones[0]
    );
  }, [activeBranch, selectedZoneId]);

  const subtotal = useMemo(
    () =>
      cart.reduce((sum, entry) => {
        const addonsSum = (entry.addons ?? []).reduce((aSum, a) => aSum + a.price, 0);
        return (
          sum +
          (entry.item.price + (entry.variant?.priceDelta ?? 0) + addonsSum) *
            entry.quantity
        );
      }, 0),
    [cart]
  );

  const discountAmount = useMemo(() => {
    if (!appliedPromo) return 0;
    return Number(((subtotal * appliedPromo.percent) / 100).toFixed(2));
  }, [subtotal, appliedPromo]);

  const deliveryFee =
    orderType === 'delivery' && selectedZone ? selectedZone.fee : 0;
  const serviceCharge = Number(((subtotal * tipPercent) / 100).toFixed(2));
  const grandTotal = Math.max(0, subtotal - discountAmount + deliveryFee + serviceCharge);

  const estimatedPrepMinutes = useMemo(() => {
    const maxDishPrep = cart.reduce(
      (max, entry) => Math.max(max, entry.item.prepTimeMinutes ?? 15),
      12
    );
    return maxDishPrep + activePreparingCount * 4;
  }, [cart, activePreparingCount]);

  const handleApplyPromoCode = (rawCode?: string) => {
    const normalized = (rawCode ?? promoInput).trim().toUpperCase();
    if (!normalized) return;

    if (normalized === 'LOYAL5' && (loyalty.stamps >= 5 || loyalty.rewardsUnlocked > 0)) {
      setAppliedPromo({ code: 'LOYAL5', percent: 30 });
      setPromoInput('LOYAL5');
      setPromoError('');
      return;
    }

    const matchingPromo = promotions.find(
      (p) => p.active && p.code?.trim().toUpperCase() === normalized
    );
    if (matchingPromo) {
      setAppliedPromo({
        code: normalized,
        percent: matchingPromo.discountPercent ?? 15,
      });
      setPromoInput(normalized);
      setPromoError('');
      return;
    }

    if (
      promoBanner?.enabled &&
      promoBanner.code &&
      promoBanner.code.trim().toUpperCase() === normalized
    ) {
      setAppliedPromo({ code: normalized, percent: 20 });
      setPromoInput(normalized);
      setPromoError('');
      return;
    }

    setPromoError(copy.promoInvalid);
  };

  const guestBreakdown = useMemo(() => {
    const groups = new Map<string, number>();
    cart.forEach((entry) => {
      const label =
        entry.guestTag?.trim() || (isAr ? 'طلب عام / مشاركة' : 'Shared / General');
      const addonsSum = (entry.addons ?? []).reduce((aSum, a) => aSum + a.price, 0);
      const lineTotal =
        (entry.item.price + (entry.variant?.priceDelta ?? 0) + addonsSum) *
        entry.quantity;
      groups.set(label, (groups.get(label) ?? 0) + lineTotal);
    });
    const extraFees = deliveryFee + serviceCharge;
    const count = Math.max(groups.size, 1);
    return Array.from(groups.entries()).map(([guest, itemsSum]) => ({
      guest,
      itemsSum,
      totalWithShare: itemsSum + extraFees / count,
    }));
  }, [cart, deliveryFee, serviceCharge, isAr]);

  if (!open) return null;

  const validateAndBuildOrder = (): SubmittedOrder | null => {
    if (cart.length === 0) return null;
    if (!name.trim() || !phone.trim()) {
      setValidationError(
        isAr
          ? 'برجاء إدخال الاسم ورقم الموبايل لإتمام الطلب.'
          : 'Please enter your name and phone number to continue.'
      );
      return null;
    }
    if (orderType === 'dine-in' && !tableNumber.trim()) {
      setValidationError(
        isAr ? 'برجاء إدخال رقم الطاولة.' : 'Please enter your table number.'
      );
      return null;
    }
    if (orderType === 'delivery' && !address.trim()) {
      setValidationError(
        isAr ? 'برجاء إدخال عنوان التوصيل.' : 'Please enter your delivery address.'
      );
      return null;
    }

    setValidationError('');

    if (saveProfile) {
      onSaveCustomerProfile({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        preferredOrderType: orderType,
        lastTableNumber: tableNumber.trim(),
        hallName: hallName.trim() || undefined,
      });
    }

    return {
      orderNumber: `SQ-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toLocaleTimeString(isAr ? 'ar-EG' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      orderType,
      status: 'preparing',
      hallName: orderType === 'dine-in' && hallName.trim() ? hallName.trim() : undefined,
      tableNumber: orderType === 'dine-in' ? tableNumber.trim() : undefined,
      estimatedPrepMinutes,
      branchName: activeBranch
        ? isAr
          ? activeBranch.nameAr
          : activeBranch.nameEn
        : undefined,
      deliveryZoneName:
        orderType === 'delivery' && selectedZone
          ? isAr
            ? selectedZone.nameAr
            : selectedZone.nameEn
          : undefined,
      deliveryFee: deliveryFee > 0 ? deliveryFee : undefined,
      serviceCharge: serviceCharge > 0 ? serviceCharge : undefined,
      promoCode: appliedPromo?.code,
      discountAmount: discountAmount > 0 ? discountAmount : undefined,
      splitGuests: splitMode === 'equal' ? splitGuests : undefined,
      customer: {
        name: name.trim(),
        phone: phone.trim(),
        address: orderType === 'delivery' ? address.trim() : undefined,
      },
      items: [...cart],
      subtotal,
      total: grandTotal,
      notes: notes.trim() || undefined,
    };
  };

  const handleConfirmReceipt = () => {
    const built = validateAndBuildOrder();
    if (!built) return;
    playOrderConfirmChime(soundEnabled);
    onOrderSubmitted?.(built);
    setReceipt(built);
    setAppliedPromo(null);
    setPromoInput('');
    onClearCart();
  };

  const handleSendWhatsapp = () => {
    const built = validateAndBuildOrder();
    if (!built) return;
    playOrderConfirmChime(soundEnabled);
    onOrderSubmitted?.(built);
    const promoNote = built.promoCode
      ? `${built.notes ? built.notes + ' | ' : ''}Promo ${built.promoCode} (-${built.discountAmount})`
      : built.notes;
    const href = buildWhatsappOrderLink({
      restaurant,
      targetWhatsapp: activeBranch?.whatsapp || restaurant.whatsapp,
      branchName: built.branchName,
      deliveryZoneName: built.deliveryZoneName,
      deliveryFee: built.deliveryFee,
      serviceCharge: built.serviceCharge,
      splitGuests: built.splitGuests,
      items: built.items,
      orderType: built.orderType,
      tableNumber: built.tableNumber,
      customerName: built.customer.name,
      customerPhone: built.customer.phone,
      customerAddress: built.customer.address,
      notes: promoNote,
      total: built.total,
      lang,
    });
    setReceipt(built);
    setAppliedPromo(null);
    setPromoInput('');
    onClearCart();
    window.open(href, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadInvoice = (order: SubmittedOrder) => {
    const rowsHtml = order.items
      .map((entry) => {
        const addonsSum = (entry.addons ?? []).reduce((s, a) => s + a.price, 0);
        const price =
          (entry.item.price + (entry.variant?.priceDelta ?? 0) + addonsSum) *
          entry.quantity;
        const itemTitle = isAr ? entry.item.nameAr : entry.item.nameEn;
        return `<tr>
          <td style="padding:8px 0;border-bottom:1px solid #e5e7eb;">
            <strong>${entry.quantity}× ${itemTitle}</strong>
            ${entry.variant ? `<div style="font-size:12px;color:#6b7280;">${isAr ? entry.variant.labelAr : entry.variant.labelEn}</div>` : ''}
            ${entry.guestTag ? `<div style="font-size:11px;color:#d97706;">@${entry.guestTag}</div>` : ''}
          </td>
          <td style="padding:8px 0;border-bottom:1px solid #e5e7eb;text-align:end;font-weight:700;">
            ${formatPrice(price, lang, restaurant)}
          </td>
        </tr>`;
      })
      .join('');

    const html = `<!doctype html>
<html lang="${lang}" dir="${isAr ? 'rtl' : 'ltr'}">
<head>
  <meta charset="utf-8" />
  <title>${order.orderNumber} - ${isAr ? restaurant.nameAr : restaurant.nameEn}</title>
</head>
<body style="font-family:system-ui,sans-serif;background:#f8fafc;padding:24px;color:#0f172a;">
  <div style="max-width:460px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;">
    <h1 style="margin:0 0 4px;font-size:20px;">${isAr ? restaurant.nameAr : restaurant.nameEn}</h1>
    <p style="margin:0 0 12px;color:#64748b;font-size:13px;">${order.orderNumber} · ${order.createdAt}${order.branchName ? ` · ${order.branchName}` : ''}</p>
    <div style="background:#f8fafc;border-radius:10px;padding:12px;font-size:13px;margin-bottom:16px;">
      <div><strong>${order.customer.name}</strong> · ${order.customer.phone}</div>
      ${order.tableNumber ? `<div>${copy.tableNumber}: #${order.tableNumber}</div>` : ''}
      ${order.customer.address ? `<div>${order.customer.address}</div>` : ''}
    </div>
    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      ${rowsHtml}
    </table>
    <div style="margin-top:14px;font-size:13px;color:#475569;">
      ${order.discountAmount ? `<div style="display:flex;justify-content:space-between;color:#059669;"><span>${copy.discountLabel} (${order.promoCode})</span><span>-${formatPrice(order.discountAmount, lang, restaurant)}</span></div>` : ''}
      ${order.deliveryFee ? `<div style="display:flex;justify-content:space-between;"><span>${copy.deliveryFeeLabel}</span><span>${formatPrice(order.deliveryFee, lang, restaurant)}</span></div>` : ''}
      ${order.serviceCharge ? `<div style="display:flex;justify-content:space-between;"><span>${copy.serviceChargeLabel}</span><span>${formatPrice(order.serviceCharge, lang, restaurant)}</span></div>` : ''}
    </div>
    <div style="display:flex;justify-content:space-between;margin-top:12px;padding-top:12px;border-top:2px solid #0f172a;font-size:18px;font-weight:800;">
      <span>${copy.total}</span>
      <span>${formatPrice(order.total, lang, restaurant)}</span>
    </div>
    ${order.splitGuests && order.splitGuests > 1 ? `<p style="margin-top:8px;font-size:12px;color:#059669;">${copy.perPerson} (${order.splitGuests}): ${formatPrice(order.total / order.splitGuests, lang, restaurant)}</p>` : ''}
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${order.orderNumber}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={copy.checkoutTitle}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-s border-stone-200 bg-white text-stone-900 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" style={{ color: 'var(--primary-color)' }} />
            <h2 className="text-base font-bold">
              {receipt ? copy.orderConfirmed : copy.checkoutTitle}
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              title={copy.kitchenSound}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                soundEnabled
                  ? 'border-stone-200 text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800'
                  : 'border-stone-200 text-stone-400 dark:border-zinc-800'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.closeVideo}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-stone-100 dark:hover:bg-zinc-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 studio-scroll">
          {receipt ? (
            <div className="space-y-5">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-center dark:border-emerald-900/50 dark:bg-emerald-950/30">
                <CheckCircle2 className="mx-auto mb-2 h-9 w-9 text-emerald-600 dark:text-emerald-400" />
                <p className="text-base font-bold">{copy.orderConfirmed}</p>
                <p className="mt-1 text-xs text-stone-600 dark:text-zinc-400 tabular-nums">
                  {receipt.orderNumber} · {receipt.createdAt}
                </p>
                {receipt.branchName && (
                  <p className="mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    {receipt.branchName}
                  </p>
                )}
                {receipt.estimatedPrepMinutes && (
                  <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-stone-700 tabular-nums dark:text-zinc-300">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{copy.estimatedWaitLabel}: ~{receipt.estimatedPrepMinutes} {copy.minutes}</span>
                  </p>
                )}
              </div>

              <div className="space-y-3 rounded-xl border border-stone-200 bg-stone-50 p-4 text-sm dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex justify-between text-xs text-stone-500 dark:text-zinc-400">
                  <span>{copy.orderTypes[receipt.orderType]}</span>
                  {(receipt.hallName || receipt.tableNumber) && (
                    <span className="tabular-nums">
                      {receipt.hallName ? `${receipt.hallName} · ` : ''}
                      {receipt.tableNumber ? `${copy.tableNumber}: ${receipt.tableNumber}` : ''}
                    </span>
                  )}
                </div>
                <div className="border-t border-stone-200 pt-2 text-xs dark:border-zinc-800">
                  <p className="font-semibold">{receipt.customer.name}</p>
                  <p className="tabular-nums text-stone-500">{receipt.customer.phone}</p>
                  {receipt.deliveryZoneName && (
                    <p className="text-stone-500">{receipt.deliveryZoneName}</p>
                  )}
                  {receipt.customer.address && (
                    <p className="text-stone-500">{receipt.customer.address}</p>
                  )}
                </div>

                <div className="divide-y divide-stone-200 border-y border-stone-200 py-1 dark:divide-zinc-800 dark:border-zinc-800">
                  {receipt.items.map((entry) => {
                    const addonsSum = (entry.addons ?? []).reduce((s, a) => s + a.price, 0);
                    const price =
                      (entry.item.price + (entry.variant?.priceDelta ?? 0) + addonsSum) *
                      entry.quantity;
                    return (
                      <div
                        key={entry.cartKey}
                        className="flex items-center justify-between gap-2 py-2 text-xs"
                      >
                        <div>
                          <span className="font-semibold">
                            {entry.quantity}×{' '}
                            {isAr ? entry.item.nameAr : entry.item.nameEn}
                          </span>
                          {entry.variant && (
                            <span className="text-stone-500">
                              {' '}
                              ({isAr ? entry.variant.labelAr : entry.variant.labelEn})
                            </span>
                          )}
                          {entry.guestTag && (
                            <span className="ms-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                              @{entry.guestTag}
                            </span>
                          )}
                          {entry.addons && entry.addons.length > 0 && (
                            <p className="text-[11px] text-stone-500">
                              + {entry.addons.map((a) => (isAr ? a.labelAr : a.labelEn)).join(', ')}
                            </p>
                          )}
                        </div>
                        <span className="font-bold tabular-nums">
                          {formatPrice(price, lang, restaurant)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {(receipt.discountAmount || receipt.deliveryFee || receipt.serviceCharge) && (
                  <div className="space-y-1 text-xs text-stone-500 dark:text-zinc-400">
                    {receipt.discountAmount && (
                      <div className="flex justify-between font-semibold text-emerald-600 dark:text-emerald-400">
                        <span>{copy.discountLabel} ({receipt.promoCode})</span>
                        <span className="tabular-nums">
                          -{formatPrice(receipt.discountAmount, lang, restaurant)}
                        </span>
                      </div>
                    )}
                    {receipt.deliveryFee && (
                      <div className="flex justify-between">
                        <span>{copy.deliveryFeeLabel}</span>
                        <span className="tabular-nums">
                          {formatPrice(receipt.deliveryFee, lang, restaurant)}
                        </span>
                      </div>
                    )}
                    {receipt.serviceCharge && (
                      <div className="flex justify-between">
                        <span>{copy.serviceChargeLabel}</span>
                        <span className="tabular-nums">
                          {formatPrice(receipt.serviceCharge, lang, restaurant)}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between pt-1 text-base font-extrabold">
                  <span>{copy.total}</span>
                  <span className="tabular-nums" style={{ color: 'var(--primary-color)' }}>
                    {formatPrice(receipt.total, lang, restaurant)}
                  </span>
                </div>

                {receipt.splitGuests && receipt.splitGuests > 1 && (
                  <div className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
                    {copy.perPerson} ({receipt.splitGuests}):{' '}
                    {formatPrice(receipt.total / receipt.splitGuests, lang, restaurant)}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-200 px-3 py-2.5 text-xs font-semibold hover:bg-stone-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                >
                  <Printer className="h-4 w-4" />
                  <span>{copy.printReceipt}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadInvoice(receipt)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-200 px-3 py-2.5 text-xs font-semibold hover:bg-stone-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                >
                  <Download className="h-4 w-4" />
                  <span>{copy.downloadInvoice}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  onClose();
                }}
                className="inline-flex w-full items-center justify-center rounded-lg px-3 py-2.5 text-xs font-semibold text-white"
                style={{ backgroundColor: 'var(--primary-color)' }}
              >
                {copy.newOrder}
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <ShoppingBag className="mb-3 h-10 w-10 text-stone-300 dark:text-zinc-600" />
              <h3 className="text-base font-bold">{copy.emptyCart}</h3>
              <p className="mt-1 max-w-xs text-xs text-stone-500 dark:text-zinc-400">
                {copy.emptyCartSub}
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Cart Items */}
              <div className="divide-y divide-stone-200 dark:divide-zinc-800">
                {cart.map((entry) => {
                  const addonsSum = (entry.addons ?? []).reduce((s, a) => s + a.price, 0);
                  const unitPrice =
                    entry.item.price + (entry.variant?.priceDelta ?? 0) + addonsSum;
                  const title = isAr ? entry.item.nameAr : entry.item.nameEn;
                  return (
                    <div key={entry.cartKey} className="flex items-start gap-3 py-3">
                      <img
                        src={entry.item.imageUrl}
                        alt={title}
                        referrerPolicy="no-referrer"
                        className="h-14 w-14 shrink-0 rounded-lg object-cover bg-stone-100"
                      />
                      <div className="min-w-0 flex-1">
                        <h4 className="truncate text-sm font-bold">{title}</h4>
                        {entry.variant && (
                          <p className="text-xs text-stone-500 dark:text-zinc-400">
                            {isAr ? entry.variant.labelAr : entry.variant.labelEn}
                          </p>
                        )}
                        {entry.addons && entry.addons.length > 0 && (
                          <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                            + {entry.addons.map((a) => (isAr ? a.labelAr : a.labelEn)).join(' · ')}
                          </p>
                        )}
                        {entry.spiceLevel && (
                          <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                            {copy.spiceLabel}: {copy.spiceLevels[entry.spiceLevel]}
                          </p>
                        )}
                        {entry.notes && (
                          <p className="mt-0.5 text-[11px] text-amber-700 dark:text-amber-400">
                            {entry.notes}
                          </p>
                        )}
                        {onUpdateGuestTag && (
                          <input
                            type="text"
                            value={entry.guestTag ?? ''}
                            onChange={(e) => onUpdateGuestTag(entry.cartKey, e.target.value)}
                            placeholder={`@${isAr ? 'اسم الفرد' : 'Guest'}`}
                            className="mt-1 w-28 rounded border border-stone-200 bg-stone-50 px-1.5 py-0.5 text-[10px] dark:border-zinc-700 dark:bg-zinc-800"
                          />
                        )}
                        <p
                          className="mt-1 text-xs font-bold tabular-nums"
                          style={{ color: 'var(--primary-color)' }}
                        >
                          {formatPrice(unitPrice * entry.quantity, lang, restaurant)}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <button
                          type="button"
                          onClick={() => onRemoveItem(entry.cartKey)}
                          aria-label="Remove item"
                          className="text-stone-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <div className="flex items-center gap-1 rounded-md border border-stone-200 px-1 py-0.5 dark:border-zinc-700">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(entry.cartKey, -1)}
                            className="inline-flex h-6 w-6 items-center justify-center rounded hover:bg-stone-100 dark:hover:bg-zinc-800"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-5 text-center text-xs font-bold tabular-nums">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(entry.cartKey, 1)}
                            className="inline-flex h-6 w-6 items-center justify-center rounded hover:bg-stone-100 dark:hover:bg-zinc-800"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Multi-Branch Selector */}
              {branches.length > 0 && (
                <div className="space-y-1.5 border-t border-stone-200 pt-4 dark:border-zinc-800">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-stone-700 dark:text-zinc-300">
                    <Store className="h-3.5 w-3.5" style={{ color: 'var(--primary-color)' }} />
                    <span>{copy.selectBranch}</span>
                  </label>
                  <select
                    value={activeBranch?.id ?? ''}
                    onChange={(e) => {
                      onSelectBranch?.(e.target.value);
                      const nextBranch = branches.find((b) => b.id === e.target.value);
                      if (nextBranch?.deliveryZones[0]) {
                        setSelectedZoneId(nextBranch.deliveryZones[0].id);
                      }
                    }}
                    className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold focus:border-stone-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id} disabled={!b.isOpen}>
                        {isAr ? b.nameAr : b.nameEn}
                        {!b.isOpen ? (isAr ? ' (مغلق)' : ' (Closed)') : ''}
                      </option>
                    ))}
                  </select>
                  {activeBranch && (
                    <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                      {isAr ? activeBranch.addressAr : activeBranch.addressEn} ·{' '}
                      {isAr ? activeBranch.hoursAr : activeBranch.hoursEn}
                    </p>
                  )}
                </div>
              )}

              {/* Order Type Selector */}
              <div className="space-y-2 border-t border-stone-200 pt-4 dark:border-zinc-800">
                <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-stone-100 p-1 dark:bg-zinc-800">
                  {(['dine-in', 'takeaway', 'delivery'] as OrderType[]).map((mode) => {
                    const active = orderType === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setOrderType(mode)}
                        className={`rounded-lg py-2 text-xs font-semibold transition ${
                          active
                            ? 'bg-white text-stone-900 shadow-xs dark:bg-zinc-700 dark:text-white'
                            : 'text-stone-600 hover:text-stone-900 dark:text-zinc-400'
                        }`}
                      >
                        {copy.orderTypes[mode]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Delivery Zone Selector (when delivery) */}
              {orderType === 'delivery' && activeBranch && activeBranch.deliveryZones.length > 0 && (
                <label className="block space-y-1">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-stone-700 dark:text-zinc-300">
                    <MapPin className="h-3.5 w-3.5" style={{ color: 'var(--primary-color)' }} />
                    {copy.deliveryZoneLabel}
                  </span>
                  <select
                    value={selectedZone?.id ?? ''}
                    onChange={(e) => setSelectedZoneId(e.target.value)}
                    className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold focus:border-stone-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800"
                  >
                    {activeBranch.deliveryZones.map((zone) => (
                      <option key={zone.id} value={zone.id}>
                        {isAr ? zone.nameAr : zone.nameEn} · {formatPrice(zone.fee, lang, restaurant)} ({zone.estimatedMinutes} {copy.minutes})
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {/* Split Bill & Service Charge Panel */}
              <div className="space-y-3 rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold">
                    <Users className="h-3.5 w-3.5" style={{ color: 'var(--primary-color)' }} />
                    <span>{copy.splitBillTitle}</span>
                  </span>
                  <div className="flex items-center gap-1">
                    {(['none', 'equal', 'by-guest'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setSplitMode(mode)}
                        className={`rounded-md px-2 py-1 text-[10px] font-semibold transition ${
                          splitMode === mode
                            ? 'bg-stone-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                            : 'bg-white text-stone-600 dark:bg-zinc-900 dark:text-zinc-400'
                        }`}
                      >
                        {mode === 'none'
                          ? isAr
                            ? 'بدون'
                            : 'Off'
                          : mode === 'equal'
                            ? copy.splitEqual
                            : copy.splitByGuest}
                      </button>
                    ))}
                  </div>
                </div>

                {splitMode === 'equal' && (
                  <div className="flex items-center justify-between gap-2 rounded-lg bg-white p-2.5 text-xs dark:bg-zinc-900">
                    <span>{copy.guestsCount}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSplitGuests((g) => Math.max(2, g - 1))}
                        className="inline-flex h-6 w-6 items-center justify-center rounded border border-stone-200 dark:border-zinc-700"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center font-bold tabular-nums">{splitGuests}</span>
                      <button
                        type="button"
                        onClick={() => setSplitGuests((g) => Math.min(12, g + 1))}
                        className="inline-flex h-6 w-6 items-center justify-center rounded border border-stone-200 dark:border-zinc-700"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <span className="font-extrabold tabular-nums" style={{ color: 'var(--primary-color)' }}>
                      {formatPrice(grandTotal / splitGuests, lang, restaurant)}
                    </span>
                  </div>
                )}

                {splitMode === 'by-guest' && (
                  <div className="space-y-1.5 rounded-lg bg-white p-2.5 text-xs dark:bg-zinc-900">
                    {guestBreakdown.map((g) => (
                      <div key={g.guest} className="flex items-center justify-between">
                        <span className="font-semibold">@{g.guest}</span>
                        <span className="font-bold tabular-nums" style={{ color: 'var(--primary-color)' }}>
                          {formatPrice(g.totalWithShare, lang, restaurant)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tip / Service Charge Selector */}
                <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
                  <span className="font-semibold text-stone-600 dark:text-zinc-400">
                    {copy.serviceChargeLabel}
                  </span>
                  <div className="flex items-center gap-1">
                    {[0, 5, 10, 12].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setTipPercent(pct)}
                        className={`rounded-md px-2 py-0.5 font-semibold tabular-nums transition ${
                          tipPercent === pct
                            ? 'text-white'
                            : 'bg-white text-stone-600 dark:bg-zinc-900 dark:text-zinc-400'
                        }`}
                        style={
                          tipPercent === pct
                            ? { backgroundColor: 'var(--primary-color)' }
                            : undefined
                        }
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Customer Details Form */}
              <div className="space-y-3">
                {orderType === 'dine-in' && (
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block space-y-1">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-stone-700 dark:text-zinc-300">
                        <Store className="h-3.5 w-3.5" />
                        {isAr ? 'الصالة' : 'Hall'}
                      </span>
                      <input
                        type="text"
                        value={hallName}
                        onChange={(e) => setHallName(e.target.value)}
                        placeholder={isAr ? 'الصالة الرئيسية' : 'Main Hall'}
                        className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs focus:border-stone-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-stone-700 dark:text-zinc-300">
                        <Utensils className="h-3.5 w-3.5" />
                        {copy.tableNumber}
                      </span>
                      <input
                        type="text"
                        value={tableNumber}
                        onChange={(e) => setTableNumber(e.target.value)}
                        placeholder="12"
                        className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs tabular-nums focus:border-stone-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800"
                      />
                    </label>
                  </div>
                )}

                <label className="block space-y-1">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-stone-700 dark:text-zinc-300">
                    <User className="h-3.5 w-3.5" />
                    {copy.customerName}
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isAr ? 'أحمد محمد' : 'Ahmed Mohamed'}
                    className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm focus:border-stone-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-stone-700 dark:text-zinc-300">
                    {copy.customerPhone}
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01001234567"
                    className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm tabular-nums focus:border-stone-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800"
                  />
                </label>

                {orderType === 'delivery' && (
                  <label className="block space-y-1">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-stone-700 dark:text-zinc-300">
                      <MapPin className="h-3.5 w-3.5" />
                      {copy.customerAddress}
                    </span>
                    <textarea
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder={
                        isAr
                          ? 'الشارع، رقم العمارة، الدور، الشقة...'
                          : 'Street, building, floor, apartment...'
                      }
                      className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm focus:border-stone-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800"
                    />
                  </label>
                )}

                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={copy.notesPlaceholder}
                  className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs focus:border-stone-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800"
                />

                <label className="flex cursor-pointer items-center gap-2 text-xs text-stone-600 dark:text-zinc-400">
                  <input
                    type="checkbox"
                    checked={saveProfile}
                    onChange={(e) => setSaveProfile(e.target.checked)}
                    className="rounded border-stone-300"
                  />
                  <span>{copy.saveProfile}</span>
                </label>

                {validationError && (
                  <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                    {validationError}
                  </p>
                )}
              </div>

              {/* Promo Code Redemption */}
              <div className="space-y-2 border-t border-stone-200 pt-4 dark:border-zinc-800">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Tag className="pointer-events-none absolute top-1/2 start-2.5 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder={copy.promoCodeInput}
                      className="w-full rounded-lg border border-stone-200 bg-stone-50 py-1.5 ps-8 pe-2.5 text-xs uppercase focus:outline-none dark:border-zinc-700 dark:bg-zinc-800"
                    />
                  </div>
                  {appliedPromo ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedPromo(null);
                        setPromoInput('');
                        setPromoError('');
                      }}
                      className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-semibold hover:bg-stone-100 dark:border-zinc-700"
                    >
                      {copy.removePromo}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleApplyPromoCode()}
                      className="rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white"
                      style={{ backgroundColor: 'var(--primary-color)' }}
                    >
                      {copy.applyPromo}
                    </button>
                  )}
                </div>
                {promoBanner?.enabled && promoBanner.code && !appliedPromo && (
                  <button
                    type="button"
                    onClick={() => handleApplyPromoCode(promoBanner.code)}
                    className="text-[11px] font-semibold underline"
                    style={{ color: 'var(--primary-color)' }}
                  >
                    {isAr
                      ? `تطبيق كود العرض النشط: ${promoBanner.code}`
                      : `Use active promo code: ${promoBanner.code}`}
                  </button>
                )}
                {promoError && <p className="text-[11px] font-medium text-rose-600">{promoError}</p>}
              </div>

              {/* Digital Loyalty Stamp Card + Kitchen Smart Wait Estimator */}
              <div className="space-y-2.5 rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-bold">
                    <Clock className="h-3.5 w-3.5 text-amber-500" />
                    <span>{copy.estimatedWaitLabel}</span>
                  </span>
                  <span className="font-black tabular-nums" style={{ color: 'var(--primary-color)' }}>
                    ~{estimatedPrepMinutes} {copy.minutes}
                  </span>
                </div>
                <div className="border-t border-stone-200 pt-2 dark:border-zinc-800">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-bold">
                      <Award className="h-3.5 w-3.5 text-amber-500" />
                      <span>{copy.loyaltyTitle}</span>
                    </span>
                    <span className="text-[11px] font-extrabold tabular-nums">
                      {Math.min(5, loyalty.stamps)} / 5
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-5 gap-1.5">
                    {[0, 1, 2, 3, 4].map((slot) => {
                      const filled = slot < (loyalty.stamps % 5 === 0 && loyalty.stamps > 0 ? 5 : loyalty.stamps % 5);
                      return (
                        <div
                          key={slot}
                          className={`flex h-6 items-center justify-center rounded border text-[10px] font-black ${
                            filled
                              ? 'border-transparent text-white'
                              : 'border-dashed border-stone-300 text-stone-400 dark:border-zinc-700'
                          }`}
                          style={filled ? { backgroundColor: 'var(--primary-color)' } : undefined}
                        >
                          {filled ? '★' : slot + 1}
                        </div>
                      );
                    })}
                  </div>
                  {(loyalty.stamps >= 5 || loyalty.rewardsUnlocked > 0) && !appliedPromo && (
                    <button
                      type="button"
                      onClick={() => handleApplyPromoCode('LOYAL5')}
                      className="mt-2 text-[11px] font-bold underline"
                      style={{ color: 'var(--primary-color)' }}
                    >
                      {copy.loyaltyRewardReady}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {!receipt && cart.length > 0 && (
          <div className="space-y-3 border-t border-stone-200 bg-stone-50 p-5 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="space-y-1 text-xs text-stone-500 dark:text-zinc-400">
              <div className="flex items-center justify-between">
                <span>{copy.subtotal}</span>
                <span className="tabular-nums">{formatPrice(subtotal, lang, restaurant)}</span>
              </div>
              {discountAmount > 0 && appliedPromo && (
                <div className="flex items-center justify-between font-semibold text-emerald-600 dark:text-emerald-400">
                  <span>{copy.discountLabel} ({appliedPromo.code})</span>
                  <span className="tabular-nums">-{formatPrice(discountAmount, lang, restaurant)}</span>
                </div>
              )}
              {deliveryFee > 0 && (
                <div className="flex items-center justify-between">
                  <span>{copy.deliveryFeeLabel}</span>
                  <span className="tabular-nums">{formatPrice(deliveryFee, lang, restaurant)}</span>
                </div>
              )}
              {serviceCharge > 0 && (
                <div className="flex items-center justify-between">
                  <span>{copy.serviceChargeLabel}</span>
                  <span className="tabular-nums">{formatPrice(serviceCharge, lang, restaurant)}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-stone-200 pt-2 text-sm dark:border-zinc-800">
              <span className="font-bold">{copy.total}</span>
              <span className="text-lg font-extrabold tabular-nums">
                {formatPrice(grandTotal, lang, restaurant)}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={handleSendWhatsapp}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{copy.sendWhatsapp}</span>
              </button>
              <button
                type="button"
                onClick={handleConfirmReceipt}
                className="inline-flex w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
                style={{ backgroundColor: 'var(--primary-color)' }}
              >
                {copy.confirmReceipt}
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
