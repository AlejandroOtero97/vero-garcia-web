"""Etapas de cada mini taller: parte de la foto de la obra terminada y va sacando pasos (con LaMa)."""
import cv2,numpy as np,os,sys
D='/root/work/site/src/img/';O='/root/work/taller/';os.makedirs(O,exist_ok=True)
_m=None
def lama(img,mask,ctx=90,esc=1.0):
    if esc<1: # huecos grandes: LaMa los resuelve mejor en chico
        p=cv2.resize(img,None,fx=esc,fy=esc,interpolation=cv2.INTER_AREA);q=(cv2.resize(mask,(p.shape[1],p.shape[0]),interpolation=cv2.INTER_AREA)>5).astype(np.uint8)*255
        r=cv2.resize(lama(p,q,int(ctx*1.2)),(800,1000),interpolation=cv2.INTER_CUBIC).astype(np.float32)+ruido(.8,.8,2.2)
        return mezcla(img,r.clip(0,255),np.maximum(blur(mask,3),mask))
    global _m
    import torch
    if _m is None:_m=torch.jit.load('/root/work/lama/big-lama.pt',map_location='cpu').eval()
    H,W=mask.shape;ys,xs=np.where(mask>10)
    x0,x1,y0,y1=max(0,xs.min()-ctx),min(W,xs.max()+ctx),max(0,ys.min()-ctx),min(H,ys.max()+ctx)
    a=img[y0:y1,x0:x1];m=(mask[y0:y1,x0:x1]>10).astype(np.uint8)
    h,w=m.shape;ph,pw=-h%8,-w%8
    A=cv2.copyMakeBorder(a,0,ph,0,pw,cv2.BORDER_REFLECT);M=cv2.copyMakeBorder(m,0,ph,0,pw,cv2.BORDER_REFLECT)
    with torch.inference_mode():
        r=_m(torch.from_numpy(A[:,:,::-1].copy()).permute(2,0,1)[None].float()/255,torch.from_numpy(M)[None,None].float())
    r=(r[0].permute(1,2,0).numpy()[:h,:w,::-1]*255).clip(0,255)
    k=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.5)[...,None];k=np.maximum(k,m[...,None])
    o=img.copy();o[y0:y1,x0:x1]=(r*k+a*(1-k)).astype(np.uint8);return o
def poli(*ps,crece=0,suave=0):
    m=np.zeros((1000,800),np.uint8)
    for p in ps:cv2.fillPoly(m,[np.array(p,np.int32)],255)
    if crece>0:m=cv2.dilate(m,np.ones((crece,crece)))
    if suave:m=cv2.GaussianBlur(m,(0,0),suave)
    return m
def grab(img,seg,prob,it=4):
    """seg: máscara segura; prob: zona donde puede estar."""
    g=np.full(seg.shape,cv2.GC_BGD,np.uint8);g[prob>0]=cv2.GC_PR_FGD;g[seg>0]=cv2.GC_FGD
    cv2.grabCut(img,g,None,np.zeros((1,65)),np.zeros((1,65)),it,cv2.GC_INIT_WITH_MASK)
    return np.where((g==1)|(g==3),255,0).astype(np.uint8)
def mezcla(a,b,m):
    k=(m.astype(np.float32)/255)[...,None] if m.ndim==2 else m
    return (a*(1-k)+b*k).clip(0,255).astype(np.uint8)
REC={'velas':('velas',527,415,700),'resina':('resina',95,130,1048),'sustentable':('sustentable',0,300,640),'mixmedia':('mixmedia',590,330,560),
'decorativa':('decorativa',85,0,832),'textil':('textil',0,0,779),'abstracta':('abstracta',30,0,736)}
def base(k):
    if k=='country':
        i=cv2.imread(D+'country-3.webp')[:,:,:3];i=cv2.copyMakeBorder(i,55,54,0,0,cv2.BORDER_REFLECT_101);return cv2.resize(i,(800,1000),interpolation=cv2.INTER_CUBIC)
    f,x,y,w=REC[k];i=cv2.imread(D+f+'.webp')[:,:,:3];h=int(w*1.25)
    return cv2.resize(i[y:y+h,x:x+w],(800,1000),interpolation=cv2.INTER_AREA if w>800 else cv2.INTER_CUBIC)
