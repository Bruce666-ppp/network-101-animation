import {
  Composition,
  registerRoot,
  AbsoluteFill,
  Audio,
  getStaticFiles,
  staticFile,
  useCurrentFrame,
  delayRender,
  continueRender,
  cancelRender,
} from "remotion";
import { useLayoutEffect, useRef, useState } from "react";
import timeline from "./data/timeline.json";
import { draw, models, type Art } from "./film/draw";
const hasMix = () =>
  getStaticFiles().some((file) => file.name === "audio/Network101.m4a");
const preload = async () => {
  const art: Art = {};
  await Promise.all(
    models.map(async (name) => {
      const img = new Image();
      img.src = staticFile("models/" + name + ".png");
      await img.decode();
      art[name] = img;
    }),
  );
  return art;
};
let loaded: Promise<Art> | undefined;
function Frame({ poster = false }: { poster?: boolean }) {
  const f = useCurrentFrame(),
    canvas = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("Loading models"));
  const [art, setArt] = useState<Art | null>(null);
  useLayoutEffect(() => {
    loaded ??= preload();
    loaded.then(setArt).catch(cancelRender);
  }, []);
  useLayoutEffect(() => {
    if (!art) return;
    const g = canvas.current!.getContext("2d")!;
    draw(g, art, f, poster);
    continueRender(handle);
  }, [art, f, poster, handle]);
  return (
    <AbsoluteFill>
      <canvas ref={canvas} width={1920} height={1080} />
      {!poster && hasMix() && (
        <Audio src={staticFile("audio/Network101.m4a")} />
      )}
    </AbsoluteFill>
  );
}
const Poster = () => <Frame poster />;
const Film = () => <Frame />;
const spec = { fps: 30, width: 1920, height: 1080 };
registerRoot(() => (
  <>
    <Composition
      {...spec}
      id="Network101"
      component={Film}
      durationInFrames={timeline.frame}
    />
    <Composition
      {...spec}
      id="Poster"
      component={Poster}
      durationInFrames={1}
    />
  </>
));
