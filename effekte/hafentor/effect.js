var ye=Object.defineProperty;var u=(d,c)=>ye(d,"name",{value:c,configurable:!0});function ne(d,c,e){if(Array.isArray(c)){let m=c.map(o=>new Promise(a=>ne(d,o,(h,r)=>a(r))));Promise.all(m).then(o=>{d.signal.aborted||e(d,...o)}).catch(o=>d.fail(o));return}let t=new Image;function p(m){if(t.onload=t.onerror=null,!d.signal.aborted)try{e(d,m)}catch(o){d.fail(o)}}u(p,"finish"),t.onload=()=>p(t),t.onerror=()=>p(null),d.cleanup(()=>{t.onload=t.onerror=null,t.removeAttribute("src")}),t.src=d.url(c)}u(ne,"stock");function le(d,c,e){let t=!e&&document.createElement("canvas");t&&(t.width=t.height=1),c.texture("materialPhoto",!0).image(e||t,!0),d.gl.uniform1i(c.u.hasPhoto,e?1:0)}u(le,"materialMap");var Z=`
uniform sampler2D materialPhoto;
uniform bool hasPhoto;
`,Pe=Z+`
vec3 panorama(vec3 d,float level){
  d=normalize(d);
  vec2 at=vec2(.5+atan(d.x,d.z)*.159154943,.5-asin(clamp(d.y,-1.,1.))*.318309886);
  vec3 sampleA=textureLod(materialPhoto,at,level).rgb;
  float seam=min(at.x,1.-at.x);
  if(seam>.034)return sampleA;
  vec3 sampleB=textureLod(materialPhoto,vec2(1.-at.x,at.y),level).rgb;
  return mix(.5*(sampleA+sampleB),sampleA,smoothstep(.0,.034,seam));
}
`,Le=Z+`
// Der Blick in die Baumkronen ist eine Aufnahme nach oben. Eine
// Projektion auf die obere Halbkugel vermeidet eine Naht im Zenit.
vec3 canopyLight(vec3 d,float level){
  d=normalize(d);
  vec2 at=.5+vec2(.57,.83)*d.xz;
  vec2 size=vec2(textureSize(materialPhoto,0));
  float footprint=max(length(dFdx(at)*size),length(dFdy(at)*size));
  return textureLod(materialPhoto,at,max(level,log2(max(1.,footprint)))).rgb;
}
`,_e=Z+`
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
`;var N=u((d,c=0,e=1)=>Math.min(e,Math.max(c,d)),"clamp"),Se=2*Math.PI;function ce(d){return[1,3,5].map(c=>parseInt(d.slice(c,c+2),16)/255)}u(ce,"rgb");function he(d,c,e={}){let{el:t,on:p,cleanup:m,frame:o,signal:a,size:h,mode:r}=d,f=d.gpu?.canvas||document.createElement("canvas");f.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none",f.setAttribute("aria-hidden","true");let i=d.gpu?.gl||e.gl&&f.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:"low-power"});if(e.gl&&!i){d.fail();return}t.append(f),i&&(p(f,"webglcontextlost",()=>{a.aborted||d.fail()}),d.gpu||m(()=>{i.isContextLost()||i.getExtension("WEBGL_lose_context")?.loseContext()}));let n={ctx:d,canvas:f,gl:i,c:i?null:f.getContext("2d"),o:d.o,w:0,h:0,d:1,t:0,age:100,mode:r},v,b=!1,x=null,M=null,k={x:.52,y:.47},P=e.hz||120,T=0,y=u(s=>{if(a.aborted||!b)return!1;T+=Math.max(0,s)*P;let g=!0;for(;T>=1-1e-9;)if(n.t+=1/P,n.age+=1/P,T--,g=v.step(1/P),!g){T=0;break}return v.draw(),!!g},"tick"),l=u((s,g)=>{b&&(n.age=0,v.act(s,g),o(y))},"act");try{v=c(n)}catch(s){console.error(s),d.fail();return}h((s,g,A)=>{if(s<2||g<2||a.aborted)return;let z=Math.min(A,r==="card"?1.4:2,Math.sqrt((e.pixels||165e4)/(s*g)));n.w=s,n.h=g,n.d=z,f.width=Math.round(s*z),f.height=Math.round(g*z),i?i.viewport(0,0,f.width,f.height):n.c.setTransform(z,0,0,z,0,0),v.resize(),v.draw(),b||(b=!0,d.ready())});let E=u(s=>{let g=t.getBoundingClientRect();return{x:N((s.clientX-g.left)/g.width),y:N((s.clientY-g.top)/g.height),time:s.timeStamp}},"point");if(d.reduced){t.tabIndex=-1,t.style.touchAction="auto";return}if(p(t,"fx-intro",s=>{x===null&&l("intro",{x:s.detail?.x??.5,y:s.detail?.y??.45})}),r==="card")return;p(t,"pointerdown",s=>{if(!(x!==null||s.button!==0)){if(x=s.pointerId,M=k=E(s),t.hasPointerCapture&&!t.hasPointerCapture(x))try{t.setPointerCapture(x)}catch{}l("start",M)}}),p(t,"pointermove",s=>{if(x!==s.pointerId&&(!e.hover||s.pointerType!=="mouse"||x!==null))return;let g=E(s);M&&Math.hypot((g.x-M.x)*n.w,(g.y-M.y)*n.h)<1.7||(l(x===null?"hover":"move",{...g,last:M}),M=k=g)});let I=u(s=>{if(s.pointerId!==x)return;let g=s.type!=="pointerup";if(!g){let A=E(s);Math.hypot((A.x-M.x)*n.w,(A.y-M.y)*n.h)>1.7&&(l("move",{...A,last:M}),M=k=A)}x=null,l("end",{...M,last:M,cancel:g}),M=null},"end");for(let s of["pointerup","pointercancel","lostpointercapture"])p(t,s,I);let U=u(()=>{x!==null&&I({pointerId:x,type:"pointercancel"})},"stop");p(window,"blur",U),p(t,"pointerleave",()=>{x===null&&(M=null)}),p(t,"keydown",s=>{if(s.key==="Escape"&&U(),s.altKey||s.ctrlKey||s.metaKey||x!==null)return;let g=+(s.key==="ArrowRight")-+(s.key==="ArrowLeft"),A=+(s.key==="ArrowDown")-+(s.key==="ArrowUp");if(!g&&!A&&s.key!==" "&&s.key!=="Enter"||(s.preventDefault(),s.repeat&&!g&&!A))return;let z=k;k={x:N(k.x+.072*g,.06,.94),y:N(k.y+.085*A,.06,.94)},l("key",{...k,last:z,dx:g,dy:A})})}u(he,"atelier");var Me=`#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  uv=vec2(p.x,1.-p.y);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`,Ee=`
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
}`;function fe(d,c){let{gl:e}=d,t=e.createProgram();d.ctx.cleanup(()=>e.deleteProgram(t));function p(f,i){let n=e.createShader(f);if(e.shaderSource(n,i),e.compileShader(n),!e.getShaderParameter(n,e.COMPILE_STATUS)){let v=e.getShaderInfoLog(n);throw e.deleteShader(n),Error(v)}e.attachShader(t,n),e.deleteShader(n)}if(u(p,"use"),p(e.VERTEX_SHADER,Me),p(e.FRAGMENT_SHADER,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
out vec4 color;
uniform vec2 dim;
uniform float t;
uniform vec3 paint;
${Ee}
${c}`),e.linkProgram(t),!e.getProgramParameter(t,e.LINK_STATUS))throw Error(e.getProgramInfoLog(t));e.useProgram(t);let m={};for(let f=0;f<e.getProgramParameter(t,e.ACTIVE_UNIFORMS);f++){let i=e.getActiveUniform(t,f).name.replace(/\[0\]$/,"");m[i]=e.getUniformLocation(t,i)}let o=0,a=[],h=u((f,i=!1)=>{let n=e.createTexture(),v=o++,b=0,x=0,M=0;a.push(n);function k(){e.activeTexture(e.TEXTURE0+v),e.bindTexture(e.TEXTURE_2D,n)}return u(k,"bind"),k(),e.uniform1i(m[f],v),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,i?e.MIRRORED_REPEAT:e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,i?e.MIRRORED_REPEAT:e.CLAMP_TO_EDGE),{image(P,T=!1){k(),b=x=M=0,e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,P),T&&(e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR))},floats(P,T,y,l=!1){k();let E=l?e.RGBA:e.RED;P===b&&T===x&&M===E?e.texSubImage2D(e.TEXTURE_2D,0,0,0,P,T,E,e.FLOAT,y):(e.texImage2D(e.TEXTURE_2D,0,l?e.RGBA16F:e.R16F,P,T,0,E,e.FLOAT,y),b=P,x=T,M=E)}}},"texture");return d.ctx.cleanup(()=>{for(let f of a)e.deleteTexture(f)}),{texture:h,u:m,draw:u((f=d.t)=>{e.uniform2f(m.dim,d.w,d.h),e.uniform1f(m.t,f),e.drawArrays(e.TRIANGLES,0,3)},"draw")}}u(fe,"program");var te=class{static{u(this,"Water")}constructor(c,e=368,t=null){this.s=c,this.n=e,this.obstacle=t,this.resize()}resize(){let{w:c,h:e}=this.s,t=this.n;this.w=Math.max(12,Math.round(t*c/Math.max(c,e))),this.h=Math.max(12,Math.round(t*e/Math.max(c,e))),this.a=new Float32Array(this.w*this.h),this.b=new Float32Array(this.a.length),this.drag=new Float32Array(this.a.length),this.mask=new Uint8Array(this.a.length),this.acc=0,this.left=0,this.queue=[];for(let p=0,m=0;p<this.h;p++)for(let o=0;o<this.w;o++,m++){let a=Math.min(p,o,this.w-1-o,this.h-1-p);this.drag[m]=Math.exp(-2.02/(t*.465))-.3*Math.pow(1-N(a/(t*.035)),2),this.obstacle?.((o+.5)/this.w,(p+.5)/this.h)&&(this.mask[m]=1)}}sample(c,e){let t=N(c*this.w-.5,0,this.w-1.001),p=N(e*this.h-.5,0,this.h-1.001),m=Math.floor(t),o=Math.floor(p),a=t-m,h=p-o,r=o*this.w+m;return(1-h)*(this.a[r]*(1-a)+this.a[r+1]*a)+h*(this.a[r+this.w]*(1-a)+this.a[r+this.w+1]*a)}pulse(c,e,t=1,p=.009,m=0){if(m>0){this.queue.length<176&&this.queue.push({u:c,v:e,power:t,rad:p,delay:m});return}let{w:o,h:a,n:h,a:r,b:f,mask:i}=this,n=c*o-.5,v=e*a-.5,b=Math.max(1.55,h*p),x=1/(b*b),M=Math.max(1,Math.floor(n-3*b)),k=Math.min(o-2,Math.ceil(n+3*b));for(let P=Math.max(1,Math.floor(v-3*b));P<=Math.min(a-2,v+3*b);P++)for(let T=M;T<=k;T++){let y=P*o+T;if(i[y])continue;let l=((T-n)**2+(P-v)**2)*x,E=t*(1-.81*l)*Math.exp(-.82*l)/(1+.087*r[y]*r[y]);r[y]+=E,f[y]+=E*.92}this.left=5.8}drop(c,e,t=1){let p=.013*Math.pow(Math.max(.18,t),.18);this.pulse(c,e,-.42*t,p*.71,.006),this.pulse(c,e,-.76*t,p,.021),this.pulse(c,e,.81*t,.71*p,.066),this.pulse(c,e,-.39*t,.56*p,.129),this.pulse(c,e,.144*t,.45*p,.196)}line(c,e){let t=c.last||c,p=Math.hypot((c.x-t.x)*this.w,(c.y-t.y)*this.h),m=Math.max(1.1,.0058*this.n),o=N(Math.ceil(p/m),1,240),a=e*N(p/o/4,.035,1);for(let h=0;h<o;h++){let r=(h+.5)/o;this.pulse(t.x+(c.x-t.x)*r,t.y+(c.y-t.y)*r,-a,.0093)}}step(c){for(let h=this.queue.length-1;h>=0;h--){let r=this.queue[h];(r.delay-=c)<=0&&(this.pulse(r.u,r.v,r.power,r.rad),this.queue.splice(h,1))}if(this.left<=0)return this.queue.length>0;let{w:e,h:t,drag:p,mask:m,obstacle:o,c2:a}=this;for(this.acc+=c*this.n*.465;this.acc>=1;){let h=this.a,r=this.b;for(let f=1;f<t-1;f++){let i=(f+1)*e-1;for(let n=f*e+1;n<i;n++){let v=h[n],b=h[n-1]+h[n+1]+h[n-e]+h[n+e]-4*v;if(o){if(m[n])continue;b+=v*(m[n-1]+m[n+1]+m[n-e]+m[n+e])}r[n]=v+(v-r[n]+(a?a[n]:.354)*b)*p[n]}}this.b=h,this.a=r,this.acc--}if(this.left<.52){let h=Math.max(0,1-c/this.left);for(let r=0;r<this.a.length;r++)this.a[r]*=h,this.b[r]*=h}return(this.left-=c)<=0&&(this.a.fill(0),this.b.fill(0)),this.left>0||this.queue.length>0}},ue=`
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
}`;function de(d,c,e){he(d,t=>{let{gl:p,o:m}=t,o=fe(t,ue+c),a=o.texture("heightMap");m.farbe&&p.uniform3fv(o.u.paint,ce(m.farbe));let h=e(t,o),r,f=0,i=0;return{resize(){r=new te(t,t.mode==="card"?245:338,h.wall),h.resize?.(r)},act(n,v){h.act?.(n,v,r)||((n==="intro"||n==="start"||n==="key")&&r.drop(v.x,v.y,m.kraft||1),(n==="move"||n==="hover")&&r.line(v,(n==="move"?.52:.19)*(m.kraft||1)))},step(n){let v=h.step?.(n,r),b=r.step(n),x=Math.min(1,Math.max(0,r.left-1.1)*.48);return i+=(x-i)*-Math.expm1(-5.6*n),f+=i*n,b||v},draw(){h.draw?.(r),a.floats(r.w,r.h,r.a),o.draw(f)}}},{gl:!0,hover:!0,pixels:134e4})}u(de,"tank");var we=Z+`
uniform float width;
uniform vec3 vessel;
uniform vec3 buoy;
float segment(vec2 p,vec2 a,vec2 b){
  vec2 d=b-a;
  return length(p-a-d*sat(dot(p-a,d)/max(.0001,dot(d,d))));
}
void main(){
  vec2 aspect=dim/max(dim.x,dim.y);
  vec2 p=(uv-.5)*aspect;
  vec3 d=surface(uv);
  float amplitude=texture(heightMap,uv).r;
  vec2 n=d.xy*3.4+wind(p,t*.31)*1.08;
  n*=inversesqrt(1.+dot(n,n)*8.3);
  vec2 q=p-.084*n;
  float rock=fbm(q*13.+t*.003);
  float shoal=fbm(q*5.);
  vec3 col=paint*(.10+rock*.92+shoal*.47);
  col+=vec3(.023,.09,.135)*(1.-shoal);
  // Hellere Sandzungen streichen an der Mole entlang. Das Licht ahmt
  // die gekrümmten Brennlinien im flachen Hafenbecken nach.
  vec2 ripple=q+wind(q,t*.22)*.36+.058*vec2(rock,shoal);
  vec2 sea=vec2(noise(ripple*22.+3.1),noise(ripple.yx*25.+6.9));
  vec2 meander=sea-.5+.26*(vec2(noise(44.*ripple),noise(52.*ripple))-vec2(.5));
  float line=max(exp(-abs(meander.x)*19.),exp(-abs(meander.y)*24.));
  float bank=smoothstep(.27,.77,shoal+.23*rock-.16*abs(p.x));
  if(hasPhoto){
    // Die helleren Sandrippen liegen näher an der Oberfläche als dunkle
    // Rinnen. Beim zweiten Schnitt verschiebt sich der Boden entsprechend.
    float ratio=textureLod(materialPhoto,.5+q,3.).g;
    vec3 reef=texture(materialPhoto,.5+q+.049*n*(ratio-.46)).rgb;
    float distance=.43+.82*(1.-ratio);
    vec3 attenuation=exp(-vec3(2.91,1.51,1.24)*distance);
    col=reef*attenuation+paint*(.45+.25*rock+.27*ratio);
    bank=smoothstep(.18,.76,ratio);
  }
  col+=vec3(.14,.15,.08)*bank*bank*(hasPhoto?.28:1.);
  col+=vec3(.48,.73,.65)*line*(.038+.235*rock*bank);
  col+=(hash(floor(q*767.))-.5)*(.019+.046*bank);
  float angle=.52+dot(n,vec2(.88,.51));
  col+=vec3(.42,.7,.76)*(angle-.52)+sunlight(n);
  float crest=max(-.094,.37*tanh(31.*d.z+.84*amplitude));
  col+=vec3(.37,.72,.7)*crest;
  col+=vec3(.071,.096,.098)*smoothstep(.04,.22,length(n));
  vec2 edge=vec2(.048*aspect.x,width*.5*aspect.y);
  vec2 e=vec2(abs(p.x)-edge.x,edge.y-abs(p.y));
  float dist=max(e.x,e.y);
  float shadow=max(abs(q.x-.017)-edge.x,edge.y-abs(q.y-.016));
  col*=.58+.42*smoothstep(-.01,.028,shadow);
  // Eine unregelmässige Blockschüttung ragt unter Wasser weiter hinaus
  // als die Krone. Jede Kuppe hat ihre eigene nasse Flanke.
  vec2 blocks=vec2(abs(q.x)-edge.x,abs(q.y)-edge.y);
  vec2 grid=blocks*42.;
  float nearRock=3.;
  vec2 high=vec2(0.);
  if(dist<.068){
    for(int row=-1;row<=1;row++)for(int column=-1;column<=1;column++){
      vec2 cell=floor(grid)+vec2(row,column);
      if(cell.x>1.||cell.y< -2.||abs(cell.x-cell.y)>3.&&cell.x< -2.)continue;
      float rough=hash(cell+6.8);
      vec2 d=grid-cell-vec2(.2+.6*rough,.17+.65*hash(cell+2.7));
      float rr=length(d*vec2(1.+.46*rough,1.))-.61-.19*rough;
      if(rr<nearRock){nearRock=rr;high=d;}
    }
    float dry=1.-smoothstep(.004,.043,dist);
    float shape=1.-smoothstep(-.09,.32,nearRock);
    vec3 rockFace=mix(paint*.71,vec3(.39,.34,.26),dry)*(.8-.51*high.x*sign(p.x)-.46*high.y*sign(p.y)+.18*noise(grid*6.));
    rockFace+=.27*exp(-pow(abs(nearRock+.16)*8.,2.))*dry;
    col=mix(col,rockFace,dry*shape*.95);
    col+=vec3(.47,.7,.73)*shape*sat(abs(amplitude)*2.1)*dry;
  }
  float stack=fbm(p*85.);
  if(dist<.021*stack) {
    col=vec3(.38,.39,.327)*(.12+1.42*stack);
    if(dist<0.){
      vec2 z=vec2(p.x,abs(p.y)-edge.y);
      vec2 tile=vec2(z.x,mod(z.y,.067));
      float seam=min(-dist,min(tile.y,.067-tile.y));
      col=vec3(.65,.655,.577)*(.66+.28*noise(z*295.)+.16*hash(floor(z/.067))+.13*hash(gl_FragCoord.xy));
      if(seam<.002)col*=.38;
      if(abs(seam-.0035)<.0014)col+=.15;
      if(abs(tile.x)<.023 && z.y<.062) {
        float a=length(vec2(tile.x,tile.y-.034));
        if(length(vec2(tile.x-.005,tile.y-.039))<.022)col*=.42;
        if(a<.021)col=vec3(.15,.16,.125);
        if(a<.016)col=vec3(.84,.81,.7);
        if(a<.012)col=mix(vec3(.83,.21,.08),vec3(.18,.61,.35),step(0.,p.y));
        if(a<.006)col=vec3(1.,.89,.5);
      }
      if(abs(tile.x+.031*aspect.x)<.0026 && fract(z.y*21.)>.25 && seam>.003)col=vec3(.93,.75,.25);
      vec2 lug=tile-vec2(.025*aspect.x,.031);
      if(length(lug)<.0082)col*=.32;
      if(length(lug+.002)<.0055)col=vec3(.23,.215,.19);
      if(length(lug+.0032)<.0034)col=vec3(.73,.72,.66);
    }
  }
  // Der Rumpf schwimmt auf der Oberfläche. Sein Schatten folgt dem Licht im Wasser.
  vec2 route=vec2(.302*aspect.x,-.083*aspect.y)+vessel.xy;
  float cs=cos(.496+vessel.z),sn=sin(.496+vessel.z);
  vec2 hull=mat2(cs,sn,-sn,cs)*(p-route);
  vec2 h=hull/vec2(.037,.095);
  vec2 pier=vec2(.025*aspect.x,-edge.y-.099);
  vec2 bow=route+vec2(-sn,-cs)*.083;
  vec2 turn=.5*(pier+bow)+vec2(.002,.019+.23*vessel.y);
  float pixel=1./max(dim.x,dim.y);
  if(p.x>=pier.x-.002&&p.x<bow.x+.002&&p.y<0.){
    float rope=1.,dark=1.;
    vec2 last=pier;
    for(int k=1;k<=6;k++){
      float u=float(k)/6.;
      vec2 at=mix(mix(pier,turn,u),mix(turn,bow,u),u);
      rope=min(rope,segment(p,last,at));
      dark=min(dark,segment(q-.008,last,at));
      last=at;
    }
    col*=.76+.24*smoothstep(.001,.004,dark);
    col=mix(col,vec3(.87,.79,.59),.77*(1.-smoothstep(.00031,.00053+pixel,rope)));
  }
  // Der kleine Schwimmkörper am Ende der Fahrrinne hebt und senkt sich
  // zeitversetzt zur gebrochenen Wellenfront.
  vec2 marker=vec2(.155*aspect.x,.191*aspect.y)+buoy.xy;
  vec2 pin=(p-marker)/.019;
  float r=length(pin);
  col*=.47+.53*smoothstep(.85,1.34,length(pin-vec2(.43,.51)));
  if(r<1.08){
    col=vec3(.105,.116,.092);
    if(r<.96)col=vec3(.91,.44,.105)*(.87-.41*pin.x-.34*pin.y);
    if(r<.66)col=vec3(.95,.92,.82)*(.94-.25*pin.x-.33*pin.y);
    if(length(pin+vec2(.16-.19*buoy.z,.11+.13*buoy.z))<.37)col=vec3(.87,.28,.04);
    if(length(pin+vec2(.42,.52))<.17)col=vec3(1.,1.,.91);
  }
  col+=vec3(.23,.51,.51)*exp(-pow(abs(r-1.2)*14.,2.))*sat(abs(buoy.z)*2.+.12);
  vec2 beam=h-vec2(.16+1.3*vessel.y,.09);
  float rim=length(vec2(h.x/max(.21,1.02+.34*h.y),h.y))+.15*max(0.,-h.y)*abs(h.x);
  float keel=length(vec2(beam.x/max(.21,1.02+.34*beam.y),beam.y))+.15*max(0.,-beam.y)*abs(beam.x);
  col*=.48+.52*smoothstep(.87,1.36,keel);
  float aa=max(fwidth(rim),.02);
  col+=vec3(.54,.73,.75)*.21*exp(-19.*abs(rim-1.10))*(.45+.52*rock);
  col*=.43+.57*smoothstep(1.04,1.04+aa,rim);
  col=mix(col,vec3(.94,.93,.87)*(1.-h.x*.26),1.-smoothstep(1.-aa,1.+aa,rim));
  if(rim<.86){
    // Längsplanken, eingelassener Motorraum mit Aufbauten, Rettungsring
    // und die beiden Poller werfen einen versetzten Schatten auf das Deck.
    vec2 grain=vec2(h.x*7.,h.y*2.);
    float width=abs(fract(grain.x)-.5);
    col=vec3(.66,.414,.249)*(.89+.14*noise(grain*3.)+.16*(1.-rim));
    col*=1.-.42*smoothstep(.37,.49,width);
    col*=.61+.39*smoothstep(-.86,-.64,h.x*.37-rim);
    vec2 locker=abs(h-vec2(.0,.58));
    if(locker.x<.60&&locker.y<.097)col*=.54;
    if(locker.x<.53&&abs(h.y-.54)<.077)col=vec3(.71,.47,.26)*(1.21-h.y*.29);
    vec2 roof=h*vec2(1.7,2.47)+vec2(.0,.32);
    if(length((roof-.27)*vec2(1.,.94))<1.04)col*=.48;
    float cabin=length(pow(abs(roof),vec2(2.)));
    if(cabin<1.07){
      col=vec3(.21,.39,.43)*(.83-.19*roof.x);
      if(roof.y>-.62)col=vec3(.85,.91,.9)*(.96-.25*roof.x-.13*roof.y);
      if(abs(roof.x)<.66&&abs(roof.y+.14)<.27)col=vec3(.24,.34,.37);
      if(abs(roof.x)<.59&&abs(roof.y+.21)<.21)col=vec3(.07,.17,.19);
      if(abs(roof.x+.16)<.05&&abs(roof.y+.21)<.25)col=vec3(.92,.94,.87);
      if(abs(roof.y-.58)<.074&&abs(roof.x)<.66)col=vec3(.52,.61,.59);
    }
    vec2 ring=(h-vec2(-.32,.39))*vec2(4.41,11.3);
    if(abs(length(ring-.19)-.73)<.37)col*=.42;
    if(abs(length(ring)-.73)<.32)col=mix(vec3(.94,.29,.12),vec3(.95,.94,.87),step(min(abs(ring.x),abs(ring.y)),.18));
    if(length((h-vec2(.12,-.75))*vec2(1.,2.))<.108)col=vec3(.18,.19,.16);
    if(length((h-vec2(.064,-.777))*vec2(1.,2.))<.07)col=vec3(.9,.84,.72);
  }
  color=vec4(finishColor(col*(1.-.78*dot(p,p))),1.);
}`;function me(d){ne(d,"lagune.webp",ke)}u(me,"mount");function ke(d,c){de(d,we,(e,t)=>{le(e,t,c);let p=e.o.breite*.5,m=u((y,l)=>Math.abs(y-.5)<.048&&Math.abs(l-.5)>p,"wall");e.gl.uniform1f(t.u.width,e.o.breite);let o=0,a=0,h=0,r=0,f=0,i=0,n=0,v=0,b=0,x=0,M=0,k=0,P=0,T=0;return{wall:m,act(y,l,E){if(y==="intro"||y==="key"||y==="start"){let I=l.x>.5?1:-1,U=y==="intro"?.425:Math.abs(l.x-.5)<.077?.5+I*.083:l.x;if(y==="intro")for(let s=.035;s<1;s+=.019*E.n/E.h){let g=1.08+.17*Math.sin(s*9.8),A=.007*Math.sin(6.4*s)+.004*Math.cos(s*14.3);E.pulse(U+A,s,-.69*g,.016),E.pulse(U-.016+A,s,.85*g,.015,.073),E.pulse(U-.039+A,s,-.48*g,.014,.15)}else E.drop(U,l.y,1.28),Math.hypot(U-.655,l.y-.691)<.065&&(k=7.9),Math.hypot(U-.802,l.y-.417)<.111&&(i+=1.8,f+=.056);return!0}},step(y,l){let E=.655+n*l.n/l.w,I=.691+v*l.n/l.h,U=l.sample(E,I),s=l.sample(E-.012,I)-l.sample(E+.012,I),g=l.sample(E,I-.012)-l.sample(E,I+.012);x+=(5.9*Math.tanh(3.8*s)-68*n-6.8*x)*y,M+=(5.9*Math.tanh(3.8*g)-68*v-6.8*M)*y,n=Math.max(-.025,Math.min(.025,n+x*y)),v=Math.max(-.025,Math.min(.025,v+M*y)),k+=(144*Math.tanh(U*6)-108*b-6.4*k)*y,b+=k*y,(P-=y)<=0&&Math.abs(k)>1.9&&Math.sign(k)!==T&&(l.pulse(E,I,Math.sign(k)*.061,.011),P=.55,T=Math.sign(k));let A=.802+o*l.n/l.w,z=.417+a*l.n/l.h,Q=.496+h,O=Math.cos(Q),K=Math.sin(Q),Y=u((F,S)=>l.sample(A+(O*F+K*S)*l.n/l.w,z+(O*S-K*F)*l.n/l.h),"sample"),G=Y(0,-.069),w=Y(0,.069),R=Y(-.023,0)-Y(.023,0);r+=y*(6.7*Math.tanh(2.3*R)-32*o-5.1*r),f+=y*(6.1*Math.tanh(3.3*(G+w))-54*a-6.2*f),i+=y*(70*Math.tanh(3.6*(w-G))-49*h-5.2*i);let H=Math.ceil(.085*l.n),_=Math.floor(A*l.w),W=Math.floor(z*l.h);for(let F=Math.max(1,W-H);F<Math.min(l.h-1,W+H);F++)for(let S=Math.max(1,_-H);S<Math.min(l.w-1,_+H);S++){let j=(S-_)/l.n,$=(F-W)/l.n,ee=1-((O*j-K*$)/.035)**2-((K*j+O*$)/.085)**2;if(ee>0){let X=F*l.w+S;l.b[X]+=(l.a[X]-l.b[X])*ee*.054}}return o=Math.max(-.017,Math.min(.017,o+y*r)),a=Math.max(-.016,Math.min(.016,a+y*f)),h=Math.max(-.18,Math.min(.18,h+i*y)),Math.abs(r)+Math.abs(f)+Math.abs(i)+Math.abs(x)+Math.abs(M)+Math.abs(k)>7e-4},draw(){e.gl.uniform3f(t.u.vessel,o,a,h),e.gl.uniform3f(t.u.buoy,n,v-.009*b,b)}}})}u(ke,"start");var Re=Object.freeze({breite:.23,farbe:"#217477"}),B={id:"hafentor",gruppe:"wasser",name:"Hafentor",bild:"Durch eine Öffnung im Wellenbrecher gelangen Wellen in den ruhigen Hafen.",tasten:"Mit den Pfeilen den Auslöser versetzen und mit der Leertaste eine neue Welle senden."},re=new WeakMap;function Je(d,c={},e="embed"){let t=typeof d=="string"?document.querySelector(d):d;if(!(t instanceof Element))throw new TypeError("Für die Szene fehlt der Zielcontainer.");re.get(t)?.destroy();let p=u(w=>new URL(w,import.meta.url).href,"url"),m=window.matchMedia("(prefers-reduced-motion: reduce)"),o={get matches(){return m.matches||b.ruhig===!0}},a=e!=="card"&&["schrift","wechsel","wasser","physik","material","produkt"].includes(B.gruppe),h=B.gruppe==="film"&&!["card","hero"].includes(e),r=document.createElement("div"),f=document.createElement("div"),i=t.querySelector(":scope > img[data-startbild]")||new Image,n=[],v={intro:O,destroy:Y,update:K,scroll(w){if(M||o.matches)return;let R=Math.max(0,Math.min(1,Number(w)||0));if(!x||v.state!=="aktiv"){y=R;return}y=null,x.el.dispatchEvent(new CustomEvent("fx-scroll",{detail:{p:R}}))},get element(){return x?.el},get ready(){return I},get options(){return{...b}},get state(){return r.dataset.zustand}},b={...Re,...c},x=null,M=!1,k=!1,P=!1,T=null,y=null,l,E,I;re.set(t,v),r.dataset.szene=B.id,r.dataset.zustand="wartet",r.style.cssText="display:block;isolation:isolate;box-sizing:border-box;position:relative;width:100%;margin:0;padding:0;border:none",f.style.cssText="box-sizing:border-box;display:block;width:100%;overflow:hidden;border-radius:inherit",i.alt=B.bild,i.style.cssText="position:absolute;display:block;inset:0;width:100%;height:100%;object-fit:var(--fx-fit,contain);background:var(--fx-bg,#071b1c);pointer-events:none",i.decoding="async",t.hasAttribute("data-standbild")||(i.src=p("vorschaubild.webp"),f.append(i)),r.append(f),t.append(r);function s(){let w=h&&!o.matches&&!k,R="var(--buehne, clamp(12rem, 56.25vw, 68svh))";r.style.height=w?"calc("+R+" + "+Math.max(.1,Number(b.weg)||1)*100+"svh)":h?"auto":"100%",r.style.minHeight=h?"":"var(--mindesthoehe, 0px)",f.style.position=w?"sticky":"relative",f.style.top=w?"var(--oben, 1rem)":"0px",f.style.height=h?R:"100%",!h&&f.offsetHeight<2&&(f.style.height=R)}u(s,"layout");function g(){I=new Promise(w=>{E=w})}u(g,"wait");function A(w){r.dataset.zustand=w,i.style.visibility="";let R=x;x=null,R?.close()}u(A,"pause");function z(){if(!(M||k)){if(o.matches&&!a){A("ruhig"),T=null,E(!1);return}if(!P||document.hidden){x&&(A("pausiert"),E(!1));return}x||Q()}}u(z,"evaluate");function Q(){r.dataset.zustand==="pausiert"&&g();let w=o.matches;r.dataset.zustand="lädt";let R=document.createElement("div");R.style.cssText="position:relative;overflow:hidden;isolation:isolate;display:block;box-sizing:border-box;width:100%;height:100%;margin:0;padding:0;opacity:0;touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent;outline-offset:-4px",e!=="card"?(R.tabIndex=w&&B.gruppe!=="wechsel"?-1:0,R.setAttribute("role","group"),R.setAttribute("aria-label",B.name+". "+B.tasten)):(R.setAttribute("aria-hidden","true"),R.style.pointerEvents="none"),f.append(R);let H=new AbortController,_=H.signal,W=new Set,F=[],S=new Map,j=0,$=!1;x={el:R,close:ee};function ee(){if(!_.aborted){H.abort(),cancelAnimationFrame(j),W.clear(),S.clear();for(let L of F.reverse())try{L()}catch(D){console.warn(B.name,D)}F.length=0,R.remove()}}u(ee,"close");function X(L){typeof L=="function"&&(_.aborted?L():F.push(L))}u(X,"cleanup");function ae(L,D,q,C){_.aborted||(L.addEventListener(D,q,C),X(()=>L.removeEventListener(D,q,C)))}u(ae,"on");function pe(L){let D="",q=u(()=>{if(_.aborted)return;let C=R.clientWidth,J=R.clientHeight,ie=Math.min(Math.max(1,Number(b.aufnahmeSkala)||devicePixelRatio||1),2),se=C+"/"+J+"/"+ie;if(!(C<1||J<1||D===se)){D=se;try{L(C,J,ie)}catch(xe){V(xe)}}},"resize");if(typeof ResizeObserver=="function"){let C=new ResizeObserver(q);C.observe(R),X(()=>C.disconnect())}ae(window,"resize",q,{passive:!0}),q()}u(pe,"size");function oe(L){_.aborted||w||(S.has(L)||S.set(L,performance.now()),W.add(L),j||(j=requestAnimationFrame(ve)))}u(oe,"frame");function ve(L){if(j=0,_.aborted||!P||document.hidden)return;let D=Array.from(W);W.clear();for(let q of D){if(_.aborted)break;let C=Math.min(.05,Math.max(0,(L-S.get(q))/1e3));try{q(C,L)&&!_.aborted?(S.set(q,L),oe(q)):S.delete(q)}catch(J){V(J)}}}u(ve,"step");function ge(){_.aborted||$||($=!0,r.dataset.zustand=w?"ruhig":"aktiv",R.style.opacity="1",i.style.visibility="hidden",E(!0),queueMicrotask(()=>{!_.aborted&&y!==null&&v.scroll(y),!_.aborted&&T&&O(T)}))}u(ge,"ready");function V(L){_.aborted||(L&&console.warn(B.name,L),k=!0,b.foto&&/^(blob:|data:image\/|https?:|\.\/)/.test(b.foto)&&(i.src=p(b.foto),i.style.objectFit="cover"),A("standbild"),s(),E(!1))}u(V,"fail");async function be(){let L={el:R,o:b,on:ae,size:pe,frame:oe,cleanup:X,signal:_,url:p,ready:ge,fail:V,mode:e,track:r,stage:f,pinned:h,reduced:w},D=Te(B.gruppe==="wasser"?"wasser":B.gruppe==="physik"?"physik":"studio",_);if(!D){V();return}X(D.release),ae(D.canvas,"webglcontextlost",()=>V()),L.gpu=D,_.aborted||X(await me(L))}u(be,"create"),be().catch(V)}u(Q,"start");function O(w={x:.53,y:.46}){if(!(M||k||o.matches)){if(!x||v.state!=="aktiv"){T=w;return}T=null,x.el.dispatchEvent(new CustomEvent("fx-intro",{detail:w}))}}u(O,"intro");function K(w={}){return M||(E(!1),A("wartet"),b={...b,...w},k=!1,g(),s(),z()),v}u(K,"update");function Y(){if(!M){M=!0,E(!1),l?.disconnect();for(let w of n)w();A("beendet"),r.remove(),re.delete(t)}}u(Y,"destroy");function G(){M||(E(!1),A("wartet"),T=null,k=!1,g(),s(),z())}if(u(G,"accessibility"),g(),s(),document.addEventListener("visibilitychange",z),n.push(()=>document.removeEventListener("visibilitychange",z)),m.addEventListener?(m.addEventListener("change",G),n.push(()=>m.removeEventListener("change",G))):(m.addListener(G),n.push(()=>m.removeListener(G))),"IntersectionObserver"in window)l=new IntersectionObserver(w=>{P=w[w.length-1].isIntersecting,z()}),l.observe(f);else{let w=u(()=>{let R=f.getBoundingClientRect();P=R.bottom>0&&R.top<innerHeight&&R.right>0&&R.left<innerWidth,z()},"visibility");window.addEventListener("scroll",w,{passive:!0}),n.push(()=>window.removeEventListener("scroll",w)),w()}return z(),v}u(Je,"init");function Te(d,c){if(c.aborted)return null;let e=Symbol.for("fschrx.webgl2.2"),t=document[e]??=new Set,p=d!=="wasser";function m(i,n=!1){t.delete(i)&&(clearTimeout(i.timer),i.canvas.removeEventListener("webglcontextlost",i.verlust),!n&&!i.gl.isContextLost()&&i.gl.getExtension("WEBGL_lose_context")?.loseContext())}u(m,"weg");let o;for(let i of t)if(!i.vergeben){if(i.gl.isContextLost()){m(i,!0);continue}if(i.typ===d){o=i;break}}if(!o){if(t.size>=8){let v=Array.from(t).find(b=>!b.vergeben);if(v)m(v);else return null}let i=document.createElement("canvas"),n=i.getContext("webgl2",{preserveDrawingBuffer:!0,antialias:p,alpha:!1,depth:p,stencil:!1,powerPreference:"low-power",premultipliedAlpha:!p});if(!n)return null;o={typ:d,canvas:i,gl:n,vergeben:!1,timer:0},o.verlust=()=>m(o,!0),i.addEventListener("webglcontextlost",o.verlust),t.add(o)}clearTimeout(o.timer),o.vergeben=!0;let{gl:a,canvas:h}=o,r=!1;function f(){if(!r){if(r=!0,h.remove(),o.vergeben=!1,a.isContextLost()){m(o,!0);return}a.bindVertexArray(null),a.useProgram(null),a.bindFramebuffer(a.FRAMEBUFFER,null),a.bindRenderbuffer(a.RENDERBUFFER,null),a.bindBuffer(a.ARRAY_BUFFER,null),a.bindBuffer(a.ELEMENT_ARRAY_BUFFER,null),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,null),a.bindTexture(a.TEXTURE_CUBE_MAP,null),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!1),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a.pixelStorei(a.UNPACK_ALIGNMENT,4),a.pixelStorei(a.UNPACK_COLORSPACE_CONVERSION_WEBGL,a.BROWSER_DEFAULT_WEBGL),a.disable(a.CULL_FACE),a.disable(a.SCISSOR_TEST),a.disable(a.BLEND),a.disable(a.DEPTH_TEST),a.depthMask(!0),a.depthFunc(a.LESS),a.colorMask(!0,!0,!0,!0),a.clearColor(0,0,0,0),a.clearDepth(1),h.width=h.height=1,a.viewport(0,0,1,1);for(let i of Array.from(h.attributes))["width","height"].includes(i.name)||h.removeAttribute(i.name);document.hidden||Array.from(t).filter(i=>!i.vergeben&&i.typ===d).length>3?m(o):o.timer=setTimeout(()=>{o.vergeben||m(o)},12e3)}}return u(f,"release"),{canvas:h,gl:a,release:f}}u(Te,"ausleihen");export{Je as init,Re as options};
