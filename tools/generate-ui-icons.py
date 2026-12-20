"""Generate original monochrome 24px interface icons at 2x, using only the standard library."""
from pathlib import Path
import math, struct, zlib
root=Path(__file__).resolve().parents[1]/"uxp"/"ui-icons"
root.mkdir(exist_ok=True)
def line(*p): return list(zip(p,p[1:]))
def arc(x,y,r,a=0,b=360):
    p=[(x+r*math.cos(math.radians(a+(b-a)*i/48)),y+r*math.sin(math.radians(a+(b-a)*i/48))) for i in range(49)]
    return line(*p)
def rect(x,y,w,h):return line((x,y),(x+w,y),(x+w,y+h),(x,y+h),(x,y))
def dashed(a,b):
    return [((a[0]+(b[0]-a[0])*i/8,a[1]+(b[1]-a[1])*i/8),
             (a[0]+(b[0]-a[0])*(i+.55)/8,a[1]+(b[1]-a[1])*(i+.55)/8)) for i in range(8)]
def dashed_rect(x,y,w,h):
    pts=[(x,y),(x+w,y),(x+w,y+h),(x,y+h),(x,y)]
    return [seg for a,b in zip(pts,pts[1:]) for seg in dashed(a,b)]
icons={
 'marquee':dashed_rect(3,5,18,14),
 'lasso':arc(11,10,7,30,355)+line((18,10),(15,15),(10,18),(8,21),(11,22),(14,20)),
 'mask':dashed_rect(3,3,18,18)+arc(12,9,3)+arc(12,20,7,205,335),
 'studio':rect(3,5,18,14)+arc(12,12,4)+line((7,5),(9,2),(15,2),(17,5)),
 'portrait':arc(12,8,4)+arc(12,23,9,200,340),
 'beauty':line((12,2),(14.5,9.5),(22,12),(14.5,14.5),(12,22),(9.5,14.5),(2,12),(9.5,9.5),(12,2)),
 'product':line((3,7),(12,2),(21,7),(21,17),(12,22),(3,17),(3,7),(12,12),(21,7))+line((12,12),(12,22)),
 'event':rect(3,5,18,16)+line((3,10),(21,10))+line((7,2),(7,7))+line((17,2),(17,7))+arc(12,15,2),
 'food':line((5,3),(5,9),(9,9),(9,3))+line((7,3),(7,21))+line((18,3),(15,7),(15,13),(18,13),(18,21),(18,3)),
 'fashion':line((8,3),(3,6),(5,12),(8,11),(8,21),(16,21),(16,11),(19,12),(21,6),(16,3))+arc(12,3,4,0,180),
 'tools':line((4,6),(20,6))+line((4,12),(20,12))+line((4,18),(20,18))+arc(9,6,2)+arc(15,12,2)+arc(8,18,2),
 'color':arc(12,12,9)+arc(12,8,2)+arc(8,15,2)+arc(16,15,2),
 'export':line((12,2),(12,15))+line((7,10),(12,15),(17,10))+line((4,15),(4,21),(20,21),(20,15)),
 'chevron':line((9,5),(16,12),(9,19)),
 'layers':line((3,8),(12,3),(21,8),(12,13),(3,8))+line((3,12),(12,17),(21,12))+line((3,16),(12,21),(21,16)),
 'search':arc(10,10,6)+line((14,14),(21,21)),
 'spark':line((12,2),(14,10),(22,12),(14,14),(12,22),(10,14),(2,12),(10,10),(12,2)),
}
def dist(x,y,a,b):
    vx,vy=b[0]-a[0],b[1]-a[1]
    t=max(0,min(1,((x-a[0])*vx+(y-a[1])*vy)/(vx*vx+vy*vy or 1)))
    return math.hypot(x-a[0]-t*vx,y-a[1]-t*vy)
def chunk(t,d):return struct.pack('!I',len(d))+t+d+struct.pack('!I',zlib.crc32(t+d)&0xffffffff)
for name,segs in icons.items():
    raw=bytearray()
    for y in range(48):
        raw.append(0)
        for x in range(48):
            hits=0
            for dy in (.25,.75):
                for dx in (.25,.75):
                    if any(dist((x+dx)/2,(y+dy)/2,a,b)<.8 for a,b in segs):hits+=1
            raw.extend((149,222,199,round(255*hits/4)))
    png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('!2I5B',48,48,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(raw))+chunk(b'IEND',b'')
    (root/(name+'.png')).write_bytes(png)
