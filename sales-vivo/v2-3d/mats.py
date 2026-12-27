import bpy
FOG={'col':(.5,.5,.5),'dist':0,'start':0,'max':1}
def nt(name):
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;t.nodes.clear();return m,t
class N:
    def __init__(s,t):s.t=t
    def __call__(s,ty,inp={},**a):
        n=s.t.nodes.new(ty)
        for k,v in a.items():setattr(n,k,v)
        for k,v in inp.items():
            i=n.inputs[k]
            if hasattr(v,'links') or isinstance(v,bpy.types.NodeSocket):s.t.links.new(v,i)
            else:
                if i.type=='RGBA' and len(v)==3:v=(*v,1)
                i.default_value=v
        return n
def ramp(n,f,st):
    r=n('ShaderNodeValToRGB',{'Fac':f});e=r.color_ramp.elements
    while len(e)<len(st):e.new(.5)
    for x,(p,c) in zip(e,st):x.position=p;x.color=(*c,1) if len(c)==3 else c
    return r.outputs[0]
def mixc(n,f,a,b,mode='MIX'):
    m=n('ShaderNodeMix',data_type='RGBA',blend_type=mode)
    for i,v in ((0,f),(6,a),(7,b)):
        s=m.inputs[i]
        if isinstance(v,bpy.types.NodeSocket):n.t.links.new(v,s)
        else:s.default_value=(*v,1) if i and len(v)==3 else v
    return m.outputs[2]
def finish(n,sh,mx=None):
    if FOG['dist']:
        d=n('ShaderNodeCameraData').outputs['View Distance']
        a=n('ShaderNodeMath',{0:d,1:FOG['start']},operation='SUBTRACT').outputs[0];a=n('ShaderNodeMath',{0:a,1:0.},operation='MAXIMUM').outputs[0]
        a=n('ShaderNodeMath',{0:a,1:-1/FOG['dist']},operation='MULTIPLY').outputs[0];a=n('ShaderNodeMath',{0:a},operation='EXPONENT').outputs[0]
        a=n('ShaderNodeMath',{0:1.,1:a},operation='SUBTRACT').outputs[0];a=n('ShaderNodeMath',{0:a,1:FOG['max'] if mx is None else mx},operation='MINIMUM').outputs[0]
        lp=n('ShaderNodeLightPath').outputs['Is Camera Ray'];a=n('ShaderNodeMath',{0:a,1:lp},operation='MULTIPLY').outputs[0]
        e=n('ShaderNodeEmission',{'Color':FOG['col'],'Strength':1.}).outputs[0];sh=n('ShaderNodeMixShader',{0:a,1:sh,2:e}).outputs[0]
    n('ShaderNodeOutputMaterial',{'Surface':sh})
def coord(n,k='Object',sc=None):
    c=n('ShaderNodeTexCoord').outputs[k]
    return n('ShaderNodeMapping',{'Vector':c,'Scale':sc}).outputs[0] if sc else c
def noise(n,v,s,d=4,r=.55,out=0):return n('ShaderNodeTexNoise',{'Vector':v,'Scale':s,'Detail':float(d),'Roughness':r}).outputs[out]
def bump(n,h,st=.3,dist=.02,nrm=None):
    i={'Height':h,'Strength':st,'Distance':dist}
    if nrm:i['Normal']=nrm
    return n('ShaderNodeBump',i).outputs[0]
def bsdf(n,**k):
    i={a.replace('_',' '):v for a,v in k.items()};return n('ShaderNodeBsdfPrincipled',i).outputs[0]
def skin(c=(.46,.24,.15)):
    m,t=nt('skin');n=N(t);v=coord(n);f=noise(n,v,9);col=mixc(n,f,[x*.72 for x in c],[min(1,x*1.15) for x in c]);h=noise(n,v,220,2)
    finish(n,bsdf(n,Base_Color=col,Roughness=.48,Subsurface_Weight=.12,Subsurface_Radius=(.03,.012,.006),Normal=bump(n,h,.12,.002)));return m
def cloth(c):
    m,t=nt('cloth');n=N(t);v=coord(n);f=noise(n,v,5);col=mixc(n,f,[x*.5 for x in c],[min(1,x*1.1) for x in c])
    a=noise(n,coord(n,'Object',(1,1,.10)),13,3,.6);b0=noise(n,coord(n,'Object',(1,1,.35)),7,2,.5);w=n('ShaderNodeMath',{0:a,1:b0},operation='ADD').outputs[0]
    b=bump(n,w,.95,.07);b=bump(n,noise(n,v,420,1),.2,.0015,b)
    finish(n,bsdf(n,Base_Color=col,Roughness=.92,Sheen_Weight=.25,Normal=b));return m
def hair(c=(.018,.011,.008)):
    m,t=nt('hair');n=N(t);v=coord(n,'Object',(1,1,.35));h=noise(n,v,130,5,.7)
    finish(n,bsdf(n,Base_Color=mixc(n,h,[x*.4 for x in c],[x*2.2 for x in c]),Roughness=.55,Normal=bump(n,h,1.,.012)));return m
