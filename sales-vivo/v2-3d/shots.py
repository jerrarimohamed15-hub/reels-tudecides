import bpy,math,random,numpy as np
import human as H,mats as M,env as E
from mathutils import Vector
pi=math.pi;rad=math.radians
G=[(24.42,.5),(27.06,1.3),(44.5,.7),(57.4,.3),(63.8,.6)]
T=lambda t:t+sum(g for a,g in G if t>=a)
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(max(0,min(1,(x-a)/(b-a))))
eo=lambda x:1-(1-max(0,min(1,x)))**3
lp=lambda a,b,t:a+(b-a)*t
CL={'red':(.42,.018,.012),'ochre':(.6,.36,.10),'white':(.62,.57,.48),'green':(.16,.26,.2),'blue':(.09,.14,.24),'brown':(.22,.11,.06),'cream':(.55,.46,.33)}
def EYE():
    n='eyew'
    return bpy.data.materials.get(n) or M.plain((.55,.52,.48),.15,n)
def ppl(kind,col,long=False,hair=None,sk=(.42,.22,.14),sub=1):
    a,o,J=H.human(kind,dict(skin=M.skin(sk),cloth=M.cloth(CL[col]),hair=M.hair(),eye=EYE(),belt=M.plain((.09,.045,.02))),long=long,hair=hair,sub=sub);a['J']=1;return a
STAND=dict(legL=.04,legR=-.04,outL=.1,outR=.1,elbL=.15,elbR=.15)
def put(a,x,y,rz,p,z=0):a.location=(x,y,z);a.rotation_euler[2]=rz;H.pose(a,p)
def cushion(a):
    from mathutils import Matrix
    n=30;V=[];F=[]
    for sg in(1,-1):
        for i in range(n+1):
            for j in range(n+1):
                x=i/n*2-1;y=j/n*2-1;th=((1-x**4)*(1-y**4))**.55;pin=1-.07*(1-abs(x)**2)*(abs(y)**6)-.0;V.append((x*.25*(1-.10*(1-y*y)*abs(x)**4),y*.21*(1-.10*(1-x*x)*abs(y)**4),sg*th*.075+.012*math.sin(x*9+y*5)*th))
    for k in range(2):
        for i in range(n):
            for j in range(n):q=k*(n+1)**2+i*(n+1)+j;F.append([q,q+1,q+n+2,q+n+1])
    o=E.link('cus',V,F,M.cloth((.56,.44,.27)),True);bm=M.plain((.50,.38,.22));bpy.ops.mesh.primitive_torus_add(major_radius=.125,minor_radius=.006);r=bpy.context.object;r.data.materials.append(bm)
    H.reset(a);bpy.context.view_layer.update();hd=a.matrix_world@a.pose.bones['head'].head;z=a.matrix_world.translation.z+a['H']
    for q,Mx in((o,Matrix.Translation((hd.x,hd.y-.01,z+.055))@Matrix.Rotation(.12,4,'Y')),(r,Matrix.Translation((hd.x,hd.y-.005,z-.105))@Matrix.Rotation(math.pi/2,4,'X')@Matrix.Diagonal((.74,1.06,1.6,1)))):q.parent=a;q.parent_type='BONE';q.parent_bone='head';bpy.context.view_layer.update();q.matrix_world=Mx
    return o
def EXP(x):bpy.context.scene.view_settings.exposure=x
def nightsky():E.sky((.010,.006,.010),(.10,.018,.012),(.85,.17,.04),.92,(.010,.006,.008),1.)
def nightfog(d=75,mx=.7,far=.36):M.FOG.update(col=(.30,.055,.016),dist=d,start=7,max=mx,far=far,smk=.10)
def crater(e=2.6e5):return E.light('POINT',(0,285,142),e,(1,.28,.06),12)
def nightlights(k=1.):
    E.light('SUN',(0,0,0),2.6*k,(1,.34,.12),.12,(rad(-60),0,.12));E.light('SUN',(0,0,0),.55*k,(.42,.52,.95),.6,(rad(42),0,.5))
def day():
    M.FOG.update(col=(.60,.56,.50),dist=190,start=8,max=.45,far=.28,smk=.08);E.sky((.10,.22,.42),(.36,.47,.55),(.85,.70,.50),.6,(.9,.85,.78),1.)
    return E.light('SUN',(0,0,0),4.6,(1,.83,.62),.012,(rad(50),0,rad(-28)))
def ash(far=.62):
    M.FOG.update(col=(.36,.38,.42),dist=34,start=4,max=.93,far=far,smk=.4);E.sky((.10,.11,.13),(.24,.25,.28),(.42,.43,.46),.7,(.13,.13,.15),1.)
    E.light('SUN',(0,0,0),1.1,(.8,.88,1.),.7,(rad(38),0,rad(-30)))
def vista(day_=False,lava=1.,hero=True,flow=False,n=300):
    if day_:day()
    else:EXP(.6);nightfog(420,.75,.26);nightsky();nightlights(1.);
    v=E.volcano(cy=300,R=212,z=-11,mat=M.rock(1 if day_ else 0,lava));E.city(lit=0 if day_ else 1.8,z=-10.5,y0=27,y1=108);pf=E.puffs(M.smoke((.075,.058,.054) if not day_ else (.10,.085,.08)));d=dict(v=v,pf=pf)
    if n:d['pl']=E.Plume(0,300,118,150,pf,n=n)
    if not day_:d['cr']=crater()
    if flow:d['fl']=E.Flow(300,135,212,-11,E.puffs(M.smoke((.10,.062,.05),1.6,'pyro')))
    if hero:
        a=ppl('hero','red');put(a,0,5.2,pi,STAND);d['a']=a;E.link('hill',[(-30,-6,-1.2),(30,-6,-1.2),(5,6.3,0),(-5,6.3,0)],[[0,1,2,3]],M.stone((.1,.07,.05)))
        if not day_:E.light('AREA',(2.2,8.5,3.0),420,(1,.36,.12),1.5,(rad(-70),0,rad(12)));E.light('AREA',(-3.,1.,3.6),40,(.45,.55,1),2,(rad(50),0,rad(-35)))
    return d
