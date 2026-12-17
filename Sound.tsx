import { useRef, useState, useEffect } from "react";
import { AudioLines, VolumeX } from "lucide-react";

// Build an original four-bar rock loop once, then play it on demand.
function riff(ctx: AudioContext) {
  const rate = ctx.sampleRate;
  const beat = 0.14;
  const buffer = ctx.createBuffer(1, Math.round(64 * beat * rate), rate);
  const data = buffer.getChannelData(0);
  const sequence = [0, 0, -1, 3, 0, -1, 5, -1, 0, 0, 7, -1, 5, -1, 3, -1];
  for (let i = 0; i < data.length; i++) {
    const step = Math.floor(i / rate / beat);
    const t = i / rate - step * beat;
    const note = sequence[step % 16];
    const f = 82.41 * 2 ** ((note + [0, 0, 5, 3][Math.floor(step / 16)]) / 12);
    const phase = 2 * Math.PI * f * t;
    const attack = Math.min(1, t * 350);
    const guitar = Math.tanh(
      3 *
        (Math.sin(phase) +
          0.65 * Math.sin(1.5 * phase) +
          0.25 * Math.sin(3 * phase)),
    );
    const kick = [0, 3, 8, 10].includes(step % 16)
      ? Math.sin(310 * t + 8 * (1 - Math.exp(-45 * t))) * Math.exp(-24 * t)
      : 0;
    const noise = Math.random() * 2 - 1;
    const snare = step % 8 === 4 ? noise * Math.exp(-28 * t) : 0;
    const hat = step % 2 === 0 ? noise * Math.exp(-110 * t) : 0;
    data[i] =
      attack *
      ((note >= 0 ? 0.115 * guitar * Math.exp(-19 * t) : 0) +
        0.25 * kick +
        0.16 * snare +
        0.055 * hat);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.connect(ctx.destination);
  source.start();
}
export default function Sound() {
  const audio = useRef<AudioContext | null>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );
  async function toggle() {
    if (!audio.current) {
      audio.current = new AudioContext();
      riff(audio.current);
    }
    if (playing) await audio.current.suspend();
    else await audio.current.resume();
    setPlaying(audio.current.state === "running");
  }
  return (
    <button
      className="sound"
      aria-pressed={playing}
      aria-label="Trilha de rock"
      onClick={toggle}
    >
      {playing ? <AudioLines /> : <VolumeX />}
      <span>Som {playing ? "on" : "off"}</span>
    </button>
  );
}
