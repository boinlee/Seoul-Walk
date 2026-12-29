"""Procedural sunset panorama. Run with Python 3 + numpy, OpenCV & Pillow.
All shapes, lighting and brush textures are generated locally. Angle units are radians.
"""
import math, os
from pathlib import Path
import random
import cv2 as cv
import numpy as np
from PIL import Image
cv.setNumThreads(4)
F = np.float32
W = int(os.environ.get('SKY_WIDTH',6144))
S = W/(2*math.pi)
TOP, BOTTOM = math.pi/2,-.18
H = round((TOP-BOTTOM)*S)
X = ((np.arange(W,dtype=F)+.5)/S-math.pi)[None,:]
Y = (TOP-(np.arange(H,dtype=F)+.5)/H*(TOP-BOTTOM))[:,None]
PI=math.pi
SUNX,SUNY = math.atan(.245),math.atan(.205/math.hypot(1,.245))
sun_sep = np.arccos(np.clip(np.cos(X-SUNX)*np.cos(Y)*math.cos(SUNY)+np.sin(Y)*math.sin(SUNY),-1,1))
side = np.cos(X-SUNX)*.5+.5
gen=np.random.default_rng(7274)
def smooth(a,b,v):
    q=((v-a)/(b-a)).clip(0,1)
    return q*q*(3-2*q)
def rgb(c):
    return np.array(tuple(bytes.fromhex(c)),dtype=F)
def mix(a,b,t):
    if isinstance(a,str): a=rgb(a)
    if isinstance(b,str): b=rgb(b)
    if isinstance(t,np.ndarray): t=t[...,None]
    return a+(b-a)*t
def ramp(y,colors):
    return np.stack([np.interp(y,[a[0] for a in colors],[rgb(a[1])[i] for a in colors]).astype(F) for i in range(3)],axis=-1)
def noise(w,h,s,n=5,aspect=1,fall=.53):
    # Paste a periodic strip from the left edge to make the result tile in azimuth.
    out=np.zeros((h,w),F)
    for i in range(n):
        k=s*2**(-i)
        rw=max(3,round(w/(k*aspect)))
        rh=max(3,round(h/k))
        raw=gen.standard_normal((rh,rw),dtype=F)
        a=np.pad(raw,((0,0),(2,2)),'wrap')
        p=int(round(w/rw*2))
        out+=cv.resize(a,(w+2*p,h),interpolation=cv.INTER_CUBIC)[:,p:p+w]*(fall**i)
    return out
# A warm arc around the sun dissolving into the cooler east.
base=ramp(Y,[(-.18,'ffd39a'),(.015,'ffdb9a'),(.105,'ff9f6a'),(.188,'ee8090'),(.305,'ac82c1'),(.465,'7477c5'),(.70,'5168bd'),(1.05,'4258a5'),(1.57,'394c91')])
east=ramp(Y,[(-.18,'ffb99c'),(.016,'ffbd9e'),(.095,'f098a7'),(.20,'ad8dbe'),(.30,'8086c5'),(.46,'637dc1'),(.70,'5266b3'),(1.05,'40539d'),(1.57,'394c91')])
sky=mix(east,base,side**2)
halation=np.exp(-(sun_sep/.60)**2)
sky=mix(sky,'ffbb7e',halation*.34)
sky=mix(sky,'ffe38c',np.exp(-(sun_sep/.202)**1.4)*.95)
# Wispy, gently wind-blown high clouds, painted behind the cumulus.
def cirrus():
    global sky
    for layer in range(2):
        wind=noise(W,H,.009*S,5,aspect=16+layer*4,fall=.60)
        flow=noise(W,H,.140*S,5,aspect=2.7,fall=.42)
        higher=noise(W,H,.045*S,4,aspect=5,fall=.49)
        mask=noise(W,H,.16*S,3,aspect=2)
        u=np.broadcast_to((X+PI)*S-.5,(H,W)).copy()
        v=(TOP-Y)/(TOP-BOTTOM)*H-.5+S*(.013*flow+.004*higher+.051*np.cos(5*X+layer*.66))
        v+=S*(Y-.15)*np.cos(4*X+layer*2.3)*.2
        strokes=cv.remap(wind,u,v,cv.INTER_LINEAR,borderMode=cv.BORDER_WRAP)
        amp=smooth(.035,.16,Y)*smooth(1.29,.8,Y)
        weight=amp*(.13*smooth(.1,1.4,strokes+.75*mask)+.33*smooth(.72,2.1,strokes+mask))
        sky=mix(sky,mix('ffcebc','ffeed9',halation*.65),weight*.50)
