cd /tmp/claude-0/s/457993342514/scratchpad/b3d; rm -f seg?.mp4
seq 0 3 | xargs -P4 -I{} sh -c 'node render.js seg $(({}*1179)) $((({}+1)*1179)) seg{}.mp4 > seg{}.log 2>&1'
for i in 0 1 2 3; do echo "file seg$i.mp4"; done > list.txt
X="-c:v libx264 -preset slow -b:v 8600k -maxrate 16M -bufsize 24M -profile:v high -pix_fmt yuv420p -r 60 -g 120"
ffmpeg -y -loglevel error -f concat -safe 0 -i list.txt $X -pass 1 -an -f null -
ffmpeg -y -loglevel error -f concat -safe 0 -i list.txt -i ../pompeya/mix.wav -map 0:v -map 1:a $X -pass 2 -af alimiter=limit=.86:level=0 -ar 48000 -c:a aac -b:a 256k -movflags +faststart pompeya-parte1-v2.mp4
cat seg?.log; ls -la pompeya-parte1-v2.mp4; echo ASSEMBLED