def plain(c,r=.7,name='p',met=0.):
    m,t=nt(name);n=N(t);v=coord(n);f=noise(n,v,6);finish(n,bsdf(n,Base_Color=mixc(n,f,[x*.6 for x in c],c),Roughness=r,Metallic=met,Normal=bump(n,noise(n,v,40),.3,.01)));return m
def emit(c,s=1.,name='e'):
    m,t=nt(name);n=N(t);n('ShaderNodeOutputMaterial',{'Surface':n('ShaderNodeEmission',{'Color':c,'Strength':s}).outputs[0]});return m

def zval(n):return n('ShaderNodeSeparateXYZ',{'Vector':n('ShaderNodeNewGeometry').outputs['Position']}).outputs[2]
def rng(n,v,a,b,c=0.,d=1.):return n('ShaderNodeMapRange',{0:v,1:a,2:b,3:c,4:d}).outputs[0]
def plaster(c,band=(.32,.045,.03),bh=1.35,ash=0.):
    m,t=nt('plaster');n=N(t);v=n('ShaderNodeNewGeometry').outputs['Position'];z=zval(n)
    big=noise(n,v,.9,4,.65);col=mixc(n,rng(n,big,.35,.7),[x*.55 for x in c],c)
    st=noise(n,n('ShaderNodeMapping',{'Vector':v,'Scale':(2.2,2.2,.18)}).outputs[0],2.2,3,.7);col=mixc(n,rng(n,st,.5,.78,0.,.7),col,(.07,.045,.035))
    zz=n('ShaderNodeMath',{0:z,1:n('ShaderNodeMath',{0:big,1:.12},operation='MULTIPLY').outputs[0]},operation='ADD').outputs[0]
    col=mixc(n,rng(n,zz,bh+.05,bh+.07,1.,0.),col,mixc(n,big,[x*.5 for x in band],band))
    # fallen plaster showing brick
    br=n('ShaderNodeTexBrick',{'Vector':n('ShaderNodeMapping',{'Vector':n('ShaderNodeCombineXYZ',{0:n('ShaderNodeSeparateXYZ',{'Vector':v}).outputs[1],1:z}).outputs[0],'Scale':(3.2,3.2,3.2)}).outputs[0],'Color1':(.30,.11,.06,1),'Color2':(.20,.08,.05,1),'Mortar':(.28,.24,.2,1),'Mortar Size':.03})
    pm=rng(n,noise(n,v,.75,4,.62),.60,.615);col=mixc(n,pm,col,br.outputs[0])
    if ash:col=mixc(n,ash,col,(.42,.42,.44))
    h=n('ShaderNodeMath',{0:noise(n,v,14,4,.7),1:n('ShaderNodeMath',{0:pm,1:-1.2},operation='MULTIPLY').outputs[0]},operation='ADD').outputs[0]
    finish(n,bsdf(n,Base_Color=col,Roughness=.93,Normal=bump(n,h,.55,.035)));return m
def topash(n,col,ash,c=(.5,.5,.52)):
    if not ash:return col
    nz=n('ShaderNodeSeparateXYZ',{'Vector':n('ShaderNodeNewGeometry').outputs['Normal']}).outputs[2];v=n('ShaderNodeNewGeometry').outputs['Position']
    f=n('ShaderNodeMath',{0:rng(n,nz,.25,.7),1:rng(n,noise(n,v,2.2,6),.28,.6,.45,1.)},operation='MULTIPLY').outputs[0];f=n('ShaderNodeMath',{0:f,1:ash},operation='MULTIPLY').outputs[0]
    return mixc(n,f,col,c)
def tile(ash=0.):
    m,t=nt('tile');n=N(t);v=n('ShaderNodeNewGeometry').outputs['Position'];f=noise(n,v,3.5,5);w=noise(n,v,.6,3)
    col=ramp(n,f,[(.25,(.10,.035,.02)),(.5,(.33,.11,.055)),(.75,(.48,.2,.11))]);col=mixc(n,rng(n,w,.5,.7,0.,.6),col,(.06,.05,.045));col=topash(n,col,ash)
    finish(n,bsdf(n,Base_Color=col,Roughness=.85,Normal=bump(n,noise(n,v,30,4),.5,.015)));return m
def paving(ash=0.,wet=0.):
    m,t=nt('pave');n=N(t);v=n('ShaderNodeNewGeometry').outputs['Position'];wv=n('ShaderNodeVectorMath',{0:v,1:n('ShaderNodeVectorMath',{0:n('ShaderNodeTexNoise',{'Vector':v,'Scale':1.6}).outputs[1],1:(.35,.35,0)},operation='MULTIPLY').outputs[0]},operation='ADD').outputs[0]
    A=dict(voronoi_dimensions='2D');ed=n('ShaderNodeTexVoronoi',{'Vector':wv,'Scale':1.75,'Randomness':.8},feature='DISTANCE_TO_EDGE',**A).outputs['Distance'];ce=n('ShaderNodeTexVoronoi',{'Vector':wv,'Scale':1.75,'Randomness':.8},**A).outputs['Color']
    g=n('ShaderNodeSeparateColor',{0:ce}).outputs[0];col=ramp(n,g,[(0,(.10,.085,.075)),(.5,(.17,.145,.125)),(1,(.25,.215,.18))]);col=mixc(n,rng(n,noise(n,v,7,6,.7),.35,.7),col,(.07,.06,.055))
    gap=rng(n,ed,.012,.05);col=mixc(n,gap,(.025,.018,.014),col);col=topash(n,col,ash)
    h=n('ShaderNodeMath',{0:rng(n,ed,.0,.13),1:n('ShaderNodeMath',{0:noise(n,v,9,6),1:.35},operation='MULTIPLY').outputs[0]},operation='ADD').outputs[0]
    r=rng(n,noise(n,v,1.1,4),.4,.65,.8-wet,.85);finish(n,bsdf(n,Base_Color=col,Roughness=r,Normal=bump(n,h,.9,.09)));return m