cirrus()
# Sunbeams widen with altitude; the discontinuity sits under the horizon.
rays=np.arctan2(np.sin(X-SUNX)*np.cos(Y), np.sin(Y)*math.cos(SUNY)-np.cos(Y)*math.sin(SUNY)*np.cos(X-SUNX))
shaft=(.58+.3*np.sin(14*rays+.13)+.24*np.cos(22*rays+.75)+.14*np.sin(53*rays-.41)+.08*np.sin(101*rays)).clip(0,1)
sky=mix(sky,'fff4c4',shaft*.12*smooth(.08,.37,sun_sep)*np.exp(-(sun_sep/.64)**2))
del rays,shaft
# Roughened ellipsoid clusters with grazing light and a terraced lower shelf.
def bank(seed,center,base,span,height,opacity=1):
    global sky
    rg=random.Random(seed)
    rnd=rg.uniform
    sw=max(64,round((span*1.55+height)*S))
    sh=max(55,round(height*2.3*S))
    left=round((center+PI)*S-sw/2)
    top=round((TOP-base)*H/(TOP-BOTTOM)-sh*.72)
    idx=(np.arange(sw)+left)%W
    idy=np.arange(sh)+top
    # Some clouds are clipped near the bottom of the dome.
    if top+sh>H:
        sh=H-top
        idy=idy[:sh]
    x=(np.arange(sw,dtype=F)-sw*.5)[None,:]/S
    y=(TOP-(idy[:,None].astype(F)+.5)/H*(TOP-BOTTOM)-base)
    freq=max(7,.22*height*S)
    offx=noise(sw,sh,freq,6,1,.59)*.041*height
    offy=noise(sw,sh,freq*.85,6,1.4,.58)*.037*height
    tiny=noise(sw,sh,freq*.5,5,1.25,.57)
    xx=x+offx
    yy=y+offy*smooth(-.16,.32,y/height)*.85+height*.012*tiny
    z=np.full((sh,sw),-10,F)
    light=np.zeros((sh,sw),F)
    def puff(px,py,rx,ry,pz,rz):
        i0=max(0,int((px-rx-.18*height)*S+sw/2)); i1=min(sw,int((px+rx+.18*height)*S+sw/2)+2)
        j0=max(0,int(((y[0,0]-py-ry-.18*height)*S))); j1=min(sh,int(((y[0,0]-py+ry+.18*height)*S))+3)
        if i0>=i1 or j0>=j1:return
        r=np.s_[j0:j1,i0:i1]
        nx=(xx[r]-px)/rx; ny=(yy[r]-py)/ry
        d=1-nx*nx-ny*ny
        nz=np.sqrt(d.clip(0,1))
        u=pz+rz*nz
        sel=(d>0)&(u>z[r])
        z[r][sel]=u[sel]
        direct=nx*dx+ny*dy
        light[r][sel]=(.74*direct-.41*nz+.22*ny)[sel]
    delta=(SUNX-center+PI)%(2*PI)-PI
    dx=math.sin(delta)
    dy=max(-.09,SUNY-(base+height*.6)*math.cos(delta))+.085
    norm=math.hypot(dx,dy)
    dx/=norm; dy/=norm
    peaks=[(rnd(-.31,.28),rnd(.11,.19),1)]+[(rnd(-.43,.43),rnd(.045,.11),rnd(.28,.7)) for _ in range(7)]
    def profile(t):
        return (.15+max(amp*math.exp(-((t-pp)/ss)**2) for pp,ss,amp in peaks)*.86)*max(.05,1-(abs(t)*1.86)**2)**.55
    # Large rear caps and their smaller curled lobes.
    num=int(span/height*5.2)+7
    for i in range(num):
        t=(i+rnd(.2,.8))/num-.5
        a=profile(t)*height*rnd(.74,1.19)
        px=t*span
        ry=a*rnd(.49,.70)
        rx=min(span*rnd(.065,.16),a*rnd(.48,.95))
        py=a-ry
        pz=rnd(-.1,.1)*a
        puff(px,py,rx,ry,pz,min(rx,ry))
        for j in range(13):
            ang=rnd(-.24,3.38)
            k=rnd(.58,1.09)
            b0=px+math.cos(ang)*rx*k; b1=py+math.sin(ang)*ry*k
            size=rnd(.07,.37)*min(rx,ry)
            puff(b0,b1,size*rnd(.8,1.45),size,pz+rnd(-.16,.6)*ry,size)
            if j%3==1:
                for m in range(4):
                    ang=rnd(-.15,3.28); b2=size*rnd(.15,.55)
                    puff(b0+math.cos(ang)*size,b1+math.sin(ang)*size,b2,b2*.8,pz+.24*ry,b2)
    # A lower cloud shelf and several small wind-torn wisps.
    for i in range(28):
        t=rnd(-.6,.6)
        k=max(.16,1-(1.72*t)**2)
        a=rnd(.011,.084)*height*k
        px=t*span
        py=rnd(-.044,.135)*height
        puff(px,py,rnd(.04,.16)*span*k,a,rnd(.12,.42)*height,a)
    for i in range(20):
        t=rnd(-.72,.72)
        a=rnd(.002,.021)*height
        py=(rnd(-.135,.035) if abs(t)<.42 else rnd(-.06,.37))*height
        puff(t*span,py,rnd(.012,.072)*span,a,rnd(.13,.23)*height,a)
    # Add shadow from nearby overlapping lobes.
    cast=np.full_like(z,-1)
    for k in [.016,.032,.066,.11,.18,.28,.43,.64,.86]:
        moved=cv.warpAffine(z,np.array([[1,0,-dx*k*height*S],[0,1,dy*k*height*S]],F),(sw,sh),flags=cv.INTER_NEAREST,borderValue=-10)
        cast=np.maximum(cast,(moved-z)/height+.065*k)
    shade=smooth(.003,.17,cast)
    shape=(z>-.99).astype(np.uint8)
    boundary=noise(sw,sh,freq*.68,5,4.2,.51)*.015*height
    shape*=((z>.1*height)&(y+boundary>-.057*height)|(y+boundary>-.019*height)).astype(np.uint8)
    edge=cv.distanceTransform(shape,cv.DIST_L2,5)/max(18,height*S)
    rim=np.exp(-(edge/.033)**1.38)
    broad=np.exp(-(edge/.136)**1.56)
    layers=smooth(-.1,.54,yy/height)
    # Painterly palette with warm overglow and cold lavender shadows away from the light.
    warm=np.exp(-np.square(sun_sep[np.ix_(idy,idx)]/.73))
    f=.425+.31*light+.205*layers+.25*broad-.33*shade+.04*tiny
    f=.77*f+.23*np.round(f*5)/5
    shadow=mix('8366a1','d9678d',warm)
    mid=mix('df8eaa','ffa070',warm)
    topcolor=mix('ffc1b7','ffdf94',warm)
    white=mix('ffdbb8','fff4c3',warm)
    c=mix(shadow,mid,smooth(.03,.56,f))
    c=mix(c,topcolor,smooth(.42,.92,f))
    c=mix(c,white,((.86*rim+.32*broad)*(.69+.32*light+.17*warm)).clip(0,1))
    s=sky[np.ix_(idy,idx)]
    a=cv.GaussianBlur(shape.astype(F),(0,0),max(.5,S*.00068))
    bloom=cv.GaussianBlur(a,(0,0),max(1.8,min(25,height*S*.095)))
    s=mix(s,white,bloom*.29)
    c=mix(c,s,(1-smooth(.025,.21,y+base))*.60)
    s=mix(s,c,a*opacity)
    sky[np.ix_(idy,idx)]=s
