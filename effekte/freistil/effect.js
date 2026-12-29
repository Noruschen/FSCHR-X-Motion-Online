var Ee=Object.defineProperty;var m=(g,d)=>Ee(g,"name",{value:d,configurable:!0});function V(g,d,e){if(Array.isArray(d)){let f=d.map(s=>new Promise(n=>V(g,s,(p,a)=>n(a))));Promise.all(f).then(s=>{g.signal.aborted||e(g,...s)}).catch(s=>g.fail(s));return}let t=new Image;function h(f){if(t.onload=t.onerror=null,!g.signal.aborted)try{e(g,f)}catch(s){g.fail(s)}}m(h,"finish"),t.onload=()=>h(t),t.onerror=()=>h(null),g.cleanup(()=>{t.onload=t.onerror=null,t.removeAttribute("src")}),t.src=g.url(d)}m(V,"stock");function ae(g,d,e){let t=!e&&document.createElement("canvas");t&&(t.width=t.height=1),d.texture("materialPhoto",!0).image(e||t,!0),g.gl.uniform1i(d.u.hasPhoto,e?1:0)}m(ae,"materialMap");var Z=`
uniform sampler2D materialPhoto;
uniform bool hasPhoto;
`,_e=Z+`
vec3 panorama(vec3 d,float level){
  d=normalize(d);
  vec2 at=vec2(.5+atan(d.x,d.z)*.159154943,.5-asin(clamp(d.y,-1.,1.))*.318309886);
  vec3 sampleA=textureLod(materialPhoto,at,level).rgb;
  float seam=min(at.x,1.-at.x);
  if(seam>.034)return sampleA;
  vec3 sampleB=textureLod(materialPhoto,vec2(1.-at.x,at.y),level).rgb;
  return mix(.5*(sampleA+sampleB),sampleA,smoothstep(.0,.034,seam));
}
`,ze=Z+`
// Der Blick in die Baumkronen ist eine Aufnahme nach oben. Eine
// Projektion auf die obere Halbkugel vermeidet eine Naht im Zenit.
vec3 canopyLight(vec3 d,float level){
  d=normalize(d);
  vec2 at=.5+vec2(.57,.83)*d.xz;
  vec2 size=vec2(textureSize(materialPhoto,0));
  float footprint=max(length(dFdx(at)*size),length(dFdy(at)*size));
  return textureLod(materialPhoto,at,max(level,log2(max(1.,footprint)))).rgb;
}
`,oe=Z+`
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
`;var F=m((g,d=0,e=1)=>Math.min(e,Math.max(d,g)),"clamp"),De=2*Math.PI;function ie(g){return[1,3,5].map(d=>parseInt(g.slice(d,d+2),16)/255)}m(ie,"rgb");function se(g,d,e={}){let{el:t,on:h,cleanup:f,frame:s,signal:n,size:p,mode:a}=g,v=g.gpu?.canvas||document.createElement("canvas");v.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none",v.setAttribute("aria-hidden","true");let u=g.gpu?.gl||e.gl&&v.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:"low-power"});if(e.gl&&!u){g.fail();return}t.append(v),u&&(h(v,"webglcontextlost",()=>{n.aborted||g.fail()}),g.gpu||f(()=>{u.isContextLost()||u.getExtension("WEBGL_lose_context")?.loseContext()}));let r={ctx:g,canvas:v,gl:u,c:u?null:v.getContext("2d"),o:g.o,w:0,h:0,d:1,t:0,age:100,mode:a},i,c=!1,x=null,y=null,E={x:.52,y:.47},l=e.hz||120,o=0,R=m(b=>{if(n.aborted||!c)return!1;o+=Math.max(0,b)*l;let M=!0;for(;o>=1-1e-9;)if(r.t+=1/l,r.age+=1/l,o--,M=i.step(1/l),!M){o=0;break}return i.draw(),!!M},"tick"),T=m((b,M)=>{c&&(r.age=0,i.act(b,M),s(R))},"act");try{i=d(r)}catch(b){console.error(b),g.fail();return}p((b,M,P)=>{if(b<2||M<2||n.aborted)return;let z=Math.min(P,a==="card"?1.4:2,Math.sqrt((e.pixels||165e4)/(b*M)));r.w=b,r.h=M,r.d=z,v.width=Math.round(b*z),v.height=Math.round(M*z),u?u.viewport(0,0,v.width,v.height):r.c.setTransform(z,0,0,z,0,0),i.resize(),i.draw(),c||(c=!0,g.ready())});let w=m(b=>{let M=t.getBoundingClientRect();return{x:F((b.clientX-M.left)/M.width),y:F((b.clientY-M.top)/M.height),time:b.timeStamp}},"point");if(g.reduced){t.tabIndex=-1,t.style.touchAction="auto";return}if(h(t,"fx-intro",b=>{x===null&&T("intro",{x:b.detail?.x??.5,y:b.detail?.y??.45})}),a==="card")return;h(t,"pointerdown",b=>{if(!(x!==null||b.button!==0)){if(x=b.pointerId,y=E=w(b),t.hasPointerCapture&&!t.hasPointerCapture(x))try{t.setPointerCapture(x)}catch{}T("start",y)}}),h(t,"pointermove",b=>{if(x!==b.pointerId&&(!e.hover||b.pointerType!=="mouse"||x!==null))return;let M=w(b);y&&Math.hypot((M.x-y.x)*r.w,(M.y-y.y)*r.h)<1.7||(T(x===null?"hover":"move",{...M,last:y}),y=E=M)});let _=m(b=>{if(b.pointerId!==x)return;let M=b.type!=="pointerup";if(!M){let P=w(b);Math.hypot((P.x-y.x)*r.w,(P.y-y.y)*r.h)>1.7&&(T("move",{...P,last:y}),y=E=P)}x=null,T("end",{...y,last:y,cancel:M}),y=null},"end");for(let b of["pointerup","pointercancel","lostpointercapture"])h(t,b,_);let N=m(()=>{x!==null&&_({pointerId:x,type:"pointercancel"})},"stop");h(window,"blur",N),h(t,"pointerleave",()=>{x===null&&(y=null)}),h(t,"keydown",b=>{if(b.key==="Escape"&&N(),b.altKey||b.ctrlKey||b.metaKey||x!==null)return;let M=+(b.key==="ArrowRight")-+(b.key==="ArrowLeft"),P=+(b.key==="ArrowDown")-+(b.key==="ArrowUp");if(!M&&!P&&b.key!==" "&&b.key!=="Enter"||(b.preventDefault(),b.repeat&&!M&&!P))return;let z=E;E={x:F(E.x+.072*M,.06,.94),y:F(E.y+.085*P,.06,.94)},T("key",{...E,last:z,dx:M,dy:P})})}m(se,"atelier");var Me=`#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  uv=vec2(p.x,1.-p.y);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`,Te=`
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
}`;function le(g,d){let{gl:e}=g,t=e.createProgram();g.ctx.cleanup(()=>e.deleteProgram(t));function h(v,u){let r=e.createShader(v);if(e.shaderSource(r,u),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)){let i=e.getShaderInfoLog(r);throw e.deleteShader(r),Error(i)}e.attachShader(t,r),e.deleteShader(r)}if(m(h,"use"),h(e.VERTEX_SHADER,Me),h(e.FRAGMENT_SHADER,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
out vec4 color;
uniform vec2 dim;
uniform float t;
uniform vec3 paint;
${Te}
${d}`),e.linkProgram(t),!e.getProgramParameter(t,e.LINK_STATUS))throw Error(e.getProgramInfoLog(t));e.useProgram(t);let f={};for(let v=0;v<e.getProgramParameter(t,e.ACTIVE_UNIFORMS);v++){let u=e.getActiveUniform(t,v).name.replace(/\[0\]$/,"");f[u]=e.getUniformLocation(t,u)}let s=0,n=[],p=m((v,u=!1)=>{let r=e.createTexture(),i=s++,c=0,x=0,y=0;n.push(r);function E(){e.activeTexture(e.TEXTURE0+i),e.bindTexture(e.TEXTURE_2D,r)}return m(E,"bind"),E(),e.uniform1i(f[v],i),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,u?e.MIRRORED_REPEAT:e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,u?e.MIRRORED_REPEAT:e.CLAMP_TO_EDGE),{image(l,o=!1){E(),c=x=y=0,e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,l),o&&(e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR))},floats(l,o,R,T=!1){E();let w=T?e.RGBA:e.RED;l===c&&o===x&&y===w?e.texSubImage2D(e.TEXTURE_2D,0,0,0,l,o,w,e.FLOAT,R):(e.texImage2D(e.TEXTURE_2D,0,T?e.RGBA16F:e.R16F,l,o,0,w,e.FLOAT,R),c=l,x=o,y=w)}}},"texture");return g.ctx.cleanup(()=>{for(let v of n)e.deleteTexture(v)}),{texture:p,u:f,draw:m((v=g.t)=>{e.uniform2f(f.dim,g.w,g.h),e.uniform1f(f.t,v),e.drawArrays(e.TRIANGLES,0,3)},"draw")}}m(le,"program");var H=class{static{m(this,"Water")}constructor(d,e=368,t=null){this.s=d,this.n=e,this.obstacle=t,this.resize()}resize(){let{w:d,h:e}=this.s,t=this.n;this.w=Math.max(12,Math.round(t*d/Math.max(d,e))),this.h=Math.max(12,Math.round(t*e/Math.max(d,e))),this.a=new Float32Array(this.w*this.h),this.b=new Float32Array(this.a.length),this.drag=new Float32Array(this.a.length),this.mask=new Uint8Array(this.a.length),this.acc=0,this.left=0,this.queue=[];for(let h=0,f=0;h<this.h;h++)for(let s=0;s<this.w;s++,f++){let n=Math.min(h,s,this.w-1-s,this.h-1-h);this.drag[f]=Math.exp(-2.02/(t*.465))-.3*Math.pow(1-F(n/(t*.035)),2),this.obstacle?.((s+.5)/this.w,(h+.5)/this.h)&&(this.mask[f]=1)}}sample(d,e){let t=F(d*this.w-.5,0,this.w-1.001),h=F(e*this.h-.5,0,this.h-1.001),f=Math.floor(t),s=Math.floor(h),n=t-f,p=h-s,a=s*this.w+f;return(1-p)*(this.a[a]*(1-n)+this.a[a+1]*n)+p*(this.a[a+this.w]*(1-n)+this.a[a+this.w+1]*n)}pulse(d,e,t=1,h=.009,f=0){if(f>0){this.queue.length<176&&this.queue.push({u:d,v:e,power:t,rad:h,delay:f});return}let{w:s,h:n,n:p,a,b:v,mask:u}=this,r=d*s-.5,i=e*n-.5,c=Math.max(1.55,p*h),x=1/(c*c),y=Math.max(1,Math.floor(r-3*c)),E=Math.min(s-2,Math.ceil(r+3*c));for(let l=Math.max(1,Math.floor(i-3*c));l<=Math.min(n-2,i+3*c);l++)for(let o=y;o<=E;o++){let R=l*s+o;if(u[R])continue;let T=((o-r)**2+(l-i)**2)*x,w=t*(1-.81*T)*Math.exp(-.82*T)/(1+.087*a[R]*a[R]);a[R]+=w,v[R]+=w*.92}this.left=5.8}drop(d,e,t=1){let h=.013*Math.pow(Math.max(.18,t),.18);this.pulse(d,e,-.42*t,h*.71,.006),this.pulse(d,e,-.76*t,h,.021),this.pulse(d,e,.81*t,.71*h,.066),this.pulse(d,e,-.39*t,.56*h,.129),this.pulse(d,e,.144*t,.45*h,.196)}line(d,e){let t=d.last||d,h=Math.hypot((d.x-t.x)*this.w,(d.y-t.y)*this.h),f=Math.max(1.1,.0058*this.n),s=F(Math.ceil(h/f),1,240),n=e*F(h/s/4,.035,1);for(let p=0;p<s;p++){let a=(p+.5)/s;this.pulse(t.x+(d.x-t.x)*a,t.y+(d.y-t.y)*a,-n,.0093)}}step(d){for(let p=this.queue.length-1;p>=0;p--){let a=this.queue[p];(a.delay-=d)<=0&&(this.pulse(a.u,a.v,a.power,a.rad),this.queue.splice(p,1))}if(this.left<=0)return this.queue.length>0;let{w:e,h:t,drag:h,mask:f,obstacle:s,c2:n}=this;for(this.acc+=d*this.n*.465;this.acc>=1;){let p=this.a,a=this.b;for(let v=1;v<t-1;v++){let u=(v+1)*e-1;for(let r=v*e+1;r<u;r++){let i=p[r],c=p[r-1]+p[r+1]+p[r-e]+p[r+e]-4*i;if(s){if(f[r])continue;c+=i*(f[r-1]+f[r+1]+f[r-e]+f[r+e])}a[r]=i+(i-a[r]+(n?n[r]:.354)*c)*h[r]}}this.b=p,this.a=a,this.acc--}if(this.left<.52){let p=Math.max(0,1-d/this.left);for(let a=0;a<this.a.length;a++)this.a[a]*=p,this.b[a]*=p}return(this.left-=d)<=0&&(this.a.fill(0),this.b.fill(0)),this.left>0||this.queue.length>0}},ce=`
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
}`;var ue=`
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
}`;function fe(g,d,e){se(g,t=>{let{gl:h,o:f}=t,s=le(t,ce+d),n=s.texture("heightMap");f.farbe&&h.uniform3fv(s.u.paint,ie(f.farbe));let p=e(t,s),a,v=0,u=0;return{resize(){a=new H(t,t.mode==="card"?245:338,p.wall),p.resize?.(a)},act(r,i){p.act?.(r,i,a)||((r==="intro"||r==="start"||r==="key")&&a.drop(i.x,i.y,f.kraft||1),(r==="move"||r==="hover")&&a.line(i,(r==="move"?.52:.19)*(f.kraft||1)))},step(r){let i=p.step?.(r,a),c=a.step(r),x=Math.min(1,Math.max(0,a.left-1.1)*.48);return u+=(x-u)*-Math.expm1(-5.6*r),v+=u*r,c||i},draw(){p.draw?.(a),n.floats(a.w,a.h,a.a),s.draw(v)}}},{gl:!0,hover:!0,pixels:134e4})}m(fe,"tank");var ke=oe+ue+`
uniform vec2 floats[64];
uniform vec2 spin[64];
uniform vec3 turbulence[8];
void main(){
  vec2 aspect=dim/max(dim.x,dim.y);
  vec2 p=(uv-.5)*aspect;
  vec3 slope=surface(uv);
  vec2 ripple=wind(p,t*.38);
  vec2 n=slope.xy*1.6+ripple*1.7;
  n*=inversesqrt(1.+dot(n,n)*4.);
  // Das Becken liegt tiefer als der Schatten der Leine. Beim Blick zum
  // Beckenrand verkürzt die hohe Wasserwand die hinteren Kacheln.
  vec2 q=p-.142*n;
  q*=1.-.12*q.y;
  q.x+=.031*q.y;
  q.y+=.012;
  vec2 tile=q*32.;
  vec2 grid=abs(fract(tile)-.5);
  float joint=max(grid.x,grid.y);
  float gap=smoothstep(.469,.496,joint);
  float scale=aspect.x;
  float marker=floor(.308*scale*32.+.5);
  float mark=min(abs(tile.y)-1.,abs(tile.x-marker)-1.);
  float band=(1.-smoothstep(-.02,.02,mark))*step(tile.x,marker+1.)*step(abs(tile.y),4.);
  vec3 ceramic=paint*(.89+.16*hash(floor(tile))+.11*grid.y);
  ceramic=mix(ceramic,vec3(.008,.137,.216),band);
  if(hasPhoto){
    vec2 pore=glaze(tile,.138);
    ceramic*=.30+.7*pore.x+.31*pore.y;
  }
  ceramic+=vec3(.061,.079,.071)*exp(-pow(abs(joint-.445)*57.,2.));
  vec3 col=mix(ceramic,vec3(.68,.87,.87),gap*(.394-.144*band));
  float lane=.365*aspect.y+.002*sin(p.x*18.+.4*sin(t));
  float l=.0165;
  int index=int(floor(p.x/l))+32;
  bool top=p.y<0.;
  vec2 selectY=top?vec2(1.,0.):vec2(0.,1.);
  float row=(top?-lane:lane)+dot(floats[index],selectY);
  float rock=dot(floats[index+1]-floats[index-1],selectY)/(.033);
  float shade=exp(-pow(abs(q.y-.038-row)*46.,2.));
  col*=.92-.34*shade;
  vec2 rays=q*12.5+wind(q-.03,t*.52)*9.;
  float caustic=cells(rays)*(.14+.078*noise(q*6.))+cells(1.6*rays+12.8)*.075;
  float catchLight=1.-exp(-max(0.,slope.z*7.2));
  // Kleine beim Zug eingeschlossene Blasen driften vor den Fugen vorbei.
  float agitation=0.;
  for(int i=0;i<8;i++){
    vec3 pocket=turbulence[i];
    vec2 displacement=p-pocket.xy;
    float area=dot(displacement,displacement);
    agitation+=pocket.z*exp(-area*615.);
  }
  if(agitation>.013){
    vec2 zone=(p-.081*n)*134.+vec2(.69,-.49)*t;
    float air=noise(zone*.53);
    float bubbles=length(fract(zone)-.5);
    float gas=exp(-pow(abs(bubbles-.246)*9.,2.))*smoothstep(.32,.69,air);
    col=mix(col,vec3(.87,.99,.96),sat(agitation*(.19+.58*gas)));
  }
  col+=vec3(.59,.95,1.)*(caustic+.46*catchLight);
  col+=sunlight(n)*(.38+.41*noise(q*37.))+vec3(.32,.52,.53)*sat(1.5*length(n));
  vec2 world=p;
  world.x+=clamp(rock,-.23,.23)*(p.y-row);
  float ropeY=p.y-row;
  vec2 rotor=vec2(mod(world.x,l)-.5*l,ropeY)/vec2(.5*l,.016);
  if(abs(ropeY)<.002)col=vec3(.48,.63,.63);
  if(max(abs(rotor.x),abs(rotor.y))<.93 && dot(rotor,rotor)<1.32){
    float z=sqrt(1.-rotor.y*rotor.y);
    float angle=asin(rotor.y)+dot(spin[index],selectY);
    float ribs=.5+.5*cos(9.*angle);
    float collar=smoothstep(.54,.86,abs(rotor.x));
    vec3 foam=mod(floor(world.x/l+.0)+30.,10.)<5.?vec3(.89,.245,.122):vec3(.94,.99,.92);
    float axle=1.-smoothstep(.11,.23,abs(rotor.x));
    float blade=exp(-pow(abs(ribs-.78)*8.,2.));
    col=foam*(.36+z*.56-.19*rotor.y-.08*rotor.x+.12*ribs-.24*collar);
    col*=1.-.24*axle;
    col+=.42*exp(-180.*pow(abs(rotor.y+.45),2.))+.16*blade*(1.-collar);
    float wet=smoothstep(.52,.81,rotor.y+n.y*4.);
    col=mix(col,paint,.38*wet);
  }
  color=vec4(finishColor(col*(1.-.53*dot(p,p))),1.);
}`;function he(g){V(g,"glasur.webp",Ae)}m(he,"mount");function Ae(g,d){fe(g,ke,(e,t)=>{ae(e,t,d);let h=[],f=new Float32Array(128),s=new Float32Array(128),n=f.slice(),p=f.slice(),a=[],v=new Float32Array(24),u=m((i,c,x,y,E)=>{a.length>=8&&a.shift(),a.push({x:i,y:c,dx:x,dy:y,power:E,age:0})},"bubble"),r=null;return{act(i,c,x){if(i==="end")return r=null,!0;if(i==="move"&&r){let y=(c.x-c.last.x)*x.w/x.n,E=(c.y-c.last.y)*x.h/x.n,l=Math.hypot(y,E);if(l>.003){let o=y/l,R=E/l,T=Math.min(1.2,.32+6.8*l);for(let w of[-1,1])x.pulse(c.x+(w*.028*R-.012*o)*x.n/x.w,c.y+(-w*.028*o-.012*R)*x.n/x.h,.211*T,.013);e.t-r.last>.047&&(u(c.x,c.y,-o*.034,-R*.034,T),r.last=e.t),h.includes(r.track)&&h.splice(h.indexOf(r.track),1)}return x.line(c,.41),!0}if(i!=="intro"&&i!=="start"&&i!=="key")return!1;if(i!=="intro"&&x.drop(c.x,c.y,.84),h.length<5){let y=i==="intro"||c.x<.5?1:-1,E=i==="intro"?-.035:c.x;h.push({x:E,next:E,sign:y,beat:0,side:y,v:i==="intro"?.63:0,y:i==="intro"?.5:Math.max(.24,Math.min(.76,c.y)),age:0})}return i==="start"&&(r={last:-1,track:h.at(-1)}),!0},step(i,c){for(let l of a)l.x+=i*l.dx,l.y+=i*l.dy,l.age+=i;for(;a[0]?.age>1.65;)a.shift();for(let l=h.length-1;l>=0;l--){let o=h[l];o.age+=i;let R=.97+.095*Math.cos(24*o.x);for(o.v+=i*(8.8*(R*e.o.tempo-o.v)-.34*o.v*o.v),o.x+=i*o.sign*o.v;o.sign*(o.x-o.next)>0;){let T=o.next,w=o.y+.044*Math.sin(7.4*T),_=Math.min(1.2,o.v)*Math.min(1,o.age*10);c.pulse(T,w,-.172*_,.019),c.pulse(T-o.sign*.019,w-.018,.087*_,.013),c.pulse(T-o.sign*.016,w+.019,.096*_,.012),++o.beat>=16&&(o.side*=-1,o.beat=0,c.pulse(T-.031*o.sign,w+.055*o.side,-.58*_,.018),c.pulse(T-.044*o.sign,w+.047*o.side,.34*_,.015,.069),u(T-.043*o.sign,w+.047*o.side,-.03*o.sign,.027*o.side,_),u(T-.026*o.sign,w-.014*o.side,-.049*o.sign,-.016*o.side,_*.54)),o.next+=.009*o.sign}(o.x<-.051||o.x>1.051)&&h.splice(l,1)}let x=Math.max(e.w,e.h),y=e.w/x,E=!1;for(let l=2;l<126;l++){let o=((l>>1)-31.5)*.0165,R=o/y+.5;if(R<-.03||R>1.03){f[l]=s[l]=p[l]=n[l]=0;continue}let T=l%2?1:-1,w=.5+T*.365,_=c.sample(R,w+.006)-c.sample(R,w-.006),N=Math.max(-.019,Math.min(.019,.069*_+.037*c.sample(R,w))),b=f[l-2]+f[l+2]-2*f[l];s[l]+=i*(511*(N-f[l])+245*b-16*s[l]),p[l]+=i*(47*Math.tanh(8.4*_)+18*s[l]-6.8*p[l]),n[l]+=i*p[l],Math.abs(p[l])>.003&&(E=!0),Math.abs(f[l])+.032*Math.abs(s[l])>2e-4&&(E=!0)}for(let l=2;l<126;l++)f[l]+=i*s[l];return h.length>0||a.length>0||E},draw(){e.gl.uniform2fv(t.u.floats,f),e.gl.uniform2fv(t.u.spin,n),v.fill(0);let i=Math.max(e.w,e.h);a.forEach((c,x)=>v.set([(c.x-.5)*e.w/i,(c.y-.5)*e.h/i,c.power*Math.exp(-2.81*c.age)],3*x)),e.gl.uniform3fv(t.u.turbulence,v)}}})}m(Ae,"start");var Re=Object.freeze({tempo:1,farbe:"#43c6c6"}),q={id:"freistil",gruppe:"wasser",name:"Freistil",bild:"Eine Bugwelle verzieht Kacheln und die dunkle Bahnmarkierung eines Schwimmbeckens.",tasten:"Mit den Pfeilen den Druckpunkt versetzen und mit der Leertaste den nächsten Zug starten."},$=new WeakMap;function Je(g,d={},e="embed"){let t=typeof g=="string"?document.querySelector(g):g;if(!(t instanceof Element))throw new TypeError("Für die Szene fehlt der Zielcontainer.");$.get(t)?.destroy();let h=m(k=>new URL(k,import.meta.url).href,"url"),f=window.matchMedia("(prefers-reduced-motion: reduce)"),s={get matches(){return f.matches||c.ruhig===!0}},n=e!=="card"&&["schrift","wechsel","wasser","physik","material","produkt"].includes(q.gruppe),p=q.gruppe==="film"&&!["card","hero"].includes(e),a=document.createElement("div"),v=document.createElement("div"),u=t.querySelector(":scope > img[data-startbild]")||new Image,r=[],i={intro:J,destroy:me,update:pe,scroll(k){if(y||s.matches)return;let A=Math.max(0,Math.min(1,Number(k)||0));if(!x||i.state!=="aktiv"){R=A;return}R=null,x.el.dispatchEvent(new CustomEvent("fx-scroll",{detail:{p:A}}))},get element(){return x?.el},get ready(){return _},get options(){return{...c}},get state(){return a.dataset.zustand}},c={...Re,...d},x=null,y=!1,E=!1,l=!1,o=null,R=null,T,w,_;$.set(t,i),a.dataset.szene=q.id,a.dataset.zustand="wartet",a.style.cssText="display:block;isolation:isolate;box-sizing:border-box;position:relative;width:100%;margin:0;padding:0;border:none",v.style.cssText="box-sizing:border-box;display:block;width:100%;overflow:hidden;border-radius:inherit",u.alt=q.bild,u.style.cssText="position:absolute;display:block;inset:0;width:100%;height:100%;object-fit:var(--fx-fit,contain);background:var(--fx-bg,#071b1c);pointer-events:none",u.decoding="async",t.hasAttribute("data-standbild")||(u.src=h("vorschaubild.webp"),v.append(u)),a.append(v),t.append(a);function b(){let k=p&&!s.matches&&!E,A="var(--buehne, clamp(12rem, 56.25vw, 68svh))";a.style.height=k?"calc("+A+" + "+Math.max(.1,Number(c.weg)||1)*100+"svh)":p?"auto":"100%",a.style.minHeight=p?"":"var(--mindesthoehe, 0px)",v.style.position=k?"sticky":"relative",v.style.top=k?"var(--oben, 1rem)":"0px",v.style.height=p?A:"100%",!p&&v.offsetHeight<2&&(v.style.height=A)}m(b,"layout");function M(){_=new Promise(k=>{w=k})}m(M,"wait");function P(k){a.dataset.zustand=k,u.style.visibility="";let A=x;x=null,A?.close()}m(P,"pause");function z(){if(!(y||E)){if(s.matches&&!n){P("ruhig"),o=null,w(!1);return}if(!l||document.hidden){x&&(P("pausiert"),w(!1));return}x||de()}}m(z,"evaluate");function de(){a.dataset.zustand==="pausiert"&&M();let k=s.matches;a.dataset.zustand="lädt";let A=document.createElement("div");A.style.cssText="position:relative;overflow:hidden;isolation:isolate;display:block;box-sizing:border-box;width:100%;height:100%;margin:0;padding:0;opacity:0;touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent;outline-offset:-4px",e!=="card"?(A.tabIndex=k&&q.gruppe!=="wechsel"?-1:0,A.setAttribute("role","group"),A.setAttribute("aria-label",q.name+". "+q.tasten)):(A.setAttribute("aria-hidden","true"),A.style.pointerEvents="none"),v.append(A);let Q=new AbortController,I=Q.signal,O=new Set,Y=[],C=new Map,W=0,ee=!1;x={el:A,close:ge};function ge(){if(!I.aborted){Q.abort(),cancelAnimationFrame(W),O.clear(),C.clear();for(let L of Y.reverse())try{L()}catch(S){console.warn(q.name,S)}Y.length=0,A.remove()}}m(ge,"close");function X(L){typeof L=="function"&&(I.aborted?L():Y.push(L))}m(X,"cleanup");function K(L,S,D,U){I.aborted||(L.addEventListener(S,D,U),X(()=>L.removeEventListener(S,D,U)))}m(K,"on");function ve(L){let S="",D=m(()=>{if(I.aborted)return;let U=A.clientWidth,j=A.clientHeight,re=Math.min(Math.max(1,Number(c.aufnahmeSkala)||devicePixelRatio||1),2),ne=U+"/"+j+"/"+re;if(!(U<1||j<1||S===ne)){S=ne;try{L(U,j,re)}catch(we){B(we)}}},"resize");if(typeof ResizeObserver=="function"){let U=new ResizeObserver(D);U.observe(A),X(()=>U.disconnect())}K(window,"resize",D,{passive:!0}),D()}m(ve,"size");function te(L){I.aborted||k||(C.has(L)||C.set(L,performance.now()),O.add(L),W||(W=requestAnimationFrame(xe)))}m(te,"frame");function xe(L){if(W=0,I.aborted||!l||document.hidden)return;let S=Array.from(O);O.clear();for(let D of S){if(I.aborted)break;let U=Math.min(.05,Math.max(0,(L-C.get(D))/1e3));try{D(U,L)&&!I.aborted?(C.set(D,L),te(D)):C.delete(D)}catch(j){B(j)}}}m(xe,"step");function be(){I.aborted||ee||(ee=!0,a.dataset.zustand=k?"ruhig":"aktiv",A.style.opacity="1",u.style.visibility="hidden",w(!0),queueMicrotask(()=>{!I.aborted&&R!==null&&i.scroll(R),!I.aborted&&o&&J(o)}))}m(be,"ready");function B(L){I.aborted||(L&&console.warn(q.name,L),E=!0,c.foto&&/^(blob:|data:image\/|https?:|\.\/)/.test(c.foto)&&(u.src=h(c.foto),u.style.objectFit="cover"),P("standbild"),b(),w(!1))}m(B,"fail");async function ye(){let L={el:A,o:c,on:K,size:ve,frame:te,cleanup:X,signal:I,url:h,ready:be,fail:B,mode:e,track:a,stage:v,pinned:p,reduced:k},S=Le(q.gruppe==="wasser"?"wasser":q.gruppe==="physik"?"physik":"studio",I);if(!S){B();return}X(S.release),K(S.canvas,"webglcontextlost",()=>B()),L.gpu=S,I.aborted||X(await he(L))}m(ye,"create"),ye().catch(B)}m(de,"start");function J(k={x:.53,y:.46}){if(!(y||E||s.matches)){if(!x||i.state!=="aktiv"){o=k;return}o=null,x.el.dispatchEvent(new CustomEvent("fx-intro",{detail:k}))}}m(J,"intro");function pe(k={}){return y||(w(!1),P("wartet"),c={...c,...k},E=!1,M(),b(),z()),i}m(pe,"update");function me(){if(!y){y=!0,w(!1),T?.disconnect();for(let k of r)k();P("beendet"),a.remove(),$.delete(t)}}m(me,"destroy");function G(){y||(w(!1),P("wartet"),o=null,E=!1,M(),b(),z())}if(m(G,"accessibility"),M(),b(),document.addEventListener("visibilitychange",z),r.push(()=>document.removeEventListener("visibilitychange",z)),f.addEventListener?(f.addEventListener("change",G),r.push(()=>f.removeEventListener("change",G))):(f.addListener(G),r.push(()=>f.removeListener(G))),"IntersectionObserver"in window)T=new IntersectionObserver(k=>{l=k[k.length-1].isIntersecting,z()}),T.observe(v);else{let k=m(()=>{let A=v.getBoundingClientRect();l=A.bottom>0&&A.top<innerHeight&&A.right>0&&A.left<innerWidth,z()},"visibility");window.addEventListener("scroll",k,{passive:!0}),r.push(()=>window.removeEventListener("scroll",k)),k()}return z(),i}m(Je,"init");function Le(g,d){if(d.aborted)return null;let e=Symbol.for("fschrx.webgl2.2"),t=document[e]??=new Set,h=g!=="wasser";function f(u,r=!1){t.delete(u)&&(clearTimeout(u.timer),u.canvas.removeEventListener("webglcontextlost",u.verlust),!r&&!u.gl.isContextLost()&&u.gl.getExtension("WEBGL_lose_context")?.loseContext())}m(f,"weg");let s;for(let u of t)if(!u.vergeben){if(u.gl.isContextLost()){f(u,!0);continue}if(u.typ===g){s=u;break}}if(!s){if(t.size>=8){let i=Array.from(t).find(c=>!c.vergeben);if(i)f(i);else return null}let u=document.createElement("canvas"),r=u.getContext("webgl2",{preserveDrawingBuffer:!0,antialias:h,alpha:!1,depth:h,stencil:!1,powerPreference:"low-power",premultipliedAlpha:!h});if(!r)return null;s={typ:g,canvas:u,gl:r,vergeben:!1,timer:0},s.verlust=()=>f(s,!0),u.addEventListener("webglcontextlost",s.verlust),t.add(s)}clearTimeout(s.timer),s.vergeben=!0;let{gl:n,canvas:p}=s,a=!1;function v(){if(!a){if(a=!0,p.remove(),s.vergeben=!1,n.isContextLost()){f(s,!0);return}n.bindVertexArray(null),n.useProgram(null),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindRenderbuffer(n.RENDERBUFFER,null),n.bindBuffer(n.ARRAY_BUFFER,null),n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,null),n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,null),n.bindTexture(n.TEXTURE_CUBE_MAP,null),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.disable(n.CULL_FACE),n.disable(n.SCISSOR_TEST),n.disable(n.BLEND),n.disable(n.DEPTH_TEST),n.depthMask(!0),n.depthFunc(n.LESS),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.clearDepth(1),p.width=p.height=1,n.viewport(0,0,1,1);for(let u of Array.from(p.attributes))["width","height"].includes(u.name)||p.removeAttribute(u.name);document.hidden||Array.from(t).filter(u=>!u.vergeben&&u.typ===g).length>3?f(s):s.timer=setTimeout(()=>{s.vergeben||f(s)},12e3)}}return m(v,"release"),{canvas:p,gl:n,release:v}}m(Le,"ausleihen");export{Je as init,Re as options};
