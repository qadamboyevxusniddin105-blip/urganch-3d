# 1-qadam: MakeHuman (CC0) bazasidan Sardorning tanasi, kiyimi va bo'g'imlari → s1.npz, s1.json
import sys
from baza import *
import json,re
OUT=sys.argv[2].rstrip('/')+'/'
W={'macrodetails/caucasian-male-young':.68,'macrodetails/asian-male-young':.32,'macrodetails/universal-male-young-averagemuscle-averageweight':.5,'macrodetails/universal-male-young-maxmuscle-averageweight':.5,
 # Sardorning o'z yuzi
 'chin/chin-width-incr':.35,'chin/chin-prominent-incr':.3,'chin/chin-bones-incr':.3,'head/head-rectangular':.30,'cheek/#-cheek-bones-incr':.45,'cheek/#-cheek-volume-decr':.25,
 'nose/nose-hump-incr':.22,'nose/nose-scale-vert-incr':.12,'nose/nose-scale-depth-decr':.15,'eyebrows/eyebrows-trans-down':.25,'eyebrows/eyebrows-trans-forward':.3,'mouth/mouth-angles-up':.55,'mouth/mouth-scale-horiz-incr':.35,'mouth/mouth-lowerlip-volume-incr':.2,
 'eyes/#-eye-scale-incr':.15,'head/head-age-incr':.12,'neck/neck-scale-horiz-incr':.25,'forehead/forehead-trans-forward':.15}
v=body(W);b=v[:13380];K=1.775/(b[:,1].max()-b[:,1].min())
_,_,sh,_,_=fit('shoes_shoes05',v);y0=sh[:,1].min();toM=lambda p:(p-[0,y0,0])*K
J={k:toM(p) for k,p in joints(v).items()};H=lambda n:J[n+'____head'];Tl=lambda n:J[n+'____tail'];N=lambda a:a/np.linalg.norm(a)

# ── Bo'g'imlar: kanonik holatda qo'l-oyoq tik pastga, kaft orqaga (−Z) qaragan ──
def frame(o,x,y):
    y=N(y);x=N(x-y*(x@y));F=np.eye(4);F[:3,0]=x;F[:3,1]=y;F[:3,2]=np.cross(x,y);F[:3,3]=o;return F
def ry(a): c,s=np.cos(a),np.sin(a);R=np.eye(4);R[0,0]=R[2,2]=c;R[0,2]=s;R[2,0]=-s;return R
X=np.array([1.,0,0]);Y=np.array([0,1.,0]);names=[];par=[];loc=[];bind=[]
def add(n,p,l,F): names.append(n);par.append(names.index(p) if p else -1);loc.append([float(round(q,5)) for q in l]);bind.append(F)
hipL,kneeL,ankL=H('upperleg01.L'),H('lowerleg01.L'),H('foot.L');l1,l2=np.linalg.norm(kneeL-hipL),np.linalg.norm(ankL-kneeL);hipY=l1+l2+ankL[1];lift=hipY-hipL[1]
waist=H('spine05')*[0,1,1];add('body',None,[0,0,0],frame([0,0,0],X,Y));add('chest','body',[0,waist[1]+lift,waist[2]],frame(waist,X,Y))
hd=H('head')*[0,1,1];add('head','chest',hd-waist,frame(hd,X,Y));info=dict(hip=hipY,ankle=ankL[1],leg=[l1,l2],head=(hd+[0,lift,0]).tolist())
for S,s in(('L',1),('R',-1)):
    hip,knee,ank=H('upperleg01.'+S),H('lowerleg01.'+S),H('foot.'+S);toe=H('toe2-1.'+S)
    add('thigh'+S,'body',[s*.104,hipY,hip[2]],frame(hip,X,hip-knee));add('shin'+S,'thigh'+S,[0,-l1,0],frame(knee,X,knee-ank))
    d=toe-ank;d[1]=0;d=N(d);a=np.arctan2(d[0],d[2])-s*.10;F=ry(a);F[:3,3]=ank;add('foot'+S,'shin'+S,[0,-l2,0],F)