def grilla(i):
    o=i.copy()
    for v in range(0,1000,50):
        t=1;c=(255,255,255) if v%100==0 else (160,160,160)
        if v<800:cv2.line(o,(v,0),(v,1000),c,t);v%100==0 and cv2.putText(o,str(v),(v+2,12),0,.42,(0,255,255),1)
        cv2.line(o,(0,v),(800,v),c,t);v%100==0 and cv2.putText(o,str(v),(2,v-2),0,.42,(0,255,255),1)
    return o
def elipses(l,crece=0):
    m=np.zeros((1000,800),np.uint8)
    for x,y,a,b in l:cv2.ellipse(m,(x,y),(a,b),0,0,360,255,-1)
    return cv2.dilate(m,np.ones((crece,crece))) if crece else m
def liso(m,s=16):return ((blur(m,s)>127)*255).astype(np.uint8)
def limpia(m,n=90):
    c,l,st,_=cv2.connectedComponentsWithStats((m>0).astype(np.uint8));return np.isin(l,[i for i in range(1,c) if st[i,4]>=n]).astype(np.uint8)*255
def dil(m,k):return cv2.dilate(m,cv2.getStructuringElement(2,(k,k)))
def blur(m,s):return cv2.GaussianBlur(m,(0,0),s)
rng=np.random.default_rng(4)
def ruido(sx,sy,amp):
    n=rng.normal(0,1,(1000,800)).astype(np.float32);n=cv2.GaussianBlur(n,(0,0),sigmaX=sx,sigmaY=sy);return (n/n.std()*amp)[...,None]
def madera(tono,alto=1.0,giro=-14):
    n=rng.normal(0,1,(1400,1400)).astype(np.float32)
    def veta(a,b):
        q=cv2.GaussianBlur(n,(0,0),sigmaX=a,sigmaY=b);return q/q.std()
    g=veta(70,1.1)*.022+veta(120,5)*.03+veta(160,26)*.03;M=cv2.getRotationMatrix2D((700,700),giro,1);M[:,2]-=[300,200]
    return (np.array(tono,np.float32)*(1+cv2.warpAffine(g,M,(800,1000),borderMode=2)[...,None]*alto)).clip(0,255)
def pieza(k,n,img,m):
    """Recorte suelto (con transparencia) para la animación de caída."""
    a=blur(m,1.2);ys,xs=np.where(a>8);x0,x1,y0,y1=max(0,xs.min()-2),min(800,xs.max()+3),max(0,ys.min()-2),min(1000,ys.max()+3)
    np.save(O+f'{k}-p{n}.npy',np.dstack([img,a])[y0:y1,x0:x1]);POS[f'{k}-p{n}']=[int(x0),int(y0)]
POS={}
def guarda(k,etapas):
    for i,e in enumerate(etapas):cv2.imwrite(O+f'{k}-{i}.png',e)
    import json;json.dump({p:v for p,v in POS.items()},open(O+f'{k}.json','w'))

