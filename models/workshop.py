"""Network 101 miniature workshop. Run with Blender 4.5 in background mode."""
import bpy as b,math as m,sys,os
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parent.parent
S=b.context.scene
S.render.engine='CYCLES'
S.cycles.samples=8
S.cycles.max_bounces=4
S.cycles.use_denoising=True
S.render.threads_mode='FIXED';S.render.threads=9
S.render.resolution_percentage=100
S.render.film_transparent=True
S.render.image_settings.file_format='PNG'
S.render.image_settings.color_mode='RGBA'
S.view_settings.view_transform='AgX'
S.view_settings.look='AgX - Medium High Contrast'
S.world.use_nodes=True
S.world.node_tree.nodes.get('Background').inputs[0].default_value=(.8,.86,1,1)
S.world.node_tree.nodes.get('Background').inputs[1].default_value=.65
W='fff8e8';B='154ccf';D='142848';G='479582';Y='ff841e';C='83c7fa';R='de4742';F='dec593';A='c2cfdd';K='343e54'
M={}
def mat(c):
 if c not in M:
  a=b.data.materials.new(c);a.use_nodes=True
  bs=a.node_tree.nodes.get('Principled BSDF')
  bs.inputs['Base Color'].default_value=tuple((int(c[i:i+2],16)/255)**2.2 for i in [0,2,4])+(1,)
  bs.inputs['Roughness'].default_value=.31
  if c==C:bs.inputs['Metallic'].default_value=.35
  M[c]=a
 return M[c]
def put(o,c,r):
 o.data.materials.append(mat(c))
 if r:
  v=o.modifiers.new('Soft edges','BEVEL');v.width=r;v.segments=4;v.harden_normals=True
  o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return o
def box(x,y,z,w,d,h,c=W,r=.045,rot=0):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
 o=b.context.object
 for v in o.data.vertices:v.co.x*=w;v.co.y*=d;v.co.z*=h
 o.rotation_euler.y=rot
 return put(o,c,min(w/3,d/3,h/3,r))
def cyl(x,y,z,rad,h,c,front=False):
 b.ops.mesh.primitive_cylinder_add(vertices=40,radius=rad,depth=h,location=(x,y,z),rotation=(m.pi/2 if front else 0,0,0))
 return put(b.context.object,c,min(rad*.2,.035,h*.25))
def ball(x,y,z,r,c):
 b.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,radius=r,location=(x,y,z))
 b.ops.object.shade_smooth()
 put(b.context.object,c,0)
def txt(label,x,y,z,size,c):
 b.ops.object.text_add(location=(x,y,z),rotation=(m.pi*.5,0,0))
 o=b.context.object;o.data.body=label;o.data.align_x='CENTER';o.data.align_y='CENTER';o.data.size=size;o.data.extrude=.012;o.data.bevel_depth=.004;put(o,c,0)
def tree(x,y,k=1):
 cyl(x,y,.47*k,.072*k,.9*k,F);ball(x,y,1.05*k,.37*k,G);ball(x,y,1.4*k,.26*k,G)
def tile(w=4,d=3):
 box(0,0,-.1,w,d,.2,W,.14)
def tower(n=3,office=False):
 tile(4.5,3.6)
 box(0,.25,.46*n+.49,2.8,2.1,.92*n+.98,W,.13)
 for j in range(n):
  z=1.5+j*.92
  for i in [-1,0,1]:
   box(i*.86,-.82,z,.67,.08,.61,B if j+i!=1 else Y)
   box(i*.86,-.88,z,.54,.06,.51,C if office else D)
   box(i*.86,-.94,z-.31,.73,.23,.09,W)
  for y in [-.3,.66]:box(1.42,y,z,.07,.65,.6,C if office else B)
  box(0,.25,z+.45,3,2.25,.13,A)
 top=n*.92+1.1
 box(0,.25,top,3.08,2.39,.19,B,.08);box(.4,.4,top+.2,1.05,1,.34,W)
 box(0,-.81,.52,1.23,.1,1.03,D)
 for x in [-.26,.26]:box(x,-.9,.51,.47,.09,.94,C)
 box(0,-1.06,1,1.82,.77,.13,Y)
 if not office:
  box(-.53,-.45,top+.37,1.7,.24,.61,B);txt('HOTEL',-.53,-.59,top+.37,.41,W)
 for x in [-1.72,1.7]:tree(x,-.62,.73)
 box(.34,-1.52,.026,2.4,.3,.05,A)
