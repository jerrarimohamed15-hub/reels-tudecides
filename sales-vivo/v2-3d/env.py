import bpy,math,random,numpy as np
from scipy.ndimage import map_coordinates
import mats as M
_rs=np.random.RandomState(3);_G=_rs.rand(64,64,64)
def fbm(p,oc=5,lac=2.03,g=.5):
    p=np.asarray(p,float);o=np.zeros(p.shape[:-1]);a=1;t=0
    for i in range(oc):o+=a*map_coordinates(_G,np.moveaxis(p%64,-1,0),order=1,mode='grid-wrap');t+=a;a*=g;p=p*lac+7.3
    return o/t
def link(name,v,f,mat,smooth=False,mi=None):
    me=bpy.data.meshes.new(name);me.from_pydata(v if isinstance(v,list) else v.tolist(),[],f if isinstance(f,list) else f.tolist())
    for m in (mat if isinstance(mat,list) else [mat]):me.materials.append(m)
    if mi is not None:me.polygons.foreach_set('material_index',mi)
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);return o
class B:
    def __init__(s):s.v=[];s.f=[];s.m=[]
    def box(s,a,b,m=0):
        i=len(s.v);x,y,z=a;X,Y,Z=b;s.v+=[(x,y,z),(X,y,z),(X,Y,z),(x,Y,z),(x,y,Z),(X,y,Z),(X,Y,Z),(x,Y,Z)]
        s.f+=[[i+k for k in q] for q in((0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7))];s.m+=[m]*6
    def poly(s,p,m=0):i=len(s.v);s.v+=p;s.f.append(list(range(i,i+len(p))));s.m.append(m)
    def cyl(s,x,y,z0,z1,r0,r1,m=0,k=16):
        i=len(s.v)
        for z,r in((z0,r0),(z1,r1)):s.v+=[(x+r*math.cos(a*2*math.pi/k),y+r*math.sin(a*2*math.pi/k),z) for a in range(k)]
        for a in range(k):b=(a+1)%k;s.f.append([i+a,i+b,i+k+b,i+k+a]);s.m.append(m)
        s.f.append([i+k+a for a in range(k)]);s.m.append(m)
    def ribs(s,p0,p1,w,n,r,m=0,k=6):
        """half-round tiles: from eave point p0 to ridge p1 (vectors), stepping along w"""
        p0,p1,w=map(np.array,(p0,p1,w));up=np.cross(w,p1-p0);up=up/np.linalg.norm(up);up=up if up[2]>0 else -up;W=w/np.linalg.norm(w)
        for j in range(n):
            c=w*(j+.5)/n;L=5
            for q in range(L):
                a=p0+(p1-p0)*q/L+c+up*.012*0;b=p0+(p1-p0)*(q+1.12)/L+c;i=len(s.v)
                for P,rr,li in((a,r*1.08,.035),(b,r*.9,.0)):
                    s.v+=[tuple(P+W*rr*math.cos(t*math.pi/k)+up*(rr*math.sin(t*math.pi/k)+li)) for t in range(k+1)]
                for t in range(k):s.f.append([i+t,i+t+1,i+k+2+t,i+k+1+t]);s.m.append(m)
                s.f.append([i+t for t in range(k+1)]);s.m.append(m)
    def make(s,name,mats,bevel=0):
        o=link(name,s.v,s.f,mats,mi=s.m)
        if bevel:b=o.modifiers.new('b','BEVEL');b.width=bevel;b.segments=2;b.limit_method='ANGLE'
        return o
