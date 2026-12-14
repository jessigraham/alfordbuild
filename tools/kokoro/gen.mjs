// Generates Alford's voice auditions with Kokoro-82M, fully on this machine.
import { KokoroTTS } from "kokoro-js";
const SCRIPT = "Good morning, Todd. Alford here. It is six forty, the coffee is on, and the Synology finished last night's backup without complaint. You have three meetings today. The first is at nine, and I have pulled the notes you will want. One small thing: the north gate camera dropped offline at two a.m. I restarted it, and it is behaving. Shall I read you the headlines, or would you prefer a quiet start?";
const VOICES = { butler: ["bm_george", 0.92], assistant: ["bm_fable", 1.0], elder: ["bm_lewis", 0.88], anchor: ["am_michael", 0.95], night: ["am_fenrir", 0.88] };
const out = process.argv[2];
const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "fp32", device: "cpu" });
for (const [name, [voice, speed]] of Object.entries(VOICES)) {
  const chunks = [];
  for (const sentence of SCRIPT.match(/[^.?!:]+[.?!:]+/g)) chunks.push((await tts.generate(sentence.trim(), { voice, speed })).audio);
  const len = chunks.reduce((n, c) => n + c.length, 0), gap = Math.round(24000 * 0.18);
  const all = new Float32Array(len + gap * chunks.length); let o = 0;
  for (const c of chunks) { all.set(c, o); o += c.length + gap; }
  const { RawAudio } = await import("@huggingface/transformers");
  await new RawAudio(all, 24000).save(`${out}/${name}.wav`);
  console.log(name, voice, speed, (all.length / 24000).toFixed(1) + "s");
}
