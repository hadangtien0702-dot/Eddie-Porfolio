# Dựng & render nhân vật 3D + ruy băng cho hero "ribbon" (public/images/01-Overview/ribbon-character.webp).
# Cần: pip install bpy pillow, font Inter, và base.obj (lưới người MakeHuman, giấy phép CC0) đặt cạnh file này:
#   https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/3dobjs/base.obj
# Chạy:  python build.py -- 1.4 96 final   →  python post.py final.png final-out.png  →  đổi final-out.png sang .webp
# Đổi chữ: sửa VISOR_TXT (chữ trên kính) và words (chữ trên ruy băng) bên dưới rồi render lại.
# Hình thể nam: cần thêm 2 file morph (CC0) từ MPFB2 đặt cạnh file này: asian-male-young.target.gz và
#   universal-male-young-maxmuscle-averageweight.target.gz (src/mpfb/data/targets/macrodetails trong repo makehumancommunity/mpfb2)
import bpy, bmesh, math, sys, os, collections
from mathutils import Vector, Matrix
from PIL import Image, ImageDraw, ImageFont
# ---- Tuỳ chọn qua biến môi trường (không đặt gì = dựng y như cũ: nhân vật + ruy băng, 1 ảnh) ----
#   HERO_ASSETS / HERO_FONTS / HERO_OUT : thư mục chứa base.obj + *.target.gz · font Inter · nơi ghi ảnh
#   RIBPART=back|front  : chỉ dựng RUY BĂNG (ẩn nhân vật), một nửa: sau lưng hoặc trước người
#   RIBIDX=299,523      : đoạn vòng xoắn tính là "sau lưng" (chia ở chỗ ruy băng quay cạnh, không lộ vết cắt)
#   RIBSKIP=76          : bỏ đoạn đầu ruy băng (mẩu cụt góc dưới trái)
#   NOTEXT=1            : ruy băng không in chữ (chữ do trang web vẽ và cho chạy: src/components/01-Overview/RibbonText.tsx)
#   RIBJSON=<file.json> : không render, chỉ xuất đường đi của ruy băng trên khung 1400×1100 (→ ribbonPath.json)
# Hero "glass" trên web dùng: RIBSKIP=76 RIBIDX=299,523 NOTEXT=1 với RIBPART=back rồi front (scale 1.4, 96 mẫu),
# qua post.py, rồi assets/hero-source/kinh-mo/kinh.py để thành kính mờ.
HERE=os.path.dirname(os.path.abspath(__file__))
AS=os.environ.get('HERO_ASSETS',HERE)
FONTS=os.environ.get('HERO_FONTS','/usr/share/fonts/opentype/inter')
OUT=os.environ.get('HERO_OUT',HERE)
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
SCALE=float(args[0]) if args else 0.4
SAMPLES=int(args[1]) if len(args)>1 else 24
NAME=args[2] if len(args)>2 else "test"
CW,CH=1400,1100
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def link(o): sc.collection.objects.link(o); return o
# ---------------- load MakeHuman base (CC0) ----------------
vs=[]; faces=[]; g=None; eye=[]
for l in open(AS+'/base.obj'):
    if l.startswith('v '):
        x,y,z=map(float,l.split()[1:4]); vs.append((x,-z,y))
    elif l.startswith('g '): g=l.split()[1]
    elif l.startswith('f '):
        idx=[int(t.split('/')[0])-1 for t in l.split()[1:]]
        if g=='body': faces.append(idx)
        elif g=='helper-l-eye': eye+=idx
# male body shape: MakeHuman/MPFB2 morph targets (CC0)
import gzip
def target(name,w):
    for l in gzip.open(AS+'/'+name+'.target.gz','rt'):
        t=l.split()
        if len(t)!=4 or t[0].startswith('#'): continue
        i=int(t[0]); dx,dy,dz=(float(v) for v in t[1:])
        x,y,z=vs[i]; vs[i]=(x+dx*w,y-dz*w,z+dy*w)
target('asian-male-young',1.0)
target('universal-male-young-maxmuscle-averageweight',float(os.environ.get('MUSCLE','0.8')))
EYEZ=sum(vs[i][2] for i in eye)/len(eye); EYEY=min(vs[i][1] for i in eye)
used=sorted({i for f in faces for i in f}); remap={i:k for k,i in enumerate(used)}
def smooth(a,b,x):
    t=max(0,min(1,(x-a)/(b-a))); return t*t*(3-2*t)
for sign in (1,-1):
    piv=Vector((sign*1.62*1.0,0.25,5.72+(EYEZ-7.284)))
    def posed(ang):
        out=[]
        for (x,y,z) in vs:
            if x*sign>1.25:
                w=smooth(1.25,2.25,x*sign)
                v=Matrix.Rotation(ang*w,4,'Y')@(Vector((x,y,z))-piv)+piv; out.append((v.x,v.y,v.z))
            else: out.append((x,y,z))
        return out
    A=math.radians(float(os.environ.get('ARM','20')))
    c1=posed(A*sign); c2=posed(-A*sign)
    vs=c1 if max(v[0]*sign for v in c1)<max(v[0]*sign for v in c2) else c2