PLA=[(.55,.42,.27),(.62,.50,.36),(.42,.12,.07),(.58,.36,.16),(.5,.46,.40)]
def street(ash=0.,doors='dark',n=9,seed=2,skip=(),lit=6.):
    """street along +Y, width 2*2.3 road, walls at x=+-3.6. returns dict of buildings, doors"""
    r=random.Random(seed);pl=[M.plaster(c,ash=ash*.35) for c in PLA];ti=M.tile(ash);wd=M.wood();st=M.stone(ash=ash);out={};dm=[]
    dk=M.plain((.012,.008,.006),.9,'dark')
    link('road',[(-2.4,-8,0),(2.4,-8,0),(2.4,70,0),(-2.4,70,0)],[[0,1,2,3]],M.paving(ash))
    for s in(-1,1):
        cb=B();y=-8
        while y<50:
            L=r.uniform(.9,1.9);cb.box((min(s*2.35,s*3.8),y,-.1),(max(s*2.35,s*3.8),y+L-.02,.27+r.uniform(-.02,.02)));y+=L
        cb.make('curb',[st],.035);y=-6.5
        for i in range(n):
            L=r.uniform(4.2,6.4);h=r.uniform(3.7,5.9);b=B();X=s*3.7;D=s*5.5;t=.42
            d0=y+r.uniform(.7,1.4);d1=d0+1.35;dh=2.55
            def bx(ya,yb,za,zb,xa=0,xb=t,m=0):b.box((min(X+s*xa,X+s*xb),ya,za),(max(X+s*xa,X+s*xb),yb,zb),m)
            wy=d1+.7;ww=.75;wz=2.5 if h<4.6 else 3.1
            bx(y,d0,0,h);bx(d0,d1,dh,h);
            if wy+ww<y+L-.3:bx(d1,wy,0,h);bx(wy,wy+ww,0,wz);bx(wy,wy+ww,wz+.75,h);bx(wy+ww,y+L,0,h);bx(wy-.05,wy+ww+.05,wz-.07,wz,-.06,.1,2);bx(wy,wy+ww,wz,wz+.75,.34,.36,3)
            else:bx(d1,y+L,0,h)
            bx(y,y+L,0,h,t+1.2,5.3);bx(y,y+.1,0,h,t,5.3);bx(y+L-.1,y+L,0,h,t,5.3)
            bx(d0-.16,d0,.27,dh+.02,-.05,.2,2);bx(d1,d1+.16,.27,dh+.02,-.05,.2,2);bx(d0-.25,d1+.25,dh,dh+.2,-.08,.25,2)
            # roof
            e=(X-s*.75,y-.12,h-.12);p=(X+s*3.2,y-.12,h+1.35);nn=int((L+.24)/.24)
            b.poly([e,(e[0],y+L+.12,e[2]),(p[0],y+L+.12,p[2]),p],1);b.poly([(e[0],e[1],e[2]-.09),(e[0],y+L+.12,e[2]-.09),(p[0],y+L+.12,p[2]-.09),(p[0],p[1],p[2]-.09)],2)
            b.ribs(e,p,(0,L+.24,0),nn,.085,1)
            for k in range(int(L/.62)):yy=y+.2+k*.62;b.poly([(e[0]+s*.05,yy,e[2]-.12),(e[0]+s*.05,yy+.1,e[2]-.12),(X+s*.1,yy+.1,h+.13),(X+s*.1,yy,h+.13)],2);b.box((min(e[0]+s*.03,X),yy,h-.23),(max(e[0]+s*.03,X),yy+.1,h-.12),2)
            o=b.make(f'bld',[pl[r.randrange(5)],ti,wd,dk],.012);out[(i,s)]=(o,y,L,h)
            em=M.emit((1,.36,.09,1),lit if doors=='lit' else 0.,f'door{i}{s}') if doors=='lit' else dk
            q=link('dp',[(X+s*1.3,d0-.4,0),(X+s*1.3,d1+.4,0),(X+s*1.3,d1+.4,2.9),(X+s*1.3,d0-.4,2.9)],[[0,1,2,3]],em);dm.append((em,i,s))
            if r.random()<.55:
                for k in range(r.randint(1,3)):amphora(X-s*(.3+r.random()*.12),d1+.45+k*.38,.27,r.uniform(.6,.85),st if ash else AM())
            y+=L+(.0 if r.random()<.8 else 1.1)
    # stepping stones
    b=B()
    for yy in(7.4,17):
        for k in(-1,0,1):b.box((k*1.35-.42,yy,-.05),(k*1.35+.42,yy+.75,.24))
    b.make('step',[st],.07);return out,dm
