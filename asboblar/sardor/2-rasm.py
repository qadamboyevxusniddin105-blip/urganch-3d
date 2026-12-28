# 2-qadam: bitta umumiy rasm (atlas) va yangi UV → sardor.png, sardor.webp, s2.npz
import numpy as np,json,sys
from PIL import Image,ImageFont,ImageDraw,ImageFilter
T=sys.argv[1].rstrip('/')+'/textures/';S=sys.argv[2].rstrip('/')+'/';Z=np.load(S+'s1.npz');J=json.load(open(S+'s1.json'))
AW,AH=2048,1024;atlas=np.zeros((AH,AW,4));names=J['names'];rng=np.random.default_rng(7)
hexc=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
load=lambda f:Image.open(T+f)
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def noise(h,w,n,seed=1):
    r=np.random.default_rng(seed).random((max(2,h//n),max(2,w//n)));return np.asarray(Image.fromarray((r*255).astype('uint8')).resize((w,h),Image.BICUBIC)).astype(float)/255
P={}
for k in('kiyim','oyoq','soch','koz','qosh','teri'): P[k]={q:Z[f'{k}_{q}'] for q in('P','t','uv','tu','w','n')}
def raster(uvpx,vals,h,w,grow=6):
    # uvpx: (T,3,2) piksel; vals: (T,3,C) → har pikselning qiymati va bor-yo'qligi
    C=vals.shape[2];out=np.zeros((h,w,C));hit=np.zeros((h,w),bool)
    for q,v in zip(uvpx,vals):
        x0,y0=np.floor(q.min(0)).astype(int);x1,y1=np.ceil(q.max(0)).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,w-1),min(y1,h-1)
        if x1<x0 or y1<y0: continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);a,b,c=q;d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9: continue
        l1=((gx-a[0])*(c[1]-a[1])-(c[0]-a[0])*(gy-a[1]))/d;l2=((b[0]-a[0])*(gy-a[1])-(gx-a[0])*(b[1]-a[1]))/d;l0=1-l1-l2;m=(l0>-.02)&(l1>-.02)&(l2>-.02)
        if not m.any(): continue
        L=np.stack([l0,l1,l2],-1)[m];yy,xx=np.nonzero(m);out[yy+y0,xx+x0]=L@v;hit[yy+y0,xx+x0]=True
    return grower(out,hit,grow)
def grower(out,hit,n):
    # bo'lak chetini tashqariga cho'zadi: mip-darajalarda choklar oqarmaydi
    out,hit=out.copy(),hit.copy();core=hit.copy()
    for _ in range(n):
        acc=np.zeros_like(out);cnt=np.zeros(hit.shape)
        for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
            sh=np.roll(hit,(dy,dx),(0,1));acc+=np.roll(out,(dy,dx),(0,1))*sh[...,None];cnt+=sh
        new=~hit&(cnt>0);out[new]=acc[new]/cnt[new][:,None];hit|=new
    return out,hit,core
def put(k,im,box,crop,sel=None):
    # crop: manba UV to'rtburchagi [u0,v0,u1,v1], box: atlasdagi joy [x,y,w,h]
    x,y,w,h=box;u0,v0,u1,v1=crop;atlas[y:y+h,x:x+w]=im;d=P[k];uv=d.setdefault('nuv',np.full((len(d['t']),3,2),np.nan));q=d['uv'][d['tu']];s=np.ones(len(q),bool) if sel is None else sel
    a=np.empty_like(q[s]);a[...,0]=(x+(q[s][...,0]-u0)/(u1-u0)*w)/AW;a[...,1]=1-(y+(v1-q[s][...,1])/(v1-v0)*h)/AH;uv[s]=a
def px(k,sel,crop,w,h): q=P[k]['uv'][P[k]['tu'][sel]];u0,v0,u1,v1=crop;return np.stack([(q[...,0]-u0)/(u1-u0)*w,(v1-q[...,1])/(v1-v0)*h],-1)
def cropimg(im,crop,w,h):
    W,H=im.size;u0,v0,u1,v1=crop;return im.crop((int(u0*W),int((1-v1)*H),int(u1*W),int((1-v0)*H))).resize((w,h),Image.LANCZOS)

# ══ Kiyim 1024×1024 ══
d=P['kiyim'];w=h=1024;full=(0,0,1,1);src=np.asarray(load('outfit_male_casualsuit05.jpg').convert('RGB').resize((w,h),Image.LANCZOS)).astype(float);nm=np.asarray(load('outfit_male_casualsuit05_normal.jpg').convert('RGB').resize((w,h),Image.LANCZOS)).astype(float)/127.5-1
p=np.arange(len(d['P']))
def f(a):
    while p[a]!=a:p[a]=p[p[a]];a=p[a]
    return a
for t in d['t']: a,b,c=f(t[0]),f(t[1]),f(t[2]);p[b]=a;p[f(c)]=a
comp=np.array([f(i) for i in range(len(p))]);kind=np.zeros(len(p))
for c in set(comp):
    q=d['P'][comp==c];kind[comp==c]=2 if q[:,1].min()<.2 else (1 if abs(q[:,0]).max()<.2 and q[:,1].min()<1.2 else 0)      # 0 kurtka, 1 ko'ylak, 2 shim
ix={n:i for i,n in enumerate(names)};arm=d['w'][:,[ix['upL'],ix['upR'],ix['foreL'],ix['foreR'],ix['twistL'],ix['twistR'],ix['handL'],ix['handR']]].sum(1);low=d['w'][:,[ix['twistL'],ix['twistR'],ix['handL'],ix['handR']]].sum(1)
# yeng bo'ylab: tirsakdan bilakkacha ulush
el={s:np.linalg.inv(np.array(J['inv'][ix['fore'+s]])) for s in 'LR'};al=np.zeros(len(p))
for s in 'LR':
    q=(np.array(J['inv'][ix['fore'+s]])@np.c_[d['P'],np.ones(len(p))].T)[1];m=(d['P'][:,0]>0)==(s=='L');al[m]=-q[m]/J['info']['arm'][1]
al[arm<.5]=0
at=np.c_[d['P'],kind,arm,al,d['n']];val,hit,core=raster(px('kiyim',slice(None),full,w,h),at[d['t']],w,h,8)
x,y,z,kd,ar,sl=[val[...,i] for i in range(6)];kd=np.round(kd);lum=src@[.3,.59,.11];shade=np.clip(1+.55*nm[...,1]+.10*nm[...,0],.55,1.5)
TEAL,DEEP,CREAM,OCHRE,TEE,CARGO=map(hexc,('#14828c','#0d5a66','#efe2c4','#e0a03a','#b4502f','#44474b'));out=np.zeros((h,w,3))
def tone(c,l,a): return c*(np.clip(l,.35,1.9)[...,None]**a)
mean=lambda m:np.median(lum[m&core]) if (m&core).any() else 1
grain=noise(h,w,3,3)*.10+noise(h,w,40,4)*.14+.88
m=kd==0;jk=tone(TEAL*.90,lum/mean(m),.75);torso=(ar<.45)
# kurtka naqshi: ko'krak va kurak atrofidagi koshin belbog'
Y0,Y1=1.150,1.262;ang=np.arctan2(x,z-.02);per=.60;u=np.where(abs(x)<.02,0,0)+np.sign(x)*0
run=ang/np.pi*.56;n=.0560;                                           # gavda atrofi bo'ylab metr, bitta yulduz eni
fx=(run/n)%1-.5;fy=(y-(Y0+Y1)/2)/n;hb=(Y1-Y0)/2/n
star=np.minimum(np.maximum(abs(fx),abs(fy)),(abs(fx)+abs(fy))/1.4142)<.33;inner=(abs(fx)+abs(fy))<.24;fx2=((run/n+.5)%1)-.5;dot=(fx2**2+(abs(fy)-.60)**2)**.5<.11;core2=(fx**2+fy**2)**.5<.07
def over(img,c,a): return img*(1-a[...,None])+c*a[...,None]
AA=lambda c:np.asarray(Image.fromarray((c*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7))).astype(float)/255
band=m&torso&(y>Y0)&(y<Y1);edge=band&((abs(y-Y0-.008)<.0032)|(abs(y-Y1+.008)<.0032));bl=tone(CREAM,lum/mean(m),.55)
for c,a in((bl,band),(tone(DEEP,lum/mean(m),.5),edge),(DEEP,band&star),(OCHRE,band&inner),(CREAM,band&core2),(TEE,band&dot)): jk=over(jk,c,AA(a.astype(float)))
# yeng uchi va etak — to'q
cuff=m&(sl>.80);jk=over(jk,tone(DEEP,lum/mean(m),.6),AA(cuff.astype(float)));ln=m&(abs(sl-.79)<.012);jk=over(jk,CREAM,np.clip(np.asarray(Image.fromarray((ln*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6))).astype(float)/255*1.25,0,1));hem=m&torso&(y<.955);jk=over(jk,tone(DEEP,lum/mean(m),.6),AA(hem.astype(float)))
# orqadagi yozuv
F=ImageFont.truetype(sys.argv[3],200)
bb=F.getbbox('URGANCH');ti=Image.new('L',(bb[2]-bb[0]+40,bb[3]-bb[1]+40),0);ImageDraw.Draw(ti).text((20-bb[0],20-bb[1]),'URGANCH',font=F,fill=255);ti=np.asarray(ti).astype(float)/255;tw=.270;th=tw*ti.shape[0]/ti.shape[1];tu_=(-x/tw+.5)*ti.shape[1];tv_=(1-(y-1.290)/th)*ti.shape[0]
inb=m&torso&(z<0)&(tu_>=0)&(tu_<ti.shape[1]-1)&(tv_>=0)&(tv_<ti.shape[0]-1);txt=np.zeros((h,w));tb=np.asarray(Image.fromarray((ti*255).astype('uint8')).filter(ImageFilter.GaussianBlur(3))).astype(float)/255;txt[inb]=tb[tv_[inb].astype(int),tu_[inb].astype(int)];jk=over(jk,CREAM,sm(.3,.7,txt))
out=np.where(m[...,None],jk*shade[...,None]*grain[...,None],out)
s=kd==1;out=np.where(s[...,None],TEE*(shade**1.3)[...,None]*grain[...,None],out)
s=kd==2;l=lum/mean(s);out=np.where(s[...,None],tone(CARGO*1.12,l,.55)*(shade**.6)[...,None],out)
# tabiiy to'qlik: qo'ltiq, yoqa osti, chot
ao=1-.35*sm(.03,.0,abs(x))*sm(.98,.86,y)*(kd==2)-.10*(kd==1);out*=ao[...,None]
put('kiyim',np.dstack([np.clip(out,0,255),np.full((h,w),255.)]),(0,0,w,h),full)
P['kiyim']['kind']=kind

# ══ Teri: bosh, qo'llar, bo'yin ══
sk=load('skin_young_caucasian_male2.jpg').convert('RGB');sk2=load('skin_middleage_caucasian_male.jpg').convert('RGB');sk=Image.blend(sk,sk2,.35);d=P['teri'];c=d['uv'][d['tu']].mean(1)
SKIN=hexc('#c08a63');ref=np.array([211,170,139.])
def skin(crop,w,h): return np.asarray(cropimg(sk,crop,w,h)).astype(float)*(SKIN/ref*1.03)
head=(c[:,0]>.64)&(c[:,1]>.148)&(c[:,1]<.82);crop=(.637,.145,.998,.822);w,h=512,960;im=skin(crop,w,h)
val,hit,core=raster(px('teri',head,crop,w,h),np.c_[d['P'],d['n']][d['t'][head]],h,w,8);x,y,z=val[...,0],val[...,1],val[...,2];q=abs(x);sc=1.775/1.80;Y=lambda a:(a+.017)*sc;yy=lambda a,b:sm(Y(a),Y(b),y)
n1,n2,n3=noise(h,w,2,11),noise(h,w,5,12),noise(h,w,24,13);hair=.80+.34*n1*(.5+.5*n2)
lipm=np.asarray(cropimg(sk,crop,w,h)).astype(float);red=sm(1.36,1.62,lipm[...,0]/np.maximum(lipm[...,1],1))*sm(.040,.030,q)*(abs(y-Y(1.617))<.022)*(z>.13)            # lab (qizg'ish joy)
jaw=yy(1.612,1.597)*sm(.045,.075,z);side=sm(.046,.058,q)*yy(1.668,1.640)*sm(.030,.050,z)*sm(.105,.085,z);burn=sm(.054,.062,q)*yy(1.722,1.702)*yy(1.636,1.656)*sm(.044,.056,z)*sm(.098,.082,z);must=sm(.0082,.0045,abs(y-Y(1.6325)+.22*np.maximum(q-.012,0)))*sm(.036,.028,q)*(.55+.45*sm(.001,.005,q))*(z>.13);chin=yy(1.604,1.596)*(z>.12);und=yy(1.545,1.562)
beard=np.clip(np.maximum(np.maximum(jaw*und,np.maximum(side*.92,burn*.9)),np.maximum(must*.9,chin*und)),0,1)*(1-np.clip(red*1.6,0,1))*(1-.55*sm(.030,.0,abs(y-Y(1.600)))*sm(.014,.008,q)*sm(.0085,.004,abs(y-Y(1.6015))))
BE=hexc('#241812');bw=(np.asarray(Image.fromarray((np.clip(beard,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(3.2))).astype(float)/255*.80*np.clip(hair,.45,1.15))[...,None];im=im*(1-bw)+BE*bw
SC=hexc('#1b1512');scalp=np.clip(yy(1.744,1.756)*sm(.128,.116,z)+sm(.052,.040,z)*yy(1.590,1.612)+sm(.070,.055,z)*yy(1.70,1.725)*sm(.05,.062,q),0,1);ear=(q>.071)&(y<Y(1.705))&(z>.02);scalp*=~ear;fade=np.clip(scalp*.88*(.75+.35*n1),0,.96);im=im*(1-fade[...,None])+SC*fade[...,None]
lid=sm(.0105,.004,((q-.0315)**2*.35+(y-Y(1.6835))**2)**.5)*(z>.12);im*=(1-.22*lid)[...,None]                                             # ko'z atrofi biroz to'q
warm=sm(.026,.0,((q-.042)**2+(y-Y(1.645))**2)**.5)*(z>.09);im*=1+np.dstack([.05*warm,-.03*warm,-.04*warm]);im*=(.965+.07*n3)[...,None]
put('teri',np.dstack([np.clip(im,0,255),np.full((h,w),255.)]),(1024,0,w,h),crop,head)
for sel,crop,box in(((c[:,0]>.36)&(c[:,0]<.556)&(c[:,1]<.2),(.357,.008,.558,.201),(1536,0,224,216)),((c[:,0]>.569)&(c[:,0]<.765)&(c[:,1]<.2),(.567,.007,.767,.200),(1760,0,224,216)),((c[:,0]>.24)&(c[:,0]<.52)&(c[:,1]>.82),(.244,.818,.517,.978),(1536,216,224,128))):
    put('teri',np.dstack([np.clip(skin(crop,*box[2:]),0,255),np.full((box[3],box[2]),255.)]),box,crop,sel)
rest=np.isnan(d['nuv']).any((1,2));hp=atlas[20:200,1540:1980,:3].reshape(-1,3);gy,gx=np.unravel_index(np.argmin(abs(atlas[20:200,1540:1980,:3]-np.median(hp,0)*1.04).sum(2)),(180,440));d['nuv'][rest]=[(1540+gx+.5)/AW,1-(20+gy+.5)/AH];print('tirnoq va boshqa',rest.sum())
# ══ Poyabzal ══
w=h=448;im=np.asarray(load('outfit_shoes05.jpg').convert('RGB').resize((w,h),Image.LANCZOS)).astype(float);g=np.clip((im[...,1]-np.maximum(im[...,0],im[...,2]))/40,0,1);lu=im.mean(2);im=im*(1-g[...,None])+TEAL*(lu/70)[...,None]*g[...,None];dark=sm(95,55,lu)*(1-g);im=im*(1-.55*dark[...,None])+(DEEP*(.55+lu/110)[...,None])*(.55*dark)[...,None];im=np.where((lu>95)[...,None],im*1.10+[6,5,2],im)
put('oyoq',np.dstack([np.clip(im,0,255),np.full((h,w),255.)]),(1536,344,w,h),(0,0,1,1))
# ══ Soch ══
im=np.asarray(load('hair_short04.png').convert('RGBA').resize((448,232),Image.LANCZOS)).astype(float);im[...,:3]=im[...,:3]*.9+hexc('#1b1512')*.55;im[...,3]=np.clip(im[...,3]*1.25,0,255);im[:4,:,3]=0;im[-3:,:,3]=0;P['soch']['uv']=np.clip(P['soch']['uv'],.012,.992);put('soch',im,(1536,792,448,232),(0,0,1,1))
# ══ Ko'z va qosh ══
im=np.asarray(load('eyes_brown.png').convert('RGBA').resize((192,192),Image.LANCZOS)).astype(float);im[...,3]=255;im[...,:3]=np.clip(im[...,:3]*[1.06,1.08,1.10],0,255);ye=im[...,:3];r_=(ye[...,0]>ye[...,2]*1.5)[...,None];im[...,:3]=np.where(r_,ye*[.75,1.15,1.1],ye*.93)
im=im[:,:192];put('koz',np.asarray(Image.fromarray(im.astype('uint8')).resize((60,64),Image.LANCZOS)).astype(float),(1984,0,60,64),(0,0,1,1))
im=np.asarray(load('eyebrows_eyebrow001.png').convert('RGBA').resize((160,64),Image.LANCZOS)).astype(float);im[...,:3]=hexc('#1d1511');im[...,3]=np.clip(im[...,3]*1.9,0,255);put('qosh',im,(1024,960,160,64),(0,0,1,1))
use=np.zeros((AH,AW),bool)
for k in P:
    im_=Image.new('L',(AW,AH));dr=ImageDraw.Draw(im_)
    for q in P[k]['nuv']: dr.polygon([(a*AW,(1-b)*AH) for a,b in q],fill=1)
    use|=np.asarray(im_)>0
use=np.asarray(Image.fromarray((use*255).astype('uint8')).filter(ImageFilter.MaxFilter(13)))>0;solid=atlas[...,3]>250;base_=np.zeros_like(atlas[...,:3]);base_[:,:1024]=DEEP;base_[:,1024:]=SKIN;base_[344:792,1536:]=DEEP;atlas[...,:3]=np.where((solid&~use)[...,None],base_,atlas[...,:3])
# shaffof joylarning rangi qo'shnisidan olinadi
A=atlas[...,3]>8;A2,_,_=grower(atlas[...,:3],A,10);atlas[...,:3]=np.where(A[...,None],atlas[...,:3],A2)
Image.fromarray(np.clip(atlas,0,255).astype('uint8'),'RGBA').save(S+'sardor.png')
np.savez(S+'s2.npz',**{f'{k}_{q}':P[k][q] for k in P for q in('P','t','w','n','nuv')},kiyim_kind=P['kiyim']['kind']);bgd=Image.new('RGB',(AW,AH),'#c3c');im=Image.open(S+'sardor.png');bgd.paste(im,(0,0),im);bgd.save(S+'atlas.jpg',quality=88)
im.save(S+'sardor.webp',quality=82,method=6,alpha_quality=70)
