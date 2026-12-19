"""Blender 4.3. Run with blender -b -P model/xianlin.py from project root."""
import bpy,gzip,json,math
from pathlib import Path
from math import sin,cos,pi
from mathutils import Vector
root=Path(__file__).resolve().parent
data=json.load(gzip.open(root/'plan.json.gz'))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.name='NJUPT · 仙林校区'
sc.unit_settings.system='METRIC'
paint={};groups={};shells=[];details=[]
def group(name):
    if name not in groups:
        groups[name]=bpy.data.collections.new(name)
        sc.collection.children.link(groups[name])
    return groups[name]
def mat(c):
    if c not in paint:
        m=paint[c]=bpy.data.materials.new(c)
        m.diffuse_color=tuple((int(c[i:i+2],16)/255)**2.2 for i in (1,3,5))+(1,)
    return paint[c]
white='#f5f2e9';cream='#e7e1d5';stone='#d1cabb';glass='#385468';blue='#577589';metal='#9fa8a9';steel='#414a50'
tops=[4,5,7,11,19,29,39,45,48,56,62,68,71,77,83,89,95,101,105,117,121,127,129,134,136,154,162,174,183,185,189]
names='教一 圆楼 南门 行政楼 教二 教三 教四 材料学科楼 教学连廊 图书馆 梅苑 兰苑 竹苑 菊苑 桃苑 李苑 柳苑 桂苑 荷苑 教师公寓 食堂 东区连廊 体育场馆 大活与剧场 事务中心与门诊部 樱苑 校门及配楼 学科楼群 梧桐苑 第四食堂 柔性电子'.split()
def zone(i):
    k=next(k for k,t in enumerate(tops) if i<t)
    return '%02d · '%(k+1)+names[k]
