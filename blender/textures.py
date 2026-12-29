"""Generate the shop painters' signs, cobbles and ginkgo leaf clusters."""
import random, math, os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from pathlib import Path
import numpy as np
random.seed(775)
out=Path(__file__).resolve().parent.parent/'site'/'dist'/'assets'
font=lambda z,s='Serif',w='Bold':ImageFont.truetype('/usr/share/fonts/opentype/noto/Noto'+s+'CJK-'+w+'.ttc',z,index=1)
def put(pos,text,f,col):d.text(pos,text,col,font=f,anchor='mm')
def rgb(c):return bytes.fromhex(c)
def save(name,img=None,Q=94):
    (img or a).save(out/(name+'.webp'),quality=Q,method=6)
for i,(name,sub,bg,fg) in enumerate([('달빛다방','DALBIT   COFFEE','#FFF0CC','#594031'),('소담책방','SODAM   BOOKS','#28544E','#FFE5B5'),('꽃담','FLOWER   STUDIO','#FEE9D9','#692F32'),('온기','TEA   HOUSE','#973D30','#FFEBBE'),('구름사진관','PHOTO    STUDIO','#393445','#FFF0D5'),('고운공방','CERAMICS','#EAC399','#423431')]):
    a=Image.new('RGB',(360,760),bg);d=ImageDraw.Draw(a)
    d.rounded_rectangle((14,14,345,745),10,outline=fg,width=4)
    d.rounded_rectangle((22,22,337,737),8,outline=fg,width=1)
    if i in [0,3]:
        d.ellipse((221,99,278,153),outline=fg,width=10)
        d.chord((104,52,244,181),0,180,fill=fg)
        d.rectangle((104,98,244,123),fg)
        d.rounded_rectangle((91,183,265,192),5,fill=fg)
        for v in [-1,0,1]:
            x=170+v*34; d.line([(x+6*math.sin(j*.15),92-j) for j in range(45)],fill=fg,width=7)
    elif i in [1,4]:
        for side in [-1,1]:
            d.line([(180,86),(180+side*26,65),(180+side*88,59),(180+side*88,163),(180+side*30,169),(180,187),(180,86)],fill=fg,width=9,joint='curve')
    else:
        for j in range(7):
            x=180+math.cos(j*math.tau/7)*51;y=118+math.sin(j*math.tau/7)*51
            d.ellipse((x-27,y-27,x+27,y+27),fg)
        d.ellipse((149,87,211,149),fg);d.ellipse((156,94,204,142),bg)
    for j,k in enumerate(name):put((180,441+(j-(len(name)-1)/2)*min(134,435/len(name))),k,font(int(min(126,414/len(name)))),fg)
    put((180,689),sub,font(23,'Sans'),fg)
    save('flag'+str(i))
    a=Image.new('RGB',(1024,256),fg);d=ImageDraw.Draw(a)
    d.rectangle((9,10,1014,246),outline=bg,width=3)
    d.rectangle((17,18,1006,238),outline=bg,width=1)
    put((512,98),'  '.join(name),font(113),bg)
    put((512,197),' ·   '+sub+'   · ',font(29,'Sans'),bg)
    d.ellipse((90,110,110,130),fill=bg);d.ellipse((914,110,934,130),fill=bg)
    save('sign'+str(i))
    a=Image.new('RGB',(384,512),'#273634');d=ImageDraw.Draw(a)
    d.rectangle((12,12,372,500),outline=bg if i%2==0 else fg,width=3)
    put((192,65),name,font(48),'#FFF2D9')
    put((192,132),'O  P  E  N',font(30,'Sans'),'#F8D39A')
    if i in [0,3]:
        d.ellipse((236,223,285,281),outline='#FFEBCC',width=8)
        d.rounded_rectangle((116,222,250,312),26,fill='#FFEBCC')
        d.ellipse((117,210,249,249),fill='#FFF5E5');d.ellipse((126,215,240,241),fill='#9E5834')
        d.line((96,318,278,318),fill='#FFE9CC',width=6)
        for x in [161,194,224]:d.line([(x+5*math.sin(j*.136),201-j) for j in range(39)],fill='#F4CFAB',width=5)
    else:
        for k in range(5):
            x=92+k*42
            d.rounded_rectangle((x,random.randint(161,218),x+35,305),6,fill=random.choice(['#9CDDBF','#F8BA7A','#E47B62']))
    put((192,386),['오늘의 커피','가을 신간','작은 꽃다발','유자차','흑백 사진','도자기 체험'][i],font(44),'#FFE8C4')
    put((192,453),'~  19 : 00',font(28,'Sans'),'#FED490')
    save('menu'+str(i))
