# App media

`title-card-clouds.webm`, `.mp4` and `.jpg` are the title card's footage and its poster: three seconds of "Timelapse Joshua Tree Clouds and Sunset Near West Entrance" by the National Park Service (Joshua Tree National Park), a public-domain work of the US government, from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Timelapse_Joshua_Tree_Clouds_and_Sunset_Near_West_Entrance.webm). It is cropped to 4:3 at 640 by 480, slowed to 0.625 speed, graded warmer and softer toward the broadcasts' footage, and played forward then backward so it loops without a jump. To make them again from the Commons file (its 720p transcode):

```bash
G="crop=800:600:200:60,scale=640:480,eq=saturation=0.5:contrast=0.88:brightness=-0.02:gamma=0.95,colorbalance=rs=0.07:gs=0.03:bs=-0.1:rm=0.08:gm=0.04:bm=-0.08:rh=0.03:bh=-0.04,gblur=sigma=1"
ffmpeg -ss 4.6 -t 3.0 -i source.webm -an -filter_complex "[0:v]setpts=1.6*PTS,fps=24,$G,split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1,format=yuv420p[v]" -map "[v]" -c:v libx264 -preset slow -crf 26 -movflags +faststart title-card-clouds.mp4
ffmpeg -i title-card-clouds.mp4 -an -c:v libvpx-vp9 -b:v 0 -crf 38 -row-mt 1 title-card-clouds.webm
ffmpeg -i title-card-clouds.mp4 -frames:v 1 -q:v 4 title-card-clouds.jpg
```
