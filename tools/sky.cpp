#include <algorithm>
#include <math.h>
#include <stdio.h>
#include <random>
using namespace std;
float lut[128*128*128];
inline float mix(float a,float b,float f){return a+(b-a)*f;}
inline float sat(float v){return max(0.f,min(1.f,v));}
inline float fade(float f){return f*f*(3-2*f);}
inline float noise(float x,float y,float z){
 int a=floorf(x),b=floorf(y),c=floorf(z);x=fade(x-a);y=fade(y-b);z=fade(z-c);
 int i=(a&127),j=((a+1)&127),k=((b&127)<<7),l=(((b+1)&127)<<7);
 auto layer=[&](int g){
 float *p=lut+((g&127)<<14);return mix(mix(p[k+i],p[k+j],x),mix(p[l+i],p[l+j],x),y);};
 return mix(layer(c),layer(c+1),z);
}
float density(float x,float y,float z,bool detail=true){
 float env=(noise(x*.16,6.2,z*.16)-.57)*1.02;
 float f=(1.18-y)*.295+env+.48*(noise(x*.8,y*.95,z*.8)-.5);
 f+=.33*(noise(x*1.9,y*1.9,z*1.9)-.5);
 if (f<-.12 || y<.96) return 0;
 f+=.17*(noise(x*3.8,y*3.8,z*3.8)-.50)+.088*(noise(x*8,y*8,z*8)-.5);
 if (detail)f+=.036*(noise(x*17,y*17,z*17)-.5)+.022*(noise(x*32,y*32,z*32)-.5);
 return sat(min(f*5.5f,(y-1.f+.07f*noise(x*4,0,z*4))*5.f));
}
const int W=4096,H=900;
unsigned char img[H][W][3];
int main(){
 mt19937 gen(998);
 for(auto &x:lut)x=gen()/4294967296.f;
 #pragma omp parallel for schedule(dynamic,2)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
 float ang=(i+.5f)/W*6.283185307f,el=(H-j-.5f)/H*1.570795f;
 float dx=sinf(ang)*cosf(el),dz=-cosf(ang)*cosf(el),dy=sinf(el);
 float o=0,l=0;
 float step=.023f+.0035f/dy;
 for(float t=.94f/dy;t<min(57.f,3.37f/dy)&&o<.998f;t+=step){
  float x=dx*t+5,y=dy*t,z=dz*t+23;
  if(t<4)continue;float d=density(x,y,z);if(d<=0)continue;
  float h=0;
  for(float r:{.08f,.18f,.33f,.53f,.85f,1.29f}) h+=density(x-.68*r,y+.68*r,z+.27*r,false)*(.16f+r*.57f);
  float a=(1-o)*(1-expf(-d*step*12));
  float lit=sat(.10f+expf(-h*2.35f)*.84f+.20f*(y-1.f));
  o+=a;l+=a*lit;
 }
 float x=dx/(dy+.02),z=dz/(dy+.02);
 float h=noise(x*1.6,1.2,z*3)*.51+noise(x*3.2,7,z*9)*.24+noise(x*7,1,z*22)*.135+noise(x*14,3,z*44)*.075+noise(x*30,4,z*80)*.04;
 img[j][i][0]=255*l;img[j][i][1]=255*o;img[j][i][2]=255*sat((h-.52f)*3);
 }
 fwrite(img,1,sizeof(img),stdout);
}