def velas():
    f=base('velas')
    cereza=dil(poli([(222,60),(245,56),(278,110),(296,190),(293,295),(268,298),(275,200),(258,130),(228,84)])|elipses([(265,370,96,86)]),9)
    mecha=grab(f,poli([(455,405),(466,345),(500,328),(560,340),(600,345),(600,312),(610,340),(590,358),(500,350),(462,412)]),poli([(442,425),(455,325),(500,305),(580,300),(622,300),(622,365),(560,375),(485,372),(470,425)]))
    chips=elipses([(357,312,22,16),(488,335,15,15),(517,415,34,30),(493,467,29,27),(605,402,19,24),(638,455,28,26),(640,512,28,32),(600,552,38,30),(362,605,36,36),(207,475,24,26)])
    s3=lama(f,dil(cereza,7))
    s2=lama(s3,cv2.bitwise_and(dil(chips,9),255-dil(mecha,3)))
    labio=[(590,728),(500,692),(445,647),(400,624),(330,650),(260,667),(190,672),(148,620),(128,520)]
    dentro=poli([(168,398),(205,440),(270,432),(325,370),(365,297),(530,330),(575,410),(640,462),(700,480),(708,600),(690,655),(650,705)]+labio)
    todo=dil(poli([(88,372),(180,395),(330,330),(360,290),(470,232),(535,330),(620,380),(690,478),(778,478),(760,530),(705,630),(710,675),(650,710),(610,760),(500,940),(400,968),(250,930),(200,860),(85,655),(150,680),(120,580),(88,440)]),1)
    muffin=poli([(180,398),(330,325),(390,316),(450,322),(520,333),(580,358),(622,382),(660,428),(690,470),(708,510),(712,590),(692,652),(640,705)]+labio+[(135,470)])
    s0=lama(f,dil(todo|cereza|mecha,31)|elipses([(400,935,200,50)]),ctx=200,esc=.3)
    h=blur(s0,5).astype(np.float32);t=np.linspace(0,1,560)[None,:,None];fila=h[:,88:89]*(1-t)+h[:,648:649]*t
    q=s0.astype(np.float32);q[:,88:648]=fila+ruido(1,1,2)[:,88:648];z=poli([(100,700),(640,700),(640,1000),(100,1000)]);s0=mezcla(s0,q.clip(0,255),blur(z,9))
    y=np.linspace(0,1,1000)[:,None,None];p=np.median(f[440:560,105:125].reshape(-1,3),0)
    col=p*(1.0-np.clip((y-.36)/.40,0,1)**1.4*.5)+ruido(14,120,2.5)
    hs=cv2.cvtColor(f,40);rosa=cv2.inRange(hs,(152,85,120),(173,255,255))&dil(todo,9);rosa=limpia(cv2.morphologyEx(rosa,3,np.ones((9,9),np.uint8)),900)
    frente=poli(labio+[(85,655),(200,960),(620,960),(650,712)]);rosa=rosa&(255-cv2.erode(muffin,np.ones((5,5),np.uint8)))
    dentro=liso(dentro,5)&(255-(frente&rosa));s1=mezcla(s0,f,blur(rosa,1));e=np.roll(blur(rosa,16),(16,14),(0,1))*.3*(rosa==0);e[:780]=0
    s1=mezcla(s1,s1*.6,e);s1=mezcla(s1,f,blur(rosa,1));s1=mezcla(s1,col,blur(dil(dentro,13)&(255-dil(rosa,1)),1));s1=mezcla(s1,f,blur(rosa,1))
    env=rosa|dentro
    pieza('velas',0,s1,env);pieza('velas',2,f,chips&(255-dil(cereza,1)));pieza('velas',3,f,grab(f,cv2.erode(cereza,np.ones((11,11))),cereza))
    guarda('velas',[s0,s1,s2,s3,f])

