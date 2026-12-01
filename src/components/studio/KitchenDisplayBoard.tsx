import React, { useMemo, useState } from 'react';
import { BellRing, CheckCircle2, ChefHat, Clock, Trash2, Utensils } from 'lucide-react';
import {
  KitchenOrderStatus,
  Language,
  RestaurantProfile,
  SubmittedOrder,
} from '../../types/menu';
import { formatPrice } from '../../utils/media';
import { playOrderConfirmChime } from '../../utils/soundEffects';

interface KitchenDisplayBoardProps {
  orders: SubmittedOrder[];
  lang: Language;
  restaurant: RestaurantProfile;
  onUpdateStatus: (orderNumber: string, status: KitchenOrderStatus) => void;
  onClearOrders: () => void;
}

export const KitchenDisplayBoard: React.FC<KitchenDisplayBoardProps> = ({
  orders,
  lang,
  restaurant,
  onUpdateStatus,
  onClearOrders,
}) => {
  const isAr = lang === 'ar';
  const [filterStatus, setFilterStatus] = useState<'all' | KitchenOrderStatus>('all');

  const statusMeta: Record<
    KitchenOrderStatus,
    { labelAr: string; labelEn: string; cls: string; next?: KitchenOrderStatus; nextLabelAr?: string; nextLabelEn?: string }
  > = {
    preparing: {
      labelAr: 'قيد التحضير',
      labelEn: 'Preparing',
      cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
      next: 'ready',
      nextLabelAr: 'تجهيز للخدمة',
      nextLabelEn: 'Mark Ready',
    },
    ready: {
      labelAr: 'جاهز للتقديم',
      labelEn: 'Ready',
      cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
      next: 'delivered',
      nextLabelAr: 'تم التسليم',
      nextLabelEn: 'Deliver',
    },
    delivered: {
      labelAr: 'تم التسليم',
      labelEn: 'Delivered',
      cls: 'bg-stone-200 text-stone-700 dark:bg-zinc-800 dark:text-zinc-300',
    },
  };

  const filteredOrders = useMemo(() => {
    if (filterStatus === 'all') return orders;
    return orders.filter((o) => (o.status ?? 'preparing') === filterStatus);
  }, [orders, filterStatus]);

  const analytics = useMemo(() => {
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    const preparingCount = orders.filter((o) => (o.status ?? 'preparing') === 'preparing').length;
    const peakWaitMinutes = 12 + preparingCount * 5;
    const counts = new Map<string, { title: string; qty: number }>();
    orders.forEach((o) => {
      o.items.forEach((entry) => {
        const title = isAr ? entry.item.nameAr : entry.item.nameEn;
        const curr = counts.get(entry.item.id) ?? { title, qty: 0 };
        counts.set(entry.item.id, { title, qty: curr.qty + entry.quantity });
      });
    });
    const topDishes = Array.from(counts.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 3);
    return { totalRevenue, preparingCount, peakWaitMinutes, topDishes };
  }, [orders, isAr]);

  return (
    <div className="space-y-4">
      {/* Header Metrics */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-stone-200 bg-white p-2.5 dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-[10px] text-stone-500 dark:text-zinc-400">
            {isAr ? 'الطلبات' : 'Orders'}
          </p>
          <p className="mt-0.5 text-base font-black tabular-nums">{orders.length}</p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-2.5 dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-[10px] text-stone-500 dark:text-zinc-400">
            {isAr ? 'ضغط المطبخ' : 'Est. Wait'}
          </p>
          <p className="mt-0.5 text-sm font-black text-amber-600 tabular-nums dark:text-amber-400">
            ~{analytics.peakWaitMinutes} {isAr ? 'د' : 'm'}
          </p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-2.5 dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-[10px] text-stone-500 dark:text-zinc-400">
            {isAr ? 'المبيعات' : 'Sales'}
          </p>
          <p
            className="mt-0.5 truncate text-xs font-black tabular-nums"
            style={{ color: 'var(--primary-color)' }}
          >
            {formatPrice(analytics.totalRevenue, lang, restaurant)}
          </p>
        </div>
      </div>

      {/* Top Ordered Summary */}
      {analytics.topDishes.length > 0 && (
        <div className="rounded-xl border border-stone-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
          <p className="mb-2 text-[11px] font-bold text-stone-600 dark:text-zinc-300">
            {isAr ? 'الأكثر طلباً في المطبخ' : 'Top Ordered Items'}
          </p>
          <div className="space-y-1.5 text-xs">
            {analytics.topDishes.map((dish, i) => (
              <div key={i} className="flex items-center justify-between gap-2">
                <span className="truncate font-medium">{dish.title}</span>
                <span className="shrink-0 font-extrabold tabular-nums" style={{ color: 'var(--primary-color)' }}>
                  ×{dish.qty}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter + Chime Test + Clear */}
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {(['all', 'preparing', 'ready', 'delivered'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-bold transition whitespace-nowrap ${
                filterStatus === st
                  ? 'bg-stone-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'bg-white text-stone-600 dark:bg-zinc-950 dark:text-zinc-400'
              }`}
            >
              {st === 'all'
                ? isAr
                  ? 'الكل'
                  : 'All'
                : isAr
                  ? statusMeta[st].labelAr
                  : statusMeta[st].labelEn}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => playOrderConfirmChime(true)}
          title={isAr ? 'تجربة جرس المطبخ' : 'Test Kitchen Bell'}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-stone-200 bg-white text-stone-600 hover:bg-stone-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
        >
          <BellRing className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Live Order Tickets */}
      {filteredOrders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white p-6 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <ChefHat className="mx-auto mb-2 h-7 w-7 text-stone-400" />
          <p className="text-xs font-bold">
            {isAr ? 'لا توجد تذاكر طلبات بعد' : 'No kitchen tickets yet'}
          </p>
          <p className="mt-1 text-[11px] text-stone-500 dark:text-zinc-400">
            {isAr
              ? 'أي طلب يتم تأكيده من السلة سيظهر هنا فوراً للمطبخ.'
              : 'Orders confirmed from the cart drawer appear here live for kitchen prep.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredOrders.map((order) => {
            const st = order.status ?? 'preparing';
            const meta = statusMeta[st];
            return (
              <div
                key={order.orderNumber}
                className="space-y-2 rounded-xl border border-stone-200 bg-white p-3 text-xs dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-extrabold tabular-nums">
                    <Utensils className="h-3.5 w-3.5" style={{ color: 'var(--primary-color)' }} />
                    <span>{order.orderNumber}</span>
                    {order.tableNumber && (
                      <span className="text-[11px] font-semibold text-stone-500">
                        · #{order.tableNumber}
                      </span>
                    )}
                  </div>
                  <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${meta.cls}`}>
                    {isAr ? meta.labelAr : meta.labelEn}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-zinc-400">
                  <span>{order.customer.name}</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="h-3 w-3" />
                    {order.createdAt}
                  </span>
                </div>

                <div className="divide-y divide-stone-100 border-y border-stone-100 py-1 dark:divide-zinc-800 dark:border-zinc-800">
                  {order.items.map((entry) => (
                    <div key={entry.cartKey} className="flex items-center justify-between py-1">
                      <span className="truncate font-medium">
                        {entry.quantity}× {isAr ? entry.item.nameAr : entry.item.nameEn}
                      </span>
                      {entry.guestTag && (
                        <span className="shrink-0 text-[10px] font-bold text-amber-600">
                          @{entry.guestTag}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="font-black tabular-nums" style={{ color: 'var(--primary-color)' }}>
                    {formatPrice(order.total, lang, restaurant)}
                  </span>
                  {meta.next && (
                    <button
                      type="button"
                      onClick={() => {
                        playOrderConfirmChime(true);
                        onUpdateStatus(order.orderNumber, meta.next!);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-white"
                      style={{ backgroundColor: 'var(--primary-color)' }}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{isAr ? meta.nextLabelAr : meta.nextLabelEn}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          <button
            type="button"
            onClick={onClearOrders}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white py-2 text-[11px] font-semibold text-stone-600 hover:bg-stone-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{isAr ? 'مسح سجل الطلبات' : 'Clear Order History'}</span>
          </button>
        </div>
      )}
    </div>
  );
};