_am=None
def AM():
    global _am
    try:_am.name
    except Exception:_am=M.stone((.42,.17,.09))
    return _am
def amphora(x,y,z,h,mat):
    pr=[(.02,0),(.05,.03),(.13,.2),(.2,.45),(.21,.6),(.16,.74),(.07,.82),(.055,.93),(.085,1.)];k=20;v=[];f=[]
    for r,q in pr:v+=[(x+r*h*math.cos(a*2*math.pi/k),y+r*h*math.sin(a*2*math.pi/k),z+q*h) for a in range(k)]
    for j in range(len(pr)-1):
        for a in range(k):b=(a+1)%k;f.append([j*k+a,j*k+b,(j+1)*k+b,(j+1)*k+a])
    link('amp',v,f,mat,True)
def volcano(cx=0,cy=300,R=300,Ht=135,mat=None,z=-6):
    na,nr=700,260;a=np.linspace(0,2*np.pi,na,endpoint=False);r=np.linspace(.0,1,nr);A,RR=np.meshgrid(a,r)
    x=np.cos(A)*RR;y=np.sin(A)*RR;P=np.stack([x*9+20,y*9+20,np.zeros_like(x)+3],-1);n1=fbm(P,6);gl=fbm(np.stack([np.cos(A)*5+20,np.sin(A)*5+20,RR*1.3],-1),5);gu=1-np.abs(gl-.5)*7;gu=np.clip(gu,0,1)
    pf=np.where(RR<.075,.86+.14*(RR/.075)**2,np.clip(1-(RR-.075)/.925,0,1)**1.9);Z=pf*Ht+(n1-.5)*Ht*.16*np.clip(RR*5,0,1)*(1-RR*.4)-gu*Ht*.05*np.clip(RR*6,0,1)*(1-RR)
    v=np.stack([x*R,y*R,Z],-1).reshape(-1,3);i=np.arange((nr-1)*na).reshape(nr-1,na);j=np.roll(i,-1,1);f=np.stack([i,j,j+na,i+na],-1).reshape(-1,4)
    o=link('ves',v,f,mat,True);o.location=(cx,cy,z)
    lv=np.zeros_like(RR);rs=np.random.RandomState(5)
    for a0,Ln in((-1.57,.42),(-1.95,.3),(-1.2,.36),(-2.45,.26),(-.75,.3),(-1.75,.2),(-1.42,.24)):
        w=a0+.16*np.sin(RR*38+a0*9)*np.clip(RR*4,0,1)+.09*np.sin(RR*91+a0*5)*RR*2;d=np.abs((A-w+np.pi)%(2*np.pi)-np.pi)*RR;wd=.0042+.004*np.clip(1-RR/Ln,0,1);lv=np.maximum(lv,np.exp(-(d/wd)**2)*(RR<Ln)*np.clip((Ln-RR)*9,0,1)*(RR>.06))
    lv=np.maximum(lv,(RR<.072)*1.);at=o.data.attributes.new('lava','FLOAT','POINT');at.data.foreach_set('value',lv.ravel().astype(np.float32));o['top']=Ht+z;return o
def puffs(mat,k=4,sub=5):
    out=[]
    for s in range(k):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub+1,radius=1);o=bpy.context.object;me=o.data;c=np.zeros(len(me.vertices)*3);me.vertices.foreach_get('co',c);c=c.reshape(-1,3)
        a=np.abs(fbm(c*1.5+s*9+20,2)-.5)*2;b=np.abs(fbm(c*3.6+s*5+30,3)-.5)*2;d=.62+.75*(1-a)*.5+.42*(1-b)*.5-.1;c=c*d[:,None]
        me.vertices.foreach_set('co',c.ravel());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.materials.append(mat);me.update();o.location=(0,0,-9999);o.hide_render=True;out.append(me)
    return out