def resina():
    f=base('resina')
    fuera=poli([(350,24),(270,34),(200,62),(145,120),(118,190),(110,250),(130,400),(158,590),(178,700),(205,820),(262,905),(350,958),(450,973),(560,942),(640,862),(682,760),(692,660),(672,520),(640,370),(610,230),(565,125),(490,60),(420,30)])
    den=poli([(340,72),(250,95),(185,155),(155,250),(168,400),(190,580),(210,720),(245,830),(310,900),(430,925),(540,895),(605,820),(638,700),(622,560),(592,380),(560,220),(520,140),(440,85)])
    fuera=liso(fuera,22);den=liso(den,22)
    hojas=grab(f,np.zeros((1000,800),np.uint8)|cv2.inRange(cv2.cvtColor(f,40),(34,120,90),(50,255,255))&poli([(250,120),(440,120),(550,230),(550,330),(480,420),(330,420),(245,290)],[(330,680),(430,600),(620,620),(620,760),(480,860),(330,860)]),dil(cv2.inRange(cv2.cvtColor(f,40),(30,90,60),(55,255,255)),5)&poli([(250,120),(440,120),(550,230),(550,330),(480,420),(330,420),(245,290)],[(330,680),(430,600),(620,620),(620,760),(480,860),(330,860)]))
    zona=elipses([(245,505,60,58),(548,505,58,58),(325,812,48,52),(230,195,46,36),(445,450,48,58),(340,420,22,46)])
    hsv=cv2.cvtColor(f,40);osc=(f.max(2)<112).astype(np.uint8)*255;lila=cv2.inRange(hsv,(120,40,70),(160,255,255))
    flores=grab(f,zona&(osc|lila)&(255-hojas),dil(zona&(osc|lila),7)&(255-hojas),3);flores=limpia(cv2.morphologyEx(flores,3,cv2.getStructuringElement(2,(17,17))))&(255-hojas);hojas=limpia(hojas)
    g=blur(cv2.cvtColor(f,6).astype(np.float32),26);g=(g/g[den>0].mean())[...,None]
    y,x=np.mgrid[0:1000,0:800];d=cv2.distanceTransform(den,2,5)
    pared=np.clip(1-d/46,0,1)[...,None]
    sil=np.array([232,234,238],np.float32)*(.86+.14*np.clip(g,.5,1.3))-pared*26+ruido(2,2,1.5)
    alta=np.clip(cv2.cvtColor(f,6).astype(np.float32)-215,0,40)[...,None]
    borde=np.array([240,241,244],np.float32)*(.93+.07*np.clip(g,.5,1.3))+alta*.4
    molde=mezcla(np.where((den>0)[...,None],sil,borde).clip(0,255),0*f,0*den)
    s0=mezcla(f,molde,blur(fuera,1.2))
    e=np.roll(blur(hojas,6),(9,-7),(0,1)).astype(np.float32)*.4*(den>0);s=mezcla(s0,s0*.55,e);s1=mezcla(s,f,blur(hojas,1))
    e=np.roll(blur(flores,6),(9,-7),(0,1)).astype(np.float32)*.4*(den>0);s=mezcla(s1,s1*.55,e*(hojas==0));s2=mezcla(s,f,blur(flores,1))
    s3=mezcla(f,s0,blur(fuera&(255-den),1.5))
    pieza('resina',0,f,hojas);pieza('resina',1,f,flores)
    guarda('resina',[s0,s1,s2,s3,f])

def sustentable():
    f=base('sustentable')
    flor=grab(f,elipses([(405,682,85,78)]),elipses([(408,680,118,108)]))|elipses([(405,682,85,78)])
    fa=poli([(98,370),(130,338),(200,330),(262,345),(276,375),(276,415),(302,440),(302,505),(250,524),(190,535),(118,530),(104,440)]);fb=poli([(364,300),(400,276),(460,272),(525,285),(534,310),(532,352),(552,375),(552,450),(500,468),(440,482),(378,492),(368,380)])
    frascos=fa|fb
    s3=lama(f,dil(frascos,13)|poli([(300,455),(380,430),(380,500),(300,512)]))
    s2=lama(s3,dil(flor,21)|poli([(430,600),(530,640),(560,700),(520,775),(400,785)]),ctx=160,esc=.6)
    osc=(cv2.cvtColor(f,6)<150).astype(np.uint8)*255
    letras=dil(osc&poli([(462,512),(560,500),(705,540),(700,616),(560,596),(468,568)],[(38,700),(120,620),(262,560),(290,610),(180,700),(70,752)]),9)
    s1=lama(s2,letras)
    cara=poli([(14,588),(706,446),(712,612),(40,776)])
    g=cv2.cvtColor(s1,6).astype(np.float32);luz=np.clip(g/200,.35,1.08)[...,None]
    M=cv2.getRotationMatrix2D((400,600),25,1.15);v=madera((92,138,188),1.8,12)
    s0=mezcla(s1,v*(.35+.65*luz),blur(cara,1.2))
    pieza('sustentable',2,f,flor);pieza('sustentable',3,f,frascos)
    guarda('sustentable',[s0,s1,s2,s3,f])

