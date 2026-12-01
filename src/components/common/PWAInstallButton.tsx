import React, { useState } from 'react';
import { Download, Share2, WifiOff, X } from 'lucide-react';
import { Language } from '../../types/menu';
import { useOnlineStatus, usePWAInstall } from '../../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ lang: Language }> = ({ lang }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const isAr = lang === 'ar';

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-stone-800 transition hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700 whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5" style={{ color: 'var(--primary-color)' }} />
        <span className="hidden md:inline">
          {isAr ? 'تثبيت التطبيق' : 'Install App'}
        </span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 whitespace-nowrap shrink-0"
        title={isAr ? 'تثبيت المنيو كتطبيق PWA' : 'Install Menu PWA'}
      >
        <Download className="h-3.5 w-3.5" style={{ color: 'var(--primary-color)' }} />
        <span className="hidden lg:inline">
          {isIOS ? (isAr ? 'تثبيت iOS' : 'Install iOS') : isAr ? 'تثبيت PWA' : 'Install PWA'}
        </span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-5 text-stone-900 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold">
                {isAr ? 'تثبيت المنيو على الشاشة الرئيسية' : 'Install to Home Screen'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-stone-100 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-stone-600 dark:text-zinc-300">
              {isIOS ? (
                isAr ? (
                  <>
                    1. اضغط على زر <strong>المشاركة (Share)</strong> في شريط Safari.<br />
                    2. اختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong> لتشغيل المنيو كتطبيق بدون إنترنت.
                  </>
                ) : (
                  <>
                    1. Tap the <strong>Share</strong> icon in Safari.<br />
                    2. Scroll down and tap <strong>Add to Home Screen</strong> for instant offline access.
                  </>
                )
              ) : isAr ? (
                'من قائمة المتصفح (⋮) اختر "تثبيت التطبيق / Install app" لحفظ المنيو وتشغيله أوفلاين بالكامل على جهازك.'
              ) : (
                'Open your browser menu (⋮) and choose "Install app" or "Add to Home Screen" for full offline menu access.'
              )}
            </p>
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 p-3 text-[11px] text-stone-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
              <Share2 className="h-4 w-4 shrink-0" style={{ color: 'var(--primary-color)' }} />
              <span>
                {isAr
                  ? 'يعمل بالكامل دون اتصال بالإنترنت بعد التحميل الأول مع حفظ السلة والسمات محلياً.'
                  : 'Works completely offline after first load with local cart and theme persistence.'}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC<{ lang: Language }> = ({ lang }) => {
  const isOnline = useOnlineStatus();
  const isAr = lang === 'ar';

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 start-4 z-50 flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>
        {isAr
          ? 'وضع عدم الاتصال — يتم تشغيل المنيو من الذاكرة المحلية'
          : 'Offline Mode — Running menu from local cache'}
      </span>
    </div>
  );
};
