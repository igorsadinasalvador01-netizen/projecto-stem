import "@fontsource-variable/manrope";
import { AbsoluteFill, Audio, Composition, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import type { ReactNode } from "react";
import { Intro } from "./Intro";
import { Outro } from "./Outro";
import { TeamScene } from "./TeamScene";
import { STAGE, tMove } from "./ui";
import timing from "./timing.json";

const FPS = 30;
const fr = (s: number) => Math.round(s * FPS);
const wait = delayRender("fontes");
document.fonts.load("800 40px 'Manrope Variable'", "Estratégia").then(() => continueRender(wait));

const OVERLAP = 26; // a cena anterior fica por baixo enquanto a nova abre em círculo
const Reveal = ({ on, children }: { on: boolean; children: ReactNode }) => {
  const p = tMove(useCurrentFrame(), 0, 22);
  return <AbsoluteFill style={on && p < 1 ? { clipPath: `circle(${p * 1240}px at ${STAGE.x}px ${STAGE.y}px)` } : undefined}>{children}</AbsoluteFill>;
};

const Skills = () => (
  <AbsoluteFill style={{ background: "#fff" }}>
    {timing.scenes.map((s, i) => {
      const from = fr(s.start);
      const last = i === timing.scenes.length - 1;
      const next = last ? fr(timing.total) : fr(timing.scenes[i + 1].start);
      const cues = s.cues.map((c) => fr(c - s.start));
      const end = next - from - 14;
      return (
        <Sequence key={s.id} name={s.id} from={from} durationInFrames={next - from + (last ? 0 : OVERLAP)}>
          <Reveal on={i > 0}>
            {i === 0 ? <Intro cues={cues} end={end} /> : last ? <Outro cues={cues} /> : <TeamScene index={i - 1} blue={i % 2 === 0} cues={cues} end={end} />}
          </Reveal>
        </Sequence>
      );
    })}
    {timing.scenes.map((s) => (
      <Sequence key={s.id} name={`voz ${s.id}`} from={fr(s.voice)}>
        <Audio src={staticFile(`voz/${s.id}.wav`)} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const Root = () => (
  <Composition id="Skills" component={Skills} width={1080} height={1920} fps={FPS} durationInFrames={fr(timing.total)} />
);