def mixmedia():
    f=base('mixmedia');hsv=cv2.cvtColor(f,40)
    zr=poli([(110,305),(195,190),(250,130),(330,105),(440,120),(540,30),(690,5),(705,120),(780,230),(745,390),(610,460),(520,460),(475,420),(330,445),(225,400),(205,350),(120,360)])
    cinta=grab(f,poli([(225,408),(240,455),(330,455),(400,445),(470,420),(472,480),(400,495),(360,535),(320,500),(220,555),(145,500),(210,455)]),poli([(135,480),(218,395),(320,440),(480,408),(485,500),(400,515),(370,548),(320,520),(215,570),(135,500)]))
    s3=lama(f,dil(zr,9)&(255-dil(cinta,3)),ctx=200,esc=.32)
    s2=lama(s3,dil(cinta,11))
    zf=poli([(185,560),(230,550),(330,560),(345,555),(405,600),(420,640),(410,700),(420,770),(340,850),(240,790),(185,720)])
    s1=lama(s2,dil(zf,15),ctx=130,esc=.4).astype(np.float32)
    fila=np.median(f[:,250:400].astype(np.float32),1)[:,None];fila[:865]=fila[865:885].mean(0)*1.02;x=np.arange(800,dtype=np.float32)[None,:,None]
    luz=np.interp(x[0,:,0],[184,200,240,440,480],[.8,.95,1.03,1.0,.9])[None,:,None];lin=poli([(184,752),(240,752),(330,747),(478,722),(478,900),(184,900)])
    s1=mezcla(s1.clip(0,255),(cv2.GaussianBlur(np.repeat(fila,800,1),(0,0),3)*luz+ruido(1,1,1.5)).clip(0,255),blur(lin&dil(zf,17),1.5))
    pint=poli([(184,752),(300,752),(470,722),(478,740),(474,900),(440,925),(330,985),(260,985),(196,950),(184,900)])
    cuerpo=poli([(215,430),(475,430),(487,560),(480,905),(330,990),(260,985),(192,945),(184,560)])
    nada=lama(s1,dil(cuerpo,9),ctx=160)
    x=np.arange(800,dtype=np.float32)[None,:,None];u=np.clip((x-184)/(478-184),0,1)
    bril=np.exp(-((u-.08)/.035)**2)*70+np.exp(-((u-.93)/.03)**2)*55+np.exp(-((u-.3)/.06)**2)*16
    vid=nada.astype(np.float32)*.86+np.array([26,30,26])+bril-18*np.exp(-((u-.0)/.02)**2)
    s0=mezcla(s1,vid.clip(0,255),blur(pint,1.5))
    d=np.abs(f.astype(int)-s1.astype(int)).max(2);fl=((d>26)*255).astype(np.uint8)&zf;fl=cv2.morphologyEx(fl,3,np.ones((7,7)))
    s2b=mezcla(s1,f,blur(dil(fl,3),1));s2b=np.where((dil(cinta,11)>0)[...,None],s2,s2b)
    r=grab(f,zr&cv2.inRange(hsv,(20,60,95),(95,255,255)),zr);
    pieza('mixmedia',1,f,fl);pieza('mixmedia',2,f,cinta);pieza('mixmedia',3,f,r)
    guarda('mixmedia',[s0,s1,s2b,s3,f])
def corazon():
    f=base('country');m=grab(f,poli([(60,350),(200,290),(390,370),(560,290),(700,380),(640,600),(400,820),(150,610)]),poli([(0,430),(20,330),(110,240),(230,225),(385,320),(480,245),(590,235),(710,290),(765,410),(740,520),(640,660),(400,880),(180,720),(40,560)]));P=poli([(0,430),(20,330),(110,240),(230,225),(385,320),(480,245),(590,235),(710,290),(765,410),(740,520),(640,660),(400,880),(180,720),(40,560)])
    m=grab(f,poli([(4,430),(30,330),(110,252),(215,242),(300,275),(385,335),(470,268),(560,250),(650,265),(725,330),(748,420),(725,510),(640,640),(520,765),(400,860),(290,790),(170,690),(70,570),(20,500)]),P)
    def curva(q):
        q=np.array(q,float);q=np.vstack([2*q[0]-q[1],q,2*q[-1]-q[-2]]);o=[]
        for i in range(1,len(q)-2):
            a,b,c,d=q[i-1:i+3]
            for t in np.linspace(0,1,16):o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
        return o
    P=poli(curva([(385,322),(310,268),(205,236),(105,252),(30,320),(3,420),(25,520),(85,615),(180,712),(290,795),(400,872)])+curva([(400,872),(520,778),(640,655),(725,525),(755,430),(735,330),(680,268),(590,240),(480,254),(385,322)]))
    return f,liso(P,2)
