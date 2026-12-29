var ve=Object.defineProperty;var l=(s,A)=>ve(s,"name",{value:A,configurable:!0});function V(s,A,e){if(Array.isArray(A)){let y=A.map(h=>new Promise(o=>V(s,h,(R,m)=>o(m))));Promise.all(y).then(h=>{s.signal.aborted||e(s,...h)}).catch(h=>s.fail(h));return}let r=new Image;function x(y){if(r.onload=r.onerror=null,!s.signal.aborted)try{e(s,y)}catch(h){s.fail(h)}}l(x,"finish"),r.onload=()=>x(r),r.onerror=()=>x(null),s.cleanup(()=>{r.onload=r.onerror=null,r.removeAttribute("src")}),r.src=s.url(A)}l(V,"stock");function ne(s,A,e){let r=!e&&document.createElement("canvas");r&&(r.width=r.height=1),A.texture("materialPhoto",!0).image(e||r,!0),s.gl.uniform1i(A.u.hasPhoto,e?1:0)}l(ne,"materialMap");var O=`
uniform sampler2D materialPhoto;
uniform bool hasPhoto;
`,Ae=O+`
vec3 panorama(vec3 d,float level){
  d=normalize(d);
  vec2 at=vec2(.5+atan(d.x,d.z)*.159154943,.5-asin(clamp(d.y,-1.,1.))*.318309886);
  vec3 sampleA=textureLod(materialPhoto,at,level).rgb;
  float seam=min(at.x,1.-at.x);
  if(seam>.034)return sampleA;
  vec3 sampleB=textureLod(materialPhoto,vec2(1.-at.x,at.y),level).rgb;
  return mix(.5*(sampleA+sampleB),sampleA,smoothstep(.0,.034,seam));
}
`,Re=O+`
// Der Blick in die Baumkronen ist eine Aufnahme nach oben. Eine
// Projektion auf die obere Halbkugel vermeidet eine Naht im Zenit.
vec3 canopyLight(vec3 d,float level){
  d=normalize(d);
  vec2 at=.5+vec2(.57,.83)*d.xz;
  vec2 size=vec2(textureSize(materialPhoto,0));
  float footprint=max(length(dFdx(at)*size),length(dFdy(at)*size));
  return textureLod(materialPhoto,at,max(level,log2(max(1.,footprint)))).rgb;
}
`,Pe=O+`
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
`;var U=l((s,A=0,e=1)=>Math.min(e,Math.max(A,s)),"clamp"),Ie=2*Math.PI;function oe(s){return[1,3,5].map(A=>parseInt(s.slice(A,A+2),16)/255)}l(oe,"rgb");function ae(s,A,e={}){let{el:r,on:x,cleanup:y,frame:h,signal:o,size:R,mode:m}=s,d=s.gpu?.canvas||document.createElement("canvas");d.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none",d.setAttribute("aria-hidden","true");let a=s.gpu?.gl||e.gl&&d.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:"low-power"});if(e.gl&&!a){s.fail();return}r.append(d),a&&(x(d,"webglcontextlost",()=>{o.aborted||s.fail()}),s.gpu||y(()=>{a.isContextLost()||a.getExtension("WEBGL_lose_context")?.loseContext()}));let f={ctx:s,canvas:d,gl:a,c:a?null:d.getContext("2d"),o:s.o,w:0,h:0,d:1,t:0,age:100,mode:m},u,n=!1,t=null,c=null,v={x:.52,y:.47},g=e.hz||120,w=0,_=l(i=>{if(o.aborted||!n)return!1;w+=Math.max(0,i)*g;let p=!0;for(;w>=1-1e-9;)if(f.t+=1/g,f.age+=1/g,w--,p=u.step(1/g),!p){w=0;break}return u.draw(),!!p},"tick"),T=l((i,p)=>{n&&(f.age=0,u.act(i,p),h(_))},"act");try{u=A(f)}catch(i){console.error(i),s.fail();return}R((i,p,L)=>{if(i<2||p<2||o.aborted)return;let I=Math.min(L,m==="card"?1.4:2,Math.sqrt((e.pixels||165e4)/(i*p)));f.w=i,f.h=p,f.d=I,d.width=Math.round(i*I),d.height=Math.round(p*I),a?a.viewport(0,0,d.width,d.height):f.c.setTransform(I,0,0,I,0,0),u.resize(),u.draw(),n||(n=!0,s.ready())});let P=l(i=>{let p=r.getBoundingClientRect();return{x:U((i.clientX-p.left)/p.width),y:U((i.clientY-p.top)/p.height),time:i.timeStamp}},"point");if(s.reduced){r.tabIndex=-1,r.style.touchAction="auto";return}if(x(r,"fx-intro",i=>{t===null&&T("intro",{x:i.detail?.x??.5,y:i.detail?.y??.45})}),m==="card")return;x(r,"pointerdown",i=>{if(!(t!==null||i.button!==0)){if(t=i.pointerId,c=v=P(i),r.hasPointerCapture&&!r.hasPointerCapture(t))try{r.setPointerCapture(t)}catch{}T("start",c)}}),x(r,"pointermove",i=>{if(t!==i.pointerId&&(!e.hover||i.pointerType!=="mouse"||t!==null))return;let p=P(i);c&&Math.hypot((p.x-c.x)*f.w,(p.y-c.y)*f.h)<1.7||(T(t===null?"hover":"move",{...p,last:c}),c=v=p)});let C=l(i=>{if(i.pointerId!==t)return;let p=i.type!=="pointerup";if(!p){let L=P(i);Math.hypot((L.x-c.x)*f.w,(L.y-c.y)*f.h)>1.7&&(T("move",{...L,last:c}),c=v=L)}t=null,T("end",{...c,last:c,cancel:p}),c=null},"end");for(let i of["pointerup","pointercancel","lostpointercapture"])x(r,i,C);let N=l(()=>{t!==null&&C({pointerId:t,type:"pointercancel"})},"stop");x(window,"blur",N),x(r,"pointerleave",()=>{t===null&&(c=null)}),x(r,"keydown",i=>{if(i.key==="Escape"&&N(),i.altKey||i.ctrlKey||i.metaKey||t!==null)return;let p=+(i.key==="ArrowRight")-+(i.key==="ArrowLeft"),L=+(i.key==="ArrowDown")-+(i.key==="ArrowUp");if(!p&&!L&&i.key!==" "&&i.key!=="Enter"||(i.preventDefault(),i.repeat&&!p&&!L))return;let I=v;v={x:U(v.x+.072*p,.06,.94),y:U(v.y+.085*L,.06,.94)},T("key",{...v,last:I,dx:p,dy:L})})}l(ae,"atelier");var be=`#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  uv=vec2(p.x,1.-p.y);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`,xe=`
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
}`;function ie(s,A){let{gl:e}=s,r=e.createProgram();s.ctx.cleanup(()=>e.deleteProgram(r));function x(d,a){let f=e.createShader(d);if(e.shaderSource(f,a),e.compileShader(f),!e.getShaderParameter(f,e.COMPILE_STATUS)){let u=e.getShaderInfoLog(f);throw e.deleteShader(f),Error(u)}e.attachShader(r,f),e.deleteShader(f)}if(l(x,"use"),x(e.VERTEX_SHADER,be),x(e.FRAGMENT_SHADER,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
out vec4 color;
uniform vec2 dim;
uniform float t;
uniform vec3 paint;
${xe}
${A}`),e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getProgramInfoLog(r));e.useProgram(r);let y={};for(let d=0;d<e.getProgramParameter(r,e.ACTIVE_UNIFORMS);d++){let a=e.getActiveUniform(r,d).name.replace(/\[0\]$/,"");y[a]=e.getUniformLocation(r,a)}let h=0,o=[],R=l((d,a=!1)=>{let f=e.createTexture(),u=h++,n=0,t=0,c=0;o.push(f);function v(){e.activeTexture(e.TEXTURE0+u),e.bindTexture(e.TEXTURE_2D,f)}return l(v,"bind"),v(),e.uniform1i(y[d],u),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,a?e.MIRRORED_REPEAT:e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,a?e.MIRRORED_REPEAT:e.CLAMP_TO_EDGE),{image(g,w=!1){v(),n=t=c=0,e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,g),w&&(e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR))},floats(g,w,_,T=!1){v();let P=T?e.RGBA:e.RED;g===n&&w===t&&c===P?e.texSubImage2D(e.TEXTURE_2D,0,0,0,g,w,P,e.FLOAT,_):(e.texImage2D(e.TEXTURE_2D,0,T?e.RGBA16F:e.R16F,g,w,0,P,e.FLOAT,_),n=g,t=w,c=P)}}},"texture");return s.ctx.cleanup(()=>{for(let d of o)e.deleteTexture(d)}),{texture:R,u:y,draw:l((d=s.t)=>{e.uniform2f(y.dim,s.w,s.h),e.uniform1f(y.t,d),e.drawArrays(e.TRIANGLES,0,3)},"draw")}}l(ie,"program");var ye=O+`
uniform vec4 orbit[14];
uniform vec2 pull[14];
uniform vec2 strain[14];
uniform vec2 scale;
uniform sampler2D history;
uniform float base;
void main(){
  vec2 p=(uv-.5)*scale;
  float glow=0.;
  for(int i=13;i>=0;i--){
    vec4 g=orbit[i];
    if(g.w<=0.)continue;
    vec2 delta=p-g.xy;
    delta.x+=delta.y*strain[i].x;
    float d2=dot(delta,delta)/g.w;
    float edge=exp(-d2);
    float a=g.z*edge;
    delta=mat2(cos(a),-sin(a),sin(a),cos(a))*delta;
    delta.x-=delta.y*strain[i].x;
    // Eine gezogene Nadel nimmt die Farbe entlang ihrer Bewegungsachse
    // mit. Zu beiden Seiten streicht der Kamm feinere Fäden aus.
    vec2 axis=pull[i]/max(.0001,length(pull[i]));
    float across=delta.y*axis.x-delta.x*axis.y;
    float tine=exp(-.7*d2)*pow(sat(.5+.5*cos(across*112.)),5.);
    float seam=sin(across*72.)*exp(-1.79*d2);
    p=g.xy+delta-pull[i]*(edge+.096*tine+.039*seam);
    p+=vec2(-axis.y,axis.x)*min(.00181,length(pull[i]))*seam;
    glow+=strain[i].y*edge*max(0.,-delta.y-delta.x*.7)*.024;
  }
  vec2 warped=p/scale+.5;
  // Farbschicht und lokale Kammzüge werden vor dem Abtasten der
  // Pigmentvorlage transportiert. Die roten Inseln übernehmen den Farbregler.
  if(hasPhoto){
    vec2 at=.5+p*.903/max(scale.x,scale.y);
    vec3 pigment=texture(materialPhoto,at).rgb;
    float orange=smoothstep(.11,.42,pigment.r-pigment.g);
    vec3 tinted=paint*(.38+.72*pigment.r+.24*pigment.g);
    vec3 tone=mix(pigment,tinted,.92*orange);
    vec3 nearby=textureLod(materialPhoto,at,3.4).rgb;
    float outline=sat(length(pigment-nearby)*2.4);
    float ripple=noise(at*vec2(134.,391.));
    tone+=vec3(.097,.071,.031)*outline*ripple;
    tone*=1.-.19*dot(uv-.5,uv-.5);
    color=vec4(finishColor(mix(tone,texture(history,warped).rgb,base)+min(.035,glow)),1.);
    return;
  }
  vec2 q=p*vec2(3.,4.)+vec2(4.,-.21);
  // Ovale Pigmentinseln liegen vor der ersten Berührung im Bad.
  // Diese Koordinaten werden gemeinsam mit dem Farbverlauf transportiert.
  vec2 pool=q*2.34;
  vec2 cell=floor(pool);
  vec2 bead=fract(pool)-.28-.41*vec2(hash(cell),hash(cell+7.8));
  float band=length(bead*vec2(1.01,1.19));
  float poolSize=.083+.139*hash(cell+.05);
  float piece=smoothstep(.49,.85,hash(cell+3.14));
  float pigment=piece*(1.-smoothstep(.42*poolSize,poolSize,band));
  float outline=piece*exp(-pow(abs(band-poolSize*.91)*83.,2.));
  float r=fbm(q*1.79);
  q+=r*vec2(.61,.21);
  float stripe=fbm(q*.61)+.081*fbm(q*2.7)+.11*q.y+.032*pigment;
  stripe+=.024*sin(17.*q.x+1.13*q.y+11.*r)+.018*noise(q*5.34);
  float vein=.5+.5*sin(32.*stripe);
  float wide=clamp(fwidth(stripe)*10.,0.,.51);
  float foil=pow(sat(1.-abs(vein-.72)*19.),1.32);
  float hair=pow(sat(.5+.5*cos(106.*stripe+4.7*r)),7.);
  vec3 dark=vec3(.043,.107,.116);
  vec3 colour=mix(dark,vec3(.09,.34,.31),smoothstep(.41,.59,r));
  colour=mix(colour,vec3(.93,.85,.70),smoothstep(.46-wide,.59+wide,vein));
  colour=mix(colour,paint,smoothstep(.65-wide,.72+wide,vein)*smoothstep(.25,.61,r));
  float slip=pow(sat(.5+.5*cos(stripe*212.+r*2.)),11.);
  colour=mix(colour,mix(paint,vec3(.94,.76,.46),r),pigment*.78);
  colour+=(hair*vec3(.209,.145,.091)+foil*vec3(.83,.61,.27)*.54+outline*vec3(.61,.49,.271)*.65)*(1.-1.95*wide);
  colour*=1.-.169*slip*(1.-1.95*wide);
  colour*=.75+.22*noise(q*17.)+.039*hash(gl_FragCoord.xy);
  colour*=1.-.29*dot(uv-.5,uv-.5);
  colour=mix(colour,texture(history,warped).rgb,base);
  color=vec4(finishColor(colour+min(.035,glow)),1.);
}`;function le(s){V(s,"marmor.webp",we)}l(le,"mount");function we(s,A){ae(s,e=>{let r=ie(e,ye),x=e.gl,y=new Float32Array(56);ne(e,r,A),x.uniform3fv(r.u.paint,oe(e.o.farbe));let h=r.texture("history",!0),o=new Float32Array(28),R=new Float32Array(28),m=[],d=0;function a(u=!1){y.fill(0),o.fill(0),R.fill(0),m.forEach((n,t)=>R.set([n.shear,u?0:Math.abs(n.w)],t*2)),x.uniform2fv(r.u.strain,R),m.forEach((n,t)=>o.set([n.u,n.v],t*2)),x.uniform2fv(r.u.pull,o),m.forEach((n,t)=>y.set([n.x,n.y,n.a,n.r],t*4)),x.uniform1f(r.u.base,d),x.uniform4fv(r.u.orbit,y),r.draw()}l(a,"submit");function f(u,n,t,c,v=0,g=0){let w=Math.min(e.w,e.h);if(m.length>=14){let _=m.splice(7);a(!0),h.image(e.canvas,!0);for(let T of m){let P=_[0],C=1/0;for(let N of _){let i=(T.x-N.x)**2+(T.y-N.y)**2;i<C&&(C=i,P=N)}P.w=U(P.w+.17*T.w*Math.exp(-C/T.r),-21,21)}d=1,m=_}m.push({x:(u-.5)*e.w/w,y:(n-.5)*e.h/w,a:0,w:0,drive:t*e.o.kraft,r:c*c,age:0,u:0,v:0,shear:.19*Math.sin(16*u+11*n)+.39*g,vx:0,vy:0,dx:v*12,dy:g*12})}return l(f,"twist"),{resize(){x.uniform2f(r.u.scale,e.w/Math.min(e.w,e.h),e.h/Math.min(e.w,e.h)),h.floats(1,1,new Float32Array(1)),d=0,m=[]},act(u,n){if(u==="intro"&&(f(.43,.49,16,.382),f(.71,.62,-11,.242),f(.23,.27,-8,.218)),u==="start"||u==="key"){let t=n.dx||1,c=Math.min(e.w,e.h);f(n.x-.154*t*c/e.w,n.y+.042*c/e.h,-t*8.45,.109),f(n.x+.135*t*c/e.w,n.y-.073*c/e.h,-t*6.92,.092),f(n.x,n.y,t*14.75,.238)}if(u==="move"&&n.last){let t=n.x-n.last.x+.62*(n.y-n.last.y)>0?1:-1,c=m.at(-1),v=U(n.x-n.last.x,-.085,.085),g=U(n.y-n.last.y,-.085,.085),w=Math.min(e.w,e.h);if(!c||Math.hypot((n.x-.5)*e.w/w-c.x,(n.y-.5)*e.h/w-c.y)>.078){let _=Math.hypot(v*e.w,g*e.h)||1,T=.064*w/_;f(n.x-g*e.h/e.w*T,n.y+v*e.w/e.h*T,-t*3.12,.075,v*.3,g*.3),f(n.x,n.y,t*5.34,.151,v,g)}else c.drive=U(c.drive+t*1.8,-17,17),c.dx=U(c.dx+7*v,-.85,.85),c.dy=U(c.dy+7*g,-.85,.85)}},step(u){let n=0;for(let t of m){let c=0,v=0;if(t.age<2){for(let g of m)if(t!==g){let w=t.x-g.x,_=t.y-g.y,T=g.w*Math.exp(-(w*w+_*_)/g.r-2.27*t.age);c-=_*T,v+=w*T}}t.vx+=u*(1.94*c-8.9*t.vx),t.vy+=u*(1.94*v-8.9*t.vy)}for(let t of m)t.age+=u,t.x+=t.vx*u,t.y+=t.vy*u,t.w+=u*(21*t.drive-(2.43+.12/Math.sqrt(t.r))*t.w),t.drive*=Math.exp(-21*u),t.a+=t.w*u,t.u+=t.dx*u,t.v+=t.dy*u,t.dx*=Math.exp(-u*8.5),t.dy*=Math.exp(-u*8.5),n+=Math.abs(t.w)+Math.abs(t.dx)+Math.abs(t.dy)+Math.hypot(t.vx,t.vy);return n>.008},draw(){a()}}},{gl:!0,pixels:122e4})}l(we,"start");var Ee=Object.freeze({kraft:1,farbe:"#cd6337"}),F={id:"marmorbad",gruppe:"wasser",name:"Marmorbad",bild:"Ein Strudel zieht farbige Ölschlieren in feine Marmoradern.",tasten:"Die Pfeile versetzen den Wirbel, links kehrt den Drehsinn um und die Leertaste rührt erneut."},Z=new WeakMap;function Xe(s,A={},e="embed"){let r=typeof s=="string"?document.querySelector(s):s;if(!(r instanceof Element))throw new TypeError("Für die Szene fehlt der Zielcontainer.");Z.get(r)?.destroy();let x=l(b=>new URL(b,import.meta.url).href,"url"),y=window.matchMedia("(prefers-reduced-motion: reduce)"),h={get matches(){return y.matches||n.ruhig===!0}},o=e!=="card"&&["schrift","wechsel","wasser","physik","material","produkt"].includes(F.gruppe),R=F.gruppe==="film"&&!["card","hero"].includes(e),m=document.createElement("div"),d=document.createElement("div"),a=r.querySelector(":scope > img[data-startbild]")||new Image,f=[],u={intro:$,destroy:ue,update:ce,scroll(b){if(c||h.matches)return;let E=Math.max(0,Math.min(1,Number(b)||0));if(!t||u.state!=="aktiv"){_=E;return}_=null,t.el.dispatchEvent(new CustomEvent("fx-scroll",{detail:{p:E}}))},get element(){return t?.el},get ready(){return C},get options(){return{...n}},get state(){return m.dataset.zustand}},n={...Ee,...A},t=null,c=!1,v=!1,g=!1,w=null,_=null,T,P,C;Z.set(r,u),m.dataset.szene=F.id,m.dataset.zustand="wartet",m.style.cssText="display:block;isolation:isolate;box-sizing:border-box;position:relative;width:100%;margin:0;padding:0;border:none",d.style.cssText="box-sizing:border-box;display:block;width:100%;overflow:hidden;border-radius:inherit",a.alt=F.bild,a.style.cssText="position:absolute;display:block;inset:0;width:100%;height:100%;object-fit:var(--fx-fit,contain);background:var(--fx-bg,#071b1c);pointer-events:none",a.decoding="async",r.hasAttribute("data-standbild")||(a.src=x("vorschaubild.webp"),d.append(a)),m.append(d),r.append(m);function i(){let b=R&&!h.matches&&!v,E="var(--buehne, clamp(12rem, 56.25vw, 68svh))";m.style.height=b?"calc("+E+" + "+Math.max(.1,Number(n.weg)||1)*100+"svh)":R?"auto":"100%",m.style.minHeight=R?"":"var(--mindesthoehe, 0px)",d.style.position=b?"sticky":"relative",d.style.top=b?"var(--oben, 1rem)":"0px",d.style.height=R?E:"100%",!R&&d.offsetHeight<2&&(d.style.height=E)}l(i,"layout");function p(){C=new Promise(b=>{P=b})}l(p,"wait");function L(b){m.dataset.zustand=b,a.style.visibility="";let E=t;t=null,E?.close()}l(L,"pause");function I(){if(!(c||v)){if(h.matches&&!o){L("ruhig"),w=null,P(!1);return}if(!g||document.hidden){t&&(L("pausiert"),P(!1));return}t||se()}}l(I,"evaluate");function se(){m.dataset.zustand==="pausiert"&&p();let b=h.matches;m.dataset.zustand="lädt";let E=document.createElement("div");E.style.cssText="position:relative;overflow:hidden;isolation:isolate;display:block;box-sizing:border-box;width:100%;height:100%;margin:0;padding:0;opacity:0;touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent;outline-offset:-4px",e!=="card"?(E.tabIndex=b&&F.gruppe!=="wechsel"?-1:0,E.setAttribute("role","group"),E.setAttribute("aria-label",F.name+". "+F.tasten)):(E.setAttribute("aria-hidden","true"),E.style.pointerEvents="none"),d.append(E);let J=new AbortController,k=J.signal,H=new Set,j=[],B=new Map,K=0,Q=!1;t={el:E,close:fe};function fe(){if(!k.aborted){J.abort(),cancelAnimationFrame(K),H.clear(),B.clear();for(let M of j.reverse())try{M()}catch(S){console.warn(F.name,S)}j.length=0,E.remove()}}l(fe,"close");function X(M){typeof M=="function"&&(k.aborted?M():j.push(M))}l(X,"cleanup");function Y(M,S,z,D){k.aborted||(M.addEventListener(S,z,D),X(()=>M.removeEventListener(S,z,D)))}l(Y,"on");function de(M){let S="",z=l(()=>{if(k.aborted)return;let D=E.clientWidth,G=E.clientHeight,te=Math.min(Math.max(1,Number(n.aufnahmeSkala)||devicePixelRatio||1),2),re=D+"/"+G+"/"+te;if(!(D<1||G<1||S===re)){S=re;try{M(D,G,te)}catch(ge){q(ge)}}},"resize");if(typeof ResizeObserver=="function"){let D=new ResizeObserver(z);D.observe(E),X(()=>D.disconnect())}Y(window,"resize",z,{passive:!0}),z()}l(de,"size");function ee(M){k.aborted||b||(B.has(M)||B.set(M,performance.now()),H.add(M),K||(K=requestAnimationFrame(me)))}l(ee,"frame");function me(M){if(K=0,k.aborted||!g||document.hidden)return;let S=Array.from(H);H.clear();for(let z of S){if(k.aborted)break;let D=Math.min(.05,Math.max(0,(M-B.get(z))/1e3));try{z(D,M)&&!k.aborted?(B.set(z,M),ee(z)):B.delete(z)}catch(G){q(G)}}}l(me,"step");function he(){k.aborted||Q||(Q=!0,m.dataset.zustand=b?"ruhig":"aktiv",E.style.opacity="1",a.style.visibility="hidden",P(!0),queueMicrotask(()=>{!k.aborted&&_!==null&&u.scroll(_),!k.aborted&&w&&$(w)}))}l(he,"ready");function q(M){k.aborted||(M&&console.warn(F.name,M),v=!0,n.foto&&/^(blob:|data:image\/|https?:|\.\/)/.test(n.foto)&&(a.src=x(n.foto),a.style.objectFit="cover"),L("standbild"),i(),P(!1))}l(q,"fail");async function pe(){let M={el:E,o:n,on:Y,size:de,frame:ee,cleanup:X,signal:k,url:x,ready:he,fail:q,mode:e,track:m,stage:d,pinned:R,reduced:b},S=Te(F.gruppe==="wasser"?"wasser":F.gruppe==="physik"?"physik":"studio",k);if(!S){q();return}X(S.release),Y(S.canvas,"webglcontextlost",()=>q()),M.gpu=S,k.aborted||X(await le(M))}l(pe,"create"),pe().catch(q)}l(se,"start");function $(b={x:.53,y:.46}){if(!(c||v||h.matches)){if(!t||u.state!=="aktiv"){w=b;return}w=null,t.el.dispatchEvent(new CustomEvent("fx-intro",{detail:b}))}}l($,"intro");function ce(b={}){return c||(P(!1),L("wartet"),n={...n,...b},v=!1,p(),i(),I()),u}l(ce,"update");function ue(){if(!c){c=!0,P(!1),T?.disconnect();for(let b of f)b();L("beendet"),m.remove(),Z.delete(r)}}l(ue,"destroy");function W(){c||(P(!1),L("wartet"),w=null,v=!1,p(),i(),I())}if(l(W,"accessibility"),p(),i(),document.addEventListener("visibilitychange",I),f.push(()=>document.removeEventListener("visibilitychange",I)),y.addEventListener?(y.addEventListener("change",W),f.push(()=>y.removeEventListener("change",W))):(y.addListener(W),f.push(()=>y.removeListener(W))),"IntersectionObserver"in window)T=new IntersectionObserver(b=>{g=b[b.length-1].isIntersecting,I()}),T.observe(d);else{let b=l(()=>{let E=d.getBoundingClientRect();g=E.bottom>0&&E.top<innerHeight&&E.right>0&&E.left<innerWidth,I()},"visibility");window.addEventListener("scroll",b,{passive:!0}),f.push(()=>window.removeEventListener("scroll",b)),b()}return I(),u}l(Xe,"init");function Te(s,A){if(A.aborted)return null;let e=Symbol.for("fschrx.webgl2.2"),r=document[e]??=new Set,x=s!=="wasser";function y(a,f=!1){r.delete(a)&&(clearTimeout(a.timer),a.canvas.removeEventListener("webglcontextlost",a.verlust),!f&&!a.gl.isContextLost()&&a.gl.getExtension("WEBGL_lose_context")?.loseContext())}l(y,"weg");let h;for(let a of r)if(!a.vergeben){if(a.gl.isContextLost()){y(a,!0);continue}if(a.typ===s){h=a;break}}if(!h){if(r.size>=8){let u=Array.from(r).find(n=>!n.vergeben);if(u)y(u);else return null}let a=document.createElement("canvas"),f=a.getContext("webgl2",{preserveDrawingBuffer:!0,antialias:x,alpha:!1,depth:x,stencil:!1,powerPreference:"low-power",premultipliedAlpha:!x});if(!f)return null;h={typ:s,canvas:a,gl:f,vergeben:!1,timer:0},h.verlust=()=>y(h,!0),a.addEventListener("webglcontextlost",h.verlust),r.add(h)}clearTimeout(h.timer),h.vergeben=!0;let{gl:o,canvas:R}=h,m=!1;function d(){if(!m){if(m=!0,R.remove(),h.vergeben=!1,o.isContextLost()){y(h,!0);return}o.bindVertexArray(null),o.useProgram(null),o.bindFramebuffer(o.FRAMEBUFFER,null),o.bindRenderbuffer(o.RENDERBUFFER,null),o.bindBuffer(o.ARRAY_BUFFER,null),o.bindBuffer(o.ELEMENT_ARRAY_BUFFER,null),o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,null),o.bindTexture(o.TEXTURE_CUBE_MAP,null),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!1),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),o.pixelStorei(o.UNPACK_ALIGNMENT,4),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,o.BROWSER_DEFAULT_WEBGL),o.disable(o.CULL_FACE),o.disable(o.SCISSOR_TEST),o.disable(o.BLEND),o.disable(o.DEPTH_TEST),o.depthMask(!0),o.depthFunc(o.LESS),o.colorMask(!0,!0,!0,!0),o.clearColor(0,0,0,0),o.clearDepth(1),R.width=R.height=1,o.viewport(0,0,1,1);for(let a of Array.from(R.attributes))["width","height"].includes(a.name)||R.removeAttribute(a.name);document.hidden||Array.from(r).filter(a=>!a.vergeben&&a.typ===s).length>3?y(h):h.timer=setTimeout(()=>{h.vergeben||y(h)},12e3)}}return l(d,"release"),{canvas:R,gl:o,release:d}}l(Te,"ausleihen");export{Xe as init,Ee as options};