S={}
def shot(name,a,b,fps,res=(540,960),spp=4):
    def d(f):S[name]=dict(f=f,a=a,b=b,fps=fps,res=res,spp=spp);return f
    return d
@shot('s00',0,2.7,12)
def _():
    d=vista();c=E.camera((0,-1.6,2.5),(0,30,5.),27)
    def f(t):d['pl'].set(40+t);E.aim(c,(0,-2.2+t*.42,2.5),(0,30,5.6));H.pose(d['a'],{**STAND,'head':-.1+.02*math.sin(t*2)})
    return f
@shot('s01',2.7,6,15)
def _():
    day();E.volcano(mat=M.rock(1,0));E.street(0);h=ppl('hero','red');put(h,0,5.6,pi,STAND)
    P=[]
    for i,(k,c,l,hr,x,y,d,ph) in enumerate([('woman','ochre',1,'long',-1.7,8.6,1,0),('man','white',0,None,1.9,9.6,-1,2),('old','green',1,None,-1.0,13,-1,1),('woman','cream',1,'long',1.2,14.5,1,3),('man','blue',0,None,-1.9,17.5,1,4),('man','brown',0,None,.4,20,-1,5),('girl','white',0,'long',-1.15,8.9,1,1.5)]):
        a=ppl(k,c,l,hr,sub=0 if y>12 else 1);P.append((a,x,y,d,ph))
    c=E.camera((0,0,1.75),(0,20,2.7),26)
    def f(t):
        H.pose(h,{**STAND,'turn':.35*math.sin(t*.9-.5)})
        for a,x,y,d,ph in P:put(a,x+d*t*.42,y+t*(-.12 if d>0 else .1),pi/2*d,H.walk(ph+t*4.6))
        E.aim(c,(.12,-.25+t*.45,1.72),(0,20,2.75))
    return f
def fire(t,n):
    pass
