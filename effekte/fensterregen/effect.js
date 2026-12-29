var Ae=Object.defineProperty;var u=(r,n)=>Ae(r,"name",{value:n,configurable:!0});var N=u((r,n=0,t=1)=>Math.min(t,Math.max(n,r)),"clamp"),de=2*Math.PI;function me(r=25){return()=>(r=Math.imul(r,1664525)+1013904223>>>0)/4294967296}u(me,"random");function he(r,n){let t=document.createElement("canvas");return t.width=r,t.height=n,t.getContext("2d")}u(he,"sheet");function pe(r,n,t={}){let{el:i,on:m,cleanup:p,frame:x,signal:c,size:R,mode:o}=r,a=r.gpu?.canvas||document.createElement("canvas");a.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none",a.setAttribute("aria-hidden","true");let s=r.gpu?.gl||t.gl&&a.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:"low-power"});if(t.gl&&!s){r.fail();return}i.append(a),s&&(m(a,"webglcontextlost",()=>{c.aborted||r.fail()}),r.gpu||p(()=>{s.isContextLost()||s.getExtension("WEBGL_lose_context")?.loseContext()}));let l={ctx:r,canvas:a,gl:s,c:s?null:a.getContext("2d"),o:r.o,w:0,h:0,d:1,t:0,age:100,mode:o},e,w=!1,g=null,h=null,y={x:.52,y:.47},E=t.hz||120,v=0,A=u(f=>{if(c.aborted||!w)return!1;v+=Math.max(0,f)*E;let M=!0;for(;v>=1-1e-9;)if(l.t+=1/E,l.age+=1/E,v--,M=e.step(1/E),!M){v=0;break}return e.draw(),!!M},"tick"),d=u((f,M)=>{w&&(l.age=0,e.act(f,M),x(A))},"act");try{e=n(l)}catch(f){console.error(f),r.fail();return}R((f,M,z)=>{if(f<2||M<2||c.aborted)return;let I=Math.min(z,o==="card"?1.4:2,Math.sqrt((t.pixels||165e4)/(f*M)));l.w=f,l.h=M,l.d=I,a.width=Math.round(f*I),a.height=Math.round(M*I),s?s.viewport(0,0,a.width,a.height):l.c.setTransform(I,0,0,I,0,0),e.resize(),e.draw(),w||(w=!0,r.ready())});let b=u(f=>{let M=i.getBoundingClientRect();return{x:N((f.clientX-M.left)/M.width),y:N((f.clientY-M.top)/M.height),time:f.timeStamp}},"point");if(r.reduced){i.tabIndex=-1,i.style.touchAction="auto";return}if(m(i,"fx-intro",f=>{g===null&&d("intro",{x:f.detail?.x??.5,y:f.detail?.y??.45})}),o==="card")return;m(i,"pointerdown",f=>{if(!(g!==null||f.button!==0)){if(g=f.pointerId,h=y=b(f),i.hasPointerCapture&&!i.hasPointerCapture(g))try{i.setPointerCapture(g)}catch{}d("start",h)}}),m(i,"pointermove",f=>{if(g!==f.pointerId&&(!t.hover||f.pointerType!=="mouse"||g!==null))return;let M=b(f);h&&Math.hypot((M.x-h.x)*l.w,(M.y-h.y)*l.h)<1.7||(d(g===null?"hover":"move",{...M,last:h}),h=y=M)});let L=u(f=>{if(f.pointerId!==g)return;let M=f.type!=="pointerup";if(!M){let z=b(f);Math.hypot((z.x-h.x)*l.w,(z.y-h.y)*l.h)>1.7&&(d("move",{...z,last:h}),h=y=z)}g=null,d("end",{...h,last:h,cancel:M}),h=null},"end");for(let f of["pointerup","pointercancel","lostpointercapture"])m(i,f,L);let D=u(()=>{g!==null&&L({pointerId:g,type:"pointercancel"})},"stop");m(window,"blur",D),m(i,"pointerleave",()=>{g===null&&(h=null)}),m(i,"keydown",f=>{if(f.key==="Escape"&&D(),f.altKey||f.ctrlKey||f.metaKey||g!==null)return;let M=+(f.key==="ArrowRight")-+(f.key==="ArrowLeft"),z=+(f.key==="ArrowDown")-+(f.key==="ArrowUp");if(!M&&!z&&f.key!==" "&&f.key!=="Enter"||(f.preventDefault(),f.repeat&&!M&&!z))return;let I=y;y={x:N(y.x+.072*M,.06,.94),y:N(y.y+.085*z,.06,.94)},d("key",{...y,last:I,dx:M,dy:z})})}u(pe,"atelier");function ve(r,n,t=r.o.bild,i=!1){let m;if(typeof r.o.foto=="string"&&r.o.foto.trim())try{let x=new URL(r.url(r.o.foto));(/^data:image\/(?:png|jpeg|webp|avif|gif);base64,/i.test(x.href)||["blob:","http:","https:"].includes(x.protocol)&&x.origin===location.origin)&&(m=x.href)}catch{}if(!m&&!t){n(null,!1);return}let p=new Image;p.onload=()=>{r.signal.aborted||n(p,!!m)},p.onerror=()=>{if(!r.signal.aborted){if(!m){i?n(null,!1):r.fail();return}m=null,t?p.src=r.url(t):n(null,!1)}},r.cleanup(()=>{p.onload=p.onerror=null,p.removeAttribute("src")}),p.src=m||r.url(t)}u(ve,"photo");function ge(r,n,t,i,m,p){let x=Math.max(m/n.naturalWidth,p/n.naturalHeight),c=m/x,R=p/x;r.drawImage(n,(n.naturalWidth-c)*.5,(n.naturalHeight-R)*.5,c,R,t,i,m,p)}u(ge,"cover");var Le=`#version 300 es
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
}`;function xe(r,n){let{gl:t}=r,i=t.createProgram();r.ctx.cleanup(()=>t.deleteProgram(i));function m(a,s){let l=t.createShader(a);if(t.shaderSource(l,s),t.compileShader(l),!t.getShaderParameter(l,t.COMPILE_STATUS)){let e=t.getShaderInfoLog(l);throw t.deleteShader(l),Error(e)}t.attachShader(i,l),t.deleteShader(l)}if(u(m,"use"),m(t.VERTEX_SHADER,Le),m(t.FRAGMENT_SHADER,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
out vec4 color;
uniform vec2 dim;
uniform float t;
uniform vec3 paint;
${Pe}
${n}`),t.linkProgram(i),!t.getProgramParameter(i,t.LINK_STATUS))throw Error(t.getProgramInfoLog(i));t.useProgram(i);let p={};for(let a=0;a<t.getProgramParameter(i,t.ACTIVE_UNIFORMS);a++){let s=t.getActiveUniform(i,a).name.replace(/\[0\]$/,"");p[s]=t.getUniformLocation(i,s)}let x=0,c=[],R=u((a,s=!1)=>{let l=t.createTexture(),e=x++,w=0,g=0,h=0;c.push(l);function y(){t.activeTexture(t.TEXTURE0+e),t.bindTexture(t.TEXTURE_2D,l)}return u(y,"bind"),y(),t.uniform1i(p[a],e),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,s?t.MIRRORED_REPEAT:t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,s?t.MIRRORED_REPEAT:t.CLAMP_TO_EDGE),{image(E,v=!1){y(),w=g=h=0,t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,E),v&&(t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR))},floats(E,v,A,d=!1){y();let b=d?t.RGBA:t.RED;E===w&&v===g&&h===b?t.texSubImage2D(t.TEXTURE_2D,0,0,0,E,v,b,t.FLOAT,A):(t.texImage2D(t.TEXTURE_2D,0,d?t.RGBA16F:t.R16F,E,v,0,b,t.FLOAT,A),w=E,g=v,h=b)}}},"texture");return r.ctx.cleanup(()=>{for(let a of c)t.deleteTexture(a)}),{texture:R,u:p,draw:u((a=r.t)=>{t.uniform2f(p.dim,r.w,r.h),t.uniform1f(p.t,a),t.drawArrays(t.TRIANGLES,0,3)},"draw")}}u(xe,"program");function oe(r,n,t){if(Array.isArray(n)){let p=n.map(x=>new Promise(c=>oe(r,x,(R,o)=>c(o))));Promise.all(p).then(x=>{r.signal.aborted||t(r,...x)}).catch(x=>r.fail(x));return}let i=new Image;function m(p){if(i.onload=i.onerror=null,!r.signal.aborted)try{t(r,p)}catch(x){r.fail(x)}}u(m,"finish"),i.onload=()=>m(i),i.onerror=()=>m(null),r.cleanup(()=>{i.onload=i.onerror=null,i.removeAttribute("src")}),i.src=r.url(n)}u(oe,"stock");var ie=`
uniform sampler2D materialPhoto;
uniform bool hasPhoto;
`,Be=ie+`
vec3 panorama(vec3 d,float level){
  d=normalize(d);
  vec2 at=vec2(.5+atan(d.x,d.z)*.159154943,.5-asin(clamp(d.y,-1.,1.))*.318309886);
  vec3 sampleA=textureLod(materialPhoto,at,level).rgb;
  float seam=min(at.x,1.-at.x);
  if(seam>.034)return sampleA;
  vec3 sampleB=textureLod(materialPhoto,vec2(1.-at.x,at.y),level).rgb;
  return mix(.5*(sampleA+sampleB),sampleA,smoothstep(.0,.034,seam));
}
`,Ge=ie+`
// Der Blick in die Baumkronen ist eine Aufnahme nach oben. Eine
// Projektion auf die obere Halbkugel vermeidet eine Naht im Zenit.
vec3 canopyLight(vec3 d,float level){
  d=normalize(d);
  vec2 at=.5+vec2(.57,.83)*d.xz;
  vec2 size=vec2(textureSize(materialPhoto,0));
  float footprint=max(length(dFdx(at)*size),length(dFdy(at)*size));
  return textureLod(materialPhoto,at,max(level,log2(max(1.,footprint)))).rgb;
}
`,qe=ie+`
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
`;var _e=`
uniform sampler2D plate;
uniform sampler2D surface;
uniform sampler2D wet;
uniform vec2 shift;
uniform float strength;
uniform float form;
uniform vec4 current;
float mass(vec2 p){return texture(surface,p).r;}
void main(){
  vec2 aspect=dim/min(dim.x,dim.y);
  vec2 p=uv*aspect;
  vec2 unit=1./vec2(textureSize(surface,0));
  vec2 at=uv+shift*(.18+uv.y*.42)+shift*.27*sin(uv.x*3.);
  if(form==0.){
    // Die Halme biegen sich im Nachstrom der aufsteigenden Luft. An der
    // Wurzel bleibt die Verschiebung null, an der Blattspitze ist sie spürbar.
    float canopy=smoothstep(.19,.69,uv.y)*(1.-smoothstep(.72,.99,uv.y));
    float wave=current.z*exp(-pow(abs(uv.x-current.x)*4.,2.));
    at.x+=canopy*(wave*sin(uv.y*15.+uv.x*8.+current.w)+current.y*.66);
    at.y+=canopy*.32*wave*cos(uv.y*6.+current.w);
  }
  float d=mass(uv);
  vec2 offset=vec2(.52,.89)*unit*form;
  vec4 shade=texture(surface,uv-offset);
  float back=shade.r;
  if(form>6.){
    float large=smoothstep(.013,.078,shade.a/max(.0001,shade.r));
    back=max(large*back,.61*mass(uv-.23*offset));
  }
  vec3 col=texture(plate,at).rgb;
  if(form>0.&&form<3.){
    // Kondensat mildert das ferne Licht. Unter einer frisch abgelaufenen
    // Kuppe klärt sich die Scheibe, danach beschlägt sie langsam wieder.
    float age=max(0.,current.w-texture(wet,uv).r);
    float trail=exp(-.66*age);
    float film=1.-trail;
    float mist=.054+.087*noise(p*5.)+.028*noise(p*27.);
    float specks=.08*(hash(floor(p*453.))-.5);
    vec3 haze=textureLod(plate,at,2.47+1.04*film).rgb;
    col=mix(col,haze,.62*film);
    col=mix(col,vec3(.54,.70,.77),film*(mist+specks));
    col+=.12*trail*col;
    float drip=exp(-.66*max(0.,current.w-texture(wet,uv+.68*unit).r));
    col+=(drip-trail)*vec3(.21,.29,.32);
  }
  if(form>0.){
    col*=1.-smoothstep(.067,.395,back)*(.19+.11*sat(form*.23));
    col*=1.-.26*smoothstep(.115,.34,back)*exp(-abs(d-.218)*32.);
  }
  if(d>.226){
    vec4 field=texture(surface,uv);
    vec2 slope=field.gb;
    float radius=sqrt(sat(-log(d/.938)*.735));
    vec2 normal=slope*inversesqrt(.000001+dot(slope,slope))*radius;
    float localR=field.a/max(.001,d);
    float nz=sqrt(max(0.,1.-radius*radius));
    vec2 q=at-min(strength,localR*(.69+.31*(1.-nz)))*normal/aspect;
    if(form>6.){
      // Die gewölbte Flanke verschiebt die Druckkante stärker als der Scheitel.
      float bend=min(strength*1.48,localR*(.49+.40*(1.-nz)));
      q=at-bend*normal/aspect;
    }
    if(strength>.17){
      vec2 centre=uv-localR*normal/aspect;
      float curve=form>0.?.134+.37*localR+.119*nz:.118+.196*(1.-nz)+.26*localR;
      q=mix(centre,vec2(.5),form>0.?.29:.13)-curve*normal/aspect;
    }
    vec3 inside=texture(plate,q).rgb;
    float fresnel=.022+.978*pow(1.-nz,3.);
    vec3 sky=mix(vec3(.04,.095,.092),vec3(.91,.97,1.),smoothstep(-.24,.74,-normal.y-.44*normal.x));
    float spec=exp(-124.*dot(normal+vec2(.38,.57),normal+vec2(.38,.57)));
    float rim=smoothstep(.83,.99,radius);
    float caustic=exp(-224.*pow(abs(radius-.82),2.))*max(0.,normal.y+.42*normal.x);
    inside*=.77+.33*nz-.13*normal.y;
    inside=mix(inside,sky,.064+.52*fresnel+.23*rim);
    inside+=spec*.91+caustic*vec3(.57,.71,.62);
    inside+=.27*pow(max(0.,dot(normal,vec2(-.38,-.94))),8.);
    if(form>6.){
      float edge=pow(radius,7.);
      float glint=exp(-dot((normal+vec2(.68,.45))*vec2(18.,6.),(normal+vec2(.68,.45))*vec2(18.,6.)));
      inside=mix(inside,inside*vec3(.46,.53,.54),.7*edge);
      inside+=vec3(.88,.84,.73)*glint;
      // Ein schmaler zweiter Reflex folgt dem Fusionshals. Die
      // Druckkante dahinter bleibt auch auf einer dunklen Letter erkennbar.
      float seam=exp(-pow(abs(radius-.938)*30.,2.));
      inside+=seam*vec3(.17,.22,.23)*sat(.44-.73*normal.y);
      inside=mix(inside,col,.085*(1.-edge));
    }
    if(form>3.&&form<6.){
      vec2 skyEdge=normal+vec2(.45,.5);
      inside+=vec3(.43,.46,.35)*exp(-35.*dot(skyEdge,skyEdge));
      // Ein Baumsaum zeichnet sich in der Kuppe ab. Die dunkle Rückseite
      // wandert mit dem Tropfen über die vergrösserte Blattader.
      float canopy=fbm(normal*vec2(3.6,6.7)+at*2.8);
      float bank=smoothstep(.41,.60,canopy+.27*normal.y+.1*normal.x);
      inside=mix(inside,mix(vec3(.77,.91,1.),vec3(.019,.108,.067),bank),(.08+.56*rim)*(.65-.35*normal.y));
      inside*=1.-.21*rim;
      inside+=vec3(.23,.27,.12)*pow(sat(dot(normal,vec2(.51,.86))),16.);
    }
    if(form>0.&&form<3.){
      inside=mix(inside,col,.17*(1.-radius));
      inside+=vec3(.62,.71,.85)*pow(sat(-.83*normal.y-.5*normal.x),11.);
      inside*=1.-.21*rim;
    }
    if(form==0.){
      // Jenseits des Grenzwinkels reflektiert die unter Wasser liegende
      // Luftlinse den hellen Himmel und den dunklen Pflanzenrand.
      float mirror=smoothstep(.711,.773,radius);
      // Vergrösserung durch die konkave Grenzfläche. Neben dem Zentrum
      // verschiebt sich das gebrochene Bild zum Grund der Wassersäule.
      vec2 incident=normal/sqrt(max(.018,1.-1.77*radius*radius));
      vec3 transmitted=texture(plate,at+incident*.107/aspect).rgb;
      inside=mix(col,mix(inside,transmitted,.33*(1.-mirror)),.51+.4*radius);
      vec3 under=texture(plate,vec2(at.x+normal.x*.38,.51+.43*normal.y)).rgb;
      inside=mix(inside,under,mirror*.73);
      inside=mix(inside,sky,.23*mirror);
      float band=exp(-pow(abs(radius-.915)*17.,2.));
      inside*=1.-.43*exp(-pow(abs(radius-.84)*19.,2.))*sat(.23+normal.y);
      inside+=vec3(.4,.56,.54)*band*(.55-.34*normal.y-.22*normal.x);
      float horizon=.5+.46*normal.y-.07*normal.x;
      vec3 reflected=texture(plate,vec2(at.x+normal.x*.27,horizon)).rgb;
      inside+=vec3(.43,.72,.69)*reflected*exp(-25.*abs(radius-.798))*sat(.74+.83*normal.y);
      inside+=vec3(.25,.41,.45)*exp(-217.*dot(normal-vec2(.46,.58),normal-vec2(.46,.58)));
      inside+=.27*exp(-64.*dot(normal+vec2(.21,.71),normal+vec2(.21,.71)));
    }
    col=mix(col,inside,smoothstep(.227,.268,d));
  }
  color=vec4(finishColor(col),1.);
}`;function be(r,n,{strength:t,shadow:i=5,picture:m=!1,background:p=null}){let x=u((c,R=!1)=>pe(r,o=>{let a=xe(o,_e),s=a.texture("plate",!0),l=a.texture("surface"),e={s:o,image:c,custom:R,w:0,h:0,all:[],shift:[0,0],current:[0,0,0,0],add(d,b,L,D={}){let f={x:d,y:b,r:L,vx:0,vy:0,...D};return this.all.push(f),f}},w=n(e),g=i>0&&i<3?a.texture("wet"):null,{gl:h}=o;h.uniform1f(a.u.strength,t),h.uniform1f(a.u.form,i);let y,E,v,A;return{resize(){let d=Math.min(o.w,o.h)/600;e.w=o.w/d,e.h=o.h/d,e.all=[];let b=N(o.d*d,.6,1.8),L=he(Math.round(e.w*b),Math.round(e.h*b));L.scale(b,b),w.setup(L),s.image(L.canvas,!0),A=Math.min(N(o.d*d,.59,.82),Math.sqrt(462e3/(e.w*e.h))),y=Math.round(e.w*A),E=Math.round(e.h*A),v=new Float32Array(y*E*4)},act(d,b){w.act(d,{...b,x:b.x*e.w,y:b.y*e.h})},step(d){return w.step(d)},draw(){v.fill(0);for(let d of e.all){let b=(d.drawX??d.x)*A-.5,L=(d.drawY??d.y)*A-.5;if(d.r<=.2)continue;let D=d.r*A*(d.sx||1),f=d.r*A*(d.sy||1),M=d.shear||0,z=d.taper||0,I=1.95*(D+Math.abs(M)*f),re=Math.max(0,Math.floor(b-I)),Q=Math.min(y-1,b+I),ne=Math.max(0,Math.floor(L-1.95*f)),ae=Math.min(E-1,L+1.95*f);for(let O=ne;O<=ae;O++){let k=(O-L)/f,T=k*k,j=D*(1+k*z);for(let S=re;S<=Q;S++){let H=S-b-M*(O-L),V=(H/j)**2+T;if(V>2.78)continue;let _=(O*y+S)*4,C=.938*Math.exp(-1.36*V),K=5.44*C*H/(j*j),Z=5.44*C*k/f-(M+H*D*z/(f*j))*K;if(i===0||i>6){let F=v[_],X=i===0?0:(d.neck||0)*.28;if(F-C>=X)continue;if(X>0&&F>0&&Math.abs(C-F)<X){let W=.5+.5*(C-F)/X,$=F+(C-F)*W+X*W*(1-W);v[_]=$,v[_+1]+=(K-v[_+1])*W,v[_+2]+=(Z-v[_+2])*W,v[_+3]=$*(v[_+3]/F*(1-W)+d.r/600*W)}else v[_]=C,v[_+1]=K,v[_+2]=Z,v[_+3]=C*d.r/600;continue}v[_]+=C,v[_+3]+=C*d.r/600,v[_+1]+=K,v[_+2]+=Z}}}if(g&&e.trail.dirty){let d=e.trail;g.floats(d.w,d.h,d.data),d.dirty=!1}l.floats(y,E,v,!0),h.uniform2fv(a.u.shift,e.shift),h.uniform4fv(a.u.current,e.current),a.draw()}}},{gl:!0,pixels:13e5}),"start");m?ve(r,x,p,!0):p?oe(r,p,(c,R)=>x(R)):x(null)}u(be,"lens");function ye(r,n,t){let i=r.x-n.x,m=r.y-n.y;if(n.r<.39*r.r||i*i+m*m<.24*r.r*r.r){ze(r,n);return}let p=-Math.expm1(-37*t),x=p*n.r**3,c=r.r**3+x,R=x/c;for(let a of["vx","vy","x","y"])r[a]+=R*(n[a]-r[a]);r.r=Math.cbrt(c),n.r*=Math.cbrt(1-p);let o=c/(c+n.r**3);n.x+=i*p*o,n.y+=m*p*o,r.x-=i*p*(1-o),r.y-=m*p*(1-o)}u(ye,"gather");function ze(r,n){let t=r.r**3+n.r**3,i=r.r**3/t;for(let m of["x","y","vx","vy"])r[m]=i*r[m]+(1-i)*n[m];r.r=Math.cbrt(t),n.r=0}u(ze,"fuse");function we(r,n){return n.forEach((t,i)=>Array.isArray(t)?r.addColorStop(...t):r.addColorStop(i/(n.length-1),t)),r}u(we,"paint");var ee=u((r,n,t,i,m,...p)=>we(r.createLinearGradient(n,t,i,m),p),"linear"),se=u((r,n,t,i,...m)=>we(r.createRadialGradient(n,t,0,n,t,i),m),"radial");function te(r,n,t,i,m,p,x=0){r.beginPath(),r.ellipse(n,t,Math.max(.01,i),Math.max(.01,m),x,0,de),r.fillStyle=p,r.fill()}u(te,"oval");function le(r,n,t=r.canvas.width,i=r.canvas.height){r.fillStyle=n,r.fillRect(0,0,t,i)}u(le,"fill");function Ee(r){be(r,n=>{let t=me(62),i=null,m=14,p=0;function x(o,a,s){let l=n.trail,e=o*l.w/n.w,w=a*l.h/n.h,g=Math.max(1,s*l.w/n.w),h=Math.floor(e-g),y=Math.floor(w-g);for(let E=Math.max(0,y);E<l.h&&E<=w+g;E++)for(let v=Math.max(0,h);v<l.w&&v<=e+g;v++){let A=((e-v)/g)**2+((w-E)/g)**2;if(A>1)continue;let d=E*l.w+v;l.data[d]=Math.max(l.data[d],m-2.7*A*A)}p=m,l.dirty=!0}u(x,"streak");function c(o,a,s,l){le(o,ee(o,0,0,0,s,"#061729",[.36,"#1d4056"],[.57,"#632f3a"],[.61,"#112a3e"],"#071023"),a+2,s+2);let e=s*.56,w=t()*a*.32+.38*a;for(let h=-30;h<a;){let y=25+t()*112,E=s*(.14+t()*.21)-Math.abs(h-w)*.095;o.fillStyle=ee(o,h,E,h,e,"#0313279f","#07132db9","#15193815"),o.fillRect(h,E,y,e-E),h+=y+t()*8}o.globalCompositeOperation="screen";function g(h,y,E,v,A){o.globalAlpha=A,te(o,h,y,E*2.54,E*2.54,se(o,h,y,E*2.54,v+"e7",[.28,v+"b3"],[.36,v+"d1"],[.398,v+"96"],[.51,v+"4f"],v+"00"))}u(g,"lamp");for(let h=0;h<62;h++){let y=t()*a;g(y,e-t()**2*s*.47,3+t()*11,h%3?"#9bdefc":"#f8b359",.1+t()*.47)}for(let h=0;h<27;h++){let y=h<10?h/9:t(),E=h%2?1:-1,v=w+E*y*a*.64+(t()-.5)*a*.17,A=e+y*s*(h%3?.14:-.38),d=5+y*38,b=[l,"#ffc98a","#33d1dc","#f73e29","#ff3f43","#e4f7ff"][h%6];g(v,A,d,b,.66+.34*t()),h%3&&g(v+E*d*2.51,A+d*.15,d*.88,b,.66+.3*t()),o.save(),o.translate(v,e+.22*s*y),o.scale(d*1.54,Math.max(1.2,d*6)),o.globalAlpha=.49,te(o,0,.27,1,1,se(o,0,.27,1,b+"da",b+"00"));for(let L=0;L<44;L++){let D=t(),f=(t()-.5)*.83;o.globalAlpha=(1-D)*.31,te(o,f,D,.15+.43*t(),.008+.014*t(),b)}o.restore()}o.globalAlpha=1,o.globalCompositeOperation="source-over"}u(c,"street");function R(o,a,s){n.all.length>740||(i=n.add(o,a,s*.42,{goal:s,vy:7,sx:.9,sy:1.07,mobile:!0,track:a,spacing:s*1.56,phase:t()*6,pin:8+7*t()}))}return u(R,"bead"),{setup(o){i=null;let{w:a,h:s,s:l}=n;m=14,p=0,n.current[3]=m;let e=Math.ceil(a*.38),w=Math.ceil(s*.38);n.trail={w:e,h:w,data:new Float32Array(e*w),dirty:!0},n.image?(ge(o,n.image,0,0,a+1,s+1),o.save(),o.globalCompositeOperation="screen",le(o,ee(o,0,0,0,s,"#17243004",[.53,l.o.farbe+(n.custom?"0c":"28")],"#10192506"),a+1,s+1),o.restore()):c(o,a,s,l.o.farbe);for(let g=0;g<l.o.menge;g++)n.add(a*t(),s*t(),2+t()**3*16,{sy:1+t()*.22});for(let g=0;g<380;g++)n.add(a*t(),s*t(),.8+t()*2)},act(o,a){if(o==="intro"&&(R(.31*n.w,n.h*.12,23),R(.67*n.w,.21*n.h,17),R(.49*n.w,n.h*.39,28),R(.8*n.w,.12*n.h,18)),(o==="key"||o==="start")&&(R(a.x,a.y,23),x(a.x,a.y,25)),o==="move"){let s=a.last.x*n.w,l=a.last.y*n.h,e=Math.ceil(Math.hypot(a.x-s,a.y-l)/11);for(let w=1;w<=e;w++)x(s+(a.x-s)*w/e,l+(a.y-l)*w/e,23)}o==="move"&&(!i||Math.hypot(a.x-i.x,a.y-i.y)>24)&&R(a.x,a.y,10+7*t())},step(o){if(m+=o,m>100){let l=n.trail;for(let e=0;e<l.data.length;e++)l.data[e]=Math.max(0,l.data[e]-84);m-=84,p-=84,l.dirty=!0}n.current[3]=m;let a=!1,s=n.all.length;for(let l=0;l<s;l++){let e=n.all[l];if(e.fade&&(e.r*=Math.exp(-1.13*o),e.r<1.05?e.r=0:a=!0),!e.mobile||!e.r)continue;e.goal&&(e.r+=Math.max(0,e.goal-e.r)*-Math.expm1(-24*o),e.goal-e.r<.15&&(e.goal=0)),e.r>e.pin*1.02?e.sliding=!0:e.r<e.pin*.84&&(e.sliding=!1);let w=e.sliding?N((.72*e.pin/e.r)**2,.035,.61):1,g=n.trail,h=Math.floor(e.x*g.w/n.w),y=Math.floor((e.y+e.r*1.4)*g.h/n.h),E=h<0||h>=g.w||y<0||y>=g.h?0:Math.exp(-.76*Math.max(0,m-g.data[h+g.w*y])),v=(1.15+3.36*w)*(1-.32*E);e.sliding&&e.vy>18&&x(e.x,e.y,e.r*.9),e.vy+=o*(931*(1-w)-v*e.vy);let A=Math.sin(e.phase+e.y*.017)+.43*Math.sin(2.77*e.phase+e.y*.031);if(e.vx+=o*(.86*e.vy*A-8.8*e.vx),e.y+=e.vy*o,e.x+=e.vx*o,e.sy+=(1.12+.45*N(e.vy/364)-e.sy)*o*19,e.sx=1/Math.sqrt(e.sy),e.shear=N(.0019*e.vx,-.16,.16),e.taper=N(e.vy/1240,0,.25),e.y-e.track>Math.max(e.spacing,1.18*e.r*e.sy)&&n.all.length<857){let d=e.r*(.14+t()*.137),b=e.x-e.vx*(e.y-e.track)/Math.max(22,e.vy);n.add(b+(t()-.5)*e.r*.11,e.track,d,{sy:1.43+t()*1.79,fade:!0,taper:.17,shear:e.shear}),e.track=e.y-e.r*e.sy*.78,e.spacing=e.r*(.91+t()*.7),e.r=Math.cbrt(Math.max(.01,e.r**3-d**3))}for(let d=0;d<s;d++){let b=n.all[d];if(b===e||!b.r)continue;let L=b.x-e.x,D=b.y-e.y;if(!(Math.abs(L)>e.r+b.r||Math.abs(D)>e.r*e.sy+b.r)&&L*L+(D/e.sy)**2<.73*(e.r+b.r)**2){let f=N(L*b.r/e.r,-24,24);ye(e,b,o),e.vx+=1.83*f,e.pin=Math.max(7,e.pin-.35)}}e.y>n.h+e.r*2&&(e.r=0),!e.goal&&!e.sliding&&e.vy<1.1&&(e.mobile=!1,e.vx=e.vy=0),e.r&&e.mobile&&(a=!0)}return n.all=n.all.filter(l=>l.r>.3),a||m-p<6.5}}},{strength:.37,shadow:2.3,picture:!0,background:"nacht.webp"})}u(Ee,"mount");var Se=Object.freeze({menge:80,farbe:"#f58039"}),q={id:"fensterregen",gruppe:"wasser",name:"Fensterregen",bild:"Regentropfen bündeln das Nachtlicht und fliessen zu Rinnsalen zusammen.",tasten:"Die Pfeile versetzen den Ausgangspunkt, die Leertaste lässt den nächsten Tropfen laufen."},ce=new WeakMap;function at(r,n={},t="embed"){let i=typeof r=="string"?document.querySelector(r):r;if(!(i instanceof Element))throw new TypeError("Für die Szene fehlt der Zielcontainer.");ce.get(i)?.destroy();let m=u(k=>new URL(k,import.meta.url).href,"url"),p=window.matchMedia("(prefers-reduced-motion: reduce)"),x={get matches(){return p.matches||w.ruhig===!0}},c=t!=="card"&&["schrift","wechsel","wasser","physik","material","produkt"].includes(q.gruppe),R=q.gruppe==="film"&&!["card","hero"].includes(t),o=document.createElement("div"),a=document.createElement("div"),s=i.querySelector(":scope > img[data-startbild]")||new Image,l=[],e={intro:Q,destroy:ae,update:ne,scroll(k){if(h||x.matches)return;let T=Math.max(0,Math.min(1,Number(k)||0));if(!g||e.state!=="aktiv"){A=T;return}A=null,g.el.dispatchEvent(new CustomEvent("fx-scroll",{detail:{p:T}}))},get element(){return g?.el},get ready(){return L},get options(){return{...w}},get state(){return o.dataset.zustand}},w={...Se,...n},g=null,h=!1,y=!1,E=!1,v=null,A=null,d,b,L;ce.set(i,e),o.dataset.szene=q.id,o.dataset.zustand="wartet",o.style.cssText="display:block;isolation:isolate;box-sizing:border-box;position:relative;width:100%;margin:0;padding:0;border:none",a.style.cssText="box-sizing:border-box;display:block;width:100%;overflow:hidden;border-radius:inherit",s.alt=q.bild,s.style.cssText="position:absolute;display:block;inset:0;width:100%;height:100%;object-fit:var(--fx-fit,contain);background:var(--fx-bg,#071b1c);pointer-events:none",s.decoding="async",i.hasAttribute("data-standbild")||(s.src=m("vorschaubild.webp"),a.append(s)),o.append(a),i.append(o);function f(){let k=R&&!x.matches&&!y,T="var(--buehne, clamp(12rem, 56.25vw, 68svh))";o.style.height=k?"calc("+T+" + "+Math.max(.1,Number(w.weg)||1)*100+"svh)":R?"auto":"100%",o.style.minHeight=R?"":"var(--mindesthoehe, 0px)",a.style.position=k?"sticky":"relative",a.style.top=k?"var(--oben, 1rem)":"0px",a.style.height=R?T:"100%",!R&&a.offsetHeight<2&&(a.style.height=T)}u(f,"layout");function M(){L=new Promise(k=>{b=k})}u(M,"wait");function z(k){o.dataset.zustand=k,s.style.visibility="";let T=g;g=null,T?.close()}u(z,"pause");function I(){if(!(h||y)){if(x.matches&&!c){z("ruhig"),v=null,b(!1);return}if(!E||document.hidden){g&&(z("pausiert"),b(!1));return}g||re()}}u(I,"evaluate");function re(){o.dataset.zustand==="pausiert"&&M();let k=x.matches;o.dataset.zustand="lädt";let T=document.createElement("div");T.style.cssText="position:relative;overflow:hidden;isolation:isolate;display:block;box-sizing:border-box;width:100%;height:100%;margin:0;padding:0;opacity:0;touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent;outline-offset:-4px",t!=="card"?(T.tabIndex=k&&q.gruppe!=="wechsel"?-1:0,T.setAttribute("role","group"),T.setAttribute("aria-label",q.name+". "+q.tasten)):(T.setAttribute("aria-hidden","true"),T.style.pointerEvents="none"),a.append(T);let j=new AbortController,S=j.signal,H=new Set,V=[],_=new Map,C=0,K=!1;g={el:T,close:Z};function Z(){if(!S.aborted){j.abort(),cancelAnimationFrame(C),H.clear(),_.clear();for(let P of V.reverse())try{P()}catch(U){console.warn(q.name,U)}V.length=0,T.remove()}}u(Z,"close");function F(P){typeof P=="function"&&(S.aborted?P():V.push(P))}u(F,"cleanup");function X(P,U,B,G){S.aborted||(P.addEventListener(U,B,G),F(()=>P.removeEventListener(U,B,G)))}u(X,"on");function W(P){let U="",B=u(()=>{if(S.aborted)return;let G=T.clientWidth,J=T.clientHeight,ue=Math.min(Math.max(1,Number(w.aufnahmeSkala)||devicePixelRatio||1),2),fe=G+"/"+J+"/"+ue;if(!(G<1||J<1||U===fe)){U=fe;try{P(G,J,ue)}catch(Te){Y(Te)}}},"resize");if(typeof ResizeObserver=="function"){let G=new ResizeObserver(B);G.observe(T),F(()=>G.disconnect())}X(window,"resize",B,{passive:!0}),B()}u(W,"size");function $(P){S.aborted||k||(_.has(P)||_.set(P,performance.now()),H.add(P),C||(C=requestAnimationFrame(Me)))}u($,"frame");function Me(P){if(C=0,S.aborted||!E||document.hidden)return;let U=Array.from(H);H.clear();for(let B of U){if(S.aborted)break;let G=Math.min(.05,Math.max(0,(P-_.get(B))/1e3));try{B(G,P)&&!S.aborted?(_.set(B,P),$(B)):_.delete(B)}catch(J){Y(J)}}}u(Me,"step");function ke(){S.aborted||K||(K=!0,o.dataset.zustand=k?"ruhig":"aktiv",T.style.opacity="1",s.style.visibility="hidden",b(!0),queueMicrotask(()=>{!S.aborted&&A!==null&&e.scroll(A),!S.aborted&&v&&Q(v)}))}u(ke,"ready");function Y(P){S.aborted||(P&&console.warn(q.name,P),y=!0,w.foto&&/^(blob:|data:image\/|https?:|\.\/)/.test(w.foto)&&(s.src=m(w.foto),s.style.objectFit="cover"),z("standbild"),f(),b(!1))}u(Y,"fail");async function Re(){let P={el:T,o:w,on:X,size:W,frame:$,cleanup:F,signal:S,url:m,ready:ke,fail:Y,mode:t,track:o,stage:a,pinned:R,reduced:k},U=Ie(q.gruppe==="wasser"?"wasser":q.gruppe==="physik"?"physik":"studio",S);if(!U){Y();return}F(U.release),X(U.canvas,"webglcontextlost",()=>Y()),P.gpu=U,S.aborted||F(await Ee(P))}u(Re,"create"),Re().catch(Y)}u(re,"start");function Q(k={x:.53,y:.46}){if(!(h||y||x.matches)){if(!g||e.state!=="aktiv"){v=k;return}v=null,g.el.dispatchEvent(new CustomEvent("fx-intro",{detail:k}))}}u(Q,"intro");function ne(k={}){return h||(b(!1),z("wartet"),w={...w,...k},y=!1,M(),f(),I()),e}u(ne,"update");function ae(){if(!h){h=!0,b(!1),d?.disconnect();for(let k of l)k();z("beendet"),o.remove(),ce.delete(i)}}u(ae,"destroy");function O(){h||(b(!1),z("wartet"),v=null,y=!1,M(),f(),I())}if(u(O,"accessibility"),M(),f(),document.addEventListener("visibilitychange",I),l.push(()=>document.removeEventListener("visibilitychange",I)),p.addEventListener?(p.addEventListener("change",O),l.push(()=>p.removeEventListener("change",O))):(p.addListener(O),l.push(()=>p.removeListener(O))),"IntersectionObserver"in window)d=new IntersectionObserver(k=>{E=k[k.length-1].isIntersecting,I()}),d.observe(a);else{let k=u(()=>{let T=a.getBoundingClientRect();E=T.bottom>0&&T.top<innerHeight&&T.right>0&&T.left<innerWidth,I()},"visibility");window.addEventListener("scroll",k,{passive:!0}),l.push(()=>window.removeEventListener("scroll",k)),k()}return I(),e}u(at,"init");function Ie(r,n){if(n.aborted)return null;let t=Symbol.for("fschrx.webgl2.2"),i=document[t]??=new Set,m=r!=="wasser";function p(s,l=!1){i.delete(s)&&(clearTimeout(s.timer),s.canvas.removeEventListener("webglcontextlost",s.verlust),!l&&!s.gl.isContextLost()&&s.gl.getExtension("WEBGL_lose_context")?.loseContext())}u(p,"weg");let x;for(let s of i)if(!s.vergeben){if(s.gl.isContextLost()){p(s,!0);continue}if(s.typ===r){x=s;break}}if(!x){if(i.size>=8){let e=Array.from(i).find(w=>!w.vergeben);if(e)p(e);else return null}let s=document.createElement("canvas"),l=s.getContext("webgl2",{preserveDrawingBuffer:!0,antialias:m,alpha:!1,depth:m,stencil:!1,powerPreference:"low-power",premultipliedAlpha:!m});if(!l)return null;x={typ:r,canvas:s,gl:l,vergeben:!1,timer:0},x.verlust=()=>p(x,!0),s.addEventListener("webglcontextlost",x.verlust),i.add(x)}clearTimeout(x.timer),x.vergeben=!0;let{gl:c,canvas:R}=x,o=!1;function a(){if(!o){if(o=!0,R.remove(),x.vergeben=!1,c.isContextLost()){p(x,!0);return}c.bindVertexArray(null),c.useProgram(null),c.bindFramebuffer(c.FRAMEBUFFER,null),c.bindRenderbuffer(c.RENDERBUFFER,null),c.bindBuffer(c.ARRAY_BUFFER,null),c.bindBuffer(c.ELEMENT_ARRAY_BUFFER,null),c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,null),c.bindTexture(c.TEXTURE_CUBE_MAP,null),c.pixelStorei(c.UNPACK_FLIP_Y_WEBGL,!1),c.pixelStorei(c.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),c.pixelStorei(c.UNPACK_ALIGNMENT,4),c.pixelStorei(c.UNPACK_COLORSPACE_CONVERSION_WEBGL,c.BROWSER_DEFAULT_WEBGL),c.disable(c.CULL_FACE),c.disable(c.SCISSOR_TEST),c.disable(c.BLEND),c.disable(c.DEPTH_TEST),c.depthMask(!0),c.depthFunc(c.LESS),c.colorMask(!0,!0,!0,!0),c.clearColor(0,0,0,0),c.clearDepth(1),R.width=R.height=1,c.viewport(0,0,1,1);for(let s of Array.from(R.attributes))["width","height"].includes(s.name)||R.removeAttribute(s.name);document.hidden||Array.from(i).filter(s=>!s.vergeben&&s.typ===r).length>3?p(x):x.timer=setTimeout(()=>{x.vergeben||p(x)},12e3)}}return u(a,"release"),{canvas:R,gl:c,release:a}}u(Ie,"ausleihen");export{at as init,Se as options};
