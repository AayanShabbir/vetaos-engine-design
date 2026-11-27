#!/bin/bash
# Extract private macOS wallpapers into the gitignored local folder.
# Never commit the output. Sonoma day and night, plus any downloaded solar landscapes.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/assets/wallpapers/local"
SONOMA="/System/Library/Desktop Pictures/Sonoma.heic"
DESKTOP="/System/Library/Desktop Pictures"
mkdir -p "$OUT"

export OUT
swift - "$SONOMA" "$OUT" <<'SWIFT'
import AppKit
import CoreGraphics
import Foundation
import ImageIO

let srcPath = CommandLine.arguments[1]
let outDir = CommandLine.arguments[2]
let names = ["sonoma-day", "sonoma-night"]
guard let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: srcPath) as CFURL, nil) else {
  fputs("could not read Sonoma.heic\n", stderr)
  exit(1)
}
let count = min(CGImageSourceGetCount(src), 2)
for index in 0..<count {
  guard let image = CGImageSourceCreateImageAtIndex(src, index, nil) else { continue }
  let target = 2560
  let scale = Double(target) / Double(image.width)
  let width = target
  let height = max(1, Int((Double(image.height) * scale).rounded()))
  guard let ctx = CGContext(
    data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: 0,
    space: CGColorSpace(name: CGColorSpace.sRGB)!,
    bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
  ) else { continue }
  ctx.interpolationQuality = .high
  ctx.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
  guard let scaled = ctx.makeImage() else { continue }
  let destURL = URL(fileURLWithPath: outDir).appendingPathComponent(names[index] + ".jpg")
  guard let dest = CGImageDestinationCreateWithURL(destURL as CFURL, "public.jpeg" as CFString, 1, nil) else { continue }
  CGImageDestinationAddImage(dest, scaled, [kCGImageDestinationLossyCompressionQuality: 0.82] as CFDictionary)
  CGImageDestinationFinalize(dest)
  print(names[index])
}
SWIFT

frames=()
for name in sonoma-day sonoma-night; do
  if [[ -f "$OUT/$name.jpg" ]]; then
    if command -v cwebp >/dev/null 2>&1; then
      cwebp -quiet -q 82 "$OUT/$name.jpg" -o "$OUT/$name.webp"
    else
      ffmpeg -y -hide_banner -loglevel error -i "$OUT/$name.jpg" -c:v libwebp -vf "scale=2560:-1" "$OUT/$name.webp"
    fi
    rm -f "$OUT/$name.jpg"
    frames+=("\"$name.webp\"")
  fi
done

# Downloaded solar landscapes live beside .madesktop stubs once macOS fetches them.
shopt -s nullglob
for stub in "$DESKTOP"/*.madesktop "$DESKTOP"/*/*.madesktop; do
  dir="$(dirname "$stub")"
  base="$(basename "$stub" .madesktop)"
  for img in "$dir/$base".heic "$dir/$base".jpg "$dir/$base".jpeg "$dir/$base".png "$dir/$base"/*.heic "$dir/$base"/*.jpg; do
    [[ -f "$img" ]] || continue
    slug="$(echo "$base" | tr '[:upper:] ' '[:lower:]-')"
    if command -v cwebp >/dev/null 2>&1; then
      cwebp -quiet -q 82 -resize 2560 0 "$img" -o "$OUT/${slug}.webp" || true
    else
      ffmpeg -y -hide_banner -loglevel error -i "$img" -c:v libwebp -vf "scale=2560:-1" "$OUT/${slug}.webp" || true
    fi
    if [[ -f "$OUT/${slug}.webp" ]]; then
      frames+=("\"${slug}.webp\"")
    fi
  done
done

python3 - "$OUT/manifest.json" "${frames[@]}" <<'PY'
import json, pathlib, sys
out = pathlib.Path(sys.argv[1])
files = []
for raw in sys.argv[2:]:
    name = raw.strip('"')
    if name and name not in files:
        files.append(name)
day = next((f for f in files if "day" in f), files[0] if files else None)
night = next((f for f in files if "night" in f), day)
manifest = {"version": 1, "day": day, "night": night, "frames": files}
out.write_text(json.dumps(manifest, indent=2) + "\n")
print(out)
print(manifest)
PY
