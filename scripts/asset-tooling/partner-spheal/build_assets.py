"""Pack the reviewed LiClick Gigantamax Spheal front/back sheet for Phaser.

Only crops, alpha cleanup, and nearest-neighbor sizing are applied. Normal and
shiny Spheal assets are left untouched. Run from anywhere with Python + Pillow.
"""

import hashlib
import json
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
DEST = ROOT / "src/assets/partner-spheal"
SIZE = 96
DEST.mkdir(parents=True, exist_ok=True)

sheet_path = HERE / "liclick-sheet.png"
sheet = Image.open(sheet_path).convert("RGBA")
assert sheet.size == (1536, 1024), sheet.size

views = []
for name, box in [("front", (0, 0, 768, 1024)), ("back", (768, 0, 1536, 1024))]:
    image = sheet.crop(box)
    image.putalpha(image.getchannel("A").point(lambda alpha: 255 if alpha >= 200 else 0))
    bounds = image.getbbox()
    assert bounds, name
    views.append((name, image.crop(bounds)))

# A shared scale keeps the generated front/back character volumes consistent.
scale = min((SIZE - 4) / max(image.width, image.height) for _, image in views)
packed = []
for name, image in views:
    image = image.resize((round(image.width * scale), round(image.height * scale)), Image.Resampling.NEAREST)
    canvas = Image.new("RGBA", (SIZE, SIZE))
    canvas.alpha_composite(image, ((SIZE - image.width) // 2, SIZE - 2 - image.height))
    canvas.save(DEST / f"{name}.png", optimize=True)
    frame = {
        "frame": {"x": 0, "y": 0, "w": SIZE, "h": SIZE},
        "rotated": False,
        "trimmed": False,
        "spriteSourceSize": {"x": 0, "y": 0, "w": SIZE, "h": SIZE},
        "sourceSize": {"w": SIZE, "h": SIZE},
    }
    metadata = {"frames": {"0001.png": frame}, "meta": {
        "image": f"{name}.png", "size": {"w": SIZE, "h": SIZE}, "scale": "1"
    }}
    (DEST / f"{name}.json").write_text(json.dumps(metadata, indent=2) + "\n", encoding="utf-8")
    assert set(canvas.getchannel("A").get_flattened_data()) == {0, 255}
    packed.append(canvas)

preview = Image.new("RGBA", (SIZE * 2 + 48, SIZE + 16), (231, 240, 246, 255))
for index, image in enumerate(packed):
    preview.alpha_composite(image, (16 + index * (SIZE + 16), 8))
preview.resize((preview.width * 4, preview.height * 4), Image.Resampling.NEAREST).save(HERE / "game-assets-preview.png")

provenance = {
    "provider": "LiClick via atlas-skillhub gateway",
    "task_id": "0756cc3f-62be-45b7-9291-1c93a04d0981",
    "reference_asset_id": "776f3bd3-884c-4a63-a326-8eea5b0174c7",
    "model": "gpt-image-2.5-sunburst",
    "quality": "high",
    "credit_cost": 6,
    "source_file": "liclick-sheet.png",
    "source_sha256": hashlib.sha256(sheet_path.read_bytes()).hexdigest(),
    "source_size": list(sheet.size),
    "request_file": "request.json",
    "battle_canvas": [SIZE, SIZE],
    "processing": "Two isolated views cropped, alpha threshold 200, shared nearest-neighbor scale; single static frame each.",
}
(HERE / "provenance.json").write_text(json.dumps(provenance, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"Packed 96x96 transparent front/back atlases into {DEST}")