# masculine build: broader shoulders/chest, thicker neck; torso turned less than the head
TW=math.radians(float(os.environ.get('TWIST','24')))
_new=[]
for (x,y,z) in vs:
    wb=1-smooth(EYEZ-1.75,EYEZ-1.25,z)            # 1 on torso, 0 on head/neck
    # neck band: must end BELOW the jaw (was EYEZ-0.95..-0.6 = chin + mouth, which pushed the lower jaw 12% forward -> underbite, parted lips)
    wn=smooth(EYEZ-1.9,EYEZ-1.45,z)*(1-smooth(EYEZ-1.5,EYEZ-1.25,z))
    x*=1+0.13*wb+0.14*wn; y=0.2+(y-0.2)*(1+0.06*wb+0.12*wn)
    wt=1-smooth(EYEZ-1.7,EYEZ-0.85,z)             # torso twist weight
    a=TW*wt; cx_,cy_=0.0,0.15
    dx,dy=x-cx_,y-cy_
    _new.append((cx_+dx*math.cos(a)-dy*math.sin(a), cy_+dx*math.sin(a)+dy*math.cos(a), z))
vs=_new
me=bpy.data.meshes.new("body"); me.from_pydata([vs[i] for i in used],[],[[remap[i] for i in f] for f in faces]); me.update()
body=link(bpy.data.objects.new("body",me))
mod=body.modifiers.new("s",'SUBSURF'); mod.levels=2; mod.render_levels=2
dg=bpy.context.evaluated_depsgraph_get(); em=bpy.data.meshes.new_from_object(body.evaluated_get(dg))
bpy.data.objects.remove(body)
src=bmesh.new(); src.from_mesh(em)
head=[v.co for v in src.verts if v.co.z>EYEZ-0.2 and v.co.z<EYEZ+0.2 and abs(v.co.x)<1.2]
HX=max(abs(c.x) for c in head); HF=min(c.y for c in head); HB=max(c.y for c in head)
HTOP=max(v.co.z for v in src.verts)
SKX=max(abs(v.co.x) for v in src.verts if abs(v.co.z-(EYEZ+0.45))<0.05)*1.0
for v in src.verts:
    w=smooth(EYEZ-1.0,EYEZ-0.75,v.co.z)*(1-smooth(EYEZ+0.25,EYEZ+0.45,v.co.z))
    ax=abs(v.co.x)
    if w>0 and ax>SKX*0.9:
        lim=SKX*0.9+(SKX*1.02-SKX*0.9)*math.tanh((ax-SKX*0.9)/(SKX*0.12))
        v.co.x=math.copysign(ax+(min(ax,lim)-ax)*w,v.co.x)
print("skull half width",SKX)
print("eye z",EYEZ,"eye y",EYEY,"head halfwidth",HX,"front",HF,"back",HB,"top",HTOP)
# ---------------- cut helpers ----------------
def cut(bm,co,no,sharp=True):
    """keep the side opposite to `no`, cap the hole"""
    r=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=co,plane_no=no,clear_outer=True)
    ed=[e for e in r['geom_cut'] if isinstance(e,bmesh.types.BMEdge)]
    if ed:
        f=bmesh.ops.triangle_fill(bm,edges=ed,use_beauty=True)
        nf=[x for x in f['geom'] if isinstance(x,bmesh.types.BMFace)]
        if not nf:
            ed=[e for e in ed if e.is_valid and e.is_boundary]
            nf=bmesh.ops.holes_fill(bm,edges=ed,sides=0)['faces'] if ed else []
        for x in nf: x.smooth=False
        for e in ed: e.smooth=False
# ---- "reeded mirror" head: the back half is sliced by vertical planes that face the camera's right,
# so the fins read as tall vertical strips (like the reference) running from the crown down the neck
PIV=Vector((0,0.3,EYEZ-1.2))
POSE=Matrix.Translation(PIV) @ Matrix.Rotation(math.radians(float(os.environ.get('YAW','-44'))),4,'Z') @ Matrix.Rotation(math.radians(-13),4,'X') @ Matrix.Rotation(math.radians(4),4,'Y') @ Matrix.Translation(-PIV)
FA=math.radians(float(os.environ.get('FANG','-3')))    # turn the fins a bit so their faces catch light
NW=Vector((math.cos(FA),math.sin(FA),0))
N=(POSE.to_3x3().inverted()@NW).normalized()          # slicing normal in body space
FN=N.copy()
UP=(POSE.to_3x3().inverted()@Vector((0,0,1))); UP=(UP-N*UP.dot(N)).normalized()
SIDE=N.cross(UP).normalized()
hv=[v.co for v in src.verts if v.co.z>EYEZ-1.0]
pr=[c.dot(N) for c in hv]; PMIN,PMAX=min(pr),max(pr)
hp=[v.co.dot(N) for v in src.verts if abs(v.co.z-EYEZ)<0.25]
HMIN,HMAX=min(hp),max(hp)
S0=HMIN+(HMAX-HMIN)*float(os.environ.get('SPLIT','0.5'))
ZC=EYEZ-float(os.environ.get('ZCUT','1.75'))
print("proj head",HMIN,HMAX,"split",S0)
T=float(os.environ.get('FT','0.055')); G=float(os.environ.get('FG','0.065')); SPREAD=float(os.environ.get('SPREAD','0.016'))
GROW=float(os.environ.get('GROW','0.022')); GMAX=float(os.environ.get('GMAX','1.20'))
for f in src.faces: f.smooth=True
parts=[]
def pcut(bm,off,keep_low):
    cut(bm,N*off,N if keep_low else -N)