def library(x,z):return 489<x<554 and 795<z<888
corners=[(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]
faces=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
class Mesh:
    def __init__(self,i,title,x,z,a=0):
        self.label='%03d · '%i+title;self.layer=zone(i) if i<189 else '32 · 原有配套'
        self.x=x;self.z=z;self.a=a;self.v=[];self.f=[];self.colors=[];self.indices=[]
    def __call__(self,u,y,v,w,h,d,c,angle=0):
        n=len(self.v)
        for i,j,k in corners:
            self.v.append((u+i*w*.5*cos(angle)-j*d*.5*sin(angle),-v+i*w*.5*sin(angle)+j*d*.5*cos(angle),y+k*h*.5))
        self.f.extend(tuple(n+t for t in face) for face in faces)
        if c not in self.colors:self.colors.append(c)
        self.indices.extend([self.colors.index(c)]*6)
    def finish(self,bake=False):
        if not self.v:return
        m=bpy.data.meshes.new(self.label);m.from_pydata(self.v,[],self.f)
        for c in self.colors:m.materials.append(mat(c))
        m.polygons.foreach_set('material_index',self.indices);m.update()
        ob=bpy.data.objects.new(self.label,m);group(self.layer).objects.link(ob)
        ob.location=(self.x,-self.z,0);ob.rotation_euler.z=self.a
        if bake:
            ob['game']='detail'
            for n in range(0,len(m.vertices),8):
                o,X,Y,Z,t=[m.vertices[n+j].co for j in [0,1,3,4,6]]
                dx=X-o;u,v,y=(o+t)/2;a=self.a
                x=self.x+u*cos(a)-v*sin(a);z=self.z-u*sin(a)-v*cos(a)
                details.append([round(k,4) for k in (x,y,z,dx.length,(Z-o).length,(Y-o).length)]+[self.colors[m.polygons[n//8*6].material_index],round(a+math.atan2(dx.y,dx.x),5)])
        return ob
def grille(p,x,y,z,w,d,n):
    p(x,y,z,w,.22,d,steel)
    for j in range(n):p(x+(j+.5-n/2)*w/n,y+.15,z,w/n*.72,.16,d-.1,metal)
    for s in (-1,1):p(x,y+.22,z+s*d/2,w+.25,.32,.14,cream)
def skylight(p,x,y,z,w,d):
    p(x,y,z,w,.54,d,stone);p(x,y+.32,z,w-.24,.13,d-.22,blue)
    for j in range(-3,4):p(x+j*w/8,y+.41,z,.098,.14,d,white)
    p(x,y+.41,z,w,.14,.1,white)
def holes(p,x,y,z,w,h,s):
    p(x,y,z,.24,h,w,glass)
    for j in range(4):p(x+.22*s,y,z+(j/3-.5)*w,.3,h+.16,.47,cream)
    for k in range(13):p(x+.215*s,y+(k/12-.5)*h,z,.28,.58,w,cream)
p=Mesh(0,'四翼天井和穿孔山墙',441,1186.5)
for s in (-1,1):
    for i in range(6):
        p(0,.22+3.35*i,s*15.68,46.3,.48,.58,cream)
        p(0,.21+3.35*i,s*6.22,24,.33,.79,white)
    for i in range(-4,5):
        p(i*5.22,8.5,s*15.72,.71,17,.68,stone)
        p(i*5.22,3.42,s*16,.86,6.84,.54,cream)
    for i in (-1,1):
        holes(p,s*23.11,8.7,i*10.64,3.54,13.8,s)
        holes(p,s*23.11,8.7,i*4.1,2.94,13.8,s)
    p(0,17.76,s*11,45.1,.21,7.6,'#bdb6a7')
    for j in range(-9,10):p(j*2.29,17.878,s*11,.042,.04,7.7,'#999487')
    grille(p,17+s*2.22,18.45,0,3.6,10.7,13)
p(17,18.03,0,13.1,.6,13.55,stone)
for k in range(22):
    t=pi*k/21
    p(-13+2.42*sin(t),8.56,2.41*cos(t),.355,17,.18,'#52868d',t)
    if k%3==0:p(-13+2.5*sin(t),8.56,2.5*cos(t),.115,17.3,.2,white,t)
for k in range(6):
    for j in range(12):
        t=pi*(j+.5)/12
        p(-13+2.47*sin(t),3.45*k+.14,2.47*cos(t),.67,.22,.27,white,t)
p(-1,.07,0,23.95,.14,12.86,'#cec5b0');p(-1,.17,0,14,.2,6.7,'#84a370')
p.finish(True)
p=Mesh(5,'钢格栅连廊',482,1186)
p(0,15.45,0,39,.82,11.87,'#383e41')
for s in (-1,1):
    p(0,16.76,5.9*s,39.1,1.95,.31,'#393f41')
    p(0,17.88,5.92*s,39.18,.25,.48,'#5b5d58')
    p(0,15.11,5.9*s,39.2,.37,.47,'#282f33')
    for j in range(73):p((j-36)*.53,16.74,s*6.08,.105,1.86,.18,'#676861')
    for x in (-15.7,14.8):
        p(x,7.51,4.37*s,.84,15,1.04,white)
        p(x,14.28,4.37*s,2.36,1.38,1.53,stone)
    for k in (-1,1):grille(p,s*10.3+k*1.19,17.81,0,1.9,10.55,7)
for i in range(64):
    x=(i-31.5)*.606
    if not 7.95<abs(x)<12.68:p(x,17.67,0,.36,.52,11.69,'#444745')
for k in range(21):p(0,18.02,(k-10)*.52,4.06,.19,.4,'#94785c')
for x in (-2.12,2.12):p(x,18.19,0,.17,.46,11.32,'#c3b295')
p.finish(True)
p=Mesh(4,'校史馆 · 中空方环',516,1186)
p(0,24.35,0,14,.18,11,'#495353')
for s in (-1,1):
    p(0,25.98,s*5.52,15,3.44,.51,'#a33e36');p(s*7.25,25.98,0,.5,3.44,10.56,'#96342f')
    for k in range(6):
        p(0,24.51+k*.601,s*5.55,15.2,.12,.63,'#bb4940')
        p(s*7.32,24.51+k*.601,0,.63,.12,10.82,'#b34339')
    grille(p,-11.97+s*1.99,24.57,0,3.52,15.6,12)
    p(0,27.73,s*5.53,15.38,.21,.8,stone);p(s*7.28,27.73,0,.8,.21,10.79,stone)
    for j in range(21):
        t=(j-10)*pi/36+(pi if s<0 else 0)
        p(15.63*sin(t),20.91,15.63*cos(t),1.42,.34,.54,stone,t)
for k in range(13):p(20.1,16.24,(k-6)*.93,7.26,.34,.46,steel)
for k in range(3):p(12,24.7,4.6*(k-1),4.4,.69,3.87,'#b4aea1')
p.finish(True)
def residence(i,p,w):
    # Five residential storeys. The folded east block has two axes.
    ochre='#aa7350';sand='#e2cbb1';slate='#475760';rail='#78919b'
    if i in (181,182):
        for k in range(4):
            for s in (-1,1):
                p(0,k*3.5+.18,s*4.12,4.1,.36,.42,cream)
                for j in (-1,0,1):p(j*1.25,k*3.5+1.78,s*4.08,.09,3.36,.19,steel)
        return
    n=round((w-4)/3.2);bay=(w-4)/n
    p(0,17.95,0,w-.42,.38,11.53,'#d9dee0')
    for s in (-1,1):
        p(0,18.22,s*5.92,w+.22,.33,.29,white)
        p(s*(w/2-.85),8.8,0,1.75,17.6,12.54,sand)
        p(s*(w/2+.06),9,0,.18,17.92,9.73,cream)
        p(s*(w/2+.18),8.97,-1.24,.17,16.5,2.28,glass)
        for k in range(1,6):p(s*(w/2+.3),3.42*k,-1.24,.32,.29,2.53,white)
    for j in range(n+1):
        u=(j-n*.5)*bay
        p(u,8.86,6.56,.24,17.66,1.44,white if j%3 else sand)
        if j%3==0:p(u,8.86,7.31,.29,17.64,.14,ochre)
        p(u,18.18,0,.067,.08,11.1,metal)
    for k in range(5):
        t=k*3.5
        p(0,t+.15,6.73,w-3.75,.3,1.65,white)
        p(0,t+1.24,7.48,w-3.93,.095,.12,slate)
        p(0,t+.39,7.41,w-3.96,.16,.1,slate)
        p(0,t+.1,-6.14,w-.28,.21,.44,cream)
        for j in range(n):
            u=(j+.5-n*.5)*bay
            p(u,t+.81,7.41,bay-.19,.74,.072,rail if (j+k+i)%4 else '#617982')
            p(u,t+.81,7.48,.065,.91,.09,cream)
            if not k and abs(u)<5.3:continue
            p(u+.38,t+1.53,6.09,.11,2.74,.19,slate)
    p(0,17.79 if i==179 else 17.71,6.54,w-.35,.34,2.22,white)
    for s in (-1,1):
        u=s*w*.285
        p(u,9.03,-6.27,3.23,18.06,.77,sand)
        p(u,9,-6.7,2.04,16.77,.19,glass)
        for k in range(10):p(u,1.04+1.74*k,-6.84,2.25,.16,.21,white)
        p(u,18.91,-3.69,3.48,1.7,5.91,cream)
        p(u,19.83,-3.69,3.73,.21,6.29,white)
    for j in range(max(1,n//3)):
        p((j-(n//3-1)*.5)*5.3,18.31,2.34,4.81,.29,1.95,'#b6c9d0')
    if i in (174,177):
        for j in range(-3,4):p(j*1.74,3.762,8.77,.094,.14,1.83,steel)
        p(0,1.76,7.63,11.04,3.52,.28,glass)
        for j in range(-3,4):p(1.76*j,1.7,7.86,.12,3.4,.24,cream)
        for s in (-1,1):
            p(s*5.46,1.87,8.14,.54,3.74,1.22,ochre)
            p(s*.22,1.36,8,.065,1.03,.11,'#efd699')
        p(0,3.52,8.41,11.96,.38,2.68,white)
        p(0,3.58,9.79,11.94,.27,.12,ochre)
    if i==180:
        p(-8.62,18.42,0,5.78,.42,13.17,cream)
        p(-8.62,18.67,0,5.99,.13,13.39,white)
    if i==179:
        # Raised seam covers the intersection of the two flat roofs.
        for side in (-1,1):
            p(side*17.92,18.53,0,7.42,.49,12.79,stone)
            p(side*17.92,18.81,0,7.64,.14,12.96,white)
            for k in (-1,0,1):p(side*17.92+k*1.98,18.91,0,.091,.082,12.62,metal)
        # Angled stair landing joining the short return.
        p(18.63,9.28,0,3.85,18.56,12.49,cream)
        p(18.63,19.02,0,4.18,.19,12.85,white)
        for k in range(5):p(18.61,1.93+3.5*k,6.3,2.97,2.4,.17,blue)

def institute(i,p,w,d,h):
    ash='#b6afa4';ink='#2b4659';alloy='#8f999e';lime='#e9e6de'
    p(0,h+.8,0,w-.45,.27,d-.44,'#beb9b1')
    for j in range(1,round(w/2.5)):p((j/round(w/2.5)-.5)*w,h+.961,0,.052,.06,d-.58,alloy)
    for j in range(1,round(d/2.5)):p(0,h+.962,(j/round(d/2.5)-.5)*d,w-.58,.06,.052,alloy)
    for s in (-1,1):
        p(0,h+.98,s*(d/2-.1),w,.35,.24,lime)
        p(s*(w/2-.1),h+.98,0,.24,.35,d,lime)
    side=i>=187
    span=w if not side else d
    for s in (-1,1):
        def panel(u,y,v,W,H,D,c):
            if side:p(s*(w/2+v),y,u,D,H,W,c)
            else:p(u,y,s*(d/2+v),W,H,D,c)
        n=round(span/3.4)
        for j in range(n+1):
            u=(j/n-.5)*(span-.68)
            if i==185 and s<0 and abs(u)<7:continue
            panel(u,h*.5,.24,.46 if j%3 else .89,h,.62,lime if j%3 else ash)
        for k in range(1,round(h/3.55)):
            y=h*k/round(h/3.55)
            panel(0,y,.23,span,.48,.64,lime)
            panel(0,y-.27,.49,span,.095,.27,ink)
        panel(0,h+.17,.37,span+.45,.46,1.17,white)
        if not side:
            p(s*20.06,h*.5,0,.21,h,d-.27,lime)
            p(s*20.19,h*.5,0,.17,h-.48,3.61,ink)
            for k in range(1,5):p(s*20.3,k*h/5,0,.3,.18,3.74,alloy)
    if i==185:
        p(0,7.94,-5.8,12.96,15.88,.56,ink)
        p(0,12.38,-6.69,20.12,2.56,.31,ink)
        for k in (-1,1):p(0,12.38+k*1.31,-6.73,20.46,.11,.43,metal)
        for j in range(-5,6):p(j*1.17,7.88,-6.15,.11,15.76,.25,alloy)
        for k in range(1,7):p(0,k*2.23,-6.18,12.37,.11,.22,alloy)
        for s in (-1,1):
            p(s*6.68,8.14,-5.98,.93,16.28,1.6,cream)
            for j in range(1,13):p(s*6.68,j*1.26,-6.8,.92,.041,.065,alloy)
            p(s*5.81,2.26,-8.07,.28,4.52,.32,steel)
            p(s*2.26,1.66,-6.58,3.93,3.32,.19,blue)
            for j in (-1,0,1):p(s*2.26+j*1.92,1.65,-6.77,.1,3.3,.18,cream)
        p(0,4.51,-7.47,15.37,.28,4.54,metal)
        for j in range(-6,7):p(j*1.18,4.71,-7.53,.1,.2,4.61,steel)
        p(0,4.51,-9.8,15.55,.42,.21,lime)
        p(0,16.3,-5.5,14.4,.61,2.73,lime)
        grille(p,-11.9,17.22,0,9,4.7,11)
    if i==187:
        # West services deck with paired condenser banks and parallel ducts.
        p(0,h+1,0,8.37,.31,18.7,steel)
        for s in (-1,1):
            for j in range(-3,4):
                u=s*2.42;v=j*2.53
                p(u,h+1.86,v,2.43,1.44,2.24,lime)
                p(u,h+2.61,v,1.62,.13,1.63,ink)
                for k in (-1,0,1):p(u+k*.43,h+2.7,v,.11,.11,1.65,metal)
            p(s*.41,h+1.64,0,.59,.67,18.27,alloy)
    if i==188:
        p(0,h+1.61,4.29,6.43,1.59,8,ash)
        p(0,h+2.53,4.29,6.72,.29,8.23,lime)
    if i==186:
        for j in range(3):grille(p,-14+j*5.1,h+1.23,0,4.21,4.82,6)
        for s in (-1,1):
            p(s*7,2.02,-5.37,.34,4.04,.36,steel)
        p(0,4.16,-5.1,16,.25,2.23,white)
        p(0,.047,-15,19.91,.09,19.91,'#c5c0b6')
        for j in range(-5,6):p(0,.105,-15+j*1.7,19.68,.025,.052,alloy)
        for j in (-1,1):
            p(1.51*j,.11,-15,.12,.03,19.66,steel)
            for k in (-1,1):
                p(j*4.97,.57,-15+k*5.3,5.67,.12,.55,'#9c6443')
                p(j*4.97,.26,-15+k*4.32,6.34,.34,1.42,'#5a8050')
            p(j*8.03,.31,-15,.42,.45,10.12,cream)
            p(j*1.88,.29,-15,.41,.43,10.12,cream)
        p(0,2.16,-4.7,7.11,4.32,.36,glass)
        for j in range(-2,3):p(j*1.68,2.11,-4.97,.11,4.22,.18,alloy)
        for j in range(-5,6):p(j*1.41,4.35,-5.36,.14,.16,2.26,metal)
        for s in (-1,1):
            p(s*4.97,.13,-15,6.6,.15,10.59,'#77936d')
            for k in (-1,1):p(s*4.97,.33,-15+k*5.3,6.71,.49,.44,cream)

def wing(i,r):
    x,z,w,d,h,kind,a,c,f=r
    if library(x,z):return
    if kind=='dorm':c='#f5eee9' if i<77 else '#f3e9e2' if i<105 else '#f3f1ed'
    if 11<=i<=44 and kind!='glass':c='#faf9f4'
    if i in (117,118,119,183):c='#f5efe5'
    m=Mesh(i,'主体',x,z,a);m(0,f+h*.5,0,w,h,d,cream if kind!='glass' else blue)
    ob=m.finish();ob['type']=kind;ob['game']='shell';ob['tint']=c
    X,Z,Y=ob.location
    W,D,H=ob.data.vertices[6].co-ob.data.vertices[0].co
    shells.append([round(X,4),round(-Z,4),round(W,4),round(D,4),round(H,4),kind,round(ob.rotation_euler.z,6),c,f])
    m=Mesh(i,'窗带示意',x,z,a);levels=max(1,round(h/3.55));top=f+h
    for s in (-1,1):
        for axis,length,dist in [(0,w,d),(1,d,w)]:
            n=max(1,round(length/3.12))
            for k in range(levels):
                for j in range(n):
                    u=length*((j+.5)/n-.5);v=s*(dist*.5+.02)
                    m(v if axis else u,f+(k+.52)*h/levels,u if axis else v,length/n*(.9 if kind in ('band','glass') else .72),h/levels*(.82 if kind=='glass' else .58),.064,[glass,blue,'#476477','#506d7f'][(i+j*3+k*7)%4],pi*.5*axis)
    m.finish()
    if i<5:return
    p=Mesh(i,'屋顶与立面',x,z,a)
    if 174<=i<=182:residence(i,p,w)
    elif 185<=i<=188:institute(i,p,w,d,h)
    elif i in (45,46) or 121<=i<=126:
        for s in (-1,1):
            n=math.ceil(d/3.4)
            for j in range(1,n):p(s*(w/2+.16),f+h/2,d*(j/n-.5),.37,h,.21,white)
            p(s*(w/2+.16),f+.33,0,.45,.64,d,stone)
        p(0,top+.74,0,w*.68,.26,d-.85,blue)
    elif i==127:
        # The west end faces the lawn, opposite the long glazed hall.
        p(0,19.32,0,w+.65,1.28,d+.82,'#7ebdc9')
        for k in range(-12,13):p(k*2.24,19.99,0,.104,.14,d+.23,'#adced0')
        for side in (-1,1):
            p(0,19.65,side*19.14,w+.88,1.22,4.08,stone)
            p(0,20.31,side*17.28,w+.8,.48,.23,steel)
            p(0,20.2,side*20.95,w+1,.69,.4,white)
            for j in range(-6,7):p(j*4.31,10.35,side*21.2,.45,19.53,.76,cream)
        p(-29.53,10.38,0,1.03,20.76,42.63,'#eeeade')
        for j in range(-6,7):p(-30.069,10.27,j*3.14,.06,20.52,.05,'#c9c5bb')
        for j in range(1,9):p(-30.078,j*2.39,0,.052,.055,42.56,stone)
        p(-30.23,2.08,0,.36,4.16,8.72,glass)
        for j in range(-3,4):p(-30.53,2.08,j*1.31,.19,4.17,.122,metal)
        p(-30.99,4.26,0,2.42,.43,10.4,cream)
        for j in range(3):p(-30.8-j*.6,.105*(3-j),0,.8,.21*(3-j),10.44,stone)
        for j in range(-6,7):p(j*4.1,18.53,-21.33,3.82,1.86,.24,glass)
    elif i==128:
        for s in (-1,1):
            for j in range(-9,10):
                y=top+3.16-.02*j*j
                p(j*w/21,(top+y)/2,s*(d/2+.14),w/21-.04,y-top,.3,blue)
                p(j*w/21,y+.03,s*(d/2+.19),w/21+.05,.32,.55,white)
            for j in range(-6,7):p(s*(w/2+.23),h/2,j*d/14,.55,h,.44,white)
            for j in range(1,4):p(s*(w/2+.5),h*j/4,0,.77,.31,d,stone)
    elif kind=='dorm':
        for s in (-1,1):
            u=s*(w/2-.97)
            p(u,top/2,-d/2-.255,1.85,h,.59,'#d1c4bb' if i<105 else '#ddd9d0')
            p(u,top+.54,-.05,2.12,.36,d+.9,white)
            if w>38 or s==1:
                u=s*w*.26 if w>38 else 0
                p(u,top*.51,-d*.5-.38,2.68,h*1.02,.8,stone)
                p(u,top*.53,-d*.5-.83,1.78,h*.86,.16,glass)
                for k in range(1,6):p(u,k*h/6,-d*.5-.948,1.81,.22,.2,white)
                p(u,top+1.04,-d*.28,3.07,1.26,d*.55,cream)
                p(u,top+1.73,-d*.28,3.36,.21,d*.61,steel)
        if i<105:
            south=i<77
            for k in range(1,6):p(0,k*h/6,-d/2-.19,w-.26,.18,.44,white)
            # Slab, inset roof field and end stair cores visible on the aerials.
            p(0,top+.77,0,w-.68,.27,d-.62,'#bbc5c6' if south and w>35 else '#baafa3')
            for j in range(-2,3):p(j*w*.164,top+.926,0,.061,.046,d-.72,'#8a8881')
            for side in (-1,1):
                p(0,top+.95,side*(d/2-.16),w+.16,.37,.43,cream)
                u=side*(w/2-1.96)
                if south or w<37:
                    p(u,top+.98,0,3.77,1.42,d-.12,'#b5aea4')
                    p(u,top+1.76,0,4.03,.21,d+.26,white)
                    p(u,top+1.92,0,3.13,.19,d-1.09,blue if south else steel)
                p(side*(w/2+.26),h/2,0,.42,h-.14,d*.7,'#d4cec1')
                p(side*(w/2+.5),h/2,0,.1,h-.68,1.42,glass)
                for j in range(1,6):p(side*(w/2+.61),h*j/6,0,.18,.25,1.52,cream)
            if not south:
                for j in range(1,6):p(0,h*j/6,4.96,w,.18,.23,cream)
        else:
            for j in range(-2,3):p(j*w*.164,top+.89,1.86,.16,.24,4.1,metal)
    elif 11<=i<=38:
        p(0,top+.74,0,w-.61,.2,d-.55,'#c2b8a8')
        for j in range(-3,4):p(j*w/8,top+.854,0,.05,.05,d-.54,'#9d998c')
        if w>d:
            for side in (-1,1):
                p(side*(w*.5+.24),h/2,0,.51,h,d*.82,cream)
                holes(p,side*(w*.5+.56),h*.51,0,2.94,h*.78,side)
            if i in (11,19,29,15,23,33):
                p(0,top+.98,1.97,11.42,.37,2.85,metal)
                for j in range(-3,4):
                    p(j*1.56,top+1.27,1.97,1.36,.43,2.57,stone)
            if i in (27,37):
                for side in (-1,1):
                    p(side*14,top+1.52,0,5.46,2.42,12.4,blue)
                    p(side*14,top+2.81,0,6.02,.31,12.9,stone)
        else:
            for side in (-1,1):
                for j in range(1,5):p(side*(w/2+.18),j*h/5,0,.46,.32,d-.26,cream)
            if i in (18,26,36):
                for j in range(-3,4):
                    for k in (-1,1):
                        p(k*1.13,top+1.03,j*1.92,2.16,.43,1.8,'#8aa7ac')
                        p(k*1.13,top+1.28,j*1.92,2.16,.11,.085,white)
            if i in (14,16,22,24,32,34):
                p(0,top+1.26,4.5,4.72,1.22,5.46,stone)
                for side in (-1,1):
                    for end in (-1,1):p(side*2.21,top+2.72,4.5+end*2.51,.23,2.09,.23,steel)
                    p(side*2.21,top+3.71,4.5,.26,.23,5.27,steel)
                    p(0,top+3.71,4.5+side*2.51,4.67,.23,.26,steel)
    elif 39<=i<=44:
        if w>d:
            skylight(p,w*.15,top+.9,d*.19,min(w*.42,15),d*.29)
            for s in (-1,1):
                p(s*(w*.5+.24),h/2,0,.51,h,d*.82,cream)
                holes(p,s*(w*.5+.56),h*.51,0,2.94,h*.78,s)
        else:
            p(0,top+.82,0,w-.81,.22,d-.62,'#b6af9f')
            for s in (-1,1):
                for j in range(1,5):p(s*(w/2+.18),j*h/5,0,.46,.32,d-.26,cream)
    elif i in (118,119):
        p(0,top+.84,0,w-.94,.38,d-1,'#bbb2a4')
        for j in range(-6,7):p(0,top+1.064,j*4,w-.87,.079,.082,'#928c83')
        for j in range(-3,4):p(j*w/8,top+1.06,0,.092,.075,d-.97,'#938b83')
        for side in (-1,1):
            p(side*(w/2-1.27),top+1.17,0,2.03,.61,d-1,stone)
            p(side*(w/2-.28),top+1.54,0,.21,.25,d-.32,steel)
        if i==118:
            for j in (-1,1):
                p(0,top+1.31,j*11,18,.73,.46,stone)
                grille(p,9,top+1.64,j*7,3.35,10,8)
            p(10,top+1.69,-19,4,.27,6,'#307dab')
        else:
            p(0,top+1.49,-3,5.9,1.04,1.43,cream)
            for j in range(-2,3):p(j,top+1.44,-2.25,.63,.43,.12,blue)
    elif i in (117,183,184):
        for s in (-1,1):
            for j in (1,2,3):p(0,top*j/3,s*(d*.5+.38),w+1.2,.32,1.12,cream)
            for j in range(-4,5):p(j*w/10,top*.5,s*(d*.5+.31),.39,h,.7,'#cfb9a6')
            grille(p,w*.26*s,top+.96,d*.19,w*.23,d*.27,7)
    elif 162<=i<=173:
        if w>d:
            for s in (-1,1):
                p(s*(w/2-.92),h*.51,-d*.5-.24,1.81,h*1.02,.6,cream)
                p(s*(w/2+.24),h*.5,0,.5,h,d*.51,stone)
                p(s*(w/2+.54),h*.49,0,.21,h*.84,2.66,blue)
                for j in range(1,levels):p(s*(w/2+.69),j*h/levels,0,.28,.26,2.83,white)
            for j in range(1,levels):p(0,j*h/levels,-d*.5-.24,w,.26,.58,white)
            # Terracotta surround at the end bay, two layers of recessed curtain wall.
            side=-1 if i in (162,168,170,173) else 1
            u=side*(w/2-4.75);v=d/2+1.05;y=h*.51
            p(u,y,v,6.59,7.78,.39,'#293f52')
            for j in (-2,-1,0,1,2):p(u+j*1.22,y,v+.24,.085,7.52,.16,metal)
            for k in (-1,1):
                p(u+k*3.52,y,v+.19,.7,8.67,.88,'#ac5039')
                p(u,y+k*4.06,v+.22,7.53,.69,.91,'#be6447')
            p(u,y,v+.32,6.45,.27,.23,stone)
            p(0,h+.79,0,w-.61,.29,d-.61,'#bdb3a5')
            for j in range(-4,5):p(j*w*.101,h+.96,0,.064,.049,d-.54,'#989183')
            for j in (-1,0,1):p(0,h+.965,j*3.3,w-.74,.05,.068,'#989183')
            for j in range(round(w/3.1)):p((j+.5-round(w/3.1)/2)*3.1,2.09,v-.74,.26,4.18,.61,stone)
        else:
            for s in (-1,1):
                for j in range(-3,4):p(s*(w*.5+.14),top*.51,j*d/8,.46,h,.27,white)
    elif w>=15 and h>7:
        if i==129:
            p(0,top+1,0,27,1.2,14,stone)
            for j in range(-6,7):p(j*1.96,top+1.64,0,1.87,.31,13.76,metal)
        else:skylight(p,w*.13,top+.93,d*.2,w*.41,d*.29)
        for s in (-1,1):
            for j in range(1,levels):
                p(s*(w*.5+.19),f+j*h/levels,0,.66,.27,d+.52,white)
                if i<11:p(0,j*h/levels,s*(d*.5+.19),w+.26,.27,.56,white)
            for j in (-1,1):p(s*(w*.5-.68),f+h*.5,j*(d*.5+.17),1.07,h,.49,cream)
    else:
        p(0,top+.86,0,w+.48,.3,d+.55,'#bdc3bf')
        for s in (-1,1):p(s*(w*.5-.18),f+h*.5,-d*.5-.14,.46,h,.4,stone)
    p.finish(True)
for i,r in enumerate(data['base']):wing(i,r)
assert len(shells)==181 and all(min(r[3:6])>0 for r in details)
# Five rings on the west end. The web renderer reuses the same radii and centres.
rings=[]
X,Z=data['base'][127][:2]
for n,(u,y,col) in enumerate([(-5,13.2,'#1878b2'),(0,13.2,'#252a2f'),(5,13.2,'#c83932'),(-2.5,11.04,'#e9b32a'),(2.5,11.04,'#398953')]):
    a=.48-pi/2
    x=X-30.23*cos(.48)-u*sin(.48);z=Z+30.23*sin(.48)-u*cos(.48)
    bpy.ops.mesh.primitive_torus_add(major_radius=2.19,minor_radius=.225,major_segments=48,minor_segments=8,location=(x,-z,y),rotation=(pi/2,0,a))
    ob=bpy.context.object;ob.name='体育馆西立面 · 环 '+str(n+1);ob.data.materials.append(mat(col))
    sc.collection.objects.unlink(ob);group(zone(127)).objects.link(ob)
    rings.append([round(x,4),y,round(z,4),2.19,.225,col,round(a,6)])
extras={}
for x,y,z,w,h,d,c,a,typ in data['parts']:
    if any(abs((x-x0)*cos(a0)-(z-z0)*sin(a0))<w0/2+1.2 and abs((x-x0)*sin(a0)+(z-z0)*cos(a0))<d0/2+4.9 for x0,z0,w0,d0,_,_,a0,*_ in data['base'][174:183]+data['base'][185:]):continue
    dx=x-X;dz=z-Z
    if abs(dx*cos(.48)-dz*sin(.48))<30 and abs(dx*sin(.48)+dz*cos(.48))<23 and y>18:continue
    if library(x,z) or y<.03 or w>87 or d>68:continue
    if typ not in ('flat','roof','lamp') and any(abs(X-x)+abs(Z-z)+abs(W-w)+abs(D-d)<.001 for X,Z,W,D,*_ in data['base']):continue
    if typ=='roof':c='#c5c1b8'
    if typ=='glass':c=blue
    k=(round(x/100),round(z/100))
    if k not in extras:extras[k]=Mesh(189,'底图 %d-%d'%k,100*k[0],100*k[1])
    extras[k](x-k[0]*100,y,z-k[1]*100,w,h,d,c,a)
for m in extras.values():m.finish()
m=Mesh(189,'旗杆与基座',494,1234)
for k in (-3,0,3):
    m(k,8.6,0,.17,17.2,.17,metal);m(k,.25,0,.68,.5,.68,stone)
m.finish()
for j in range(7):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=15.81 if j<6 else 15.41,depth=1.02 if j<6 else 20.19,location=(516,-1186,.82+j*3.86 if j<6 else 10.1))
    ob=bpy.context.object;ob.name='圆楼 · 楼板' if j<6 else '玻璃幕墙';ob.data.materials.append(mat(white if j<6 else glass))
    sc.collection.objects.unlink(ob);group(zone(4)).objects.link(ob)
def camera(name,eye,focus,scale):
    cam=bpy.data.cameras.new(name);cam.type='ORTHO';cam.ortho_scale=scale;cam.clip_end=4000
    ob=bpy.data.objects.new(name,cam);group('33 · 预览').objects.link(ob)
    ob.location=eye;ob.rotation_euler=(Vector(focus)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
    return ob
camera('南门组团',(525,-1350,120),(481,-1186,14),142)
camera('体育馆西侧',(265,-460,72),(374,-456,11),105)
camera('教学区',(600,-1310,235),(408,-1055,10),346)
camera('梧桐苑折翼',(302,-714,139),(237,-599,9),154)
sc.camera=camera('柔性电子大楼',(244,-482,108),(350,-553,8),79)
camera('校区总图',(600,-1250,1200),(423,-791,9),1920)
bpy.ops.object.light_add(type='SUN',location=(300,-1300,240));sun=bpy.context.object
sun.rotation_euler=(.54,-.55,.44);sun.data.energy=2.7;sun.data.angle=.065
sc.world=bpy.data.worlds.new('Neutral');sc.world.color=(.68,.77,.91)
floor=Mesh(189,'展台',450,800);floor(0,-.41,0,5000,.54,5000,'#dedfd9');floor.finish().hide_set(True)
sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.use_denoising=False
sc.render.resolution_x=1500;sc.render.resolution_y=910;sc.render.resolution_percentage=100
sc.render.filepath='//Flex-'
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        sp=area.spaces.active;sp.clip_end=5000;sp.shading.color_type='MATERIAL';sp.shading.show_cavity=True
        sp.region_3d.view_location=(350,-553,10);sp.region_3d.view_distance=108;sp.region_3d.view_rotation=sc.camera.rotation_euler.to_quaternion()
        sp.overlay.show_floor=False;sp.overlay.show_extras=False
bpy.ops.object.select_all(action='DESELECT')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'NJUPT-Xianlin.blend'),compress=True)
def rows(arr):return '[\n'+',\n'.join(json.dumps(r,separators=(',',':')) for r in arr)+'\n]'
target=root.parent/'src'/'panorama.js'
target.write_text('// Generated by Blender · model/xianlin.py\nexport const shells='+rows(shells)+'\nexport const details='+rows(details)+'\nexport const rings='+rows(rings)+'\n')
print('Baked',len(shells),len(details),'objects',len(sc.objects),flush=True)
