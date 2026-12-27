cd /tmp/claude-0/s/457993342514/scratchpad/b3d
while kill -0 $(cat queue.pid) 2>/dev/null; do sleep 5; done
for n in tabW tabC wall rocks; do PCT=100 v/bin/python render3d.py $n still.5 >> log_q2.txt 2>&1; cp still_$n.png $n.png; done
rm -rf pl
echo "s00 12 s01 15 s02 15 s03 15 s08 15 s09 12 s10 12 s11 20 s12 12 s13 15 s14 24 s15 10 s16 10 s18a 12 s18b 15 s21 15 s22a 12 s22b 20 s23 12" | xargs -n2 -P4 v/bin/python interp.py >> log_q2.txt 2>&1
bash cnt.sh; echo ALLDONE