def school():
 tile(6.5,4)
 for x in [-2,2]:
  box(x,.35,1.04,1.72,1.98,2.08,W);box(x,.35,2.11,1.88,2.2,.18,B)
  for j in range(2):
   for i in [-1,1]:box(x+.36*i,-.69,.65+.87*j,.48,.11,.63,C)
  tree(x*1.28,-1.14,.85)
 box(0,.24,1.4,2.42,2.35,2.8,W);box(0,-1,1.1,2.23,.1,2.2,D)
 for x in [-1,-.42,.42,1]:cyl(x,-1.21,1.2,.14,2.28,W)
 for k in range(3):box(0,-1.49+.16*k,.07+k*.12,2.86-k*.24,.77,.14,A)
 box(0,-.1,2.38,3.07,2.92,.26,W)
 for s in [-1,1]:box(s*.73,-.08,2.88,1.83,2.88,.19,B,.05,s*.47)
 cyl(0,-1.4,2.81,.25,.27,Y,True)
 cyl(0,.2,3.64,.035,1.2,D);box(.38,.2,4.06,.74,.08,.41,Y)
def pc():
 box(0,0,.095,1.64,.97,.19,A,.13);box(0,0,.54,.47,.4,.88,A)
 box(0,0,1.7,3.4,.31,2.05,D,.17)
 box(0,-.169,1.73,3.2,.04,1.81,B)
 box(-.2,-.204,1.8,2.13,.047,1.28,W)
 box(-.2,-.234,2.31,2.07,.05,.16,A)
 for i in range(3):cyl(-1.1+.15*i,-.27,2.31,.046,.025,[R,Y,G][i],True)
 box(-.69,-.26,1.67,.77,.06,.74,C)
 for i in range(3):box(.23,-.26,1.93-.21*i,.69,.06,.086,D if i==0 else A)
 box(0,-1,.07,2.14,.69,.14,A);box(1.49,-1,.08,.43,.63,.16,W)
 for i in range(3):box(0,-1.2+.18*i,.16,1.91,.1,.051,W)