a=src.copy(); pcut(a,S0,True); parts.append(a)                                   # front half (face)
b=src.copy(); pcut(b,S0,False); cut(b,Vector((0,0,ZC)),Vector((0,0,1))); parts.append(b)   # torso behind split
hb=src.copy(); pcut(hb,S0,False); cut(hb,Vector((0,0,ZC)),Vector((0,0,-1)))      # head+neck behind split
CEN=Vector((0,(HF+HB)/2,EYEZ+0.05))
def hull2(pts):
    pts=sorted(set((round(p[0],4),round(p[1],4)) for p in pts))
    if len(pts)<3: return pts
    def cr(o,a,b): return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
    lo=[];up=[]
    for p in pts:
        while len(lo)>=2 and cr(lo[-2],lo[-1],p)<=0: lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(up)>=2 and cr(up[-2],up[-1],p)<=0: up.pop()
        up.append(p)
    return lo[:-1]+up[:-1]
UBOT=min(v.co.dot(UP) for v in hb.verts)+float(os.environ.get('UBOT','-0.35'))
CURT=float(os.environ.get('CURT','1'))           # 1 = fins hang down to the shoulders like plates
def prism(poly,s0,s1,k):
    d=bmesh.new(); f=min(GMAX,1+GROW*k); cn=CEN.dot(N)
    def P(u,w,sn):
        c=N*sn+UP*u+SIDE*w
        z=c.z; wt=smooth(ZC+0.45,ZC+1.35,z)
        dd=c-CEN; dn=dd.dot(N); rest=dd-N*dn
        return CEN+N*(dn+SPREAD*k*wt)+rest*(1+(f-1)*wt)
    A=[d.verts.new(P(u,w,s0)) for (u,w) in poly]; B=[d.verts.new(P(u,w,s1)) for (u,w) in poly]
    n=len(poly)
    fa=d.faces.new(A[::-1]); fb=d.faces.new(B); fa.smooth=fb.smooth=False; fa.material_index=fb.material_index=1
    for i in range(n):
        q=d.faces.new((A[i],A[(i+1)%n],B[(i+1)%n],B[i])); q.smooth=True; q.material_index=2
    bmesh.ops.recalc_face_normals(d,faces=d.faces[:])
    for e in d.edges:
        if len(e.link_faces)==2 and (e.link_faces[0].smooth!=e.link_faces[1].smooth): e.smooth=False
    return d
slabs=[]; allpts=[]
# cross-section of the head right behind the split -> ellipse that the fins are based on
sec=hb.copy(); pcut(sec,S0+0.06,True)
hp_=[(v.co.dot(UP),v.co.dot(SIDE)) for v in sec.verts if v.co.z>EYEZ-0.85]
np_=[(v.co.dot(UP),v.co.dot(SIDE)) for v in sec.verts if EYEZ-1.5<v.co.z<EYEZ-1.1]
sec.free()
U0,U1=min(p[0] for p in hp_),max(p[0] for p in hp_); W0,W1=min(p[1] for p in hp_),max(p[1] for p in hp_)
NW0,NW1=min(p[1] for p in np_),max(p[1] for p in np_)
uc=(U0+U1)/2+float(os.environ.get('UCOFF','0.0')); wc=(W0+W1)/2; ru=(U1-U0)/2*float(os.environ.get('RU','1.0')); rw=(W1-W0)/2
NFIN=int(os.environ.get('NFIN','13')); STEP=T+G; CP=float(os.environ.get('CPOW','2.5'))
TP=float(os.environ.get('TPOW','2.2'))
for k in range(NFIN):
    t=(k+0.6)/NFIN
    r=max(0.12,(1-t**TP))**0.5
    uck=uc-float(os.environ.get('DROP','0.12'))*t
    pts=[(uck+ru*r*math.sin(th),wc+rw*r*math.cos(th)) for th in (2*math.pi*i/72 for i in range(72))]
    if k==0: neck0=None
    if CURT:
        # rounded "neck" capsule under each fin: long near the split, shrinking smoothly toward the back
        q=min(1.0,k/(NFIN*float(os.environ.get('CFR','0.75'))))
        nl=(1-q)**float(os.environ.get('CPOW','1.3'))
        if nl>0.02:
            nwc=(NW0+NW1)/2; nrw=(NW1-NW0)/2*(0.95-0.25*q)
            ncu=uck-ru*r*0.35-(uck-UBOT)*0.55*nl; nru=(uck-UBOT)*0.55*nl+0.05
            pts+=[(ncu+nru*math.sin(th),nwc+nrw*math.cos(th)) for th in (2*math.pi*i/48 for i in range(48))]
            if k==0: neck0=(ncu,nru,nwc,nrw)
    poly=hull2(pts); allpts+=pts
    s=S0+0.012+k*STEP
    parts.append(prism(poly,s,s+T,k)); slabs.append(s)