def country():
    f,m=corazon()
    s0=lama(f,dil(m,61)|np.roll(dil(m,41),(38,22),(0,1))|np.roll(dil(m,41),(38,-10),(0,1)),ctx=300,esc=.3)
    # la mesa tiene veta: la recupero de la propia foto
    zap=grab(f,poli([(180,640),(300,470),(480,480),(550,640),(500,740),(230,740)],[(310,360),(440,340),(450,430),(330,430)]),poli([(155,640),(180,540),(230,470),(290,440),(300,390),(280,325),(320,315),(445,310),(540,300),(545,430),(480,470),(560,560),(575,690),(500,790),(330,805),(240,770),(165,700)]))
    zap=dil(zap,3)|dil(((cv2.cvtColor(f,40)[...,0]>38)&(cv2.cvtColor(f,40)[...,0]<90)&(cv2.cvtColor(f,40)[...,1]>70)).astype(np.uint8)*255&m,5)
    s3=lama(f,dil(zap,13),ctx=160,esc=.6)
    k=cv2.getStructuringElement(2,(35,35));cl=cv2.morphologyEx(cv2.morphologyEx(s3,3,k),2,np.ones((9,9)))
    cl=cv2.GaussianBlur(cl,(0,0),6).astype(np.float32)+ruido(1.2,1.2,2.5)
    d=cv2.distanceTransform(m,2,5);inte=(np.clip((d-10)/16,0,1)*255).astype(np.float32);s2=mezcla(s3,cl.clip(0,255),inte)
    L=cv2.cvtColor(s2,6).astype(np.float32)[...,None]/215
    bor=np.clip(d/22,0,1)[...,None]
    s1=mezcla(s0,(madera((138,182,216),.8)*(.72+.28*bor)).clip(0,255),blur(m,1.2))
    e=np.roll(blur(m,9),(12,8),(0,1))*.45*(m==0);s1=mezcla(s1,s1*.45,e)
    pieza('country',0,s1,m);guarda('country',[s0,s1,s2,s3,f])

def disco():
    m=elipses([(395,460,366,378)]);return m
def abstracta():
    f=base('abstracta');m=disco();m=grab(f,elipses([(395,460,350,362)]),elipses([(396,458,376,388)]));m=liso(m,5);c=max(cv2.findContours(m,0,1)[0],key=len);m=np.zeros_like(m);cv2.ellipse(m,cv2.fitEllipse(c),255,-1)
    hs=cv2.cvtColor(f,40);azul=((hs[...,0]>78)&(hs[...,0]<105)&(hs[...,1]>90)).astype(np.uint8)*255&m
    g=cv2.cvtColor(f,6).astype(np.float32)
    turq=f.copy();cob=dil(m&(255-azul),7);cob=cob&m
    # relieve de toda la superficie: la luz de la foto sin el color
    def loc(w,z=9):
        w=w.astype(np.float32)/255;return blur(g*w,z)/np.maximum(blur(w,z),1e-3)
    med=np.where(azul>0,loc(azul),loc(255-azul));r=np.clip((g-med)/np.where(azul>0,46,62),-1,1.1)
    r=cv2.GaussianBlur(r,(0,0),1)[...,None]
    d=cv2.distanceTransform(m,2,5);bor=np.clip(d/16,0,1)[...,None]
    bl=(np.array([222,232,238],np.float32)+r*np.array([34,31,28]))*(.86+.14*bor)
    tq=np.median(f[azul>0].reshape(-1,3),0).astype(np.float32);tu=(tq+r*np.array([46,52,60]))*(.84+.16*bor)
    tu=np.where((blur(azul,2)>200)[...,None],f,tu)
    s0=lama(f,dil(m,17),ctx=200,esc=.3)
    dl=cv2.convertScaleAbs(s0);
    base_m=(madera((120,170,208),.7)*(.8+.2*bor)).clip(0,255)
    s1=mezcla(f,base_m,blur(m,1.2));s2=mezcla(s1,bl.clip(0,255),blur(cv2.erode(m,np.ones((9,9),np.uint8)),1.5));s3=mezcla(s2,tu.clip(0,255),blur(cv2.erode(m,np.ones((9,9),np.uint8)),1.5))
    pieza('abstracta',0,s1,m);guarda('abstracta',[s0,s1,s2,s3,f])

