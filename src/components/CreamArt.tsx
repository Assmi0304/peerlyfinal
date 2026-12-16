import type { CSSProperties } from 'react';
import { MatchPreview } from './MatchPreview';

const shape = (vars: Record<string, string | number>): CSSProperties => vars as CSSProperties;

/** Cream-look hero art: clay shapes, orbiting people, the match card and a sticky note. */
export function CreamArt() {
  return (
    <div className="relative mx-auto h-[460px] w-full max-w-[520px]" style={{ perspective: 1100 }}>
      <div className="orbit" aria-hidden="true" style={{ left: 40, top: 20, width: 420, height: 420 }}>
        <span className="av" style={{ left: '50%', top: 0, background: '#FFC857' }}>K</span>
        <span className="av" style={{ left: '100%', top: '50%', background: '#B794F6' }}>M</span>
        <span className="av" style={{ left: '50%', top: '100%', background: '#6EE7B7' }}>Z</span>
        <span className="av" style={{ left: 0, top: '50%', background: '#FF8A3D' }}>R</span>
      </div>
      <div className="o ball" aria-hidden="true" style={shape({ '--rx': '10deg', '--ry': '-12deg', '--rz': '0deg', right: 20, top: 0, width: 190, height: 190, background: 'radial-gradient(circle at 32% 28%,#FFC08A,#FF8A3D 55%,#D9621C)' })} />
      <div className="o pill" aria-hidden="true" style={shape({ '--rx': '-8deg', '--ry': '18deg', '--rz': '-4deg', left: 10, bottom: 40, width: 170, height: 68, background: 'linear-gradient(135deg,#8EA0FF,#4F6BFF 60%,#3248D6)', animationDelay: '-3s' })} />
      <div className="o ring" aria-hidden="true" style={shape({ '--rx': '30deg', '--ry': '-10deg', '--rz': '0deg', right: 0, bottom: 90, width: 140, height: 140, background: 'radial-gradient(circle,transparent 34%,#C9A8FA 35%,#B794F6 60%,#8F63DB)', animationDelay: '-5s' })} />
      <div className="o ball" aria-hidden="true" style={shape({ '--rx': '6deg', '--ry': '-20deg', '--rz': '0deg', left: 60, top: 0, width: 70, height: 70, background: 'radial-gradient(circle at 32% 28%,#B8F5DC,#6EE7B7 55%,#2FB887)', animationDelay: '-1s' })} />
      <div className="absolute left-4 top-24 z-10 w-[340px] max-w-[88%] -rotate-3">
        <MatchPreview />
      </div>
      <div className="note absolute bottom-6 right-2 z-10 w-48">
        <p className="note-text">Every match comes with reasons.</p>
      </div>
    </div>
  );
}