def bakery():
    M.FOG.update(dist=0);w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.012,.008,.007,1)
    m,t=M.nt('brick');n=M.N(t);v=n('ShaderNodeNewGeometry').outputs['Position'];xz=n('ShaderNodeSeparateXYZ',{'Vector':v})
    vec=n('ShaderNodeCombineXYZ',{0:n('ShaderNodeMath',{0:xz.outputs[0],1:xz.outputs[1]},operation='ADD').outputs[0],1:xz.outputs[2]}).outputs[0];wv=n('ShaderNodeVectorMath',{0:vec,1:n('ShaderNodeVectorMath',{0:n('ShaderNodeTexNoise',{'Vector':v,'Scale':4.}).outputs[1],1:(.03,.03,0)},operation='MULTIPLY').outputs[0]},operation='ADD').outputs[0]
    b=n('ShaderNodeTexBrick',{'Vector':wv,'Scale':4.2,'Color1':(.26,.085,.042,1),'Color2':(.13,.05,.03,1),'Mortar':(.13,.105,.085,1),'Mortar Size':.022,'Mortar Smooth':.4});f=M.noise(n,v,6,5,.7)
    col=M.mixc(n,M.rng(n,f,.35,.7,0.,.75),b.outputs[0],(.03,.02,.016));h=n('ShaderNodeMath',{0:n('ShaderNodeMath',{0:b.outputs[1],1:-1.},operation='MULTIPLY').outputs[0],1:n('ShaderNodeMath',{0:f,1:.6},operation='MULTIPLY').outputs[0]},operation='ADD').outputs[0]
    M.finish(n,M.bsdf(n,Base_Color=col,Roughness=.9,Normal=M.bump(n,h,.8,.03)));br=m
    # wall with arched opening
    r=.92;cz=1.35;k=26;v=[];f=[];arc=[(r*math.cos(pi-i*pi/k),cz+r*math.sin(pi-i*pi/k)) for i in range(k+1)]
    b=E.B()
    for i in range(k):
        (x0,z0),(x1,z1)=arc[i],arc[i+1];b.poly([(x0,3,z0),(x1,3,z1),(x1,3,5),(x0,3,5)]);b.poly([(x0,3,z0),(x1,3,z1),(x1*1.12,5.2,z1),(x0*1.12,5.2,z0)])
    for s in(-1,1):b.poly([(s*r,3,-1),(s*6,3,-1),(s*6,3,5),(s*r,3,5)]);b.poly([(s*r,3,.95),(s*r,3,cz),(s*r*1.12,5.2,cz),(s*r*1.12,5.2,.95)])
    b.poly([(-r,3,-1),(r,3,-1),(r,3,.95),(-r,3,.95)]);b.poly([(-1.4,5.2,.9),(1.4,5.2,.9),(1.4,5.2,3),(-1.4,5.2,3)]);b.make('oven',[br])
    st=M.stone((.32,.27,.21));b=E.B();b.box((-1.35,2.55,.80),(1.35,5.2,.95));b.box((-6,-4,-1.2),(6,3.2,-.02));b.make('shelf',[st],.03)
    b=E.B()
    for i in range(17):
        a=pi-(i+.5)*pi/17;w=pi/17*.46;R0,R1=.93,1.27;p=lambda R,q,y:(R*math.cos(q),y,cz+R*math.sin(q));j=len(b.v);b.v+=[p(R0,a+w,2.86),p(R0,a-w,2.86),p(R1,a-w,2.86),p(R1,a+w,2.86),p(R0,a+w,3.05),p(R0,a-w,3.05),p(R1,a-w,3.05),p(R1,a+w,3.05)];b.f+=[[j+q for q in F] for F in((0,1,2,3),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0))];b.m+=[0]*5
    b.make('vous',[M.stone((.33,.13,.07))],.015)
    lm,t=M.nt('loaf');n=M.N(t);v=M.coord(n);nz=M.noise(n,v,5,6,.65);col=M.ramp(n,nz,[(.3,(.16,.055,.015)),(.5,(.42,.19,.055)),(.72,(.66,.40,.17))]);M.finish(n,M.bsdf(n,Base_Color=col,Roughness=.7,Normal=M.bump(n,M.noise(n,v,16,5),.5,.02)))
    for x,y,s,rz in((-.6,2.82,1,.2),(.02,2.76,1.06,.5),(.62,2.84,.97,.9),(-.3,3.35,.95,.1),(.36,3.3,1,.4)):
        nr,na=26,96;V=[];
        for i in range(nr+1):
            q=i/nr
            for j in range(na):
                A=j/na*2*pi;gro=abs(((A*8/(2*pi))+.5)%1-.5)*2*pi/8*q;R=.235*q;z=.125*math.sqrt(max(0,1-q**2.6))*(1-.42*math.exp(-(gro/.055)**2)*(q>.08))+.012*(E._G[int(q*20),j%64,3]-.5);V.append((R*math.cos(A),R*math.sin(A),z))
        F=[[i*na+j,(i+1)*na+j,(i+1)*na+(j+1)%na,i*na+(j+1)%na] for i in range(nr) for j in range(na)];o=E.link('loaf',V,F,lm,True);o.location=(x,y,.95);o.scale=(s,s,s*1.15);o.rotation_euler[2]=rz
    # logs / embers
    em=M.nt('emb');m,t=em;n=M.N(t);v=M.coord(n);c=M.rng(n,M.noise(n,v,5,5,.7),.45,.65);sh=n('ShaderNodeAddShader',{0:M.bsdf(n,Base_Color=(.02,.015,.012),Roughness=.95),1:n('ShaderNodeEmission',{'Color':(1,.30,.03,1),'Strength':n('ShaderNodeMath',{0:c,1:2.2},operation='MULTIPLY').outputs[0]}).outputs[0]}).outputs[0];M.finish(n,sh)
    rr=random.Random(2)
    for i in range(16):bpy.ops.mesh.primitive_cylinder_add(radius=rr.uniform(.05,.09),depth=rr.uniform(.6,1.1),location=(rr.uniform(-.65,.65),4.2+rr.uniform(-.3,.5),1.03+rr.random()*.28),rotation=(pi/2+rr.uniform(-.3,.3),rr.uniform(-.3,.3),rr.uniform(0,3)));bpy.context.object.data.materials.append(m)
    # flames: noise-shaped emissive sheets
    fm,t=M.nt('flame');n=M.N(t);u=n('ShaderNodeTexCoord').outputs['UV'];W=n('ShaderNodeMapping',{'Vector':u,'Scale':(3.2,1.5,1)});sep=n('ShaderNodeSeparateXYZ',{'Vector':u});oi=n('ShaderNodeObjectInfo').outputs['Random']
    ns=n('ShaderNodeTexNoise',{'Vector':W.outputs[0],'W':0.,'Scale':1.7,'Detail':5.,'Roughness':.6,'Distortion':.6},noise_dimensions='4D');ns.name='NS'
    x=n('ShaderNodeMath',{0:n('ShaderNodeMath',{0:sep.outputs[0],1:.5},operation='SUBTRACT').outputs[0]},operation='ABSOLUTE').outputs[0]
    e=n('ShaderNodeMath',{0:ns.outputs[0],1:n('ShaderNodeMath',{0:sep.outputs[1],1:.62},operation='MULTIPLY').outputs[0]},operation='SUBTRACT').outputs[0];e=n('ShaderNodeMath',{0:e,1:n('ShaderNodeMath',{0:x,1:.55},operation='MULTIPLY').outputs[0]},operation='SUBTRACT').outputs[0]
    al=M.rng(n,e,.08,.28);cl=M.ramp(n,al,[(0,(1,.05,.0)),(.55,(1,.22,.02)),(1,(1,.55,.14))]);sh=n('ShaderNodeMixShader',{0:al,1:n('ShaderNodeBsdfTransparent').outputs[0],2:n('ShaderNodeEmission',{'Color':cl,'Strength':n('ShaderNodeMath',{0:al,1:2.2},operation='MULTIPLY').outputs[0]}).outputs[0]}).outputs[0];n('ShaderNodeOutputMaterial',{'Surface':sh})
    fl=[]
    for i,(x,y,w,h) in enumerate(((-.38,4.05,1.0,1.05),(.36,4.0,1.0,1.0),(0,4.35,1.5,1.3),(-.1,3.9,.8,.75))):
        bpy.ops.mesh.primitive_plane_add(size=1,location=(x,y,1.0+h/2),rotation=(pi/2,0,0));o=bpy.context.object;o.scale=(w,h,1);o.data.materials.append(fm);fl.append(o)
    L=E.light('POINT',(0,3.7,1.6),60,(1,.55,.27),.35);L2=E.light('AREA',(0,2.2,1.7),46,(1,.52,.25),1.2,(rad(90),0,0));E.light('AREA',(-2.5,-1.5,3.5),26,(1,.62,.36),2,(rad(48),0,rad(-35)))
    ma=E.AM()
    for x,y,h in((-1.75,2.65,1.05),(-2.15,2.35,.85),(1.8,2.62,1.),(1.6,2.2,.6)):E.amphora(x,y,-.02,h,ma)
    def f(t):
        k=1+.13*math.sin(t*13)*math.sin(t*7.7)+.07*math.sin(t*23);L.data.energy=70*k;L2.data.energy=20*k
        ns.inputs['W'].default_value=t*1.5;W.inputs['Location'].default_value=(0,-t*2.3,0)
    f.nodes=[(ns.inputs['W'],),(W.inputs['Location'],)];return f
@shot('s02',6,8.1,15)
def _():
    g=bakery();c=E.camera((0,-.9,1.5),(0,3,1.35),30)
    def f(t):g(t);E.aim(c,(.15-.05*t,-.9+.32*t,1.45+.05*math.sin(t*1.3)),(0,3,1.32),.10*(1-eo(t/1.5)))
    f.nodes=g.nodes;return f
@shot('s03',8.1,9.8,15)
def _():
    g=bakery();c=E.camera((0,1.2,1.4),(0,3,1.1),34)
    def f(t):g(t+2);E.aim(c,(-.25+.16*t,1.05+.12*t,1.52),(0,3.0,1.13))
    f.nodes=g.nodes;return f
