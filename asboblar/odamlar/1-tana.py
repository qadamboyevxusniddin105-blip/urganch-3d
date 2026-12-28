# 1-qadam: MakeHuman (CC0) bazasidan shahar odamlari → o1.npz, o1.json. Har odam: tana, kiyim, soch; qo'llar tik pastda.
import sys,json,os
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','sardor'))
from baza import *
OUT=sys.argv[2].rstrip('/')+'/';D='macrodetails/'
def macro(s,age,asia,mus='average',wt='average',**face):
    W={f'{D}caucasian-{s}-{age}':1-asia,f'{D}asian-{s}-{age}':asia,f'{D}universal-{s}-{age}-{mus}muscle-{wt}weight':1};W.update({k.replace('__','/').replace('_','-'):q for k,q in face.items()});return W
def mix(a,b,k): return {n:a.get(n,0)*(1-k)+b.get(n,0)*k for n in {**a,**b}}
m,f='male','female'
# nom, tur (0 erkak, 1 ayol, 2 bobo), shakl, kiyim, oyoq, soch, qosh
ODAM=[
 ('yigit',0,macro(m,'young',.45,nose__nose_hump_incr=.2,chin__chin_width_incr=.2),'male_casualsuit06','shoes05','short04','001'),
 ('usta',0,mix(macro(m,'young',.35),macro(m,'old',.35,wt='max'),.38)|{'nose/nose-scale-horiz-incr':.4,'head/head-square':.3},'male_casualsuit01','shoes05','short04','001'),
 ('talaba',0,macro(m,'young',.65,mus='min',head__head_oval=.4),'male_casualsuit03','shoes05','short01','001'),
 ('kostyum',0,mix(macro(m,'young',.4),macro(m,'old',.4),.3)|{'chin/chin-prominent-incr':.3},'male_elegantsuit01','shoes05','short02','001'),
 ('bobo',2,mix(macro(m,'old',.5),macro(m,'young',.5),.25)|{'nose/nose-scale-vert-incr':.3},'mindfront_kimono','shoes05',None,'001'),
 ('qiz',1,macro(f,'young',.5,head__head_oval=.3),'female_casualsuit01','shoes05','long01','006'),
 ('xodima',1,mix(macro(f,'young',.35),macro(f,'old',.35),.22),'female_elegantsuit01','shoes05','rehmanpolanski_hair_bun_brown','006'),
 ('atlas',1,mix(macro(f,'young',.5),macro(f,'old',.5),.30),'aethelraed_flapper_dress','shoes05',None,'006'),
 ('momo',1,mix(macro(f,'old',.5,wt='max'),macro(f,'young',.5,wt='max'),.35),'aethelraed_flapper_dress','shoes05',None,'006'),
]
N=lambda a:a/np.linalg.norm(a)
def frame(o,x,y):
    y=N(y);x=N(x-y*(x@y));F=np.eye(4);F[:3,0]=x;F[:3,1]=y;F[:3,2]=np.cross(x,y);F[:3,3]=o;return F
def rot(ax,a):
    c,s=np.cos(a),np.sin(a);R=np.eye(4);i,j={'x':(1,2),'y':(2,0),'z':(0,1)}[ax];R[i,i]=R[j,j]=c;R[i,j]=-s;R[j,i]=s;return R
def tr(p): T=np.eye(4);T[:3,3]=p;return T
X=np.array([1.,0,0]);Y=np.array([0,1.,0]);JN=['body','chest','head']+[a+s for s in 'LR' for a in('thigh','shin','foot','up','fore','twist','hand')];JI={n:i for i,n in enumerate(JN)}
def to(n):                                         # MakeHuman suyagi → bizning bo'g'im
    b,_,S=n.partition('.')
    if b.startswith(('finger','metacarpal')): return [('hand'+S,1)]
    if b=='wrist': return [('hand'+S,.8),('twist'+S,.2)]
    if b=='lowerarm02': return [('twist'+S,1)]
    if b=='lowerarm01': return [('fore'+S,1)]
    if b.startswith('upperarm'): return [('up'+S,1)]
    if b.startswith(('toe','foot')): return [('foot'+S,1)]
    if b.startswith('lowerleg'): return [('shin'+S,1)]
    if b.startswith('upperleg'): return [('thigh'+S,1)]
    if b in('root','pelvis','spine05'): return [('body',1)]
    if b=='spine04': return [('body',.45),('chest',.55)]
    if b.startswith(('spine','clavicle','shoulder','breast')): return [('chest',1)]
    if b=='neck01': return [('chest',.75),('head',.25)]
    if b=='neck02': return [('chest',.35),('head',.65)]
    return [('head',1)]
