import "@fontsource-variable/manrope";
import { AbsoluteFill, Audio, Composition, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import type { ReactNode } from "react";
import { Intro } from "./Intro";
import { Outro } from "./Outro";
import { TeamScene } from "./TeamScene";
import { STAGE, type Word, tMove } from "./ui";
import timing from "./timing.json";

const FPS = 30;
const fr = (s: number) => Math.round(s * FPS);
const wait = delayRender("fontes");
document.fonts.load("800 40px 'Manrope Variable'", "Estratégia").then(() => continueRender(wait));

const OVERLAP = 18; // a cena anterior fica por baixo enquanto a nova abre em círculo
const Reveal = ({ on, children }: { on: boolean; children: ReactNode }) => {
  const f = useCurrentFrame();
  const p = tMove(f, 2, 11);
  if (!on || p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const at = `at ${STAGE.x}px ${STAGE.y}px`;
  return (
    <AbsoluteFill>
      {/* anel azul-claro que abre caminho à cena nova */}
      <AbsoluteFill style={{ background: "#8DB6FF", clipPath: `circle(${tMove(f, 0, 11) * 1300}px ${at})` }} />
      <AbsoluteFill style={{ clipPath: `circle(${p * 1240}px ${at})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const Skills = () => (
  <AbsoluteFill style={{ background: "#fff" }}>
    {timing.scenes.map((s, i) => {
      const from = fr(s.start);
      const last = i === timing.scenes.length - 1;
      const next = last ? fr(timing.total) : fr(timing.scenes[i + 1].start);
      const cues = s.cues.map((c) => fr(c - s.start));
      const words = s.words.map(([w, x]): Word => [String(w), fr(Number(x) - s.start)]);
      const end = next - from - 9;
      return (
        <Sequence key={s.id} name={s.id} from={from} durationInFrames={next - from + (last ? 0 : OVERLAP)}>
          <Reveal on={i > 0}>
            {i === 0 ? <Intro cues={cues} end={end} /> : last ? <Outro cues={cues} /> : <TeamScene index={i - 1} blue={i % 2 === 0} cues={cues} words={words} end={end} />}
          </Reveal>
        </Sequence>
      );
    })}
    {timing.scenes.map((s) => (
      <Sequence key={s.id} name={`voz ${s.id}`} from={fr(s.voice)}>
        <Audio src={staticFile(`voz/${s.id}.wav`)} />
      </Sequence>
    ))}
    <Audio src={staticFile("sfx/musica.m4a")} />
    <Audio src={staticFile("sfx/efeitos.m4a")} />
    {timing.scenes.slice(1).map((s) => (
      <Sequence key={s.id} name={`transição ${s.id}`} from={fr(s.start) - 7}>
        <Audio src={staticFile("sfx/whoosh.wav")} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const Root = () => (
  <Composition id="Skills" component={Skills} width={1080} height={1920} fps={FPS} durationInFrames={fr(timing.total)} />
);