@shot('s08',24.45,27.07,15)
def _():
    d=vista(True,0.,False);b=T(26.8)-T(24.45);c=E.camera((0,-1.6,2.5),(0,30,5.),30);la=d['v'].data.materials[0].node_tree.nodes['LAVA'].outputs[0];cr=crater(0)
    def f(t):
        e=t-b;d['pl'].set(60+t*1.0,max(.001,.03+.62*eo(e/3.2)) if e>0 else .0001,.05);
        for o in d['pl'].o:o.hide_render=e<=0
        la.default_value=ss(0,.5,e);cr.data.energy=2.2e5*ss(0,.15,e);E.aim(c,(0,-2+.1*t+.3*eo(e/.6),6.),(0,30,8.4))
    f.nodes=[(la,)];return f
@shot('s09',27.07,28.92,12)
def _():
    d=vista(hero=False,n=420);c=E.camera((0,-1.6,6),(0,30,8.4),30);d['pl'].p=(0,300,118,155,1.6,10.)
    def f(t):d['pl'].set(70+t*1.5,1.);E.aim(c,(0,-1.6+t*.5,6),(0,30,9.2))
    return f
def nstreet(lit='lit',n=130):
    EXP(.55);nightfog();nightsky();v=E.volcano(mat=M.rock(0,1.));o,dm=E.street(0,lit);p=E.Plume(0,300,118,150,E.puffs(M.smoke((.075,.058,.054))),n=n);crater();nightlights();return o,dm,p
def torch(x,y,z,e=60):return E.light('POINT',(x,y,z),e,(1,.36,.1),.3)
CR=[('woman','ochre',1,'long'),('man','white',0,None),('old','green',1,None),('man','brown',0,None),('woman','cream',1,'long'),('man','blue',0,None),('girl','white',0,'long')]
@shot('s10',28.92,31.0,12)
def _():
    _,_,p=nstreet();P=[]
    for i,(x,y,rz,q) in enumerate([(-1.35,5.6,2.6,dict(armL=2.5,elbL=.7,armR=.3,head=-.45)),(1.4,6.4,3.6,dict(armL=2.2,armR=2.5,elbL=.8,elbR=.7,head=-.3)),(-.4,9.5,3.3,dict(head=-.55,armR=.2)),(1.9,11.5,2.2,dict(armL=2.6,armR=2.4,elbL=.6,elbR=.6,lean=.3)),(-1.8,12.5,3.,dict(armR=2.4,elbR=.6,head=-.4)),(.6,15,3.1,STAND)]):
        a=ppl(*CR[i],sub=1 if y<9 else 0);P.append((a,x,y,rz,q))
    torch(-2.6,5,2.2);torch(2.6,9,2.2);c=E.camera((0,0,1.4),(0,20,3.4),26)
    def f(t):
        p.set(90+t)
        for i,(a,x,y,rz,q) in enumerate(P):put(a,x,y,rz,{**STAND,**q,'lean':q.get('lean',0)+.14*ss(.2,1.4,t)+.03*math.sin(t*5+i),'legL':.2*ss(.3,1.2,t),'kneeL':.35*ss(.3,1.2,t),'kneeR':.25*ss(.3,1.2,t),'legR':.1})
        E.aim(c,(.15,.2+t*.35,1.4),(0,20,3.9))
    return f
@shot('s11',31.0,33.14,20)
def _():
    _,_,p=nstreet();P=[];rr=random.Random(5)
    for i in range(9):
        s=1 if i%2 else -1;P.append((ppl(*CR[i%6],sub=1 if i<3 else 0),s*-rr.uniform(.2,1.6),5.6+i*1.55,s,rr.uniform(0,6),rr.uniform(1.8,2.6)))
    torch(-2.6,5,2.2);torch(2.6,9,2.2);c=E.camera((0,0,1.4),(0,20,2.9),26)
    def f(t):
        p.set(95+t)
        for a,x,y,s,ph,v in P:put(a,max(-4.6,min(4.6,x+s*v*t)),y+.5*t,pi/2*s+ .2*s,{**H.run(ph+t*10,.9)},.27*ss(2.3,2.5,abs(x+s*v*t)))
        E.aim(c,(0,.2+t*.5,1.45),(0,20,2.95))
    return f
@shot('s12',33.14,36.08,12)
def _():
    _,dm,p=nstreet();a=ppl('hero','red');torch(-2.7,3.5,2.6,38);R=E.light('AREA',(1.8,9,3.2),130,(1,.34,.1),1.4,(rad(-68),0,rad(10)));c=E.camera((0,0,1.5),(0,20,3.),26)
    em=[(m.node_tree.nodes['Emission'].inputs['Strength'],i,s) for m,i,s in dm]
    def f(t):
        p.set(100+t)
        for e,i,s in em:e.default_value=6*max(0,min(1,1.15+.16*i+(.2 if s>0 else 0)-t*1.0))
        put(a,0,5.6,pi,{**STAND,'armR':.55*ss(1.3,2,t),'elbR':.15+1.35*ss(1.3,2,t),'head':.35*ss(1.4,2.1,t),'turn':.4*math.sin(t*1.6)*(1-ss(1.2,1.6,t))});E.aim(c,(0,1.4-1.3*eo(t/3),1.55),(0,20,3.1))
    f.nodes=[(e,) for e,_,_ in em];return f
