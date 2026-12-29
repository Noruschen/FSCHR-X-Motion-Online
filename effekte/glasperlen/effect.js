var Re=Object.defineProperty;var p=(e,n)=>Re(e,"name",{value:n,configurable:!0});var C=p((e,n=0,t=1)=>Math.min(t,Math.max(n,e)),"clamp"),Q=2*Math.PI;function se(e=25){return()=>(e=Math.imul(e,1664525)+1013904223>>>0)/4294967296}p(se,"random");function me(e,n){let t=document.createElement("canvas");return t.width=e,t.height=n,t.getContext("2d")}p(me,"sheet");function pe(e,n,t={}){let{el:i,on:a,cleanup:x,frame:s,signal:o,size:b,mode:f}=e,h=e.gpu?.canvas||document.createElement("canvas");h.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none",h.setAttribute("aria-hidden","true");let d=e.gpu?.gl||t.gl&&h.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:"low-power"});if(t.gl&&!d){e.fail();return}i.append(h),d&&(a(h,"webglcontextlost",()=>{o.aborted||e.fail()}),e.gpu||x(()=>{d.isContextLost()||d.getExtension("WEBGL_lose_context")?.loseContext()}));let c={ctx:e,canvas:h,gl:d,c:d?null:h.getContext("2d"),o:e.o,w:0,h:0,d:1,t:0,age:100,mode:f},l,v=!1,g=null,y=null,r={x:.52,y:.47},T=t.hz||120,w=0,k=p(u=>{if(o.aborted||!v)return!1;w+=Math.max(0,u)*T;let E=!0;for(;w>=1-1e-9;)if(c.t+=1/T,c.age+=1/T,w--,E=l.step(1/T),!E){w=0;break}return l.draw(),!!E},"tick"),m=p((u,E)=>{v&&(c.age=0,l.act(u,E),s(k))},"act");try{l=n(c)}catch(u){console.error(u),e.fail();return}b((u,E,z)=>{if(u<2||E<2||o.aborted)return;let L=Math.min(z,f==="card"?1.4:2,Math.sqrt((t.pixels||165e4)/(u*E)));c.w=u,c.h=E,c.d=L,h.width=Math.round(u*L),h.height=Math.round(E*L),d?d.viewport(0,0,h.width,h.height):c.c.setTransform(L,0,0,L,0,0),l.resize(),l.draw(),v||(v=!0,e.ready())});let M=p(u=>{let E=i.getBoundingClientRect();return{x:C((u.clientX-E.left)/E.width),y:C((u.clientY-E.top)/E.height),time:u.timeStamp}},"point");if(e.reduced){i.tabIndex=-1,i.style.touchAction="auto";return}if(a(i,"fx-intro",u=>{g===null&&m("intro",{x:u.detail?.x??.5,y:u.detail?.y??.45})}),f==="card")return;a(i,"pointerdown",u=>{if(!(g!==null||u.button!==0)){if(g=u.pointerId,y=r=M(u),i.hasPointerCapture&&!i.hasPointerCapture(g))try{i.setPointerCapture(g)}catch{}m("start",y)}}),a(i,"pointermove",u=>{if(g!==u.pointerId&&(!t.hover||u.pointerType!=="mouse"||g!==null))return;let E=M(u);y&&Math.hypot((E.x-y.x)*c.w,(E.y-y.y)*c.h)<1.7||(m(g===null?"hover":"move",{...E,last:y}),y=r=E)});let A=p(u=>{if(u.pointerId!==g)return;let E=u.type!=="pointerup";if(!E){let z=M(u);Math.hypot((z.x-y.x)*c.w,(z.y-y.y)*c.h)>1.7&&(m("move",{...z,last:y}),y=r=z)}g=null,m("end",{...y,last:y,cancel:E}),y=null},"end");for(let u of["pointerup","pointercancel","lostpointercapture"])a(i,u,A);let S=p(()=>{g!==null&&A({pointerId:g,type:"pointercancel"})},"stop");a(window,"blur",S),a(i,"pointerleave",()=>{g===null&&(y=null)}),a(i,"keydown",u=>{if(u.key==="Escape"&&S(),u.altKey||u.ctrlKey||u.metaKey||g!==null)return;let E=+(u.key==="ArrowRight")-+(u.key==="ArrowLeft"),z=+(u.key==="ArrowDown")-+(u.key==="ArrowUp");if(!E&&!z&&u.key!==" "&&u.key!=="Enter"||(u.preventDefault(),u.repeat&&!E&&!z))return;let L=r;r={x:C(r.x+.072*E,.06,.94),y:C(r.y+.085*z,.06,.94)},m("key",{...r,last:L,dx:E,dy:z})})}p(pe,"atelier");function ve(e,n,t=e.o.bild,i=!1){let a;if(typeof e.o.foto=="string"&&e.o.foto.trim())try{let s=new URL(e.url(e.o.foto));(/^data:image\/(?:png|jpeg|webp|avif|gif);base64,/i.test(s.href)||["blob:","http:","https:"].includes(s.protocol)&&s.origin===location.origin)&&(a=s.href)}catch{}if(!a&&!t){n(null,!1);return}let x=new Image;x.onload=()=>{e.signal.aborted||n(x,!!a)},x.onerror=()=>{if(!e.signal.aborted){if(!a){i?n(null,!1):e.fail();return}a=null,t?x.src=e.url(t):n(null,!1)}},e.cleanup(()=>{x.onload=x.onerror=null,x.removeAttribute("src")}),x.src=a||e.url(t)}p(ve,"photo");function ge(e,n,t,i,a,x){let s=Math.max(a/n.naturalWidth,x/n.naturalHeight),o=a/s,b=x/s;e.drawImage(n,(n.naturalWidth-o)*.5,(n.naturalHeight-b)*.5,o,b,t,i,a,x)}p(ge,"cover");var Ae=`#version 300 es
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
}`;function xe(e,n){let{gl:t}=e,i=t.createProgram();e.ctx.cleanup(()=>t.deleteProgram(i));function a(h,d){let c=t.createShader(h);if(t.shaderSource(c,d),t.compileShader(c),!t.getShaderParameter(c,t.COMPILE_STATUS)){let l=t.getShaderInfoLog(c);throw t.deleteShader(c),Error(l)}t.attachShader(i,c),t.deleteShader(c)}if(p(a,"use"),a(t.VERTEX_SHADER,Ae),a(t.FRAGMENT_SHADER,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
out vec4 color;
uniform vec2 dim;
uniform float t;
uniform vec3 paint;
${Pe}
${n}`),t.linkProgram(i),!t.getProgramParameter(i,t.LINK_STATUS))throw Error(t.getProgramInfoLog(i));t.useProgram(i);let x={};for(let h=0;h<t.getProgramParameter(i,t.ACTIVE_UNIFORMS);h++){let d=t.getActiveUniform(i,h).name.replace(/\[0\]$/,"");x[d]=t.getUniformLocation(i,d)}let s=0,o=[],b=p((h,d=!1)=>{let c=t.createTexture(),l=s++,v=0,g=0,y=0;o.push(c);function r(){t.activeTexture(t.TEXTURE0+l),t.bindTexture(t.TEXTURE_2D,c)}return p(r,"bind"),r(),t.uniform1i(x[h],l),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,d?t.MIRRORED_REPEAT:t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,d?t.MIRRORED_REPEAT:t.CLAMP_TO_EDGE),{image(T,w=!1){r(),v=g=y=0,t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,T),w&&(t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR))},floats(T,w,k,m=!1){r();let M=m?t.RGBA:t.RED;T===v&&w===g&&y===M?t.texSubImage2D(t.TEXTURE_2D,0,0,0,T,w,M,t.FLOAT,k):(t.texImage2D(t.TEXTURE_2D,0,m?t.RGBA16F:t.R16F,T,w,0,M,t.FLOAT,k),v=T,g=w,y=M)}}},"texture");return e.ctx.cleanup(()=>{for(let h of o)t.deleteTexture(h)}),{texture:b,u:x,draw:p((h=e.t)=>{t.uniform2f(x.dim,e.w,e.h),t.uniform1f(x.t,h),t.drawArrays(t.TRIANGLES,0,3)},"draw")}}p(xe,"program");function le(e,n,t){if(Array.isArray(n)){let x=n.map(s=>new Promise(o=>le(e,s,(b,f)=>o(f))));Promise.all(x).then(s=>{e.signal.aborted||t(e,...s)}).catch(s=>e.fail(s));return}let i=new Image;function a(x){if(i.onload=i.onerror=null,!e.signal.aborted)try{t(e,x)}catch(s){e.fail(s)}}p(a,"finish"),i.onload=()=>a(i),i.onerror=()=>a(null),e.cleanup(()=>{i.onload=i.onerror=null,i.removeAttribute("src")}),i.src=e.url(n)}p(le,"stock");var ce=`
uniform sampler2D materialPhoto;
uniform bool hasPhoto;
`,Ne=ce+`
vec3 panorama(vec3 d,float level){
  d=normalize(d);
  vec2 at=vec2(.5+atan(d.x,d.z)*.159154943,.5-asin(clamp(d.y,-1.,1.))*.318309886);
  vec3 sampleA=textureLod(materialPhoto,at,level).rgb;
  float seam=min(at.x,1.-at.x);
  if(seam>.034)return sampleA;
  vec3 sampleB=textureLod(materialPhoto,vec2(1.-at.x,at.y),level).rgb;
  return mix(.5*(sampleA+sampleB),sampleA,smoothstep(.0,.034,seam));
}
`,Be=ce+`
// Der Blick in die Baumkronen ist eine Aufnahme nach oben. Eine
// Projektion auf die obere Halbkugel vermeidet eine Naht im Zenit.
vec3 canopyLight(vec3 d,float level){
  d=normalize(d);
  vec2 at=.5+vec2(.57,.83)*d.xz;
  vec2 size=vec2(textureSize(materialPhoto,0));
  float footprint=max(length(dFdx(at)*size),length(dFdy(at)*size));
  return textureLod(materialPhoto,at,max(level,log2(max(1.,footprint)))).rgb;
}
`,Ge=ce+`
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
`;var Le=`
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
}`;function be(e,n,{strength:t,shadow:i=5,picture:a=!1,background:x=null}){let s=p((o,b=!1)=>pe(e,f=>{let h=xe(f,Le),d=h.texture("plate",!0),c=h.texture("surface"),l={s:f,image:o,custom:b,w:0,h:0,all:[],shift:[0,0],current:[0,0,0,0],add(m,M,A,S={}){let u={x:m,y:M,r:A,vx:0,vy:0,...S};return this.all.push(u),u}},v=n(l),g=i>0&&i<3?h.texture("wet"):null,{gl:y}=f;y.uniform1f(h.u.strength,t),y.uniform1f(h.u.form,i);let r,T,w,k;return{resize(){let m=Math.min(f.w,f.h)/600;l.w=f.w/m,l.h=f.h/m,l.all=[];let M=C(f.d*m,.6,1.8),A=me(Math.round(l.w*M),Math.round(l.h*M));A.scale(M,M),v.setup(A),d.image(A.canvas,!0),k=Math.min(C(f.d*m,.59,.82),Math.sqrt(462e3/(l.w*l.h))),r=Math.round(l.w*k),T=Math.round(l.h*k),w=new Float32Array(r*T*4)},act(m,M){v.act(m,{...M,x:M.x*l.w,y:M.y*l.h})},step(m){return v.step(m)},draw(){w.fill(0);for(let m of l.all){let M=(m.drawX??m.x)*k-.5,A=(m.drawY??m.y)*k-.5;if(m.r<=.2)continue;let S=m.r*k*(m.sx||1),u=m.r*k*(m.sy||1),E=m.shear||0,z=m.taper||0,L=1.95*(S+Math.abs(E)*u),q=Math.max(0,Math.floor(M-L)),K=Math.min(r-1,M+L),te=Math.max(0,Math.floor(A-1.95*u)),Z=Math.min(T-1,A+1.95*u);for(let N=te;N<=Z;N++){let R=(N-A)/u,P=R*R,V=S*(1+R*z);for(let D=q;D<=K;D++){let j=D-M-E*(N-A),$=(j/V)**2+P;if($>2.78)continue;let I=(N*r+D)*4,U=.938*Math.exp(-1.36*$),Y=5.44*U*j/(V*V),re=5.44*U*R/u-(E+j*S*z/(u*V))*Y;if(i===0||i>6){let B=w[I],O=i===0?0:(m.neck||0)*.28;if(B-U>=O)continue;if(O>0&&B>0&&Math.abs(U-B)<O){let H=.5+.5*(U-B)/O,ne=B+(U-B)*H+O*H*(1-H);w[I]=ne,w[I+1]+=(Y-w[I+1])*H,w[I+2]+=(re-w[I+2])*H,w[I+3]=ne*(w[I+3]/B*(1-H)+m.r/600*H)}else w[I]=U,w[I+1]=Y,w[I+2]=re,w[I+3]=U*m.r/600;continue}w[I]+=U,w[I+3]+=U*m.r/600,w[I+1]+=Y,w[I+2]+=re}}}if(g&&l.trail.dirty){let m=l.trail;g.floats(m.w,m.h,m.data),m.dirty=!1}c.floats(r,T,w,!0),y.uniform2fv(h.u.shift,l.shift),y.uniform4fv(h.u.current,l.current),h.draw()}}},{gl:!0,pixels:13e5}),"start");a?ve(e,s,x,!0):x?le(e,x,(o,b)=>s(b)):s(null)}p(be,"lens");function ye(e,n){return n.forEach((t,i)=>Array.isArray(t)?e.addColorStop(...t):e.addColorStop(i/(n.length-1),t)),e}p(ye,"paint");var ee=p((e,n,t,i,a,...x)=>ye(e.createLinearGradient(n,t,i,a),x),"linear"),oe=p((e,n,t,i,...a)=>ye(e.createRadialGradient(n,t,0,n,t,i),a),"radial");function ie(e,n,t,i,a,x,s=0){e.beginPath(),e.ellipse(n,t,Math.max(.01,i),Math.max(.01,a),s,0,Q),e.fillStyle=x,e.fill()}p(ie,"oval");function ue(e,n,t=e.canvas.width,i=e.canvas.height){e.fillStyle=n,e.fillRect(0,0,t,i)}p(ue,"fill");function ze(e,n,t,i){let a=se(52);ue(e,ee(e,n*.3,0,n*.65,t,"#88d4c6",i,"#02141b"),n+2,t+2);for(let s=0;s<57;s++){let o=n*(a()*1.35-.1),b=a()*.42+.55;e.beginPath(),e.moveTo(o,0),e.lineTo(o+44*a(),0),e.lineTo(o-t*.44,t*b),e.lineTo(o-t*.55,t*b),e.closePath(),e.fillStyle=ee(e,0,0,0,t*b,"#a9efd70f","#9dd7d500"),e.fill()}for(let s=0;s<180;s++){let o=n*a(),b=t*a(),f=1+a()*6;e.fillStyle="#81d9d208",e.fillRect(o,b,f,1.3)}for(let s=0;s<450;s++){let o=n*a(),b=t*a(),f=1+a()**4*9;ie(e,o,b,f,f,oe(e,o,b,f,"#c1e8ce61","#b5e9d100"))}for(let s=0;s<92;s++){let o=n*a(),b=t*1.06,f=t*(.09+a()*.59)*(.36+1.49*Math.abs(o/n-.5));e.save(),e.translate(o,b),e.rotate((a()-.58)*.72);let h=7+a()*22;e.beginPath(),e.moveTo(0,0),e.bezierCurveTo(-h,-f*.45,h*1.51,-f*.69,-3,-f),e.bezierCurveTo(h*2.69,-f*.57,h*.3,-f*.47,h,0),e.closePath(),e.fillStyle=ee(e,0,0,h,-f,"#041912",s<79?"#2f76596e":"#3f763aa8"),e.fill(),e.strokeStyle=s%2?"#daed7e27":"#0d271c45",e.lineWidth=.92,e.beginPath(),e.moveTo(h*.5,0),e.bezierCurveTo(-h*.52,-f*.43,h*1.82,-f*.62,-3,-f),e.stroke(),e.restore()}let x=p((s,o,b)=>{ie(e,s,o,b,b,oe(e,s-b*.27,o-b*.34,1.29*b,"#d3fbf6a9","#75bad551","#061f236c","#9ae9d8db")),ie(e,s-b*.42,o-b*.54,b*.31,b*.19,"#ecfffcce",-.49)},"bud");for(let s=0;s<15;s++){let o=s%2===0?1:-1,b=s%4*.28,f=o>0?a()*n*.31:n*(1-.26*a()),h=t*(.11+a()*.41),d=[f,t],c=9+Math.floor(a()*7),l=a()*Q,v=(a()-.36)*.42;e.save(),e.globalAlpha=.44+.54*b;for(let g=1;g<=c;g++){let y=g/c,r=f+o*(v*h*y+27*Math.sin(y*4.7+l)),T=t-h*y,w=Math.atan2(T-d[1],r-d[0]);e.beginPath(),e.moveTo(...d),e.lineTo(r,T),e.strokeStyle="#416743",e.lineWidth=4.7-3.5*y,e.stroke(),e.beginPath(),e.moveTo(d[0]-1,d[1]),e.lineTo(r-.7,T),e.strokeStyle="#9aba5c9e",e.lineWidth=1.47-y,e.stroke();for(let k of[-1,1]){if(y<.37&&a()<.46)continue;let m=(13+17*a())*(1.32-.47*y),M=w+k*(1.64-y+a()*.53),A=(.29+.35*a())*m,S=(a()-.5)*.79*m;e.save(),e.translate(r,T),e.rotate(M);let u=ee(e,0,A,0,-A,"#061d1b","#284e28","#75a54d","#234e2c");e.beginPath(),e.moveTo(0,0),e.bezierCurveTo(m*.69,-A,m*1.57,S-A*1.05,m*2,S),e.bezierCurveTo(m*1.54,S+A*.7,m*.82,A*.86,0,0),e.fillStyle=u,e.fill(),e.beginPath(),e.moveTo(0,0),e.bezierCurveTo(.7*m,0,m*1.4,S-.9,m*2,S),e.strokeStyle="#b9d87382",e.lineWidth=.46+a()*.66,e.stroke(),a()>.906&&x(m*1.86,S-.04*A,1.86+3.47*a()),e.restore()}d=[r,T]}e.restore()}for(let s=0;s<112;s++){let o=a()*n,b=t*(.946+a()*.044)+s*.42,f=9+a()**2*63;e.save(),e.translate(o,b),e.rotate((a()-.5)*.94);let h=.48+.44*a(),d=6+Math.floor(5*a());e.scale(1,h);let c=[];for(let l=0;l<d;l++){let v=l*Q/d,g=f*(.68+.46*a());c.push([g*Math.cos(v),g*Math.sin(v)])}e.beginPath();for(let l=0;l<=d;l++){let[v,g]=c[l%d],[y,r]=c[(l+1)%d];l?e.quadraticCurveTo(v,g,(v+y)*.5,(g+r)*.5):e.moveTo((v+y)*.5,(g+r)*.5)}e.fillStyle=oe(e,-f*.36,-f*.81,f*1.77,a()>.6?"#6c8262":"#416b5e","#132f2e","#051817","#021214"),e.fill(),e.clip();for(let l=0;l<f*1.56;l++){let v=f*(2*a()-1),g=f*(a()*1.76-1);e.fillStyle=a()>.61?"#91ada127":"#06131139",e.fillRect(v,g,1+a()*3,.8+a()*3)}e.restore()}}p(ze,"garden");function we(e){be(e,n=>{let t=se(578),i=null,a=0,x=0,s=0,o=.5,b=0,f=p((c,l,v,g=!0)=>{v*=n.s.o.groesse,n.add(c,l,g?Math.max(.8,v*.16):v,{target:v,vy:-5-19*t(),vx:(t()-.5)*27,phase:t()*Q,sx:1,sy:1,shear:0,taper:0,shape:0,rate:0})},"bubble"),h=p((c,l,v)=>c.r*Math.hypot(l*c.sx,(v+c.shear*l)*c.sy),"extent");function d(c,l){let v=n.all;for(let g=0;g<c;g++)for(let y=0;y<v.length;y++){let r=v[y];for(let w=0;w<y;w++){let k=v[w],m=k.x-r.x,M=k.y-r.y,A=r.r+k.r;if(Math.abs(m)>A*1.34||Math.abs(M)>A*2.72)continue;if(!g&&l&&Math.abs(M)>A){let te=M<0?k:r,Z=M<0?r:k,N=C(1-Math.abs(m)/A)*C(1-Math.abs(M)/(2.72*A));Z.vy+=Math.min(0,te.vy)*N*l*.52,Z.vx+=Math.sign(-M)*m*N*l*2.5}if(Math.abs(M)>A*1.17)continue;let S=Math.hypot(m,M),u=S?m/S:1,E=S?M/S:0,z=h(r,u,E)+h(k,u,E)+1.05-S;if(z<=0)continue;let L=k.r**3/(r.r**3+k.r**3),q=l?1.36*Math.max(0,u*(r.vx-k.vx)+E*(r.vy-k.vy)):0;r.x-=u*z*L,r.y-=E*z*L,k.x+=u*z*(1-L),k.y+=E*z*(1-L),r.vx-=u*q*L,r.vy-=E*q*L,k.vx+=u*q*(1-L),k.vy+=E*q*(1-L);let K=C(q*.011,0,1.9)*(E*E-u*u);r.rate+=K*L,k.rate+=K*(1-L)}let T=h(r,1,0);(r.x<T||r.x>n.w-T)&&(r.x=C(r.x,T,n.w-T),r.vx*=-.34)}}return p(d,"contact"),{setup(c){n.image?(ge(c,n.image,0,0,n.w,n.h),ue(c,ee(c,0,0,0,n.h,"#6ed9ee0c",n.s.o.farbe+"54"),n.w,n.h)):ze(c,n.w,n.h,n.s.o.farbe),i=null,a=0;for(let l=0;l<18;l++)f(n.w*(.22+.52*t()),n.h*(.15+.76*t()),4+32*t()**2,!1);f(n.w*.39,n.h*.52,55,!1),f(n.w*.63,n.h*.34,38,!1),d(8,0)},act(c,l){c==="intro"&&(i={x:n.w*.495,y:n.h*.84,t:1.44}),(c==="start"||c==="key")&&(i={x:l.x,y:Math.max(55,l.y),t:.49},n.all.length<90&&f(l.x,l.y,33+t()*13),a=.08);let v=n.all.at(-1);c==="move"&&n.all.length<80&&(!v||Math.hypot(l.x-v.x,l.y-v.y)>15)&&f(l.x,l.y,5+t()*13),c==="end"&&l.cancel&&(i=null)},step(c){i&&(n.all.length<100&&(a-=c)<0&&(f(i.x+t()*31-15,i.y,6+t()**2*37),a=.062+t()*.12),(i.t-=c)<0&&(i=null));let l=n.all,v=0,g=0;for(let r of l){r.r+=(r.target-r.r)*-Math.expm1(-c*23);let T=C((r.r-5)/32),w=Math.abs(r.vy);r.original===void 0&&(r.original=r.target,r.depth=r.y),r.target=r.original*(1+.135*C((r.depth-r.y)/n.h));let k=r.r*r.r*w*C(r.y/n.h+.18);v+=k,g+=r.x*k;let m=-854-r.vy*w/(24+2.21*r.r);r.vy+=m*c,r.phase+=c*(3.8+61/(13+r.r)),r.vx+=c*(174*T*Math.cos(r.phase)-r.vx*(2.91-T)),r.y+=r.vy*c,r.x+=r.vx*c,r.rate+=c*((.142*T*C(w/196)+.041*T*Math.sin(r.phase*2)-r.shape)*189-8.86*r.rate),r.shape=C(r.shape+r.rate*c,-.074,.25),r.sx=1+r.shape,r.sy=1/r.sx,r.shear=-C(r.vx*.003,-.2,.2)*T,r.taper=-T*.195*C(w/197)}d(3,c),n.all=n.all.filter(r=>r.y>-2*r.r);let y=C(v/26e5);return v>.1&&(o+=(g/v/n.w-o)*-Math.expm1(-c*5.2)),s+=c*(27*(y*.028-x)-5.2*s),x+=s*c,b+=c*y*2.6,n.current=[o,s*.48,x,b],!!i||n.all.length>0||Math.abs(s)+Math.abs(x)>19e-5}}},{strength:.33,shadow:0,picture:!0,background:"wasserpflanzen.webp"})}p(we,"mount");var _e=Object.freeze({groesse:1,farbe:"#085463"}),X={id:"glasperlen",gruppe:"wasser",name:"Glasperlen",bild:"Luftblasen lösen sich vom Grund und spiegeln einen Unterwassergarten.",tasten:"Die Pfeile verlegen die Luftquelle, die Leertaste setzt eine neue Gruppe frei."},fe=new WeakMap;function nt(e,n={},t="embed"){let i=typeof e=="string"?document.querySelector(e):e;if(!(i instanceof Element))throw new TypeError("Für die Szene fehlt der Zielcontainer.");fe.get(i)?.destroy();let a=p(R=>new URL(R,import.meta.url).href,"url"),x=window.matchMedia("(prefers-reduced-motion: reduce)"),s={get matches(){return x.matches||v.ruhig===!0}},o=t!=="card"&&["schrift","wechsel","wasser","physik","material","produkt"].includes(X.gruppe),b=X.gruppe==="film"&&!["card","hero"].includes(t),f=document.createElement("div"),h=document.createElement("div"),d=i.querySelector(":scope > img[data-startbild]")||new Image,c=[],l={intro:K,destroy:Z,update:te,scroll(R){if(y||s.matches)return;let P=Math.max(0,Math.min(1,Number(R)||0));if(!g||l.state!=="aktiv"){k=P;return}k=null,g.el.dispatchEvent(new CustomEvent("fx-scroll",{detail:{p:P}}))},get element(){return g?.el},get ready(){return A},get options(){return{...v}},get state(){return f.dataset.zustand}},v={..._e,...n},g=null,y=!1,r=!1,T=!1,w=null,k=null,m,M,A;fe.set(i,l),f.dataset.szene=X.id,f.dataset.zustand="wartet",f.style.cssText="display:block;isolation:isolate;box-sizing:border-box;position:relative;width:100%;margin:0;padding:0;border:none",h.style.cssText="box-sizing:border-box;display:block;width:100%;overflow:hidden;border-radius:inherit",d.alt=X.bild,d.style.cssText="position:absolute;display:block;inset:0;width:100%;height:100%;object-fit:var(--fx-fit,contain);background:var(--fx-bg,#071b1c);pointer-events:none",d.decoding="async",i.hasAttribute("data-standbild")||(d.src=a("vorschaubild.webp"),h.append(d)),f.append(h),i.append(f);function u(){let R=b&&!s.matches&&!r,P="var(--buehne, clamp(12rem, 56.25vw, 68svh))";f.style.height=R?"calc("+P+" + "+Math.max(.1,Number(v.weg)||1)*100+"svh)":b?"auto":"100%",f.style.minHeight=b?"":"var(--mindesthoehe, 0px)",h.style.position=R?"sticky":"relative",h.style.top=R?"var(--oben, 1rem)":"0px",h.style.height=b?P:"100%",!b&&h.offsetHeight<2&&(h.style.height=P)}p(u,"layout");function E(){A=new Promise(R=>{M=R})}p(E,"wait");function z(R){f.dataset.zustand=R,d.style.visibility="";let P=g;g=null,P?.close()}p(z,"pause");function L(){if(!(y||r)){if(s.matches&&!o){z("ruhig"),w=null,M(!1);return}if(!T||document.hidden){g&&(z("pausiert"),M(!1));return}g||q()}}p(L,"evaluate");function q(){f.dataset.zustand==="pausiert"&&E();let R=s.matches;f.dataset.zustand="lädt";let P=document.createElement("div");P.style.cssText="position:relative;overflow:hidden;isolation:isolate;display:block;box-sizing:border-box;width:100%;height:100%;margin:0;padding:0;opacity:0;touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent;outline-offset:-4px",t!=="card"?(P.tabIndex=R&&X.gruppe!=="wechsel"?-1:0,P.setAttribute("role","group"),P.setAttribute("aria-label",X.name+". "+X.tasten)):(P.setAttribute("aria-hidden","true"),P.style.pointerEvents="none"),h.append(P);let V=new AbortController,D=V.signal,j=new Set,$=[],I=new Map,U=0,Y=!1;g={el:P,close:re};function re(){if(!D.aborted){V.abort(),cancelAnimationFrame(U),j.clear(),I.clear();for(let _ of $.reverse())try{_()}catch(F){console.warn(X.name,F)}$.length=0,P.remove()}}p(re,"close");function B(_){typeof _=="function"&&(D.aborted?_():$.push(_))}p(B,"cleanup");function O(_,F,G,W){D.aborted||(_.addEventListener(F,G,W),B(()=>_.removeEventListener(F,G,W)))}p(O,"on");function H(_){let F="",G=p(()=>{if(D.aborted)return;let W=P.clientWidth,ae=P.clientHeight,de=Math.min(Math.max(1,Number(v.aufnahmeSkala)||devicePixelRatio||1),2),he=W+"/"+ae+"/"+de;if(!(W<1||ae<1||F===he)){F=he;try{_(W,ae,de)}catch(ke){J(ke)}}},"resize");if(typeof ResizeObserver=="function"){let W=new ResizeObserver(G);W.observe(P),B(()=>W.disconnect())}O(window,"resize",G,{passive:!0}),G()}p(H,"size");function ne(_){D.aborted||R||(I.has(_)||I.set(_,performance.now()),j.add(_),U||(U=requestAnimationFrame(Ee)))}p(ne,"frame");function Ee(_){if(U=0,D.aborted||!T||document.hidden)return;let F=Array.from(j);j.clear();for(let G of F){if(D.aborted)break;let W=Math.min(.05,Math.max(0,(_-I.get(G))/1e3));try{G(W,_)&&!D.aborted?(I.set(G,_),ne(G)):I.delete(G)}catch(ae){J(ae)}}}p(Ee,"step");function Me(){D.aborted||Y||(Y=!0,f.dataset.zustand=R?"ruhig":"aktiv",P.style.opacity="1",d.style.visibility="hidden",M(!0),queueMicrotask(()=>{!D.aborted&&k!==null&&l.scroll(k),!D.aborted&&w&&K(w)}))}p(Me,"ready");function J(_){D.aborted||(_&&console.warn(X.name,_),r=!0,v.foto&&/^(blob:|data:image\/|https?:|\.\/)/.test(v.foto)&&(d.src=a(v.foto),d.style.objectFit="cover"),z("standbild"),u(),M(!1))}p(J,"fail");async function Te(){let _={el:P,o:v,on:O,size:H,frame:ne,cleanup:B,signal:D,url:a,ready:Me,fail:J,mode:t,track:f,stage:h,pinned:b,reduced:R},F=Se(X.gruppe==="wasser"?"wasser":X.gruppe==="physik"?"physik":"studio",D);if(!F){J();return}B(F.release),O(F.canvas,"webglcontextlost",()=>J()),_.gpu=F,D.aborted||B(await we(_))}p(Te,"create"),Te().catch(J)}p(q,"start");function K(R={x:.53,y:.46}){if(!(y||r||s.matches)){if(!g||l.state!=="aktiv"){w=R;return}w=null,g.el.dispatchEvent(new CustomEvent("fx-intro",{detail:R}))}}p(K,"intro");function te(R={}){return y||(M(!1),z("wartet"),v={...v,...R},r=!1,E(),u(),L()),l}p(te,"update");function Z(){if(!y){y=!0,M(!1),m?.disconnect();for(let R of c)R();z("beendet"),f.remove(),fe.delete(i)}}p(Z,"destroy");function N(){y||(M(!1),z("wartet"),w=null,r=!1,E(),u(),L())}if(p(N,"accessibility"),E(),u(),document.addEventListener("visibilitychange",L),c.push(()=>document.removeEventListener("visibilitychange",L)),x.addEventListener?(x.addEventListener("change",N),c.push(()=>x.removeEventListener("change",N))):(x.addListener(N),c.push(()=>x.removeListener(N))),"IntersectionObserver"in window)m=new IntersectionObserver(R=>{T=R[R.length-1].isIntersecting,L()}),m.observe(h);else{let R=p(()=>{let P=h.getBoundingClientRect();T=P.bottom>0&&P.top<innerHeight&&P.right>0&&P.left<innerWidth,L()},"visibility");window.addEventListener("scroll",R,{passive:!0}),c.push(()=>window.removeEventListener("scroll",R)),R()}return L(),l}p(nt,"init");function Se(e,n){if(n.aborted)return null;let t=Symbol.for("fschrx.webgl2.2"),i=document[t]??=new Set,a=e!=="wasser";function x(d,c=!1){i.delete(d)&&(clearTimeout(d.timer),d.canvas.removeEventListener("webglcontextlost",d.verlust),!c&&!d.gl.isContextLost()&&d.gl.getExtension("WEBGL_lose_context")?.loseContext())}p(x,"weg");let s;for(let d of i)if(!d.vergeben){if(d.gl.isContextLost()){x(d,!0);continue}if(d.typ===e){s=d;break}}if(!s){if(i.size>=8){let l=Array.from(i).find(v=>!v.vergeben);if(l)x(l);else return null}let d=document.createElement("canvas"),c=d.getContext("webgl2",{preserveDrawingBuffer:!0,antialias:a,alpha:!1,depth:a,stencil:!1,powerPreference:"low-power",premultipliedAlpha:!a});if(!c)return null;s={typ:e,canvas:d,gl:c,vergeben:!1,timer:0},s.verlust=()=>x(s,!0),d.addEventListener("webglcontextlost",s.verlust),i.add(s)}clearTimeout(s.timer),s.vergeben=!0;let{gl:o,canvas:b}=s,f=!1;function h(){if(!f){if(f=!0,b.remove(),s.vergeben=!1,o.isContextLost()){x(s,!0);return}o.bindVertexArray(null),o.useProgram(null),o.bindFramebuffer(o.FRAMEBUFFER,null),o.bindRenderbuffer(o.RENDERBUFFER,null),o.bindBuffer(o.ARRAY_BUFFER,null),o.bindBuffer(o.ELEMENT_ARRAY_BUFFER,null),o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,null),o.bindTexture(o.TEXTURE_CUBE_MAP,null),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!1),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),o.pixelStorei(o.UNPACK_ALIGNMENT,4),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,o.BROWSER_DEFAULT_WEBGL),o.disable(o.CULL_FACE),o.disable(o.SCISSOR_TEST),o.disable(o.BLEND),o.disable(o.DEPTH_TEST),o.depthMask(!0),o.depthFunc(o.LESS),o.colorMask(!0,!0,!0,!0),o.clearColor(0,0,0,0),o.clearDepth(1),b.width=b.height=1,o.viewport(0,0,1,1);for(let d of Array.from(b.attributes))["width","height"].includes(d.name)||b.removeAttribute(d.name);document.hidden||Array.from(i).filter(d=>!d.vergeben&&d.typ===e).length>3?x(s):s.timer=setTimeout(()=>{s.vergeben||x(s)},12e3)}}return p(h,"release"),{canvas:b,gl:o,release:h}}p(Se,"ausleihen");export{nt as init,_e as options};
