#!/usr/bin/env bash
# Makes the full-screen background copies used by the scroll page's project screens.
#
# The left part of a project screen sits behind dark text, so only the picture's right side shows.
# This script widens each picture to the left by a third of its width, filling the new area by repeating
# the picture's first column of pixels. The picture keeps its colours and its main part moves right,
# where it stays visible.
#
# Input:  public/projects/<file>      (your original images; not changed)
# Output: public/projects/bg/<name>.png
# Usage:  scripts/extend-bg.sh                 (all files listed below)
#         scripts/extend-bg.sh custody-otc.png (one file)
# Needs ffmpeg and ffprobe.
set -euo pipefail

cd "$(dirname "$0")/.."
src_dir=public/projects
out_dir=public/projects/bg
mkdir -p "$out_dir"

files=("$@")
if [ ${#files[@]} -eq 0 ]; then
  files=(custody-otc.png ai-chess-home.png megasender.png dubai-real-estate.png neopin-swap.avif)
fi

for f in "${files[@]}"; do
  in="$src_dir/$f"
  out="$out_dir/${f%.*}.png"
  w=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$in" | tr -d ',')
  add=$(( w / 3 ))
  # pad adds `add` pixels on the left; fillborders smear copies the first real column into them
  ffmpeg -loglevel error -y -i "$in" \
    -vf "pad=iw+${add}:ih:${add}:0,fillborders=left=${add}:mode=smear" \
    -frames:v 1 "$out"
  echo "$out  (${w}px + ${add}px on the left)"
done
