#!/bin/bash
# preview.sh <reel> : one frame in the middle of every sentence -> build/<reel>_sheet.jpg
reel=$1
ts=$(python3 -c "
import json;d=json.load(open('timing/$reel.json'));s=[x['start'] for x in d['sentences']]+[d['duration']]
print(' '.join(str(round((s[i]+s[i+1])/2+0.3,2)) for i in range(len(s)-1)))")
NODE_PATH=$(npm root -g) node render.mjs $reel preview $ts
args=(); for t in $ts; do args+=(-i build/${reel}_$t.jpg); done
n=$(echo $ts | wc -w)
ffmpeg -v error -y "${args[@]}" -filter_complex "hstack=$n,scale=$((n*240)):-1" build/${reel}_sheet.jpg