print("fins",len(slabs))
# dark neck core between the long fins: hides the torso's flat cut cap that showed as orange blocks in the gaps
if CURT and neck0:
    ncu,nru,nwc,nrw=neck0; top=ncu+nru*float(os.environ.get('NCTOP','0.35'))
    npoly=hull2([(min(top,ncu+nru*0.9*math.sin(th)),nwc+nrw*0.9*math.cos(th)) for th in (2*math.pi*i/48 for i in range(48))])
    _G=GROW; GROW=0
    nc=prism(npoly,S0-0.01,S0+STEP*int(NFIN*float(os.environ.get('NCLEN','0.45'))),0)
    for f_ in nc.faces: f_.material_index=1
    parts.append(nc); GROW=_G
# dark solid core so the gaps between fins read as grooves
cpoly=hull2(allpts); cu=sum(p[0] for p in cpoly)/len(cpoly); cw=sum(p[1] for p in cpoly)/len(cpoly)
cpoly=[(cu+(u-cu)*0.94,cw+(w-cw)*0.94) for (u,w) in cpoly]
_G=GROW; GROW=0

if os.environ.get('CORE','0')=='1': parts.append(prism(cpoly,S0-0.02,slabs[-1]-0.01,0))
GROW=_G
allbm=bmesh.new()
for p in parts:
    m=bpy.data.meshes.new("t"); p.to_mesh(m); allbm.from_mesh(m); bpy.data.meshes.remove(m); p.free()
# shirt mask (tank top) as vertex attribute + slight thickness
lay=allbm.verts.layers.float.new("shirt")
SH_Z=EYEZ-2.05
for v in allbm.verts:
    c=v.co
    neck=SH_Z-0.75+0.42*c.x*c.x      # scoop neckline
    strap=1.75+max(0,(SH_Z-0.2-c.z))*0.25
    d=min(neck-c.z, strap-abs(c.x))
    v[lay]=max(0.0,min(1.0,d/0.12+0.5))
allbm.normal_update()
for v in allbm.verts:
    pass
bm_body=allbm
cm=bpy.data.meshes.new("char"); bm_body.to_mesh(cm)
char=link(bpy.data.objects.new("char",cm))
# ---------------- visor ----------------
def text_tile(path,text,size,h,font=FONTS+"/Inter-Black.otf",squeeze=1.0,pad=60,spacing=0):
    f=ImageFont.truetype(font,size); d0=ImageDraw.Draw(Image.new("L",(8,8)))
    w=sum(d0.textlength(ch,font=f)+spacing for ch in text)
    im=Image.new("L",(int(w+pad*2),h),0); d=ImageDraw.Draw(im); x=pad
    for ch in text:
        d.text((x,h/2),ch,font=f,fill=255,anchor="lm"); x+=d0.textlength(ch,font=f)+spacing
    if squeeze!=1: im=im.resize((int(im.width*squeeze),h),Image.LANCZOS)
    im.save(path); return im.width/h
VISOR_TXT="VIDEO STRATEGIST"
asp0=text_tile(OUT+"/visor.png",VISOR_TXT,138,256,squeeze=1,pad=40,spacing=10)
asp=text_tile(OUT+"/visor.png",VISOR_TXT,138,256,squeeze=(float(os.environ.get('VTW','0.92'))/0.47)/asp0,pad=40,spacing=10)
VH=0.47; VZ=EYEZ+0.07; VPOS=0.635
vb=bmesh.new(); uvl=vb.loops.layers.uv.new("UVMap")
RX=HX*1.06; YC=(HF+HB)/2; RYF=(HB-HF)/2*1.03; NS=128
def vpt(t,off=0.0,dz=0.0):   # t: -1 (viewer-left side.. ) half superellipse front
    ang=math.radians(150)*t
    cx=math.sin(ang); cy=-math.cos(ang)
    n=2.3; r=(abs(cx)**n+abs(cy)**n)**(-1/n)
    return Vector(((RX+off)*cx*r, YC+(RYF+off)*cy*r, VZ+dz))
rows=[(-VH/2,0.0,0),(-VH/2+0.04,0.035,0.06),(VH/2-0.04,0.035,0.94),(VH/2,0.0,1)]
arc=[0]; 
for i in range(1,NS+1): arc.append(arc[-1]+(vpt(-1+2*i/NS)-vpt(-1+2*(i-1)/NS)).length)
LV=arc[-1]; TXTW=VH*asp
vis=[arc[i]/LV for i in range(NS+1) if vpt(-1+2*i/NS).dot(N)<S0]
print("visor visible arc",min(vis),max(vis))
if os.environ.get('VAUTO','1')=='1':
    VPOS=max(vis)-TXTW/LV/2-float(os.environ.get('VMARG','-0.01'))
