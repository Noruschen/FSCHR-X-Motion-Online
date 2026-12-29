var we=Object.defineProperty;var f=(p,u)=>we(p,"name",{value:u,configurable:!0});function J(p,u,e){if(Array.isArray(u)){let h=u.map(o=>new Promise(r=>J(p,o,(c,a)=>r(a))));Promise.all(h).then(o=>{p.signal.aborted||e(p,...o)}).catch(o=>p.fail(o));return}let t=new Image;function d(h){if(t.onload=t.onerror=null,!p.signal.aborted)try{e(p,h)}catch(o){p.fail(o)}}f(d,"finish"),t.onload=()=>d(t),t.onerror=()=>d(null),p.cleanup(()=>{t.onload=t.onerror=null,t.removeAttribute("src")}),t.src=p.url(u)}f(J,"stock");function oe(p,u,e){let t=!e&&document.createElement("canvas");t&&(t.width=t.height=1),u.texture("materialPhoto",!0).image(e||t,!0),p.gl.uniform1i(u.u.hasPhoto,e?1:0)}f(oe,"materialMap");var Q=`
uniform sampler2D materialPhoto;
uniform bool hasPhoto;
`,se=Q+`
vec3 panorama(vec3 d,float level){
  d=normalize(d);
  vec2 at=vec2(.5+atan(d.x,d.z)*.159154943,.5-asin(clamp(d.y,-1.,1.))*.318309886);
  vec3 sampleA=textureLod(materialPhoto,at,level).rgb;
  float seam=min(at.x,1.-at.x);
  if(seam>.034)return sampleA;
  vec3 sampleB=textureLod(materialPhoto,vec2(1.-at.x,at.y),level).rgb;
  return mix(.5*(sampleA+sampleB),sampleA,smoothstep(.0,.034,seam));
}
`,_e=Q+`
// Der Blick in die Baumkronen ist eine Aufnahme nach oben. Eine
// Projektion auf die obere Halbkugel vermeidet eine Naht im Zenit.
vec3 canopyLight(vec3 d,float level){
  d=normalize(d);
  vec2 at=.5+vec2(.57,.83)*d.xz;
  vec2 size=vec2(textureSize(materialPhoto,0));
  float footprint=max(length(dFdx(at)*size),length(dFdy(at)*size));
  return textureLod(materialPhoto,at,max(level,log2(max(1.,footprint)))).rgb;
}
`,Le=Q+`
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
`;var D=f((p,u=0,e=1)=>Math.min(e,Math.max(u,p)),"clamp"),De=2*Math.PI;function le(p){return[1,3,5].map(u=>parseInt(p.slice(u,u+2),16)/255)}f(le,"rgb");function ce(p,u,e={}){let{el:t,on:d,cleanup:h,frame:o,signal:r,size:c,mode:a}=p,m=p.gpu?.canvas||document.createElement("canvas");m.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none",m.setAttribute("aria-hidden","true");let l=p.gpu?.gl||e.gl&&m.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:"low-power"});if(e.gl&&!l){p.fail();return}t.append(m),l&&(d(m,"webglcontextlost",()=>{r.aborted||p.fail()}),p.gpu||h(()=>{l.isContextLost()||l.getExtension("WEBGL_lose_context")?.loseContext()}));let n={ctx:p,canvas:m,gl:l,c:l?null:m.getContext("2d"),o:p.o,w:0,h:0,d:1,t:0,age:100,mode:a},g,b=!1,x=null,E=null,R={x:.52,y:.47},P=e.hz||120,A=0,I=f(i=>{if(r.aborted||!b)return!1;A+=Math.max(0,i)*P;let v=!0;for(;A>=1-1e-9;)if(n.t+=1/P,n.age+=1/P,A--,v=g.step(1/P),!v){A=0;break}return g.draw(),!!v},"tick"),z=f((i,v)=>{b&&(n.age=0,g.act(i,v),o(I))},"act");try{g=u(n)}catch(i){console.error(i),p.fail();return}c((i,v,M)=>{if(i<2||v<2||r.aborted)return;let w=Math.min(M,a==="card"?1.4:2,Math.sqrt((e.pixels||165e4)/(i*v)));n.w=i,n.h=v,n.d=w,m.width=Math.round(i*w),m.height=Math.round(v*w),l?l.viewport(0,0,m.width,m.height):n.c.setTransform(w,0,0,w,0,0),g.resize(),g.draw(),b||(b=!0,p.ready())});let s=f(i=>{let v=t.getBoundingClientRect();return{x:D((i.clientX-v.left)/v.width),y:D((i.clientY-v.top)/v.height),time:i.timeStamp}},"point");if(p.reduced){t.tabIndex=-1,t.style.touchAction="auto";return}if(d(t,"fx-intro",i=>{x===null&&z("intro",{x:i.detail?.x??.5,y:i.detail?.y??.45})}),a==="card")return;d(t,"pointerdown",i=>{if(!(x!==null||i.button!==0)){if(x=i.pointerId,E=R=s(i),t.hasPointerCapture&&!t.hasPointerCapture(x))try{t.setPointerCapture(x)}catch{}z("start",E)}}),d(t,"pointermove",i=>{if(x!==i.pointerId&&(!e.hover||i.pointerType!=="mouse"||x!==null))return;let v=s(i);E&&Math.hypot((v.x-E.x)*n.w,(v.y-E.y)*n.h)<1.7||(z(x===null?"hover":"move",{...v,last:E}),E=R=v)});let y=f(i=>{if(i.pointerId!==x)return;let v=i.type!=="pointerup";if(!v){let M=s(i);Math.hypot((M.x-E.x)*n.w,(M.y-E.y)*n.h)>1.7&&(z("move",{...M,last:E}),E=R=M)}x=null,z("end",{...E,last:E,cancel:v}),E=null},"end");for(let i of["pointerup","pointercancel","lostpointercapture"])d(t,i,y);let _=f(()=>{x!==null&&y({pointerId:x,type:"pointercancel"})},"stop");d(window,"blur",_),d(t,"pointerleave",()=>{x===null&&(E=null)}),d(t,"keydown",i=>{if(i.key==="Escape"&&_(),i.altKey||i.ctrlKey||i.metaKey||x!==null)return;let v=+(i.key==="ArrowRight")-+(i.key==="ArrowLeft"),M=+(i.key==="ArrowDown")-+(i.key==="ArrowUp");if(!v&&!M&&i.key!==" "&&i.key!=="Enter"||(i.preventDefault(),i.repeat&&!v&&!M))return;let w=R;R={x:D(R.x+.072*v,.06,.94),y:D(R.y+.085*M,.06,.94)},z("key",{...R,last:w,dx:v,dy:M})})}f(ce,"atelier");var Ee=`#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  uv=vec2(p.x,1.-p.y);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`,Me=`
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
}`;function ue(p,u){let{gl:e}=p,t=e.createProgram();p.ctx.cleanup(()=>e.deleteProgram(t));function d(m,l){let n=e.createShader(m);if(e.shaderSource(n,l),e.compileShader(n),!e.getShaderParameter(n,e.COMPILE_STATUS)){let g=e.getShaderInfoLog(n);throw e.deleteShader(n),Error(g)}e.attachShader(t,n),e.deleteShader(n)}if(f(d,"use"),d(e.VERTEX_SHADER,Ee),d(e.FRAGMENT_SHADER,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
out vec4 color;
uniform vec2 dim;
uniform float t;
uniform vec3 paint;
${Me}
${u}`),e.linkProgram(t),!e.getProgramParameter(t,e.LINK_STATUS))throw Error(e.getProgramInfoLog(t));e.useProgram(t);let h={};for(let m=0;m<e.getProgramParameter(t,e.ACTIVE_UNIFORMS);m++){let l=e.getActiveUniform(t,m).name.replace(/\[0\]$/,"");h[l]=e.getUniformLocation(t,l)}let o=0,r=[],c=f((m,l=!1)=>{let n=e.createTexture(),g=o++,b=0,x=0,E=0;r.push(n);function R(){e.activeTexture(e.TEXTURE0+g),e.bindTexture(e.TEXTURE_2D,n)}return f(R,"bind"),R(),e.uniform1i(h[m],g),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,l?e.MIRRORED_REPEAT:e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,l?e.MIRRORED_REPEAT:e.CLAMP_TO_EDGE),{image(P,A=!1){R(),b=x=E=0,e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,P),A&&(e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR))},floats(P,A,I,z=!1){R();let s=z?e.RGBA:e.RED;P===b&&A===x&&E===s?e.texSubImage2D(e.TEXTURE_2D,0,0,0,P,A,s,e.FLOAT,I):(e.texImage2D(e.TEXTURE_2D,0,z?e.RGBA16F:e.R16F,P,A,0,s,e.FLOAT,I),b=P,x=A,E=s)}}},"texture");return p.ctx.cleanup(()=>{for(let m of r)e.deleteTexture(m)}),{texture:c,u:h,draw:f((m=p.t)=>{e.uniform2f(h.dim,p.w,p.h),e.uniform1f(h.t,m),e.drawArrays(e.TRIANGLES,0,3)},"draw")}}f(ue,"program");var V=class{static{f(this,"Water")}constructor(u,e=368,t=null){this.s=u,this.n=e,this.obstacle=t,this.resize()}resize(){let{w:u,h:e}=this.s,t=this.n;this.w=Math.max(12,Math.round(t*u/Math.max(u,e))),this.h=Math.max(12,Math.round(t*e/Math.max(u,e))),this.a=new Float32Array(this.w*this.h),this.b=new Float32Array(this.a.length),this.drag=new Float32Array(this.a.length),this.mask=new Uint8Array(this.a.length),this.acc=0,this.left=0,this.queue=[];for(let d=0,h=0;d<this.h;d++)for(let o=0;o<this.w;o++,h++){let r=Math.min(d,o,this.w-1-o,this.h-1-d);this.drag[h]=Math.exp(-2.02/(t*.465))-.3*Math.pow(1-D(r/(t*.035)),2),this.obstacle?.((o+.5)/this.w,(d+.5)/this.h)&&(this.mask[h]=1)}}sample(u,e){let t=D(u*this.w-.5,0,this.w-1.001),d=D(e*this.h-.5,0,this.h-1.001),h=Math.floor(t),o=Math.floor(d),r=t-h,c=d-o,a=o*this.w+h;return(1-c)*(this.a[a]*(1-r)+this.a[a+1]*r)+c*(this.a[a+this.w]*(1-r)+this.a[a+this.w+1]*r)}pulse(u,e,t=1,d=.009,h=0){if(h>0){this.queue.length<176&&this.queue.push({u,v:e,power:t,rad:d,delay:h});return}let{w:o,h:r,n:c,a,b:m,mask:l}=this,n=u*o-.5,g=e*r-.5,b=Math.max(1.55,c*d),x=1/(b*b),E=Math.max(1,Math.floor(n-3*b)),R=Math.min(o-2,Math.ceil(n+3*b));for(let P=Math.max(1,Math.floor(g-3*b));P<=Math.min(r-2,g+3*b);P++)for(let A=E;A<=R;A++){let I=P*o+A;if(l[I])continue;let z=((A-n)**2+(P-g)**2)*x,s=t*(1-.81*z)*Math.exp(-.82*z)/(1+.087*a[I]*a[I]);a[I]+=s,m[I]+=s*.92}this.left=5.8}drop(u,e,t=1){let d=.013*Math.pow(Math.max(.18,t),.18);this.pulse(u,e,-.42*t,d*.71,.006),this.pulse(u,e,-.76*t,d,.021),this.pulse(u,e,.81*t,.71*d,.066),this.pulse(u,e,-.39*t,.56*d,.129),this.pulse(u,e,.144*t,.45*d,.196)}line(u,e){let t=u.last||u,d=Math.hypot((u.x-t.x)*this.w,(u.y-t.y)*this.h),h=Math.max(1.1,.0058*this.n),o=D(Math.ceil(d/h),1,240),r=e*D(d/o/4,.035,1);for(let c=0;c<o;c++){let a=(c+.5)/o;this.pulse(t.x+(u.x-t.x)*a,t.y+(u.y-t.y)*a,-r,.0093)}}step(u){for(let c=this.queue.length-1;c>=0;c--){let a=this.queue[c];(a.delay-=u)<=0&&(this.pulse(a.u,a.v,a.power,a.rad),this.queue.splice(c,1))}if(this.left<=0)return this.queue.length>0;let{w:e,h:t,drag:d,mask:h,obstacle:o,c2:r}=this;for(this.acc+=u*this.n*.465;this.acc>=1;){let c=this.a,a=this.b;for(let m=1;m<t-1;m++){let l=(m+1)*e-1;for(let n=m*e+1;n<l;n++){let g=c[n],b=c[n-1]+c[n+1]+c[n-e]+c[n+e]-4*g;if(o){if(h[n])continue;b+=g*(h[n-1]+h[n+1]+h[n-e]+h[n+e])}a[n]=g+(g-a[n]+(r?r[n]:.354)*b)*d[n]}}this.b=c,this.a=a,this.acc--}if(this.left<.52){let c=Math.max(0,1-u/this.left);for(let a=0;a<this.a.length;a++)this.a[a]*=c,this.b[a]*=c}return(this.left-=u)<=0&&(this.a.fill(0),this.b.fill(0)),this.left>0||this.queue.length>0}},he=`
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
}`;function fe(p,u,e){ce(p,t=>{let{gl:d,o:h}=t,o=ue(t,he+u),r=o.texture("heightMap");h.farbe&&d.uniform3fv(o.u.paint,le(h.farbe));let c=e(t,o),a,m=0,l=0;return{resize(){a=new V(t,t.mode==="card"?245:338,c.wall),c.resize?.(a)},act(n,g){c.act?.(n,g,a)||((n==="intro"||n==="start"||n==="key")&&a.drop(g.x,g.y,h.kraft||1),(n==="move"||n==="hover")&&a.line(g,(n==="move"?.52:.19)*(h.kraft||1)))},step(n){let g=c.step?.(n,a),b=a.step(n),x=Math.min(1,Math.max(0,a.left-1.1)*.48);return l+=(x-l)*-Math.expm1(-5.6*n),m+=l*n,b||g},draw(){c.draw?.(a),r.floats(a.w,a.h,a.a),o.draw(m)}}},{gl:!0,hover:!0,pixels:134e4})}f(fe,"tank");var Te=se+`
uniform float thick;
uniform vec4 pressure;
uniform vec2 slip;
uniform vec4 currents;
uniform vec4 swirls[8];
vec2 whirl(vec2 p,vec2 core,float r,float turn){
  vec2 v=p-core;
  float a=turn*exp(-dot(v,v)/(r*r));
  float c=cos(a),s=sin(a);
  return core+mat2(c,s,-s,c)*v;
}
vec3 reflectance(float path){
  vec3 order=path/vec3(618.,539.,453.);
  vec3 blur=order*vec3(.37,.43,.40);
  float footprint=fwidth(path)/525.;
  vec3 visibility=exp(-.5*blur*blur-.94*footprint*footprint);
  vec3 phi=6.2831853*order;
  return .5-.5*visibility*(.56*cos(phi)+.22*cos(.926*phi)+.22*cos(1.08*phi));
}
void main(){
  vec2 aspect=dim/max(dim.x,dim.y);
  vec2 p=(uv-.5)*aspect;
  vec3 slope=surface(uv);
  vec2 normal=slope.xy*1.17+wind(p,t*.15)*.39;
  vec2 radial=p-(pressure.xy-.5)*aspect;
  float weight=exp(-dot(radial,radial)*36.);
  vec2 q=p-.114*normal-weight*(slip+pressure.z*radial);
  // Die zwei Seiten jedes Fingerzugs rollen sich gegensinnig ein.
  for(int i=0;i<8;i++){
    vec4 wake=swirls[i];
    if(abs(wake.w)>.001)q=whirl(q,wake.xy,wake.z,wake.w);
  }
  // Der Druck gibt Drehimpuls an die benachbarten Strömungen ab.
  // Ihre Position bleibt nach Abklingen der Welle erhalten.
  q=whirl(q,vec2(.39,-.22)*aspect,.184,-2.49+currents.x);
  q=whirl(q,vec2(-.26,.16)*aspect,.144,3.6+currents.y);
  q=whirl(q,vec2(.09,.049)*aspect,.254,-2.18+.7*pressure.w+currents.z);
  q=whirl(q,vec2(-.097,-.022)*aspect,.161,1.57+currents.w);
  // Fein verzweigte Zone zwischen einer sehr dünnen und einer schwereren Schicht.
  float stream=fbm(q*vec2(9.,5.4)+vec2(1.3,-2.)+t*.009);
  vec2 current=q+vec2(.067,.122)*(stream-.5);
  float filament=fbm(current*vec2(8.,23.)+vec2(-.4,2.2)*stream);
  float band=(current.y+.46*current.x)/aspect.y+.51+.134*(filament-.5);
  float ridge=pressure.z*(weight-1.94*weight*weight);
  float offset=.054*texture(heightMap,uv).r+.116*slope.z+.32*ridge;
  float h=band+.17*stream+.12*filament+offset-.124;
  float crest=smoothstep(.19,.56,h);
  float heavy=.22*pow(max(.0,h-.55),.82);
  float capillary=.021*sin(43.*h+4.*filament)*crest;
  float nm=thick*(21.+254.*max(0.,h)+144.*crest+266.*heavy+195.*capillary);
  vec2 tilt=normal-.082*p+vec2(.072,.041);
  float cosine=sqrt(1.-.56*dot(tilt,tilt)/(1.+dot(tilt,tilt)));
  vec3 light=reflectance(2.666*nm*cosine);
  float bank=.61+.33*stream+.17*filament;
  vec3 result=light*bank*vec3(1.02,.98,.96);
  if(hasPhoto){
    vec3 reflected=reflect(normalize(vec3(1.34*p,-1.)),normalize(vec3(tilt,1.)));
    vec3 studio=panorama(reflected*vec3(1.,-1.,1.),3.06);
    result*=.847+.29*studio;
    result+=studio*studio*.061;
  }
  // Das Licht streift eine Falte. Der Glanz bleibt am reflektierenden Film.
  float shine=dot(normal+vec2(.10,.12),normal+vec2(.10,.12));

  result+=vec3(.91,.91,.83)*(.63*exp(-720.*shine)+.061*exp(-42.*shine));
  result+=vec3(.11,.17,.19)*smoothstep(.02,.15,length(slope.xy))*crest;
  result=pow(max(result,vec3(.0)),vec3(.80))*vec3(1.05,.99,1.);
  result=mix(vec3(.021,.043,.055),result,smoothstep(.0,.11,h+.06));
  color=vec4(finishColor(result*(1.065-.72*dot(p,p))),1.);
}`;function de(p){J(p,"atelier.webp",ke)}f(de,"mount");function ke(p,u){fe(p,Te,(e,t)=>{oe(e,t,u),e.gl.uniform1f(t.u.thick,e.o.dicke);let d=.49,h=.59,o=d,r=h,c=0,a=0,m=0,l=0,n=0,g=0,b=0,x=[],E=new Float32Array(32),R=new Float32Array(4),P=[[.89,.28,-1],[.24,.66,1],[.59,.549,-1],[.403,.478,1]].map(([s,y,_])=>({x:s,y,dir:_,rate:0,a:0})),A=f((s,y)=>{let _=s.last?s.x-s.last.x:0,i=s.last?s.y-s.last.y:0;for(let v of P){let M=s.x-v.x,w=s.y-v.y,S=Math.exp(-9*(M*M+w*w)),B=(i*M-_*w)*83+v.dir*.87;v.rate=D(v.rate+y*S*B,-5.4,5.4)}},"transfer"),I=f((s,y,_,i,v)=>{let M=Math.max(e.w,e.h);s=(s-.5)*e.w/M,y=(y-.5)*e.h/M;let w=Math.max(1e-4,Math.hypot(_,i)),S=_/w,B=i/w;for(let O of[-1,1])x.unshift({x:s-O*.043*B,y:y+O*.043*S,ux:S,uy:B,k:O*v,age:0});x.length=Math.min(8,x.length)},"add"),z=null;return{act(s,y,_){if(s==="end")return z=null,!0;o=s==="intro"?.49:y.x,r=s==="intro"?.59:y.y,Math.abs(c)+Math.abs(a)+Math.abs(b)<.004&&(d=o,h=r);let i=e.o.kraft;if(A({x:o,y:r,last:y.last},i*(s==="hover"?.098:s==="move"?.294:s==="intro"?4.27:3.14)),y.last&&(y.last.x!==o||y.last.y!==r)){let v=y.x-y.last.x,M=y.y-y.last.y;n=D(n+D(v,-.026,.026)*.48,-.105,.105),g=D(g+D(M,-.026,.026)*.48,-.105,.105);let w=z||y.last,S=Math.hypot(y.x-w.x,y.y-w.y);S>.05?(I(y.x,y.y,(y.x-w.x)*e.w,(y.y-w.y)*e.h,D(S*13,.31,1.46)*i*(s==="hover"?.29:1)),z=y):z||(z=y.last)}else I(o,r,.71,-.29,i*2.44),z=y;if(a=D(a+(s==="move"||s==="hover"?.39:3.62)*i,-4.6,4.6),s==="intro")return I(.311,.41,.42,.81,2.71*i),I(.686,.38,-.13,.45,2.13*i),n=.062,g=-.049,_.drop(.49,.59,.7*i),_.pulse(.7,.34,.95*i,.014,.24),_.pulse(.683,.35,-.47*i,.019,.32),!0},step(s){a+=s*(-44*c-5.65*a),c+=s*a,b+=s*(c*5-1.54*b);let y=-Math.expm1(-13*s);d+=(o-d)*y,h+=(r-h)*y;let _=Math.exp(-3.1*s),i=Math.exp(-28*s),v=28/(28-3.1)*(_-i);m=i*m+v*n,l=i*l+v*g,n*=_,g*=_;let M=0;for(let w=0;w<4;w++){let S=P[w];S.a+=s*S.rate,S.rate*=Math.exp(-2.37*s),R[w]=1.67*Math.sin(S.a*.59),M+=Math.abs(S.rate)}for(let w of x)w.age+=s;for(;x.at(-1)?.age>4.75;)x.pop();return M>5e-4||x.length>0||Math.abs(a)+Math.abs(c)+Math.abs(b)>.001||Math.abs(m)+Math.abs(l)>4e-5},draw(){E.fill(0),x.forEach((s,y)=>{let _=s.age,i=.149*(1-Math.exp(-2*_)),v=.105+.026*_;E.set([s.x+i*s.ux,s.y+i*s.uy+.016*_,v,s.k*(1-Math.exp(-10*_))*Math.exp(-1.35*_)],4*y)}),e.gl.uniform4fv(t.u.swirls,E),e.gl.uniform4fv(t.u.currents,R),e.gl.uniform4f(t.u.pressure,d,h,c,b),e.gl.uniform2f(t.u.slip,m,l)}}})}f(ke,"start");var Ae=Object.freeze({dicke:1,kraft:1}),N={id:"spektrum",gruppe:"wasser",name:"Spektrum",bild:"Ein hauchdünner Film schillert, wenn sich seine Dicke verschiebt.",tasten:"Mit den Pfeilen den Druckpunkt versetzen und mit der Leertaste eine weitere Welle auslösen."},ee=new WeakMap;function Je(p,u={},e="embed"){let t=typeof p=="string"?document.querySelector(p):p;if(!(t instanceof Element))throw new TypeError("Für die Szene fehlt der Zielcontainer.");ee.get(t)?.destroy();let d=f(T=>new URL(T,import.meta.url).href,"url"),h=window.matchMedia("(prefers-reduced-motion: reduce)"),o={get matches(){return h.matches||b.ruhig===!0}},r=e!=="card"&&["schrift","wechsel","wasser","physik","material","produkt"].includes(N.gruppe),c=N.gruppe==="film"&&!["card","hero"].includes(e),a=document.createElement("div"),m=document.createElement("div"),l=t.querySelector(":scope > img[data-startbild]")||new Image,n=[],g={intro:B,destroy:me,update:O,scroll(T){if(E||o.matches)return;let k=Math.max(0,Math.min(1,Number(T)||0));if(!x||g.state!=="aktiv"){I=k;return}I=null,x.el.dispatchEvent(new CustomEvent("fx-scroll",{detail:{p:k}}))},get element(){return x?.el},get ready(){return y},get options(){return{...b}},get state(){return a.dataset.zustand}},b={...Ae,...u},x=null,E=!1,R=!1,P=!1,A=null,I=null,z,s,y;ee.set(t,g),a.dataset.szene=N.id,a.dataset.zustand="wartet",a.style.cssText="display:block;isolation:isolate;box-sizing:border-box;position:relative;width:100%;margin:0;padding:0;border:none",m.style.cssText="box-sizing:border-box;display:block;width:100%;overflow:hidden;border-radius:inherit",l.alt=N.bild,l.style.cssText="position:absolute;display:block;inset:0;width:100%;height:100%;object-fit:var(--fx-fit,contain);background:var(--fx-bg,#071b1c);pointer-events:none",l.decoding="async",t.hasAttribute("data-standbild")||(l.src=d("vorschaubild.webp"),m.append(l)),a.append(m),t.append(a);function i(){let T=c&&!o.matches&&!R,k="var(--buehne, clamp(12rem, 56.25vw, 68svh))";a.style.height=T?"calc("+k+" + "+Math.max(.1,Number(b.weg)||1)*100+"svh)":c?"auto":"100%",a.style.minHeight=c?"":"var(--mindesthoehe, 0px)",m.style.position=T?"sticky":"relative",m.style.top=T?"var(--oben, 1rem)":"0px",m.style.height=c?k:"100%",!c&&m.offsetHeight<2&&(m.style.height=k)}f(i,"layout");function v(){y=new Promise(T=>{s=T})}f(v,"wait");function M(T){a.dataset.zustand=T,l.style.visibility="";let k=x;x=null,k?.close()}f(M,"pause");function w(){if(!(E||R)){if(o.matches&&!r){M("ruhig"),A=null,s(!1);return}if(!P||document.hidden){x&&(M("pausiert"),s(!1));return}x||S()}}f(w,"evaluate");function S(){a.dataset.zustand==="pausiert"&&v();let T=o.matches;a.dataset.zustand="lädt";let k=document.createElement("div");k.style.cssText="position:relative;overflow:hidden;isolation:isolate;display:block;box-sizing:border-box;width:100%;height:100%;margin:0;padding:0;opacity:0;touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent;outline-offset:-4px",e!=="card"?(k.tabIndex=T&&N.gruppe!=="wechsel"?-1:0,k.setAttribute("role","group"),k.setAttribute("aria-label",N.name+". "+N.tasten)):(k.setAttribute("aria-hidden","true"),k.style.pointerEvents="none"),m.append(k);let te=new AbortController,U=te.signal,K=new Set,Z=[],X=new Map,Y=0,re=!1;x={el:k,close:pe};function pe(){if(!U.aborted){te.abort(),cancelAnimationFrame(Y),K.clear(),X.clear();for(let L of Z.reverse())try{L()}catch(q){console.warn(N.name,q)}Z.length=0,k.remove()}}f(pe,"close");function W(L){typeof L=="function"&&(U.aborted?L():Z.push(L))}f(W,"cleanup");function $(L,q,F,C){U.aborted||(L.addEventListener(q,F,C),W(()=>L.removeEventListener(q,F,C)))}f($,"on");function ve(L){let q="",F=f(()=>{if(U.aborted)return;let C=k.clientWidth,j=k.clientHeight,ae=Math.min(Math.max(1,Number(b.aufnahmeSkala)||devicePixelRatio||1),2),ie=C+"/"+j+"/"+ae;if(!(C<1||j<1||q===ie)){q=ie;try{L(C,j,ae)}catch(ye){G(ye)}}},"resize");if(typeof ResizeObserver=="function"){let C=new ResizeObserver(F);C.observe(k),W(()=>C.disconnect())}$(window,"resize",F,{passive:!0}),F()}f(ve,"size");function ne(L){U.aborted||T||(X.has(L)||X.set(L,performance.now()),K.add(L),Y||(Y=requestAnimationFrame(ge)))}f(ne,"frame");function ge(L){if(Y=0,U.aborted||!P||document.hidden)return;let q=Array.from(K);K.clear();for(let F of q){if(U.aborted)break;let C=Math.min(.05,Math.max(0,(L-X.get(F))/1e3));try{F(C,L)&&!U.aborted?(X.set(F,L),ne(F)):X.delete(F)}catch(j){G(j)}}}f(ge,"step");function xe(){U.aborted||re||(re=!0,a.dataset.zustand=T?"ruhig":"aktiv",k.style.opacity="1",l.style.visibility="hidden",s(!0),queueMicrotask(()=>{!U.aborted&&I!==null&&g.scroll(I),!U.aborted&&A&&B(A)}))}f(xe,"ready");function G(L){U.aborted||(L&&console.warn(N.name,L),R=!0,b.foto&&/^(blob:|data:image\/|https?:|\.\/)/.test(b.foto)&&(l.src=d(b.foto),l.style.objectFit="cover"),M("standbild"),i(),s(!1))}f(G,"fail");async function be(){let L={el:k,o:b,on:$,size:ve,frame:ne,cleanup:W,signal:U,url:d,ready:xe,fail:G,mode:e,track:a,stage:m,pinned:c,reduced:T},q=Re(N.gruppe==="wasser"?"wasser":N.gruppe==="physik"?"physik":"studio",U);if(!q){G();return}W(q.release),$(q.canvas,"webglcontextlost",()=>G()),L.gpu=q,U.aborted||W(await de(L))}f(be,"create"),be().catch(G)}f(S,"start");function B(T={x:.53,y:.46}){if(!(E||R||o.matches)){if(!x||g.state!=="aktiv"){A=T;return}A=null,x.el.dispatchEvent(new CustomEvent("fx-intro",{detail:T}))}}f(B,"intro");function O(T={}){return E||(s(!1),M("wartet"),b={...b,...T},R=!1,v(),i(),w()),g}f(O,"update");function me(){if(!E){E=!0,s(!1),z?.disconnect();for(let T of n)T();M("beendet"),a.remove(),ee.delete(t)}}f(me,"destroy");function H(){E||(s(!1),M("wartet"),A=null,R=!1,v(),i(),w())}if(f(H,"accessibility"),v(),i(),document.addEventListener("visibilitychange",w),n.push(()=>document.removeEventListener("visibilitychange",w)),h.addEventListener?(h.addEventListener("change",H),n.push(()=>h.removeEventListener("change",H))):(h.addListener(H),n.push(()=>h.removeListener(H))),"IntersectionObserver"in window)z=new IntersectionObserver(T=>{P=T[T.length-1].isIntersecting,w()}),z.observe(m);else{let T=f(()=>{let k=m.getBoundingClientRect();P=k.bottom>0&&k.top<innerHeight&&k.right>0&&k.left<innerWidth,w()},"visibility");window.addEventListener("scroll",T,{passive:!0}),n.push(()=>window.removeEventListener("scroll",T)),T()}return w(),g}f(Je,"init");function Re(p,u){if(u.aborted)return null;let e=Symbol.for("fschrx.webgl2.2"),t=document[e]??=new Set,d=p!=="wasser";function h(l,n=!1){t.delete(l)&&(clearTimeout(l.timer),l.canvas.removeEventListener("webglcontextlost",l.verlust),!n&&!l.gl.isContextLost()&&l.gl.getExtension("WEBGL_lose_context")?.loseContext())}f(h,"weg");let o;for(let l of t)if(!l.vergeben){if(l.gl.isContextLost()){h(l,!0);continue}if(l.typ===p){o=l;break}}if(!o){if(t.size>=8){let g=Array.from(t).find(b=>!b.vergeben);if(g)h(g);else return null}let l=document.createElement("canvas"),n=l.getContext("webgl2",{preserveDrawingBuffer:!0,antialias:d,alpha:!1,depth:d,stencil:!1,powerPreference:"low-power",premultipliedAlpha:!d});if(!n)return null;o={typ:p,canvas:l,gl:n,vergeben:!1,timer:0},o.verlust=()=>h(o,!0),l.addEventListener("webglcontextlost",o.verlust),t.add(o)}clearTimeout(o.timer),o.vergeben=!0;let{gl:r,canvas:c}=o,a=!1;function m(){if(!a){if(a=!0,c.remove(),o.vergeben=!1,r.isContextLost()){h(o,!0);return}r.bindVertexArray(null),r.useProgram(null),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindRenderbuffer(r.RENDERBUFFER,null),r.bindBuffer(r.ARRAY_BUFFER,null),r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,null),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,null),r.bindTexture(r.TEXTURE_CUBE_MAP,null),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.pixelStorei(r.UNPACK_ALIGNMENT,4),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,r.BROWSER_DEFAULT_WEBGL),r.disable(r.CULL_FACE),r.disable(r.SCISSOR_TEST),r.disable(r.BLEND),r.disable(r.DEPTH_TEST),r.depthMask(!0),r.depthFunc(r.LESS),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.clearDepth(1),c.width=c.height=1,r.viewport(0,0,1,1);for(let l of Array.from(c.attributes))["width","height"].includes(l.name)||c.removeAttribute(l.name);document.hidden||Array.from(t).filter(l=>!l.vergeben&&l.typ===p).length>3?h(o):o.timer=setTimeout(()=>{o.vergeben||h(o)},12e3)}}return f(m,"release"),{canvas:c,gl:r,release:m}}f(Re,"ausleihen");export{Je as init,Ae as options};