def textil():
    f=base('textil')
    man=poli([(368,32),(480,58),(610,82),(800,190),(800,955),(680,930),(400,870),(150,812),(50,775),(0,758),(0,640),(50,540),(130,400),(230,235)])
    hs=cv2.cvtColor(f,40);v=((hs[...,2]>95)&(hs[...,1]>35)|(hs[...,2]>125)).astype(np.uint8)*255
    z=poli([(10,500),(330,500),(480,640),(490,850),(300,850),(150,775),(20,745)],[(335,45),(500,60),(660,95),(620,185),(330,160)])
    fl=limpia(cv2.morphologyEx(v&z,3,np.ones((5,5),np.uint8)),25)
    s1=lama(f,dil(fl,21),ctx=120,esc=.5)
    mesa=np.array([222,230,236],np.float32)+ruido(60,60,5)+ruido(1,1,1.5);col=[(40,40,170),(150,80,40),(60,150,210),(170,150,150),(90,140,90),(60,60,60),(120,120,215)]
    man2=np.zeros((1000,800,3),np.float32);am=np.zeros((1000,800),np.float32)
    for i in range(46):
        c=col[rng.integers(7)];x,y=rng.integers(0,800),rng.integers(0,1000);a=rng.uniform(.25,.8);t=np.zeros((1000,800),np.uint8);an=rng.uniform(0,360)
        cv2.ellipse(t,(int(x),int(y)),(int(rng.uniform(6,60)),int(rng.uniform(2,14))),an,0,360,255,-1);t=blur(t,rng.uniform(.8,5)).astype(np.float32)*a*np.clip(1+ruido(3,3,.5)[...,0],0,1);mesa=mesa*(1-t[...,None]/255)+np.array(c,np.float32)*t[...,None]/255
    s0=mezcla(f,mesa.clip(0,255),blur(dil(man,7),1.5))
    # recién pintado: mojado, más oscuro y con brillo
    w=f.astype(np.float32)*.52;g=cv2.cvtColor(f,6).astype(np.float32);b=np.clip(g-blur(g,3),0,30)[...,None]*2.2
    s2=mezcla(f,(w+b).clip(0,255),blur(dil(fl,3),1.2))
    pieza('textil',0,s1,man);guarda('textil',[s0,s1,s2,f])

