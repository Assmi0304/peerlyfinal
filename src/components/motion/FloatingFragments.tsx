import React from 'react';
import { motion } from 'motion/react';
import { 
  Code2, 
  Sparkles, 
  MessageSquare, 
  GitFork, 
  User, 
  FolderGit2, 
  FileCode2, 
  Terminal,
  Cpu,
  Layers,
  Network
} from 'lucide-react';
import { cn } from '../../lib/utils/cn';

export interface FragmentItem {
  id: number;
  icon: React.ElementType;
  label?: string;
  x: string; // e.g. '18%'
  y: string; // e.g. '30%'
  size: number;
  emergeDelay: number; // in seconds (between 1.5s and 3.0s)
  floatDuration: number;
  baseOpacity: number;
  settledOpacity: number;
  floatDeltaY: number;
  floatDeltaX: number;
}

const FRAGMENTS: FragmentItem[] = [
  // Top Left Quadrant
  { 
    id: 1, 
    icon: Code2, 
    label: '</>', 
    x: '14%', 
    y: '22%', 
    size: 13, 
    emergeDelay: 0.1, 
    floatDuration: 5.2, 
    baseOpacity: 0.18, 
    settledOpacity: 0.32, 
    floatDeltaY: -8, 
    floatDeltaX: 5 
  },
  { 
    id: 2, 
    icon: User, 
    x: '24%', 
    y: '18%', 
    size: 12, 
    emergeDelay: 0.2, 
    floatDuration: 6.0, 
    baseOpacity: 0.14, 
    settledOpacity: 0.26, 
    floatDeltaY: -10, 
    floatDeltaX: -4 
  },
  { 
    id: 3, 
    icon: Terminal, 
    label: '{}', 
    x: '10%', 
    y: '48%', 
    size: 12, 
    emergeDelay: 0.3, 
    floatDuration: 5.6, 
    baseOpacity: 0.16, 
    settledOpacity: 0.28, 
    floatDeltaY: 9, 
    floatDeltaX: 6 
  },

  // Bottom Left Quadrant
  { 
    id: 4, 
    icon: MessageSquare, 
    x: '18%', 
    y: '72%', 
    size: 12, 
    emergeDelay: 0.15, 
    floatDuration: 5.4, 
    baseOpacity: 0.15, 
    settledOpacity: 0.28, 
    floatDeltaY: -7, 
    floatDeltaX: -5 
  },
  { 
    id: 5, 
    icon: Network, 
    label: 'node', 
    x: '28%', 
    y: '82%', 
    size: 13, 
    emergeDelay: 0.35, 
    floatDuration: 6.2, 
    baseOpacity: 0.14, 
    settledOpacity: 0.25, 
    floatDeltaY: 8, 
    floatDeltaX: 7 
  },

  // Top Right Quadrant
  { 
    id: 6, 
    icon: Sparkles, 
    label: '✦', 
    x: '82%', 
    y: '20%', 
    size: 13, 
    emergeDelay: 0.12, 
    floatDuration: 5.0, 
    baseOpacity: 0.20, 
    settledOpacity: 0.36, 
    floatDeltaY: 10, 
    floatDeltaX: -6 
  },
  { 
    id: 7, 
    icon: Layers, 
    x: '72%', 
    y: '16%', 
    size: 12, 
    emergeDelay: 0.25, 
    floatDuration: 5.8, 
    baseOpacity: 0.15, 
    settledOpacity: 0.26, 
    floatDeltaY: -8, 
    floatDeltaX: 5 
  },
  { 
    id: 8, 
    icon: FileCode2, 
    label: '.ts', 
    x: '88%', 
    y: '45%', 
    size: 12, 
    emergeDelay: 0.22, 
    floatDuration: 5.3, 
    baseOpacity: 0.16, 
    settledOpacity: 0.28, 
    floatDeltaY: -9, 
    floatDeltaX: -5 
  },

  // Bottom Right Quadrant
  { 
    id: 9, 
    icon: GitFork, 
    label: 'squad', 
    x: '78%', 
    y: '68%', 
    size: 13, 
    emergeDelay: 0.18, 
    floatDuration: 5.5, 
    baseOpacity: 0.18, 
    settledOpacity: 0.30, 
    floatDeltaY: 8, 
    floatDeltaX: 6 
  },
  { 
    id: 10, 
    icon: FolderGit2, 
    x: '85%', 
    y: '80%', 
    size: 12, 
    emergeDelay: 0.32, 
    floatDuration: 6.4, 
    baseOpacity: 0.14, 
    settledOpacity: 0.24, 
    floatDeltaY: -10, 
    floatDeltaX: -4 
  },
  { 
    id: 11, 
    icon: Cpu, 
    x: '68%', 
    y: '84%', 
    size: 12, 
    emergeDelay: 0.38, 
    floatDuration: 5.9, 
    baseOpacity: 0.15, 
    settledOpacity: 0.26, 
    floatDeltaY: 7, 
    floatDeltaX: 4 
  },
];

