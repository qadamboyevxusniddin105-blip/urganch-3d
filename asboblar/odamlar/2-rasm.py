# 2-qadam: hamma odam uchun bitta umumiy rasm (atlas) va yangi UV → odamlar.webp, o2.npz. Bo'yaladigan kiyim kulrang saqlanadi, rangini o'yin beradi.
import numpy as np,json,sys
from PIL import Image,ImageDraw,ImageFilter
T=sys.argv[1].rstrip('/')+'/textures/';S=sys.argv[2].rstrip('/')+'/';Z=np.load(S+'o1.npz');META=json.load(open(S+'o1.json'));AW,AH=2048,1280;C=400
atlas=np.zeros((AH,AW,4));PARTS={}
for k in Z.files:
    if '|' in k: n,p,q=k.split('|');PARTS.setdefault((n,p),{})[q]=Z[k]
hexc=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def noise(h,w,n,seed=1):
    r=np.random.default_rng(seed).random((max(2,h//n),max(2,w//n)));return np.asarray(Image.fromarray((r*255).astype('uint8')).resize((w,h),Image.BICUBIC)).astype(float)/255
def load(f,w,h,mode='RGB'): return np.asarray(Image.open(T+f).convert(mode).resize((w,h),Image.LANCZOS)).astype(float)
def blur(a,r): return np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)/255
def grower(out,hit,n):
    out,hit=out.copy(),hit.copy()
    for _ in range(n):
        acc=np.zeros_like(out);cnt=np.zeros(hit.shape)
        for dy,dx in((0,1),(0,-1),(1,0),(-1,0)): sh=np.roll(hit,(dy,dx),(0,1));acc+=np.roll(out,(dy,dx),(0,1))*sh[...,None];cnt+=sh
        new=~hit&(cnt>0);out[new]=acc[new]/cnt[new][:,None];hit|=new
    return out,hit
def raster(px,vals,h,w,grow=5):                    # uchburchak burchaklaridagi qiymatni UV rasmga yoyadi
    out=np.zeros((h,w,vals.shape[2]));hit=np.zeros((h,w),bool)
    for q,v in zip(px,vals):
        x0,y0=np.maximum(np.floor(q.min(0)).astype(int),0);x1,y1=np.minimum(np.ceil(q.max(0)).astype(int),(w-1,h-1))
        if x1<x0 or y1<y0: continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);a,b,c=q;d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9: continue
        l1=((gx-a[0])*(c[1]-a[1])-(c[0]-a[0])*(gy-a[1]))/d;l2=((b[0]-a[0])*(gy-a[1])-(gx-a[0])*(b[1]-a[1]))/d;l0=1-l1-l2;m=(l0>-.05)&(l1>-.05)&(l2>-.05)
        if m.any(): yy,xx=np.nonzero(m);out[yy+y0,xx+x0]=np.stack([l0,l1,l2],-1)[m]@v;hit[yy+y0,xx+x0]=True
    return *grower(out,hit,grow),hit
def put(im,box): x,y,w,h=box;atlas[y:y+h,x:x+w]=im if im.shape[2]==4 else np.dstack([np.clip(im,0,255),np.full(im.shape[:2],255.)])
def uvto(k,box,crop=(0,0,1,1),sel=None):
    d=PARTS[k];x,y,w,h=box;u0,v0,u1,v1=crop;d.setdefault('nuv',np.full((len(d['t']),3,2),np.nan));s=slice(None) if sel is None else sel;q=np.clip(d['uv'][d['tu'][s]],[u0+.002,v0+.002],[u1-.002,v1-.002])
    d['nuv'][s]=np.stack([(x+(q[...,0]-u0)/(u1-u0)*w)/AW,1-(y+(v1-q[...,1])/(v1-v0)*h)/AH],-1)
def islands(t):
    p=np.arange(t.max()+1)
    def f(a):
        while p[a]!=a:p[a]=p[p[a]];a=p[a]
        return a
    for q in t: a,b,c=map(f,q);p[b]=a;p[f(c)]=a
    return np.array([f(a) for a in t[:,0]])
def flat(k,xy,sel=None): d=PARTS[k];d.setdefault('nuv',np.full((len(d['t']),3,2),np.nan));d['nuv'][slice(None) if sel is None else sel]=[(xy[0]+.5)/AW,1-(xy[1]+.5)/AH]

# ══ Kiyimlar: har biri 400×400 ══
KREM=hexc('#efe4cc')
for i,q in enumerate(META):
    C=800;n,suit=q['name'],q['suit'];d=PARTS[n,'kiyim'];box=(i%5*400,i//5*400,400,400);uv=d['uv'][d['tu']];px=np.stack([uv[...,0]*C,(1-uv[...,1])*C],-1);P=d['p'];isl=islands(d['tu']);tint=np.ones(len(d['t']),int)
    for a in set(isl):
        m=isl==a;y=P[d['t'][m]][...,1]
        if y.min()<.62 and suit not in('mindfront_kimono','aethelraed_flapper_dress','male_elegantsuit01'): tint[m]=2
    val,ok,core=raster(px,np.concatenate([P[d['t']],d['n'][d['t']],np.repeat((d['w'][:,0]>.5).astype(float)[d['t']][...,None],1,2)],2),C,C,12);x,y,z=[val[...,j] for j in range(3)];ang=np.arctan2(x,z);arm=val[...,6]>.5
    dye=load(f'outfit_{suit}_dye.jpg',C,C).mean(2);org=load(f'outfit_{suit}.jpg',C,C);nm=1
    try: nm=load(f'outfit_{suit}_normal.jpg',C,C)/127.5-1;nm=np.clip(1+.45*nm[...,1]+.1*nm[...,0],.6,1.4)
    except Exception: pass
    g=dye.copy()
    if n in('yigit','qiz'): t=core&(y>.90);g[t]=np.minimum(g[t],np.median(g[t])*1.0);md=np.median(g[t]);g=np.where(ok&(y>1.02),md+(noise(C,C,3,i)-.5)*10,g)     # futbolkadagi yozuv o'chadi
    g=np.clip(g*nm,0,255);im=np.repeat(g[...,None],3,2);sat=org.max(2)-org.min(2);lum=org.mean(2)
    if n=='yigit': im*=.96;a=ok&(y>1.13)&(y<1.21)&~arm;im=np.where(a[...,None],im*[.42,.45,.50],im)     # ko'krakdagi yo'l
    if n=='kostyum':
        own=np.zeros(len(tint),bool);c=np.clip(px.mean(1).astype(int),0,C-1);own=(lum[c[:,1],c[:,0]]>75)|(blur(np.clip(sat/60,0,1),3)[c[:,1],c[:,0]]*60>9);tint[own]=0;mk=raster(px[own],np.ones((own.sum(),3,1)),C,C,3)[1];im=np.where(mk[...,None],org*1.0,im)
    if n=='usta': own=np.isin(isl,[a for a in set(isl) if np.ptp(P[d['t'][isl==a]][...,1])<.10 and P[d['t'][isl==a]][...,1].mean()<1.1 and d['w'][d['t'][isl==a]][...,0].mean()<.3]);tint[own]=0;mk=raster(px[own],np.ones((own.sum(),3,1)),C,C,3)[1] if own.any() else np.zeros((C,C),bool);im=np.where(mk[...,None],hexc('#3a2c22')*(.8+.4*noise(C,C,3,4)[...,None]),im)
    if suit=='mindfront_kimono':                   # chapan: tik yo'llar, chetida jiyak, belbog'
        st=np.where(arm,np.arctan2(z,abs(x)-.24)/.42,ang/.20);f=st%1;im=im*.88;line=lambda a,b:(blur(((f>a)&(f<b)).astype(float),.6))[...,None];im=im*(1-line(.44,.56))+im*np.array([2.1,1.75,1.1])*.62*line(.44,.56);im=im*(1-.45*line(.02,.12));im=im*(1-.45*line(.88,.98))
        hem=blur(((y<.075)&ok).astype(float),1)[...,None];im=im*(1-hem)+im*.35*hem;belt=np.array([np.ptp(P[d['t'][isl==a]][...,1])<.44 and P[d['t'][isl==a]][...,1].max()<1.16 for a in isl]);trim=(~belt)&np.array([uv[isl==a].reshape(-1,2)[:,1].min()>.95 or np.ptp(uv[isl==a].reshape(-1,2)[:,0])<.05 for a in isl])
        for s,c1,c2 in((belt,'#a8262c','#e6c25a'),(trim,'#20242c','#c9a24a')):
            if s.any(): mk=raster(px[s],np.ones((s.sum(),3,1)),C,C,3)[1];zg=((np.arange(C)[:,None]+np.arange(C)[None])%14<5)[...,None];im=np.where(mk[...,None],np.where(zg,hexc(c2),hexc(c1))*(.85+.2*noise(C,C,4,9)[...,None]),im);tint[s]=0
    if suit=='aethelraed_flapper_dress':
        keep=uv[...,0].min(1)>.25;q['drop']=1;sh=.80+.26*noise(C,C,26,3)-.10*sm(.05,.0,abs(((ang/.42)%1)-.5))*(y<.98)
        if n=='atlas':                             # xonatlas: bo'yi bo'ylab cho'zilgan, cheti sirg'algan gullar
            u=np.where(arm,np.arctan2(z,abs(x)-.2)/.9,ang/.62);v=y/.30;rag=(noise(C,C,2,21)-.5)*.10;fu=(u%1)-.5;fv=((v+.5*(np.floor(u)%2))%1)-.5;r=abs(fu)*2.1+abs(fv+rag)*1.55;col=np.zeros((C,C,3))+hexc('#f0e6cf')
            for lim,cc in((.92,'#1f3f86'),(.74,'#f2d23c'),(.58,'#b81f3a'),(.40,'#f4ead6'),(.27,'#1d7a57'),(.13,'#141414')): col=np.where((r<lim)[...,None],hexc(cc),col)
            sd=abs(abs(fu)-.5)<.05+.03*np.sin(v*20);col=np.where(sd[...,None],hexc('#7a1f6d'),col);im=col*sh[...,None];tint[:]=0
        else: fl=noise(C,C,5,31);im=np.repeat((215*sh)[...,None],3,2);k=((x*22)%1-.5)**2+((y*22+.5*(np.floor(x*22)%2))%1-.5)**2;im=np.where((k<.035)[...,None],im*[.42,.40,.46],im);im=np.where(((k<.07)&(k>=.035))[...,None],im*1.17,im)
        nk=blur(((y>1.455)&ok).astype(float),1)[...,None];im=im*(1-.35*nk)
        for a in('t','tu'): d[a]=d[a][keep]
        tint=tint[keep]
    ao=1-.30*sm(.98,.86,y)*sm(.05,.0,abs(x))*(suit.startswith(('male','female_c')));im=im*ao[...,None];im,_=grower(im,core,14);C=400;put(np.asarray(Image.fromarray(np.clip(im,0,255).astype('uint8')).resize((C,C),Image.LANCZOS)).astype(float),box);d['tint']=tint;uvto((n,'kiyim'),box)

# ══ Yuzlar: 224×400 ══
crop=(.637,.145,.998,.822);w,h=224,400;W2,H2=w*2,h*2;uvp=Z['yuz_uv'][Z['yuz_tu']];px=np.stack([(uvp[...,0]-crop[0])/(crop[2]-crop[0])*W2,(crop[3]-uvp[...,1])/(crop[3]-crop[1])*H2],-1);YP=Z['yuz_P'];YT=Z['yuz_t'];val,_,_=raster(px,YP[YT],H2,W2,8);x,y,z=val[...,0],val[...,1],val[...,2];q_=abs(x);sc=1.775/1.80;Y=lambda a:(a+.017)*sc;yy=lambda a,b:sm(Y(a),Y(b),y)
n1,n2,n3=noise(H2,W2,2,11),noise(H2,W2,5,12),noise(H2,W2,24,13);jaw=yy(1.612,1.597)*sm(.045,.075,z);side=sm(.046,.058,q_)*yy(1.668,1.640)*sm(.030,.050,z)*sm(.105,.085,z);must=sm(.0092,.0050,abs(y-Y(1.6325)+.22*np.maximum(q_-.012,0)))*sm(.036,.028,q_)*(.55+.45*sm(.001,.005,q_))*(z>.13);chin=yy(1.604,1.596)*(z>.12);und=yy(1.545,1.562)
beard=np.clip(np.maximum(np.maximum(jaw*und,side*.92),np.maximum(must*.9,chin*und)),0,1);scalp=np.clip(yy(1.744,1.756)*sm(.128,.116,z)+sm(.052,.040,z)*yy(1.590,1.612)+sm(.070,.055,z)*yy(1.70,1.725)*sm(.05,.062,q_),0,1)*~((q_>.071)&(y<Y(1.705))&(z>.02))
SKIN=dict(yigit='young_caucasian_male',usta='middleage_asian_male',talaba='young_asian_male',kostyum='middleage_caucasian_male',bobo='old_asian_male',qiz='young_asian_female',xodima='middleage_caucasian_female',atlas='middleage_asian_female',momo='old_asian_female')
TONE=dict(yigit='#c4916c',usta='#b27c57',talaba='#cb9b76',kostyum='#c0906d',bobo='#b5805c',qiz='#d6a684',xodima='#cf9f7e',atlas='#c69170',momo='#bb8765')
SOCH=dict(yigit='#17120f',usta='#1c1613',talaba='#14100e',kostyum='#1d1714',bobo='#c9c5bd',qiz='#1a1210',xodima='#22150f',atlas='#1a1411',momo='#8d8781')
BEARD=dict(yigit=(.30,.45),usta=(.32,1),talaba=(0,.22),kostyum=(.42,.62),bobo=(1,1))
soch=beard
for i,q in enumerate(META):
    n=q['name'];sk=Image.open(T+f'skin_{SKIN[n]}.jpg').convert('RGB');W,H=sk.size;im=np.asarray(sk.crop((int(crop[0]*W),int((1-crop[3])*H),int(crop[2]*W),int((1-crop[1])*H))).resize((W2,H2),Image.LANCZOS)).astype(float);face=(z>.10)&(y>Y(1.61))&(y<Y(1.72))&(q_<.05);ref=np.median(im[face],0);tone=hexc(TONE[n]);im=im*(tone/ref*(1 if n in('qiz','xodima','atlas') else .98));hair=hexc(SOCH[n])
    if n in BEARD:
        b,mu=BEARD[n];bw=np.maximum(beard*b*(1-must*(must>0)),must*mu)*np.clip(.78+.34*n1*(.5+.5*n2),.45,1.15);bw=blur(bw,2.0)[...,None]*(.92 if n=='bobo' else .80);im=im*(1-bw)+hair*bw*(1+(n1[...,None]-.5)*.35)
        fade=np.clip(scalp*.90*(.75+.35*n1),0,.96)[...,None];im=im*(1-fade)+hair*fade
    else:
        fade=np.clip(scalp*.95*(.80+.30*n1),0,.97)[...,None];im=im*(1-fade)+hair*fade;lip=sm(.0105,.004,abs(y-Y(1.6145)))*sm(.026,.018,q_)*(z>.13);lip=blur(lip,1.6)[...,None]*(.55 if n!='momo' else .2);im=im*(1-lip)+hexc('#a8443f')*lip;ck=sm(.022,.0,((q_-.042)**2+(y-Y(1.640))**2)**.5)*(z>.09);im*=1+np.dstack([.07*ck,-.03*ck,-.03*ck])
    lid=sm(.0105,.004,((q_-.0315)**2*.35+(y-Y(1.6835))**2)**.5)*(z>.12);im*=(1-(.24 if n in BEARD else .34)*lid)[...,None]*(.965+.07*n3)[...,None]
    im=np.asarray(Image.fromarray(np.clip(im,0,255).astype('uint8')).resize((w,h),Image.LANCZOS)).astype(float);box=(i*w,2*C,w,h);put(im,box);uvto((n,'bosh'),box,crop)
    sx=(i*16,AH-16,16,16);put(np.zeros((16,16,3))+tone*.99,sx);flat((n,'teri'),(i*16+8,AH-8))

# ══ Soch, poyabzal, ko'z, qosh, do'ppi, ro'mol ══
at={}
for j,(hn,col) in enumerate((('short04','#1b1512'),('short01','#17120f'),('short02','#1d1714'),('long01','#1c1411'),('rehmanpolanski_hair_bun_brown','#24170f'))):
    b=(4*C+j%3*133,C+j//3*200,133,200);im=load(f'hair_{hn}.png',133,200,'RGBA');lu=im[...,:3].mean(2,keepdims=True);md=np.median(lu[im[...,3]>200]);im[...,:3]=np.clip(hexc(col)*(.35+1.0*(lu/md)),0,255);im[...,3]=np.clip(im[...,3]*1.35,0,255);A=im[...,3]>60;im[...,:3],_=grower(im[...,:3],A,8);im[[0,-1]]*=[1,1,1,0];im[:,[0,-1]]*=[1,1,1,0];put(im,b);at[hn]=b
b=(4*C+266,C+200,133,200);xx,yy2=np.meshgrid(np.arange(133)/133,np.arange(200)/200);fl=((xx*14)%1-.5)**2+((yy2*3+.5*(np.floor(xx*14)%2))%1-.5)**2;im=np.repeat((205+30*noise(200,133,18,5))[...,None],3,2);im=np.where((fl<.045)[...,None],im*.62,im);im=np.where((yy2>.90)[...,None],im*[.7,.7,.75],im);put(im,b);at['romol']=b      # ro'mol matosi, rangini o'yin beradi
X0=0;Y0=3*C
for nme,f in(('shoes05','outfit_shoes05.jpg'),('ayol05','outfit_shoes05.jpg')):
    im=load(f,64,64);lu=im.mean(2,keepdims=True);im=hexc('#2a211c' if nme=='shoes05' else '#3a1f24')*(.45+lu/95);put(im,(X0,Y0,64,64));at[nme]=(X0,Y0,64,64);X0+=64
im=load('eyes_brown.png',64,64,'RGBA');im[...,3]=255;im[...,:3]=np.clip(im[...,:3]*[.95,1.0,1.02],0,255);put(im,(X0,Y0,64,64));at['koz']=(X0,Y0,64,64);X0+=64
for nme,f,c in(('qoshE','001','#1a1310'),('qoshO','001','#bdb8b0'),('qoshA','006','#1c1411')):
    im=load(f'eyebrows_eyebrow{f}.png',128,56,'RGBA');im[...,:3]=hexc(c);im[...,3]=np.clip(im[...,3]*2.1,0,255);put(im,(X0,Y0,128,56));at[nme]=(X0,Y0,128,56);X0+=128
im=Image.new('RGB',(256*2,64*2),'#15161a');g=ImageDraw.Draw(im)
for k in range(2):                                 # do'ppi: qora baxmal, oq «qalampir» va gulli jiyak
    o=k*256
    for a in range(9): g.arc((o+a*32-16,100,o+a*32+16,140),180,360,fill='#eceae2',width=4)
    g.line((o,92,o+256,92),fill='#eceae2',width=3);g.line((o,122,o+256,122),fill='#eceae2',width=3)
    for cx,fl_ in((o+76,1),(o+180,-1)): g.ellipse((cx-22,34,cx+22,80),outline='#f0eee6',width=6);g.arc((cx-6*fl_-24,4,cx-6*fl_+24,58),200 if fl_>0 else 270,300 if fl_>0 else 20,fill='#f0eee6',width=6);g.ellipse((cx-7,50,cx+7,66),fill='#f0eee6')
im=im.resize((256,64),Image.LANCZOS);put(np.asarray(im).astype(float),(X0,Y0,256,64));at['doppi']=(X0,Y0,256,64)
for q in META:
    n=q['name']
    for p,key in(('soch',q['hair']),('oyoq','ayol05' if q['kind']==1 else q['shoe']),('koz','koz'),('qosh','qoshA' if q['kind']==1 else 'qoshO' if n=='bobo' else 'qoshE'),('doppi','doppi'),('romol','romol'),('tugun','romol')):
        if (n,p) in PARTS and key:
            d=PARTS[n,p]
            uvto((n,p),at[key]);d['tint']=np.full(len(d['t']),2 if p in('romol','tugun') else 0)
    PARTS[n,'bosh']['tint']=np.zeros(len(PARTS[n,'bosh']['t']),int);PARTS[n,'teri']['tint']=np.zeros(len(PARTS[n,'teri']['t']),int)
    if n in('xodima','atlas','momo'): d=PARTS[n,'oyoq'];flat((n,'oyoq'),([m_['name'] for m_ in META].index(n)*16+8,AH-8),d['p'][d['t']][...,1].mean(1)>.088)      # paypoqsiz, oyog'i ochiq
    if n=='bobo': d=PARTS[n,'teri'];put(np.zeros((16,16,3))+hexc('#e9e6dd'),(9*16,AH-16,16,16));c=d['p'][d['t']].mean(1);flat((n,'teri'),(9*16+8,AH-8),(c[:,1]<1.455)&(c[:,1]>.3)&(d['w'][d['t']][...,1].mean(1)*d['w'][d['t']][...,0].mean(1)<.5))
    if n=='xodima': d=PARTS[n,'kiyim'];top=np.unique(d['t'][d['tint']==1]);b_=np.setdiff1d(top,np.unique(d['t'][d['tint']==2]));k=(d['p'][b_][:,1]<1.02)&(d['w'][b_][:,0]<.3);d['p'][b_[k]]-=d['n'][b_[k]]*.012
    if n=='bobo':                                  # soqol hajmi: niqob bo'yicha tashqariga va pastga
        d=PARTS[n,'bosh'];mk=np.zeros(len(YP));wp=((YP[:,2]>.045)*1.);yv=YP[:,1];k=sm(Y(1.615),Y(1.588),yv)*sm(.040,.085,YP[:,2])*sm(Y(1.535),Y(1.56),yv);d['p']=d['p']+d['n']*(k*.012)[:,None]+np.array([0,-.030,.010])*(k*sm(.055,.0,abs(YP[:,0]))*sm(.09,.12,YP[:,2]))[:,None]
# bo'sh joylar qo'shnisidan to'ladi: mip-darajada chok oqarmaydi
A=atlas[...,3]>8;A2,_=grower(atlas[...,:3],A,8);atlas[...,:3]=np.where(A[...,None],atlas[...,:3],A2)
im=Image.fromarray(np.clip(atlas,0,255).astype('uint8'),'RGBA');im.save(S+'odamlar.png');im.save(S+'odamlar.webp',quality=78,method=6,alpha_quality=60);bg=Image.new('RGB',im.size,'#3a7');bg.paste(im,(0,0),im);bg.save(S+'atlas.jpg',quality=85)
out={}
for (n,p),d in PARTS.items():
    assert not np.isnan(d['nuv']).any(),(n,p)
    for k in('p','n','t','w','nuv','tint'): out[f'{n}|{p}|{k}']=d[k]
np.savez(S+'o2.npz',**out);json.dump(META,open(S+'o1.json','w'));import os;print('rasm',os.path.getsize(S+'odamlar.webp')//1024,'KB')