@shot('s13',36.08,39.5,15)
def _():
    B=[1.45,2.65];o,dm,p=nstreet();a=ppl('hero','red');torch(0,3.2,3.,34);rr=random.Random(3);pf=E.puffs(M.smoke((.26,.17,.12),0,'dust',1),3,4);ch=[];ti=M.tile();wd=M.wood();st=M.stone((.45,.34,.24))
    for j,s in enumerate((-1,1)):
        (ob,y,L,h)=o[(3 if s<0 else 2,s)] if (3,s) in o else list(o.values())[0]
        for i in range(70):
            q=E.B();w=rr.uniform(.12,.5)
            if i%3==0:q.box((-.06,-w*1.8,-.06),(.06,w*1.8,.06));m=wd;be=.01
            elif i%3==1:q.box((-w*.6,-w*.5,-.09),(w*.6,w*.5,.09));m=st;be=.03
            else:q.ribs((-.35,-.25,0),(.35,-.25,0),(0,.5,0),2,.085);m=ti;be=0
            x=q.make('ch',[m],be);X0=s*rr.uniform(2.75,4.);Y0=y+rr.uniform(.2,L-.2);Z0=h+rr.uniform(-.9,.9);ch.append((x,j,X0,Y0,Z0,-s*rr.uniform(.3,2.6),rr.uniform(-1,1),rr.uniform(-.5,2.4),[rr.uniform(-7,7) for _ in range(3)],rr.uniform(0,.3)))
        for i in range(44):
            x=bpy.data.objects.new('du',pf[i%3]);bpy.context.collection.objects.link(x);ch.append((x,j,s*rr.uniform(2.3,3.8),y+rr.uniform(0,L),rr.uniform(.2,h),-s*rr.uniform(.2,1.7),rr.uniform(-1.2,1.2),rr.uniform(.2,1.2),rr.uniform(.35,.95),rr.uniform(0,.35)))
        fl=E.light('POINT',(s*3.,y+L/2,h*.7),0,(1,.32,.08),.5);ch.append((fl,j,0,0,0,0,0,0,None,0))
    blds=[o[(3,-1)][0],o[(2,1)][0]];c=E.camera((0,0,1.6),(0,20,2.8),26)
    def f(t):
        p.set(105+t)
        for x,j,X,Y,Z,vx,vy,vz,k,dl in ch:
            e=t-B[j]-(dl if k is not None else 0)
            if k is None:x.data.energy=900*max(0,math.exp(-e*2.2)) if e>0 else 0;continue
            if isinstance(k,list):
                x.hide_render=e<-.02;e=max(0,e);z=Z+vz*e-4.9*e*e;tf=(vz+math.sqrt(vz*vz+19.6*max(0,Z-.1)))/9.8;q=min(e,tf);x.location=(X+vx*q,Y+vy*q,max(.1,z));x.rotation_euler=[w*q for w in k]
            else:x.hide_render=e<=0;e=max(0,e);g=k*(.25+1.5*eo(e/1.6));x.location=(X+vx*eo(e/1.8)*1.3,Y+vy*eo(e/1.8),Z+vz*e*.6);x.scale=(g,g,g*.85);x.rotation_euler[2]=e*.5+X
        sh=sum(math.exp(-(t-b)*4)*.05 for b in B if t>b);bk=ss(2.7,3.0,t)
        put(a,.1,4.9-.2*t,pi+(1.0*ss(1.5,1.9,t)-1.9*ss(2.7,3.05,t)),{**STAND,'lean':.16*ss(1.5,1.8,t),'armR':1.6*ss(1.5,1.8,t),'elbR':1.2,'armL':1.3*bk,'elbL':.2+1.1*bk,'legL':.35*ss(1.5,1.8,t),'kneeL':.4*ss(1.5,1.8,t),'legR':-.2*ss(1.5,1.8,t)});E.aim(c,(sh*math.sin(t*70),.1+t*.1,1.6+sh*math.sin(t*83)),(0,20,2.9))
    return f
@shot('s14',39.5,42.42,24)
def _():
    _,_,p=nstreet();a=ppl('hero','red');cu=cushion(a);E.light('AREA',(1.2,0,2.6),0,(1,.5,.25),1);c=E.camera((0,0,1.4),(0,20,2),30);K=E.light('AREA',(-1.6,12,2.4),75,(1,.42,.17),1.2,(rad(75),0,rad(-25)));R=E.light('AREA',(1.5,20,3),220,(1,.3,.08),1.2,(rad(-75),0,rad(170)))
    def f(t):
        y=21-4.1*t;ph=t*11.;put(a,.12*math.sin(t*2),y,0,{**H.run(ph,1),'armR':2.75,'elbR':1.0,'outR':.35,'head':-.1},.05*abs(math.sin(ph)));p.set(110+t);E.aim(c,(.35,y-3.5,1.15+.03*math.sin(ph*2)),(-.1,y+3,1.62));K.location=(-1.4,y-2.4,2.5);K.rotation_euler=((Vector((0,y,1.3))-K.location).to_track_quat('-Z','Y')).to_euler();R.location=(1.6,y+2.6,2.9);R.rotation_euler=((Vector((0,y,1.2))-R.location).to_track_quat('-Z','Y')).to_euler()
    return f
def astreet():ash();E.volcano(mat=M.rock(0,0));return E.street(.95,'dark')
@shot('s15',42.42,46.22,10)
def _():
    astreet();a=ppl('hero','red');cushion(a);c=E.camera((0,0,1.5),(0,20,2.6),26)
    def f(t):put(a,0,5.5,pi,{**STAND,'lean':.12*(1-ss(.5,2,t)),'head':-.35*ss(1.4,2.6,t),'turn':.5*math.sin(max(0,t-2.2)*1.2)});E.aim(c,(0,-.1+t*.22,1.55),(0,20,2.7))
    return f