grid=[[vb.verts.new(vpt(-1+2*i/NS,off,dz)) for (dz,off,v) in rows] for i in range(NS+1)]
for i in range(NS):
    for j in range(3):
        f=vb.faces.new((grid[i][j],grid[i+1][j],grid[i+1][j+1],grid[i][j+1])); f.smooth=True
        for l,(ii,jj) in zip(f.loops,((i,j),(i+1,j),(i+1,j+1),(i,j+1))):
            u=(arc[ii]-LV*VPOS)/TXTW+0.5       # text centred a bit to the camera side
            l[uvl].uv=(u,rows[jj][2])
bmesh.ops.bisect_plane(vb,geom=vb.verts[:]+vb.edges[:]+vb.faces[:],plane_co=N*(S0+float(os.environ.get("VCUT","0.02"))),plane_no=N,clear_outer=True)
vm=bpy.data.meshes.new("visor"); vb.to_mesh(vm); visor=link(bpy.data.objects.new("visor",vm))
sol=visor.modifiers.new("so",'SOLIDIFY'); sol.thickness=0.05; sol.offset=1
# ---------------- pose: whole bust ----------------
char.matrix_world=POSE; visor.matrix_world=POSE
# ---------------- ribbon ----------------
RW=0.37; TH=0.04
words=["Video","Strategy","Editing","AI Flow","Growth","Storytelling"]
font=ImageFont.truetype(FONTS+"/Inter-Regular.otf",92); H=256
d0=ImageDraw.Draw(Image.new("L",(10,10))); x=0; items=[]
for w in words:
    x+=120; items.append((x,w)); 
    for ch in w: x+=d0.textlength(ch,font=font)+8
    x+=120; items.append((x-8,"•")); 
TW=int(x); img=Image.new("L",(TW,H),0); d=ImageDraw.Draw(img)
for px,w in items:
    if w=="•": d.ellipse((px,H/2-8,px+16,H/2+8),fill=255)
    else:
        xx=px
        for ch in w: d.text((xx,H/2),ch,font=font,fill=255,anchor="lm"); xx+=d0.textlength(ch,font=font)+8
if os.environ.get("NOTEXT"): img=Image.new("L",(TW,H),0)
img.save(OUT+"/tile.png"); TILE=RW*TW/H
C=Vector((0.0,0.25,EYEZ-2.25))
TH0=math.radians(-240); TH1=math.radians(322)
def base(th):
    u=(th-TH0)/(TH1-TH0)
    R=3.35-1.45*u**0.9
    z=-0.75+1.95*u
    return Vector((R*math.cos(th), R*math.sin(th)*0.95, z))
ROT=Matrix.Rotation(math.radians(-6),4,'Y') @ Matrix.Rotation(math.radians(15),4,'X')
N=700
raw=[base(TH0+(TH1-TH0)*i/N) for i in range(N+1)]
step=(raw[-1]-raw[-2]); L=step.length; t0=step.normalized(); t1=Vector((1,0.7,0.16)).normalized()
M=int(9/L); cur=raw[N].copy()
for k in range(1,M+1):
    q=min(1,k/(M*0.4)); q=q*q*(3-2*q); cur=cur+(t0.lerp(t1,q)).normalized()*L; raw.append(cur.copy())
N=len(raw)-1; pts=[ROT@v+C for v in raw]; axis=(ROT@Vector((0,0,1))).normalized()
prof=[]; K=6
for i in range(K+1): prof.append((-RW/2+RW*i/K, TH/2, i/K, 0))
for i in range(1,4):
    a=math.pi/2-math.pi*i/4; prof.append((RW/2+TH/2*math.cos(a), TH/2*math.sin(a),1,2))
for i in range(K+1): prof.append((RW/2-RW*i/K, -TH/2, 1-i/K, 1))
for i in range(1,4):
    a=-math.pi/2-math.pi*i/4; prof.append((-RW/2+TH/2*math.cos(a), TH/2*math.sin(a),0,2))
P=len(prof); rb=bmesh.new(); uvl=rb.loops.layers.uv.new("UVMap"); fl=rb.loops.layers.uv.new("flag")
S=[0]
for i in range(1,N+1): S.append(S[-1]+(pts[i]-pts[i-1]).length)
rings=[]
for i in range(N+1):
    t=(pts[min(i+1,N)]-pts[max(i-1,0)]).normalized(); n=t.cross(axis).normalized(); wd=n.cross(t).normalized()
    if wd.dot(axis)<0: wd=-wd
    rings.append([rb.verts.new(pts[i]+wd*w+n*tt) for (w,tt,v,f) in prof])
RIBIDX=[int(v) for v in os.environ.get('RIBIDX','').split(',') if v]
for i in range(int(os.environ.get('RIBSKIP','0')),N):
    if RIBIDX and os.environ.get('RIBPART') and ((os.environ['RIBPART']=='back') != (RIBIDX[0]<=i<RIBIDX[1])): continue
    for j in range(P):
        j2=(j+1)%P; f=rb.faces.new((rings[i][j],rings[i+1][j],rings[i+1][j2],rings[i][j2])); f.smooth=True
        face=prof[j][3] if prof[j][3]==prof[j2][3] else 2
        for l,(ii,jj) in zip(f.loops,((i,j),(i+1,j),(i+1,j2),(i,j2))):
            u=S[ii]/TILE; 
            if face==1: u=-u
            l[uvl].uv=(u,prof[jj][2]); l[fl].uv=(1.0 if face!=2 else 0.0, 1.0 if face==1 else 0.0)
