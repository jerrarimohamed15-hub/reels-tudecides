cd /tmp/claude-0/s/457993342514/scratchpad/b3d
# plate counts; not-yet-rendered shots borrow one frame so stills can be tested
{ echo -n 'const CNT={'; for s in s00 s01 s02 s03 s08 s09 s10 s11 s12 s13 s14 s15 s16 s18a s18b s21 s22a s22b s23; do n=$(ls pl/$s 2>/dev/null|wc -l); if [ "$n" = 0 ]; then mkdir -p pl/$s; ffmpeg -y -v error -i still_$s.png -vf scale=1080:-2 pl/$s/0000.jpg; n=1; fi; echo -n "$s:$n,"; done; echo '}'; } > cnt.js; cat cnt.js
