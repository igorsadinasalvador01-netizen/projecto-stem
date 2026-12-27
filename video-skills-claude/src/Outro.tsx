import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ALL, TEAMS } from "./data";
import { EARLY } from "./Intro";
import { C, FONT, Rise, Tile, mix, tIn, tMove, tOut, theme } from "./ui";

/** cues: [Cinco, trinta, um, Não, Escolhe, começa] */
export const Outro = ({ cues }: { cues: number[] }) => {
  const f = useCurrentFrame();
  const t = theme(true);
  const [c5, c30, c1, cNo, cPick, cGo] = cues;
  const away = tOut(f, cNo - 12, 11);
  const pick = tMove(f, cPick + 4, 18);
  const H = { fontSize: 146, fontWeight: 800, letterSpacing: "-0.045em", lineHeight: 1.12, color: C.white } as const;
  const head = { ...H, fontSize: 96, position: "absolute", left: 84, top: 230, width: 940 } as const;
  return (
    <AbsoluteFill style={{ background: t.bg, fontFamily: FONT }}>
      <div style={{ position: "absolute", left: 84, top: 640, width: 960 }}>
        <Rise p={tIn(f, c5 - 2, 18)} out={away} style={H}>5 equipas</Rise>
        <Rise p={tIn(f, c30 - 2, 18)} out={away} style={H}>30 skills</Rise>
        <Rise p={tIn(f, c1 - 2, 18)} out={away} style={{ ...H, color: "#A9C8FF" }}>1 só Claude</Rise>
      </div>
      {Object.entries(EARLY).map(([k, [x, y, size]], n) => {
        const i = Number(k);
        const p = tIn(f, 12 + n * 4, 22);
        return <Tile key={k} skill={ALL[i]} x={x} y={y + (1 - p) * 120 + Math.sin(f / 17 + i) * 12 - away * 90} size={size * mix(0.6, 1, p)}
          opacity={Math.min(1, p * 1.6) * (1 - away)} draw={tIn(f, 14 + n * 4, 26)} />;
      })}
      <Rise p={tIn(f, cNo, 18)} out={tOut(f, cPick - 9, 9)} style={head}>Não precisas<br />de tudo hoje</Rise>
      <Rise p={tIn(f, cPick, 18)} out={tOut(f, cGo - 9, 9)} style={head}>Escolhe uma equipa</Rise>
      <Rise p={tIn(f, cGo, 18)} style={head}>Começa por aí</Rise>
      {TEAMS.map((team, r) => {
        const p = tIn(f, cNo + 5 + r * 3, 18);
        const on = r === 0 ? pick : 0;
        return (
          <div key={team.id} style={{ position: "absolute", left: 84, top: 560 + r * 186, width: 912, height: 162, borderRadius: 40, background: C.white,
            opacity: Math.min(1, p * 1.5) * mix(1, r === 0 ? 1 : 0.34, pick), transform: `translateY(${(1 - p) * 90}px) scale(${mix(1, r === 0 ? 1.045 : 0.97, pick)})`,
            boxShadow: `0 ${30 * on}px ${70 * on}px rgba(3,20,70,.35)` }}>
            <div style={{ position: "absolute", left: 40, top: 0, lineHeight: "162px", fontSize: 50, fontWeight: 800, letterSpacing: "-0.035em", color: C.ink }}>{team.title}</div>
            {team.skills.map((s, i) => (
              <Tile key={s.name} skill={s} size={78} x={422 + i * 88} y={81 - Math.sin(tMove(f, cPick + 14 + i * 3, 16) * Math.PI) * 16 * (r === 0 ? 1 : 0)} />
            ))}
          </div>
        );
      })}
      <Rise p={tIn(f, cGo + 12, 18)} style={{ position: "absolute", left: 84, top: 1560, fontSize: 32, fontWeight: 500, lineHeight: 1.4, color: t.sub }}>Baseado no carrossel de @gut1n</Rise>
    </AbsoluteFill>
  );
};