ribbon_hide=os.environ.get('NORIB')
RIBPART=os.environ.get('RIBPART','')
if RIBPART:
  if not RIBIDX:
    bmesh.ops.bisect_plane(rb,geom=rb.verts[:]+rb.edges[:]+rb.faces[:],plane_co=C+Vector((0,float(os.environ.get('RIBCUT','0')),0)),plane_no=Vector((0,1,0)),clear_outer=(RIBPART=='front'),clear_inner=(RIBPART=='back'))
  char.hide_render=True; visor.hide_render=True
rb.normal_update(); rm=bpy.data.meshes.new("ribbon"); rb.to_mesh(rm); ribbon=link(bpy.data.objects.new("ribbon",rm))
# ---------------- materials ----------------
def newmat(n):
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear()
    o=nt.nodes.new("ShaderNodeOutputMaterial"); p=nt.nodes.new("ShaderNodeBsdfPrincipled"); nt.links.new(p.outputs[0],o.inputs[0]); return m,nt,p
def mix(nt,fac,a,b,blend='MIX'):
    n=nt.nodes.new("ShaderNodeMix"); n.data_type='RGBA'; n.blend_type=blend
    for sock,val in ((0,fac),(6,a),(7,b)):
        if hasattr(val,'links') or hasattr(val,'node'): nt.links.new(val,n.inputs[sock])
        elif sock==0: n.inputs[0].default_value=val
        else: n.inputs[sock].default_value=val
    return n.outputs[2]
# skin
m,nt,p=newmat("skin")
def mth(op,x,y=None,z=None):
    n=nt.nodes.new("ShaderNodeMath"); n.operation=op
    for i,v in enumerate((x,y,z)):
        if v is None: continue
        if isinstance(v,(int,float)): n.inputs[i].default_value=v
        else: nt.links.new(v,n.inputs[i])
    return n.outputs[0]
tc=nt.nodes.new("ShaderNodeTexCoord"); sx=nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Object"],sx.inputs[0])
X0,Y_,Z=sx.outputs
# shirt mask angle: this line used TW, but TW was overwritten above by the ribbon tile width (3846 px with the font it was
# rendered with), so the neckline moved whenever the font changed. 0.6905 = 3846 mod 2*pi keeps the committed look.
SHIRT_A=float(os.environ.get('SHA','0.6905'))
X=mth('ADD',mth('MULTIPLY',X0,math.cos(SHIRT_A)),mth('MULTIPLY',mth('SUBTRACT',Y_,0.15),math.sin(SHIRT_A)))
neck=mth('ADD',mth('MULTIPLY',mth('MULTIPLY',X,X),0.30),SH_Z-0.45)
strap=mth('ADD',mth('MULTIPLY',mth('MAXIMUM',mth('SUBTRACT',SH_Z-0.2,Z),0),0.25),1.9)
d=mth('MINIMUM',mth('SUBTRACT',neck,Z),mth('SUBTRACT',strap,mth('ABSOLUTE',X)))
st=nt.nodes.new("ShaderNodeMapRange"); st.interpolation_type='SMOOTHSTEP'; nt.links.new(d,st.inputs[0]); st.inputs[1].default_value=-0.012; st.inputs[2].default_value=0.012
hem=nt.nodes.new("ShaderNodeMapRange"); hem.interpolation_type='SMOOTHSTEP'; nt.links.new(d,hem.inputs[0]); hem.inputs[1].default_value=0.0; hem.inputs[2].default_value=0.07; hem.inputs[3].default_value=1; hem.inputs[4].default_value=0
SHIRT=st.outputs[0]
lw=nt.nodes.new("ShaderNodeLayerWeight"); lw.inputs[0].default_value=0.27
cloth=mix(nt,hem.outputs[0],(0.15,0.23,0.29,1),(0.75,0.85,0.9,1))
base_c=mix(nt,SHIRT,(0.002,0.012,0.022,1),cloth)
rim=mix(nt,lw.outputs[1],(0,0.004,0.008,1),(0.16,0.50,0.70,1))
rimk=mix(nt,SHIRT,rim,mix(nt,lw.outputs[1],(0.02,0.035,0.05,1),(0.35,0.50,0.60,1)))
nt.links.new(base_c,p.inputs["Base Color"]); nt.links.new(rimk,p.inputs["Emission Color"]); p.inputs["Emission Strength"].default_value=0.42
rg=nt.nodes.new("ShaderNodeMapRange"); nt.links.new(SHIRT,rg.inputs[0]); rg.inputs[3].default_value=0.42; rg.inputs[4].default_value=0.6
nt.links.new(rg.outputs[0],p.inputs["Roughness"]); p.inputs["Coat Weight"].default_value=0.12; p.inputs["Coat Roughness"].default_value=0.3
char.data.materials.append(m)
skin_m=m
# mirror fins: dark glossy glass faces (1) and bright polished edges (2)
for idx,(bc,rough,em,ems) in enumerate((((0.004,0.018,0.03,1),float(os.environ.get('FROUGH','0.42')),(0.10,0.32,0.45,1),float(os.environ.get('FEM','0.35'))),((0.05,0.12,0.16,1),0.08,(0.55,0.75,0.85,1),float(os.environ.get('EEM','0.7'))))):
    m,nt,p=newmat("fin%d"%idx)
    lw=nt.nodes.new("ShaderNodeLayerWeight"); lw.inputs[0].default_value=0.35
    e=mix(nt,lw.outputs[1],(0,0.004,0.008,1),em)
    p.inputs["Base Color"].default_value=bc; p.inputs["Metallic"].default_value=float(os.environ.get('FMET','0.0'))
    p.inputs["Roughness"].default_value=rough; p.inputs["Coat Weight"].default_value=1.0; p.inputs["Coat Roughness"].default_value=0.04
    tc_=nt.nodes.new("ShaderNodeTexCoord"); dp=nt.nodes.new("ShaderNodeVectorMath"); dp.operation='DOT_PRODUCT'
    nt.links.new(tc_.outputs["Object"],dp.inputs[0]); dp.inputs[1].default_value=tuple(FN)
    sz=nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(tc_.outputs["Object"],sz.inputs[0])
    def M(op,a_,b_):
        n_=nt.nodes.new("ShaderNodeMath"); n_.operation=op
        for i_,v_ in enumerate((a_,b_)):
            if isinstance(v_,(int,float)): n_.inputs[i_].default_value=v_
            else: nt.links.new(v_,n_.inputs[i_])
        return n_.outputs[0]
    fade=M('EXPONENT',M('MULTIPLY',M('SUBTRACT',dp.outputs["Value"],S0),-float(os.environ.get('GLD','3.2'))),0)
    zb=M('EXPONENT',M('MULTIPLY',M('POWER',M('SUBTRACT',sz.outputs[2],VZ),2.0),-float(os.environ.get('GLZ','18'))),0)
    gl=M('MULTIPLY',M('MULTIPLY',fade,zb),float(os.environ.get('GLS','1.0')))
    e2=mix(nt,M('MINIMUM',gl,1.0),e,(1.0,0.22,0.02,1))
    nt.links.new(e2,p.inputs["Emission Color"])
    st_=M('ADD',ems,M('MULTIPLY',gl,float(os.environ.get('GLE','2.5'))))
    nt.links.new(st_,p.inputs["Emission Strength"])
    char.data.materials.append(m)
