import type { CSSProperties, ReactNode } from "react";
import { Easing, interpolate } from "remotion";
import type { Skill } from "./data";

export const FONT = "'Manrope Variable', sans-serif";
export const C = { blue: "#0B57F0", ink: "#0A1A3C", soft: "#5A6B8E", white: "#FFFFFF", pale: "#EAF1FF" };
export const STAGE = { x: 540, y: 850 };

const enter = Easing.bezier(0.05, 0.7, 0.1, 1);
const move = Easing.bezier(0.4, 0, 0.2, 1);
const exit = Easing.bezier(0.3, 0, 1, 1);
const run = (e: (n: number) => number) => (f: number, start: number, dur: number) =>
  interpolate(f, [start, start + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
export const tIn = run(enter);
export const tMove = run(move);
export const tOut = run(exit);
const pop = Easing.bezier(0.2, 1.5, 0.35, 1); // passa ligeiramente do alvo e assenta
export const tPop = run(pop);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export const theme = (blue: boolean) =>
  blue
    ? { bg: C.blue, title: C.white, sub: "#D3E2FF", line: "rgba(255,255,255,.22)", slot: "rgba(255,255,255,.14)", on: C.white }
    : { bg: C.white, title: C.ink, sub: C.soft, line: "#D9E5FF", slot: "#EDF3FF", on: C.blue };

/** Ícone de uma skill. x/y = centro; draw 0..1 desenha o traço. */
export const Tile = ({ skill, x, y, size, opacity = 1, draw = 1, rotate = 0, lift = 0 }: {
  skill: Skill; x: number; y: number; size: number; opacity?: number; draw?: number; rotate?: number; lift?: number;
}) => {
  const { Icon } = skill;
  const k = size / 340;
  if (opacity <= 0) return null;
  return (
    <div style={{
      position: "absolute", left: 0, top: 0, width: 340, height: 340, borderRadius: 78, background: skill.bg,
      transform: `translate(${x - 170}px, ${y - 170}px) scale(${k}) rotate(${rotate}deg)`, opacity,
      display: "flex", alignItems: "center", justifyContent: "center",
      boxShadow: `inset 0 0 0 ${skill.bg === "#FFFFFF" ? 4 : 0}px #DCE7FB, 0 ${mix(10, 44, lift)}px ${mix(24, 90, lift)}px rgba(6,28,84,${mix(0.1, 0.24, lift)})`,
    }}>
      <Icon size={176} color={skill.fg} strokeWidth={1.9}
        style={draw < 1 ? { strokeDasharray: 64, strokeDashoffset: 64 * (1 - draw) } : undefined} />
    </div>
  );
};

/** Linha de texto que sobe por detrás de uma máscara. */
export const Rise = ({ p, out = 0, children, style }: { p: number; out?: number; children: ReactNode; style?: CSSProperties }) => (
  <div style={{ overflow: "hidden", paddingBottom: "0.16em", marginBottom: "-0.16em", ...style }}>
    <div style={{ transform: `translateY(${(1 - p) * 112 - out * 112}%)`, opacity: p > 0 && out < 1 ? 1 : 0 }}>{children}</div>
  </div>
);

export type Word = [string, number];
/** Texto cinético: cada palavra entra no instante em que é dita. */
export const Spoken = ({ words, f, color, dim }: { words: Word[]; f: number; color: string; dim: string }) => (
  <div style={{ fontSize: 58, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.2, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 15 }}>
    {words.map(([w, a], i) => {
      const p = tPop(f, a - 2, 8);
      const now = f >= a - 2 && (i === words.length - 1 || f < words[i + 1][1] - 2);
      return <span key={i} style={{ display: "inline-block", opacity: Math.min(1, tIn(f, a - 2, 4)), color: now ? color : dim,
        transform: `translateY(${(1 - p) * 34}px) scale(${mix(0.8, 1, p)})` }}>{w}</span>;
    })}
  </div>
);

/** Onda de impacto + traços radiais, disparada em cada entrada. */
export const Burst = ({ f, at, x, y, color }: { f: number; at: number; x: number; y: number; color: string }) => {
  const p = tIn(f, at, 16);
  if (f < at || p >= 1) return null;
  const r = mix(150, 400, p);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: 1 - p }}>
      <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={mix(16, 1, p)} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 + 0.26;
        const r0 = mix(200, 440, p), r1 = r0 + mix(70, 6, p);
        return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke={color} strokeWidth={9} strokeLinecap="round" />;
      })}
    </svg>
  );
};
