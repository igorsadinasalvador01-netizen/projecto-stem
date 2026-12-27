import { BadgeCheck } from "lucide-react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { ALL, TEAMS } from "./data";
import { EARLY } from "./Intro";
import { C, FONT, Burst, Rise, Tile, mix, tIn, tMove, tOut, tPop, theme } from "./ui";

/** cues: [Cinco, trinta, um, Não, Escolhe, começa] */
export const Outro = ({ cues }: { cues: number[] }) => {
  const f = useCurrentFrame();
  const t = theme(true);
  const [c5, c30, c1, cNo, cPick, cGo] = cues;
  const away = tOut(f, cNo - 7, 6);
  const pick = tPop(f, cPick + 1, 12);
  const H = { fontSize: 156, fontWeight: 800, letterSpacing: "-0.045em", lineHeight: 1.12, color: C.white } as const;
  const head = { ...H, fontSize: 104, position: "absolute", left: 84, top: 230, width: 940 } as const;
  return (
    <AbsoluteFill style={{ background: t.bg, fontFamily: FONT }}>
      <div style={{ position: "absolute", left: 84, top: 640, width: 960 }}>
        <Rise p={tPop(f, c5 - 2, 10)} out={away} style={H}>5 equipas</Rise>
        <Rise p={tPop(f, c30 - 2, 10)} out={away} style={H}>30 skills</Rise>
        <Rise p={tPop(f, c1 - 2, 10)} out={away} style={{ ...H, color: "#A9C8FF" }}>1 só Claude</Rise>
      </div>
      {Object.entries(EARLY).map(([k, [x, y, size]], n) => {
        const i = Number(k);
        const p = tPop(f, 5 + n * 1.5, 12);
        return <Tile key={k} skill={ALL[i]} x={x} y={y + (1 - p) * 120 + Math.sin(f / 10 + i) * 20 - away * 90} size={size * mix(0.6, 1, p)}
          opacity={Math.min(1, p * 1.6) * (1 - away)} draw={tIn(f, 6 + n * 1.5, 16)} />;
      })}
      <Rise p={tPop(f, cNo - 1, 10)} out={tOut(f, cPick - 6, 5)} style={head}>Não precisas<br />de tudo hoje</Rise>
      <Rise p={tPop(f, cPick - 1, 10)} out={tOut(f, cGo - 6, 5)} style={head}>Escolhe uma equipa</Rise>
      <Rise p={tPop(f, cGo - 1, 10)} style={head}>Começa já!</Rise>
      <Burst f={f} at={c1 - 1} x={540} y={960} color="#8DB6FF" />
      <Burst f={f} at={cGo - 1} x={540} y={581} color="#FFFFFF" />
      {TEAMS.map((team, r) => {
        const p = tPop(f, cNo + 1 + r * 2, 12);
        const on = r === 0 ? pick : 0;
        return (
          <div key={team.id} style={{ position: "absolute", left: 84, top: 500 + r * 184, width: 912, height: 162, borderRadius: 40, background: C.white,
            opacity: Math.min(1, Math.max(0, p) * 1.5) * mix(1, r === 0 ? 1 : 0.34, pick), transform: `translateX(${(1 - p) * (r % 2 ? 500 : -500)}px) scale(${mix(1, r === 0 ? 1.045 : 0.97, pick)})`,
            boxShadow: `0 ${30 * on}px ${70 * on}px rgba(3,20,70,.35)` }}>
            <div style={{ position: "absolute", left: 40, top: 0, lineHeight: "162px", fontSize: 50, fontWeight: 800, letterSpacing: "-0.035em", color: C.ink }}>{team.title}</div>
            {team.skills.map((s, i) => (
              <Tile key={s.name} skill={s} size={78} x={422 + i * 88} y={81 - Math.sin((tMove(f, cPick + 6 + i * 2, 11) + tMove(f, cGo + 2 + i * 2, 11)) * Math.PI) ** 2 * 26 * (r === 0 ? 1 : 0)} />
            ))}
          </div>
        );
      })}
      {/* etiqueta de perfil, sem fundo */}
      <div style={{ position: "absolute", left: 84, top: 1462, width: 912, display: "flex", alignItems: "center", gap: 30 }}>
        <Img src={staticFile("perfil/foto.png")} style={{ width: 136, height: 136, borderRadius: "50%", border: `5px solid ${C.white}`, boxSizing: "border-box",
          opacity: tIn(f, cGo + 7, 5), transform: `scale(${mix(0.4, 1, tPop(f, cGo + 7, 13))})` }} />
        <div>
          <Rise p={tPop(f, cGo + 10, 11)} style={{ fontSize: 52, fontWeight: 800, letterSpacing: "-0.025em", lineHeight: 1.25, color: C.white }}>
            <span style={{ display: "flex", alignItems: "center", gap: 14 }}>
              sergio_salvador10
              <BadgeCheck size={50} fill={C.white} color={C.blue} strokeWidth={2.2} style={{ transform: `scale(${tPop(f, cGo + 17, 11)}) rotate(${(1 - tPop(f, cGo + 17, 11)) * -90}deg)` }} />
            </span>
          </Rise>
          <Rise p={tPop(f, cGo + 13, 11)} style={{ fontSize: 38, fontWeight: 500, letterSpacing: "0.01em", lineHeight: 1.3, color: t.sub }}>IGOR SÉRGIO</Rise>
        </div>
      </div>
      <Rise p={tPop(f, cGo + 20, 12)} style={{ position: "absolute", left: 84, top: 1622, width: 912, fontSize: 38, fontWeight: 600, letterSpacing: "-0.015em", lineHeight: 1.35, color: C.white }}>Siga o perfil para acompanhar mais vídeos</Rise>
    </AbsoluteFill>
  );
};
