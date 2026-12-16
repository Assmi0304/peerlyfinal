import type { CSSProperties } from "react";
/** Calm decorative 3D shapes for the hero. Purely visual, hidden from screen readers. */
export function Scene() {
  return (
    <div className="scene" aria-hidden="true">
      <div className="o ball" style={{ '--rx': '10deg', '--ry': '-12deg', '--rz': '0deg', right: '6%', top: '6%', width: 220, height: 220, background: 'radial-gradient(circle at 32% 28%,#FFC08A,#FF8A3D 55%,#D9621C)' } as CSSProperties} />
      <div className="o pill" style={{ '--rx': '-8deg', '--ry': '18deg', '--rz': '-24deg', right: '32%', top: '72%', width: 180, height: 74, background: 'linear-gradient(135deg,#8EA0FF,#4F6BFF 60%,#3248D6)', animationDelay: '-3s' } as CSSProperties} />
      <div className="o ring" style={{ '--rx': '30deg', '--ry': '-10deg', '--rz': '0deg', right: '3%', top: '58%', width: 160, height: 160, background: 'radial-gradient(circle,transparent 34%,#C9A8FA 35%,#B794F6 60%,#8F63DB)', animationDelay: '-5s' } as CSSProperties} />
      <div className="o ball" style={{ '--rx': '6deg', '--ry': '-20deg', '--rz': '0deg', right: '40%', top: '8%', width: 76, height: 76, background: 'radial-gradient(circle at 32% 28%,#B8F5DC,#6EE7B7 55%,#2FB887)', animationDelay: '-1s' } as CSSProperties} />
    </div>
  );
}
