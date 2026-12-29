var ke=Object.defineProperty;var h=(e,a)=>ke(e,"name",{value:a,configurable:!0});var S=h((e,a=0,t=1)=>Math.min(t,Math.max(a,e)),"clamp"),ee=2*Math.PI;function ie(e=25){return()=>(e=Math.imul(e,1664525)+1013904223>>>0)/4294967296}h(ie,"random");function ae(e,a){let t=document.createElement("canvas");return t.width=e,t.height=a,t.getContext("2d")}h(ae,"sheet");function me(e,a,t={}){let{el:n,on:b,cleanup:u,frame:d,signal:s,size:T,mode:f}=e,o=e.gpu?.canvas||document.createElement("canvas");o.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none",o.setAttribute("aria-hidden","true");let r=e.gpu?.gl||t.gl&&o.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:"low-power"});if(t.gl&&!r){e.fail();return}n.append(o),r&&(b(o,"webglcontextlost",()=>{s.aborted||e.fail()}),e.gpu||u(()=>{r.isContextLost()||r.getExtension("WEBGL_lose_context")?.loseContext()}));let p={ctx:e,canvas:o,gl:r,c:r?null:o.getContext("2d"),o:e.o,w:0,h:0,d:1,t:0,age:100,mode:f},x,i=!1,l=null,m=null,g={x:.52,y:.47},R=t.hz||120,w=0,A=h(c=>{if(s.aborted||!i)return!1;w+=Math.max(0,c)*R;let M=!0;for(;w>=1-1e-9;)if(p.t+=1/R,p.age+=1/R,w--,M=x.step(1/R),!M){w=0;break}return x.draw(),!!M},"tick"),v=h((c,M)=>{i&&(p.age=0,x.act(c,M),d(A))},"act");try{x=a(p)}catch(c){console.error(c),e.fail();return}T((c,M,_)=>{if(c<2||M<2||s.aborted)return;let I=Math.min(_,f==="card"?1.4:2,Math.sqrt((t.pixels||165e4)/(c*M)));p.w=c,p.h=M,p.d=I,o.width=Math.round(c*I),o.height=Math.round(M*I),r?r.viewport(0,0,o.width,o.height):p.c.setTransform(I,0,0,I,0,0),x.resize(),x.draw(),i||(i=!0,e.ready())});let y=h(c=>{let M=n.getBoundingClientRect();return{x:S((c.clientX-M.left)/M.width),y:S((c.clientY-M.top)/M.height),time:c.timeStamp}},"point");if(e.reduced){n.tabIndex=-1,n.style.touchAction="auto";return}if(b(n,"fx-intro",c=>{l===null&&v("intro",{x:c.detail?.x??.5,y:c.detail?.y??.45})}),f==="card")return;b(n,"pointerdown",c=>{if(!(l!==null||c.button!==0)){if(l=c.pointerId,m=g=y(c),n.hasPointerCapture&&!n.hasPointerCapture(l))try{n.setPointerCapture(l)}catch{}v("start",m)}}),b(n,"pointermove",c=>{if(l!==c.pointerId&&(!t.hover||c.pointerType!=="mouse"||l!==null))return;let M=y(c);m&&Math.hypot((M.x-m.x)*p.w,(M.y-m.y)*p.h)<1.7||(v(l===null?"hover":"move",{...M,last:m}),m=g=M)});let P=h(c=>{if(c.pointerId!==l)return;let M=c.type!=="pointerup";if(!M){let _=y(c);Math.hypot((_.x-m.x)*p.w,(_.y-m.y)*p.h)>1.7&&(v("move",{..._,last:m}),m=g=_)}l=null,v("end",{...m,last:m,cancel:M}),m=null},"end");for(let c of["pointerup","pointercancel","lostpointercapture"])b(n,c,P);let L=h(()=>{l!==null&&P({pointerId:l,type:"pointercancel"})},"stop");b(window,"blur",L),b(n,"pointerleave",()=>{l===null&&(m=null)}),b(n,"keydown",c=>{if(c.key==="Escape"&&L(),c.altKey||c.ctrlKey||c.metaKey||l!==null)return;let M=+(c.key==="ArrowRight")-+(c.key==="ArrowLeft"),_=+(c.key==="ArrowDown")-+(c.key==="ArrowUp");if(!M&&!_&&c.key!==" "&&c.key!=="Enter"||(c.preventDefault(),c.repeat&&!M&&!_))return;let I=g;g={x:S(g.x+.072*M,.06,.94),y:S(g.y+.085*_,.06,.94)},v("key",{...g,last:I,dx:M,dy:_})})}h(me,"atelier");function pe(e,a,t=e.o.bild,n=!1){let b;if(typeof e.o.foto=="string"&&e.o.foto.trim())try{let d=new URL(e.url(e.o.foto));(/^data:image\/(?:png|jpeg|webp|avif|gif);base64,/i.test(d.href)||["blob:","http:","https:"].includes(d.protocol)&&d.origin===location.origin)&&(b=d.href)}catch{}if(!b&&!t){a(null,!1);return}let u=new Image;u.onload=()=>{e.signal.aborted||a(u,!!b)},u.onerror=()=>{if(!e.signal.aborted){if(!b){n?a(null,!1):e.fail();return}b=null,t?u.src=e.url(t):a(null,!1)}},e.cleanup(()=>{u.onload=u.onerror=null,u.removeAttribute("src")}),u.src=b||e.url(t)}h(pe,"photo");var Ae=`#version 300 es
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
}`;function ve(e,a){let{gl:t}=e,n=t.createProgram();e.ctx.cleanup(()=>t.deleteProgram(n));function b(o,r){let p=t.createShader(o);if(t.shaderSource(p,r),t.compileShader(p),!t.getShaderParameter(p,t.COMPILE_STATUS)){let x=t.getShaderInfoLog(p);throw t.deleteShader(p),Error(x)}t.attachShader(n,p),t.deleteShader(p)}if(h(b,"use"),b(t.VERTEX_SHADER,Ae),b(t.FRAGMENT_SHADER,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
out vec4 color;
uniform vec2 dim;
uniform float t;
uniform vec3 paint;
${Pe}
${a}`),t.linkProgram(n),!t.getProgramParameter(n,t.LINK_STATUS))throw Error(t.getProgramInfoLog(n));t.useProgram(n);let u={};for(let o=0;o<t.getProgramParameter(n,t.ACTIVE_UNIFORMS);o++){let r=t.getActiveUniform(n,o).name.replace(/\[0\]$/,"");u[r]=t.getUniformLocation(n,r)}let d=0,s=[],T=h((o,r=!1)=>{let p=t.createTexture(),x=d++,i=0,l=0,m=0;s.push(p);function g(){t.activeTexture(t.TEXTURE0+x),t.bindTexture(t.TEXTURE_2D,p)}return h(g,"bind"),g(),t.uniform1i(u[o],x),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,r?t.MIRRORED_REPEAT:t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,r?t.MIRRORED_REPEAT:t.CLAMP_TO_EDGE),{image(R,w=!1){g(),i=l=m=0,t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,R),w&&(t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR))},floats(R,w,A,v=!1){g();let y=v?t.RGBA:t.RED;R===i&&w===l&&m===y?t.texSubImage2D(t.TEXTURE_2D,0,0,0,R,w,y,t.FLOAT,A):(t.texImage2D(t.TEXTURE_2D,0,v?t.RGBA16F:t.R16F,R,w,0,y,t.FLOAT,A),i=R,l=w,m=y)}}},"texture");return e.ctx.cleanup(()=>{for(let o of s)t.deleteTexture(o)}),{texture:T,u,draw:h((o=e.t)=>{t.uniform2f(u.dim,e.w,e.h),t.uniform1f(u.t,o),t.drawArrays(t.TRIANGLES,0,3)},"draw")}}h(ve,"program");function se(e,a,t){if(Array.isArray(a)){let u=a.map(d=>new Promise(s=>se(e,d,(T,f)=>s(f))));Promise.all(u).then(d=>{e.signal.aborted||t(e,...d)}).catch(d=>e.fail(d));return}let n=new Image;function b(u){if(n.onload=n.onerror=null,!e.signal.aborted)try{t(e,u)}catch(d){e.fail(d)}}h(b,"finish"),n.onload=()=>b(n),n.onerror=()=>b(null),e.cleanup(()=>{n.onload=n.onerror=null,n.removeAttribute("src")}),n.src=e.url(a)}h(se,"stock");var le=`
uniform sampler2D materialPhoto;
uniform bool hasPhoto;
`,qe=le+`
vec3 panorama(vec3 d,float level){
  d=normalize(d);
  vec2 at=vec2(.5+atan(d.x,d.z)*.159154943,.5-asin(clamp(d.y,-1.,1.))*.318309886);
  vec3 sampleA=textureLod(materialPhoto,at,level).rgb;
  float seam=min(at.x,1.-at.x);
  if(seam>.034)return sampleA;
  vec3 sampleB=textureLod(materialPhoto,vec2(1.-at.x,at.y),level).rgb;
  return mix(.5*(sampleA+sampleB),sampleA,smoothstep(.0,.034,seam));
}
`,Ge=le+`
// Der Blick in die Baumkronen ist eine Aufnahme nach oben. Eine
// Projektion auf die obere Halbkugel vermeidet eine Naht im Zenit.
vec3 canopyLight(vec3 d,float level){
  d=normalize(d);
  vec2 at=.5+vec2(.57,.83)*d.xz;
  vec2 size=vec2(textureSize(materialPhoto,0));
  float footprint=max(length(dFdx(at)*size),length(dFdy(at)*size));
  return textureLod(materialPhoto,at,max(level,log2(max(1.,footprint)))).rgb;
}
`,Xe=le+`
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
}`;function xe(e,a,{strength:t,shadow:n=5,picture:b=!1,background:u=null}){let d=h((s,T=!1)=>me(e,f=>{let o=ve(f,Le),r=o.texture("plate",!0),p=o.texture("surface"),x={s:f,image:s,custom:T,w:0,h:0,all:[],shift:[0,0],current:[0,0,0,0],add(v,y,P,L={}){let c={x:v,y,r:P,vx:0,vy:0,...L};return this.all.push(c),c}},i=a(x),l=n>0&&n<3?o.texture("wet"):null,{gl:m}=f;m.uniform1f(o.u.strength,t),m.uniform1f(o.u.form,n);let g,R,w,A;return{resize(){let v=Math.min(f.w,f.h)/600;x.w=f.w/v,x.h=f.h/v,x.all=[];let y=S(f.d*v,.6,1.8),P=ae(Math.round(x.w*y),Math.round(x.h*y));P.scale(y,y),i.setup(P),r.image(P.canvas,!0),A=Math.min(S(f.d*v,.59,.82),Math.sqrt(462e3/(x.w*x.h))),g=Math.round(x.w*A),R=Math.round(x.h*A),w=new Float32Array(g*R*4)},act(v,y){i.act(v,{...y,x:y.x*x.w,y:y.y*x.h})},step(v){return i.step(v)},draw(){w.fill(0);for(let v of x.all){let y=(v.drawX??v.x)*A-.5,P=(v.drawY??v.y)*A-.5;if(v.r<=.2)continue;let L=v.r*A*(v.sx||1),c=v.r*A*(v.sy||1),M=v.shear||0,_=v.taper||0,I=1.95*(L+Math.abs(M)*c),Y=Math.max(0,Math.floor(y-I)),V=Math.min(g-1,y+I),J=Math.max(0,Math.floor(P-1.95*c)),Z=Math.min(R-1,P+1.95*c);for(let F=J;F<=Z;F++){let E=(F-P)/c,k=E*E,G=L*(1+E*_);for(let C=Y;C<=V;C++){let X=C-y-M*(F-P),j=(X/G)**2+k;if(j>2.78)continue;let z=(F*g+C)*4,U=.938*Math.exp(-1.36*j),$=5.44*U*X/(G*G),te=5.44*U*E/c-(M+X*L*_/(c*G))*$;if(n===0||n>6){let N=w[z],H=n===0?0:(v.neck||0)*.28;if(N-U>=H)continue;if(H>0&&N>0&&Math.abs(U-N)<H){let K=.5+.5*(U-N)/H,re=N+(U-N)*K+H*K*(1-K);w[z]=re,w[z+1]+=($-w[z+1])*K,w[z+2]+=(te-w[z+2])*K,w[z+3]=re*(w[z+3]/N*(1-K)+v.r/600*K)}else w[z]=U,w[z+1]=$,w[z+2]=te,w[z+3]=U*v.r/600;continue}w[z]+=U,w[z+3]+=U*v.r/600,w[z+1]+=$,w[z+2]+=te}}}if(l&&x.trail.dirty){let v=x.trail;l.floats(v.w,v.h,v.data),v.dirty=!1}p.floats(g,R,w,!0),m.uniform2fv(o.u.shift,x.shift),m.uniform4fv(o.u.current,x.current),o.draw()}}},{gl:!0,pixels:13e5}),"start");b?pe(e,d,u,!0):u?se(e,u,(s,T)=>d(T)):d(null)}h(xe,"lens");function ge(e,a,t){let n=e.x-a.x,b=e.y-a.y;if(a.r<.39*e.r||n*n+b*b<.24*e.r*e.r){_e(e,a);return}let u=-Math.expm1(-37*t),d=u*a.r**3,s=e.r**3+d,T=d/s;for(let o of["vx","vy","x","y"])e[o]+=T*(a[o]-e[o]);e.r=Math.cbrt(s),a.r*=Math.cbrt(1-u);let f=s/(s+a.r**3);a.x+=n*u*f,a.y+=b*u*f,e.x-=n*u*(1-f),e.y-=b*u*(1-f)}h(ge,"gather");function _e(e,a){let t=e.r**3+a.r**3,n=e.r**3/t;for(let b of["x","y","vx","vy"])e[b]=n*e[b]+(1-n)*a[b];e.r=Math.cbrt(t),a.r=0}h(_e,"fuse");function be(e,a){return a.forEach((t,n)=>Array.isArray(t)?e.addColorStop(...t):e.addColorStop(n/(a.length-1),t)),e}h(be,"paint");var ye=h((e,a,t,n,b,...u)=>be(e.createLinearGradient(a,t,n,b),u),"linear"),ce=h((e,a,t,n,...b)=>be(e.createRadialGradient(a,t,0,a,t,n),b),"radial");function oe(e,a,t,n,b,u,d=0){e.beginPath(),e.ellipse(a,t,Math.max(.01,n),Math.max(.01,b),d,0,ee),e.fillStyle=u,e.fill()}h(oe,"oval");function ue(e,a,t=e.canvas.width,n=e.canvas.height){e.fillStyle=a,e.fillRect(0,0,t,n)}h(ue,"fill");function ze(e,a,t,n,b){let u=ie(797),d=Math.hypot(a,t),s=[],T=15,{x:f,y:o}=b,r=h((i,l)=>i.a+l*i.b+.048*Math.sin(l*6.9+i.phase),"angle"),p=h((i,l)=>{let m=r(i,l);return[Math.cos(m)*l*d,Math.sin(m)*l*d]},"stem");for(let i=0;i<T;i++)s.push({a:i*ee/T+.071*(u()-.5),b:.17+.15*u(),phase:u()*ee,mass:.66+u()*.53});ue(e,ce(e,f+64,o-51,d*.77,"#b9d47d",n,"#15412d","#062822"),a+2,t+2),e.save(),e.translate(f,o);function x(i,l,m,g,R){let w=h((A,v,y,P)=>{e.lineWidth=y,e.strokeStyle=P,e.beginPath(),e.moveTo(i[0]+v,i[1]+A),e.quadraticCurveTo(m[0]+v,m[1]+A,l[0]+v,l[1]+A),e.stroke()},"stroke");R?(w(.87*g,.69*g,g*2.2,"#09271234"),w(.44*g,.38*g,g*1.31,"#0d331b72"),w(0,0,g,"#d6e19bb8"),w(-g*.21,-g*.14,g*.31,"#edf1bed7")):(w(.67,.61,g*1.5,"#16341642"),w(0,0,g,"#dcea9b63"))}h(x,"rib"),e.lineJoin=e.lineCap="round";for(let i=0;i<T;i++){let l=s[i],m=s[(i+1)%T],g=l.a+.23,R=d*.13*Math.cos(g),w=d*.13*Math.sin(g),A=ye(e,-R,-w,R*2,w*2,"#48643b00","#1e562815","#001e180f");e.beginPath();for(let y=0;y<=32;y++)e.lineTo(...p(l,y/32));for(let y=32;y>=0;y--)e.lineTo(...p(m,y/32));e.closePath(),e.fillStyle=A,e.fill(),e.save(),e.clip();let v=e.createConicGradient(l.a,0,0);for(let y=0;y<10;y++){let P=y/9,L=Math.sin(P*6.1+.32+l.a)*.5+.5;v.addColorStop(.094*P,"rgba(210,249,143,"+.08*L+")")}v.addColorStop(.92,"#719b6f05"),v.addColorStop(1,"rgba(210,249,143,"+(.04+.04*Math.sin(.32+l.a))+")"),e.fillStyle=v,e.fillRect(-f,-o,a+2,t+2),e.restore();for(let y=0;y<42;y++){let P=.036+(y+.16*u())*.021;if(P*d>950)break;let L=p(l,P),c=r(l,P);for(let M of[-1,1]){let _=(.105+u()*.093)*P*d,I=c+M*(.88+u()*.19),Y=Math.cos(I)*_,V=Math.sin(I)*_,J=[L[0]+Y,L[1]+V],Z=[L[0]+.5*Y-.13*M*V,L[1]+.5*V+.13*M*Y];x(L,J,Z,.51+u()*.79,!1);for(let F=0;F<6;F++){let E=(F+u())/6,k=1-E,G=k*k*L[0]+2*k*E*Z[0]+E*E*J[0],C=k*k*L[1]+2*k*E*Z[1]+E*E*J[1],X=I+(F%2===0?.91:-.78),j=(.09+.24*u())*_,z=G+Math.cos(X)*j,U=C+Math.sin(X)*j;e.strokeStyle=F%2?"#102e1829":"#d2e98442",e.lineWidth=.34+.57*u(),e.beginPath(),e.moveTo(G,C),e.quadraticCurveTo((G+z)*.5+1.3,(C+U)*.5-1.6,z,U),e.stroke()}}}}for(let i of s)for(let l=0;l<33;l++){let m=l/33;x(p(i,m),p(i,m+1/33),p(i,m+.5/33),(.62+5.54*Math.exp(-5.76*m))*i.mass,!0)}oe(e,1,2,23,17,ce(e,0,0,25,"#435832","#8ba552","#e0eca2dd","#91a753"));for(let i=0;i<33;i++){let l=Math.cos(i*2.4)*Math.sqrt(i)*3.5,m=Math.sin(i*2.4)*Math.sqrt(i)*2.7;oe(e,l,m,1.8,1.58,"#eff0b789")}e.restore();for(let i=0;i<3900;i++){let l=u()*a,m=u()*t,g=1.7+(.13+Math.sin(.06*l)**2)*u()*9;oe(e,l,m,g,g*.69,i%3?"#102d2110":"#d1ee8c1e",Math.atan2(m-o,l-f))}return(i,l)=>{let m=Math.hypot(i-f,l-o),g=Math.atan2(l-o,i-f),R=Math.round(((g-.246*m/d)/ee+1)*T)%T,w=s[R],A=r(w,m/d);return{a:A,sep:Math.sin(g-A)*m,r:m}}}h(ze,"lamina");function Se(e,a,t,n,b){let u=.34*a,d=.63*t,s=Math.max(a*1.36,t*1.33),T=u-.5*s,f=d-.5*s;e.drawImage(b,T,f,s,s),e.save(),e.globalAlpha=.48,e.globalCompositeOperation="color",ue(e,n,a+1,t+1),e.restore();let o=386,r=ae(o,o);r.drawImage(b,0,0,o,o);let p=r.getImageData(0,0,o,o).data,x=new Uint8Array(o*o);for(let i=0;i<x.length;i++)x[i]=p[i*4]+p[i*4+1]*2+p[i*4+2]>>2;return(i,l)=>{let m=Math.atan2(l-d,i-u),g=Math.hypot(i-u,l-d),R=-Math.sin(m),w=Math.cos(m),A=(i-T)*o/s,v=(l-f)*o/s,y=h(c=>x[S(Math.round(v+w*c),0,o-1)*o+S(Math.round(A+R*c),0,o-1)],"sample"),P=11,L=0;for(let c=-10;c<=10;c++){let M=y(c)-.5*(y(c-3)+y(c+3))-.83*Math.abs(c);M>P&&(P=M,L=-c*s/o)}return{a:m,r:g,sep:L}}}h(Se,"leaf");function we(e){xe(e,a=>{let t=0,n=0,b=0,u=0,d=0,s=0,T;return{setup(f){let{s:o,w:r,h:p}=a,x=ie(790);T=a.image?Se(f,r,p,o.o.farbe,a.image):ze(f,r,p,o.o.farbe,{x:r*.286,y:p*.681});for(let[i,l,m]of[[.608,.355,62],[.79,.728,36],[.26,.28,27],[.421,.572,41],[.21,.8,19],[.727,.23,15]])a.add(i*r,l*p,m);for(let i=0;i<176;i++){let l=x()*r,m=x()*p,g=1.7+x()**4*14;a.all.some(R=>(R.x-l)**2+(R.y-m)**2<(R.r+g+3)**2)||a.add(S(l,g,r-g),S(m,g,p-g),g)}},act(f,o){f==="intro"&&(n=S(n+5.6,-7.22,7.22),d=-2.01),f==="key"&&(n=S(n+(o.dx||(o.dy?0:1))*5.12,-7.22,7.22),d=S(d+(o.dy||0)*4.1,-5,5)),(f==="start"||f==="move")&&(b=(o.x/a.w-.5)*1.64,s=(o.y/a.h-.5)*1.32,f==="start"&&(n=S(n+(b||.32)*1.5,-7.2,7.2),d=s*2.1)),f==="end"&&(b=s=0,!o.cancel&&Math.abs(n)+Math.abs(d)<1.8&&(n=o.x>a.w*.5?3.6:-3.6))},step(f){n+=(-26*(t-b)-3.8*n)*f,t=S(t+n*f,-1.6,1.6),d+=(-32*(u-s)-4.82*d)*f,u=S(u+d*f,-1.16,1.16),a.shift=[.075*t-.013*u,.046*u-.02*t];let o=Math.abs(n)+Math.abs(t-b)+Math.abs(u-s)+Math.abs(d)>.005;for(let r of a.all){if(!r.r)continue;let p=a.s.o.haftung*18/r.r,x=Math.sin(t),i=Math.sin(u),{a:l,sep:m,r:g}=T(r.x,r.y),R=Math.max(.001,Math.hypot(x,i)),w=S(R-.37*p,0,1)/R,A=m/Math.max(8,.52*r.r),v=w*A*Math.exp(-A*A)*640*S(g/36);r.vx+=f*(w*1780*x+Math.sin(l)*v),r.vy+=f*(w*1510*i-Math.cos(l)*v);let y=h(M=>Math.sign(M)*Math.max(0,Math.abs(M)*Math.exp(-(1.48+p)*f)-f*58*p),"slow");r.vx=y(r.vx),r.vy=y(r.vy),r.x+=r.vx*f,r.y+=r.vy*f;let P=S((Math.abs(r.vx)-Math.abs(r.vy))*54e-5,-.14,.19);r.rate=(r.rate||0)+f*(233*(P-(r.stretch||0))-13*(r.rate||0)),r.stretch=S((r.stretch||0)+r.rate*f,-.14,.24),r.sx=1+r.stretch,r.sy=1/r.sx,r.shear=S(r.vy*.002,-.21,.21)*S(r.vx/56,-1,1);let L=r.r*r.sx,c=r.r*r.sy;if((r.x<L||r.x>a.w-L)&&(r.vx=Math.abs(r.vx)>12?-.14*r.vx:0),(r.y<c||r.y>a.h-c)&&(r.vy=Math.abs(r.vy)>12?-.14*r.vy:0),r.x=S(r.x,L,a.w-L),r.y=S(r.y,c,a.h-c),Math.hypot(r.vx,r.vy)+Math.abs(r.rate)*24>.17&&(o=!0),Math.abs(r.vx)+Math.abs(r.vy)>7)for(let M of a.all){if(r===M||!M.r)continue;let _=M.x-r.x,I=M.y-r.y;_*_+I*I<.94*(r.r+M.r)**2&&(ge(r,M,f),r.rate+=.21*M.r/Math.max(1,r.r))}}for(let r of a.all){let p=r.x/a.w,x=r.y/a.h;for(let i=0;i<3;i++){let l=.18+.42*x+.27*Math.sin(p*3);p=r.x/a.w-a.shift[0]*l,x=r.y/a.h-a.shift[1]*l}r.drawX=p*a.w,r.drawY=x*a.h}return a.all=a.all.filter(r=>r.r),o&&a.s.age<8}}},{strength:.073,shadow:3.2,background:"lotus.webp"})}h(we,"mount");var Ie=Object.freeze({haftung:1,farbe:"#4d8737"}),O={id:"lotus",gruppe:"wasser",name:"Lotus",bild:"Tautropfen rollen über Blattadern und brechen die feinen Rippen darunter.",tasten:"Mit den Pfeilen das Blatt neigen und mit der Leertaste einen neuen Impuls geben."},fe=new WeakMap;function ot(e,a={},t="embed"){let n=typeof e=="string"?document.querySelector(e):e;if(!(n instanceof Element))throw new TypeError("Für die Szene fehlt der Zielcontainer.");fe.get(n)?.destroy();let b=h(E=>new URL(E,import.meta.url).href,"url"),u=window.matchMedia("(prefers-reduced-motion: reduce)"),d={get matches(){return u.matches||i.ruhig===!0}},s=t!=="card"&&["schrift","wechsel","wasser","physik","material","produkt"].includes(O.gruppe),T=O.gruppe==="film"&&!["card","hero"].includes(t),f=document.createElement("div"),o=document.createElement("div"),r=n.querySelector(":scope > img[data-startbild]")||new Image,p=[],x={intro:V,destroy:Z,update:J,scroll(E){if(m||d.matches)return;let k=Math.max(0,Math.min(1,Number(E)||0));if(!l||x.state!=="aktiv"){A=k;return}A=null,l.el.dispatchEvent(new CustomEvent("fx-scroll",{detail:{p:k}}))},get element(){return l?.el},get ready(){return P},get options(){return{...i}},get state(){return f.dataset.zustand}},i={...Ie,...a},l=null,m=!1,g=!1,R=!1,w=null,A=null,v,y,P;fe.set(n,x),f.dataset.szene=O.id,f.dataset.zustand="wartet",f.style.cssText="display:block;isolation:isolate;box-sizing:border-box;position:relative;width:100%;margin:0;padding:0;border:none",o.style.cssText="box-sizing:border-box;display:block;width:100%;overflow:hidden;border-radius:inherit",r.alt=O.bild,r.style.cssText="position:absolute;display:block;inset:0;width:100%;height:100%;object-fit:var(--fx-fit,contain);background:var(--fx-bg,#071b1c);pointer-events:none",r.decoding="async",n.hasAttribute("data-standbild")||(r.src=b("vorschaubild.webp"),o.append(r)),f.append(o),n.append(f);function c(){let E=T&&!d.matches&&!g,k="var(--buehne, clamp(12rem, 56.25vw, 68svh))";f.style.height=E?"calc("+k+" + "+Math.max(.1,Number(i.weg)||1)*100+"svh)":T?"auto":"100%",f.style.minHeight=T?"":"var(--mindesthoehe, 0px)",o.style.position=E?"sticky":"relative",o.style.top=E?"var(--oben, 1rem)":"0px",o.style.height=T?k:"100%",!T&&o.offsetHeight<2&&(o.style.height=k)}h(c,"layout");function M(){P=new Promise(E=>{y=E})}h(M,"wait");function _(E){f.dataset.zustand=E,r.style.visibility="";let k=l;l=null,k?.close()}h(_,"pause");function I(){if(!(m||g)){if(d.matches&&!s){_("ruhig"),w=null,y(!1);return}if(!R||document.hidden){l&&(_("pausiert"),y(!1));return}l||Y()}}h(I,"evaluate");function Y(){f.dataset.zustand==="pausiert"&&M();let E=d.matches;f.dataset.zustand="lädt";let k=document.createElement("div");k.style.cssText="position:relative;overflow:hidden;isolation:isolate;display:block;box-sizing:border-box;width:100%;height:100%;margin:0;padding:0;opacity:0;touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent;outline-offset:-4px",t!=="card"?(k.tabIndex=E&&O.gruppe!=="wechsel"?-1:0,k.setAttribute("role","group"),k.setAttribute("aria-label",O.name+". "+O.tasten)):(k.setAttribute("aria-hidden","true"),k.style.pointerEvents="none"),o.append(k);let G=new AbortController,C=G.signal,X=new Set,j=[],z=new Map,U=0,$=!1;l={el:k,close:te};function te(){if(!C.aborted){G.abort(),cancelAnimationFrame(U),X.clear(),z.clear();for(let D of j.reverse())try{D()}catch(B){console.warn(O.name,B)}j.length=0,k.remove()}}h(te,"close");function N(D){typeof D=="function"&&(C.aborted?D():j.push(D))}h(N,"cleanup");function H(D,B,q,W){C.aborted||(D.addEventListener(B,q,W),N(()=>D.removeEventListener(B,q,W)))}h(H,"on");function K(D){let B="",q=h(()=>{if(C.aborted)return;let W=k.clientWidth,ne=k.clientHeight,de=Math.min(Math.max(1,Number(i.aufnahmeSkala)||devicePixelRatio||1),2),he=W+"/"+ne+"/"+de;if(!(W<1||ne<1||B===he)){B=he;try{D(W,ne,de)}catch(Re){Q(Re)}}},"resize");if(typeof ResizeObserver=="function"){let W=new ResizeObserver(q);W.observe(k),N(()=>W.disconnect())}H(window,"resize",q,{passive:!0}),q()}h(K,"size");function re(D){C.aborted||E||(z.has(D)||z.set(D,performance.now()),X.add(D),U||(U=requestAnimationFrame(Me)))}h(re,"frame");function Me(D){if(U=0,C.aborted||!R||document.hidden)return;let B=Array.from(X);X.clear();for(let q of B){if(C.aborted)break;let W=Math.min(.05,Math.max(0,(D-z.get(q))/1e3));try{q(W,D)&&!C.aborted?(z.set(q,D),re(q)):z.delete(q)}catch(ne){Q(ne)}}}h(Me,"step");function Ee(){C.aborted||$||($=!0,f.dataset.zustand=E?"ruhig":"aktiv",k.style.opacity="1",r.style.visibility="hidden",y(!0),queueMicrotask(()=>{!C.aborted&&A!==null&&x.scroll(A),!C.aborted&&w&&V(w)}))}h(Ee,"ready");function Q(D){C.aborted||(D&&console.warn(O.name,D),g=!0,i.foto&&/^(blob:|data:image\/|https?:|\.\/)/.test(i.foto)&&(r.src=b(i.foto),r.style.objectFit="cover"),_("standbild"),c(),y(!1))}h(Q,"fail");async function Te(){let D={el:k,o:i,on:H,size:K,frame:re,cleanup:N,signal:C,url:b,ready:Ee,fail:Q,mode:t,track:f,stage:o,pinned:T,reduced:E},B=Ce(O.gruppe==="wasser"?"wasser":O.gruppe==="physik"?"physik":"studio",C);if(!B){Q();return}N(B.release),H(B.canvas,"webglcontextlost",()=>Q()),D.gpu=B,C.aborted||N(await we(D))}h(Te,"create"),Te().catch(Q)}h(Y,"start");function V(E={x:.53,y:.46}){if(!(m||g||d.matches)){if(!l||x.state!=="aktiv"){w=E;return}w=null,l.el.dispatchEvent(new CustomEvent("fx-intro",{detail:E}))}}h(V,"intro");function J(E={}){return m||(y(!1),_("wartet"),i={...i,...E},g=!1,M(),c(),I()),x}h(J,"update");function Z(){if(!m){m=!0,y(!1),v?.disconnect();for(let E of p)E();_("beendet"),f.remove(),fe.delete(n)}}h(Z,"destroy");function F(){m||(y(!1),_("wartet"),w=null,g=!1,M(),c(),I())}if(h(F,"accessibility"),M(),c(),document.addEventListener("visibilitychange",I),p.push(()=>document.removeEventListener("visibilitychange",I)),u.addEventListener?(u.addEventListener("change",F),p.push(()=>u.removeEventListener("change",F))):(u.addListener(F),p.push(()=>u.removeListener(F))),"IntersectionObserver"in window)v=new IntersectionObserver(E=>{R=E[E.length-1].isIntersecting,I()}),v.observe(o);else{let E=h(()=>{let k=o.getBoundingClientRect();R=k.bottom>0&&k.top<innerHeight&&k.right>0&&k.left<innerWidth,I()},"visibility");window.addEventListener("scroll",E,{passive:!0}),p.push(()=>window.removeEventListener("scroll",E)),E()}return I(),x}h(ot,"init");function Ce(e,a){if(a.aborted)return null;let t=Symbol.for("fschrx.webgl2.2"),n=document[t]??=new Set,b=e!=="wasser";function u(r,p=!1){n.delete(r)&&(clearTimeout(r.timer),r.canvas.removeEventListener("webglcontextlost",r.verlust),!p&&!r.gl.isContextLost()&&r.gl.getExtension("WEBGL_lose_context")?.loseContext())}h(u,"weg");let d;for(let r of n)if(!r.vergeben){if(r.gl.isContextLost()){u(r,!0);continue}if(r.typ===e){d=r;break}}if(!d){if(n.size>=8){let x=Array.from(n).find(i=>!i.vergeben);if(x)u(x);else return null}let r=document.createElement("canvas"),p=r.getContext("webgl2",{preserveDrawingBuffer:!0,antialias:b,alpha:!1,depth:b,stencil:!1,powerPreference:"low-power",premultipliedAlpha:!b});if(!p)return null;d={typ:e,canvas:r,gl:p,vergeben:!1,timer:0},d.verlust=()=>u(d,!0),r.addEventListener("webglcontextlost",d.verlust),n.add(d)}clearTimeout(d.timer),d.vergeben=!0;let{gl:s,canvas:T}=d,f=!1;function o(){if(!f){if(f=!0,T.remove(),d.vergeben=!1,s.isContextLost()){u(d,!0);return}s.bindVertexArray(null),s.useProgram(null),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindRenderbuffer(s.RENDERBUFFER,null),s.bindBuffer(s.ARRAY_BUFFER,null),s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,null),s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,null),s.bindTexture(s.TEXTURE_CUBE_MAP,null),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.disable(s.CULL_FACE),s.disable(s.SCISSOR_TEST),s.disable(s.BLEND),s.disable(s.DEPTH_TEST),s.depthMask(!0),s.depthFunc(s.LESS),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.clearDepth(1),T.width=T.height=1,s.viewport(0,0,1,1);for(let r of Array.from(T.attributes))["width","height"].includes(r.name)||T.removeAttribute(r.name);document.hidden||Array.from(n).filter(r=>!r.vergeben&&r.typ===e).length>3?u(d):d.timer=setTimeout(()=>{d.vergeben||u(d)},12e3)}}return h(o,"release"),{canvas:T,gl:s,release:o}}h(Ce,"ausleihen");export{ot as init,Ie as options};
