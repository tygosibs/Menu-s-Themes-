import React, { useState } from 'react';
import { Play, UtensilsCrossed, X } from 'lucide-react';
import { getVideoEmbedInfo } from '../../utils/media';

interface FoodMediaProps {
  imageUrl?: string;
  videoUrl?: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  playLabel?: string;
  closeLabel?: string;
}

export const FoodMedia: React.FC<FoodMediaProps> = ({
  imageUrl,
  videoUrl,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
  playLabel = 'Play',
  closeLabel = 'Close',
}) => {
  const [imgError, setImgError] = useState(false);
  const [playingVideo, setPlayingVideo] = useState(false);
  const videoInfo = getVideoEmbedInfo(videoUrl);

  if (playingVideo && videoInfo) {
    return (
      <div className={`relative w-full overflow-hidden bg-neutral-950 ${aspectClass} ${className}`}>
        {videoInfo.kind === 'mp4' ? (
          <video
            src={videoInfo.embedUrl}
            controls
            autoPlay
            playsInline
            className="h-full w-full object-cover"
          />
        ) : (
          <iframe
            src={videoInfo.embedUrl}
            title={alt}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setPlayingVideo(false);
          }}
          aria-label={closeLabel}
          className="absolute top-2.5 end-2.5 z-10 inline-flex items-center gap-1 rounded-md bg-black/75 px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition hover:bg-black"
        >
          <X className="h-3.5 w-3.5" />
          <span>{closeLabel}</span>
        </button>
      </div>
    );
  }

  const showFallback = !imageUrl || imgError;

  return (
    <div className={`relative w-full overflow-hidden bg-stone-100 dark:bg-zinc-900 ${aspectClass} ${className}`}>
      {showFallback ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-stone-200/80 via-stone-100 to-stone-200/60 p-4 text-center dark:from-zinc-800 dark:via-zinc-900 dark:to-zinc-800">
          <UtensilsCrossed className="h-7 w-7 text-stone-400 dark:text-zinc-500" />
          <span className="line-clamp-2 max-w-[18ch] text-xs font-medium text-stone-600 dark:text-zinc-300">
            {alt}
          </span>
        </div>
      ) : (
        <img
          src={imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      )}

      {videoInfo && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setPlayingVideo(true);
          }}
          className="absolute bottom-2.5 end-2.5 z-10 inline-flex items-center gap-1.5 rounded-md bg-black/75 px-2.5 py-1.5 text-xs font-medium text-white shadow-sm backdrop-blur-sm transition hover:bg-black whitespace-nowrap shrink-0"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span>{playLabel}</span>
        </button>
      )}
    </div>
  );
};
