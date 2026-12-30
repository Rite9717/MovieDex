#!/usr/bin/env bash
set -euo pipefail

# MovieDex — Reusable Local Adaptive HLS Chunking Script
# Usage:
#   ./scripts/chunk_hls.sh <input-video> <output-dir> [--segment-seconds N] [--encoder auto|videotoolbox|x264] [--zip]

usage() {
  cat <<'EOF'
Usage: ./scripts/chunk_hls.sh <input-video> <output-dir> [options]

Options:
  --segment-seconds N         HLS chunk duration in seconds (default: 6)
  --encoder MODE              auto | videotoolbox | x264 (default: auto)
  --zip                       Also package output directory into <output-dir>.zip
  -h, --help                  Show this help message

Example:
  ./scripts/chunk_hls.sh ./sample.mp4 ./out/sample --zip
EOF
}

if [[ $# -lt 2 ]]; then
  usage
  exit 1
fi

INPUT_FILE="$1"
OUTPUT_DIR="$2"
shift 2

SEGMENT_SECONDS=6
ENCODER_MODE="auto"
MAKE_ZIP=false

while [[ $# -gt 0 ]]; do
  case "$1" in
    --segment-seconds)
      SEGMENT_SECONDS="$2"
      shift 2
      ;;
    --encoder)
      ENCODER_MODE="$2"
      shift 2
      ;;
    --zip)
      MAKE_ZIP=true
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage
      exit 1
      ;;
  esac
done

if [[ ! -f "$INPUT_FILE" ]]; then
  echo "Error: input file not found: $INPUT_FILE" >&2
  exit 1
fi

for bin in ffmpeg ffprobe python3; do
  if ! command -v "$bin" >/dev/null 2>&1; then
    echo "Error: required tool not found: $bin" >&2
    exit 1
  fi
done

if ! [[ "$SEGMENT_SECONDS" =~ ^[0-9]+$ ]] || [[ "$SEGMENT_SECONDS" -lt 1 ]]; then
  echo "Error: --segment-seconds must be a positive integer" >&2
  exit 1
fi

# Probe video & audio metadata
PROBE_JSON="$(ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate -of json "$INPUT_FILE")"
read -r SRC_WIDTH SRC_HEIGHT SRC_FPS HAS_AUDIO < <(
  python3 - "$PROBE_JSON" <<'PY'
import json, sys
data = json.loads(sys.argv[1])
streams = data.get("streams", [])
video = next((s for s in streams if s.get("codec_type") == "video"), None)
if not video:
    sys.exit("Error: no video stream found in input file.")
has_audio = "1" if any(s.get("codec_type") == "audio" for s in streams) else "0"
w = int(video.get("width") or 1280)
h = int(video.get("height") or 720)
rate = video.get("r_frame_rate") or "24/1"
num, den = (rate.split("/") + ["1"])[:2]
fps = max(1, round(float(num) / max(1.0, float(den))))
print(f"{w} {h} {fps} {has_audio}")
PY
)

GOP=$((SRC_FPS * 2))

# Select encoder
HAS_VT=false
if ffmpeg -hide_banner -encoders 2>/dev/null | grep -q "h264_videotoolbox"; then
  HAS_VT=true
fi

case "$ENCODER_MODE" in
  auto)
    if [[ "$HAS_VT" == "true" ]]; then
      VCODEC="h264_videotoolbox"
    else
      VCODEC="libx264"
    fi
    ;;
  videotoolbox)
    if [[ "$HAS_VT" != "true" ]]; then
      echo "Error: h264_videotoolbox encoder not available in this ffmpeg build." >&2
      exit 1
    fi
    VCODEC="h264_videotoolbox"
    ;;
  x264)
    VCODEC="libx264"
    ;;
  *)
    echo "Error: invalid --encoder value '$ENCODER_MODE' (use auto, videotoolbox, or x264)." >&2
    exit 1
    ;;
esac

echo "=== MovieDex HLS Chunker ==="
echo "Input:      $INPUT_FILE (${SRC_WIDTH}x${SRC_HEIGHT} @ ~${SRC_FPS} fps, audio=${HAS_AUDIO})"
echo "Output:     $OUTPUT_DIR"
echo "Encoder:    $VCODEC"
echo "Segment:    ${SEGMENT_SECONDS}s (GOP=${GOP})"

mkdir -p "$OUTPUT_DIR"

