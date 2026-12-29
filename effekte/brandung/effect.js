var Ee=Object.defineProperty;var n=(r,l)=>Ee(r,"name",{value:l,configurable:!0});function $(r,l,e){if(Array.isArray(l)){let s=l.map(f=>new Promise(a=>$(r,f,(m,d)=>a(d))));Promise.all(s).then(f=>{r.signal.aborted||e(r,...f)}).catch(f=>r.fail(f));return}let t=new Image;function x(s){if(t.onload=t.onerror=null,!r.signal.aborted)try{e(r,s)}catch(f){r.fail(f)}}n(x,"finish"),t.onload=()=>x(t),t.onerror=()=>x(null),r.cleanup(()=>{t.onload=t.onerror=null,t.removeAttribute("src")}),t.src=r.url(l)}n($,"stock");function se(r,l,e){let t=!e&&document.createElement("canvas");t&&(t.width=t.height=1),l.texture("materialPhoto",!0).image(e||t,!0),r.gl.uniform1i(l.u.hasPhoto,e?1:0)}n(se,"materialMap");var j=`
uniform sampler2D materialPhoto;
uniform bool hasPhoto;
`,ze=j+`
vec3 panorama(vec3 d,float level){
  d=normalize(d);
  vec2 at=vec2(.5+atan(d.x,d.z)*.159154943,.5-asin(clamp(d.y,-1.,1.))*.318309886);
  vec3 sampleA=textureLod(materialPhoto,at,level).rgb;
  float seam=min(at.x,1.-at.x);
  if(seam>.034)return sampleA;
  vec3 sampleB=textureLod(materialPhoto,vec2(1.-at.x,at.y),level).rgb;
  return mix(.5*(sampleA+sampleB),sampleA,smoothstep(.0,.034,seam));
}
`,Ie=j+`
// Der Blick in die Baumkronen ist eine Aufnahme nach oben. Eine
// Projektion auf die obere Halbkugel vermeidet eine Naht im Zenit.
vec3 canopyLight(vec3 d,float level){
  d=normalize(d);
  vec2 at=.5+vec2(.57,.83)*d.xz;
  vec2 size=vec2(textureSize(materialPhoto,0));
  float footprint=max(length(dFdx(at)*size),length(dFdy(at)*size));
  return textureLod(materialPhoto,at,max(level,log2(max(1.,footprint)))).rgb;
}
`,De=j+`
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
`;var G=n((r,l=0,e=1)=>Math.min(e,Math.max(l,r)),"clamp"),X=2*Math.PI;function le(r=25){return()=>(r=Math.imul(r,1664525)+1013904223>>>0)/4294967296}n(le,"random");function Z(r){return[1,3,5].map(l=>parseInt(r.slice(l,l+2),16)/255)}n(Z,"rgb");function ce(r,l){let e=document.createElement("canvas");return e.width=r,e.height=l,e.getContext("2d")}n(ce,"sheet");function J(r,l,e={}){let{el:t,on:x,cleanup:s,frame:f,signal:a,size:m,mode:d}=r,u=r.gpu?.canvas||document.createElement("canvas");u.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none",u.setAttribute("aria-hidden","true");let o=r.gpu?.gl||e.gl&&u.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:"low-power"});if(e.gl&&!o){r.fail();return}t.append(u),o&&(x(u,"webglcontextlost",()=>{a.aborted||r.fail()}),r.gpu||s(()=>{o.isContextLost()||o.getExtension("WEBGL_lose_context")?.loseContext()}));let i={ctx:r,canvas:u,gl:o,c:o?null:u.getContext("2d"),o:r.o,w:0,h:0,d:1,t:0,age:100,mode:d},p,b=!1,h=null,v=null,M={x:.52,y:.47},R=e.hz||120,k=0,C=n(c=>{if(a.aborted||!b)return!1;k+=Math.max(0,c)*R;let g=!0;for(;k>=1-1e-9;)if(i.t+=1/R,i.age+=1/R,k--,g=p.step(1/R),!g){k=0;break}return p.draw(),!!g},"tick"),S=n((c,g)=>{b&&(i.age=0,p.act(c,g),f(C))},"act");try{p=l(i)}catch(c){console.error(c),r.fail();return}m((c,g,T)=>{if(c<2||g<2||a.aborted)return;let P=Math.min(T,d==="card"?1.4:2,Math.sqrt((e.pixels||165e4)/(c*g)));i.w=c,i.h=g,i.d=P,u.width=Math.round(c*P),u.height=Math.round(g*P),o?o.viewport(0,0,u.width,u.height):i.c.setTransform(P,0,0,P,0,0),p.resize(),p.draw(),b||(b=!0,r.ready())});let A=n(c=>{let g=t.getBoundingClientRect();return{x:G((c.clientX-g.left)/g.width),y:G((c.clientY-g.top)/g.height),time:c.timeStamp}},"point");if(r.reduced){t.tabIndex=-1,t.style.touchAction="auto";return}if(x(t,"fx-intro",c=>{h===null&&S("intro",{x:c.detail?.x??.5,y:c.detail?.y??.45})}),d==="card")return;x(t,"pointerdown",c=>{if(!(h!==null||c.button!==0)){if(h=c.pointerId,v=M=A(c),t.hasPointerCapture&&!t.hasPointerCapture(h))try{t.setPointerCapture(h)}catch{}S("start",v)}}),x(t,"pointermove",c=>{if(h!==c.pointerId&&(!e.hover||c.pointerType!=="mouse"||h!==null))return;let g=A(c);v&&Math.hypot((g.x-v.x)*i.w,(g.y-v.y)*i.h)<1.7||(S(h===null?"hover":"move",{...g,last:v}),v=M=g)});let N=n(c=>{if(c.pointerId!==h)return;let g=c.type!=="pointerup";if(!g){let T=A(c);Math.hypot((T.x-v.x)*i.w,(T.y-v.y)*i.h)>1.7&&(S("move",{...T,last:v}),v=M=T)}h=null,S("end",{...v,last:v,cancel:g}),v=null},"end");for(let c of["pointerup","pointercancel","lostpointercapture"])x(t,c,N);let K=n(()=>{h!==null&&N({pointerId:h,type:"pointercancel"})},"stop");x(window,"blur",K),x(t,"pointerleave",()=>{h===null&&(v=null)}),x(t,"keydown",c=>{if(c.key==="Escape"&&K(),c.altKey||c.ctrlKey||c.metaKey||h!==null)return;let g=+(c.key==="ArrowRight")-+(c.key==="ArrowLeft"),T=+(c.key==="ArrowDown")-+(c.key==="ArrowUp");if(!g&&!T&&c.key!==" "&&c.key!=="Enter"||(c.preventDefault(),c.repeat&&!g&&!T))return;let P=M;M={x:G(M.x+.072*g,.06,.94),y:G(M.y+.085*T,.06,.94)},S("key",{...M,last:P,dx:g,dy:T})})}n(J,"atelier");function Me(r,l){return l.forEach((e,t)=>Array.isArray(e)?r.addColorStop(...e):r.addColorStop(t/(l.length-1),e)),r}n(Me,"paint");var ue=n((r,l,e,t,...x)=>Me(r.createRadialGradient(l,e,0,l,e,t),x),"radial");var ke=`#version 300 es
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
}`;function Q(r,l){let{gl:e}=r,t=e.createProgram();r.ctx.cleanup(()=>e.deleteProgram(t));function x(u,o){let i=e.createShader(u);if(e.shaderSource(i,o),e.compileShader(i),!e.getShaderParameter(i,e.COMPILE_STATUS)){let p=e.getShaderInfoLog(i);throw e.deleteShader(i),Error(p)}e.attachShader(t,i),e.deleteShader(i)}if(n(x,"use"),x(e.VERTEX_SHADER,ke),x(e.FRAGMENT_SHADER,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
out vec4 color;
uniform vec2 dim;
uniform float t;
uniform vec3 paint;
${Te}
${l}`),e.linkProgram(t),!e.getProgramParameter(t,e.LINK_STATUS))throw Error(e.getProgramInfoLog(t));e.useProgram(t);let s={};for(let u=0;u<e.getProgramParameter(t,e.ACTIVE_UNIFORMS);u++){let o=e.getActiveUniform(t,u).name.replace(/\[0\]$/,"");s[o]=e.getUniformLocation(t,o)}let f=0,a=[],m=n((u,o=!1)=>{let i=e.createTexture(),p=f++,b=0,h=0,v=0;a.push(i);function M(){e.activeTexture(e.TEXTURE0+p),e.bindTexture(e.TEXTURE_2D,i)}return n(M,"bind"),M(),e.uniform1i(s[u],p),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,o?e.MIRRORED_REPEAT:e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,o?e.MIRRORED_REPEAT:e.CLAMP_TO_EDGE),{image(R,k=!1){M(),b=h=v=0,e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,R),k&&(e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR))},floats(R,k,C,S=!1){M();let A=S?e.RGBA:e.RED;R===b&&k===h&&v===A?e.texSubImage2D(e.TEXTURE_2D,0,0,0,R,k,A,e.FLOAT,C):(e.texImage2D(e.TEXTURE_2D,0,S?e.RGBA16F:e.R16F,R,k,0,A,e.FLOAT,C),b=R,h=k,v=A)}}},"texture");return r.ctx.cleanup(()=>{for(let u of a)e.deleteTexture(u)}),{texture:m,u:s,draw:n((u=r.t)=>{e.uniform2f(s.dim,r.w,r.h),e.uniform1f(s.t,u),e.drawArrays(e.TRIANGLES,0,3)},"draw")}}n(Q,"program");var fe=`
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
}`;var Ae=j+fe+`
uniform vec4 crest[8];
uniform sampler2D stones;
void main(){
  vec2 p=uv*dim/min(dim.x,dim.y);
  float rip=fbm(p*vec2(6.,10.)+.4);
  float sand=hash(floor(gl_FragCoord.xy));
  float bank=.68-.28*(uv.x-.5)+.087*(rip-.5)+.023*sin(13.*p.x);
  float surf=bank-uv.y;
  float foam=0.,runup=0.,wet=0.,normal=0.,backwash=0.,jab=0.;
  vec2 incline=vec2(.21,.94);
  float rock=texture(stones,uv).r;
  float dam=texture(stones,uv-.028*incline).r;
  float shelter=.54*dam+.29*texture(stones,uv-.061*incline).r+.17*texture(stones,uv-.095*incline).r;
  float shoal=smoothstep(.09,.65,rock+shelter);
  float channel=noise(vec2(71.*p.x-15.*p.y,3.*p.y));
  float noise1=fbm(vec2(8.,26.)*p+t*.10);
  float noise2=fbm(p*vec2(32.,54.)+noise1*2.1-t*.12);
  for(int i=0;i<8;i++){
    vec4 f=crest[i];
    if(f.z<0.||f.w==0.)continue;
    float dx=uv.x-f.x;
    float age=f.z-.39*abs(dx);
    if(age<=0.)continue;
    float local=f.w*exp(-3.4*dx*dx)*smoothstep(0.,.146,age);
    vec2 contact=(uv-f.xy)*dim/min(dim.x,dim.y);
    float d0=length(contact)-.228*f.z;
    jab+=f.w*sin(d0*143.)*exp(-1120.*d0*d0-4.3*f.z);
    float distance=clamp(.68-.28*(f.x-.5)-f.y,.089,.7)+.039*(rip-.5)+.09*dx*dx;
    float arrival=distance/.58+.165*shoal;
    float elapsed=max(0.,age-arrival);
    // Der auslaufende Kamm treibt einen dünnen Film gegen die Hangneigung.
    // Sein Impuls klingt unter Reibung ab, der nasse Streifen bleibt länger.
    float spread=.149*local*(.73+.31*noise1+.24*noise2+.19*channel)*(1.-.61*shelter-.22*rock);
    float t0=elapsed*2.78;
    float reach=spread*pow(t0,1.36)*exp(1.36*(1.-t0));
    runup+=reach;
    backwash+=reach*max(0.,t0-1.)*(.35+1.13*channel);
    wet=max(wet,spread*smoothstep(0.,.36,elapsed)*exp(-.88*max(0.,elapsed-.43)));
    float travel=sat(age/arrival);
    float d=surf-distance+distance*travel*(1.38-.38*travel)+reach;
    d+=(noise1-.5)*.064+(noise2-.5)*.037-.053*shoal;
    float amp=local*(.28+.72*smoothstep(-.08,.68,age/arrival))*exp(-2.12*elapsed);
    foam+=amp*exp(-pow(abs(d)*(24.-4.*noise1),2.))*(1.+.51*shoal);
    foam+=amp*.52*exp(-abs(d-.071)*19.)*smoothstep(.32,.71,noise2);
    normal+=amp*(exp(-pow(abs(d+.031)*21.,2.))-exp(-pow(abs(d-.029)*19.,2.)));
  }
  normal+=.55*jab;
  normal=normal*inversesqrt(1.+.26*normal*normal);
  backwash=.23*(1.-exp(-4.35*backwash));
  float coast=surf+.28*(1.-exp(-runup*3.57))+.043*(noise1-.49)+(.019+.139*backwash)*(noise2-.48);
  coast+=.017*jab-.062*shelter;
  float tide=smoothstep(.0,.14,coast);
  float humidity=1.-smoothstep(-.023,.044+wet*1.39,-surf);
  vec3 grain=vec3(.862,.713,.509)*(.77+.089*sand+.32*rip);
  vec2 floorP=p+vec2(.32,1.)*(.047*normal+.019*noise1+.025*noise2);
  if(hasPhoto){
    // Die trockene Bank bleibt am Ort, unter dem Kamm wandern die
    // Muschelreste entsprechend der örtlichen Brechung.
    vec2 at=.5+(uv-.5)*dim/max(dim.x,dim.y);
    at+=(floorP-p)*smoothstep(-.003,.06,coast)*.8;
    vec3 bed=texture(materialPhoto,at).rgb;
    grain=bed*(.80+.14*sand+.25*rip);
    channel=mix(channel,sat(.5+7.*(bed.g-textureLod(materialPhoto,at,4.).g)),.56);
  }
  grain*=1.-.29*humidity;
  float ripple=sin((floorP.y+floorP.x*.13)*253.+15.*fbm(floorP*11.));
  grain+=vec3(.052,.036,.026)*ripple*(1.-smoothstep(.12,.44,abs(surf)));
  // Der gröbere Saum markiert die höchste benetzte Stelle. Das
  // Wasser fliesst zwischen den Steinen in schmaleren Rinnen zurück.
  float deposit=exp(-abs(surf+.043+wet*1.19+.019*(channel-.5))*132.);
  grain*=1.-deposit*(.055+.185*sand)*sat(wet*12.)-.083*channel*humidity;
  grain+=.1*max(0.,jab);
  float deep=smoothstep(-.04,.68,surf);
  float flank=rock-.85*max(0.,coast)-.62*runup;
  float exposed=smoothstep(.059,.164,flank);
  vec2 pixel=1./vec2(textureSize(stones,0));
  float shade=texture(stones,uv-vec2(4.,7.)*pixel).r;
  float ambient=texture(stones,uv-vec2(1.,2.5)*pixel).r;
  grain*=1.-.41*shade-.28*ambient;
  vec3 basalt=vec3(0.);
  if(rock>.001){
    vec2 step=1./vec2(textureSize(stones,0));
    vec2 slopes=vec2(texture(stones,uv+vec2(step.x,0.)).r-texture(stones,uv-vec2(step.x,0.)).r,
                     texture(stones,uv+vec2(0.,step.y)).r-texture(stones,uv-vec2(0.,step.y)).r);
    float rockNoise=fbm(p*87.);
    vec3 N=normalize(vec3(-slopes*16.,1.));
    float light=clamp(dot(N,vec3(-.624,-.712,.39)),0.,1.);
    basalt=mix(vec3(.118,.146,.145),vec3(.479,.416,.303),rockNoise);
    basalt*=.49+light*.97+.3*rockNoise+.21*sand;
    basalt+=.37*pow(light,14.)*vec3(.81,.96,.97);
    grain=mix(grain,basalt,smoothstep(.036,.15,rock));
  }
  vec3 water=paint*(.52+.82*noise1+.09*noise2);
  water=mix(vec3(.45,.81,.69),water,deep);
  water=mix(grain,water,.15+.8*smoothstep(.0,.34,coast));
  water+=normal*vec3(.11,.21,.2)+.057*noise2;
  vec2 projected=floorP*13.+vec2(noise1,noise2)*1.07;
  water+=vec3(.39,.65,.59)*cells(projected)*tide*.18*(1.-deep*.75);
  water+=vec3(.08,.12,.12)*pow(noise2,3.)*tide;
  water*=1.-.21*smoothstep(.24,.73,surf);
  float edge=exp(-abs(coast)*28.);
  float wash=exp(-abs(flank-.084)*13.)*smoothstep(.008,.047,rock)*smoothstep(-.09,.01,coast);
  foam+=wash*(.38+sat(runup*7.+abs(normal))*.95);
  foam+=sat(backwash*4.1)*smoothstep(.2,.69,channel)*exp(-abs(coast-.04)*17.);
  edge+=.39*wash;
  float energy=1.-exp(-edge*(.68+.39*noise1)-foam*1.83);
  vec2 scum=p-vec2(.21,.94)*(runup-.6*backwash);
  float cells1=cells(scum*36.+noise1*4.+noise2);
  noise2=mix(noise2,noise(scum*vec2(59.,97.)+noise1*7.),sat(runup*4.+backwash*3.));
  float gaps=noise(scum*vec2(41.,61.)+.86*noise2);
  float froth=smoothstep(.47,.87,noise2*.57+.32*cells1+.32*energy+.06*sand+.235*gaps);
  float retreat=smoothstep(-.016,.006,coast)*(1.-smoothstep(.006,.04,coast));
  vec3 col=mix(grain,water,smoothstep(-.005,.008,coast));
  col*=1.-.17*retreat*sat(runup*11.)-.081*sat(normal+.5)*foam/(1.+foam);
  col=mix(col,vec3(.92,.98,.96)*(.77+.26*noise2+.085*sand),sat(froth*energy*1.42+edge*(.1+.26*gaps)));
  col+=vec3(.14,.15,.15)*pow(sat(noise2+normal*.22),9.)*energy;
  col=mix(col,basalt,exposed*(1.-.42*wash));
  col*=1.-.24*dot(uv-.5,uv-.5);
  color=vec4(finishColor(col),1.);
}`;function Re(r){let l=le(329),e=780/Math.min(r.w,r.h),t=Math.round(r.w*e),x=Math.round(r.h*e),s=ce(t,x);s.fillStyle="#000",s.fillRect(0,0,t,x),s.globalCompositeOperation="lighten";function f(a,m,d,u,o,i){s.save(),s.translate(a,m),s.rotate(i),s.scale(1,u);let p="rgb("+Math.round(255*o)+",0,0)";s.beginPath();let b=11+Math.floor(l()*7);for(let h=0;h<b;h++){let v=X*h/b,M=d*(.71+.39*l());s.lineTo(M*Math.cos(v),M*Math.sin(v))}s.closePath(),s.fillStyle=ue(s,-.09*d,-.07*d,1.15*d,p,[.55,"rgb("+Math.round(169*o)+",0,0)"],"#000"),s.fill(),s.restore()}n(f,"stone");for(let a=0;a<155;a++){let m=l(),d=.978-.185*m+.069*(l()-.5),u=.43+.092*m+.127*(l()-.5);f(d*t,u*x,3+Math.pow(l(),3)*22,.61+l()*.33,.23+.55*l(),l()*X)}for(let[a,m,d,u]of[[.994,.434,67,.7],[.958,.488,52,.6],[.913,.509,43,.78],[.885,.477,22,.78],[.813,.558,26,.87],[.786,.573,16,.69],[.116,.731,22,.69],[.155,.72,11,.81]])f(a*t,m*x,d,u,.76+.23*l(),-.71+1.32*l());for(let a=0;a<289;a++){let m=l(),d=.68-.28*(m-.5)+(l()-.54)*.365;f(m*t,d*x,1.14+9*l()**6*(.38+.62*Math.abs(2*m-1)),.69+l()*.28,.124+.42*l(),l()*X)}return s.canvas}n(Re,"beach");function he(r){$(r,"sand.webp",Pe)}n(he,"mount");function Pe(r,l){J(r,e=>{let t=Q(e,Ae),x=t.texture("stones");se(e,t,l),e.gl.uniform3fv(t.u.paint,Z(e.o.farbe));let s=[],f=new Float32Array(32),a=-1,m=null,d=0,u=0;function o(i,p,b,h=0){let v={x:i,y:p,z:h,w:b*e.o.hub,fading:!1};if(s.length<8){s.push(v);return}s[0].fading=!0,m=v}return n(o,"wave"),{resize(){x.image(Re(e),!0)},act(i,p){i==="intro"&&(o(.35,.65,1.15),o(.67,.23,.92,-.29)),(i==="start"||i==="key")&&o(p.x,p.y,1.31),i==="move"&&e.t-a>.11&&(o(p.x,p.y,.73),a=e.t)},step(i){let p=0;for(let b=s.length-1;b>=0;b--){let h=s[b];h.z+=i,h.fading&&(h.w*=Math.exp(-32*i)),h.w<.009||h.z>=5.38?s.splice(b,1):p=Math.max(p,Math.min(1,Math.max(0,4.2-h.z)*.5))}return m&&s.length<8&&(s.push(m),m=null),d+=(p-d)*-Math.expm1(-7.5*i),u+=d*i,s.length>0},draw(){f.fill(0),s.forEach((i,p)=>f.set([i.x,i.y,i.z,i.w],p*4)),e.gl.uniform4fv(t.u.crest,f),t.draw(u)}}},{gl:!0,pixels:115e4})}n(Pe,"start");var _e=Object.freeze({hub:1,farbe:"#13777a"}),D={id:"brandung",gruppe:"wasser",name:"Brandung",bild:"Gischt läuft über eine schräge Sandbank und lässt einen nassen Saum zurück.",tasten:"Mit den Pfeilen die Quelle verlegen und mit der Leertaste die Welle wiederholen."},ee=new WeakMap;function lt(r,l={},e="embed"){let t=typeof r=="string"?document.querySelector(r):r;if(!(t instanceof Element))throw new TypeError("Für die Szene fehlt der Zielcontainer.");ee.get(t)?.destroy();let x=n(w=>new URL(w,import.meta.url).href,"url"),s=window.matchMedia("(prefers-reduced-motion: reduce)"),f={get matches(){return s.matches||b.ruhig===!0}},a=e!=="card"&&["schrift","wechsel","wasser","physik","material","produkt"].includes(D.gruppe),m=D.gruppe==="film"&&!["card","hero"].includes(e),d=document.createElement("div"),u=document.createElement("div"),o=t.querySelector(":scope > img[data-startbild]")||new Image,i=[],p={intro:te,destroy:me,update:pe,scroll(w){if(v||f.matches)return;let y=Math.max(0,Math.min(1,Number(w)||0));if(!h||p.state!=="aktiv"){C=y;return}C=null,h.el.dispatchEvent(new CustomEvent("fx-scroll",{detail:{p:y}}))},get element(){return h?.el},get ready(){return N},get options(){return{...b}},get state(){return d.dataset.zustand}},b={..._e,...l},h=null,v=!1,M=!1,R=!1,k=null,C=null,S,A,N;ee.set(t,p),d.dataset.szene=D.id,d.dataset.zustand="wartet",d.style.cssText="display:block;isolation:isolate;box-sizing:border-box;position:relative;width:100%;margin:0;padding:0;border:none",u.style.cssText="box-sizing:border-box;display:block;width:100%;overflow:hidden;border-radius:inherit",o.alt=D.bild,o.style.cssText="position:absolute;display:block;inset:0;width:100%;height:100%;object-fit:var(--fx-fit,contain);background:var(--fx-bg,#071b1c);pointer-events:none",o.decoding="async",t.hasAttribute("data-standbild")||(o.src=x("vorschaubild.webp"),u.append(o)),d.append(u),t.append(d);function c(){let w=m&&!f.matches&&!M,y="var(--buehne, clamp(12rem, 56.25vw, 68svh))";d.style.height=w?"calc("+y+" + "+Math.max(.1,Number(b.weg)||1)*100+"svh)":m?"auto":"100%",d.style.minHeight=m?"":"var(--mindesthoehe, 0px)",u.style.position=w?"sticky":"relative",u.style.top=w?"var(--oben, 1rem)":"0px",u.style.height=m?y:"100%",!m&&u.offsetHeight<2&&(u.style.height=y)}n(c,"layout");function g(){N=new Promise(w=>{A=w})}n(g,"wait");function T(w){d.dataset.zustand=w,o.style.visibility="";let y=h;h=null,y?.close()}n(T,"pause");function P(){if(!(v||M)){if(f.matches&&!a){T("ruhig"),k=null,A(!1);return}if(!R||document.hidden){h&&(T("pausiert"),A(!1));return}h||de()}}n(P,"evaluate");function de(){d.dataset.zustand==="pausiert"&&g();let w=f.matches;d.dataset.zustand="lädt";let y=document.createElement("div");y.style.cssText="position:relative;overflow:hidden;isolation:isolate;display:block;box-sizing:border-box;width:100%;height:100%;margin:0;padding:0;opacity:0;touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent;outline-offset:-4px",e!=="card"?(y.tabIndex=w&&D.gruppe!=="wechsel"?-1:0,y.setAttribute("role","group"),y.setAttribute("aria-label",D.name+". "+D.tasten)):(y.setAttribute("aria-hidden","true"),y.style.pointerEvents="none"),u.append(y);let ae=new AbortController,_=ae.signal,W=new Set,V=[],U=new Map,H=0,re=!1;h={el:y,close:ve};function ve(){if(!_.aborted){ae.abort(),cancelAnimationFrame(H),W.clear(),U.clear();for(let E of V.reverse())try{E()}catch(L){console.warn(D.name,L)}V.length=0,y.remove()}}n(ve,"close");function q(E){typeof E=="function"&&(_.aborted?E():V.push(E))}n(q,"cleanup");function Y(E,L,z,I){_.aborted||(E.addEventListener(L,z,I),q(()=>E.removeEventListener(L,z,I)))}n(Y,"on");function ge(E){let L="",z=n(()=>{if(_.aborted)return;let I=y.clientWidth,B=y.clientHeight,oe=Math.min(Math.max(1,Number(b.aufnahmeSkala)||devicePixelRatio||1),2),ie=I+"/"+B+"/"+oe;if(!(I<1||B<1||L===ie)){L=ie;try{E(I,B,oe)}catch(ye){F(ye)}}},"resize");if(typeof ResizeObserver=="function"){let I=new ResizeObserver(z);I.observe(y),q(()=>I.disconnect())}Y(window,"resize",z,{passive:!0}),z()}n(ge,"size");function ne(E){_.aborted||w||(U.has(E)||U.set(E,performance.now()),W.add(E),H||(H=requestAnimationFrame(xe)))}n(ne,"frame");function xe(E){if(H=0,_.aborted||!R||document.hidden)return;let L=Array.from(W);W.clear();for(let z of L){if(_.aborted)break;let I=Math.min(.05,Math.max(0,(E-U.get(z))/1e3));try{z(I,E)&&!_.aborted?(U.set(z,E),ne(z)):U.delete(z)}catch(B){F(B)}}}n(xe,"step");function be(){_.aborted||re||(re=!0,d.dataset.zustand=w?"ruhig":"aktiv",y.style.opacity="1",o.style.visibility="hidden",A(!0),queueMicrotask(()=>{!_.aborted&&C!==null&&p.scroll(C),!_.aborted&&k&&te(k)}))}n(be,"ready");function F(E){_.aborted||(E&&console.warn(D.name,E),M=!0,b.foto&&/^(blob:|data:image\/|https?:|\.\/)/.test(b.foto)&&(o.src=x(b.foto),o.style.objectFit="cover"),T("standbild"),c(),A(!1))}n(F,"fail");async function we(){let E={el:y,o:b,on:Y,size:ge,frame:ne,cleanup:q,signal:_,url:x,ready:be,fail:F,mode:e,track:d,stage:u,pinned:m,reduced:w},L=Le(D.gruppe==="wasser"?"wasser":D.gruppe==="physik"?"physik":"studio",_);if(!L){F();return}q(L.release),Y(L.canvas,"webglcontextlost",()=>F()),E.gpu=L,_.aborted||q(await he(E))}n(we,"create"),we().catch(F)}n(de,"start");function te(w={x:.53,y:.46}){if(!(v||M||f.matches)){if(!h||p.state!=="aktiv"){k=w;return}k=null,h.el.dispatchEvent(new CustomEvent("fx-intro",{detail:w}))}}n(te,"intro");function pe(w={}){return v||(A(!1),T("wartet"),b={...b,...w},M=!1,g(),c(),P()),p}n(pe,"update");function me(){if(!v){v=!0,A(!1),S?.disconnect();for(let w of i)w();T("beendet"),d.remove(),ee.delete(t)}}n(me,"destroy");function O(){v||(A(!1),T("wartet"),k=null,M=!1,g(),c(),P())}if(n(O,"accessibility"),g(),c(),document.addEventListener("visibilitychange",P),i.push(()=>document.removeEventListener("visibilitychange",P)),s.addEventListener?(s.addEventListener("change",O),i.push(()=>s.removeEventListener("change",O))):(s.addListener(O),i.push(()=>s.removeListener(O))),"IntersectionObserver"in window)S=new IntersectionObserver(w=>{R=w[w.length-1].isIntersecting,P()}),S.observe(u);else{let w=n(()=>{let y=u.getBoundingClientRect();R=y.bottom>0&&y.top<innerHeight&&y.right>0&&y.left<innerWidth,P()},"visibility");window.addEventListener("scroll",w,{passive:!0}),i.push(()=>window.removeEventListener("scroll",w)),w()}return P(),p}n(lt,"init");function Le(r,l){if(l.aborted)return null;let e=Symbol.for("fschrx.webgl2.2"),t=document[e]??=new Set,x=r!=="wasser";function s(o,i=!1){t.delete(o)&&(clearTimeout(o.timer),o.canvas.removeEventListener("webglcontextlost",o.verlust),!i&&!o.gl.isContextLost()&&o.gl.getExtension("WEBGL_lose_context")?.loseContext())}n(s,"weg");let f;for(let o of t)if(!o.vergeben){if(o.gl.isContextLost()){s(o,!0);continue}if(o.typ===r){f=o;break}}if(!f){if(t.size>=8){let p=Array.from(t).find(b=>!b.vergeben);if(p)s(p);else return null}let o=document.createElement("canvas"),i=o.getContext("webgl2",{preserveDrawingBuffer:!0,antialias:x,alpha:!1,depth:x,stencil:!1,powerPreference:"low-power",premultipliedAlpha:!x});if(!i)return null;f={typ:r,canvas:o,gl:i,vergeben:!1,timer:0},f.verlust=()=>s(f,!0),o.addEventListener("webglcontextlost",f.verlust),t.add(f)}clearTimeout(f.timer),f.vergeben=!0;let{gl:a,canvas:m}=f,d=!1;function u(){if(!d){if(d=!0,m.remove(),f.vergeben=!1,a.isContextLost()){s(f,!0);return}a.bindVertexArray(null),a.useProgram(null),a.bindFramebuffer(a.FRAMEBUFFER,null),a.bindRenderbuffer(a.RENDERBUFFER,null),a.bindBuffer(a.ARRAY_BUFFER,null),a.bindBuffer(a.ELEMENT_ARRAY_BUFFER,null),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,null),a.bindTexture(a.TEXTURE_CUBE_MAP,null),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!1),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a.pixelStorei(a.UNPACK_ALIGNMENT,4),a.pixelStorei(a.UNPACK_COLORSPACE_CONVERSION_WEBGL,a.BROWSER_DEFAULT_WEBGL),a.disable(a.CULL_FACE),a.disable(a.SCISSOR_TEST),a.disable(a.BLEND),a.disable(a.DEPTH_TEST),a.depthMask(!0),a.depthFunc(a.LESS),a.colorMask(!0,!0,!0,!0),a.clearColor(0,0,0,0),a.clearDepth(1),m.width=m.height=1,a.viewport(0,0,1,1);for(let o of Array.from(m.attributes))["width","height"].includes(o.name)||m.removeAttribute(o.name);document.hidden||Array.from(t).filter(o=>!o.vergeben&&o.typ===r).length>3?s(f):f.timer=setTimeout(()=>{f.vergeben||s(f)},12e3)}}return n(u,"release"),{canvas:m,gl:a,release:u}}n(Le,"ausleihen");export{lt as init,_e as options};
