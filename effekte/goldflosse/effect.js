var Ce=Object.defineProperty;var x=(e,r)=>Ce(e,"name",{value:r,configurable:!0});function pe(e,r,n){if(Array.isArray(r)){let c=r.map(o=>new Promise(s=>pe(e,o,(p,i)=>s(i))));Promise.all(c).then(o=>{e.signal.aborted||n(e,...o)}).catch(o=>e.fail(o));return}let a=new Image;function h(c){if(a.onload=a.onerror=null,!e.signal.aborted)try{n(e,c)}catch(o){e.fail(o)}}x(h,"finish"),a.onload=()=>h(a),a.onerror=()=>h(null),e.cleanup(()=>{a.onload=a.onerror=null,a.removeAttribute("src")}),a.src=e.url(r)}x(pe,"stock");function Me(e,r,n){let a=!n&&document.createElement("canvas");a&&(a.width=a.height=1),r.texture("materialPhoto",!0).image(n||a,!0),e.gl.uniform1i(r.u.hasPhoto,n?1:0)}x(Me,"materialMap");var me=`
uniform sampler2D materialPhoto;
uniform bool hasPhoto;
`,Oe=me+`
vec3 panorama(vec3 d,float level){
  d=normalize(d);
  vec2 at=vec2(.5+atan(d.x,d.z)*.159154943,.5-asin(clamp(d.y,-1.,1.))*.318309886);
  vec3 sampleA=textureLod(materialPhoto,at,level).rgb;
  float seam=min(at.x,1.-at.x);
  if(seam>.034)return sampleA;
  vec3 sampleB=textureLod(materialPhoto,vec2(1.-at.x,at.y),level).rgb;
  return mix(.5*(sampleA+sampleB),sampleA,smoothstep(.0,.034,seam));
}
`,we=me+`
// Der Blick in die Baumkronen ist eine Aufnahme nach oben. Eine
// Projektion auf die obere Halbkugel vermeidet eine Naht im Zenit.
vec3 canopyLight(vec3 d,float level){
  d=normalize(d);
  vec2 at=.5+vec2(.57,.83)*d.xz;
  vec2 size=vec2(textureSize(materialPhoto,0));
  float footprint=max(length(dFdx(at)*size),length(dFdy(at)*size));
  return textureLod(materialPhoto,at,max(level,log2(max(1.,footprint)))).rgb;
}
`,He=me+`
// Jede Kachel stammt aus einem anderen Anschnitt der Glasur. Aus ihrem
// Relief ergeben sich sowohl der Grundton als auch der Glanz an den Flanken.
vec2 glaze(vec2 tile,float amount){
  vec2 id=floor(tile);
  vec2 at=vec2(hash(id+.71),hash(id+31.4))+fract(tile)*amount;
  vec2 d=vec2(.002,.003);
  vec3 luminance=vec3(.214,.697,.089);
  float value=dot(texture(materialPhoto,at).rgb,luminance);
  float near=dot(texture(materialPhoto,at-d).rgb,luminance);
  float deep=dot(textureLod(materialPhoto,at,5.).rgb,luminance);
  return vec2(clamp(.46+.93*value+1.1*(value-deep),.25,1.89),clamp(4.*(value-near),-.6,.6));
}
`;var I=x((e,r=0,n=1)=>Math.min(n,Math.max(r,e)),"clamp"),ne=2*Math.PI;function ce(e=25){return()=>(e=Math.imul(e,1664525)+1013904223>>>0)/4294967296}x(ce,"random");function fe(e){return[1,3,5].map(r=>parseInt(e.slice(r,r+2),16)/255)}x(fe,"rgb");function ie(e,r){let n=document.createElement("canvas");return n.width=e,n.height=r,n.getContext("2d")}x(ie,"sheet");function Ee(e,r,n={}){let{el:a,on:h,cleanup:c,frame:o,signal:s,size:p,mode:i}=e,m=e.gpu?.canvas||document.createElement("canvas");m.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none",m.setAttribute("aria-hidden","true");let f=e.gpu?.gl||n.gl&&m.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:"low-power"});if(n.gl&&!f){e.fail();return}a.append(m),f&&(h(m,"webglcontextlost",()=>{s.aborted||e.fail()}),e.gpu||c(()=>{f.isContextLost()||f.getExtension("WEBGL_lose_context")?.loseContext()}));let l={ctx:e,canvas:m,gl:f,c:f?null:m.getContext("2d"),o:e.o,w:0,h:0,d:1,t:0,age:100,mode:i},v,b=!1,M=null,k=null,T={x:.52,y:.47},L=n.hz||120,R=0,_=x(t=>{if(s.aborted||!b)return!1;R+=Math.max(0,t)*L;let u=!0;for(;R>=1-1e-9;)if(l.t+=1/L,l.age+=1/L,R--,u=v.step(1/L),!u){R=0;break}return v.draw(),!!u},"tick"),S=x((t,u)=>{b&&(l.age=0,v.act(t,u),o(_))},"act");try{v=r(l)}catch(t){console.error(t),e.fail();return}p((t,u,E)=>{if(t<2||u<2||s.aborted)return;let w=Math.min(E,i==="card"?1.4:2,Math.sqrt((n.pixels||165e4)/(t*u)));l.w=t,l.h=u,l.d=w,m.width=Math.round(t*w),m.height=Math.round(u*w),f?f.viewport(0,0,m.width,m.height):l.c.setTransform(w,0,0,w,0,0),v.resize(),v.draw(),b||(b=!0,e.ready())});let g=x(t=>{let u=a.getBoundingClientRect();return{x:I((t.clientX-u.left)/u.width),y:I((t.clientY-u.top)/u.height),time:t.timeStamp}},"point");if(e.reduced){a.tabIndex=-1,a.style.touchAction="auto";return}if(h(a,"fx-intro",t=>{M===null&&S("intro",{x:t.detail?.x??.5,y:t.detail?.y??.45})}),i==="card")return;h(a,"pointerdown",t=>{if(!(M!==null||t.button!==0)){if(M=t.pointerId,k=T=g(t),a.hasPointerCapture&&!a.hasPointerCapture(M))try{a.setPointerCapture(M)}catch{}S("start",k)}}),h(a,"pointermove",t=>{if(M!==t.pointerId&&(!n.hover||t.pointerType!=="mouse"||M!==null))return;let u=g(t);k&&Math.hypot((u.x-k.x)*l.w,(u.y-k.y)*l.h)<1.7||(S(M===null?"hover":"move",{...u,last:k}),k=T=u)});let d=x(t=>{if(t.pointerId!==M)return;let u=t.type!=="pointerup";if(!u){let E=g(t);Math.hypot((E.x-k.x)*l.w,(E.y-k.y)*l.h)>1.7&&(S("move",{...E,last:k}),k=T=E)}M=null,S("end",{...k,last:k,cancel:u}),k=null},"end");for(let t of["pointerup","pointercancel","lostpointercapture"])h(a,t,d);let y=x(()=>{M!==null&&d({pointerId:M,type:"pointercancel"})},"stop");h(window,"blur",y),h(a,"pointerleave",()=>{M===null&&(k=null)}),h(a,"keydown",t=>{if(t.key==="Escape"&&y(),t.altKey||t.ctrlKey||t.metaKey||M!==null)return;let u=+(t.key==="ArrowRight")-+(t.key==="ArrowLeft"),E=+(t.key==="ArrowDown")-+(t.key==="ArrowUp");if(!u&&!E&&t.key!==" "&&t.key!=="Enter"||(t.preventDefault(),t.repeat&&!u&&!E))return;let w=T;T={x:I(T.x+.072*u,.06,.94),y:I(T.y+.085*E,.06,.94)},S("key",{...T,last:w,dx:u,dy:E})})}x(Ee,"atelier");function ke(e,r,n=e.o.bild,a=!1){let h;if(typeof e.o.foto=="string"&&e.o.foto.trim())try{let o=new URL(e.url(e.o.foto));(/^data:image\/(?:png|jpeg|webp|avif|gif);base64,/i.test(o.href)||["blob:","http:","https:"].includes(o.protocol)&&o.origin===location.origin)&&(h=o.href)}catch{}if(!h&&!n){r(null,!1);return}let c=new Image;c.onload=()=>{e.signal.aborted||r(c,!!h)},c.onerror=()=>{if(!e.signal.aborted){if(!h){a?r(null,!1):e.fail();return}h=null,n?c.src=e.url(n):r(null,!1)}},e.cleanup(()=>{c.onload=c.onerror=null,c.removeAttribute("src")}),c.src=h||e.url(n)}x(ke,"photo");function ve(e,r,n,a,h,c){let o=Math.max(h/r.naturalWidth,c/r.naturalHeight),s=h/o,p=c/o;e.drawImage(r,(r.naturalWidth-s)*.5,(r.naturalHeight-p)*.5,s,p,n,a,h,c)}x(ve,"cover");var De=`#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  uv=vec2(p.x,1.-p.y);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`,Ue=`
float sat(float q){return clamp(q,0.,1.);}
float hash(vec2 p) {
  vec3 a = fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
  a += dot(a, a.yzx + 19.19);
  return fract((a.x + a.y)*a.z);
}
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
             mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
float fbm(vec2 p) {
  mat2 m=mat2(1.73,1.11,-1.11,1.73);
  return .54*noise(p)+.27*noise(m*p+7.2)+.13*noise(m*m*p-5.)+.06*noise(m*m*m*p+9.);
}
vec3 finishColor(vec3 c) {
  return clamp(c+(hash(gl_FragCoord.xy)-.5)*.012,0.,1.);
}`;function Te(e,r){let{gl:n}=e,a=n.createProgram();e.ctx.cleanup(()=>n.deleteProgram(a));function h(m,f){let l=n.createShader(m);if(n.shaderSource(l,f),n.compileShader(l),!n.getShaderParameter(l,n.COMPILE_STATUS)){let v=n.getShaderInfoLog(l);throw n.deleteShader(l),Error(v)}n.attachShader(a,l),n.deleteShader(l)}if(x(h,"use"),h(n.VERTEX_SHADER,De),h(n.FRAGMENT_SHADER,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
out vec4 color;
uniform vec2 dim;
uniform float t;
uniform vec3 paint;
${Ue}
${r}`),n.linkProgram(a),!n.getProgramParameter(a,n.LINK_STATUS))throw Error(n.getProgramInfoLog(a));n.useProgram(a);let c={};for(let m=0;m<n.getProgramParameter(a,n.ACTIVE_UNIFORMS);m++){let f=n.getActiveUniform(a,m).name.replace(/\[0\]$/,"");c[f]=n.getUniformLocation(a,f)}let o=0,s=[],p=x((m,f=!1)=>{let l=n.createTexture(),v=o++,b=0,M=0,k=0;s.push(l);function T(){n.activeTexture(n.TEXTURE0+v),n.bindTexture(n.TEXTURE_2D,l)}return x(T,"bind"),T(),n.uniform1i(c[m],v),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,f?n.MIRRORED_REPEAT:n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,f?n.MIRRORED_REPEAT:n.CLAMP_TO_EDGE),{image(L,R=!1){T(),b=M=k=0,n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,L),R&&(n.generateMipmap(n.TEXTURE_2D),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR_MIPMAP_LINEAR))},floats(L,R,_,S=!1){T();let g=S?n.RGBA:n.RED;L===b&&R===M&&k===g?n.texSubImage2D(n.TEXTURE_2D,0,0,0,L,R,g,n.FLOAT,_):(n.texImage2D(n.TEXTURE_2D,0,S?n.RGBA16F:n.R16F,L,R,0,g,n.FLOAT,_),b=L,M=R,k=g)}}},"texture");return e.ctx.cleanup(()=>{for(let m of s)n.deleteTexture(m)}),{texture:p,u:c,draw:x((m=e.t)=>{n.uniform2f(c.dim,e.w,e.h),n.uniform1f(c.t,m),n.drawArrays(n.TRIANGLES,0,3)},"draw")}}x(Te,"program");var he=class{static{x(this,"Water")}constructor(r,n=368,a=null){this.s=r,this.n=n,this.obstacle=a,this.resize()}resize(){let{w:r,h:n}=this.s,a=this.n;this.w=Math.max(12,Math.round(a*r/Math.max(r,n))),this.h=Math.max(12,Math.round(a*n/Math.max(r,n))),this.a=new Float32Array(this.w*this.h),this.b=new Float32Array(this.a.length),this.drag=new Float32Array(this.a.length),this.mask=new Uint8Array(this.a.length),this.acc=0,this.left=0,this.queue=[];for(let h=0,c=0;h<this.h;h++)for(let o=0;o<this.w;o++,c++){let s=Math.min(h,o,this.w-1-o,this.h-1-h);this.drag[c]=Math.exp(-2.02/(a*.465))-.3*Math.pow(1-I(s/(a*.035)),2),this.obstacle?.((o+.5)/this.w,(h+.5)/this.h)&&(this.mask[c]=1)}}sample(r,n){let a=I(r*this.w-.5,0,this.w-1.001),h=I(n*this.h-.5,0,this.h-1.001),c=Math.floor(a),o=Math.floor(h),s=a-c,p=h-o,i=o*this.w+c;return(1-p)*(this.a[i]*(1-s)+this.a[i+1]*s)+p*(this.a[i+this.w]*(1-s)+this.a[i+this.w+1]*s)}pulse(r,n,a=1,h=.009,c=0){if(c>0){this.queue.length<176&&this.queue.push({u:r,v:n,power:a,rad:h,delay:c});return}let{w:o,h:s,n:p,a:i,b:m,mask:f}=this,l=r*o-.5,v=n*s-.5,b=Math.max(1.55,p*h),M=1/(b*b),k=Math.max(1,Math.floor(l-3*b)),T=Math.min(o-2,Math.ceil(l+3*b));for(let L=Math.max(1,Math.floor(v-3*b));L<=Math.min(s-2,v+3*b);L++)for(let R=k;R<=T;R++){let _=L*o+R;if(f[_])continue;let S=((R-l)**2+(L-v)**2)*M,g=a*(1-.81*S)*Math.exp(-.82*S)/(1+.087*i[_]*i[_]);i[_]+=g,m[_]+=g*.92}this.left=5.8}drop(r,n,a=1){let h=.013*Math.pow(Math.max(.18,a),.18);this.pulse(r,n,-.42*a,h*.71,.006),this.pulse(r,n,-.76*a,h,.021),this.pulse(r,n,.81*a,.71*h,.066),this.pulse(r,n,-.39*a,.56*h,.129),this.pulse(r,n,.144*a,.45*h,.196)}line(r,n){let a=r.last||r,h=Math.hypot((r.x-a.x)*this.w,(r.y-a.y)*this.h),c=Math.max(1.1,.0058*this.n),o=I(Math.ceil(h/c),1,240),s=n*I(h/o/4,.035,1);for(let p=0;p<o;p++){let i=(p+.5)/o;this.pulse(a.x+(r.x-a.x)*i,a.y+(r.y-a.y)*i,-s,.0093)}}step(r){for(let p=this.queue.length-1;p>=0;p--){let i=this.queue[p];(i.delay-=r)<=0&&(this.pulse(i.u,i.v,i.power,i.rad),this.queue.splice(p,1))}if(this.left<=0)return this.queue.length>0;let{w:n,h:a,drag:h,mask:c,obstacle:o,c2:s}=this;for(this.acc+=r*this.n*.465;this.acc>=1;){let p=this.a,i=this.b;for(let m=1;m<a-1;m++){let f=(m+1)*n-1;for(let l=m*n+1;l<f;l++){let v=p[l],b=p[l-1]+p[l+1]+p[l-n]+p[l+n]-4*v;if(o){if(c[l])continue;b+=v*(c[l-1]+c[l+1]+c[l-n]+c[l+n])}i[l]=v+(v-i[l]+(s?s[l]:.354)*b)*h[l]}}this.b=p,this.a=i,this.acc--}if(this.left<.52){let p=Math.max(0,1-r/this.left);for(let i=0;i<this.a.length;i++)this.a[i]*=p,this.b[i]*=p}return(this.left-=r)<=0&&(this.a.fill(0),this.b.fill(0)),this.left>0||this.queue.length>0}},Ae=`
uniform sampler2D heightMap;
vec3 surface(vec2 q){
  vec2 d=1./vec2(textureSize(heightMap,0));
  float c=texture(heightMap,q).r;
  float a=texture(heightMap,q-vec2(d.x,0.)).r;
  float b=texture(heightMap,q+vec2(d.x,0.)).r;
  float l=texture(heightMap,q-vec2(0.,d.y)).r;
  float r=texture(heightMap,q+vec2(0.,d.y)).r;
  return vec3(b-a,r-l,(4.*c-a-b-l-r));
}
vec2 wind(vec2 p, float a) {
  vec2 k=p*vec2(22.7,33.);
  k+=.6*sin(k.yx*.71+sin(k*.54+a))+a;
  return .015*sin(k)+.009*sin(1.7*k.yx-.4*k+.6*a)+.005*cos(3.7*k+1.1*k.yx-a);
}
vec3 sunlight(vec2 n) {
  vec2 h=n-vec2(-.11,-.094);
  float q=dot(h,h);
  return vec3(1.,.95,.79)*(.27*exp(-180.*q)+1.33*exp(-2100.*q));
}`;var ze=`
float cells(vec2 p){
  vec2 base=floor(p),local=fract(p);
  float first=5.,second=5.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++) {
    vec2 k=vec2(i,j);
    vec2 r=k+.16+.69*vec2(hash(base+k),hash(base+k+34.1))-local;
    float d=dot(r,r);
    if(d<first){second=first;first=d;}else second=min(d,second);
  }
  return exp(-15.*(second-first));
}`;function Pe(e,r,n){Ee(e,a=>{let{gl:h,o:c}=a,o=Te(a,Ae+r),s=o.texture("heightMap");c.farbe&&h.uniform3fv(o.u.paint,fe(c.farbe));let p=n(a,o),i,m=0,f=0;return{resize(){i=new he(a,a.mode==="card"?245:338,p.wall),p.resize?.(i)},act(l,v){p.act?.(l,v,i)||((l==="intro"||l==="start"||l==="key")&&i.drop(v.x,v.y,c.kraft||1),(l==="move"||l==="hover")&&i.line(v,(l==="move"?.52:.19)*(c.kraft||1)))},step(l){let v=p.step?.(l,i),b=i.step(l),M=Math.min(1,Math.max(0,i.left-1.1)*.48);return f+=(M-f)*-Math.expm1(-5.6*l),m+=f*l,b||v},draw(){p.draw?.(i),s.floats(i.w,i.h,i.a),o.draw(m)}}},{gl:!0,hover:!0,pixels:134e4})}x(Pe,"tank");function Re(e,r){return r.forEach((n,a)=>Array.isArray(n)?e.addColorStop(...n):e.addColorStop(a/(r.length-1),n)),e}x(Re,"paint");var ge=x((e,r,n,a,h,...c)=>Re(e.createLinearGradient(r,n,a,h),c),"linear"),se=x((e,r,n,a,...h)=>Re(e.createRadialGradient(r,n,0,r,n,a),h),"radial");function ee(e,r,n,a,h,c,o=0){e.beginPath(),e.ellipse(r,n,Math.max(.01,a),Math.max(.01,h),o,0,ne),e.fillStyle=c,e.fill()}x(ee,"oval");function Y(e,r,n,a,h,c,o,s,p=1){e.beginPath(),e.moveTo(r,n),e.quadraticCurveTo(a,h,c,o),e.strokeStyle=s,e.lineWidth=p,e.stroke()}x(Y,"curve");function Le(e,r,n=e.canvas.width,a=e.canvas.height){e.fillStyle=r,e.fillRect(0,0,n,a)}x(Le,"fill");var qe=we+ze+`
uniform sampler2D deep;
uniform sampler2D leaves;
uniform sampler2D scales;
uniform vec4 axes[9];
uniform vec4 stroke[9];
uniform vec2 depths[9];
uniform int count;
uniform vec2 pond;
uniform float level;

// Dieselbe wandernde Mittellinie wie im Kontaktmodell. Zur Spitze
// wird der Ausschlag grösser. Die Schwanzflosse folgt dem Ansatz.
float lineY(float x,vec4 f){
  float u=clamp((46.-x)/117.,0.,1.);
  if(x< -71.)u+=.19*clamp((-71.-x)/30.,0.,1.);
  return (sin(f.x-5.*u)*f.y+f.z)*u*u;
}

vec3 school(vec2 pos,vec2 bend,vec3 back){
  vec3 layer=back;
  for(int i=0;i<9;i++){
    if(i>=count)break;
    vec4 a=axes[i];
    float depth=depths[i].x;
    int specimen=int(depths[i].y);
    vec2 p=pos-bend*(.31+.79*depth)-a.xy;
    // axes.zw enthält Richtung und Kehrwert der individuellen Grösse.
    p=mat2(a.z,-a.w,a.w,a.z)*p;
    if(p.x< -119.||p.x>108.||abs(p.y)>95.)continue;
    vec4 f=stroke[i];
    vec2 projection=p-mat2(a.z,-a.w,a.w,a.z)*vec2(16.,19.)*(1.27-.86*depth);
    float u=clamp(projection.x,-56.,33.);
    vec2 shadow=(projection-vec2(u,lineY(u,f)))*vec2(.035,.044);
    float dimming=exp(-dot(shadow,shadow))*(.42+.26*depth);
    layer=mix(layer,vec3(.003,.060,.047),dimming);
    if(p.x< -111.||p.x>55.)continue;
    p.y-=lineY(p.x,f);
    if(abs(p.y)>40.)continue;
    float t0=clamp((46.-p.x)/117.,0.,1.);
    float radius=3.8+14.4*pow(max(.001,sin(t0*3.14159265)),.64)*(1.196-.914*t0);
    // Die durchscheinenden Brustflossen fächern um ihre Wurzel auf.
    float fin=(1.-smoothstep(11.,23.,abs(p.x-2.)))*smoothstep(radius-1.,radius+6.,abs(p.y));
    p.y-=fin*f.w*(p.x-12.);
    vec2 samplePos=vec2(float(specimen%3),float(specimen/3))+(p+vec2(116.,48.))/vec2(192.,96.);
    vec4 ink=textureLod(scales,samplePos/3.,clamp(level+log2(length(a.zw))+.57*depth,0.,2.95));
    if(ink.a<.002)continue;
    // Das Licht bleibt über dem Teich fest stehen, wenn ein Fisch wendet.
    float normalY=p.y/max(1.,radius);
    float light=dot(normalize(a.zw),vec2(-.84,.55));
    float ridge=.5+.31*light;
    float r=sat(.5+.5*normalY);
    vec4 g=r<ridge?mix(vec4(.094,.13,.098,.565),vec4(1.,.97,.87,.208),r/ridge):
                   mix(vec4(1.,.97,.87,.208),vec4(.063,.02,0.,.46),(r-ridge)/(1.-ridge));
    float body=(1.-smoothstep(.91,1.06,abs(normalY)))*smoothstep(-72.,-68.,p.x)*(1.-smoothstep(44.,46.,p.x));
    vec3 tint=mix(ink.rgb,ink.a*g.rgb,g.a*body);
    // Gerichteter Glanz auf den erhabenen Schuppen.
    float facet=max(0.,1.-abs(normalY-.63*light));
    tint+=vec3(.076,.067,.046)*ink.a*body*pow(facet,12.);
    // In der Tiefe verliert die Zeichnung zuerst ihr Rot und nimmt
    // das durch die Wassersäule gestreute Grün des Grunds an.
    tint*=exp(-depth*vec3(.64,.18,.09));
    tint+=vec3(.032,.155,.134)*ink.a*depth;
    layer=layer*(1.-ink.a)+tint;
  }
  return layer;
}

void main(){
  vec2 aspect=dim/max(dim.x,dim.y);
  vec2 p=(uv-.5)*aspect;
  vec3 d=surface(uv);
  vec2 n=d.xy*1.68+wind(p,.27*t);
  vec2 q=uv-.057*n/aspect;
  vec3 col=school(pond*uv,pond*.047*n/aspect,texture(deep,q).rgb);
  float cloud=fbm(p*5.-2.6*n);
  col*=.88+.24*cloud;
  col+=vec3(.22,.49,.46)*sat(1.5*length(n)+cloud*.25);
  vec2 sub=p+.094*vec2(cloud,noise(p*5.-n*.6))+.37*n;
  float caustic=cells(8.4*sub+19.*wind(sub,t*.21));
  float ray=1./(1.+abs(1.-d.z*12.));
  col*=.94+.12*ray;
  float sky=smoothstep(.46,.70,cloud)*(.27+.73*smoothstep(.13,.65,p.y-p.x+.28));
  vec3 mirror=mix(vec3(.13,.23,.18),vec3(.78,.83,.86),sky);
  if(hasPhoto){
    vec3 normal=normalize(vec3(n,1.));
    vec3 reflected=reflect(normalize(vec3(.72*p-.13,-.91)),normal);
    vec3 garden=canopyLight(vec3(reflected.x,.64*reflected.z,reflected.y),2.36);
    mirror=garden*vec3(.94,1.,1.04);
    sky=.81*smoothstep(.51,.96,garden.g);
  }
  col=mix(col,mirror,.033+sky*.29+.18*sat(5.*length(n)));
  float lens=sat(.36+.75*cloud+.18*length(n));
  col+=sunlight(n)*.76+vec3(.12,.31,.28)*caustic*(.16+.29*lens);
  col*=.78+.38*smoothstep(.25,.71,fbm((p-.054*n)*4.));

  // Einzelne Schwebstoffe zeichnen kurz die Richtung des Lichts nach.
  vec2 dust=(p-.021*n)*55.;
  vec2 mote=fract(dust)-.5;
  float particle=exp(-dot(mote,mote)*377.)*smoothstep(.89,.998,hash(floor(dust)));
  col+=vec3(.25,.29,.24)*particle*lens;
  col-=.64*max(vec3(0.),col-.81);
  vec4 pads=texture(leaves,uv+.013*n/aspect+vec2(.0027,.0018)*d.z);
  col=mix(col,pads.rgb,pads.a);
  color=vec4(finishColor(col*(1.-.73*dot(p,p))),1.);
}`;function _e(e,r){return Math.sin(e.phase-5*r)*r*r*(5+17*e.beat)+e.turn*r*r*3.9}x(_e,"lateral");function Fe(e,r){let n=e-18,a=ce(711*e+32),h=fe(r).map(_=>_*255),c=[46,44,39],o=[244,212,158],s=[32,38,36],p=[[252,219,169],[198,176,134],[233,160,52],[231,222,197],[242,218,176]][n%5],i=[.415,.51,.536,.55,.415][n%5],m=[.785,.5,.859,.489,.62][n%5],f=360,l=120,v=ie(f,l),b=v.createImageData(f,l),M=b.data,k=Float32Array.from({length:1024},a);function T(_,S){let g=Math.floor(_),d=Math.floor(S),y=_-g,t=S-d,u=y*y*(3-2*y),E=t*t*(3-2*t),w=g&31,A=g+1&31,U=(d&31)<<5,j=(d+1&31)<<5;return(1-E)*(k[U+w]*(1-u)+k[U+A]*u)+E*(k[j+w]*(1-u)+k[j+A]*u)}x(T,"noise");let L=[[0,0],[.014,4.12],[.051,7.6],[.092,10.2],[.17,12.9],[.24,14.3],[.36,15.9],[.47,15.4],[.59,13.82],[.69,10.74],[.82,6.9],[.93,4.5],[1,4.6]],R=1;for(let _=f-1;_>=0;_--){let S=(f-_-.5)/f,g=46-117*S;for(;R<L.length-1&&S>L[R][0];)R++;let[d,y]=L[R-1],[t,u]=L[R],E=(y+(u-y)*(S-d)/(t-d))*(1+.044*Math.sin(e*3.7+S*4.18));for(let w=0;w<l;w++){let A=(w+.5)*40/l-20,U=Math.abs(A/E);if(U>=1)continue;let j=(_+w*f)*4,W=A*1.21+.172*Math.sin(g*.237),B=Math.floor((W+21)/2.93),z=(g+22)/3.61+.49*(B&1)+.085*(A/E)**2,P=Math.floor(z),K=k[((B&31)<<5)+(P&31)],D=z-P-.46,X=(W+21)/2.93-B-.5,G=Math.sqrt(.79*D*D+X*X),N=(.51-K)*.137+Math.sin(G*5.6)*.041,O=T(g*.38,A*.34),V=T(g*.57+13.8,A*.53),J=T(12.1+S*5.34,W*.071+e*.437)+.223*(T(g*.138,A*.116)-.5)+.161*(O-.5),H=T(15.6+S*6.21,W*.097+8.4)+.193*(T(g*.213,A*.136)-.5)+.173*(V-.5),te=I((.94-U)*2.34),le=I((J-i)*16+.38)*te,ae=I((H-m)*17+.31)*te,ue=I((V-.81)*9)*I((.65-H)*6)*te,oe=I((S-.176)*15),Q=(.998+.12*Math.exp(-A*A/55)-.31*U*U+.104*(O-.5)+.089*(a()-.5))*(1+N*oe),de=.18*Math.exp(-((G-.461)**2)*498)*oe*(.36+K*.73),C=Math.exp(-((A+.88)**2))*.115*oe;for(let q=0;q<3;q++){let F=p[q]*(1-le)+h[q]*le;F=F*(1-ae)+s[q]*ae,F+=ue*(c[q]-F)*.83,M[j+q]=F*Q+o[q]*(de+C)}M[j+3]=255*I((1-U)*E*3.17)}}return v.putImageData(b,0,0),v.canvas}x(Fe,"flank");function Ne(e,r,n,a,h){let c=ce(r*9049+3);e.save(),e.translate(a,h);for(let o of[-1,1]){e.save(),e.scale(1,o);let s=28+c()*3,p=12+c()*2;e.beginPath(),e.moveTo(p,9),e.bezierCurveTo(20,15,15,s-.3,2,s),e.bezierCurveTo(-4,s-.2,-8,s-3,-12,s-1),e.quadraticCurveTo(-8,21,4,11),e.closePath(),e.fillStyle=ge(e,13,11,2,s,"#a15724cf","#f9d3a191","#fff9d834"),e.fill(),e.save(),e.clip();for(let f=0;f<19;f++){let l=f/18;Y(e,p-3*l,11,17-18*l,20,13-26*l,s+1,f%3?"#fbe9c649":"#7d513732",.45)}e.restore(),e.beginPath(),e.moveTo(-24,6),e.quadraticCurveTo(-23,16,-46,16.7),e.quadraticCurveTo(-42,9,-33,6),e.fillStyle="#f4d09b94",e.fill();for(let f=0;f<7;f++)Y(e,-25,9,-29-f*1.5,14,-34-f*1.7,16,"#fef5c45f",.39);let i=98+r%6+3*c(),m=14+2.8*c();e.beginPath(),e.moveTo(-66,3.37),e.bezierCurveTo(-81,6.7,-86,m-1,-i,m),e.quadraticCurveTo(-i+3,7.1,-89,-2.1),e.lineTo(-67,-1.4),e.closePath(),e.fillStyle=ge(e,-67,1,-i,m,"#aa571eeb","#e99e57ad","#fffade56"),e.fill(),e.save(),e.clip();for(let f=0;f<15;f++){let l=f/14;Y(e,-67,.5+l*2,-81,l*9.2,-91-14*l,l*m,f%4?"#fff9d55f":"#75573e46",.31+.16*c())}e.restore(),e.restore()}e.drawImage(Fe(r,n),-71,-20,117,40);for(let o of[-1,1])Y(e,29,o*4,24,o*11,18,o*12.7,"#6829188e",.93),Y(e,29.8,o*4.3,25,o*11,18.8,o*12.7,"#fff5c280",.52),ee(e,34.3,o*9.4,2.31,1.78,"#6d4b2d",o*.52),ee(e,34.5,o*9.4,1.74,1.53,"#101717",o*.52),ee(e,34.2,o*9.4-.52,.71,.45,"#fff7de"),ee(e,39,o*4.38,.72,.57,"#a36731"),Y(e,45.6,0,45,o*3.6,41.3,o*5.28,"#723f23cf",.56),Y(e,43.3,o*3.6,45.7,o*5.04,44.8,o*8.17,"#e6c293be",.44);e.beginPath(),e.moveTo(11,-.71),e.quadraticCurveTo(-16,-6.54,-44,-1.43),e.quadraticCurveTo(-19,1.21,11,-.71),e.fillStyle="#f2d3a171",e.fill();for(let o=0;o<21;o++)Y(e,9-2.29*o,-.65,6-2.31*o,-2.16,-1-2*o,-2.58-.49*c(),o%3?"#fff5df84":"#491f1242",.48);e.restore()}x(Ne,"skin");function je(e,r,n,a,h,c,o){e.save(),e.translate(r,n),e.rotate(h),e.scale(a,a*.88),e.save(),e.shadowBlur=.16*a,e.shadowColor="#021816a6",ee(e,.086,.12,1.01,.97,"#091e1748"),e.restore(),e.beginPath(),e.moveTo(-.11,0);for(let p=0;p<=130;p++){let i=.19+(ne-.38)*p/130,m=1+.024*Math.sin(i*13)+.015*Math.sin(i*21);e.lineTo(Math.cos(i)*m,Math.sin(i)*m)}e.closePath(),e.fillStyle=se(e,-.25,-.18,1.34,c?"#a5ac4c":"#708c40","#446d32","#183c23"),e.fill(),e.strokeStyle="#cbd97591",e.lineWidth=.014,e.stroke(),e.clip();let s=ce(Math.round(a*191+r));if(o&&(e.drawImage(o,-1.24,-1.14,2.32,2.34),e.fillStyle=se(e,-.25,-.18,1.34,c?"#a5ac4c37":"#4a6e3351","#1642125a","#041d13ac"),e.fillRect(-1.3,-1.3,2.6,2.6)),!o)for(let p=0;p<14;p++){let i=.2+(p+s()*.4)/14*(ne-.31),m=.036+.19*s(),f=Math.cos(i),l=Math.sin(i),v=.56*Math.cos(i+m),b=.56*Math.sin(i+m);Y(e,-.08,.03,v+.012,b+.014,f+.01,l+.01,"#142c1459",.015),Y(e,-.08,.03,v,b,f,l,"#cfde8546",.012);for(let M=0;M<6;M++){let k=.22+.113*M,T=1-k,L=-.08*T*T+2*v*k*T+f*k*k,R=.03*T*T+2*b*k*T+l*k*k,_=i+(M%2?.32:-.28);Y(e,L,R,L+.22*f,R+.21*l,.985*Math.cos(_),.984*Math.sin(_),"#c5d97325",.007)}}for(let p=0;p<490;p++){let i=ne*s(),m=Math.sqrt(s());ee(e,Math.cos(i)*m,Math.sin(i)*m,.007+.036*s(),.006+.012*s(),p%2?"#19352121":"#d6e38320",i)}ee(e,-.22,-.37,.068,.063,se(e,-.242,-.39,.07,"#ffffe4","#fff5","#234829b0","#fcffd1bf")),e.restore()}x(je,"lily");function Se(e){pe(e,["ufer.webp","lotus.webp"],Be)}x(Se,"mount");function Be(e,r,n){ke(e,a=>Pe(e,qe,(h,c)=>{Me(h,c,r);let o=c.texture("deep"),s=c.texture("leaves"),p=c.texture("scales"),i=h.gl,m=new Float32Array(36),f=new Float32Array(36),l=new Float32Array(18),v,b,M,k=!0,T=!1,L=[[.43,.34,-.4],[.5,.67,2.99],[.76,.46,2.2],[.31,.7,-1.56],[.58,.22,.7],[.66,.85,2.3],[.27,.29,.2],[.16,.57,-.4],[.82,.14,1.6]];function R(g){for(let d of M){let y=Math.hypot(d.x-v*g.x,d.y-b*g.y),t=Math.exp(-y/310)*(1.45-.44*d.depth),u=y/1015+.046*d.depth+.013*(d.seed%4);(d.kick<t||d.delay>u)&&(d.alarm={x:g.x*v,y:g.y*b}),d.kick=Math.max(d.kick,t),d.delay=Math.min(d.delay,u)}}x(R,"awake");let _=[[-45,13],[-8,21],[24,16]];function S(){for(let g=0;g<M.length;g++){let d=M[g];for(let y=0;y<g;y++){let t=M[y];if(Math.abs(d.depth-t.depth)>.48||Math.abs(d.x-t.x)>167||Math.abs(d.y-t.y)>167)continue;let u=0,E=0,w=0;for(let[j,W]of _)for(let[B,z]of _){let P=_e(d,(46-j)/117),K=_e(t,(46-B)/117),D=d.x+(d.cos*j-d.sin*P)*d.size-t.x-(t.cos*B-t.sin*K)*t.size,X=d.y+(d.sin*j+d.cos*P)*d.size-t.y-(t.sin*B+t.cos*K)*t.size,G=Math.sqrt(D*D+X*X)||.01,N=W*d.size+z*t.size-G;N>u&&(u=N,E=D/G,w=X/G)}if(u<=0)continue;let A=d.size*d.size/(d.size*d.size+t.size*t.size);d.x+=E*u*(1-A),d.y+=w*u*(1-A),t.x-=E*u*A,t.y-=w*u*A;let U=Math.max(0,(t.vx-d.vx)*E+(t.vy-d.vy)*w);d.vx+=U*E*(1-A),d.vy+=U*w*(1-A),t.vx-=U*E*A,t.vy-=U*w*A}}}return x(S,"contact"),{resize(){k=!0;let g=Math.min(h.w,h.h)/565;v=h.w/g,b=h.h/g;let d=Math.min(1.6,Math.max(.85,h.d*g)),y=ie(Math.round(v*d),Math.round(b*d));y.scale(d,d),Le(y,se(y,v*.5,b*.38,Math.max(v,b)*.6,"#17565a","#073334","#021b20"),v+2,b+2),y.save(),y.globalCompositeOperation="soft-light",y.globalAlpha=.86,ve(y,a,0,0,v+2,b+2),y.globalCompositeOperation="multiply",y.globalAlpha=.56,ve(y,a,0,0,v+2,b+2),y.restore();for(let[u,E]of[[0,0],[v,b]])for(let w=0;w<8;w++){let A=(u===0?1:-1)*(47+w*12),U=(E===0?1:-1)*(163-w*10);Y(y,u,E,u+A*.6,E+U*1.56,u+A,E+U,"#354d1992",4)}o.image(y.canvas),i.uniform2f(c.u.pond,v,b),i.uniform1f(c.u.level,Math.log2(3/(h.d*g)));let t=ie(y.canvas.width,y.canvas.height);t.scale(d,d);for(let[u,E,w,A]of[[.05,.12,124,.9],[.19,.06,67,2.4],[.028,.37,69,-1],[.16,.25,48,.3],[.94,.93,130,-2.4],[.84,.77,58,1],[.996,.64,61,.18],[.74,1,68,-.7]])je(t,u*v,E*b,w,A,A>0,n);s.image(t.canvas),M=L.slice(0,h.o.anzahl).map(([u,E,w],A)=>({x:u*v,y:E*b,a:w,phase:A*1.67,size:[1.49,1.23,1.16,.94,1.29,.97,1.16,1.01,1.07][A]*Math.min(1,.8+.34*(v/b-.65)),seed:A+18,cos:Math.cos(w),sin:Math.sin(w),alarm:{x:v*.5,y:b*.5},delay:1/0,kick:0,energy:0,vx:0,vy:0,turn:0,beat:.16,path:0})),M.forEach((u,E)=>{u.atlas=E,u.level=[.035,.47,.19,.69,.13,.31,.67,.39,.6][E],u.depth=u.level});for(let u=0;u<6;u++)S();if(i.uniform1i(c.u.count,M.length),!T){let u=ie(1728,864);u.scale(3,3),M.forEach((E,w)=>Ne(u,E.seed,h.o.farbe,116+w%3*192,48+Math.floor(w/3)*96)),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0);try{p.image(u.canvas,!0)}finally{i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1)}T=!0}},act(g,d,y){return g!=="end"&&g!=="hover"&&R(d),g==="hover"&&y.line(d,.112),g==="intro"||g==="start"||g==="key"?y.drop(d.x,d.y,.74):g==="move"&&y.line(d,.22),!0},step(g,d){let y=0;for(let t of M){if(t.kick>0&&(t.delay-=g)<=0&&(t.energy=Math.min(1.27,t.energy+.073+t.kick),t.kick=0,t.delay=1/0),!t.energy){y=Math.max(y,t.kick*90);continue}let u=t.size**1.36,E=t.level+.38*I(t.energy)*(1-t.level);t.depth+=(E-t.depth)*-Math.expm1(-g*(E>t.depth?4.2:1.45)/u),t.energy*=Math.exp(-1.37*g/u);let w=t.energy,A=(t.x-t.alarm.x)*w+.19*(v*.5-t.x),U=(t.y-t.alarm.y)*w+.19*(b*.5-t.y);for(let N of M)if(N!==t){let O=t.x-N.x,V=t.y-N.y,J=Math.hypot(O,V);J<168&&(A+=O*(168-J)*.052,U+=V*(168-J)*.052)}let j=t.x+t.vx*.22,W=t.y+t.vy*.22;(j<116||j>v-116)&&(A+=I((116-j)/72,0,1)*490-I((j-v+116)/72,0,1)*490),(W<109||W>b-109)&&(U+=I((109-W)/72,0,1)*475-I((W-b+109)/72,0,1)*475);let B=Math.atan2(U,A)-t.a,z=Math.atan2(Math.sin(B),Math.cos(B));t.turn+=g*(I(z*17,-24,24)*Math.min(1,w*4)-6.6*t.turn)/u,t.a+=g*t.turn,t.cos=Math.cos(t.a),t.sin=Math.sin(t.a),t.beat+=g*(Math.min(1,1.58*w)-t.beat)*9.9;let P=t.phase;t.phase+=g*(17.5+1.1*(t.seed%5))*t.beat/Math.sqrt(u);let K=Math.sin(t.phase-5),D=w*(690+303*K*K)/u,X=(2.82+.011*Math.hypot(t.vx,t.vy))/u;if(t.vx+=g*(D*t.cos-t.vx*X),t.vy+=g*(D*t.sin-t.vy*X),t.x+=g*t.vx,t.y+=g*t.vy,(t.x<50||t.x>v-50)&&(t.x=I(t.x,50,v-50),t.vx*=-.17),(t.y<48||t.y>b-48)&&(t.y=I(t.y,48,b-48),t.vy*=-.17),K*Math.sin(P-5)<0&&w>.083){let N=Math.sign(Math.cos(t.phase-5)),O=.29*w*t.size*(1-.68*t.depth),V=t.x-t.cos*t.size*86,J=t.y-t.sin*t.size*86,H=15*N*t.size;d.pulse((V-H*t.sin)/v,(J+H*t.cos)/b,O,.0094),d.pulse((V+H*t.sin)/v,(J-H*t.cos)/b,-O*.7,.0094)}let G=Math.hypot(t.vx,t.vy);t.path+=G*g,t.path>14&&G>42&&(t.path%=14,d.pulse((t.x+t.size*38*t.cos)/v,(t.y+t.size*38*t.sin)/b,.097*I(G/143)*(1-.6*t.depth),.013)),G<.032&&w<19e-5&&(t.energy=0),y=Math.max(y,Math.hypot(t.vx,t.vy),t.kick*90,Math.abs(t.turn)*10)}return S(),k=y>.06,y>.55},draw(){if(!k)return;k=!1;let g=M.slice().sort((d,y)=>y.depth-d.depth);for(let d=0;d<g.length;d++){let y=g[d],t=d*4;l[2*d]=y.depth,l[2*d+1]=y.atlas,m[t]=y.x,m[t+1]=y.y,m[t+2]=y.cos/y.size,m[t+3]=y.sin/y.size,f[t]=y.phase,f[t+1]=5+17*y.beat,f[t+2]=y.turn*3.9,f[t+3]=.23*y.beat*Math.sin(y.phase-1)}i.uniform2fv(c.u.depths,l),i.uniform4fv(c.u.axes,m),i.uniform4fv(c.u.stroke,f)}}}),"teich.jpg")}x(Be,"start");var Ge=Object.freeze({anzahl:5,farbe:"#ea541c"}),$={id:"goldflosse",gruppe:"wasser",name:"Goldflosse",bild:"Unter Seerosenblättern wenden Koi und ziehen feine Heckwellen.",tasten:"Mit den Pfeilen den Schwarm an verschiedenen Stellen aufscheuchen und mit der Leertaste erneut anstossen."},xe=new WeakMap;function gt(e,r={},n="embed"){let a=typeof e=="string"?document.querySelector(e):e;if(!(a instanceof Element))throw new TypeError("Für die Szene fehlt der Zielcontainer.");xe.get(a)?.destroy();let h=x(z=>new URL(z,import.meta.url).href,"url"),c=window.matchMedia("(prefers-reduced-motion: reduce)"),o={get matches(){return c.matches||b.ruhig===!0}},s=n!=="card"&&["schrift","wechsel","wasser","physik","material","produkt"].includes($.gruppe),p=$.gruppe==="film"&&!["card","hero"].includes(n),i=document.createElement("div"),m=document.createElement("div"),f=a.querySelector(":scope > img[data-startbild]")||new Image,l=[],v={intro:U,destroy:W,update:j,scroll(z){if(k||o.matches)return;let P=Math.max(0,Math.min(1,Number(z)||0));if(!M||v.state!=="aktiv"){_=P;return}_=null,M.el.dispatchEvent(new CustomEvent("fx-scroll",{detail:{p:P}}))},get element(){return M?.el},get ready(){return d},get options(){return{...b}},get state(){return i.dataset.zustand}},b={...Ge,...r},M=null,k=!1,T=!1,L=!1,R=null,_=null,S,g,d;xe.set(a,v),i.dataset.szene=$.id,i.dataset.zustand="wartet",i.style.cssText="display:block;isolation:isolate;box-sizing:border-box;position:relative;width:100%;margin:0;padding:0;border:none",m.style.cssText="box-sizing:border-box;display:block;width:100%;overflow:hidden;border-radius:inherit",f.alt=$.bild,f.style.cssText="position:absolute;display:block;inset:0;width:100%;height:100%;object-fit:var(--fx-fit,contain);background:var(--fx-bg,#071b1c);pointer-events:none",f.decoding="async",a.hasAttribute("data-standbild")||(f.src=h("vorschaubild.webp"),m.append(f)),i.append(m),a.append(i);function t(){let z=p&&!o.matches&&!T,P="var(--buehne, clamp(12rem, 56.25vw, 68svh))";i.style.height=z?"calc("+P+" + "+Math.max(.1,Number(b.weg)||1)*100+"svh)":p?"auto":"100%",i.style.minHeight=p?"":"var(--mindesthoehe, 0px)",m.style.position=z?"sticky":"relative",m.style.top=z?"var(--oben, 1rem)":"0px",m.style.height=p?P:"100%",!p&&m.offsetHeight<2&&(m.style.height=P)}x(t,"layout");function u(){d=new Promise(z=>{g=z})}x(u,"wait");function E(z){i.dataset.zustand=z,f.style.visibility="";let P=M;M=null,P?.close()}x(E,"pause");function w(){if(!(k||T)){if(o.matches&&!s){E("ruhig"),R=null,g(!1);return}if(!L||document.hidden){M&&(E("pausiert"),g(!1));return}M||A()}}x(w,"evaluate");function A(){i.dataset.zustand==="pausiert"&&u();let z=o.matches;i.dataset.zustand="lädt";let P=document.createElement("div");P.style.cssText="position:relative;overflow:hidden;isolation:isolate;display:block;box-sizing:border-box;width:100%;height:100%;margin:0;padding:0;opacity:0;touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent;outline-offset:-4px",n!=="card"?(P.tabIndex=z&&$.gruppe!=="wechsel"?-1:0,P.setAttribute("role","group"),P.setAttribute("aria-label",$.name+". "+$.tasten)):(P.setAttribute("aria-hidden","true"),P.style.pointerEvents="none"),m.append(P);let K=new AbortController,D=K.signal,X=new Set,G=[],N=new Map,O=0,V=!1;M={el:P,close:J};function J(){if(!D.aborted){K.abort(),cancelAnimationFrame(O),X.clear(),N.clear();for(let C of G.reverse())try{C()}catch(q){console.warn($.name,q)}G.length=0,P.remove()}}x(J,"close");function H(C){typeof C=="function"&&(D.aborted?C():G.push(C))}x(H,"cleanup");function te(C,q,F,Z){D.aborted||(C.addEventListener(q,F,Z),H(()=>C.removeEventListener(q,F,Z)))}x(te,"on");function le(C){let q="",F=x(()=>{if(D.aborted)return;let Z=P.clientWidth,re=P.clientHeight,be=Math.min(Math.max(1,Number(b.aufnahmeSkala)||devicePixelRatio||1),2),ye=Z+"/"+re+"/"+be;if(!(Z<1||re<1||q===ye)){q=ye;try{C(Z,re,be)}catch(Ie){Q(Ie)}}},"resize");if(typeof ResizeObserver=="function"){let Z=new ResizeObserver(F);Z.observe(P),H(()=>Z.disconnect())}te(window,"resize",F,{passive:!0}),F()}x(le,"size");function ae(C){D.aborted||z||(N.has(C)||N.set(C,performance.now()),X.add(C),O||(O=requestAnimationFrame(ue)))}x(ae,"frame");function ue(C){if(O=0,D.aborted||!L||document.hidden)return;let q=Array.from(X);X.clear();for(let F of q){if(D.aborted)break;let Z=Math.min(.05,Math.max(0,(C-N.get(F))/1e3));try{F(Z,C)&&!D.aborted?(N.set(F,C),ae(F)):N.delete(F)}catch(re){Q(re)}}}x(ue,"step");function oe(){D.aborted||V||(V=!0,i.dataset.zustand=z?"ruhig":"aktiv",P.style.opacity="1",f.style.visibility="hidden",g(!0),queueMicrotask(()=>{!D.aborted&&_!==null&&v.scroll(_),!D.aborted&&R&&U(R)}))}x(oe,"ready");function Q(C){D.aborted||(C&&console.warn($.name,C),T=!0,b.foto&&/^(blob:|data:image\/|https?:|\.\/)/.test(b.foto)&&(f.src=h(b.foto),f.style.objectFit="cover"),E("standbild"),t(),g(!1))}x(Q,"fail");async function de(){let C={el:P,o:b,on:te,size:le,frame:ae,cleanup:H,signal:D,url:h,ready:oe,fail:Q,mode:n,track:i,stage:m,pinned:p,reduced:z},q=Xe($.gruppe==="wasser"?"wasser":$.gruppe==="physik"?"physik":"studio",D);if(!q){Q();return}H(q.release),te(q.canvas,"webglcontextlost",()=>Q()),C.gpu=q,D.aborted||H(await Se(C))}x(de,"create"),de().catch(Q)}x(A,"start");function U(z={x:.53,y:.46}){if(!(k||T||o.matches)){if(!M||v.state!=="aktiv"){R=z;return}R=null,M.el.dispatchEvent(new CustomEvent("fx-intro",{detail:z}))}}x(U,"intro");function j(z={}){return k||(g(!1),E("wartet"),b={...b,...z},T=!1,u(),t(),w()),v}x(j,"update");function W(){if(!k){k=!0,g(!1),S?.disconnect();for(let z of l)z();E("beendet"),i.remove(),xe.delete(a)}}x(W,"destroy");function B(){k||(g(!1),E("wartet"),R=null,T=!1,u(),t(),w())}if(x(B,"accessibility"),u(),t(),document.addEventListener("visibilitychange",w),l.push(()=>document.removeEventListener("visibilitychange",w)),c.addEventListener?(c.addEventListener("change",B),l.push(()=>c.removeEventListener("change",B))):(c.addListener(B),l.push(()=>c.removeListener(B))),"IntersectionObserver"in window)S=new IntersectionObserver(z=>{L=z[z.length-1].isIntersecting,w()}),S.observe(m);else{let z=x(()=>{let P=m.getBoundingClientRect();L=P.bottom>0&&P.top<innerHeight&&P.right>0&&P.left<innerWidth,w()},"visibility");window.addEventListener("scroll",z,{passive:!0}),l.push(()=>window.removeEventListener("scroll",z)),z()}return w(),v}x(gt,"init");function Xe(e,r){if(r.aborted)return null;let n=Symbol.for("fschrx.webgl2.2"),a=document[n]??=new Set,h=e!=="wasser";function c(f,l=!1){a.delete(f)&&(clearTimeout(f.timer),f.canvas.removeEventListener("webglcontextlost",f.verlust),!l&&!f.gl.isContextLost()&&f.gl.getExtension("WEBGL_lose_context")?.loseContext())}x(c,"weg");let o;for(let f of a)if(!f.vergeben){if(f.gl.isContextLost()){c(f,!0);continue}if(f.typ===e){o=f;break}}if(!o){if(a.size>=8){let v=Array.from(a).find(b=>!b.vergeben);if(v)c(v);else return null}let f=document.createElement("canvas"),l=f.getContext("webgl2",{preserveDrawingBuffer:!0,antialias:h,alpha:!1,depth:h,stencil:!1,powerPreference:"low-power",premultipliedAlpha:!h});if(!l)return null;o={typ:e,canvas:f,gl:l,vergeben:!1,timer:0},o.verlust=()=>c(o,!0),f.addEventListener("webglcontextlost",o.verlust),a.add(o)}clearTimeout(o.timer),o.vergeben=!0;let{gl:s,canvas:p}=o,i=!1;function m(){if(!i){if(i=!0,p.remove(),o.vergeben=!1,s.isContextLost()){c(o,!0);return}s.bindVertexArray(null),s.useProgram(null),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindRenderbuffer(s.RENDERBUFFER,null),s.bindBuffer(s.ARRAY_BUFFER,null),s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,null),s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,null),s.bindTexture(s.TEXTURE_CUBE_MAP,null),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.disable(s.CULL_FACE),s.disable(s.SCISSOR_TEST),s.disable(s.BLEND),s.disable(s.DEPTH_TEST),s.depthMask(!0),s.depthFunc(s.LESS),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.clearDepth(1),p.width=p.height=1,s.viewport(0,0,1,1);for(let f of Array.from(p.attributes))["width","height"].includes(f.name)||p.removeAttribute(f.name);document.hidden||Array.from(a).filter(f=>!f.vergeben&&f.typ===e).length>3?c(o):o.timer=setTimeout(()=>{o.vergeben||c(o)},12e3)}}return x(m,"release"),{canvas:p,gl:s,release:m}}x(Xe,"ausleihen");export{gt as init,Ge as options};
