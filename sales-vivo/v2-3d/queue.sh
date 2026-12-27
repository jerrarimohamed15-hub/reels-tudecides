cd /tmp/claude-0/s/457993342514/scratchpad/b3d
for s in s00 s01 s02 s03 s18a s18b s08 s09 s14 s16 s15 s21 s23 s10 s11 s12 s22a s22b s13; do
 PCT=120 v/bin/python render3d.py $s all > log_$s.txt 2>&1; echo "$s done $(ls out/$s/*.npz|wc -l)" >> queue.log
done
