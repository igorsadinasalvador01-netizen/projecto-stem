import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { TEAMS } from "./data";
import { Burst, FONT, Rise, STAGE, Spoken, Tile, type Word, mix, tIn, tMove, tOut, tPop, theme } from "./ui";

const DOCK_Y = 1450;
const SLOT = 132;
const slotX = (i: number) => 84 + SLOT / 2 + i * 156;
// cada ícone entra de um lado diferente: [dx, dy, rotação]
const FROM = [[-420, 40, -28], [420, -30, 26], [0, 380, -14], [-400, -160, -24], [400, 160, 24], [0, -380, 16]];

/** cues, words e end em frames locais da cena; end = momento em que os ícones convergem */
export const TeamScene = ({ index, blue, cues, words, end }: { index: number; blue: boolean; cues: number[]; words: Word[]; end: number }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const team = TEAMS[index];
  const t = theme(blue);
  const first = cues[0];
  const up = tMove(f, first - 11, 12); // o título abre espaço ao ícone
  const bye = tOut(f, end, 7);
  // o que se diz entre o título e a primeira skill
  const lead = words.slice(words.findIndex(([w]) => /[!]$/.test(w)) + 1).filter(([, w]) => w < first - 1);
  const last = cues.reduce((a, c) => (f >= c - 3 ? c : a), -99);
  const hit = f >= last - 3 ? Math.exp(-(f - last + 3) / 5) : 0; // impacto que decai
  const float = Math.sin((f / fps) * 2.6) * 9;
  const punch = 1 + 0.07 * (1 - tIn(f, 2, 14)) + hit * 0.012;

  return (
    <AbsoluteFill style={{ background: t.bg, fontFamily: FONT }}>
      <AbsoluteFill style={{ transform: `scale(${punch})`, transformOrigin: `${STAGE.x}px ${STAGE.y}px` }}>
        <div style={{ position: "absolute", left: 84, top: 170, width: 912, display: "flex", gap: 14 }}>
          {TEAMS.map((x, i) => (
            <div key={x.id} style={{ flex: 1, height: 12, borderRadius: 6, background: t.slot, overflow: "hidden" }}>
              <div style={{ height: "100%", borderRadius: 6, background: t.on,
                width: `${i < index ? 100 : i > index ? 0 : interpolate(f, [6, end], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}%` }} />
            </div>
          ))}
        </div>

        {/* número gigante da equipa, só na abertura */}
        <div style={{ position: "absolute", right: 40, top: 330, fontSize: 1000, lineHeight: 1, fontWeight: 800, letterSpacing: "-0.06em", color: t.slot,
          transform: `translate(${(1 - tIn(f, 4, 14)) * 420 + f * -0.6}px, ${up * -260}px)`, opacity: tIn(f, 4, 6) * (1 - up) }}>{index + 1}</div>

        {[225, 268].map((r, i) => (
          <div key={r} style={{ position: "absolute", left: STAGE.x - r, top: STAGE.y - r, width: r * 2, height: r * 2, borderRadius: "50%",
            border: `3px solid ${t.line}`, opacity: up * (1 - bye), transform: `scale(${mix(0.6, 1, up) + hit * (i ? 0.1 : 0.06)}) rotate(${(i ? -1 : 1) * f * 1.1 + i * 140}deg)` }}>
            <div style={{ position: "absolute", left: "50%", top: -12, width: 22, height: 22, marginLeft: -11, borderRadius: 11, background: t.on }} />
          </div>
        ))}
        {cues.map((c, i) => <Burst key={i} f={f} at={c - 1} x={STAGE.x} y={STAGE.y} color={blue ? "#8DB6FF" : "#0B57F0"} />)}

        <div style={{ position: "absolute", left: 84, top: 230, width: 912, transformOrigin: "0 0",
          transform: `translateY(${mix(500, 0, up)}px) scale(${mix(1.42, 1, up)})` }}>
          <Rise p={tPop(f, 5, 13)} out={bye} style={{ fontSize: 122, fontWeight: 800, letterSpacing: "-0.045em", lineHeight: 1.12, color: t.title }}>{team.title}</Rise>
        </div>

        {team.skills.map((s, i) => {
          const p = tPop(f, 10 + i * 2, 10);
          return (
            <div key={s.name} style={{ position: "absolute", left: slotX(i) - SLOT / 2, top: DOCK_Y - SLOT / 2, width: SLOT, height: SLOT, borderRadius: 30, background: t.slot,
              opacity: tIn(f, 10 + i * 2, 6) * (1 - bye), transform: `translateY(${(1 - p) * 80}px) scale(${mix(0.6, 1, p)})`,
              display: "flex", alignItems: "center", justifyContent: "center" }}>
              <s.Icon size={64} strokeWidth={1.7} color={blue ? "rgba(255,255,255,.55)" : "#9DBBF7"} />
            </div>
          );
        })}

        {team.skills.map((s, i) => {
          const a = cues[i] - 3;
          if (f < a) return null;
          const [dx, dy, rot] = FROM[(i + index) % 6];
          const pIn = tPop(f, a, 12);
          const leave = i < 5 ? cues[i + 1] - 7 : end - 7;
          const fly = tMove(f, leave, 10);
          const land = leave + 9;
          const thud = f >= land ? Math.sin(Math.min(1, (f - land) / 7) * Math.PI) * 0.16 : 0;
          const g = tMove(f, end + i * 0.7, 9);
          // convergência em espiral
          const ang = Math.atan2(DOCK_Y - STAGE.y, slotX(i) - STAGE.x) + g * 2.4;
          const rad = Math.hypot(slotX(i) - STAGE.x, DOCK_Y - STAGE.y) * (1 - g);
          const side = slotX(i) < STAGE.x ? -1 : 1;
          const x = g > 0 ? STAGE.x + Math.cos(ang) * rad : mix(STAGE.x + (1 - pIn) * dx, slotX(i), fly) + Math.sin(fly * Math.PI) * 90 * side;
          const y = g > 0 ? STAGE.y + Math.sin(ang) * rad : mix(STAGE.y + (1 - pIn) * dy + float * (1 - fly), DOCK_Y, fly);
          const size = mix(mix(350 * mix(0.55, 1, pIn), SLOT, fly) * (1 + thud), 90, g);
          return <Tile key={s.name} skill={s} x={x} y={y} size={size} opacity={tIn(f, a, 4) * (1 - tOut(f, end + 10, 3))}
            draw={tIn(f, a, 16)} rotate={(1 - pIn) * rot + Math.sin(fly * Math.PI) * 14 * side + g * 160} lift={(1 - fly) * Math.min(1, pIn)} />;
        })}

        {lead.length > 1 && f < first && (
          <div style={{ position: "absolute", left: 70, right: 70, top: 1030, opacity: 1 - tOut(f, first - 12, 6), transform: `translateY(${tOut(f, first - 12, 6) * -40}px)` }}>
            <Spoken words={lead.map(([w, x]): Word => [w.replace(/[.!:]/g, ""), x])} f={f} color={blue ? "#FFFFFF" : "#0B57F0"} dim={blue ? "#E3ECFF" : "#0A1A3C"} />
          </div>
        )}

        {/* nome da skill + o que a voz está a dizer, palavra a palavra */}
        {team.skills.map((s, i) => {
          const a = cues[i];
          const b = i < 5 ? cues[i + 1] - 6 : end;
          if (f < a - 3 || f > b + 4) return null;
          const out = tOut(f, b, 4);
          const say = words.filter(([, w]) => w >= a - 1 && w < (i < 5 ? cues[i + 1] - 1 : 1e9))
            .map(([w, x]): Word => [w.replace(/[.,!:]/g, ""), x]);
          if (say.length > 1 && say[say.length - 1][0] === "e") say.pop();
          return (
            <div key={s.name} style={{ position: "absolute", left: 70, right: 70, top: 1122, textAlign: "center" }}>
              <Rise p={tIn(f, a - 1, 8)} out={out} style={{ fontSize: 46, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.3, color: t.sub }}>{s.name}</Rise>
              <div style={{ marginTop: 12, opacity: 1 - out, transform: `translateY(${out * -40}px)` }}>
                <Spoken words={say} f={f} color={blue ? "#FFFFFF" : "#0B57F0"} dim={blue ? "#E3ECFF" : "#0A1A3C"} />
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