rng=np.random.default_rng(625)
def nu(size,gr):
    return np.array(Image.fromarray(rng.normal(128,35,(gr,gr)).clip(0,255).astype('uint8')).resize((size,size),Image.Resampling.BICUBIC),dtype=float)-128
for kind in ['paving','bricks','trail']:
    size=1536
    a=Image.new('RGB',(size,size),(124,108,112));d=ImageDraw.Draw(a)
    y=0;h=128 if kind=='paving' else 192
    if kind=='trail':a.paste((190,157,132),(0,0,size,size))
    else:
        for j in range(size//h):
            x=-round(random.random()*240);start=x
            while x<start+size:
                w=random.choice([176,208,256,272,304]) if kind=='paving' else random.choice([272,298,375,410])
                w=min(w,size+start-x)
                if 0<size+start-x-w<140:w+=size+start-x-w
                base=random.randint(-15,14)
                c=tuple(base+i for i in ([(181,161,150),(182,170,166),(190,171,159),(174,162,157),(192,176,165)][random.randrange(5)] if kind=='paving' else (145,134,132)))
                rad=random.randint(3,10) if kind=='paving' else random.randint(9,20)
                for X in [x,x+size]:
                    d.rounded_rectangle((X,y+1,X+w-3,y+h-1),rad,fill=tuple(i-27 for i in c))
                    d.rounded_rectangle((X+2,y+3,X+w-4,y+h-5),rad,fill=tuple(i+25 for i in c))
                    d.rounded_rectangle((X+3,y+6,X+w-4,y+h-4),rad,fill=c)
                x+=w
            y+=h
    v=np.array(a).astype('float32')
    v+=(nu(size,16)*.12+nu(size,65)*.11+nu(size,209)*.11+nu(size,830)*.16+nu(size,1536)*.15)[:,:,None]
    save(kind,Image.fromarray(v.clip(0,255).astype('uint8')),86)
# A sunlit cluster of ginkgo fans, baked in four palettes with a layer of edge highlights.
for kind,clr in enumerate([['9E4B1A','C66914','E9870D','F7A716','FFC027','FFDA32','FFF280'],['702328','A8281C','CC3921','EC5327','F97832','FF9840','FFD667'],['373745','375047','4C6746','728341','91A345','B1BB42','E3D65E'],['875326','B47325','CD8624','ECA037','EBB35E','FBD680','FFE7A7']]):
    a=Image.new('RGBA',(800,800));d=ImageDraw.Draw(a)
    def leaf(x,y,r,rot,col):
        s=math.sin(rot);c=math.cos(rot)
        def pt(u,v):return (x+r*(u*c-v*s),y+r*(v*c+u*s))
        d.polygon([pt(u,v) for u,v in [(0,1),(-.65,.23),(-.92,-.33),(-.79,-.51),(-.45,-.68),(-.18,-.72),(-.09,-.27),(.02,-.71),(.32,-.68),(.65,-.61),(.92,-.35),(.84,-.1),(.55,.28)]],fill='#'+col)
    groups=[]
    for k in range(37):
        t=random.random()*math.tau;r=math.sqrt(random.random())
        groups.append((405+300*r*math.sin(t),396+295*r*math.cos(t),random.uniform(73,126)))
    for i,(x,y,r) in enumerate(sorted(groups,key=lambda g:-g[1])):
        base=random.uniform(1.3,3.6)-.0026*(y-392)
        for j in range(198):
            th=random.random()*math.tau;rr=r*math.sqrt(random.random())
            xx=x+math.cos(th)*rr;yy=y+math.sin(th)*rr*.82
            ci=round(base+(j/198)*.87-(yy-y)/r*1.8+random.uniform(-1.2,1.2))
            if math.hypot(xx-400,yy-400)>382:continue
            leaf(xx,yy,random.uniform(7,23),random.uniform(0,math.tau),clr[min(6,max(0,ci))])
    save('leaves'+str(kind),a.resize((512,512),Image.Resampling.LANCZOS),95)