# The low horizon warm banks remain visible between taller foreground anvil shapes.
r=random.Random(150)
for i in range(19):
    bank(310+i,-PI+(i+.45)*PI*2/19,r.uniform(.035,.084),r.uniform(.22,.57),r.uniform(.045,.115),.8)
for spec in [
    (852,-.95,.24,.65,.19,.81),(25,-.525,.123,.83,.23,.98),
    (71,-.16,.138,.38,.102,.95),(610,.035,.106,.22,.063,.95),
    (119,.77,.142,.81,.224,.99),(493,.504,.156,.29,.101,.93),
    (298,.25,.342,.36,.075,.65),(46,-.27,.508,.74,.175,.72),
    (486,1.285,.128,.49,.15,.91),(81,1.61,.198,.70,.28,.78),
    (48,2.005,.091,.54,.145,.9),(723,2.66,.164,.95,.32,.94),
    (20,3.045,.195,.65,.135,.82),(873,-2.86,.116,.43,.159,.93),
    (706,-2.27,.142,.84,.285,.89),(124,-1.63,.164,.34,.079,.77),
    (227,-1.375,.116,.71,.177,.97),(545,-1.23,.50,.91,.24,.54),
    (296,-2.87,.607,.84,.228,.56),(17,1.47,.57,.69,.11,.54),
    (32,.97,.371,.45,.134,.8),(932,.638,.078,.43,.058,.85),
    (304,-.277,.079,.7,.078,.9),(487,.19,.13,.145,.025,.82)
]:
    bank(*spec)
sky=mix(sky,'ffe68d',.53*np.exp(-(sun_sep/.18)**2))
sky=mix(sky,'fff3b0',.56*np.exp(-(sun_sep/.090)**2))
sky=mix(sky,'ffe8b9',.32*smooth(.12,-.02,Y))
sky+=gen.normal(0,.58,(H,W,1)).astype(F)
output=Path(__file__).resolve().parents[1]/'site/dist/assets/sky.webp'
im=Image.fromarray(np.uint8(sky.clip(0,255)))
# Downsample after painting for softer brush edges and reduced phone GPU memory.
if W > 4096:
    im=im.resize((4096,round(4096*H/W)),Image.Resampling.LANCZOS)
im.save(output,quality=95,method=5)
if os.environ.get('SKY_PREVIEW'):
    sun=1-smooth(.037,.039,sun_sep)
    shown=mix(sky,'ffffec',sun)
    for idx,center in enumerate((0,-1.35,1.6,math.pi)):
        w,h=1640,660
        yy,xx=np.mgrid[0:h,0:w].astype(F)
        fx=h/2/.31
        u=(np.arctan((xx-w/2)/fx)+PI+center)*S
        v=(TOP-np.arctan2(.29-(yy-h/2)/fx,np.sqrt(1+((xx-w/2)/fx)**2)))*H/(TOP-BOTTOM)
        q=cv.remap(shown,u,v,cv.INTER_LINEAR,borderMode=cv.BORDER_WRAP)
        Image.fromarray(q.clip(0,255).astype(np.uint8)).save('/tmp/cloud%d.png'%idx)
print(output,im.size)
