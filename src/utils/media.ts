import { CartItem, Language, OrderType, RestaurantProfile, ThemeId } from '../types/menu';

export interface VideoEmbedInfo {
  kind: 'youtube' | 'vimeo' | 'mp4';
  embedUrl: string;
}

export function getVideoEmbedInfo(rawUrl?: string): VideoEmbedInfo | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  const url = rawUrl.trim();

  // YouTube standard, short, or shorts URL
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i
  );
  if (ytMatch && ytMatch[1]) {
    return {
      kind: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0&modestbranding=1`,
    };
  }

  // Vimeo URL
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      kind: 'vimeo',
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
    };
  }

  // Direct MP4 / WebM / data video
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url) || url.startsWith('data:video/') || url.startsWith('blob:')) {
    return {
      kind: 'mp4',
      embedUrl: url,
    };
  }

  return null;
}

export function formatPrice(amount: number, lang: Language, restaurant: RestaurantProfile): string {
  const formatted = Number.isInteger(amount) ? amount.toString() : amount.toFixed(2);
  return lang === 'ar'
    ? `${formatted} ${restaurant.currencyAr}`
    : `${formatted} ${restaurant.currencyEn}`;
}

export function buildCustomerUrl(
  theme: ThemeId,
  lang: Language,
  mode: 'customer' | 'studio' = 'customer',
  opts?: { hall?: string; table?: string }
): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  url.searchParams.set('mode', mode);
  url.searchParams.set('theme', theme);
  url.searchParams.set('lang', lang);
  if (opts?.hall) {
    url.searchParams.set('hall', opts.hall);
  } else {
    url.searchParams.delete('hall');
  }
  if (opts?.table) {
    url.searchParams.set('table', opts.table);
  } else {
    url.searchParams.delete('table');
  }
  return url.toString();
}

export function buildWhatsappOrderLink(params: {
  restaurant: RestaurantProfile;
  targetWhatsapp?: string;
  branchName?: string;
  deliveryZoneName?: string;
  deliveryFee?: number;
  serviceCharge?: number;
  splitGuests?: number;
  items: CartItem[];
  orderType: OrderType;
  tableNumber?: string;
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  notes?: string;
  total: number;
  lang: Language;
}): string {
  const {
    restaurant,
    targetWhatsapp,
    branchName,
    deliveryZoneName,
    deliveryFee = 0,
    serviceCharge = 0,
    splitGuests = 1,
    items,
    orderType,
    tableNumber,
    customerName,
    customerPhone,
    customerAddress,
    notes,
    total,
    lang,
  } = params;

  const cleanPhone = (targetWhatsapp || restaurant.whatsapp).replace(/[^\d]/g, '');
  const isAr = lang === 'ar';
  const currency = isAr ? restaurant.currencyAr : restaurant.currencyEn;

  const typeLabel =
    orderType === 'dine-in'
      ? isAr
        ? `صالة - طاولة رقم ${tableNumber || '-'}`
        : `Dine-In - Table #${tableNumber || '-'}`
      : orderType === 'takeaway'
        ? isAr
          ? 'تيك أواي'
          : 'Takeaway'
        : isAr
          ? 'دليفري'
          : 'Delivery';

  const lines = items.map((entry, idx) => {
    const itemName = isAr ? entry.item.nameAr : entry.item.nameEn;
    const variantName = entry.variant
      ? ` (${isAr ? entry.variant.labelAr : entry.variant.labelEn})`
      : '';
    const addonsSum = (entry.addons ?? []).reduce((s, a) => s + a.price, 0);
    const addonsText =
      entry.addons && entry.addons.length > 0
        ? ` + [${entry.addons.map((a) => (isAr ? a.labelAr : a.labelEn)).join(', ')}]`
        : '';
    const spiceText = entry.spiceLevel
      ? ` [${isAr ? (entry.spiceLevel === 'hot' ? 'حار' : entry.spiceLevel === 'medium' ? 'وسط' : 'عادي') : entry.spiceLevel}]`
      : '';
    const guestText = entry.guestTag ? ` (@${entry.guestTag})` : '';
    const unitPrice = entry.item.price + (entry.variant?.priceDelta ?? 0) + addonsSum;
    const lineTotal = unitPrice * entry.quantity;
    return `${idx + 1}. ${itemName}${variantName}${addonsText}${spiceText}${guestText} × ${entry.quantity} = ${lineTotal} ${currency}${
      entry.notes ? ` [${entry.notes}]` : ''
    }`;
  });

  const header = isAr
    ? `طلب جديد - ${restaurant.nameAr}`
    : `New Order - ${restaurant.nameEn}`;

  const body = [
    header,
    branchName ? `${isAr ? 'الفرع' : 'Branch'}: ${branchName}` : '',
    `----------------`,
    `${isAr ? 'نوع الطلب' : 'Order Type'}: ${typeLabel}`,
    `${isAr ? 'العميل' : 'Customer'}: ${customerName}`,
    `${isAr ? 'الهاتف' : 'Phone'}: ${customerPhone}`,
    orderType === 'delivery' && deliveryZoneName
      ? `${isAr ? 'المنطقة' : 'Zone'}: ${deliveryZoneName} (${deliveryFee} ${currency})`
      : '',
    orderType === 'delivery' && customerAddress
      ? `${isAr ? 'العنوان' : 'Address'}: ${customerAddress}`
      : '',
    `----------------`,
    ...lines,
    `----------------`,
    deliveryFee > 0 ? `${isAr ? 'رسوم التوصيل' : 'Delivery Fee'}: ${deliveryFee} ${currency}` : '',
    serviceCharge > 0 ? `${isAr ? 'الخدمة/الإكرامية' : 'Service/Tip'}: ${serviceCharge.toFixed(2)} ${currency}` : '',
    `${isAr ? 'الإجمالي' : 'Total'}: ${total.toFixed(2)} ${currency}`,
    splitGuests > 1
      ? `${isAr ? 'تقسيم الحساب على' : 'Split between'} ${splitGuests}: ${(total / splitGuests).toFixed(2)} ${currency} / ${isAr ? 'فرد' : 'person'}`
      : '',
    notes ? `${isAr ? 'ملاحظات' : 'Notes'}: ${notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(body)}`;
}