def icon(k):
 if k=='hotel':tower()
 if k=='office':tower(5,True)
 if k=='school':school()
 if k=='house':
  tile();box(0,.2,.83,2.5,2.05,1.66,W);box(.31,.34,1.54,1.59,1.88,1.14,W)
  for s in [-1,1]:box(s*.73,.18,2,1.84,2.55,.23,Y,.065,s*.56)
  box(-.46,-.86,.63,.63,.11,1.26,B);box(.56,-.86,1,.82,.11,.6,C);tree(1.51,-.59,.9);tree(-1.6,-.57,.71)
 if k=='computer':pc()
 if k=='server':
  box(0,0,1.7,2.53,1.82,3.4,D,.17)
  for i in range(5):
   z=.42+.64*i;box(0,-.92,z,2.28,.21,.52,W,.074)
   for j in range(6):box(-.86+j*.13,-1.04,z,.055,.04,.27,D)
   cyl(.76,-1.06,z,.115,.06,Y if i==2 else G,True)
  for i in range(8):box(1.285,.04,1.07+.21*i,.05,1.35,.095,K)
 if k=='router':
  box(0,0,.32,3.25,1.86,.62,D,.23);box(0,0,.64,3.36,1.94,.38,W,.22)
  for i in [-1,1]:cyl(i*1.21,.68,1.53,.091,1.89,D)
  for i in range(5):cyl(-1+i*.34,-.95,.33,.082,.09,G if i else Y,True)
  for i in range(4):box(1.04+i*.1,-.98,.64,.05,.05,.17,K)
  cyl(0,0,.86,.45,.071,B)
 if k=='mail':
  box(0,0,1.1,3.15,.48,2.12,B,.17)
  for i in [-1,1]:
   box(.72*i,-.25,1.57,1.79,.09,.112,W,.045,-i*.56)
   box(.96*i,-.25,.65,1.24,.09,.084,C,.04,i*.58)
  cyl(0,-.33,1.1,.21,.1,Y,True)
 if k=='truck':
  box(-.63,0,1.11,2.23,1.59,1.52,W,.14);box(1.12,0,.91,1.18,1.55,1.24,B,.16)
  box(1.13,0,1.16,1.18,1.57,.49,D);box(1.71,0,.67,.09,1.3,.2,Y)
  for i in [-1,1]:
   cyl(i*1.02,-.74,.393,.39,.29,D,True);cyl(i*1.02,-.9,.393,.19,.04,A,True)
  for i in range(3):box(-.64,-.81,1.01+.2*i,1.2-i*.22,.06,.088,Y)
 if k in ['safe','lock']:
  if k=='safe':
   box(0,0,1.34,2.72,2.19,2.68,D,.23);box(0,-1.11,1.34,2.36,.21,2.33,A,.13)
   for i in [-1,1]:box(-1.13,-1.27,1.34+i*.61,.21,.21,.46,Y)
   cyl(.13,-1.31,1.35,.72,.29,B,True);cyl(.13,-1.53,1.35,.45,.29,W,True)
   for i in range(12):
    a=i*m.pi/6;box(.13+.6*m.cos(a),-1.48,1.35+.6*m.sin(a),.12,.071,.049,W,.01,-a)
  else:
   b.ops.mesh.primitive_torus_add(major_radius=.79,minor_radius=.16,location=(0,0,1.94),rotation=(m.pi/2,0,0));put(b.context.object,A,0)
   box(0,0,.92,2.55,.95,1.84,Y,.24);cyl(0,-.49,1.07,.26,.07,D,True);box(0,-.49,.75,.21,.08,.56,D)
 if k=='box':
  box(0,0,.99,2.76,2.06,1.98,Y,.17);box(0,0,1.93,2.79,2.09,.26,F);box(0,0,1.8,.61,2.13,.59,W)
  box(-.55,-1.05,.72,1.02,.09,.74,W)
  for i in range(4):box(-.55,-1.11,.5+i*.13,.7,.04,.052,D)
 if k in ['clerk','person','guest','other']:
  col={'clerk':B,'person':B,'guest':G,'other':R}[k]
  cyl(0,0,.55,.63,1.07,col);ball(0,0,1.52,.63,F);ball(0,.07,1.83,.53,D)
  for x in [-.2,.2]:ball(x,-.591,1.56,.052,D)
  if k=='clerk':
   box(0,-.72,.47,3.51,1.07,.93,W);box(0,-.74,.93,3.69,1.23,.16,Y);box(0,-1.29,.48,1.99,.08,.54,B)
   txt('LOBBY',0,-1.35,.47,.4,W);cyl(1,-.69,1.1,.26,.16,D);ball(1,-.69,1.18,.16,Y)
 if k=='room':
  tile(4.4,3);box(0,1.4,1.35,4.4,.16,2.7,W);box(-2.1,0,1.35,.2,3,2.7,A)
  box(-.76,.12,.34,1.9,2.3,.68,W,.22);box(-.76,-.38,.68,1.96,1.36,.31,B,.14)
  box(-.66,.78,.81,1.36,.53,.3,W,.15);box(1.14,1.22,1,1.08,.11,2,Y);ball(1.5,1.1,.9,.08,D)
  box(.63,.69,.45,.59,.67,.9,F);cyl(.66,.61,1.29,.044,.74,D);cyl(.66,.61,1.65,.27,.35,W)
def light(pos,power,r,color):
 b.ops.object.light_add(type='AREA',location=pos)
 o=b.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=r;o.data.color=color
 o.rotation_euler=(-Vector(pos)).to_track_quat('-Z','Y').to_euler()
def render(k):
 b.ops.object.select_all(action='SELECT');b.ops.object.delete(use_global=False)
 icon(k)
 pts=[o.matrix_world@Vector(p) for o in S.objects for p in o.bound_box]
 light((-4,-5,9),1050,6,(1,.89,.74));light((5,1,6),500,5,(.68,.8,1))
 b.ops.object.camera_add(location=(6,-12,6.6));cam=b.context.object;S.camera=cam
 cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler()
 b.context.view_layer.update()
 proj=[cam.matrix_world.inverted()@v for v in pts]
 x,y=[(min(v[i] for v in proj),max(v[i] for v in proj)) for i in (0,1)]
 cam.data.type='ORTHO';cam.data.ortho_scale=1.06*max(x[1]-x[0],y[1]-y[0])
 cam.location+=cam.rotation_euler.to_matrix()@Vector((sum(x)/2,sum(y)/2,0))
 S.render.resolution_x=S.render.resolution_y=960 if k in ('hotel','school','computer','server','house','room') else 720
 S.render.filepath=str(root/'public'/'models'/(k+'.png'))
 b.ops.render.render(write_still=True)
 print('FINISHED MODEL',k,flush=True)
for k in 'hotel computer server school house office room router clerk truck mail box lock safe person guest other'.split():
 if not (root/'public'/'models'/(k+'.png')).exists():render(k)
