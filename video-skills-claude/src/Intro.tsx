import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { ALL, TEAMS } from "./data";
import { C, FONT, Rise, STAGE, Tile, mix, tIn, tMove, tOut, theme } from "./ui";

const order = ALL.map((_, i) => i).sort((a, b) => random(`o${a}`) - random(`o${b}`));
const place = ALL.map((_, i) => order.indexOf(i));

// ícones que já flutuam à volta da pergunta, antes de os 30 chegarem: índice -> [x, y, tamanho]
export const EARLY: Record<number, [number, number, number]> = {
  0: [220, 370, 190], 7: [590, 270, 140], 14: [880, 440, 170], 16: [250, 1430, 150], 27: [600, 1560, 180], 24: [890, 1360, 140],
};

/** cues: [E, tivesse, inteira, trinta, cinco] */
export const Intro = ({ cues, end }: { cues: number[]; end: number }) => {
  const f = useCurrentFrame();
  const t = theme(true);
  const [c0, c1, c2, c30, c5] = cues;
  const away = tOut(f, c30 - 12, 11);
  const sort = tMove(f, c5 - 4, 26);
  const H = { fontSize: 128, fontWeight: 800, letterSpacing: "-0.045em", lineHeight: 1.1, color: C.white } as const;
  const head = { ...H, fontSize: 116, position: "absolute", left: 84, top: 190 } as const;
  return (
    <AbsoluteFill style={{ background: t.bg, fontFamily: FONT }}>
      <div style={{ position: "absolute", left: 84, top: 640, width: 940 }}>
        <Rise p={tIn(f, c0 - 2, 20)} out={away} style={H}>E se o teu</Rise>
        <Rise p={tIn(f, c0 + 6, 20)} out={away} style={H}>Claude tivesse</Rise>
        <Rise p={tIn(f, c1 + 2, 20)} out={away} style={H}>uma equipa</Rise>
        <Rise p={tIn(f, c2 - 2, 20)} out={away} style={{ ...H, color: "#A9C8FF" }}>inteira?</Rise>
      </div>
      <Rise p={tIn(f, c30, 16)} out={tOut(f, c5 - 8, 9)} style={head}>30 skills</Rise>
      <Rise p={tIn(f, c5, 16)} out={tOut(f, end, 10)} style={head}>5 equipas</Rise>
      {TEAMS.map((team, r) => (
        <Rise key={team.id} p={tIn(f, c5 + 10 + r * 3, 16)} out={tOut(f, end, 10)}
          style={{ position: "absolute", left: 84, top: 420 + r * 238, fontSize: 40, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.25, color: t.sub }}>{team.title}</Rise>
      ))}
      {ALL.map((s, i) => {
        const g = place[i];
        const a = c30 - 5 + g * 0.55;
        const early = EARLY[i];
        const pIn = early ? tMove(f, c30 - 10, 20) : tIn(f, a, 18);
        const eIn = early ? tIn(f, 1 + (i % 7) * 3, 22) : 1;
        const [ex, ey, es] = early ?? [STAGE.x, STAGE.y + 60, 70];
        const bob = early ? Math.sin(f / 17 + i) * 12 * (1 - pIn) : 0;
        const gx = 165 + (g % 5) * 187.5;
        const gy = 480 + Math.floor(g / 5) * 187.5;
        const rx = 150 + (i % 6) * 156;
        const ry = 548 + Math.floor(i / 6) * 238;
        const gather = tMove(f, end + (i % 6), 14);
        const x = mix(mix(mix(ex, gx, pIn), rx, sort), STAGE.x, gather);
        const y = mix(mix(mix(ey + bob + (1 - eIn) * 120, gy, pIn), ry, sort), STAGE.y, gather);
        return <Tile key={s.name} skill={s} x={x} y={y} size={mix(mix(mix(es * mix(0.6, 1, eIn), 146, pIn), 132, sort), 60, gather)}
          opacity={(early ? Math.min(1, eIn * 1.6) : Math.min(1, pIn * 2)) * (1 - tOut(f, end + 14, 5))} draw={early ? tIn(f, 4 + (i % 7) * 3, 26) : tIn(f, a + 1, 24)} />;
      })}
    </AbsoluteFill>
  );
};