class Plume:
    def __init__(s,x,y,z,ht,me,n=150,wide=1.,rb=9.,seed=1):
        s.p=(x,y,z,ht,wide,rb);rs=np.random.RandomState(seed);s.r=rs.rand(n,8);s.o=[]
        for i in range(n):o=bpy.data.objects.new('pf',me[i%len(me)]);bpy.context.collection.objects.link(o);o.rotation_euler=s.r[i,5:8]*6.28;s.o.append(o)
    def set(s,t,grow=1.,speed=.03):
        x,y,z,ht,wide,rb=s.p;n=len(s.o)
        for i,o in enumerate(s.o):
            r=s.r[i];ph=(i/n+t*speed)%1;q=ph*grow;top=max(0,min(1,(q-.52)/.42));top=top*top*(3-2*top);w=(rb*.45+q*rb*2.3)*(1-top)+top*ht*.95*wide;a=r[0]*6.283;R=math.sqrt(r[1])*w
            o.location=(x+math.cos(a)*R,y+math.sin(a)*R*.8,z+ht*q**.8*(1-.25*top)+top*r[2]*ht*.12);e=max(0,1-(1-ph)*9);k=(rb*.5+q*ht*.115)*(.6+.8*r[3]+top*(.55-.35*r[3]))*(1+.35*top)*min(1,ph*14+.2)*(1-e*e);o.location.z+=e*ht*.35+top*ht*(.1-.02*r[2]);o.scale=(k,k,k*.9);o.rotation_euler[2]=r[7]*6.28+t*.12*(r[4]-.5)
class Flow:
    """pyroclastic current rolling down the near flank"""
    def __init__(s,cy,Ht,R,z,me,n=230,seed=4):
        rs=np.random.RandomState(seed);s.r=rs.rand(n,8);s.o=[];s.p=(cy,Ht,R,z)
        for i in range(n):o=bpy.data.objects.new('fl',me[i%len(me)]);bpy.context.collection.objects.link(o);o.rotation_euler=s.r[i,5:8]*6.28;s.o.append(o)
    def set(s,t,k):
        cy,Ht,R,z=s.p
        for i,o in enumerate(s.o):
            r=s.r[i];q=(.07+.8*r[0]**.75*k);a=-math.pi/2+(r[1]-.5)*2.1;h=max(0,1-(q-.075)/.925)**1.9*Ht;sz=(5+q*34)*(.6+.8*r[2])*min(1,k*4)
            o.location=(math.cos(a)*q*R,cy+math.sin(a)*q*R,z+h+sz*.45*r[3]+math.sin(t*2+i)*.6);o.scale=(sz,sz,sz*.85);o.rotation_euler[0]=r[5]*6.28-t*(.5+r[4]*.6)
