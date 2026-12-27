import bpy,json,numpy as np,math
from mathutils import Matrix,Vector
R='/home/user/makehumancommunity/makehuman/makehuman/data/'
V=[];FC={};UV=[];g=None
for l in open(R+'3dobjs/base.obj'):
    p=l.split()
    if not p: continue
    if p[0]=='v': V.append([float(x) for x in p[1:4]])
    elif p[0]=='g': g=p[1]
    elif p[0]=='f': FC.setdefault(g,[]).append([int(x.split('/')[0])-1 for x in p[1:]])
V=np.array(V);SK=json.load(open(R+'rigs/default.mhskel'));WT=json.load(open(R+'rigs/default_weights.mhw'))['weights']
def target(v,name,w=1):
    d=np.zeros_like(v)
    for l in open(R+'targets/'+name+'.target'):
        if l[0]=='#' or not l.strip(): continue
        a=l.split();d[int(a[0])]=[float(x) for x in a[1:4]]
    v+=d*w
KIND={'man':[('macrodetails/caucasian-male-young',1),('macrodetails/universal-male-young-averagemuscle-averageweight',1)],
 'hero':[('macrodetails/caucasian-male-young',1),('macrodetails/universal-male-young-maxmuscle-averageweight',.6),('macrodetails/universal-male-young-averagemuscle-averageweight',.4)],
 'old':[('macrodetails/caucasian-male-old',1),('macrodetails/universal-male-old-averagemuscle-averageweight',1)],
 'woman':[('macrodetails/caucasian-female-young',1),('macrodetails/universal-female-young-averagemuscle-averageweight',1)],
 'girl':[('macrodetails/caucasian-female-child',1),('macrodetails/universal-female-child-averagemuscle-averageweight',1)]}
_c={}
def shape(k):
    if k not in _c:
        v=V.copy()
        for n,w in KIND[k]: target(v,n,w)
        v=np.stack([v[:,0],-v[:,2],v[:,1]],1)*.1
        b=np.unique(np.concatenate([np.array(f) for f in FC['body']]));v[:,2]-=v[b,2].min();_c[k]=v
    return _c[k]
def faces(k):return FC.get(k,[])
def mkmesh(name,v,fs,mat,off=0,smooth=True):
    ids=sorted({i for f in fs for i in f});m={i:n for n,i in enumerate(ids)}
    me=bpy.data.meshes.new(name);me.from_pydata(v[ids].tolist(),[],[[m[i] for i in f] for f in fs]);me.update()
    if smooth:
        for p in me.polygons:p.use_smooth=True
    ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);ob.data.materials.append(mat)
    if off:
        n=np.zeros(len(ids)*3);me.vertices.foreach_get('normal',n);c=v[ids]+n.reshape(-1,3)*off;me.vertices.foreach_set('co',c.ravel());me.update()
    return ob,ids
_wi=None
def skin(ob,ids,arm):
    pos={i:n for n,i in enumerate(ids)}
    for b,ws in WT.items():
        vg=None
        for i,w in ws:
            if i in pos:
                vg=vg or ob.vertex_groups.new(name=b);vg.add([pos[i]],w,'REPLACE')
    md=ob.modifiers.new('a','ARMATURE');md.object=arm;ob.parent=arm