def decorativa():
    f=base('decorativa');hs=cv2.cvtColor(f,40)
    m=elipses([(410,503,474,476)])&(255-poli([(0,800),(30,800),(150,780),(170,900),(110,1000),(0,1000)],[(800,790),(690,860),(650,1000),(800,1000)]))
    jaula=poli([(365,245),(400,130),(402,60),(425,28),(450,60),(460,85),(485,64),(502,80),(506,110),(526,150),(522,200),(490,290)]);llave=poli([(700,500),(722,498),(765,545),(797,560),(797,600),(765,602),(745,560),(705,525)])
    s2=lama(f,dil(jaula|llave,41),ctx=150,esc=.45)
    # papeles: pedazos de texto de la propia obra, pegados como collage
    pint=dil(poli([(20,300),(230,285),(320,320),(500,330),(535,470),(500,600),(440,615),(490,620),(500,720),(560,560),(720,590),(760,620),(745,665),(650,750),(640,760),(600,880),(560,985),(190,985),(80,790),(20,710),(10,600)]),9)
    src=[(528,112,125,180),(692,305,105,140),(130,100,180,120),(690,400,108,95)]
    primera=True;col=np.full((1000,800,3),(112,128,168),np.float32)
    for y in list(range(230,1010,40))+[0]+list(range(230,1010,84)):
        if y==0:primera=False;continue
        for x in range(-40,780,78):
            a,b,w,h=src[rng.integers(0,4)];t=f[b:b+h,a:a+w];an=rng.uniform(-28,28);e=rng.uniform(1.05,1.35)
            M=cv2.getRotationMatrix2D((w/2,h/2),an,e);M[:,2]+=np.array([x+60-w/2,y+45-h/2])
            q=cv2.warpAffine(t,M,(800,1000),flags=2);qm=cv2.warpAffine(np.full(t.shape[:2],255,np.uint8),M,(800,1000))
            so=np.roll(blur(qm,3),(3,2),(0,1))*(0 if primera else .5)*(blur(qm,.7)<200);col=mezcla(mezcla(col,np.maximum(col*.7,(52,60,84)),so),q*rng.uniform(.95,1.1),blur(cv2.erode(qm,np.ones((5,5),np.uint8)),.7)).astype(np.float32)
    s1=mezcla(s2,col.clip(0,255),blur(pint&m,5))
    d=cv2.distanceTransform(m,2,5);bor=np.clip(d/30,0,1)[...,None];g=blur(cv2.cvtColor(s2,6).astype(np.float32),40)[...,None];g=g/g[m>0].mean()
    s0=mezcla(f,(madera((112,150,186),.8)*(.7+.3*bor)*(.45+.55*g)).clip(0,255),blur(m,2))
    pieza('decorativa',2,f,grab(f,cv2.erode(jaula|llave,np.ones((25,25),np.uint8)),jaula|llave) if 0 else limpia((((cv2.cvtColor(f,6)<92)|(jaula>0)&(f.max(2)<150)).astype(np.uint8)*255)&(jaula|llave)))
    guarda('decorativa',[s0,s1,s2,f])
def exporta():
    import glob,json
    T='/root/work/site/src/pintar/etapas/';os.makedirs(T,exist_ok=True);J={}
    for a in sorted(glob.glob(O+'*-[0-9].png')):cv2.imwrite(T+os.path.basename(a)[:-4]+'.webp',cv2.imread(a),[64,80])
    for a in glob.glob(O+'*.json'):J.update(json.load(open(a)))
    P={}
    for a in sorted(glob.glob(O+'*.npy')):
        k=os.path.basename(a)[:-4];i=np.load(a);cv2.imwrite(T+k+'.webp',i,[64,82])
        c,l,st,_=cv2.connectedComponentsWithStats(cv2.dilate((i[...,3]>40).astype(np.uint8),np.ones((9,9),np.uint8)));q=[st[j,:4].tolist() for j in range(1,c) if st[j,4]>250]
        P[k]={'en':J[k],'partes':q if len(q)>1 else [[0,0,i.shape[1],i.shape[0]]]}
    J=P;os.makedirs(T+'mini',exist_ok=True)
    for k in ('velas','resina','sustentable','mixmedia','country','abstracta','textil','decorativa','pinceladas'):
        i=cv2.imread('/root/work/raw/pintar-flores.png') if k=='pinceladas' else base(k)
        y={'velas':120,'mixmedia':200,'resina':60,'sustentable':200,'country':160,'textil':200}.get(k,60);cv2.imwrite(T+f'mini/{k}.webp',cv2.resize(i[y:y+800,:800],(220,220),interpolation=cv2.INTER_AREA),[64,78])
    json.dump(J,open(T+'piezas.json','w'),indent=0)
if __name__=='__main__':
    for k in sys.argv[1:]:globals()[k]()
