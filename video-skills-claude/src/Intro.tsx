import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { ALL, TEAMS } from "./data";
import { C, FONT, Rise, STAGE, Tile, Burst, mix, tIn, tMove, tOut, tPop, theme } from "./ui";

const order = ALL.map((_, i) => i).sort((a, b) => random(`o${a}`) - random(`o${b}`));
const place = ALL.map((_, i) => order.indexOf(i));

// ícones que já flutuam à volta da pergunta, antes de os 30 chegarem: índice -> [x, y, tamanho]
export const EARLY: Record<number, [number, number, number]> = {
  0: [220, 370, 190], 7: [590, 270, 140], 14: [880, 440, 170], 16: [250, 1430, 150], 27: [600, 1560, 180], 24: [890, 1360, 140],
};

/** cues: [E, tivesse, inteira, trinta, cinco, mostro-te] */
export const Intro = ({ cues, end }: { cues: number[]; end: number }) => {
  const f = useCurrentFrame();
  const t = theme(true);
  const [c0, c1, c2, c30, c5, cShow] = cues;
  const away = tOut(f, c30 - 7, 6);
  const sort = tMove(f, c5 - 3, 14);
  const H = { fontSize: 134, fontWeight: 800, letterSpacing: "-0.045em", lineHeight: 1.1, color: C.white } as const;
  const head = { ...H, fontSize: 128, position: "absolute", left: 84, top: 190 } as const;
  return (
    <AbsoluteFill style={{ background: t.bg, fontFamily: FONT }}>
      <div style={{ position: "absolute", left: 84, top: 640, width: 940 }}>
        <Rise p={tPop(f, c0 - 4, 11)} out={away} style={H}>E se o teu</Rise>
        <Rise p={tPop(f, c0 + 3, 11)} out={away} style={H}>Claude tivesse</Rise>
        <Rise p={tPop(f, c1 + 5, 11)} out={away} style={H}>uma equipa</Rise>
        <Rise p={tPop(f, c2 - 2, 11)} out={away} style={{ ...H, color: "#A9C8FF" }}>inteira?</Rise>
      </div>
      <Rise p={tPop(f, c30 - 1, 10)} out={tOut(f, c5 - 5, 5)} style={head}>30 skills</Rise>
      <Rise p={tPop(f, c5 - 1, 10)} out={tOut(f, end, 6)} style={head}>5 equipas</Rise>
      {TEAMS.map((team, r) => (
        <Rise key={team.id} p={tIn(f, c5 + 6 + r * 2, 9)} out={tOut(f, end, 6)}
          style={{ position: "absolute", left: 84, top: 420 + r * 238, fontSize: 40, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.25, color: t.sub }}>{team.title}</Rise>
      ))}
      <Burst f={f} at={c30 - 3} x={STAGE.x} y={STAGE.y} color="#8DB6FF" />
      {ALL.map((s, i) => {
        const g = place[i];
        const a = c30 - 3 + g * 0.35;
        const early = EARLY[i];
        const pIn = early ? tMove(f, c30 - 6, 11) : tPop(f, a, 12);
        const eIn = early ? tPop(f, (i % 7) * 1.5 - 2, 13) : 1;
        const [ex, ey, es] = early ?? [STAGE.x, STAGE.y + 60, 70];
        const bob = early ? Math.sin(f / 10 + i) * 20 * (1 - pIn) : 0;
        const gx = 165 + (g % 5) * 187.5;
        const gy = 480 + Math.floor(g / 5) * 187.5;
        const rx = 150 + (i % 6) * 156;
        const ry = 548 + Math.floor(i / 6) * 238;
        const gather = tMove(f, end + (i % 6) * 0.6, 9);
        const hop = Math.sin(Math.max(0, Math.min(1, (f - cShow - (i % 6) * 2 - Math.floor(i / 6) * 1.5) / 11)) * Math.PI);
        const x = mix(mix(mix(ex, gx, pIn), rx, sort), STAGE.x, gather);
        const y = mix(mix(mix(ey + bob + (1 - eIn) * 120, gy, pIn), ry, sort) - hop * 26, STAGE.y, gather);
        return <Tile key={s.name} skill={s} x={x} y={y} size={mix(mix(mix(es * mix(0.6, 1, eIn), 146, pIn), 132, sort) * (1 + hop * 0.14), 60, gather)}
          opacity={(early ? Math.min(1, eIn * 1.6) : Math.min(1, pIn * 2)) * (1 - tOut(f, end + 10, 3))} draw={early ? tIn(f, (i % 7) * 1.5, 16) : tIn(f, a, 15)} />;
      })}
    </AbsoluteFill>
  );
};
