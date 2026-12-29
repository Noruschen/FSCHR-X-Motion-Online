var Me=Object.defineProperty;var m=(a,l)=>Me(a,"name",{value:l,configurable:!0});function ee(a,l,e){if(Array.isArray(l)){let u=l.map(o=>new Promise(r=>ee(a,o,(p,f)=>r(f))));Promise.all(u).then(o=>{a.signal.aborted||e(a,...o)}).catch(o=>a.fail(o));return}let t=new Image;function s(u){if(t.onload=t.onerror=null,!a.signal.aborted)try{e(a,u)}catch(o){a.fail(o)}}m(s,"finish"),t.onload=()=>s(t),t.onerror=()=>s(null),a.cleanup(()=>{t.onload=t.onerror=null,t.removeAttribute("src")}),t.src=a.url(l)}m(ee,"stock");function le(a,l,e){let t=!e&&document.createElement("canvas");t&&(t.width=t.height=1),l.texture("materialPhoto",!0).image(e||t,!0),a.gl.uniform1i(l.u.hasPhoto,e?1:0)}m(le,"materialMap");var te=`
uniform sampler2D materialPhoto;
uniform bool hasPhoto;
`,Ie=te+`
vec3 panorama(vec3 d,float level){
  d=normalize(d);
  vec2 at=vec2(.5+atan(d.x,d.z)*.159154943,.5-asin(clamp(d.y,-1.,1.))*.318309886);
  vec3 sampleA=textureLod(materialPhoto,at,level).rgb;
  float seam=min(at.x,1.-at.x);
  if(seam>.034)return sampleA;
  vec3 sampleB=textureLod(materialPhoto,vec2(1.-at.x,at.y),level).rgb;
  return mix(.5*(sampleA+sampleB),sampleA,smoothstep(.0,.034,seam));
}
`,ce=te+`
// Der Blick in die Baumkronen ist eine Aufnahme nach oben. Eine
// Projektion auf die obere Halbkugel vermeidet eine Naht im Zenit.
vec3 canopyLight(vec3 d,float level){
  d=normalize(d);
  vec2 at=.5+vec2(.57,.83)*d.xz;
  vec2 size=vec2(textureSize(materialPhoto,0));
  float footprint=max(length(dFdx(at)*size),length(dFdy(at)*size));
  return textureLod(materialPhoto,at,max(level,log2(max(1.,footprint)))).rgb;
}
`,De=te+`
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
`;var S=m((a,l=0,e=1)=>Math.min(e,Math.max(l,a)),"clamp"),Ue=2*Math.PI;function fe(a){return[1,3,5].map(l=>parseInt(a.slice(l,l+2),16)/255)}m(fe,"rgb");function re(a,l){let e=document.createElement("canvas");return e.width=a,e.height=l,e.getContext("2d")}m(re,"sheet");function ue(a,l,e={}){let{el:t,on:s,cleanup:u,frame:o,signal:r,size:p,mode:f}=a,d=a.gpu?.canvas||document.createElement("canvas");d.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none",d.setAttribute("aria-hidden","true");let c=a.gpu?.gl||e.gl&&d.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:"low-power"});if(e.gl&&!c){a.fail();return}t.append(d),c&&(s(d,"webglcontextlost",()=>{r.aborted||a.fail()}),a.gpu||u(()=>{c.isContextLost()||c.getExtension("WEBGL_lose_context")?.loseContext()}));let n={ctx:a,canvas:d,gl:c,c:c?null:d.getContext("2d"),o:a.o,w:0,h:0,d:1,t:0,age:100,mode:f},i,g=!1,x=null,y=null,A={x:.52,y:.47},M=e.hz||120,w=0,k=m(h=>{if(r.aborted||!g)return!1;w+=Math.max(0,h)*M;let b=!0;for(;w>=1-1e-9;)if(n.t+=1/M,n.age+=1/M,w--,b=i.step(1/M),!b){w=0;break}return i.draw(),!!b},"tick"),I=m((h,b)=>{g&&(n.age=0,i.act(h,b),o(k))},"act");try{i=l(n)}catch(h){console.error(h),a.fail();return}p((h,b,R)=>{if(h<2||b<2||r.aborted)return;let z=Math.min(R,f==="card"?1.4:2,Math.sqrt((e.pixels||165e4)/(h*b)));n.w=h,n.h=b,n.d=z,d.width=Math.round(h*z),d.height=Math.round(b*z),c?c.viewport(0,0,d.width,d.height):n.c.setTransform(z,0,0,z,0,0),i.resize(),i.draw(),g||(g=!0,a.ready())});let v=m(h=>{let b=t.getBoundingClientRect();return{x:S((h.clientX-b.left)/b.width),y:S((h.clientY-b.top)/b.height),time:h.timeStamp}},"point");if(a.reduced){t.tabIndex=-1,t.style.touchAction="auto";return}if(s(t,"fx-intro",h=>{x===null&&I("intro",{x:h.detail?.x??.5,y:h.detail?.y??.45})}),f==="card")return;s(t,"pointerdown",h=>{if(!(x!==null||h.button!==0)){if(x=h.pointerId,y=A=v(h),t.hasPointerCapture&&!t.hasPointerCapture(x))try{t.setPointerCapture(x)}catch{}I("start",y)}}),s(t,"pointermove",h=>{if(x!==h.pointerId&&(!e.hover||h.pointerType!=="mouse"||x!==null))return;let b=v(h);y&&Math.hypot((b.x-y.x)*n.w,(b.y-y.y)*n.h)<1.7||(I(x===null?"hover":"move",{...b,last:y}),y=A=b)});let T=m(h=>{if(h.pointerId!==x)return;let b=h.type!=="pointerup";if(!b){let R=v(h);Math.hypot((R.x-y.x)*n.w,(R.y-y.y)*n.h)>1.7&&(I("move",{...R,last:y}),y=A=R)}x=null,I("end",{...y,last:y,cancel:b}),y=null},"end");for(let h of["pointerup","pointercancel","lostpointercapture"])s(t,h,T);let _=m(()=>{x!==null&&T({pointerId:x,type:"pointercancel"})},"stop");s(window,"blur",_),s(t,"pointerleave",()=>{x===null&&(y=null)}),s(t,"keydown",h=>{if(h.key==="Escape"&&_(),h.altKey||h.ctrlKey||h.metaKey||x!==null)return;let b=+(h.key==="ArrowRight")-+(h.key==="ArrowLeft"),R=+(h.key==="ArrowDown")-+(h.key==="ArrowUp");if(!b&&!R&&h.key!==" "&&h.key!=="Enter"||(h.preventDefault(),h.repeat&&!b&&!R))return;let z=A;A={x:S(A.x+.072*b,.06,.94),y:S(A.y+.085*R,.06,.94)},I("key",{...A,last:z,dx:b,dy:R})})}m(ue,"atelier");function he(a,l,e=a.o.bild,t=!1){let s;if(typeof a.o.foto=="string"&&a.o.foto.trim())try{let o=new URL(a.url(a.o.foto));(/^data:image\/(?:png|jpeg|webp|avif|gif);base64,/i.test(o.href)||["blob:","http:","https:"].includes(o.protocol)&&o.origin===location.origin)&&(s=o.href)}catch{}if(!s&&!e){l(null,!1);return}let u=new Image;u.onload=()=>{a.signal.aborted||l(u,!!s)},u.onerror=()=>{if(!a.signal.aborted){if(!s){t?l(null,!1):a.fail();return}s=null,e?u.src=a.url(e):l(null,!1)}},a.cleanup(()=>{u.onload=u.onerror=null,u.removeAttribute("src")}),u.src=s||a.url(e)}m(he,"photo");var Ae=`#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  uv=vec2(p.x,1.-p.y);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`,Pe=`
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
}`;function de(a,l){let{gl:e}=a,t=e.createProgram();a.ctx.cleanup(()=>e.deleteProgram(t));function s(d,c){let n=e.createShader(d);if(e.shaderSource(n,c),e.compileShader(n),!e.getShaderParameter(n,e.COMPILE_STATUS)){let i=e.getShaderInfoLog(n);throw e.deleteShader(n),Error(i)}e.attachShader(t,n),e.deleteShader(n)}if(m(s,"use"),s(e.VERTEX_SHADER,Ae),s(e.FRAGMENT_SHADER,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
out vec4 color;
uniform vec2 dim;
uniform float t;
uniform vec3 paint;
${Pe}
${l}`),e.linkProgram(t),!e.getProgramParameter(t,e.LINK_STATUS))throw Error(e.getProgramInfoLog(t));e.useProgram(t);let u={};for(let d=0;d<e.getProgramParameter(t,e.ACTIVE_UNIFORMS);d++){let c=e.getActiveUniform(t,d).name.replace(/\[0\]$/,"");u[c]=e.getUniformLocation(t,c)}let o=0,r=[],p=m((d,c=!1)=>{let n=e.createTexture(),i=o++,g=0,x=0,y=0;r.push(n);function A(){e.activeTexture(e.TEXTURE0+i),e.bindTexture(e.TEXTURE_2D,n)}return m(A,"bind"),A(),e.uniform1i(u[d],i),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,c?e.MIRRORED_REPEAT:e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,c?e.MIRRORED_REPEAT:e.CLAMP_TO_EDGE),{image(M,w=!1){A(),g=x=y=0,e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,M),w&&(e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR))},floats(M,w,k,I=!1){A();let v=I?e.RGBA:e.RED;M===g&&w===x&&y===v?e.texSubImage2D(e.TEXTURE_2D,0,0,0,M,w,v,e.FLOAT,k):(e.texImage2D(e.TEXTURE_2D,0,I?e.RGBA16F:e.R16F,M,w,0,v,e.FLOAT,k),g=M,x=w,y=v)}}},"texture");return a.ctx.cleanup(()=>{for(let d of r)e.deleteTexture(d)}),{texture:p,u,draw:m((d=a.t)=>{e.uniform2f(u.dim,a.w,a.h),e.uniform1f(u.t,d),e.drawArrays(e.TRIANGLES,0,3)},"draw")}}m(de,"program");var $=class{static{m(this,"Water")}constructor(l,e=368,t=null){this.s=l,this.n=e,this.obstacle=t,this.resize()}resize(){let{w:l,h:e}=this.s,t=this.n;this.w=Math.max(12,Math.round(t*l/Math.max(l,e))),this.h=Math.max(12,Math.round(t*e/Math.max(l,e))),this.a=new Float32Array(this.w*this.h),this.b=new Float32Array(this.a.length),this.drag=new Float32Array(this.a.length),this.mask=new Uint8Array(this.a.length),this.acc=0,this.left=0,this.queue=[];for(let s=0,u=0;s<this.h;s++)for(let o=0;o<this.w;o++,u++){let r=Math.min(s,o,this.w-1-o,this.h-1-s);this.drag[u]=Math.exp(-2.02/(t*.465))-.3*Math.pow(1-S(r/(t*.035)),2),this.obstacle?.((o+.5)/this.w,(s+.5)/this.h)&&(this.mask[u]=1)}}sample(l,e){let t=S(l*this.w-.5,0,this.w-1.001),s=S(e*this.h-.5,0,this.h-1.001),u=Math.floor(t),o=Math.floor(s),r=t-u,p=s-o,f=o*this.w+u;return(1-p)*(this.a[f]*(1-r)+this.a[f+1]*r)+p*(this.a[f+this.w]*(1-r)+this.a[f+this.w+1]*r)}pulse(l,e,t=1,s=.009,u=0){if(u>0){this.queue.length<176&&this.queue.push({u:l,v:e,power:t,rad:s,delay:u});return}let{w:o,h:r,n:p,a:f,b:d,mask:c}=this,n=l*o-.5,i=e*r-.5,g=Math.max(1.55,p*s),x=1/(g*g),y=Math.max(1,Math.floor(n-3*g)),A=Math.min(o-2,Math.ceil(n+3*g));for(let M=Math.max(1,Math.floor(i-3*g));M<=Math.min(r-2,i+3*g);M++)for(let w=y;w<=A;w++){let k=M*o+w;if(c[k])continue;let I=((w-n)**2+(M-i)**2)*x,v=t*(1-.81*I)*Math.exp(-.82*I)/(1+.087*f[k]*f[k]);f[k]+=v,d[k]+=v*.92}this.left=5.8}drop(l,e,t=1){let s=.013*Math.pow(Math.max(.18,t),.18);this.pulse(l,e,-.42*t,s*.71,.006),this.pulse(l,e,-.76*t,s,.021),this.pulse(l,e,.81*t,.71*s,.066),this.pulse(l,e,-.39*t,.56*s,.129),this.pulse(l,e,.144*t,.45*s,.196)}line(l,e){let t=l.last||l,s=Math.hypot((l.x-t.x)*this.w,(l.y-t.y)*this.h),u=Math.max(1.1,.0058*this.n),o=S(Math.ceil(s/u),1,240),r=e*S(s/o/4,.035,1);for(let p=0;p<o;p++){let f=(p+.5)/o;this.pulse(t.x+(l.x-t.x)*f,t.y+(l.y-t.y)*f,-r,.0093)}}step(l){for(let p=this.queue.length-1;p>=0;p--){let f=this.queue[p];(f.delay-=l)<=0&&(this.pulse(f.u,f.v,f.power,f.rad),this.queue.splice(p,1))}if(this.left<=0)return this.queue.length>0;let{w:e,h:t,drag:s,mask:u,obstacle:o,c2:r}=this;for(this.acc+=l*this.n*.465;this.acc>=1;){let p=this.a,f=this.b;for(let d=1;d<t-1;d++){let c=(d+1)*e-1;for(let n=d*e+1;n<c;n++){let i=p[n],g=p[n-1]+p[n+1]+p[n-e]+p[n+e]-4*i;if(o){if(u[n])continue;g+=i*(u[n-1]+u[n+1]+u[n-e]+u[n+e])}f[n]=i+(i-f[n]+(r?r[n]:.354)*g)*s[n]}}this.b=p,this.a=f,this.acc--}if(this.left<.52){let p=Math.max(0,1-l/this.left);for(let f=0;f<this.a.length;f++)this.a[f]*=p,this.b[f]*=p}return(this.left-=l)<=0&&(this.a.fill(0),this.b.fill(0)),this.left>0||this.queue.length>0}},me=`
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
}`;var Te=ce+me+`
uniform sampler2D bed;
uniform sampler2D stones;
uniform sampler2D irradiance;
uniform float relief;
uniform float depth;
uniform float breeze;
uniform vec3 contact;
uniform vec2 photoCrop;
uniform bool custom;
const vec2 centre=vec2(.458,.438);
const float zoom=.477;
float level(vec2 p){return mix(.47,textureLod(stones,p,1.).r,relief);}
float waterDepth(vec2 p){return max(.088,.348*depth+.254*(.49-level(centre+p*zoom)));}
vec2 finger(vec2 r){
  vec2 delta=(r-contact.xy)/.034;
  return .49*contact.z*delta*exp(-dot(delta,delta));
}
float concentration(vec2 q,vec2 p,float local){
  // Dem Licht vom grossen Wellenzug überlagert sich die Krümmung
  // der viel feineren Kapillarwellen. Ihr Anteil bleibt auch in Ruhe.
  vec2 dx=vec2(.003,0.);
  mat2 fine=mat2(wind(p+dx,breeze)-wind(p-dx,breeze),wind(p+dx.yx,breeze)-wind(p-dx.yx,breeze))*(1.33/.006);
  float jac=abs(determinant(mat2(1.)-.237*local*fine));
  float fineFocus=clamp(1.35/(.39+jac),.62,1.71);
  float flux=texture(irradiance,q).r;
  return clamp(fineFocus*(.24+.76*flux),.43,2.31);
}
void main(){
  vec2 aspect=dim/max(dim.x,dim.y);
  vec2 p=(uv-.5)*aspect;
  vec2 cap=wind(p,breeze);
  vec2 swell=.013*vec2(sin(15.*p.y+7.*p.x+breeze*.46),sin(8.*p.x+9.*p.y-breeze*.27));
  cap=1.28*cap+swell;
  vec2 drift=.124*cap;
  vec3 dh=surface(uv+drift/aspect);
  vec2 n=dh.xy*1.29+cap*1.34+finger(p);
  n=n*inversesqrt(1.+dot(n,n)*2.74);
  vec3 eye=normalize(vec3(.18*p+vec2(.04,.12),1.));
  vec3 normal=normalize(vec3(n,1.));
  vec3 beam=refract(-eye,normal,.7519);
  vec3 flatRay=refract(-eye,vec3(0.,0.,1.),.7519);
  vec2 dir=beam.xy/(-beam.z)-flatRay.xy/(-flatRay.z);
  // Zwei Schnittkorrekturen genügen bei diesem steilen Blick. Die nächste
  // helle Steinspitze verschiebt sich weniger weit als eine tiefe Kiesfuge.
  vec2 floorP=p+dir*(.348*depth);
  float local=waterDepth(floorP);
  floorP=p+dir*local;
  local=mix(local,waterDepth(floorP),.51);
  floorP=p+dir*local;
  vec2 sampleP=centre+floorP*zoom;
  vec2 grab=custom?.5+floorP/aspect*photoCrop:sampleP;
  vec3 albedo=textureGrad(bed,grab,dFdx(grab)*.82,dFdy(grab)*.82).rgb;
  vec2 da=vec2(.0024,0.);
  float h=level(sampleP);
  vec2 g=vec2(level(sampleP+da)-level(sampleP-da),
              level(sampleP+da.yx)-level(sampleP-da.yx));
  vec3 bedNormal=normalize(vec3(-21.*g,1.));
  const vec2 lightAxis=vec2(-.82,-.57);
  float incidence=dot(normalize(vec3(lightAxis,.92)),bedNormal);
  float obstruction=max(max(level(sampleP+.009*lightAxis)-h-.071,
                            level(sampleP+.019*lightAxis)-h-.148),
                            level(sampleP+.032*lightAxis)-h-.245);
  float shade=1.-.64*smoothstep(.005,.17,obstruction);
  // Brechung des zweiten Strahls. Nimmt sein Fussabdruck am Grund ab,
  // steigt die Beleuchtungsstärke. Die Lichtlinie läuft mit der Welle mit.
  vec2 crossing=floorP+.071*local*lightAxis;
  vec2 ripple=wind(crossing+.013,breeze);
  vec2 q=.5+(crossing+.124*ripple)/aspect;
  float focus=concentration(q,crossing+.013,local);
  float canopy=fbm((floorP*vec2(5.,6.)+vec2(7.,19.))*.87);
  float path=1.-smoothstep(.012,.60,abs(floorP.x+.56*floorP.y+.043));
  float sun=smoothstep(.43,1.,canopy+.51*path);
  // Das Blattwerk liegt oberhalb der Oberfläche. Seine Lücken beleuchten
  // denselben Kies, den das bewegte Wasser weiter hinten versetzt.
  if(hasPhoto){
    vec3 overhead=canopyLight(vec3(floorP.x-.33,.64,floorP.y+.11),4.45);
    sun*=.65+.57*smoothstep(.22,.82,overhead.g);
  }
  vec3 base=pow(max(vec3(.0),albedo-.126),vec3(1.16));
  float lit=(.395+.78*max(.0,incidence))*shade;
  vec3 diffuse=vec3(.24,.56,.63)*(.23+.78*h);
  vec3 stone=base*(diffuse+vec3(1.73,1.49,1.071)*sun*lit*mix(.89,focus,.64));
  vec3 filtering=exp(-local*vec3(1.18,.41,.24));
  stone=stone*filtering+paint*(.044+.21*local+.034*(1.-sun));
  stone+=vec3(.97,.97,.81)*sun*lit*max(.0,focus-1.)*.097;
  if(custom){
    stone=albedo*mix(.941,1.09,sun)*(.875+.132*focus)+paint*.025;
  }
  vec2 r=p+2.04*n;
  float sky=fbm(r*vec2(3.4,4.8)+vec2(1.7,-3.2));
  float fresnel=sat(.057+1.33*dot(n,n)-dot(n,vec2(.22,.31))+.48*pow(sat(1.-dot(normal,eye)),2.));
  vec3 env=mix(vec3(.015,.061,.047),vec3(.76,.918,1.),smoothstep(.415,.544,sky));
  if(hasPhoto){
    vec3 back=reflect(-eye,normal);
    vec3 garden=canopyLight(vec3(back.x+.48*p.x,.71*back.z,back.y+.48*p.y),1.98);
    env=garden*vec3(.92,1.04,1.11);
    fresnel=sat(fresnel*1.31+.037*smoothstep(.3,.87,garden.g));
  }
  vec3 halfRay=normalize(eye+normalize(vec3(-.236,-.288,1.)));
  vec2 off=normal.xy-halfRay.xy;
  float dist2=dot(off,off);
  vec2 blur=fwidth(off);
  float footprint=1.+71.*dot(blur,blur);
  float direct=exp(-724.*dist2/footprint)/footprint;
  float foliage=smoothstep(.18,.71,fbm(18.*r+vec2(12.,-5.)));
  vec3 light=vec3(1.,.956,.842)*(.07*exp(-147.*dist2)+1.05*direct*foliage);
  vec3 result=mix(stone,env,fresnel)+light*(.15+.94*sun);
  vec2 mote=(p-.034*n)*49.;
  vec2 point=fract(mote)-.5;
  float speck=exp(-dot(point,point)*489.)*smoothstep(.92,.99,hash(floor(mote)));
  if(!custom)result+=vec3(.43,.54,.51)*speck*sun;
  result-=.59*max(vec3(0.),result-.85);
  result*=1.-(custom?.15:.73)*dot(p,p);
  color=vec4(finishColor(result),1.);
}`;function pe(a,l,e){let{w:t,h:s,n:u,c2:o}=a,r=new Float32Array(t*s),p=new Float32Array(t*s),f=new Float32Array(t*s);for(let c=0;c<f.length;c++){let n=o?S((o[c]-.344-.041*(e-1))/.21,-.5,.5):0;f[c]=u*.256*Math.max(.09,.348*e+.254*n)}let d=!1;return()=>{if(!d&&a.left<=0)return;if(a.left<=0){l.floats(1,1,new Float32Array([1])),d=!1;return}d=!0,r.fill(0);let c=a.a;for(let n=1;n<s-1;n++){let i=(n+1)*t-1;for(let g=n*t+1;g<i;g++){let x=1.29*(c[g+1]-c[g-1]),y=1.29*(c[g+t]-c[g-t]),A=f[g]/Math.sqrt(1+2.74*(x*x+y*y)),M=g-n*t-x*A,w=n-y*A;if(M<0||w<0||M>=t-1||w>=s-1)continue;let k=M|0,I=w|0,v=I*t+k,T=M-k,_=w-I;r[v]+=(1-T)*(1-_),r[v+1]+=T*(1-_),r[v+t]+=(1-T)*_,r[v+t+1]+=T*_}}for(let n=1;n<s-1;n++)for(let i=n*t+1;i<(n+1)*t-1;i++)p[i]=.5*r[i]+.25*(r[i-1]+r[i+1]);for(let n=1;n<s-1;n++)for(let i=n*t+1;i<(n+1)*t-1;i++)r[i]=.5*p[i]+.25*(p[i-t]+p[i+t]);for(let n=0;n<t;n++)r[n]=r[n+t]=r[n+t*(s-1)]=r[n+t*(s-2)]=1;for(let n=0;n<s*t;n+=t)r[n]=r[n+1]=r[n+t-2]=r[n+t-1]=1;l.floats(t,s,r)}}m(pe,"lightField");function ke(a,l){let e=new Image;e.onload=()=>{a.signal.aborted||l(e)},e.onerror=()=>{a.signal.aborted||l(null)},a.cleanup(()=>{e.onload=e.onerror=null,e.removeAttribute("src")}),e.src=a.url("kies.jpg")}m(ke,"reliefMap");function ve(a){ee(a,"ufer.webp",Re)}m(ve,"mount");function Re(a,l){he(a,(e,t)=>{let s=m(u=>ue(a,o=>{let{o:r,gl:p}=o,f=de(o,Te),d=f.u;le(o,f,l),f.texture("bed",!t).image(e,!0),f.texture("stones",!0).image(u||re(2,2).canvas,!0);let c=f.texture("heightMap"),n=f.texture("irradiance");p.uniform3fv(d.paint,fe(r.farbe)),p.uniform1f(d.depth,r.tiefe),p.uniform1f(d.relief,u?1:0),p.uniform1i(d.custom,t?1:0);let i,g,x=0,y=0,A=!1,M=.5,w=.5,k=0;function I(v,T){let _=v.last||v,h=(v.x-_.x)*i.w,b=(v.y-_.y)*i.h,R=Math.hypot(h,b),z=S(Math.ceil(R/(.0036*i.n)),1,256),j=S(((v.time||0)-(_.time||0))/1e3,.002,.076);for(let B=0;B<z;B++){let N=(B+.5)/z,X=j*(1-N),G=_.x+(v.x-_.x)*N,E=_.y+(v.y-_.y)*N,P=1+.11*Math.sin(G*19.7+E*27)+.08*Math.sin(G*48-E*36),V=(.0094+.107*X)*P,D=T*S(R/z/4,.012,1)/(1+12.3*X);i.pulse(G,E,-D,V)}}return m(I,"wake"),{resize(){let v=o.w/o.h,T=e.naturalWidth/e.naturalHeight;if(p.uniform2f(d.photoCrop,Math.min(1,v/T),Math.min(1,T/v)),i=new $(o,o.mode==="card"?272:o.w<=500?340:412),n.floats(1,1,new Float32Array([1])),!u){g=pe(i,n,r.tiefe);return}let{w:_,h,n:b}=i,R=re(_,h),z=u.naturalWidth;R.drawImage(u,(.458-.477*_/(2*b))*z,(.438-.477*h/(2*b))*z,.477*z*_/b,.477*z*h/b,0,0,_,h);let j=R.getImageData(0,0,_,h).data,B=i.c2=new Float32Array(_*h);for(let N=0;N<B.length;N++){let X=j[N*4]/255;B[N]=S(.344+.21*(.49-X)+.041*(r.tiefe-1),.185,.45)}g=pe(i,n,r.tiefe)},act(v,T){v==="intro"?(i.drop(.57,.49,1.19*r.kraft),i.pulse(.327,.625,-1.6*r.kraft,.014,.11),i.pulse(.327,.625,1.1*r.kraft,.008,.19),i.pulse(.735,.286,-1.07*r.kraft,.009,.33)):v==="start"||v==="key"?(M=T.x,w=T.y,A=v==="start",i.drop(T.x,T.y,r.kraft)):v==="move"||v==="hover"?(M=T.x,w=T.y,I(T,r.kraft*(v==="hover"?.212:.446))):v==="end"&&(A=!1,T.cancel||(i.pulse(M,w,.69*k,.012),i.pulse(M,w,-.22*k,.007,.071)))},step(v){k+=((A?r.kraft:0)-k)*-Math.expm1(-v*(A?24:33));let T=Math.min(1,Math.max(0,i.left-.83)*.61);return y+=(T-y)*-Math.expm1(-6.8*v),x+=v*.81*y,i.step(v)||Math.abs(k-(A?r.kraft:0))>.001},draw(){g(),c.floats(i.w,i.h,i.a);let v=Math.max(o.w,o.h);p.uniform3f(d.contact,(M-.5)*o.w/v,(w-.5)*o.h/v,k),p.uniform1f(d.breeze,x),f.draw()}}},{gl:!0,hover:!0,pixels:144e4}),"build");t?s(null):ke(a,s)})}m(Re,"start");var ze=Object.freeze({tiefe:1,kraft:1,farbe:"#217671",bild:"teich.jpg"}),q={id:"quellgrund",gruppe:"wasser",name:"Quellgrund",bild:"Gerichtetes Licht wandert über Kiesel, während sich zwei Wellenzüge kreuzen.",tasten:"Mit den Pfeilen die Quelle versetzen und mit der Leertaste einen weiteren Tropfen setzen."},ne=new WeakMap;function $e(a,l={},e="embed"){let t=typeof a=="string"?document.querySelector(a):a;if(!(t instanceof Element))throw new TypeError("Für die Szene fehlt der Zielcontainer.");ne.get(t)?.destroy();let s=m(E=>new URL(E,import.meta.url).href,"url"),u=window.matchMedia("(prefers-reduced-motion: reduce)"),o={get matches(){return u.matches||g.ruhig===!0}},r=e!=="card"&&["schrift","wechsel","wasser","physik","material","produkt"].includes(q.gruppe),p=q.gruppe==="film"&&!["card","hero"].includes(e),f=document.createElement("div"),d=document.createElement("div"),c=t.querySelector(":scope > img[data-startbild]")||new Image,n=[],i={intro:B,destroy:X,update:N,scroll(E){if(y||o.matches)return;let P=Math.max(0,Math.min(1,Number(E)||0));if(!x||i.state!=="aktiv"){k=P;return}k=null,x.el.dispatchEvent(new CustomEvent("fx-scroll",{detail:{p:P}}))},get element(){return x?.el},get ready(){return T},get options(){return{...g}},get state(){return f.dataset.zustand}},g={...ze,...l},x=null,y=!1,A=!1,M=!1,w=null,k=null,I,v,T;ne.set(t,i),f.dataset.szene=q.id,f.dataset.zustand="wartet",f.style.cssText="display:block;isolation:isolate;box-sizing:border-box;position:relative;width:100%;margin:0;padding:0;border:none",d.style.cssText="box-sizing:border-box;display:block;width:100%;overflow:hidden;border-radius:inherit",c.alt=q.bild,c.style.cssText="position:absolute;display:block;inset:0;width:100%;height:100%;object-fit:var(--fx-fit,contain);background:var(--fx-bg,#071b1c);pointer-events:none",c.decoding="async",t.hasAttribute("data-standbild")||(c.src=s("vorschaubild.webp"),d.append(c)),f.append(d),t.append(f);function h(){let E=p&&!o.matches&&!A,P="var(--buehne, clamp(12rem, 56.25vw, 68svh))";f.style.height=E?"calc("+P+" + "+Math.max(.1,Number(g.weg)||1)*100+"svh)":p?"auto":"100%",f.style.minHeight=p?"":"var(--mindesthoehe, 0px)",d.style.position=E?"sticky":"relative",d.style.top=E?"var(--oben, 1rem)":"0px",d.style.height=p?P:"100%",!p&&d.offsetHeight<2&&(d.style.height=P)}m(h,"layout");function b(){T=new Promise(E=>{v=E})}m(b,"wait");function R(E){f.dataset.zustand=E,c.style.visibility="";let P=x;x=null,P?.close()}m(R,"pause");function z(){if(!(y||A)){if(o.matches&&!r){R("ruhig"),w=null,v(!1);return}if(!M||document.hidden){x&&(R("pausiert"),v(!1));return}x||j()}}m(z,"evaluate");function j(){f.dataset.zustand==="pausiert"&&b();let E=o.matches;f.dataset.zustand="lädt";let P=document.createElement("div");P.style.cssText="position:relative;overflow:hidden;isolation:isolate;display:block;box-sizing:border-box;width:100%;height:100%;margin:0;padding:0;opacity:0;touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent;outline-offset:-4px",e!=="card"?(P.tabIndex=E&&q.gruppe!=="wechsel"?-1:0,P.setAttribute("role","group"),P.setAttribute("aria-label",q.name+". "+q.tasten)):(P.setAttribute("aria-hidden","true"),P.style.pointerEvents="none"),d.append(P);let V=new AbortController,D=V.signal,Y=new Set,Q=[],W=new Map,Z=0,ae=!1;x={el:P,close:ge};function ge(){if(!D.aborted){V.abort(),cancelAnimationFrame(Z),Y.clear(),W.clear();for(let L of Q.reverse())try{L()}catch(F){console.warn(q.name,F)}Q.length=0,P.remove()}}m(ge,"close");function H(L){typeof L=="function"&&(D.aborted?L():Q.push(L))}m(H,"cleanup");function J(L,F,U,C){D.aborted||(L.addEventListener(F,U,C),H(()=>L.removeEventListener(F,U,C)))}m(J,"on");function be(L){let F="",U=m(()=>{if(D.aborted)return;let C=P.clientWidth,K=P.clientHeight,ie=Math.min(Math.max(1,Number(g.aufnahmeSkala)||devicePixelRatio||1),2),se=C+"/"+K+"/"+ie;if(!(C<1||K<1||F===se)){F=se;try{L(C,K,ie)}catch(Ee){O(Ee)}}},"resize");if(typeof ResizeObserver=="function"){let C=new ResizeObserver(U);C.observe(P),H(()=>C.disconnect())}J(window,"resize",U,{passive:!0}),U()}m(be,"size");function oe(L){D.aborted||E||(W.has(L)||W.set(L,performance.now()),Y.add(L),Z||(Z=requestAnimationFrame(xe)))}m(oe,"frame");function xe(L){if(Z=0,D.aborted||!M||document.hidden)return;let F=Array.from(Y);Y.clear();for(let U of F){if(D.aborted)break;let C=Math.min(.05,Math.max(0,(L-W.get(U))/1e3));try{U(C,L)&&!D.aborted?(W.set(U,L),oe(U)):W.delete(U)}catch(K){O(K)}}}m(xe,"step");function ye(){D.aborted||ae||(ae=!0,f.dataset.zustand=E?"ruhig":"aktiv",P.style.opacity="1",c.style.visibility="hidden",v(!0),queueMicrotask(()=>{!D.aborted&&k!==null&&i.scroll(k),!D.aborted&&w&&B(w)}))}m(ye,"ready");function O(L){D.aborted||(L&&console.warn(q.name,L),A=!0,g.foto&&/^(blob:|data:image\/|https?:|\.\/)/.test(g.foto)&&(c.src=s(g.foto),c.style.objectFit="cover"),R("standbild"),h(),v(!1))}m(O,"fail");async function we(){let L={el:P,o:g,on:J,size:be,frame:oe,cleanup:H,signal:D,url:s,ready:ye,fail:O,mode:e,track:f,stage:d,pinned:p,reduced:E},F=Le(q.gruppe==="wasser"?"wasser":q.gruppe==="physik"?"physik":"studio",D);if(!F){O();return}H(F.release),J(F.canvas,"webglcontextlost",()=>O()),L.gpu=F,D.aborted||H(await ve(L))}m(we,"create"),we().catch(O)}m(j,"start");function B(E={x:.53,y:.46}){if(!(y||A||o.matches)){if(!x||i.state!=="aktiv"){w=E;return}w=null,x.el.dispatchEvent(new CustomEvent("fx-intro",{detail:E}))}}m(B,"intro");function N(E={}){return y||(v(!1),R("wartet"),g={...g,...E},A=!1,b(),h(),z()),i}m(N,"update");function X(){if(!y){y=!0,v(!1),I?.disconnect();for(let E of n)E();R("beendet"),f.remove(),ne.delete(t)}}m(X,"destroy");function G(){y||(v(!1),R("wartet"),w=null,A=!1,b(),h(),z())}if(m(G,"accessibility"),b(),h(),document.addEventListener("visibilitychange",z),n.push(()=>document.removeEventListener("visibilitychange",z)),u.addEventListener?(u.addEventListener("change",G),n.push(()=>u.removeEventListener("change",G))):(u.addListener(G),n.push(()=>u.removeListener(G))),"IntersectionObserver"in window)I=new IntersectionObserver(E=>{M=E[E.length-1].isIntersecting,z()}),I.observe(d);else{let E=m(()=>{let P=d.getBoundingClientRect();M=P.bottom>0&&P.top<innerHeight&&P.right>0&&P.left<innerWidth,z()},"visibility");window.addEventListener("scroll",E,{passive:!0}),n.push(()=>window.removeEventListener("scroll",E)),E()}return z(),i}m($e,"init");function Le(a,l){if(l.aborted)return null;let e=Symbol.for("fschrx.webgl2.2"),t=document[e]??=new Set,s=a!=="wasser";function u(c,n=!1){t.delete(c)&&(clearTimeout(c.timer),c.canvas.removeEventListener("webglcontextlost",c.verlust),!n&&!c.gl.isContextLost()&&c.gl.getExtension("WEBGL_lose_context")?.loseContext())}m(u,"weg");let o;for(let c of t)if(!c.vergeben){if(c.gl.isContextLost()){u(c,!0);continue}if(c.typ===a){o=c;break}}if(!o){if(t.size>=8){let i=Array.from(t).find(g=>!g.vergeben);if(i)u(i);else return null}let c=document.createElement("canvas"),n=c.getContext("webgl2",{preserveDrawingBuffer:!0,antialias:s,alpha:!1,depth:s,stencil:!1,powerPreference:"low-power",premultipliedAlpha:!s});if(!n)return null;o={typ:a,canvas:c,gl:n,vergeben:!1,timer:0},o.verlust=()=>u(o,!0),c.addEventListener("webglcontextlost",o.verlust),t.add(o)}clearTimeout(o.timer),o.vergeben=!0;let{gl:r,canvas:p}=o,f=!1;function d(){if(!f){if(f=!0,p.remove(),o.vergeben=!1,r.isContextLost()){u(o,!0);return}r.bindVertexArray(null),r.useProgram(null),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindRenderbuffer(r.RENDERBUFFER,null),r.bindBuffer(r.ARRAY_BUFFER,null),r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,null),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,null),r.bindTexture(r.TEXTURE_CUBE_MAP,null),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.pixelStorei(r.UNPACK_ALIGNMENT,4),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,r.BROWSER_DEFAULT_WEBGL),r.disable(r.CULL_FACE),r.disable(r.SCISSOR_TEST),r.disable(r.BLEND),r.disable(r.DEPTH_TEST),r.depthMask(!0),r.depthFunc(r.LESS),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.clearDepth(1),p.width=p.height=1,r.viewport(0,0,1,1);for(let c of Array.from(p.attributes))["width","height"].includes(c.name)||p.removeAttribute(c.name);document.hidden||Array.from(t).filter(c=>!c.vergeben&&c.typ===a).length>3?u(o):o.timer=setTimeout(()=>{o.vergeben||u(o)},12e3)}}return m(d,"release"),{canvas:p,gl:r,release:d}}m(Le,"ausleihen");export{$e as init,ze as options};