nb=[x['name'] for x in BM['bones']];MP=np.zeros((len(nb),len(JN)))
for i,n in enumerate(nb):
    for q,w in to(n): MP[i,JI[q]]=w
BW=np.zeros((19158,len(JN)));o=B['wOff'].astype(int);np.add.at(BW,np.repeat(np.arange(19158),np.diff(o)),MP[B['wBone']]*B['wVal'][:,None]);BW/=np.maximum(BW.sum(1,keepdims=True),1e-9)
FT,FU=tris([4]*(len(B['faceVerts'])//4),B['faceVerts'],B['faceUVs']);g=(FT<13380).all(1);FT,FU=FT[g],FU[g];BUV=B['uvs'].reshape(-1,2);FC=BUV[FU].mean(1)
def normals(P,t):
    # bir joyda turgan nuqtalar bitta normal oladi: chok ko'rinmaydi
    _,inv=np.unique(np.round(P,5),axis=0,return_inverse=True);inv=inv.reshape(-1);n=np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]]);a=np.zeros((inv.max()+1,3))
    for i in range(3): np.add.at(a,inv[t[:,i]],n)
    return (a/np.maximum(np.linalg.norm(a,axis=1,keepdims=True),1e-12))[inv]
def shell(P,axis,c,deg,az,out,smooth=2):
    # boshni o'rab turgan silliq qobiq: har yo'nalishda boshning eng chiqqan joyi + out
    y=N(axis);x=N(np.cross(y,[0,0,1]));z=np.cross(x,y);d=[y*np.cos(a)+(x*np.sin(b)+z*np.cos(b))*np.sin(a) for a in np.radians(deg) for b in np.linspace(0,2*np.pi,az,endpoint=False)];d=np.array(d);q=P-c;r=[]
    for e in d:
        k=q@e;near=k/np.linalg.norm(q,axis=1)>np.cos(np.radians(13));r.append(k[near].max() if near.any() else .1)
    r=np.array(r).reshape(len(deg),az)
    for _ in range(smooth): r=(r*2+np.roll(r,1,1)+np.roll(r,-1,1)+np.vstack([r[:1],r[:-1]])+np.vstack([r[1:],r[-1:]]))/6
    r[0]=r[0].mean();return c+d.reshape(len(deg),az,3)*(r[...,None]+out),d.reshape(len(deg),az,3)
def loft(rings,uv):                                # halqalar → uchburchaklar, choki alohida nuqtada
    n,az,_=rings.shape;R=np.concatenate([rings,rings[:,:1]],1);P=R.reshape(-1,3);U=np.array([uv(i,j/az) for i in range(n) for j in range(az+1)]);t=[]
    for i in range(n-1):
        for j in range(az): a=i*(az+1)+j;b=a+az+1;t+=[(a,b,a+1),(a+1,b,b+1)]
    return P,np.array(t),U
