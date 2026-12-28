/* Foot golf : la touche finale de l'image. Lueur douce autour des zones claires, rayons du soleil, couleurs un peu plus vives. */
import * as T from "./three.min.js";
const VS="varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}";
export function finition(ren,halo){
 const O={type:T.HalfFloatType,depthBuffer:false},A=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}),B=[0,1,2].map(()=>new T.WebGLRenderTarget(4,4,O)),sc=new T.Scene(),cam=new T.PerspectiveCamera(),q=new T.Mesh(new T.PlaneGeometry(2,2),null);q.frustumCulled=false;sc.add(q);
 const mk=(fs,un)=>new T.ShaderMaterial({uniforms:un,vertexShader:VS,fragmentShader:"varying vec2 u;\n"+fs,depthTest:false,depthWrite:false,toneMapped:false});
 /* ne garde que ce qui brille */
 const clair=mk(`uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture2D(t,u+p*(vec2(float(i%2),float(i/2))*2.-1.)).rgb,vec3(6.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.72,1.5,l),1.);}`,{t:{value:null},p:{value:new T.Vector2()}});
 const flou=mk(`uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.176;c+=(texture2D(t,u+d*1.41).rgb+texture2D(t,u-d*1.41).rgb)*.24;c+=(texture2D(t,u+d*3.3).rgb+texture2D(t,u-d*3.3).rgb)*.128;c+=(texture2D(t,u+d*5.2).rgb+texture2D(t,u-d*5.2).rgb)*.044;gl_FragColor=vec4(c,1.);}`,{t:{value:null},d:{value:new T.Vector2()}});
 /* rayons : on étire les zones claires en s'éloignant du soleil */
 const rayons=mk(`uniform sampler2D t;uniform vec2 s;uniform float f;void main(){vec2 d=(s-u)/22.*.8,p=u+d*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);float a=0.,w=1.;for(int i=0;i<22;i++){vec3 c=texture2D(t,p).rgb;a+=min(dot(c,vec3(.33)),1.6)*w;w*=.94;p+=d;}gl_FragColor=vec4(vec3(a/22.*f),1.);}`,{t:{value:null},s:{value:new T.Vector2()},f:{value:0}});
 const fin=mk(`uniform sampler2D t,b,r;uniform vec3 h;void main(){vec3 c=texture2D(t,u).rgb;c+=texture2D(b,u).rgb*.34+texture2D(r,u).rgb*h;float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,.97),0.);vec2 v=u-.5;c*=1.03-dot(v,v)*.26;gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;}`,{t:{value:A.texture},b:{value:B[0].texture},r:{value:B[2].texture},h:{value:new T.Color(halo)}});fin.toneMapped=true;
 let W=0,H=0;const v=new T.Vector3(),z=new T.Vector2();const passe=(m,o)=>{q.material=m;ren.setRenderTarget(o);ren.render(sc,cam)};
 return{rendre(scene,c,soleil){ren.getDrawingBufferSize(z);if(z.x!=W||z.y!=H){W=z.x;H=z.y;A.setSize(W,H);const w=Math.max(1,W>>2),h=Math.max(1,H>>2);B.forEach(b=>b.setSize(w,h));clair.uniforms.p.value.set(1/W,1/H)}
   const au=ren.shadowMap.autoUpdate;ren.setRenderTarget(A);ren.clear();ren.render(scene,c);ren.shadowMap.autoUpdate=false;
   clair.uniforms.t.value=A.texture;passe(clair,B[0]);
   v.copy(c.position).addScaledVector(soleil,500).project(c);const devant=v.z<1?1:0,bord=Math.max(Math.abs(v.x),Math.abs(v.y));rayons.uniforms.t.value=B[0].texture;rayons.uniforms.s.value.set(v.x*.5+.5,v.y*.5+.5);rayons.uniforms.f.value=devant*Math.max(0,1-Math.max(0,bord-.9)/.9)*.4;passe(rayons,B[2]);
   for(const e of[1,2.6]){flou.uniforms.t.value=B[0].texture;flou.uniforms.d.value.set(e*4/W,0);passe(flou,B[1]);flou.uniforms.t.value=B[1].texture;flou.uniforms.d.value.set(0,e*4/H);passe(flou,B[0])}
   passe(fin,null);ren.shadowMap.autoUpdate=au},
  teinte(c){fin.uniforms.h.value.set(c)},jeter(){A.dispose();B.forEach(b=>b.dispose());[clair,flou,rayons,fin].forEach(m=>m.dispose());q.geometry.dispose()}}}