@shot('s16',46.22,50.42,10)
def _():
    astreet();P=[ppl(*q) for q in (CR[1],CR[0],CR[3],CR[4],CR[2],CR[5],CR[6])];c=E.camera((0,0,1.4),(0,20,2.3),28)
    def f(t):
        for (i,j,x,y,q,rz) in((0,1,-.85,6.3,.9,.15),(2,3,1.15,8.4,1.2,-.3)):
            e=eo((t-q)/.9);dx=lp(.95,.17,e);ar=dict(armL=lp(.3,1.2,e),armR=lp(.2,1.0,e),elbL=lp(.3,.12,e),elbR=lp(.3,.05,e),inL=1.25*e,inR=1.35*e,outL=.1,outR=.1,lean=.08*e,head=.22*e,down=lp(.72,.80,e))
            w=H.walk(t*6) if e<.9 else {};k=1-e;w={m:v*k for m,v in w.items() if 'arm' not in m and 'elb' not in m};put(P[i],x-dx,y,pi/2+rz,{**ar,**w});put(P[j],x+dx,y+.02,-pi/2+rz,{**ar,**w,'armL':ar['armL']+.25,'armR':ar['armR']+.2})
        k=ss(1.4,2.6,t);put(P[4],.15,10.8,.2,{**STAND,'lean':.5*k,'head':.4*k,'legL':1.45*k,'kneeL':1.5*k,'legR':.0,'kneeR':1.55*k,'armL':1.2*k,'armR':1.2*k,'elbL':1.7*k,'elbR':1.7*k},-.42*k);put(P[5],-1.9,12.5-t*.6,.3,H.walk(t*4.5));put(P[6],2.1,10.5-t*.5,-.4,H.walk(t*5));E.aim(c,(.1,.2+t*.3,1.45),(0,20,2.25))
    return f
def pist(night=False):
    Y=15.;b=E.B();h=5.2
    b.box((-3.9,Y,0),(-.8,Y+.5,h));b.box((.8,Y,0),(3.9,Y+.5,h));b.box((-.8,Y,2.7),(.8,Y+.5,h));b.box((-1.0,Y-.08,0),(-.8,Y+.3,2.72),1);b.box((.8,Y-.08,0),(1.0,Y+.3,2.72),1);b.box((-1.15,Y-.1,2.7),(1.15,Y+.35,2.95),1);b.box((-1.7,Y-.09,3.35),(1.7,Y+.02,3.98),1)
    b.poly([(-4.4,Y-.7,h-.1),(4.4,Y-.7,h-.1),(4.4,Y+4,h+1.9),(-4.4,Y+4,h+1.9)],2);b.ribs((-4.4,Y-.7,h-.08),(-4.4,Y+4,h+1.92),(8.8,0,0),36,.09,2);b.box((-3.9,Y+.5,0),(3.9,Y+5,h-.2),0) if 0 else None
    b.make('pist',[M.plaster(PL,ash=0 if night else .3),M.wood((.13,.07,.04)),M.tile(0 if night else .95)],.012)
    cu=bpy.data.curves.new('tx','FONT');cu.body='PISTRINVM';cu.size=.42;cu.align_x='CENTER';cu.extrude=.01;o=bpy.data.objects.new('tx',cu);bpy.context.collection.objects.link(o);o.location=(0,Y-.1,3.52);o.rotation_euler=(pi/2,0,0);cu.materials.append(M.plain((.62,.5,.32)))
    q=E.B();q.box((-2,Y+3.2,0),(2,Y+3.3,3));q.box((-2,Y+.5,0),(-1.9,Y+3.2,3));q.box((1.9,Y+.5,0),(2,Y+3.2,3));q.box((-2,Y+.5,2.95),(2,Y+3.3,3));q.make('in',[M.plaster((.55,.32,.15))]);q=E.B();q.box((-2,Y+.25,0),(2,Y+3.2,.36));q.make('floor',[M.stone((.30,.22,.15))],.02)
    fl=E.light('POINT',(0,Y+2.,1.5),420,(1,.36,.09),.4);E.light('AREA',(0,Y+.45,1.3),170,(1,.36,.1),1.5,(rad(-90),0,pi));return Y,fl
PL=(.55,.42,.27)
def girlpose(t):return dict(outL=2.35+.2*math.sin(t*9),outR=2.35+.2*math.sin(t*9+1.2),elbL=.25,elbR=.25,lean=.05*math.sin(t*7),head=-.12,legL=.05,legR=-.05)
@shot('s18a',53.26,56.2,12)
def _():
    astreet();Y,fl=pist();a=ppl('hero','red');g=ppl('girl','white',0,'long');c=E.camera((0,0,1.5),(0,20,2.),27);n=T(56.2)-T(53.26)
    def f(t):
        fl.data.energy=420*(1+.15*math.sin(t*14)*math.sin(t*6));put(g,.1,Y-.1,0,girlpose(t));cy=-1.2+2.2*ss(0,n,t);put(a,-.95,cy+4.6,pi,{**STAND,'turn':-.25});E.aim(c,(.25,cy,1.6),(.1,16,1.95))
    return f
@shot('s18b',56.2,57.6,15)
def _():
    astreet();Y,fl=pist();g=ppl('girl','white',0,'long');K=E.light('AREA',(-1.2,Y-2.6,2.2),16,(.6,.75,1),1,(rad(60),0,rad(-25)));c=E.camera((0,0,1.5),(0,20,2.),30)
    def f(t):fl.data.energy=420*(1+.15*math.sin(t*14)*math.sin(t*6));put(g,.05,Y-.35,0,girlpose(t+3));E.aim(c,(0,Y-5.6+t*.75,1.25),(0,Y,1.55))
    return f
@shot('s21',63.95,67.03,15)
def _():
    d=vista(hero=False,flow=True);c=E.camera((0,-1.6,6),(0,30,8.4),30)
    def f(t):d['pl'].set(120+t);d['fl'].set(t,.05+.95*eo(t/3.4));E.aim(c,(.0,-1.6+t*.35,6),(0,30,8.6-.25*t))
    return f
@shot('s22a',67.03,71.42,12,(720,640))
def _():
    nightfog(60);nightsky();E.street(0,'lit');nightlights(.6);Y,fl=pist(True);g=ppl('girl','white',0,'long');E.light('AREA',(-1.2,Y-2.6,2.2),22,(1,.7,.5),1,(rad(60),0,rad(-25)));c=E.camera((0,0,1.5),(0,20,2.),50);c.data.sensor_fit='AUTO'
    def f(t):fl.data.energy=420*(1+.15*math.sin(t*14)*math.sin(t*6));put(g,.05,Y-.35,0,girlpose(t+6));E.aim(c,(-.2,Y-5.4+t*.2,1.3),(0,Y,1.62))
    return f