def human(kind='man',mats=None,long=False,sleeve=True,hair=None,cape=None,sub=1):
    """mats: skin,cloth,hair,belt"""
    v=shape(kind);J={k:v[ix].mean(0) for k,ix in SK['joints'].items()}
    ad=bpy.data.armatures.new('arm');arm=bpy.data.objects.new('arm',ad);bpy.context.collection.objects.link(arm);bpy.context.view_layer.objects.active=arm;bpy.ops.object.mode_set(mode='EDIT')
    for n,b in SK['bones'].items():
        e=ad.edit_bones.new(n);e.head=J[b['head']];e.tail=J[b['tail']]
        if (e.tail-e.head).length<1e-4:e.tail=e.head+Vector((0,0,.01))
    for n,b in SK['bones'].items():
        if b['parent']:ad.edit_bones[n].parent=ad.edit_bones[b['parent']]
    bpy.ops.object.mode_set(mode='OBJECT')
    out=[]
    def add(name,fs,mat,off=0,s=sub,vv=v):
        o,ids=mkmesh(name,vv,fs,mat,off);skin(o,ids,arm)
        if s:
            m=o.modifiers.new('s','SUBSURF');m.levels=m.render_levels=s
        out.append(o);return o
    bo=add('body',faces('body'),mats['skin'])
    if mats.get('belt'):
        bo.data.materials.append(mats['belt']);Hh=v[:,2].max()
        for p,f in zip(bo.data.polygons,faces('body')):
            c=v[f].mean(0)
            if c[2]<.012*Hh or (c[2]<.075*Hh and (int(c[1]*60)%3==0)):p.material_index=1
    ey0=J['eye.L____head'];Hh=v[:,2].max();bo.data.materials.append(mats['hair'])
    for p,f in zip(bo.data.polygons,faces('body')):
        c=v[f].mean(0);xx=abs(c[0])/Hh;zz=(c[2]-ey0[2])/Hh
        if c[1]<ey0[1]+.012*Hh and .007<xx<.030 and .0095<zz<.0138:p.material_index=len(bo.data.materials)-1
    ef=faces('helper-l-eye')+faces('helper-r-eye');eo_=add('eyes',ef,mats['eye'],0,1)
    im=bpy.data.materials.get('iris')
    if not im:
        import mats as MM;im=MM.plain((.018,.009,.005),.12,'iris')
    eo_.data.materials.append(im)
    for g_ in('helper-l-eye','helper-r-eye'):
        cc=v[np.unique(np.concatenate([np.array(f) for f in faces(g_)]))].mean(0)
        for p,f in zip(eo_.data.polygons,ef):
            d=v[f].mean(0)-cc
            if np.linalg.norm(d)<.03 and -d[1]/np.linalg.norm(d)>.86:p.material_index=1
    H=v[:,2].max();hip=J['upperleg01.L____head'][2];sh=J['upperarm01.L____head'];el=J['lowerarm01.L____head'];kn=J['lowerleg01.L____head'][2]
    # tunic: torso from tights + skirt helper
    neck=J['neck01____head'][2]
    ax=abs(sh[0])+(abs(el[0])-abs(sh[0]))*(.5 if sleeve else .05)
    up=[f for f in faces('helper-tights') if v[f,2].mean()>hip-.02*H and v[f,2].mean()<neck+.012*H and abs(v[f,0]).mean()<ax]
    add('tunic',up,mats['cloth'],.006*H)
    z0=kn+.03*H if not long else .06*H
    sk=[f for f in faces('helper-skirt') if v[f,2].mean()>z0]
    if sk:add('skirt',sk,mats['cloth'],.006*H)
    if mats.get('belt'):
        zb=hip+.075*H;bf=[f for f in up if abs(v[f,2].mean()-zb)<.018*H];add('belt',bf,mats['belt'],.011*H)
    # hair
    if hair=='long':
        ey=J['eye.L____head'];add('hair',[f for f in faces('helper-hair') if not(v[f,1].mean()<ey[1]+.045*H and v[f,2].mean()<ey[2]+.035*H)],mats['hair'],.003*H)
    else:
        ey=J['eye.L____head'];hd=J['head____head'];top=v[np.unique(np.concatenate([np.array(f) for f in faces('body')])),2].max()
        # forehead at -y ; keep faces above ear line, sloping up toward the front
        fs=[]
        for f in faces('body'):
            c=v[f].mean(0);d=(c[1]-ey[1])/(.1*H)  # 0 eyes, 1+ back
            if c[2]>ey[2]+(.052-.075*min(1.3,max(0,d)))*H*1.0 and abs(c[0])<.09*H and c[2]<top+.1:fs.append(f)
        add('hair',fs,mats['hair'],.0065*H)
    arm['H']=H;arm['parts']=len(out);return arm,out,J
def rot(arm,b,axis,a):
    pb=arm.pose.bones[b];M=pb.matrix.copy();h=M.translation.copy()
    pb.matrix=Matrix.Translation(h)@Matrix.Rotation(a,4,axis)@Matrix.Translation(-h)@M;bpy.context.view_layer.update()
def reset(arm):
    for p in arm.pose.bones:p.matrix_basis=Matrix()
    bpy.context.view_layer.update()
def rx(arm,b,a):rot(arm,b,'X',a)
def pose(arm,p):
    """angles in rad. +swing = forward(-Y). dict: legL,kneeL,legR,kneeR,armL,elbL,armR,elbR,outL,outR,lean,head,turn"""
    reset(arm);g=p.get
    if g('lean'):
        for b in('spine05','spine03','spine01'):rx(arm,b,g('lean')/3)
    if g('twist'):rot(arm,'spine03','Z',g('twist'))
    if g('head'):rx(arm,'neck02',g('head')/2);rx(arm,'head',g('head')/2)
    if g('turn'):rot(arm,'head','Z',g('turn'))
    for s,q in(('L',1),('R',-1)):
        rot(arm,'upperarm01.'+s,'Y',q*(g('down',.72)-g('out'+s,0)))   # A-pose -> down
        rx(arm,'upperarm01.'+s,-g('arm'+s,0));
        if g('elb'+s):rx(arm,'lowerarm01.'+s,-g('elb'+s))
        if g('in'+s):rot(arm,'lowerarm01.'+s,'Z',-q*g('in'+s))
        rot(arm,'upperleg01.'+s,'Y',q*g('close',.075));rx(arm,'upperleg01.'+s,-g('leg'+s,0))
        if g('knee'+s):rx(arm,'lowerleg01.'+s,g('knee'+s))
        if g('foot'+s):rx(arm,'foot.'+s,g('foot'+s))
def run(ph,k=1):
    s,c=math.sin,math.cos
    return dict(legL=s(ph)*.95*k+.15,kneeL=max(0.1,-c(ph)*1.1+.5)*k,legR=-s(ph)*.95*k+.15,kneeR=max(.1,c(ph)*1.1+.5)*k,armL=-s(ph)*.8*k,elbL=1.4*k,armR=s(ph)*.8*k,elbR=1.4*k,lean=.22*k,head=-.12*k,footL=.15,footR=.15)
def walk(ph):
    s,c=math.sin,math.cos
    return dict(legL=s(ph)*.42,kneeL=max(.03,-c(ph)*.55+.1),legR=-s(ph)*.42,kneeR=max(.03,c(ph)*.55+.1),armL=-s(ph)*.35,elbL=.3,armR=s(ph)*.35,elbR=.3)
