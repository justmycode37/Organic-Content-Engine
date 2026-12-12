# multi.py out.jpg n video1 video2 ... : n evenly spaced frames per video, one row each
import sys,subprocess,io
from PIL import Image,ImageDraw
out,n,*vs=sys.argv[1:];n=int(n);W,H=320,180
sheet=Image.new('RGB',(W*n,(H+16)*len(vs)));d=ImageDraw.Draw(sheet)
for r,v in enumerate(vs):
    dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',v]))
    for i in range(n):
        t=(i+0.5)*dur/n
        b=subprocess.run(['ffmpeg','-v','error','-ss',f'{t:.2f}','-i',v,'-frames:v','1','-vf',f'scale={W}:{H}','-f','image2','-c:v','png','-'],capture_output=True).stdout
        sheet.paste(Image.open(io.BytesIO(b)),(i*W,r*(H+16)));d.text((i*W+4,r*(H+16)+H+2),f"{v.split('/')[-1][6:8]} {t:.1f}",fill='white')
sheet.save(out,quality=85)
