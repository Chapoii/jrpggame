"""Mux the high-resolution master and a smaller sharing copy, then decode both for QA."""
import subprocess
from pathlib import Path
import av, imageio_ffmpeg

root=Path(__file__).resolve().parents[1]
work=root/"pv"/"work"
ff=imageio_ffmpeg.get_ffmpeg_exe()
def run(*args):
    subprocess.run([ff,"-y","-loglevel","error",*map(str,args)],check=True)
def verify(movie,width):
    with av.open(str(movie)) as f:
        v,a=f.streams.video[0],f.streams.audio[0]
        assert v.width==width and v.height==width*9//16 and v.average_rate==30
        assert a.rate==48000 and a.channels==2
        total=sum(1 for frame in f.decode(video=0))
        assert total==1440, total
        assert abs(float(a.duration*a.time_base)-48)<.04
        print(movie.name, v.width, v.height,total,"frames",a.layout.name,round(movie.stat().st_size/1048576,2),"MiB")
    with av.open(str(movie)) as f:
        samples=sum(frame.samples for frame in f.decode(audio=0))
        assert abs(samples-48*48000)<=1024
for size in [1080,720]:
    name=root/("星汐之歌-PV.mp4" if size==1080 else "星汐之歌-PV-720p.mp4")
    options=["-c:v","copy"] if size==1080 else ["-vf","scale=1280:720:flags=lanczos","-c:v","libx264","-crf","21","-preset","fast","-pix_fmt","yuv420p"]
    run("-i",work/"film.mp4","-i",work/"score.wav","-map","0:v:0","-map","1:a:0",*options,
        "-c:a","aac","-b:a","256k" if size==1080 else "160k","-af","volume=-1.7dB","-movflags","+faststart",
        "-metadata","title=星汐之歌 · 宣传PV","-metadata","comment=Song of the Star Tide",name)
    verify(name,size*16//9)
run("-ss","45.5","-i",root/"星汐之歌-PV.mp4","-frames:v","1","-q:v","1",root/"星汐之歌-PV封面.jpg")
run("-i",root/"星汐之歌-PV-720p.mp4","-vf","fps=1/2,scale=416:234,tile=4x6","-frames:v","1","-q:v","2",work/"review.jpg")