# visor
m,nt,p=newmat("visor")
tex=nt.nodes.new("ShaderNodeTexImage"); tex.image=bpy.data.images.load(OUT+"/visor.png"); tex.image.colorspace_settings.name='Non-Color'; tex.extension='CLIP'
uv=nt.nodes.new("ShaderNodeUVMap"); uv.uv_map="UVMap"; nt.links.new(uv.outputs[0],tex.inputs[0])
vs_=nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(uv.outputs[0],vs_.inputs[0])
pp=nt.nodes.new("ShaderNodeMath"); pp.operation='PINGPONG'; nt.links.new(vs_.outputs[1],pp.inputs[0]); pp.inputs[1].default_value=0.5
eg=nt.nodes.new("ShaderNodeMapRange"); eg.interpolation_type='SMOOTHSTEP'; nt.links.new(pp.outputs[0],eg.inputs[0]); eg.inputs[1].default_value=0.02; eg.inputs[2].default_value=0.13; eg.inputs[3].default_value=1; eg.inputs[4].default_value=0
bandc=mix(nt,eg.outputs[0],(1.0,0.23,0.02,1),(3.2,1.5,0.55,1))
col=mix(nt,tex.outputs[0],bandc,(0.34,0.02,0.0,1))
p.inputs["Base Color"].default_value=(0.25,0.03,0,1); nt.links.new(col,p.inputs["Emission Color"]); p.inputs["Emission Strength"].default_value=1.0; p.inputs["Roughness"].default_value=0.45
visor.data.materials.append(m)
# ribbon
m,nt,p=newmat("rib")
tex=nt.nodes.new("ShaderNodeTexImage"); tex.image=bpy.data.images.load(OUT+"/tile.png"); tex.image.colorspace_settings.name='Non-Color'
uv=nt.nodes.new("ShaderNodeUVMap"); uv.uv_map="UVMap"; nt.links.new(uv.outputs[0],tex.inputs[0])
fu=nt.nodes.new("ShaderNodeUVMap"); fu.uv_map="flag"; sep=nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(fu.outputs[0],sep.inputs[0])
mul=nt.nodes.new("ShaderNodeMath"); mul.operation='MULTIPLY'; nt.links.new(tex.outputs[0],mul.inputs[0]); nt.links.new(sep.outputs[0],mul.inputs[1])
tf=nt.nodes.new("ShaderNodeMath"); tf.operation='MULTIPLY'; nt.links.new(mul.outputs[0],tf.inputs[0]); tf.inputs[1].default_value=0.85
# soft vertical gradient across the band (brighter edges, like frosted glass)
suv=nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(uv.outputs[0],suv.inputs[0])
edge=nt.nodes.new("ShaderNodeMath"); edge.operation='PINGPONG'; nt.links.new(suv.outputs[1],edge.inputs[0]); edge.inputs[1].default_value=0.5
er=nt.nodes.new("ShaderNodeMapRange"); nt.links.new(edge.outputs[0],er.inputs[0]); er.inputs[1].default_value=0.0; er.inputs[2].default_value=0.30; er.inputs[3].default_value=1; er.inputs[4].default_value=0
er.interpolation_type='SMOOTHSTEP'
band=mix(nt,er.outputs[0],(1.0,0.25,0.025,1),(1.0,0.50,0.18,1))
inner=mix(nt,sep.outputs[1],band,(0.75,0.13,0.01,1))
colt=mix(nt,tf.outputs[0],inner,(1,0.97,0.93,1))
dkb=mix(nt,1.0,colt,(0.45,0.45,0.45,1),"MULTIPLY"); nt.links.new(dkb,p.inputs["Base Color"]); nt.links.new(colt,p.inputs["Emission Color"]); p.inputs["Emission Strength"].default_value=0.62
p.inputs["Roughness"].default_value=0.32; p.inputs["Coat Weight"].default_value=0.4; p.inputs["Coat Roughness"].default_value=0.12
ribbon.data.materials.append(m); ribbon.hide_render=bool(ribbon_hide)
# ---------------- camera / light ----------------
cam=bpy.data.cameras.new("c"); cam.lens=float(os.environ.get('LENS','252')); cam.sensor_width=36; cam.clip_end=1000
co=link(bpy.data.objects.new("c",cam)); sc.camera=co
target=Vector((float(os.environ.get('TX','0.15')),0,EYEZ-float(os.environ.get('TZ','1.0')))); co.location=target+Vector((0,-46,-4.5))
co.rotation_euler=(target-co.location).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True
bg=w.node_tree.nodes["Background"]; bg.inputs[0].default_value=(0.9,0.93,1,1); bg.inputs[1].default_value=0.07
def area(loc,e,size,col=(1,1,1),tgt=None):
    l=bpy.data.lights.new("a",'AREA'); l.energy=e; l.size=size; l.color=col
    ob=link(bpy.data.objects.new("a",l)); ob.location=loc
    ob.rotation_euler=((tgt or Vector((0,0,EYEZ-0.5)))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-9,-10,EYEZ+5),200,8,(0.75,0.9,1))        # cool key, front-left above