@shot('s22b',67.03,71.42,20,(720,640))
def _():
    nightfog(260,.8,.3);E.sky((.02,.01,.03),(.22,.05,.04),(1.,.32,.09),.7,(.03,.012,.015),1.)
    m,t=M.nt('sea');n=M.N(t);v=n('ShaderNodeNewGeometry').outputs['Position'];mp=n('ShaderNodeMapping',{'Vector':v,'Scale':(.55,1.3,1)});ns=n('ShaderNodeTexNoise',{'Vector':mp.outputs[0],'W':0.,'Scale':.9,'Detail':6.,'Roughness':.55},noise_dimensions='4D');M.finish(n,M.bsdf(n,Base_Color=(.012,.016,.022),Roughness=.10,Normal=M.bump(n,ns.outputs[0],.9,.55)));E.link('sea',[(-400,6,0),(400,6,0),(400,600,0),(-400,600,0)],[[0,1,2,3]],m)
    gx,gy=np.meshgrid(np.linspace(-14,14,120),np.linspace(-4,11,70));z=.42-(gy-3.5)*.085+(E.fbm(np.stack([gx*.5+20,gy*.5+20,gx*0],-1),5)-.5)*.35;V=np.stack([gx,gy,z],-1).reshape(-1,3);i=np.arange(69*120).reshape(69,120)[:,:-1].ravel();E.link('beach',V,np.stack([i,i+1,i+121,i+120],-1),M.stone((.11,.085,.07)),True)
    # boat
    wd=M.wood((.12,.06,.03));N=30;V=[];F=[]
    for q in range(N+1):
        u=q/N*2-1;w=1.25*(1-abs(u)**2.6);k=.95*abs(u)**3
        for a in range(13):th=pi*a/12;V.append((u*4.6,-math.cos(th)*w,1.0+k-math.sin(th)*(1.05-.35*u*u)))
    for q in range(N):
        for a in range(12):F.append([q*13+a,q*13+a+1,(q+1)*13+a+1,(q+1)*13+a])
    root=bpy.data.objects.new('boat',None);bpy.context.collection.objects.link(root);bo=E.link('hull',V,F,wd,True);b=E.B();b.cyl(0,0,.2,7.,.11,.07);b.make('mast',[wd]).parent=root
    bpy.ops.mesh.primitive_cylinder_add(radius=.06,depth=5.2,location=(0,-.15,6.3),rotation=(0,pi/2,0));bpy.context.object.data.materials.append(wd);bpy.context.object.parent=root
    sx,sz=np.meshgrid(np.linspace(-2.5,2.5,40),np.linspace(0,1,40));V=np.stack([sx*(1-.12*(1-sz)),-.25-1.0*np.sin(sz*pi)*np.cos(sx/2.5*1.4),2.1+sz*4.15],-1).reshape(-1,3);i=np.arange(39*40).reshape(39,40)[:,:-1].ravel();sl=E.link('sail',V,np.stack([i,i+1,i+41,i+40],-1),M.cloth((.62,.5,.34)),True);sl.parent=root;bo.parent=root
    root.scale=(.95,)*3;a=ppl('hero','red');cushion(a);E.light('SUN',(0,0,0),3.4,(1,.36,.12),.05,(rad(-78),0,rad(20)));E.light('AREA',(-3,-2,5),420,(1,.5,.28),3,(rad(50),0,rad(-20)));c=E.camera((0,0,1.5),(0,20,2.),40);c.data.sensor_fit='AUTO'
    def f(t):
        ns.inputs['W'].default_value=t*.55;root.location=(3.0-.12*t,19,-.28+.1*math.sin(t*1.5));root.rotation_euler=(.03*math.sin(t*1.1),.03*math.sin(t*1.4),.5);x=-4.4+t*1.25;put(a,x*.72,4.2+t*.5,pi/2+.55,H.run(t*10.),.33-.04*t+.05*abs(math.sin(t*10)));E.aim(c,(0,-3.4,2.1),(.6,19,2.35))
    f.nodes=[(ns.inputs['W'],)];return f
@shot('s23',71.42,78.6-3.4+.1,12)
def _():
    d=vista(flow=True);c=E.camera((0,-1.6,2.5),(0,30,5.),27)
    def f(t):d['pl'].set(130+t);d['fl'].set(4+t,1.+.05*t);E.aim(c,(0,-1.5-t*.12,2.5),(0,30,5.6));H.pose(d['a'],STAND)
    return f

@shot('tabW',0,1,1,(1080,1920),48)
def _():return tab(0)
@shot('tabC',0,1,1,(1080,1920),48)
def _():return tab(1)
def tab(cold):
    M.FOG.update(dist=0);bpy.context.scene.render.film_transparent=True;w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.05,.06,.075,1) if cold else (.05,.028,.018,1)
    b=E.B();W,Hh,t=.115,.155,.011;b.box((-W,-Hh,-t),(-W+.018,Hh,t));b.box((W-.018,-Hh,-t),(W,Hh,t));b.box((-W+.018,-Hh,-t),(W-.018,-Hh+.02,t));b.box((-W+.018,Hh-.02,-t),(W-.018,Hh,t));o=b.make('tb',[TW()],.0025)
    m,tt=M.nt('wax');n=M.N(tt);v=M.coord(n);f=M.noise(n,v,14,5,.6);h=M.noise(n,n('ShaderNodeMapping',{'Vector':v,'Scale':(1,5,1)}).outputs[0],60,4,.7);M.finish(n,M.bsdf(n,Base_Color=M.mixc(n,f,(.012,.008,.006),(.045,.026,.018)),Roughness=M.rng(n,f,.3,.7,.32,.6),Normal=M.bump(n,h,.35,.0012)))
    E.link('wx',[(-W+.01,-Hh+.01,.003),(W-.01,-Hh+.01,.003),(W-.01,Hh-.01,.003),(-W+.01,Hh-.01,.003)],[[0,1,2,3]],m)
    for s in(1,-1):handobj(s,W,sleeve=1)
    if cold:E.light('AREA',(-.5,.8,.9),30,(.72,.84,1),.6,(rad(-40),rad(-28),0));E.light('AREA',(.7,-.3,.5),12,(1,.62,.4),.4,(rad(20),rad(52),0))
    else:E.light('AREA',(.35,.95,.75),38,(1,.62,.34),.5,(rad(-50),rad(20),0));E.light('AREA',(-.8,0,.6),11,(1,.7,.48),.5,(0,rad(-52),0))
    c=E.camera((0,-.012,.55),(0,-.012,0),36);E.aim(c,(0,-.0121,.62),(0,-.012,0));c.rotation_euler=(0,0,0)
    return lambda t:None
