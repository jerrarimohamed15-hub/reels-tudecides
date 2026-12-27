cd /tmp/claude-0/s/457993342514/scratchpad/b3d
echo "s00 s09 s10 s11 s13 s14 s21 s23" | xargs -n1 -P2 sh -c 'PCT=120 TOP=.3 OD=out2 v/bin/python render3d.py $0 all > log3_$0.txt 2>&1; v/bin/python merge.py $0'
echo "s00 12 s09 12 s10 12 s11 20 s13 15 s14 24 s21 15 s23 12" | SRC=out3 GRADE=1 xargs -n2 -P4 v/bin/python interp.py
echo "s12 12" | GRADE=1 xargs -n2 v/bin/python interp.py
bash cnt.sh; echo ALLDONE
