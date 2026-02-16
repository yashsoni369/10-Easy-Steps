#!/usr/bin/env bash
set -euo pipefail

OUT_PNG=nvda.png
OUT_SVG=nvda.svg
CSV=nvda.csv

# Download last 1 year daily data from Stooq
curl -sS -o "$CSV" "https://stooq.com/q/d/l/?s=nvda.us&i=d"
if [ ! -s "$CSV" ]; then
  echo "CSV download failed or empty" >&2
  exit 1
fi

# Extract last 7 trading days (skip header)
# Use tail to get last 7 lines of CSV (excluding header)
HEADER=$(head -n1 "$CSV")
TAIL_LINES=$(tail -n 7 "$CSV")
# Build JSON arrays for dates and close prices, reverse to chronological order
DATES_RAW=$(echo "$TAIL_LINES" | awk -F, '{print $1}' | tac)
CLOSES_RAW=$(echo "$TAIL_LINES" | awk -F, '{print $5}' | tac)

# Build JS-friendly arrays
DATES=$(echo "$DATES_RAW" | awk '{printf("\"%s\",", $0)}' | sed 's/,$//')
CLOSES=$(echo "$CLOSES_RAW" | awk '{printf("%s,", $0)}' | sed 's/,$//')

# Generate QuickChart chart config JSON
read -r -d '' CHART_CONFIG << EOM
{
  "type": "line",
  "data": {
    "labels": [$DATES],
    "datasets": [{
      "label": "NVDA Close",
      "data": [$CLOSES],
      "fill": false,
      "borderColor": "#2b8cbe",
      "backgroundColor": "#2b8cbe",
      "tension": 0.2
    }]
  },
  "options": {
    "plugins": {
      "title": {"display": true, "text": "NVIDIA (NVDA) Last 7 Trading Days Close Price"},
      "legend": {"display": false}
    },
    "scales": {
      "x": {"display": true, "title": {"display": true, "text": "Date"}},
      "y": {"display": true, "title": {"display": true, "text": "Close (USD)"}}
    }
  }
}
EOM

# Request PNG (700x400)
curl -sS -o "$OUT_PNG" -X POST "https://quickchart.io/chart" -H "Content-Type: application/json" -d "{\"width\":700,\"height\":400,\"format\":\"png\",\"chart\":$CHART_CONFIG}"

# Request SVG
curl -sS -o "$OUT_SVG" -X POST "https://quickchart.io/chart" -H "Content-Type: application/json" -d "{\"width\":700,\"height\":400,\"format\":\"svg\",\"chart\":$CHART_CONFIG}"

echo "Saved $OUT_PNG and $OUT_SVG"