for S,s in(('L',1),('R',-1)):
    sho,elb,wr=H('upperarm01.'+S),H('lowerarm01.'+S),H('wrist.'+S);u,f=N(elb-sho),N(wr-elb);x=-N(np.cross(u,f));a1,a2=np.linalg.norm(elb-sho),np.linalg.norm(wr-elb)
    Fu=frame(sho,x,-u);Ff=frame(elb,x,-f);k2,k3,k5=H('finger2-1.'+S),H('finger3-1.'+S),H('finger5-1.'+S);Fh=frame(wr,(k5-k2)*s,wr-(k2+k3+k5+H('finger4-1.'+S))/4)
    R=np.linalg.inv(Ff)@Fh;tw=np.arctan2(R[0,2]-R[2,0],R[0,0]+R[2,2]);Ft=Ff@ry(tw*.5)
    add('up'+S,'chest',sho-waist,Fu);add('fore'+S,'up'+S,[0,-a1,0],Ff);add('twist'+S,'fore'+S,[0,0,0],Ft);add('hand'+S,'fore'+S,[0,-a2,0],Fh);info['arm']=[a1,a2];info['burilish'+S]=float(tw)
    for j in range(1,6):
        p='hand'+S
        for q in(1,2,3):
            n=f'finger{j}-{q}.{S}';o,t=H(n),Tl(n)
            if j==1: Fq=Fh.copy();Fq[:3,3]=o
            else: Fq=frame(o,Fh[:3,0],o-t)
            pi=names.index(p);l=np.linalg.inv(bind[pi])@np.r_[o,1];l=l[:3]
            if j>1 and q>1: l=np.array([0,-np.linalg.norm(o-bind[pi][:3,3]),0])
            m=f'f{j}{q}{S}';add(m,p,l,Fq);p=m
idx={n:i for i,n in enumerate(names)}
# ── MakeHuman suyaklari → bizning bo'g'imlar ──
def to(n):
    b,_,S=n.partition('.')
    m=re.match(r'finger(\d)-(\d)',b)
    if m: return [('f'+m[1]+m[2]+S,1)]
    if b.startswith('metacarpal'): return [('hand'+S,1)]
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
nb=[x['name'] for x in BM['bones']];MP=np.zeros((len(nb),len(names)))
for i,n in enumerate(nb):
    for m,w in to(n): MP[i,idx[m]]=w
BW=np.zeros((19158,len(names)));o=B['wOff'].astype(int);r=np.repeat(np.arange(19158),np.diff(o));np.add.at(BW,r,MP[B['wBone']]*B['wVal'][:,None]);BW/=np.maximum(BW.sum(1,keepdims=True),1e-9)

parts={}
def normals(P,t):
    n=np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]]);a=np.zeros_like(P)
    for i in range(3): np.add.at(a,t[:,i],n)
    return a/np.maximum(np.linalg.norm(a,axis=1,keepdims=True),1e-12)
def part(n,P,t,uv,tu,wt,keep=None):
    nn=normals(P,t)
    if keep is not None: t,tu=t[keep],tu[keep]
    parts[n]=dict(P=P,t=t,uv=uv,tu=tu,w=wt,n=nn)
hide=set()
for n,k in(('kiyim','outfit_male_casualsuit05'),('oyoq','shoes_shoes05'),('soch','hair_short04'),('koz','eyes_low-poly'),('qosh','eyebrows_eyebrow001')):
    m,a,p,r,w=fit(k,v);hide.update(a['deleteVerts'].tolist() if n in('kiyim','oyoq') else []);tv,tu=tris(a['faceSizes'],a['faceVerts'],a['faceUVs']);wt=(BW[r]*w[...,None]).sum(1);wt=np.maximum(wt,0);wt/=wt.sum(1,keepdims=True)
    if n in('soch','koz','qosh'): wt[:]=0;wt[:,idx['head']]=1
    part(n,toM(p),tv,a['uvs'].reshape(-1,2),tu,wt)
fv=B['faceVerts'];n=len(fv)//4;tv,tu=tris([4]*n,fv,B['faceUVs']);g=(tv<13380).all(1);tv,tu=tv[g],tu[g];uv=B['uvs'].reshape(-1,2);c=uv[tu].mean(1);Pm=toM(v)
hid=np.isin(tv,list(hide)).any(1);mouth=(c[:,0]>.757)&(c[:,0]<.93)&(c[:,1]<.14);sock=(c[:,0]<.155)&(c[:,1]>.54)&(c[:,1]<.64)
hd=Pm[tv].mean(1)[:,1]>1.40;part('teri',Pm,tv,uv,tu,BW,~hid&~(mouth&hd)&~(sock&hd))   # og'iz ichi va ko'z uyasi faqat boshda
json.dump(dict(names=names,par=par,loc=loc,inv=[np.linalg.inv(F).round(6).tolist() for F in bind],info=info),open(OUT+'s1.json','w'))
np.savez(OUT+'s1.npz',**{f'{n}_{k}':q for n,d in parts.items() for k,q in d.items()})
print({n:len(d['t']) for n,d in parts.items()},len(names),{k:np.round(q,3).tolist() for k,q in info.items()});print({n:l for n,l in zip(names,loc) if n[0]!='f' or n in('f11L','f21L','f22L','foreL','footL')})
