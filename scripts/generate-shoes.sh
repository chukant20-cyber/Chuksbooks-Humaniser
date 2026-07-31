#!/bin/bash
# Generate shoe catalogue images sequentially (avoid 429)
set -e
OUT_DIR="/home/z/my-project/public/shoes"
mkdir -p "$OUT_DIR"

gen() {
  local name=$1
  local prompt=$2
  if [ -f "$OUT_DIR/$name" ]; then
    echo "SKIP $name (exists)"
    return
  fi
  echo "Generating $name..."
  for i in 1 2 3; do
    if z-ai image -p "$prompt" -o "$OUT_DIR/$name" -s 1024x1024 2>/dev/null; then
      echo "  OK $name"
      return
    fi
    echo "  retry $i for $name (wait $((i*5))s)"
    sleep $((i*5))
  done
  echo "  FAIL $name"
}

gen "sandals-tan.png" "Professional studio product photograph of a pair of handcrafted tan leather strappy sandals, premium African bespoke footwear, warm cream background, soft directional lighting, detailed stitching visible, high quality, elegant minimalist composition, top-down 3/4 angle"

gen "loafers-burgundy.png" "Professional studio product photograph of a pair of handcrafted burgundy leather loafers, premium bespoke footwear, warm cream background, soft directional lighting, detailed stitching, polished leather shine, high quality, elegant minimalist composition, 3/4 angle"

gen "boots-cognac.png" "Professional studio product photograph of a pair of handcrafted cognac brown leather ankle boots, premium African bespoke footwear, warm cream background, soft directional lighting, detailed stitching visible, stacked heel, high quality, elegant minimalist composition, 3/4 angle"

gen "heels-mustard.png" "Professional studio product photograph of a pair of handcrafted mustard yellow leather heeled sandals, premium bespoke footwear, warm cream background, soft directional lighting, elegant stiletto heel, detailed craftsmanship, high quality, minimalist composition, 3/4 angle"

gen "sneakers-white.png" "Professional studio product photograph of a pair of handcrafted white leather minimalist sneakers, premium bespoke footwear, warm cream background, soft directional lighting, clean lines, subtle stitching, high quality, elegant minimalist composition, 3/4 angle"

gen "mules-terracotta.png" "Professional studio product photograph of a pair of handcrafted terracotta orange leather slide mules, premium African bespoke footwear, warm cream background, soft directional lighting, supple leather, detailed stitching, high quality, minimalist composition, 3/4 angle"

gen "oxford-black.png" "Professional studio product photograph of a pair of handcrafted black leather oxford shoes, premium bespoke footwear, warm cream background, soft directional lighting, polished brogue detailing, high quality, elegant minimalist composition, 3/4 angle"

gen "boots-knee.png" "Professional studio product photograph of a pair of handcrafted deep chocolate brown leather knee-high boots, premium African bespoke footwear, warm cream background, soft directional lighting, supple leather, stacked heel, high quality, elegant minimalist composition, 3/4 angle"

echo ""
echo "=== Final inventory ==="
ls -la "$OUT_DIR"
