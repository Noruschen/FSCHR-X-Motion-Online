var Ae=Object.defineProperty;var p=(r,m)=>Ae(r,"name",{value:m,configurable:!0});function ee(r,m,e){if(Array.isArray(m)){let s=m.map(h=>new Promise(c=>ee(r,h,(k,g)=>c(g))));Promise.all(s).then(h=>{r.signal.aborted||e(r,...h)}).catch(h=>r.fail(h));return}let o=new Image;function b(s){if(o.onload=o.onerror=null,!r.signal.aborted)try{e(r,s)}catch(h){r.fail(h)}}p(b,"finish"),o.onload=()=>b(o),o.onerror=()=>b(null),r.cleanup(()=>{o.onload=o.onerror=null,o.removeAttribute("src")}),o.src=r.url(m)}p(ee,"stock");function Re(r,m,e,{x:o=.5,y:b=.5,fraction:s=1,scale:h=1}={}){let c=document.createElement("canvas");c.width=m,c.height=e;let k=c.getContext("2d",{willReadFrequently:!0}),g=Math.min(r.naturalWidth/m,r.naturalHeight/e)*s;k.drawImage(r,(r.naturalWidth-g*m)*o,(r.naturalHeight-g*e)*b,g*m,g*e,0,0,m,e);let a=k.getImageData(0,0,m,e),n=a.data,l=new Uint8Array(m*e),t=0;for(let y=0,v=0;y<l.length;y++,v+=4)l[y]=n[v]*54+n[v+1]*183+n[v+2]*19>>8,t+=l[y];let w=t/l.length,i=Math.min(Math.max(1,Math.round(e/37)),Math.floor(e/2))*m,u=Math.min(Math.max(1,Math.round(m/49)),Math.floor(m/2));for(let y=0,v=0;y<e;y++)for(let x=0;x<m;x++,v++){let P=l[v],d=4*P-l[x<u?v:v-u]-l[x>=m-u?v:v+u]-l[v<i?v:v-i]-l[v>=l.length-i?v:v+i],E=h*(.39*(P-w)+.19*d);n[4*v]=n[4*v+1]=n[4*v+2]=E<0?0:255,n[4*v+3]=Math.min(91,Math.abs(E))}return k.putImageData(a,0,0),c}p(Re,"relief");function ce(r,m){if(!m)return;let e=r.canvas.width,o=r.canvas.height,b=Re(m,e,o,{scale:1.37}).getContext("2d").getImageData(0,0,e,o).data,s=r.getImageData(0,0,e,o),h=s.data;for(let c=0;c<h.length;c+=4){let k=(h[c]+2*h[c+1]+h[c+2])*.25,a=b[c+3]*(b[c]===0?-1:1)*(.33+.0019*k);h[c]+=a,h[c+1]+=a,h[c+2]+=.91*a}r.putImageData(s,0,0)}p(ce,"press");var oe=`
uniform sampler2D materialPhoto;
uniform bool hasPhoto;
`,Ue=oe+`
vec3 panorama(vec3 d,float level){
  d=normalize(d);
  vec2 at=vec2(.5+atan(d.x,d.z)*.159154943,.5-asin(clamp(d.y,-1.,1.))*.318309886);
  vec3 sampleA=textureLod(materialPhoto,at,level).rgb;
  float seam=min(at.x,1.-at.x);
  if(seam>.034)return sampleA;
  vec3 sampleB=textureLod(materialPhoto,vec2(1.-at.x,at.y),level).rgb;
  return mix(.5*(sampleA+sampleB),sampleA,smoothstep(.0,.034,seam));
}
`,Ce=oe+`
// Der Blick in die Baumkronen ist eine Aufnahme nach oben. Eine
// Projektion auf die obere Halbkugel vermeidet eine Naht im Zenit.
vec3 canopyLight(vec3 d,float level){
  d=normalize(d);
  vec2 at=.5+vec2(.57,.83)*d.xz;
  vec2 size=vec2(textureSize(materialPhoto,0));
  float footprint=max(length(dFdx(at)*size),length(dFdy(at)*size));
  return textureLod(materialPhoto,at,max(level,log2(max(1.,footprint)))).rgb;
}
`,Fe=oe+`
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
`;var _=p((r,m=0,e=1)=>Math.min(e,Math.max(m,r)),"clamp"),Le=2*Math.PI;function ue(r=25){return()=>(r=Math.imul(r,1664525)+1013904223>>>0)/4294967296}p(ue,"random");function fe(r,m){let e=document.createElement("canvas");return e.width=r,e.height=m,e.getContext("2d")}p(fe,"sheet");function de(r,m,e={}){let{el:o,on:b,cleanup:s,frame:h,signal:c,size:k,mode:g}=r,a=r.gpu?.canvas||document.createElement("canvas");a.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none",a.setAttribute("aria-hidden","true");let n=r.gpu?.gl||e.gl&&a.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:"low-power"});if(e.gl&&!n){r.fail();return}o.append(a),n&&(b(a,"webglcontextlost",()=>{c.aborted||r.fail()}),r.gpu||s(()=>{n.isContextLost()||n.getExtension("WEBGL_lose_context")?.loseContext()}));let l={ctx:r,canvas:a,gl:n,c:n?null:a.getContext("2d"),o:r.o,w:0,h:0,d:1,t:0,age:100,mode:g},t,w=!1,i=null,u=null,y={x:.52,y:.47},v=e.hz||120,x=0,P=p(f=>{if(c.aborted||!w)return!1;x+=Math.max(0,f)*v;let M=!0;for(;x>=1-1e-9;)if(l.t+=1/v,l.age+=1/v,x--,M=t.step(1/v),!M){x=0;break}return t.draw(),!!M},"tick"),d=p((f,M)=>{w&&(l.age=0,t.act(f,M),h(P))},"act");try{t=m(l)}catch(f){console.error(f),r.fail();return}k((f,M,S)=>{if(f<2||M<2||c.aborted)return;let D=Math.min(S,g==="card"?1.4:2,Math.sqrt((e.pixels||165e4)/(f*M)));l.w=f,l.h=M,l.d=D,a.width=Math.round(f*D),a.height=Math.round(M*D),n?n.viewport(0,0,a.width,a.height):l.c.setTransform(D,0,0,D,0,0),t.resize(),t.draw(),w||(w=!0,r.ready())});let E=p(f=>{let M=o.getBoundingClientRect();return{x:_((f.clientX-M.left)/M.width),y:_((f.clientY-M.top)/M.height),time:f.timeStamp}},"point");if(r.reduced){o.tabIndex=-1,o.style.touchAction="auto";return}if(b(o,"fx-intro",f=>{i===null&&d("intro",{x:f.detail?.x??.5,y:f.detail?.y??.45})}),g==="card")return;b(o,"pointerdown",f=>{if(!(i!==null||f.button!==0)){if(i=f.pointerId,u=y=E(f),o.hasPointerCapture&&!o.hasPointerCapture(i))try{o.setPointerCapture(i)}catch{}d("start",u)}}),b(o,"pointermove",f=>{if(i!==f.pointerId&&(!e.hover||f.pointerType!=="mouse"||i!==null))return;let M=E(f);u&&Math.hypot((M.x-u.x)*l.w,(M.y-u.y)*l.h)<1.7||(d(i===null?"hover":"move",{...M,last:u}),u=y=M)});let T=p(f=>{if(f.pointerId!==i)return;let M=f.type!=="pointerup";if(!M){let S=E(f);Math.hypot((S.x-u.x)*l.w,(S.y-u.y)*l.h)>1.7&&(d("move",{...S,last:u}),u=y=S)}i=null,d("end",{...u,last:u,cancel:M}),u=null},"end");for(let f of["pointerup","pointercancel","lostpointercapture"])b(o,f,T);let R=p(()=>{i!==null&&T({pointerId:i,type:"pointercancel"})},"stop");b(window,"blur",R),b(o,"pointerleave",()=>{i===null&&(u=null)}),b(o,"keydown",f=>{if(f.key==="Escape"&&R(),f.altKey||f.ctrlKey||f.metaKey||i!==null)return;let M=+(f.key==="ArrowRight")-+(f.key==="ArrowLeft"),S=+(f.key==="ArrowDown")-+(f.key==="ArrowUp");if(!M&&!S&&f.key!==" "&&f.key!=="Enter"||(f.preventDefault(),f.repeat&&!M&&!S))return;let D=y;y={x:_(y.x+.072*M,.06,.94),y:_(y.y+.085*S,.06,.94)},d("key",{...y,last:D,dx:M,dy:S})})}p(de,"atelier");function re(r,m,e=r.o.bild,o=!1){let b;if(typeof r.o.foto=="string"&&r.o.foto.trim())try{let h=new URL(r.url(r.o.foto));(/^data:image\/(?:png|jpeg|webp|avif|gif);base64,/i.test(h.href)||["blob:","http:","https:"].includes(h.protocol)&&h.origin===location.origin)&&(b=h.href)}catch{}if(!b&&!e){m(null,!1);return}let s=new Image;s.onload=()=>{r.signal.aborted||m(s,!!b)},s.onerror=()=>{if(!r.signal.aborted){if(!b){o?m(null,!1):r.fail();return}b=null,e?s.src=r.url(e):m(null,!1)}},r.cleanup(()=>{s.onload=s.onerror=null,s.removeAttribute("src")}),s.src=b||r.url(e)}p(re,"photo");function me(r,m,e,o,b,s){let h=Math.max(b/m.naturalWidth,s/m.naturalHeight),c=b/h,k=s/h;r.drawImage(m,(m.naturalWidth-c)*.5,(m.naturalHeight-k)*.5,c,k,e,o,b,s)}p(me,"cover");var Pe=`#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  uv=vec2(p.x,1.-p.y);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`,_e=`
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
}`;function he(r,m){let{gl:e}=r,o=e.createProgram();r.ctx.cleanup(()=>e.deleteProgram(o));function b(a,n){let l=e.createShader(a);if(e.shaderSource(l,n),e.compileShader(l),!e.getShaderParameter(l,e.COMPILE_STATUS)){let t=e.getShaderInfoLog(l);throw e.deleteShader(l),Error(t)}e.attachShader(o,l),e.deleteShader(l)}if(p(b,"use"),b(e.VERTEX_SHADER,Pe),b(e.FRAGMENT_SHADER,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
out vec4 color;
uniform vec2 dim;
uniform float t;
uniform vec3 paint;
${_e}
${m}`),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))throw Error(e.getProgramInfoLog(o));e.useProgram(o);let s={};for(let a=0;a<e.getProgramParameter(o,e.ACTIVE_UNIFORMS);a++){let n=e.getActiveUniform(o,a).name.replace(/\[0\]$/,"");s[n]=e.getUniformLocation(o,n)}let h=0,c=[],k=p((a,n=!1)=>{let l=e.createTexture(),t=h++,w=0,i=0,u=0;c.push(l);function y(){e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,l)}return p(y,"bind"),y(),e.uniform1i(s[a],t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,n?e.MIRRORED_REPEAT:e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,n?e.MIRRORED_REPEAT:e.CLAMP_TO_EDGE),{image(v,x=!1){y(),w=i=u=0,e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,v),x&&(e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR))},floats(v,x,P,d=!1){y();let E=d?e.RGBA:e.RED;v===w&&x===i&&u===E?e.texSubImage2D(e.TEXTURE_2D,0,0,0,v,x,E,e.FLOAT,P):(e.texImage2D(e.TEXTURE_2D,0,d?e.RGBA16F:e.R16F,v,x,0,E,e.FLOAT,P),w=v,i=x,u=E)}}},"texture");return r.ctx.cleanup(()=>{for(let a of c)e.deleteTexture(a)}),{texture:k,u:s,draw:p((a=r.t)=>{e.uniform2f(s.dim,r.w,r.h),e.uniform1f(s.t,a),e.drawArrays(e.TRIANGLES,0,3)},"draw")}}p(he,"program");var Se=`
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
}`;function pe(r,m,{strength:e,shadow:o=5,picture:b=!1,background:s=null}){let h=p((c,k=!1)=>de(r,g=>{let a=he(g,Se),n=a.texture("plate",!0),l=a.texture("surface"),t={s:g,image:c,custom:k,w:0,h:0,all:[],shift:[0,0],current:[0,0,0,0],add(d,E,T,R={}){let f={x:d,y:E,r:T,vx:0,vy:0,...R};return this.all.push(f),f}},w=m(t),i=o>0&&o<3?a.texture("wet"):null,{gl:u}=g;u.uniform1f(a.u.strength,e),u.uniform1f(a.u.form,o);let y,v,x,P;return{resize(){let d=Math.min(g.w,g.h)/600;t.w=g.w/d,t.h=g.h/d,t.all=[];let E=_(g.d*d,.6,1.8),T=fe(Math.round(t.w*E),Math.round(t.h*E));T.scale(E,E),w.setup(T),n.image(T.canvas,!0),P=Math.min(_(g.d*d,.59,.82),Math.sqrt(462e3/(t.w*t.h))),y=Math.round(t.w*P),v=Math.round(t.h*P),x=new Float32Array(y*v*4)},act(d,E){w.act(d,{...E,x:E.x*t.w,y:E.y*t.h})},step(d){return w.step(d)},draw(){x.fill(0);for(let d of t.all){let E=(d.drawX??d.x)*P-.5,T=(d.drawY??d.y)*P-.5;if(d.r<=.2)continue;let R=d.r*P*(d.sx||1),f=d.r*P*(d.sy||1),M=d.shear||0,S=d.taper||0,D=1.95*(R+Math.abs(M)*f),K=Math.max(0,Math.floor(E-D)),te=Math.min(y-1,E+D),ne=Math.max(0,Math.floor(T-1.95*f)),ae=Math.min(v-1,T+1.95*f);for(let X=ne;X<=ae;X++){let A=(X-T)/f,L=A*A,j=R*(1+A*S);for(let U=K;U<=te;U++){let H=U-E-M*(X-T),V=(H/j)**2+L;if(V>2.78)continue;let I=(X*y+U)*4,C=.938*Math.exp(-1.36*V),Y=5.44*C*H/(j*j),$=5.44*C*A/f-(M+H*R*S/(f*j))*Y;if(o===0||o>6){let B=x[I],W=o===0?0:(d.neck||0)*.28;if(B-C>=W)continue;if(W>0&&B>0&&Math.abs(C-B)<W){let O=.5+.5*(C-B)/W,J=B+(C-B)*O+W*O*(1-O);x[I]=J,x[I+1]+=(Y-x[I+1])*O,x[I+2]+=($-x[I+2])*O,x[I+3]=J*(x[I+3]/B*(1-O)+d.r/600*O)}else x[I]=C,x[I+1]=Y,x[I+2]=$,x[I+3]=C*d.r/600;continue}x[I]+=C,x[I+3]+=C*d.r/600,x[I+1]+=Y,x[I+2]+=$}}}if(i&&t.trail.dirty){let d=t.trail;i.floats(d.w,d.h,d.data),d.dirty=!1}l.floats(y,v,x,!0),u.uniform2fv(a.u.shift,t.shift),u.uniform4fv(a.u.current,t.current),a.draw()}}},{gl:!0,pixels:13e5}),"start");b?re(r,h,s,!0):s?ee(r,s,(c,k)=>h(k)):h(null)}p(pe,"lens");function ve(r,m){let e=r.r**3+m.r**3,o=r.r**3/e;for(let b of["x","y","vx","vy"])r[b]=o*r[b]+(1-o)*m[b];r.r=Math.cbrt(e),m.r=0}p(ve,"fuse");function xe(r,m,e=r.canvas.width,o=r.canvas.height){r.fillStyle=m,r.fillRect(0,0,e,o)}p(xe,"fill");function ge(r,m){let e=r.o,o=String(e.text||"").trim();if(o&&r.mode!=="card"){let g=document.createElement("span");g.textContent=o,g.style.cssText="position:absolute;clip-path:inset(50%);height:1px;width:1px;overflow:hidden;white-space:pre",r.el.append(g),r.cleanup(()=>g.remove())}let b=Math.round(_(Number(e.axes?.wght||e.weight)||810,100,1e3)),s=typeof e.fontFamily=="string"&&/^[A-Za-z0-9_ -]{1,96}$/.test(e.fontFamily)?'"'+e.fontFamily+'"':'"Helvetica Neue"',c=p(async()=>{if(!(!o||typeof FontFace>"u"||!document.fonts)){if(!e.fontUrl){try{await document.fonts.load(b+" 82px "+s,o)}catch{}return}try{let g=new URL(r.url(e.fontUrl));if(!/^data:(?:font\/woff2|application\/(?:font-woff2|octet-stream));base64,/i.test(g.href)&&(!["blob:","http:","https:"].includes(g.protocol)||g.origin!==location.origin))return;let n="Druck"+(globalThis.crypto?.randomUUID?.()||Date.now()).toString().replaceAll("-",""),l=new FontFace(n,'url("'+g.href.replaceAll('"',"%22")+'")',{weight:String(b)}),t=Object.entries(e.axes||{}).filter(([w,i])=>/^[a-zA-Z0-9]{4}$/.test(w)&&Number.isFinite(i));if(t.length&&"variationSettings"in l&&(l.variationSettings=t.map(([w,i])=>'"'+w+'" '+i).join(", ")),await l.load(),r.signal.aborted)return;document.fonts.add(l),r.cleanup(()=>document.fonts.delete(l)),s='"'+n+'"'}catch{}}},"face")(),k=new Promise(g=>ee(r,"papier.webp",(a,n)=>g(n)));re(r,async g=>{let[,a]=await Promise.all([c,k]);if(!r.signal.aborted)try{m(g,{title:o,paper:a,family:s+", Arial, sans-serif",weight:b,tracking:_(Number(e.tracking??-.045)||0,-.075,.15)})}catch(n){r.fail(n)}},null)}p(ge,"printSource");function ye(r){let m=[1,3,5].map(e=>parseInt(r.slice(e,e+2),16)/255).map(e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4);return .2126*m[0]+.7152*m[1]+.0722*m[2]>.188?"#0e171b":"#fff9ed"}p(ye,"contrast");function be(r,m,e,o,b,s,h,c="left"){let{title:k,family:g,weight:a,tracking:n}=m;r.save(),r.fillStyle=h,r.textBaseline="alphabetic",r.textAlign="left","fontKerning"in r&&(r.fontKerning="normal");function l(u){r.font=a+" "+u+"px "+g,"letterSpacing"in r&&(r.letterSpacing=u*n+"px");let y=[];for(let T of k.split(/\r?\n/)){let R="";for(let f of T.trim().split(/\s+/)){let M=R?R+" "+f:f;R&&r.measureText(M).width>b?(y.push(R),R=f):R=M}y.push(R)}let v=y.map(T=>r.measureText(T||" ")),x=Math.max(.72*u,...v.map(T=>T.actualBoundingBoxAscent)),P=Math.max(.09*u,...v.map(T=>T.actualBoundingBoxDescent)),d=x+P+.089*u,E=Math.max(...v.map(T=>Math.max(T.width,T.actualBoundingBoxLeft+T.actualBoundingBoxRight)));return{lines:y,metrics:v,asc:x,step:d,height:y.length*d-u*.089,widest:E}}p(l,"layout");let t=.1,w=s*1.48;for(let u=0;u<13;u++){let y=(t+w)/2,v=l(y);v.widest>b||v.height>s?w=y:t=y}let i=l(t);i.lines.forEach((u,y)=>{let v=i.metrics[y],x=c==="center"?(b-v.width)/2:0;r.fillText(u,e+x+Math.max(0,v.actualBoundingBoxLeft),o+(s-i.height)/2+i.asc+y*i.step)}),r.restore()}p(be,"typeset");function we(r){ge(r,(m,e)=>pe(r,o=>{let b=_(o.s.o.reibung??2.62,1.5,4.5),s=null,h=null,c=null,k=!1,g=p(a=>o.all.reduce((n,l)=>Math.hypot(a.x-n.x,a.y-n.y)-n.r<Math.hypot(a.x-l.x,a.y-l.y)-l.r?n:l),"select");return{setup(a){let{w:n,h:l,s:t}=o;s=null;let w=t.o.farbe,i=ye(w),u={...e,title:e.title||"AQUA"},y=ue(23),v=l>n,x=Math.min(l*(m?.5:.67),n*.64);if(xe(a,"#f8edd4",n+2,l+2),m&&me(a,m,0,0,n,l),a.save(),a.translate(n*.5,l*.5),a.rotate(-.112),!m)for(let d=0;d<28;d++)a.strokeStyle="#1b2928",a.lineWidth=2.4,a.beginPath(),a.ellipse(.31*n,.24*l,42+d*8,36+d*6,.31,0,Math.PI*2),a.stroke();a.fillStyle=w,a.fillRect(-n,-x*.5,2*n,x),be(a,u,-.452*n,-.416*x,.904*n,.832*x,i,"center"),a.fillStyle=i;for(let d=0;d<3;d++)a.fillRect(-.434*n+d*16,-.463*x,11,4);a.restore(),ce(a,e.paper);let P=v?[[.16,.39,47],[.57,.53,89],[.79,.26,42],[.38,.69,36],[.83,.71,47],[.18,.81,13],[.74,.151,16],[.42,.226,28]]:[[.218,.39,65],[.548,.577,91],[.732,.243,42],[.35,.787,37],[.838,.681,55],[.174,.756,18],[.78,.414,14],[.424,.151,28]];for(let[d,E,T]of P)o.add(d*n,E*l,T);for(let d=0;d<15;d++){let E=y()*n,T=y()*l,R=2.2+12*y()**3;E>R&&E<n-R&&T>R&&T<l-R&&!o.all.some(f=>(f.x-E)**2+(f.y-T)**2<(R+f.r+12)**2)&&o.add(E,T,R)}},act(a,n){if(a==="start"){k=!1,s=g(n),Math.hypot(n.x-s.x,n.y-s.y)>s.r+37&&o.all.length<33?s=o.add(n.x,n.y,5,{grow:36,rate:1.3}):s.rate=(s.rate||0)+1.64;let l=Math.hypot(n.x-s.x,n.y-s.y),t=Math.min(1,s.r*.97/Math.max(1,l));c={x:t*(s.x-n.x),y:t*(s.y-n.y)},h={x:s.x,y:s.y}}if(a==="move"&&s&&(k=!0,h={x:n.x+c.x,y:n.y+c.y}),a==="end"&&(s&&(!k&&!n.cancel&&(s.vx+=(s.x-n.x)*2.21,s.vy+=(s.y-n.y)*2.21,s.rate=(s.rate||0)-2.67),s.vx*=n.cancel?.17:.72,s.vy*=n.cancel?.17:.72),s=null,h=null),a==="intro"||a==="key"){let l=a==="intro"?o.all.reduce((w,i)=>i.r>w.r?i:w):g(n),t=n.dx||n.dy;l.vx=_(l.vx+(t?n.dx:1)*Math.min(622,o.w*.65),-781,781),l.vy=_(l.vy+(t?n.dy:a==="intro"?.49:0)*310,-632,632)}o.all.length<4&&!s&&a==="intro"&&o.add(o.w*.25,o.h*.23,1,{vx:60,grow:38})},step(a){let n=o.all,l=0;for(let t of n){if(!t.r)continue;t.grow&&(t.r+=(t.grow-t.r)*-Math.expm1(-14*a),t.grow-t.r<.04?t.grow=0:l=1);let w=_(72/t.r,.63,2);if(t===s){let d=_(h.x,t.r,o.w-t.r),E=_(h.y,t.r,o.h-t.r);t.vx+=a*(339*w*(d-t.x)-29*Math.sqrt(w)*t.vx),t.vy+=a*(339*w*(E-t.y)-29*Math.sqrt(w)*t.vy)}let i=Math.exp(-b*Math.sqrt(w)*a);t.vx=_(t.vx*i,-1100,1100),t.vy=_(t.vy*i,-1100,1100),t.x+=t.vx*a,t.y+=t.vy*a;let u=t.x<t.r||t.x>o.w-t.r,y=t.y<t.r||t.y>o.h-t.r;u&&(t.vx*=-.36),y&&(t.vy*=-.36),t.x=_(t.x,t.r,o.w-t.r),t.y=_(t.y,t.r,o.h-t.r),t.neck=Math.max(0,(t.neck||0)-a*8.5);let v=Math.max(1,Math.hypot(t.vx,t.vy)),x=(t.vx*t.vx-t.vy*t.vy)/v*25e-5,P=t.vx*t.vy/v*59e-5;t.skew=(t.skew||0)+a*(234*w*(P-(t.shear||0))-11*(t.skew||0)),t.shear=_((t.shear||0)+t.skew*a,-.24,.24),t.rate=(t.rate||0)+a*(291*w*(x-(t.squeeze||0))-9.4*(t.rate||0)),t.squeeze=_((t.squeeze||0)+a*t.rate,-.22,.26),t.sx=1+t.squeeze,t.sy=1/t.sx,l=Math.max(l,Math.hypot(t.vx,t.vy)+(Math.abs(t.squeeze)+Math.abs(t.shear))*120,Math.abs(t.rate)+Math.abs(t.skew))}for(let t=0;t<n.length;t++)for(let w=t+1;w<n.length;w++){let i=n[t],u=n[w];if(!i.r||!u.r)continue;(u===s||i!==s&&u.r>i.r)&&([i,u]=[u,i]);let y=u.x-i.x,v=u.y-i.y,x=Math.hypot(y,v)||.01,P=i.r+u.r,d=y/x,E=v/x,T=p(M=>M.r/Math.hypot((d-(M.shear||0)*E)/M.sx,E/M.sy),"rim");if(x>1.025*(T(i)+T(u)))continue;i.neck=u.neck=Math.min(1,Math.max(i.neck,u.neck)+a*26);let R=i.r**3/(i.r**3+u.r**3),f=-Math.expm1(-a*(6.8+5.4*i.neck));if(i.x+=y*f*(1-R),i.y+=v*f*(1-R),u.x-=y*f*R,u.y-=v*f*R,l=Math.max(l,2),x<P*.92){let M=u.r**3*-Math.expm1(-17*a),S=i.r**3+M,D=M/S;for(let K of["x","y","vx","vy"])i[K]+=D*(u[K]-i[K]);i.r=Math.cbrt(S),u.r=Math.cbrt(Math.max(0,u.r**3-M)),i.rate+=D*4.3*(d*d-E*E),i.skew+=D*7.6*d*E,(x<.56*(i.r-u.r)||u.r<.9)&&ve(i,u),i.x=_(i.x,i.r,o.w-i.r),i.y=_(i.y,i.r,o.h-i.r)}}return o.all=n.filter(t=>t.r>0),l>.46&&o.s.age<9}}},{strength:.091,shadow:10}))}p(we,"mount");var ze=Object.freeze({reibung:2.62,text:"AQUA",farbe:"#f16639"}),q={id:"zusammenfluss",gruppe:"wasser",name:"Zusammenfluss",bild:"Gewölbte Wasserlinsen gleiten über ein Plakat und verschmelzen bei Kontakt.",tasten:"Mit den Pfeilen die nächste Linse anstossen und mit der Leertaste nach rechts schieben."},ie=new WeakMap;function ut(r,m={},e="embed"){let o=typeof r=="string"?document.querySelector(r):r;if(!(o instanceof Element))throw new TypeError("Für die Szene fehlt der Zielcontainer.");ie.get(o)?.destroy();let b=p(A=>new URL(A,import.meta.url).href,"url"),s=window.matchMedia("(prefers-reduced-motion: reduce)"),h={get matches(){return s.matches||w.ruhig===!0}},c=e!=="card"&&["schrift","wechsel","wasser","physik","material","produkt"].includes(q.gruppe),k=q.gruppe==="film"&&!["card","hero"].includes(e),g=document.createElement("div"),a=document.createElement("div"),n=o.querySelector(":scope > img[data-startbild]")||new Image,l=[],t={intro:te,destroy:ae,update:ne,scroll(A){if(u||h.matches)return;let L=Math.max(0,Math.min(1,Number(A)||0));if(!i||t.state!=="aktiv"){P=L;return}P=null,i.el.dispatchEvent(new CustomEvent("fx-scroll",{detail:{p:L}}))},get element(){return i?.el},get ready(){return T},get options(){return{...w}},get state(){return g.dataset.zustand}},w={...ze,...m},i=null,u=!1,y=!1,v=!1,x=null,P=null,d,E,T;ie.set(o,t),g.dataset.szene=q.id,g.dataset.zustand="wartet",g.style.cssText="display:block;isolation:isolate;box-sizing:border-box;position:relative;width:100%;margin:0;padding:0;border:none",a.style.cssText="box-sizing:border-box;display:block;width:100%;overflow:hidden;border-radius:inherit",n.alt=q.bild,n.style.cssText="position:absolute;display:block;inset:0;width:100%;height:100%;object-fit:var(--fx-fit,contain);background:var(--fx-bg,#071b1c);pointer-events:none",n.decoding="async",o.hasAttribute("data-standbild")||(n.src=b("vorschaubild.webp"),a.append(n)),g.append(a),o.append(g);function f(){let A=k&&!h.matches&&!y,L="var(--buehne, clamp(12rem, 56.25vw, 68svh))";g.style.height=A?"calc("+L+" + "+Math.max(.1,Number(w.weg)||1)*100+"svh)":k?"auto":"100%",g.style.minHeight=k?"":"var(--mindesthoehe, 0px)",a.style.position=A?"sticky":"relative",a.style.top=A?"var(--oben, 1rem)":"0px",a.style.height=k?L:"100%",!k&&a.offsetHeight<2&&(a.style.height=L)}p(f,"layout");function M(){T=new Promise(A=>{E=A})}p(M,"wait");function S(A){g.dataset.zustand=A,n.style.visibility="";let L=i;i=null,L?.close()}p(S,"pause");function D(){if(!(u||y)){if(h.matches&&!c){S("ruhig"),x=null,E(!1);return}if(!v||document.hidden){i&&(S("pausiert"),E(!1));return}i||K()}}p(D,"evaluate");function K(){g.dataset.zustand==="pausiert"&&M();let A=h.matches;g.dataset.zustand="lädt";let L=document.createElement("div");L.style.cssText="position:relative;overflow:hidden;isolation:isolate;display:block;box-sizing:border-box;width:100%;height:100%;margin:0;padding:0;opacity:0;touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent;outline-offset:-4px",e!=="card"?(L.tabIndex=A&&q.gruppe!=="wechsel"?-1:0,L.setAttribute("role","group"),L.setAttribute("aria-label",q.name+". "+q.tasten)):(L.setAttribute("aria-hidden","true"),L.style.pointerEvents="none"),a.append(L);let j=new AbortController,U=j.signal,H=new Set,V=[],I=new Map,C=0,Y=!1;i={el:L,close:$};function $(){if(!U.aborted){j.abort(),cancelAnimationFrame(C),H.clear(),I.clear();for(let z of V.reverse())try{z()}catch(F){console.warn(q.name,F)}V.length=0,L.remove()}}p($,"close");function B(z){typeof z=="function"&&(U.aborted?z():V.push(z))}p(B,"cleanup");function W(z,F,N,G){U.aborted||(z.addEventListener(F,N,G),B(()=>z.removeEventListener(F,N,G)))}p(W,"on");function O(z){let F="",N=p(()=>{if(U.aborted)return;let G=L.clientWidth,Q=L.clientHeight,se=Math.min(Math.max(1,Number(w.aufnahmeSkala)||devicePixelRatio||1),2),le=G+"/"+Q+"/"+se;if(!(G<1||Q<1||F===le)){F=le;try{z(G,Q,se)}catch(Te){Z(Te)}}},"resize");if(typeof ResizeObserver=="function"){let G=new ResizeObserver(N);G.observe(L),B(()=>G.disconnect())}W(window,"resize",N,{passive:!0}),N()}p(O,"size");function J(z){U.aborted||A||(I.has(z)||I.set(z,performance.now()),H.add(z),C||(C=requestAnimationFrame(Ee)))}p(J,"frame");function Ee(z){if(C=0,U.aborted||!v||document.hidden)return;let F=Array.from(H);H.clear();for(let N of F){if(U.aborted)break;let G=Math.min(.05,Math.max(0,(z-I.get(N))/1e3));try{N(G,z)&&!U.aborted?(I.set(N,z),J(N)):I.delete(N)}catch(Q){Z(Q)}}}p(Ee,"step");function Me(){U.aborted||Y||(Y=!0,g.dataset.zustand=A?"ruhig":"aktiv",L.style.opacity="1",n.style.visibility="hidden",E(!0),queueMicrotask(()=>{!U.aborted&&P!==null&&t.scroll(P),!U.aborted&&x&&te(x)}))}p(Me,"ready");function Z(z){U.aborted||(z&&console.warn(q.name,z),y=!0,w.foto&&/^(blob:|data:image\/|https?:|\.\/)/.test(w.foto)&&(n.src=b(w.foto),n.style.objectFit="cover"),S("standbild"),f(),E(!1))}p(Z,"fail");async function ke(){let z={el:L,o:w,on:W,size:O,frame:J,cleanup:B,signal:U,url:b,ready:Me,fail:Z,mode:e,track:g,stage:a,pinned:k,reduced:A},F=Ie(q.gruppe==="wasser"?"wasser":q.gruppe==="physik"?"physik":"studio",U);if(!F){Z();return}B(F.release),W(F.canvas,"webglcontextlost",()=>Z()),z.gpu=F,U.aborted||B(await we(z))}p(ke,"create"),ke().catch(Z)}p(K,"start");function te(A={x:.53,y:.46}){if(!(u||y||h.matches)){if(!i||t.state!=="aktiv"){x=A;return}x=null,i.el.dispatchEvent(new CustomEvent("fx-intro",{detail:A}))}}p(te,"intro");function ne(A={}){return u||(E(!1),S("wartet"),w={...w,...A},y=!1,M(),f(),D()),t}p(ne,"update");function ae(){if(!u){u=!0,E(!1),d?.disconnect();for(let A of l)A();S("beendet"),g.remove(),ie.delete(o)}}p(ae,"destroy");function X(){u||(E(!1),S("wartet"),x=null,y=!1,M(),f(),D())}if(p(X,"accessibility"),M(),f(),document.addEventListener("visibilitychange",D),l.push(()=>document.removeEventListener("visibilitychange",D)),s.addEventListener?(s.addEventListener("change",X),l.push(()=>s.removeEventListener("change",X))):(s.addListener(X),l.push(()=>s.removeListener(X))),"IntersectionObserver"in window)d=new IntersectionObserver(A=>{v=A[A.length-1].isIntersecting,D()}),d.observe(a);else{let A=p(()=>{let L=a.getBoundingClientRect();v=L.bottom>0&&L.top<innerHeight&&L.right>0&&L.left<innerWidth,D()},"visibility");window.addEventListener("scroll",A,{passive:!0}),l.push(()=>window.removeEventListener("scroll",A)),A()}return D(),t}p(ut,"init");function Ie(r,m){if(m.aborted)return null;let e=Symbol.for("fschrx.webgl2.2"),o=document[e]??=new Set,b=r!=="wasser";function s(n,l=!1){o.delete(n)&&(clearTimeout(n.timer),n.canvas.removeEventListener("webglcontextlost",n.verlust),!l&&!n.gl.isContextLost()&&n.gl.getExtension("WEBGL_lose_context")?.loseContext())}p(s,"weg");let h;for(let n of o)if(!n.vergeben){if(n.gl.isContextLost()){s(n,!0);continue}if(n.typ===r){h=n;break}}if(!h){if(o.size>=8){let t=Array.from(o).find(w=>!w.vergeben);if(t)s(t);else return null}let n=document.createElement("canvas"),l=n.getContext("webgl2",{preserveDrawingBuffer:!0,antialias:b,alpha:!1,depth:b,stencil:!1,powerPreference:"low-power",premultipliedAlpha:!b});if(!l)return null;h={typ:r,canvas:n,gl:l,vergeben:!1,timer:0},h.verlust=()=>s(h,!0),n.addEventListener("webglcontextlost",h.verlust),o.add(h)}clearTimeout(h.timer),h.vergeben=!0;let{gl:c,canvas:k}=h,g=!1;function a(){if(!g){if(g=!0,k.remove(),h.vergeben=!1,c.isContextLost()){s(h,!0);return}c.bindVertexArray(null),c.useProgram(null),c.bindFramebuffer(c.FRAMEBUFFER,null),c.bindRenderbuffer(c.RENDERBUFFER,null),c.bindBuffer(c.ARRAY_BUFFER,null),c.bindBuffer(c.ELEMENT_ARRAY_BUFFER,null),c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,null),c.bindTexture(c.TEXTURE_CUBE_MAP,null),c.pixelStorei(c.UNPACK_FLIP_Y_WEBGL,!1),c.pixelStorei(c.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),c.pixelStorei(c.UNPACK_ALIGNMENT,4),c.pixelStorei(c.UNPACK_COLORSPACE_CONVERSION_WEBGL,c.BROWSER_DEFAULT_WEBGL),c.disable(c.CULL_FACE),c.disable(c.SCISSOR_TEST),c.disable(c.BLEND),c.disable(c.DEPTH_TEST),c.depthMask(!0),c.depthFunc(c.LESS),c.colorMask(!0,!0,!0,!0),c.clearColor(0,0,0,0),c.clearDepth(1),k.width=k.height=1,c.viewport(0,0,1,1);for(let n of Array.from(k.attributes))["width","height"].includes(n.name)||k.removeAttribute(n.name);document.hidden||Array.from(o).filter(n=>!n.vergeben&&n.typ===r).length>3?s(h):h.timer=setTimeout(()=>{h.vergeben||s(h)},12e3)}}return p(a,"release"),{canvas:k,gl:c,release:a}}p(Ie,"ausleihen");export{ut as init,ze as options};
