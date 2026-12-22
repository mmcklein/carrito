"""Descarga los recursos de MediaPipe una sola vez y verifica sus hashes."""
from pathlib import Path
from hashlib import sha256
from urllib.request import urlopen

root = Path(__file__).resolve().parent
cdn = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/"
model = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"
for line in (root / "recursos.sha256").read_text().splitlines():
    digest, name = line.split()
    path = root / name
    if path.exists() and sha256(path.read_bytes()).hexdigest() == digest:
        continue
    url = {"hand.task": model, "vision.mjs": cdn + "vision_bundle.mjs"}.get(name, cdn + "wasm/" + name)
    print("Descargando", name)
    with urlopen(url, timeout=60) as source:
        data = source.read()
    if sha256(data).hexdigest() != digest:
        raise ValueError("Archivo distinto al esperado " + name)
    path.write_bytes(data)
