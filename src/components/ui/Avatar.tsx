import React from 'react';
import { cn } from '../../lib/utils/cn';
import { PeerlyAvatarSVG } from '../avatar/PeerlyAvatarSVG';
import { AvatarConfig } from '../../types/avatar';

export interface AvatarProps {
  src?: string;
  alt?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  status?: 'online' | 'busy' | 'away' | 'offline';
  className?: string;
  seed?: string;
  bgColor?: string;
  config?: AvatarConfig | null;
  useVector?: boolean;
}

const SIZE_PIXELS: Record<NonNullable<AvatarProps['size']>, number> = {
  xs: 20,
  sm: 28,
  md: 36,
  lg: 48,
  xl: 64,
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt,
  name = 'Student',
  size = 'md',
  status,
  className,
  seed,
  bgColor,
  config,
  useVector = true,
}) => {
  const [imageError, setImageError] = React.useState(false);

  const safeName = typeof name === 'string' && name.trim() ? name : 'Student';
  const initials = safeName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'P';

  const sizeStyles = {
    xs: 'w-5 h-5 text-[9px] aspect-square',
    sm: 'w-7 h-7 text-[11px] aspect-square',
    md: 'w-9 h-9 text-xs aspect-square',
    lg: 'w-12 h-12 text-sm aspect-square',
    xl: 'w-16 h-16 text-base aspect-square',
  };

  const statusSizeStyles = {
    xs: 'w-1.5 h-1.5 ring-[1px]',
    sm: 'w-2 h-2 ring-[1.5px]',
    md: 'w-2.5 h-2.5 ring-2',
    lg: 'w-3 h-3 ring-2',
    xl: 'w-3.5 h-3.5 ring-2',
  };

  const statusColors = {
    online: 'bg-emerald-400',
    busy: 'bg-rose-500',
    away: 'bg-amber-400',
    offline: 'bg-[#8E97A4]',
  };

  const getSeedBg = (str: string) => {
    const colors = [
      'from-[#1E2530] to-[#11151A] text-[#60A5FA]',
      'from-[#1A233A] to-[#11151A] text-[#38BDF8]',
      'from-[#1C2030] to-[#0E1217] text-[#818CF8]',
      'from-[#16232E] to-[#0B0D10] text-[#34D399]',
      'from-[#241F35] to-[#0E1217] text-[#C084FC]',
    ];
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  const seedStyle = getSeedBg(seed || name);
  const pixelDim = SIZE_PIXELS[size];

  return (
    <div className={cn('relative inline-flex shrink-0 select-none aspect-square', className)}>
      {useVector && (config || seed) && !src ? (
        <div className={cn('rounded-full overflow-hidden border border-[#1A1F26]', sizeStyles[size])}>
          <PeerlyAvatarSVG
            config={config}
            seed={seed || name}
            size="full"
            showAura={false}
          />
        </div>
      ) : (
        <div
          style={bgColor ? { backgroundColor: bgColor } : undefined}
          className={cn(
            'rounded-full overflow-hidden flex items-center justify-center font-mono font-semibold uppercase tracking-wider border border-[#1A1F26] bg-gradient-to-br',
            sizeStyles[size],
            !bgColor && seedStyle
          )}
        >
          {src && !imageError ? (
            <img
              src={src}
              alt={alt || name}
              width={pixelDim}
              height={pixelDim}
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover aspect-square"
            />
          ) : (
            <span>{initials}</span>
          )}
        </div>
      )}

      {status && (
        <span
          className={cn(
            'absolute bottom-0 right-0 rounded-full ring-[#000000]',
            statusSizeStyles[size],
            statusColors[status]
          )}
          aria-label={`Status: ${status}`}
        />
      )}
    </div>
  );
};
