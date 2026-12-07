import React, { useState } from 'react';

interface AvatarProps {
  src?: string;
  initials: string;
  gradient: string;
  alt: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  online?: boolean;
  storyRing?: 'unseen' | 'seen' | 'none';
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-7 h-7 text-[11px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl',
};

const DOT_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-2 h-2 border',
  sm: 'w-2.5 h-2.5 border-[1.5px]',
  md: 'w-3 h-3 border-2',
  lg: 'w-3.5 h-3.5 border-2',
  xl: 'w-4 h-4 border-2',
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  initials,
  gradient,
  alt,
  size = 'md',
  online = false,
  storyRing = 'none',
}) => {
  const [imgError, setImgError] = useState(false);

  const ringWrapper =
    storyRing === 'unseen'
      ? 'p-[2px] rounded-full bg-gradient-to-tr from-indigo-500 via-indigo-400 to-cyan-400'
      : storyRing === 'seen'
        ? 'p-[2px] rounded-full bg-slate-300 dark:bg-slate-700'
        : '';

  const innerRing =
    storyRing !== 'none'
      ? 'p-[2px] rounded-full bg-white dark:bg-slate-900'
      : '';

  return (
    <div className={`relative inline-flex shrink-0 ${ringWrapper}`}>
      <div className={innerRing}>
        <div
          className={`${SIZE_CLASSES[size]} rounded-full overflow-hidden flex items-center justify-center font-display font-semibold text-white bg-gradient-to-br ${gradient} select-none`}
        >
          {src && !imgError ? (
            <img
              src={src}
              alt={alt}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <span>{initials}</span>
          )}
        </div>
      </div>
      {online && (
        <span
          aria-label="Online"
          className={`absolute bottom-0 right-0 rounded-full bg-emerald-500 border-white dark:border-slate-900 ${DOT_CLASSES[size]}`}
        />
      )}
    </div>
  );
};
