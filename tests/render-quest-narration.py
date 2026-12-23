"""Offline regeneration only. Models and environment stay outside public/."""
import json
from pathlib import Path

import numpy as np
import onnxruntime as ort
import soundfile as sf
from kokoro_onnx import Kokoro

root = Path(__file__).resolve().parents[1]
models = root / "tmp/quest-voice-model"
options = ort.SessionOptions()
options.intra_op_num_threads = 2
options.inter_op_num_threads = 1
session = ort.InferenceSession(str(models / "kokoro.onnx"), sess_options=options,
                               providers=["CPUExecutionProvider"])
engine = Kokoro.from_session(session, str(models / "voices.bin"))
lines = json.loads((root / "content/quest-narration.json").read_text(encoding="utf-8"))
for locale, voice, lang in [("es", "ef_dora", "es-419"), ("en", "af_heart", "en-us")]:
    dest = root / "public/quest/narration" / locale
    dest.mkdir(parents=True, exist_ok=True)
    for key, line in lines[locale].items():
        # A compact, gently normalized mono clip; never use the cat's audio path.
        data, sr = engine.create(line, voice=voice, speed=1.12, lang=lang)
        data = np.asarray(data, dtype=np.float32)
        if not len(data) or not np.isfinite(data).all() or np.max(np.abs(data)) < 0.02:
            raise RuntimeError(f"Invalid narration: {locale}/{key}")
        data *= min(0.82 / np.max(np.abs(data)), 2.0)
        sf.write(dest / f"{key}.mp3", data, sr, format="MP3", bitrate_mode="CONSTANT", compression_level=0.7)
        print(locale, key, round(len(data) / sr, 2), (dest / f"{key}.mp3").stat().st_size, flush=True)
