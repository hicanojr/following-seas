#!/usr/bin/env python3
"""Generate Fair Winds iOS icons. App Store icons must be opaque RGB (no alpha)."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "FairWinds" / "Assets.xcassets"

NAVY = (0x0B, 0x25, 0x45, 255)
SAILCLOTH = (0xF7, 0xF5, 0xEF, 255)
BRASS = (0xB0, 0x8D, 0x57, 255)


def draw_compass(draw: ImageDraw.ImageDraw, cx: float, cy: float, radius: float) -> None:
    ring = max(6, int(radius * 0.07))
    draw.ellipse(
        (cx - radius, cy - radius, cx + radius, cy + radius),
        outline=SAILCLOTH,
        width=ring,
    )

    inner = radius * 0.72
    faint = (0xF7, 0xF5, 0xEF, 90)
    draw.line((cx, cy - inner, cx, cy + inner), fill=faint, width=max(3, int(radius * 0.03)))
    draw.line((cx - inner, cy, cx + inner, cy), fill=faint, width=max(3, int(radius * 0.03)))

    # Brass diamond from the Fair Winds mark, pointing a little east of north.
    scale = radius / 150
    needle = [
        (cx + 74 * scale, cy - 74 * scale),
        (cx + 34 * scale, cy + 34 * scale),
        (cx - 74 * scale, cy + 74 * scale),
        (cx - 34 * scale, cy - 34 * scale),
    ]
    draw.polygon(needle, fill=BRASS)

    hub = max(8, int(radius * 0.08))
    draw.ellipse((cx - hub, cy - hub, cx + hub, cy + hub), fill=SAILCLOTH)


def write_app_icon(path: Path, size: int = 1024) -> None:
    image = Image.new("RGB", (size, size), NAVY[:3])
    overlay = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    draw_compass(draw, size / 2, size / 2, size * 0.30)
    image.paste(overlay, mask=overlay.split()[-1])
    if image.mode != "RGB":
        image = image.convert("RGB")
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, format="PNG")
    saved = Image.open(path)
    if saved.mode != "RGB":
        raise SystemExit(f"{path} must be RGB without alpha, got {saved.mode}")


def write_launch_logo(path: Path, size: int = 512) -> None:
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    draw_compass(draw, size / 2, size / 2, size * 0.38)
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, format="PNG")


def main() -> None:
    write_app_icon(ASSETS / "AppIcon.appiconset" / "AppIcon.png")
    write_launch_logo(ASSETS / "LaunchLogo.imageset" / "LaunchLogo.png")
    print("Wrote AppIcon.png (1024x1024 RGB) and LaunchLogo.png")


if __name__ == "__main__":
    main()
