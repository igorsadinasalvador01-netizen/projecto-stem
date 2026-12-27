import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { TEAMS } from "./data";
import { FONT, Rise, STAGE, Tile, mix, tIn, tMove, tOut, theme } from "./ui";

const DOCK_Y = 1450;
const SLOT = 132;
const slotX = (i: number) => 84 + SLOT / 2 + i * 156;

/** cues e end em frames locais da cena; end = momento em que os ícones convergem */
export const TeamScene = ({ index, blue, cues, end }: { index: number; blue: boolean; cues: number[]; end: number }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const team = TEAMS[index];
  const t = theme(blue);
  const first = cues[0];
  const up = tMove(f, first - 20, 24); // título sobe para dar lugar ao ícone
  const subAt = first > 100 ? 52 : 17; // apresentação longa: a linha espera pela voz
  const bye = tOut(f, end, 12);
  const float = Math.sin((f / fps) * 1.7) * 7;

  return (
    <AbsoluteFill style={{ background: t.bg, fontFamily: FONT }}>
      {/* progresso das cinco equipas */}
      <div style={{ position: "absolute", left: 84, top: 170, width: 912, display: "flex", gap: 14 }}>
        {TEAMS.map((x, i) => (
          <div key={x.id} style={{ flex: 1, height: 10, borderRadius: 5, background: t.slot, overflow: "hidden" }}>
            <div style={{ height: "100%", borderRadius: 5, background: t.on,
              width: `${i < index ? 100 : i > index ? 0 : interpolate(f, [12, end], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}%` }} />
          </div>
        ))}
      </div>

      {/* anéis ambiente atrás do ícone */}
      {[250, 340].map((r, i) => (
        <div key={r} style={{ position: "absolute", left: STAGE.x - r, top: STAGE.y - r, width: r * 2, height: r * 2, borderRadius: "50%",
          border: `2px solid ${t.line}`, opacity: up * (1 - bye), transform: `scale(${mix(0.8, 1, up)}) rotate(${(i ? -1 : 1) * f * 0.35 + i * 140}deg)` }}>
          <div style={{ position: "absolute", left: "50%", top: -10, width: 18, height: 18, marginLeft: -9, borderRadius: 9, background: t.on }} />
        </div>
      ))}

      {/* título */}
      <div style={{ position: "absolute", left: 84, top: 236, width: 912, transformOrigin: "0 0",
        transform: `translateY(${mix(470, 0, up)}px) scale(${mix(1.36, 1, up)})` }}>
        <Rise p={tIn(f, 10, 20)} out={bye} style={{ fontSize: 122, fontWeight: 800, letterSpacing: "-0.045em", lineHeight: 1.08, color: t.title }}>{team.title}</Rise>
        <Rise p={tIn(f, subAt, 20)} out={bye} style={{ fontSize: 42, fontWeight: 500, letterSpacing: "-0.015em", lineHeight: 1.35, color: t.sub, marginTop: 6, width: 760 }}>{team.line}</Rise>
      </div>

      {/* nome e função da skill em destaque */}
      {team.skills.map((s, i) => {
        const a = cues[i];
        const b = i < 5 ? cues[i + 1] - 7 : end;
        if (f < a - 6 || f > b + 10) return null;
        return (
          <div key={s.name} style={{ position: "absolute", left: 60, right: 60, top: 1108, textAlign: "center" }}>
            <Rise p={tIn(f, a - 1, 14)} out={tOut(f, b, 8)} style={{ fontSize: 66, fontWeight: 800, letterSpacing: "-0.035em", lineHeight: 1.2, color: t.title }}>{s.name}</Rise>
            <Rise p={tIn(f, a + 3, 14)} out={tOut(f, b, 8)} style={{ fontSize: 42, fontWeight: 500, letterSpacing: "-0.015em", lineHeight: 1.35, color: t.sub, marginTop: 4 }}>{s.does}</Rise>
          </div>
        );
      })}

      {/* lugares da equipa */}
      {team.skills.map((s, i) => (
        <div key={s.name} style={{ position: "absolute", left: slotX(i) - SLOT / 2, top: DOCK_Y - SLOT / 2, width: SLOT, height: SLOT, borderRadius: 30, background: t.slot,
          opacity: tIn(f, 20 + i * 3, 16) * (1 - bye), transform: `scale(${mix(0.7, 1, tIn(f, 20 + i * 3, 16))})`,
          display: "flex", alignItems: "center", justifyContent: "center" }}>
          <s.Icon size={64} strokeWidth={1.7} color={blue ? "rgba(255,255,255,.55)" : "#9DBBF7"} />
        </div>
      ))}

      {/* ícones: entram no centro, voam para o lugar, convergem no fim */}
      {team.skills.map((s, i) => {
        const a = cues[i] - 4;
        if (f < a) return null;
        const pIn = tIn(f, a, 16);
        const leave = i < 5 ? cues[i + 1] - 9 : end - 14;
        const fly = tMove(f, leave, 16);
        const gather = tMove(f, end + i * 1.2, 13);
        let x = mix(STAGE.x, slotX(i), fly);
        let y = mix(STAGE.y + (1 - pIn) * 90 + float * (1 - fly), DOCK_Y, fly);
        x += Math.sin(fly * Math.PI) * (slotX(i) < STAGE.x ? -60 : 60); // arco
        x = mix(x, STAGE.x, gather);
        y = mix(y, STAGE.y, gather);
        const size = mix(mix(340 * mix(0.62, 1, pIn), SLOT, fly), 60, gather);
        return <Tile key={s.name} skill={s} x={x} y={y} size={size} opacity={Math.min(1, pIn * 1.6) * (1 - tOut(f, end + 13, 5))}
          draw={tIn(f, a + 1, 26)} rotate={(1 - pIn) * -8} lift={(1 - fly) * pIn} />;
      })}
    </AbsoluteFill>
  );
};