YUMSHOQ={'mouth/mouth-angles-up':.8,'eyebrows/eyebrows-angle-up':.95,'eyebrows/eyebrows-trans-up':.45}      # xotirjam yuz
store={};meta=[]
for name,kind,W,suit,shoe,hair,brow in ODAM:
    v=body(YUMSHOQ|W);b=v[:13380];_,_,sh,_,_=fit('shoes_'+shoe,v);K=1.75/(b[:,1].max()-min(b[:,1].min(),sh[:,1].min()));y0=sh[:,1].min();M=lambda p:(p-[0,y0,0])*K
    J={k:M(p) for k,p in joints(v).items()};H=lambda n:J[n+'____head'];bind={};can={}
    waist,hd=H('spine05')*[0,1,1],H('head')*[0,1,1];leg={s:(H('upperleg01.'+s),H('lowerleg01.'+s),H('foot.'+s)) for s in 'LR'};h,k,a=leg['L'];l1,l2=np.linalg.norm(k-h),np.linalg.norm(a-k);hipY=l1+l2+a[1];lift=hipY-h[1];up=lambda p:tr(p+[0,lift,0])
    for n,p in(('body',0*X),('chest',waist),('head',hd)): bind[n]=frame(p,X,Y);can[n]=up(p)
    for S,s in(('L',1),('R',-1)):
        h,k,a=leg[S];toe=H('toe2-1.'+S);hx=s*(.092 if kind!=1 else .085);bind['thigh'+S]=frame(h,X,h-k);can['thigh'+S]=tr([hx,hipY,h[2]]);bind['shin'+S]=frame(k,X,k-a);can['shin'+S]=tr([hx,hipY-l1,h[2]])
        d=toe-a;d[1]=0;d=N(d);F=rot('y',np.arctan2(d[0],d[2])-s*.14);F[:3,3]=a;bind['foot'+S]=F;can['foot'+S]=tr([hx,a[1],h[2]])
        so,el,wr=H('upperarm01.'+S),H('lowerarm01.'+S),H('wrist.'+S);u,f_=N(el-so),N(wr-el);x=-N(np.cross(u,f_));a1,a2=np.linalg.norm(el-so),np.linalg.norm(wr-el);k2,k3,k4,k5=[H(f'finger{i}-1.'+S) for i in(2,3,4,5)]
        bind['up'+S]=frame(so,x,-u);bind['fore'+S]=frame(el,x,-f_);bind['hand'+S]=frame(wr,(k5-k2)*s,wr-(k2+k3+k4+k5)/4);bind['twist'+S]=bind['fore'+S].copy();spread=.13 if kind!=1 else .10
        U=tr(so+[s*.0,lift-.004,0])@rot('z',s*spread);E=U@tr([0,-a1,0])@rot('z',-s*spread*.75)@rot('x',-.16);T=s*1.15;R=np.linalg.inv(bind['fore'+S])@bind['hand'+S];tw=np.arctan2(R[0,2]-R[2,0],R[0,0]+R[2,2])
        bind['twist'+S]=bind['fore'+S]@rot('y',tw*.5);can['up'+S]=U;can['fore'+S]=E;can['twist'+S]=E@rot('y',T*.5);can['hand'+S]=E@tr([0,-a2,0])@rot('y',T)
    SK=np.stack([can[n]@np.linalg.inv(bind[n]) for n in JN])
    def pose(P,w): q=np.einsum('nj,jab,nb->na',w,SK,np.c_[P,np.ones(len(P))]);return q[:,:3]
    def weights(P,w):                              # qo'l, bilak, son, boldir ulushi. Son: o'z oyog'i minus narigisi — etak o'rtasi joyida qoladi
        s=P[:,0]>=0;g=lambda n:np.where(s,w[:,JI[n+'L']],w[:,JI[n+'R']]);e=lambda n:np.where(s,w[:,JI[n+'R']],w[:,JI[n+'L']]);low=g('fore')+g('twist')+g('hand');arm=g('up')+low;sh_=g('shin')+g('foot');th=g('thigh')+sh_;ot=e('thigh')+e('shin')+e('foot')
        return np.stack([arm,np.where(arm>1e-4,low/np.maximum(arm,1e-4),0),np.clip(th-ot,0,1),np.where(th>1e-4,sh_/np.maximum(th,1e-4),0)],1)
    def put(part,P,t,uv,tu,w,raw=False):
        w=w/np.maximum(w.sum(1,keepdims=True),1e-9);Q=P if raw else pose(P,w);store[f'{name}|{part}']=dict(p=Q,n=normals(Q,t),t=t,uv=uv,tu=tu,w=weights(Q,w))
    hide=set();HW=np.zeros((1,len(JN)));HW[0,JI['head']]=1
    for part,file in(('kiyim','outfit_'+suit),('oyoq','shoes_'+shoe),('soch',hair and 'hair_'+hair),('koz','eyes_low-poly'),('qosh','eyebrows_eyebrow'+brow)):
        if not file: continue
        q,A,p,r,w=fit(file,v);t,tu=tris(A['faceSizes'],A['faceVerts'],A['faceUVs']);wt=np.maximum((BW[r]*w[...,None]).sum(1),0)
        if part in('kiyim','oyoq'): hide.update(A['deleteVerts'].tolist())
        else: wt=np.repeat(HW,len(p),0)
        if part=='soch' and hair=='long01': wt=np.where((M(p)[:,1]<hd[1])[:,None],np.eye(len(JN))[JI['chest']],wt)
        put(part,M(p),t,A['uvs'].reshape(-1,2),tu,wt)
    hid=np.isin(FT,list(hide)).any(1);P=M(v);yc=P[FT].mean(1)[:,1];mouth=(FC[:,0]>.757)&(FC[:,0]<.93)&(FC[:,1]<.14);sock=(FC[:,0]<.155)&(FC[:,1]>.54)&(FC[:,1]<.64);keep=~hid&~((mouth|sock)&(yc>1.38))
    if suit=='mindfront_kimono': keep&=~((yc<1.0)&(yc>.35)&(abs(P[FT].mean(1)[:,0])<.25))
    head=np.isin(np.arange(len(FT)),np.nonzero((FC[:,0]>.64)&(FC[:,1]>.148)&(FC[:,1]<.82))[0])
    put('bosh',P,FT[keep&head],BUV,FU[keep&head],BW);Tt=FT[keep&~head];u_=np.unique(Tt);KP=store[name+'|kiyim']['p'];S0=pose(P,BW);near=np.zeros(len(P));SP=S0[u_].astype('f4');K4=KP.astype('f4');k2=(K4**2).sum(1)
    for a in range(0,len(u_),500): q4=SP[a:a+500];near[u_[a:a+500]]=((q4**2).sum(1)[:,None]+k2-2*q4@K4.T).min(1)<.022**2
    put('teri',P,Tt,BUV,FU[keep&~head],BW);d=store[name+'|teri'];d['p']=d['p']-d['n']*(near*(.016 if suit=='mindfront_kimono' else .009))[:,None]
    # Bosh kiyimi
    hv=np.unique(FT[head]);HV=S0[hv];HV=HV[HV[:,1]>pose(hd[None],HW)[0,1]-.045];top=HV[:,1].max();c=np.array([0,top-.105,np.median(HV[HV[:,1]>top-.12][:,2])])
    if kind==2:                                    # do'ppi: to'rt qirrali, ustki yuzi do'ng
        az=20;HT=HV[HV[:,1]>top-.10];rg=[];sq=lambda a:1/max(abs(np.cos(a)),abs(np.sin(a)))
        ell=[np.array([HT[abs(HT[:,1]-(top-.062))<.012][:,i].ptp()/2 if hasattr(HT,'ptp') else np.ptp(HT[abs(HT[:,1]-(top-.062))<.012][:,i])/2 for i in(0,2)])][0];mz=HT[abs(HT[:,1]-(top-.062))<.012][:,2];mz=(mz.max()+mz.min())/2
        for dy,kr,q in((-.064,1.035,.0),(-.020,1.02,.06),(.004,.97,.16),(.020,.66,.10),(.027,.0,0)):
            rg.append([[ell[0]*kr*np.sin(a)*(1+q*(sq(a+np.pi/4)-1.2)),top+dy-(.012*np.cos(a) if dy<-.05 else 0)*-1,mz+ell[1]*kr*np.cos(a)*(1+q*(sq(a+np.pi/4)-1.2))] for a in np.linspace(0,2*np.pi,az,endpoint=False)])
        rg=np.array(rg);vv=[0,.42,.60,.86,1];Pq,t,U=loft(rg,lambda i,u:(abs((u*4+.5)%1*2-1)*.98+.01,vv[i]));t=t[:,::1];put('doppi',Pq,t,U,t,np.repeat(HW,len(Pq),0),raw=True)
    if name in('atlas','momo'):                    # ro'mol: peshonadan quloq ustidan ensaga, orqasida tugun
        S,d=shell(HV,[0,.80,-.60],c,[2,24,46,66,84,97],22,.011);S[-1]-=d[-1]*.010;Pq,t,U=loft(S,lambda i,u:(u,i/5));put('romol',Pq,t,U,t,np.repeat(HW,len(Pq),0),raw=True)
        back=S[-1][0 if S[-1][0][2]<S[-1][11][2] else 11];kn=[]
        rs=[];
        for y,rx,rz,z in((.022,.004,.004,0),(.014,.030,.020,-.006),(-.004,.034,.022,-.010),(-.022,.020,.013,-.006),(-.075,.052,.010,-.012),(-.150,.070,.006,-.006),(-.152,.002,.001,-.006)): rs.append([[back[0]+rx*np.sin(q),back[1]+y,back[2]+z+rz*np.cos(q)] for q in np.linspace(0,2*np.pi,8,endpoint=False)])
        Pq,t,U=loft(np.array(rs),lambda i,u:(u,i/6));put('tugun',Pq,t,U,t,np.repeat(HW,len(Pq),0),raw=True)
    so=can['upL'][:3,3];el=can['foreL'][:3,3];meta.append(dict(name=name,kind=kind,suit=suit,shoe=shoe,hair=hair,piv=[round(float(q),4) for q in(hipY,can['shinL'][1,3],so[1],el[1],can['thighL'][2,3],can['shinL'][2,3],so[2],el[2])]))
# Soqol va soch niqobi uchun Sardor yuzining o'lchamlari (nuqta tartibi hamma yuzda bir xil)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','sardor','1-tana.py')).read().split('v=body(W)')[0].split('OUT=')[1].split('\n',1)[1]);v=body(W);b=v[:13380];K=1.775/(b[:,1].max()-b[:,1].min());_,_,sh,_,_=fit('shoes_shoes05',v);P=(v-[0,sh[:,1].min(),0])*K;hm=(FC[:,0]>.64)&(FC[:,1]>.148)&(FC[:,1]<.82)
np.savez(OUT+'o1.npz',yuz_P=P,yuz_t=FT[hm],yuz_tu=FU[hm],yuz_uv=BUV,**{f'{n}|{k}':q for n,d in store.items() for k,q in d.items()});json.dump(meta,open(OUT+'o1.json','w'))
for q in meta: print(q['name'],q['piv'],{n.split('|')[1]:len(d['t']) for n,d in store.items() if n.startswith(q['name']+'|')})
