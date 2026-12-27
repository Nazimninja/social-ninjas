#!/bin/bash
# enc.sh <clip> <w|p> <folder with 0000.png ...> <first> <count> [out]   one clip in three kinds: AV1, HEVC (iPhone), H.264 (everything)
# grain is taken as is; a little noise keeps the dark blue walls free of bands
cd "$(dirname "$0")"; n=$1; s=$2; d=$3; a=$4; c=$5; o=${6:-enc}; mkdir -p $o
[ $s = p ] && { A=${CRF_AV1:-40}; H=${CRF_HEVC:-25}; X=${CRF_H264:-25}; } || { A=${CRF_AV1:-37}; H=${CRF_HEVC:-23}; X=${CRF_H264:-23}; }
IN="-y -v error -framerate 30 -start_number $a -i $d/%04d.png -frames:v $c"
COL="-color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -an -movflags +faststart"
V="scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int"
T=${THREADS:-4}
ffmpeg $IN -vf "$V,format=yuv420p10le" -c:v libsvtav1 -preset ${PRE:-4} -crf $A -g 300 -svtav1-params "tune=0:lp=$T:film-grain=${GRAIN:-4}:film-grain-denoise=0:enable-variance-boost=1" $COL $o/$n-$s.av1.mp4
ffmpeg $IN -vf "noise=alls=2:allf=t,$V,format=yuv420p10le" -c:v libx265 -preset slow -crf $H -tag:v hvc1 -x265-params "log-level=error:pools=$T:aq-mode=3:keyint=300:colorprim=bt709:transfer=bt709:colormatrix=bt709:range=limited" $COL $o/$n-$s.hevc.mp4
ffmpeg $IN -vf "noise=alls=2:allf=t,$V,format=yuv420p" -c:v libx264 -preset slow -crf $X -threads $T -profile:v high -level 4.2 -x264-params "aq-mode=3:keyint=300" $COL $o/$n-$s.h264.mp4
ls -l $o/$n-$s.* | awk '{print $5,$NF}'
