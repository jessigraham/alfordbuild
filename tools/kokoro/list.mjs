import { KokoroTTS } from "kokoro-js";
const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "fp32", device: "cpu" });
const v = tts.voices;
for (const [id, m] of Object.entries(v)) if (m.gender === "Male") console.log(id, JSON.stringify(m));