def TW():
    m,t=M.nt('tw');n=M.N(t);v=M.coord(n);g=M.noise(n,n('ShaderNodeMapping',{'Vector':v,'Scale':(60,5,60)}).outputs[0],2.2,6,.7);d=M.noise(n,v,22,5);M.finish(n,M.bsdf(n,Base_Color=M.mixc(n,M.rng(n,d,.4,.75,0,.7),M.mixc(n,g,(.09,.035,.014),(.34,.16,.07)),(.03,.014,.008)),Roughness=.55,Normal=M.bump(n,g,.5,.0012)));return m
def handobj(s,W,sleeve=0,grip=.45):
    """right/left hand gripping the tablet edge at x=s*W, fingers behind, thumb over the frame"""
    from mathutils import Matrix
    a=ppl('hero','red',sub=2);sd='L' if s>0 else 'R'
    for o in list(a.children):
        if not o.name.startswith('body'):o.hide_render=True
    H.reset(a);bn=a.pose.bones;Pw=bn['wrist.'+sd].head.copy();k2=bn['finger2-1.'+sd].head.copy();k5=bn['finger5-1.'+sd].head.copy();fd=((k2+k5)/2-Pw).normalized();ax=(k2-k5).normalized();nn=fd.cross(ax).normalized()
    # palm normal: thumb tip side
    pal=nn if (bn['finger3-3.'+sd].tail-bn['finger3-1.'+sd].head).normalized().dot(nn)>0 else -nn
    sg=1 if (Matrix.Rotation(.3,3,ax)@fd).dot(pal)>0 else -1
    for f,an in((2,(.55,.75,.35)),(3,(.6,.8,.4)),(4,(.65,.85,.4)),(5,(.7,.85,.4))):
        for j in(1,2,3):H.rot(a,f'finger{f}-{j}.{sd}',ax,sg*an[j-1]*grip)
    # local frame: X=finger dir, Y=ax (toward index), Z= palm normal
    fr=Matrix((fd,ax,pal)).transposed().to_4x4();a['fr']=1
    # want: fingers pointing inwards (-s x) & slightly up, palm facing up toward camera (+z) under the tablet, index toward +y
    X=Vector((-s*.86,.50,.05)).normalized();Zv=Vector((0,0,1));Yv=Zv.cross(X).normalized();Yv=Yv if Yv.y>0 else -Yv;Zv=X.cross(Yv) if X.cross(Yv).z>0 else -X.cross(Yv)
    to=Matrix((X,Yv,Zv)).transposed().to_4x4()
    tgt=Vector((s*(W+.030),-.10,-.034))
    a.matrix_world=Matrix.Translation(tgt)@to@fr.inverted()@Matrix.Translation(-((k2+k5)/2*.55+Pw*.45))
    # thumb laid over the frame: swing it about the palm normal toward the fingers, lifted in front of the wood
    tb=bn['finger1-2.'+sd];tv=(bn['finger1-3.'+sd].tail-bn['finger1-1.'+sd].head).normalized();import os
    c=tv.cross(fd).dot(pal);k=1 if c>0 else -1
    a1,a2,a3,a4=[float(x) for x in os.environ.get('TH','.45,.35,.3,.25').split(',')]
    H.rot(a,'finger1-1.'+sd,ax,sg*a4);H.rot(a,'finger1-1.'+sd,pal,k*a1);H.rot(a,'finger1-2.'+sd,pal,k*a2);H.rot(a,'finger1-3.'+sd,pal,k*a3)
    return a
@shot('wall',0,1,1,(1080,1920),32)
def _():
    M.FOG.update(dist=0);w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.03,.018,.014,1)
    b=E.B();b.poly([(-3,3,1.2),(3,3,1.2),(3,3,7),(-3,3,7)]);b.make('w',[M.plaster((.50,.34,.22))]);E.light('AREA',(-1.6,1.9,4.8),42,(1,.55,.27),.35,(rad(62),0,rad(-60)));E.light('AREA',(1,-1,2.5),10,(1,.7,.5),1.5,(rad(85),0,rad(10)));c=E.camera((0,0,3.9),(0,3,3.9),32)
    return lambda t:None
@shot('rocks',0,1,1,(1024,512),48)
def _():
    M.FOG.update(dist=0);bpy.context.scene.render.film_transparent=True;E.sky((.05,.02,.02),(.10,.04,.03),(.2,.08,.04),.9,(.05,.03,.03),1.);st=M.stone((.10,.075,.065));rr=random.Random(4)
    for i in range(8):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=1);o=bpy.context.object;co=np.array([v.co[:] for v in o.data.vertices]);d=.55+.75*E.fbm(co*.9+rr.uniform(3,40),3)+.22*E.fbm(co*3+rr.uniform(3,40),4);co=co*d[:,None]*[1,.9,rr.uniform(.65,.9)]*.40
        o.data.vertices.foreach_set('co',co.ravel());o.data.update();o.data.materials.append(st);o.location=((i%4-1.5)*1.0,0,(.5-i//4)*1.0);[setattr(p,'use_smooth',True) for p in o.data.polygons]
    E.light('SUN',(0,0,0),5,(1,.42,.16),.1,(rad(120),0,rad(-30)));E.light('SUN',(0,0,0),1.6,(.6,.7,1),.3,(rad(35),0,rad(30)));cd=E.camera((0,-10,0),(0,0,0),30);cd.data.type='ORTHO';cd.data.sensor_fit='HORIZONTAL';cd.data.ortho_scale=4
    return lambda t:None
