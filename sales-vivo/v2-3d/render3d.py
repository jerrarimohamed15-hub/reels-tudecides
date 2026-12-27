import sys,os,time,math;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,numpy as np,OpenEXR
bpy.ops.wm.read_factory_settings(use_empty=True)
import shots as Z
name=sys.argv[1];sh=Z.S[name];mode=sys.argv[2] if len(sys.argv)>2 else 'all'
s=bpy.context.scene;r=s.render;r.engine='CYCLES';cy=s.cycles;cy.samples=sh['spp'];cy.max_bounces=3;cy.diffuse_bounces=2;cy.glossy_bounces=1;cy.transparent_max_bounces=6;cy.use_denoising=True;cy.denoising_quality='BALANCED';cy.use_adaptive_sampling=False;cy.sample_clamp_indirect=4;cy.sample_clamp_direct=12
r.resolution_x,r.resolution_y=sh['res'];r.use_persistent_data=True;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
r.resolution_percentage=int(os.environ.get('PCT','100'));f=sh['f']();dur=Z.T(sh['b'])-Z.T(sh['a']);fps=sh['fps'];n=math.ceil(dur*fps)+1;od=os.environ.get('OD','out')+f'/{name}';os.makedirs(od,exist_ok=True)
def key(k):
    for o in bpy.data.objects:
        if o.type in('CAMERA','LIGHT','EMPTY') or o.name.startswith(('pf','fl','du','ch','arm')):
            o.keyframe_insert('location',frame=k);o.keyframe_insert('rotation_euler',frame=k)
            if o.name.startswith(('pf','fl','du')):o.keyframe_insert('scale',frame=k)
            if o.name.startswith(('ch','du')) or (name=='s08' and o.name.startswith('pf')):o.keyframe_insert('hide_render',frame=k)
            if o.type=='LIGHT':o.data.keyframe_insert('energy',frame=k)
            if o.type=='ARMATURE':
                for p in o.pose.bones:
                    if p.name in BO:p.keyframe_insert('rotation_quaternion',frame=k);p.keyframe_insert('location',frame=k)
    for (q,) in getattr(f,'nodes',[]):q.keyframe_insert('default_value',frame=k)
BO=set('spine05 spine03 spine01 neck02 head'.split()+[a+b for a in('upperarm01.','lowerarm01.','upperleg01.','lowerleg01.','foot.') for b in 'LR'])
if mode.startswith('still'):
    t=float(mode[5:] or dur*.6);t=dur*t if t<=1 else t;f(t);r.filepath=f'still_{name}.png';r.image_settings.color_mode='RGBA';q=time.time();bpy.ops.render.render(write_still=True);print('OK',name,round(time.time()-q,1));sys.exit()
TOP=float(os.environ.get('TOP','0'))
if TOP:r.use_border=True;r.use_crop_to_border=False;r.border_min_x=0;r.border_max_x=1;r.border_min_y=1-TOP;r.border_max_y=1
q=time.time()
for k in range(n):s.frame_set(k);f(k/fps);key(k)
print('keys',name,n,round(time.time()-q,1),flush=True)
vl=s.view_layers[0];vl.use_pass_vector=True;vl.use_pass_z=True;im=r.image_settings
for k in range(n):
    p=f'{od}/{k:04d}'
    if os.path.exists(p+'.npz'):continue
    q=time.time();s.frame_set(k);bpy.ops.render.render();R=bpy.data.images['Render Result'];im.media_type='IMAGE';im.file_format='PNG';im.color_mode='RGB';im.color_depth='8';R.save_render(p+'.png');im.media_type='MULTI_LAYER_IMAGE';e=f'/tmp/claude-0/s/457993342514/scratchpad/b3d/_{name}{os.environ.get("OD","")}.exr';R.save_render(e);im.media_type='IMAGE'
    c={}
    for pt in OpenEXR.File(e,separate_channels=True).parts:
        for a,b in pt.channels.items():c[a]=b.pixels
    np.savez_compressed(p,v=np.stack([c['ViewLayer.Vector.'+x] for x in 'XYZW'],-1).astype(np.float16),z=np.minimum(c['ViewLayer.Depth.Z'],6e4).astype(np.float16));print(name,k,n,round(time.time()-q,1),flush=True)