def stone(c=(.3,.27,.23),ash=0.):
    m,t=nt('stone');n=N(t);v=n('ShaderNodeNewGeometry').outputs['Position'];col=mixc(n,noise(n,v,3,4,.65),[x*.45 for x in c],c);col=topash(n,col,ash)
    finish(n,bsdf(n,Base_Color=col,Roughness=.9,Normal=bump(n,noise(n,v,11,4,.7),.6,.04)));return m
def wood(c=(.10,.05,.028)):
    m,t=nt('wood');n=N(t);v=n('ShaderNodeNewGeometry').outputs['Position'];g=noise(n,n('ShaderNodeMapping',{'Vector':v,'Scale':(9,9,.7)}).outputs[0],3,6,.7)
    finish(n,bsdf(n,Base_Color=mixc(n,g,[x*.35 for x in c],[x*1.7 for x in c]),Roughness=.75,Normal=bump(n,g,.6,.012)));return m
def rock(day,lava=0.):
    m,t=nt('rock');n=N(t);v=coord(n);z=n('ShaderNodeSeparateXYZ',{'Vector':v}).outputs[2];f=noise(n,v,.09,7,.65)
    lo=(.055,.075,.035) if day else (.05,.032,.028);hi=(.22,.16,.13) if day else (.075,.045,.038)
    k=rng(n,n('ShaderNodeMath',{0:z,1:n('ShaderNodeMath',{0:f,1:60.},operation='MULTIPLY').outputs[0]},operation='ADD').outputs[0],55,100);col=mixc(n,k,lo,hi);col=mixc(n,rng(n,f,.3,.7),[0.6*x for x in lo],col)
    sh=bsdf(n,Base_Color=col,Roughness=.95,Normal=bump(n,noise(n,v,.35,5,.7),1.,2.5))
    a=n('ShaderNodeAttribute',attribute_name='lava').outputs['Fac'];cr=noise(n,v,.8,5,.7);a=n('ShaderNodeMath',{0:a,1:rng(n,cr,.3,.6,.35,1.)},operation='MULTIPLY').outputs[0]
    vl=n('ShaderNodeValue');vl.name='LAVA';vl.outputs[0].default_value=lava;a=n('ShaderNodeMath',{0:a,1:vl.outputs[0]},operation='MULTIPLY').outputs[0]
    e=n('ShaderNodeEmission',{'Color':ramp(n,a,[(0,(.5,.02,.0)),(.45,(1,.10,.006)),(1,(1,.27,.03))]),'Strength':n('ShaderNodeMath',{0:a,1:5.},operation='MULTIPLY').outputs[0]}).outputs[0]
    finish(n,n('ShaderNodeAddShader',{0:sh,1:e}).outputs[0],FOG.get('far',.4));return m
def smoke(c=(.055,.042,.04),glow=0.,name='smoke',soft=0):
    m,t=nt(name);n=N(t);v=coord(n);f=noise(n,v,3,5,.68);ao=n('ShaderNodeNewGeometry').outputs['Pointiness'];col=mixc(n,rng(n,f,.3,.7),[x*.35 for x in c],[x*1.5 for x in c])
    sh=bsdf(n,Base_Color=col,Roughness=1.,Specular_IOR_Level=0.,Normal=bump(n,f,1. if not soft else .35,.35))
    if glow:
        cz=noise(n,v,2.4,6,.7);e=n('ShaderNodeEmission',{'Color':(1,.16,.02,1),'Strength':rng(n,cz,.54,.72,0.,glow)}).outputs[0];sh=n('ShaderNodeAddShader',{0:sh,1:e}).outputs[0]
    # soft silhouette
    lw=n('ShaderNodeLayerWeight',{'Blend':.5}).outputs['Facing'];al=rng(n,n('ShaderNodeMath',{0:lw,1:n('ShaderNodeMath',{0:f,1:.35},operation='MULTIPLY').outputs[0]},operation='ADD').outputs[0],.72 if not soft else .42,1.12 if not soft else .98,1. if not soft else .5,0.)
    sh=n('ShaderNodeMixShader',{0:al,1:n('ShaderNodeBsdfTransparent').outputs[0],2:sh}).outputs[0];finish(n,sh,FOG.get('smk',.12));return m