# Rendition ladder (never upscale beyond source height)
ALL_RENDITIONS=(
  "480p:480:1200k:1320k:2400k:96k:1350000"
  "720p:720:2500k:2750k:5000k:128k:2700000"
  "1080p:1080:4800k:5200k:9600k:160k:5000000"
)

SELECTED=()
for spec in "${ALL_RENDITIONS[@]}"; do
  IFS=":" read -r name height _ <<< "$spec"
  if [[ "$height" -le "$SRC_HEIGHT" ]]; then
    SELECTED+=("$spec")
  fi
done
if [[ ${#SELECTED[@]} -eq 0 ]]; then
  SELECTED+=("${ALL_RENDITIONS[0]}")
fi

MASTER_PATH="$OUTPUT_DIR/master.m3u8"
{
  echo "#EXTM3U"
  echo "#EXT-X-VERSION:3"
} > "$MASTER_PATH"

encode_rendition() {
  local codec="$1"
  local name="$2"
  local height="$3"
  local bv="$4"
  local maxrate="$5"
  local bufsize="$6"
  local ba="$7"
  local out_sub="$OUTPUT_DIR/$name"

  mkdir -p "$out_sub"
  local playlist="$out_sub/index.m3u8"
  local seg_pattern="$out_sub/seg_%03d.ts"

  local args=(
    -y -hide_banner -loglevel warning -stats
    -i "$INPUT_FILE"
    -vf "scale=-2:${height}"
    -c:v "$codec"
    -b:v "$bv" -maxrate "$maxrate" -bufsize "$bufsize"
    -pix_fmt yuv420p
    -g "$GOP" -keyint_min "$GOP"
  )

  if [[ "$codec" == "libx264" ]]; then
    args+=(-preset fast -sc_threshold 0)
  else
    args+=(-allow_sw 1)
  fi

  if [[ "$HAS_AUDIO" == "1" ]]; then
    args+=(-c:a aac -b:a "$ba" -ar 48000 -ac 2)
  else
    args+=(-an)
  fi

  args+=(
    -f hls
    -hls_time "$SEGMENT_SECONDS"
    -hls_playlist_type vod
    -hls_flags independent_segments
    -hls_segment_filename "$seg_pattern"
    "$playlist"
  )

  ffmpeg "${args[@]}"
}

for spec in "${SELECTED[@]}"; do
  IFS=":" read -r name height bv maxrate bufsize ba bandwidth <<< "$spec"
  echo ""
  echo "--- Encoding ${name} (${bv}) ---"

  if ! encode_rendition "$VCODEC" "$name" "$height" "$bv" "$maxrate" "$bufsize" "$ba"; then
    if [[ "$ENCODER_MODE" == "auto" && "$VCODEC" == "h264_videotoolbox" ]]; then
      echo "VideoToolbox unavailable in this session; falling back to libx264..."
      VCODEC="libx264"
      encode_rendition "$VCODEC" "$name" "$height" "$bv" "$maxrate" "$bufsize" "$ba"
    else
      exit 1
    fi
  fi

  SEG0="$OUTPUT_DIR/$name/seg_000.ts"
  ACTUAL_RES="$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=s=x:p=0 "$SEG0" | head -n 1)"
  {
    echo "#EXT-X-STREAM-INF:BANDWIDTH=${bandwidth},RESOLUTION=${ACTUAL_RES}"
    echo "${name}/index.m3u8"
  } >> "$MASTER_PATH"
done

echo ""
echo "=== Done ==="
echo "Master playlist: $MASTER_PATH"
cat "$MASTER_PATH"

if [[ "$MAKE_ZIP" == "true" ]]; then
  if ! command -v zip >/dev/null 2>&1; then
    echo "Warning: 'zip' command not found; skipping archive step." >&2
  else
    ABS_OUT="$(cd "$OUTPUT_DIR" && pwd)"
    ZIP_PATH="${ABS_OUT}.zip"
    rm -f "$ZIP_PATH"
    (cd "$ABS_OUT" && zip -0 -r -q "$ZIP_PATH" .)
    ZIP_SIZE="$(du -h "$ZIP_PATH" | cut -f1)"
    echo "Archive created: $ZIP_PATH ($ZIP_SIZE)"
  fi
fi

SLUG="$(basename "$OUTPUT_DIR")"
echo ""
echo "Next step (Cloudflare R2):"
echo "  Upload contents of '$OUTPUT_DIR' into bucket folder '${SLUG}/'"
echo "  Stream URL: https://<your-r2-domain>/${SLUG}/master.m3u8"