area((9,8,EYEZ+2),2200,6,(1,1,1))                # white rim from behind-right
area((-10,7,EYEZ-1),1000,6,(0.8,0.92,1))         # rim from behind-left
area((4,-8,EYEZ-7),260,8,(1,0.55,0.25))
pl=bpy.data.lights.new('p','POINT'); pl.energy=35; pl.color=(1,0.2,0.03); pl.shadow_soft_size=0.3; po=link(bpy.data.objects.new('p',pl)); po.matrix_world=POSE@Matrix.Translation(Vector((0,HF-0.4,EYEZ-0.02)))          # visor glow on the upper cheeks only (was 95 at EYEZ-0.25: lit nostrils + lips from below)
if os.environ.get('RIBJSON'):
    # xuat duong chay cua ruy bang tren man hinh (khung CW x CH) de web ve chu chay: [xDuoi,yDuoi,xTren,yTren,u,mat]
    import json
    from bpy_extras.object_utils import world_to_camera_view
    sc.render.resolution_x=CW; sc.render.resolution_y=CH; bpy.context.view_layer.update()
    camp=co.matrix_world.translation; rows=[]
    def scr(v):
        q=world_to_camera_view(sc,co,v); return (round(q.x*CW,2), round((1-q.y)*CH,2))
    for i in range(N+1):
        t=(pts[min(i+1,N)]-pts[max(i-1,0)]).normalized(); n=t.cross(axis).normalized(); wd=n.cross(t).normalized()
        if wd.dot(axis)<0: wd=-wd
        a_=scr(pts[i]-wd*RW/2); b_=scr(pts[i]+wd*RW/2)
        rows.append([a_[0],a_[1],b_[0],b_[1],round(S[i]/TILE,5),0 if n.dot(camp-pts[i])>0 else 1])
    json.dump({"w":CW,"h":CH,"tileW":TW,"tileH":H,"rings":rows},open(os.environ['RIBJSON'],'w'))
    print("RIBJSON",len(rows)); sys.exit(0)
sc.render.engine='CYCLES'; sc.cycles.samples=SAMPLES; sc.cycles.use_denoising=True
sc.render.film_transparent=True; sc.render.resolution_x=int(CW*SCALE); sc.render.resolution_y=int(CH*SCALE)
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'
sc.render.filepath=OUT+"/"+NAME+".png"; bpy.ops.render.render(write_still=True)