export interface FloatingFragmentsProps {
  className?: string;
  isReducedMotion?: boolean;
  isSettled?: boolean;
}

export const FloatingFragments: React.FC<FloatingFragmentsProps> = ({
  className,
  isReducedMotion = false,
  isSettled = false,
}) => {
  return (
    <div
      aria-hidden="true"
      className={cn('absolute inset-0 pointer-events-none overflow-hidden select-none', className)}
    >
      {/* Extremely subtle ambient connection vectors */}
      <svg className="absolute inset-0 w-full h-full opacity-10" xmlns="http://www.w3.org/2000/svg">
        <line x1="14%" y1="22%" x2="24%" y2="18%" stroke="#2563FF" strokeWidth="0.75" strokeDasharray="3 4" />
        <line x1="72%" y1="16%" x2="82%" y2="20%" stroke="#2563FF" strokeWidth="0.75" strokeDasharray="3 4" />
        <line x1="78%" y1="68%" x2="85%" y2="80%" stroke="#2563FF" strokeWidth="0.75" strokeDasharray="3 4" />
        <line x1="18%" y1="72%" x2="28%" y2="82%" stroke="#2563FF" strokeWidth="0.75" strokeDasharray="3 4" />
      </svg>

      {FRAGMENTS.map((item) => {
        const IconComponent = item.icon;
        const targetOpacity = isSettled ? item.settledOpacity : item.baseOpacity;
        
        if (isReducedMotion) {
          return (
            <div
              key={item.id}
              style={{
                left: item.x,
                top: item.y,
                opacity: targetOpacity,
              }}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 text-[#3B82FF]"
            >
              <div className="p-1 rounded bg-[#11151A]/60 border border-[#1A1F26] flex items-center justify-center text-[#2563FF]/80">
                <IconComponent size={item.size} />
              </div>
              {item.label && <span className="text-[8px] font-mono tracking-wider text-[#8E97A4]">{item.label}</span>}
            </div>
          );
        }

        return (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{
              opacity: [0, targetOpacity, targetOpacity * 0.85, targetOpacity],
              scale: [0.7, 1, 0.96, 1],
              y: [0, item.floatDeltaY, -item.floatDeltaY * 0.6, 0],
              x: [0, item.floatDeltaX, -item.floatDeltaX * 0.6, 0],
            }}
            transition={{
              opacity: { duration: 1.2, delay: item.emergeDelay, ease: 'easeOut' },
              scale: { duration: 1.2, delay: item.emergeDelay, ease: 'easeOut' },
              y: { duration: item.floatDuration, delay: item.emergeDelay, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' },
              x: { duration: item.floatDuration * 1.1, delay: item.emergeDelay, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' },
            }}
            style={{
              left: item.x,
              top: item.y,
            }}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 text-[#3B82FF]"
          >
            <div className={cn(
              "p-1 rounded-md bg-[#0B0D10]/70 border border-[#1A1F26]/60 backdrop-blur-[1px] flex items-center justify-center text-[#2563FF]/75 transition-all duration-700",
              isSettled && "border-[#2563FF]/30 text-[#3B82FF] shadow-[0_0_12px_rgba(37,99,255,0.15)]"
            )}>
              <IconComponent size={item.size} />
            </div>
            {item.label && (
              <span className={cn(
                "text-[8px] font-mono text-[#8E97A4] tracking-tight transition-colors duration-700",
                isSettled && "text-[#A7ADB5]"
              )}>
                {item.label}
              </span>
            )}
          </motion.div>
        );
      })}
    </div>
  );
};
