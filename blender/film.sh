#!/bin/sh
# Joins the rendered pictures into the two films that play when the website opens:
# the street, through the door, then the chef icing a cake. Needs ffmpeg and python with pillow.
# Run it from the project folder. PYTHON=... picks another python, CRF=... another film quality.
# renders/walk, walk-wide and icing hold every picture; walk2, wide2 and icing2 hold extra ones that go in between.
set -e
W=$(mktemp -d); R=$W/glow; OUT=blender/renders/film; mkdir -p $OUT
"${PYTHON:-python3}" blender/glow_films.py "$R"
SMOOTH="minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1"

# Smooths one stretch of pictures. The door and the falling berries move fast, so they have extra real pictures.
part() { # NAME DIR EXTRA PREFIX FROM TO RATE HAS_EXTRA [FILTER]
  mkdir -p "$W/$1"; k=0; i=$5
  while [ "$i" -le "$6" ]; do
    ln -s "$R/$2/$4-$(printf %02d "$i").png" "$W/$1/$(printf %03d $k).png"; k=$((k + 1))
    if [ "$8" = 1 ] && [ "$i" -lt "$6" ]; then ln -s "$R/$3/$4-$(printf %02d $((i * 2 + 1))).png" "$W/$1/$(printf %03d $k).png"; k=$((k + 1)); fi
    i=$((i + 1))
  done
  # One more copy of the last picture, because the smoothing stops at the last one.
  cp -L "$W/$1/$(printf %03d $((k - 1))).png" "$W/$1/$(printf %03d $k).png"
  ffmpeg -v error -y -framerate "$7" -i "$W/$1/%03d.png" -vf "${9:-$SMOOTH},trim=end=$(awk -v k=$k -v r="$7" 'BEGIN{print (k-1)/r}'),setpts=PTS-STARTPTS" -c:v libx264 -crf 8 -preset veryfast -pix_fmt yuv420p "$W/$1.mp4"
  ffprobe -v error "$W/$1.mp4" || echo "PROBLEM: part $1 is empty"
}
part p1 walk walk2 walk 0 13 9 0 &
part p2 walk walk2 walk 13 26 18 1 &
part p3 walk walk2 walk 26 39 9 0 &
part w1 walk-wide wide2 walk 0 9 6.6 0 &
wait
part w2 walk-wide wide2 walk 9 21 13.2 1 &
part w3 walk-wide wide2 walk 21 29 6.6 0 &
part i1 icing icing2 icing 0 36 9 0 &
# Falling berries turn into red smoke when smoothed, so this stretch shows every real picture as it is.
part i2 icing icing2 icing 36 47 15 1 fps=30 &
wait
for f in "p p1 p2 p3" "w w1 w2 w3" "i i1 i2"; do set -- $f; n=$1; shift; : > "$W/$n.txt"; for x in "$@"; do echo "file $W/$x.mp4" >> "$W/$n.txt"; done
  ffmpeg -v error -y -f concat -safe 0 -i "$W/$n.txt" -c copy "$W/$n.mp4"; done
long() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"; }
LP=$(awk -v a="$(long "$W/p.mp4")" 'BEGIN{print a-0.7}'); LW=$(awk -v a="$(long "$W/w.mp4")" 'BEGIN{print a-0.7}')
SAVE="-an -c:v libx264 -profile:v high -preset slow -pix_fmt yuv420p -movflags +faststart"
ffmpeg -v error -y -i "$W/p.mp4" -i "$W/i.mp4" -filter_complex "[0:v]settb=AVTB,fps=30[a];[1:v]settb=AVTB,fps=30[b];[a][b]xfade=transition=fade:duration=0.7:offset=$LP" $SAVE -crf "${CRF:-28}" $OUT/open-phone.mp4 &
# On a wide screen the chef stands in front of the shop's own back wall, softly out of focus.
ffmpeg -v error -y -loop 1 -framerate 30 -t 12 -i "$R/walk-wide/walk-29.png" -i "$W/i.mp4" -i "$W/w.mp4" -filter_complex "
 [0:v]scale=1382:778,crop=1152:648:115:40,gblur=sigma=9,eq=brightness=-0.03[back];
 [1:v]fps=30,scale=600:-2,crop=600:648:0:178,format=yuva420p,geq=lum='p(X,Y)':cb='cb(X,Y)':cr='cr(X,Y)':a='255*min(1,min(X/120,(599-X)/120))'[chef];
 [back][chef]overlay=x=470:y=0:shortest=1,format=yuv420p,settb=AVTB,fps=30[b];
 [2:v]settb=AVTB,fps=30[a];[a][b]xfade=transition=fade:duration=0.7:offset=$LW" $SAVE -crf "${CRF:-28}" $OUT/open-wide.mp4 &
wait
ls -l $OUT; long $OUT/open-phone.mp4; long $OUT/open-wide.mp4; echo "chef starts at $LP (phone) and $LW (wide)"
rm -r "$W"
