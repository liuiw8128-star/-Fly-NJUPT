import {
  Scene,
  OrthographicCamera,
  Vector2,
  WebGLRenderTarget,
  DepthTexture,
  UnsignedIntType,
  ShaderMaterial,
  Mesh,
  PlaneGeometry,
} from '../vendor/three.js'
export { makeLens }
var vertexShader = `
varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  blurShader = `
varying vec2 st;
uniform sampler2D picture;
uniform vec2 stepUV;
uniform float extract;
vec3 getLight(vec2 q){
 vec3 c=texture2D(picture,q).rgb;
 float l=dot(c,vec3(.29,.59,.12));
 return c*mix(1.,smoothstep(.48,.93,l),extract);
}
void main(){
 vec3 c=getLight(st)*.227;
 c+=(getLight(st+stepUV*1.38)+getLight(st-stepUV*1.38))*.316;
 c+=(getLight(st+stepUV*3.23)+getLight(st-stepUV*3.23))*.0705;
 gl_FragColor=vec4(c,1.);
}`,
  gradeShader = `
varying vec2 st;
uniform sampler2D source, halo, depths;
uniform vec2 pixel;
uniform float sunset, frost, clarity;
float distAt(vec2 uv){return .17/(1.00003334-texture2D(depths,uv).x);}
float shadow(vec2 d,float z){
 float delta=z-distAt(st+pixel*d);
 return smoothstep(.08,.54,delta)*(1.-smoothstep(.72,5.1,delta));
}
float gray(vec3 v){return dot(v,vec3(.265,.645,.09));}
void main(){
 vec3 c=texture2D(source,st).rgb;
 vec2 h=vec2(pixel.x*.84,0.),v=vec2(0.,pixel.y*.84);
 vec3 l=texture2D(source,st-h).rgb,r=texture2D(source,st+h).rgb;
 vec3 a=texture2D(source,st-v).rgb,b=texture2D(source,st+v).rgb;
 vec3 mean=.25*(l+r+a+b);
 vec2 g=vec2(gray(r-l),gray(b-a));
 float edge=smoothstep(.06,.54,length(g));
 vec2 dir=vec2(-g.y,g.x)/(length(g)+.0001)*pixel;
 vec3 along=.5*(texture2D(source,st+dir*.77).rgb+texture2D(source,st-dir*.77).rgb);
 c=mix(c,along,edge*.47);
 c=clamp(c+(c-mean)*.12*clarity*(1.-edge),.0,1.);
 float z=distAt(st);
 float ao=0.;
 if(z<330.){
  float radius=clamp(185./z,1.8,6.2);
  vec2 d=vec2(.92,.38)*radius,e=vec2(-d.y,d.x);
  ao=shadow(d,z)+shadow(-d,z)+shadow(e,z)+shadow(-e,z);
  d=vec2(.21,.97)*radius*.53;e=vec2(-d.y,d.x);
  ao+=shadow(d,z)+shadow(-d,z)+shadow(e,z)+shadow(-e,z);
  ao*=.061*(1.-smoothstep(90.,330.,z));
 }
 c*=1.-ao*vec3(1.13,.98,.74);
 vec3 lit=texture2D(halo,st).rgb;
 c+=lit*mix(vec3(.105,.104,.094),vec3(.28,.163,.122),sunset)*(1.-c*.66);
 c=pow(max(vec3(.00001),c),vec3(.454545));
 float lum=gray(c);
 c=mix(vec3(lum),c,1.05-frost*.09);
 c=(c-.45)*1.075+.45;
 c+=vec3(-.013,.007,.029)*(1.-lum)+vec3(.032,.012,-.016)*lum*lum;
 float edgeFade=dot(st-.5,st-.5);
 c*=1.-.52*edgeFade*edgeFade;
 c+=.0028*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5);
 gl_FragColor=vec4(c,1.);
}`
function makeLens(renderer, mobile) {
  if (renderer.software || !renderer.capabilities.isWebGL2) return null
  let scene = new Scene(),
    camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1),
    size = new Vector2(),
    frame = new WebGLRenderTarget(1, 1, {
      depthTexture: new DepthTexture(1, 1, UnsignedIntType),
      depthBuffer: !0,
    }),
    bloom = [0, 1].map(
      () =>
        new WebGLRenderTarget(1, 1, {
          depthBuffer: !1,
        }),
    ),
    material = (d, u) =>
      new ShaderMaterial({
        vertexShader: vertexShader,
        fragmentShader: d,
        depthTest: !1,
        depthWrite: !1,
        uniforms: Object.fromEntries(
          Object.entries(u).map(([f, g]) => [
            f,
            {
              value: g,
            },
          ]),
        ),
      }),
    blur = material(blurShader, {
      picture: null,
      stepUV: new Vector2(),
      extract: 1,
    }),
    grade = material(gradeShader, {
      source: frame.texture,
      halo: bloom[1].texture,
      depths: frame.depthTexture,
      pixel: new Vector2(),
      sunset: 0,
      frost: 0,
      clarity: 1,
    }),
    quad = new Mesh(new PlaneGeometry(2, 2), grade)
  return (
    (quad.frustumCulled = !1),
    scene.add(quad),
    function (u, f, g, y) {
      renderer.getDrawingBufferSize(size)
      let p = size.x,
        M = size.y,
        v = mobile ? 5 : 4
      if (p !== frame.width || M !== frame.height) {
        frame.setSize(p, M)
        for (let A of bloom) A.setSize(Math.max(1, Math.floor(p / v)), Math.max(1, Math.floor(M / v)))
      }
      ;(renderer.setRenderTarget(frame), renderer.render(u, f), (quad.material = blur))
      for (let A = 0; A < 2; A++) {
        let P = blur.uniforms
        ;((P.picture.value = A ? bloom[0].texture : frame.texture),
          (P.extract.value = 1 - A),
          P.stepUV.value.set(A ? 0 : v / p, A ? v / M : 0),
          renderer.setRenderTarget(bloom[A]),
          renderer.render(scene, camera))
      }
      let x = grade.uniforms
      ;(x.pixel.value.set(1 / p, 1 / M),
        (x.sunset.value = g),
        (x.frost.value = y ? 1 : 0),
        (quad.material = grade),
        renderer.setRenderTarget(null),
        renderer.render(scene, camera))
    }
  )
}