def city(seed=1,y0=22,y1=190,z=-9,lit=0.,ash=0.,cream=None,spread=.62):
    r=random.Random(seed);pl=[M.plaster(c,bh=-30) for c in PLA];ti=M.tile(ash);dk=M.emit((1,.34,.08,1),lit,'win') if lit else M.plain((.02,.012,.01),.9);b=B();T=B();y=y0
    while y<y1:
        w=8+y*.02;x=-(16+y*spread)
        while x<16+y*spread:
            a=r.uniform(5,9);d=r.uniform(5,8);h=r.uniform(3,6);x0=x;Y=y+r.uniform(-1.5,1.5);Z=z-.0
            if r.random()<.045:
                a,d,h=11,15,6
                b.box((x0-.8,Y-.8,Z),(x0+a+.8,Y+d+.8,Z+1.6),4);b.box((x0+2,Y+3,Z+1.6),(x0+a-2,Y+d-2,Z+1.6+h),4)
                for q in range(6):b.cyl(x0+.7+q*(a-1.4)/5,Y+.5,Z+1.6,Z+1.6+h,.42,.34,4,12)
                for q in range(1,6):
                    for xx in(x0+.7,x0+a-.7):b.cyl(xx,Y+.5+q*2.6,Z+1.6,Z+1.6+h,.42,.34,4,8)
                H=Z+1.6+h;b.box((x0,Y-.2,H),(x0+a,Y+d,H+.8),4);m=(x0+a/2)
                b.poly([(x0-.3,Y-.3,H+.8),(x0+a+.3,Y-.3,H+.8),(m,Y-.3,H+3)],4)
                for q in(-1,1):e=m+q*(a/2+.4);b.poly([(e,Y-.4,H+.75),(e,Y+d,H+.75),(m,Y+d,H+3.05),(m,Y-.4,H+3.05)],5)
                x+=a+5;continue
            mi=r.randrange(4);b.box((x0,Y,Z-3),(x0+a,Y+d,Z+h),mi);H=Z+h;m=Y+d/2;ov=.5
            for q in(-1,1):
                e=m+q*(d/2+ov);b.poly([(x0-ov,e,H-.1),(x0+a+ov,e,H-.1),(x0+a+ov,m,H+1.7),(x0-ov,m,H+1.7)],5)
                if q<0 and y<75:b.ribs((x0-ov,e,H-.08),(x0-ov,m,H+1.72),(a+2*ov,0,0),int((a+1)/.42),.13,5,4)
            for xx in(x0,x0+a):b.poly([(xx,Y,H),(xx,Y+d,H),(xx,m,H+1.6)],mi)
            for q in range(int(a//2.2)):
                if r.random()<.6:xx=x0+.8+q*2.2;zz=Z+h*.5;b.box((xx,Y-.03,zz),(xx+.6,Y+.05,zz+.95),6)
            x+=a+r.choice([.1,.3,2.2])
        y+=9+y*.03
    o=b.make('city',pl[:4]+[M.stone((.6,.55,.47)),ti,dk]);g=M.stone((.12,.1,.08) if not cream else cream);link('gnd',[(-500,-5,z-.05),(500,-5,z-.05),(500,420,z-.05),(-500,420,z-.05)],[[0,1,2,3]],g);return o
def sky(top,mid,hor,cloud=0.,ccol=(.1,.05,.05),st=1.,zh=.25):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;t=w.node_tree;t.nodes.clear();n=M.N(t);v=n('ShaderNodeTexCoord').outputs['Generated'];z=n('ShaderNodeSeparateXYZ',{'Vector':v}).outputs[2]
    c=M.ramp(n,M.rng(n,z,-.02,.75),[(0,hor),(zh,mid),(1,top)])
    if cloud:c=M.mixc(n,M.rng(n,M.noise(n,n('ShaderNodeMapping',{'Vector':v,'Scale':(1.3,1.3,3.4)}).outputs[0],2.1,9,.62),.47,.72,0.,cloud),c,ccol)
    bg=n('ShaderNodeBackground',{'Color':c,'Strength':st}).outputs[0];n('ShaderNodeOutputWorld',{'Surface':bg});return w
def light(kind,loc,e,col=(1,1,1),size=1.,rot=(0,0,0),r=None):
    l=bpy.data.lights.new('l',kind);l.energy=e;l.color=col
    if kind=='SUN':l.angle=size
    elif kind=='AREA':l.size=size
    else:l.shadow_soft_size=size
    o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=rot;bpy.context.collection.objects.link(o);return o
def camera(loc,look,lens=30):
    c=bpy.data.cameras.new('c');c.sensor_fit='VERTICAL';c.sensor_height=36;c.lens=lens;c.clip_end=3000;o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);bpy.context.scene.camera=o;aim(o,loc,look);return o
def aim(o,loc,look,roll=0):
    from mathutils import Vector,Matrix
    o.location=loc;o.rotation_euler=((Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_matrix()@Matrix.Rotation(roll,3,'Z')).to_euler()
