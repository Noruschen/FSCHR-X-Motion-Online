var be=Object.defineProperty;var s=(i,T)=>be(i,"name",{value:T,configurable:!0});function Z(i,T,e){if(Array.isArray(T)){let h=T.map(d=>new Promise(r=>Z(i,d,(w,v)=>r(v))));Promise.all(h).then(d=>{i.signal.aborted||e(i,...d)}).catch(d=>i.fail(d));return}let o=new Image;function x(h){if(o.onload=o.onerror=null,!i.signal.aborted)try{e(i,h)}catch(d){i.fail(d)}}s(x,"finish"),o.onload=()=>x(o),o.onerror=()=>x(null),i.cleanup(()=>{o.onload=o.onerror=null,o.removeAttribute("src")}),o.src=i.url(T)}s(Z,"stock");function ie(i,T,e){let o=!e&&document.createElement("canvas");o&&(o.width=o.height=1),T.texture("materialPhoto",!0).image(e||o,!0),i.gl.uniform1i(T.u.hasPhoto,e?1:0)}s(ie,"materialMap");var J=`
uniform sampler2D materialPhoto;
uniform bool hasPhoto;
`,Me=J+`
vec3 panorama(vec3 d,float level){
  d=normalize(d);
  vec2 at=vec2(.5+atan(d.x,d.z)*.159154943,.5-asin(clamp(d.y,-1.,1.))*.318309886);
  vec3 sampleA=textureLod(materialPhoto,at,level).rgb;
  float seam=min(at.x,1.-at.x);
  if(seam>.034)return sampleA;
  vec3 sampleB=textureLod(materialPhoto,vec2(1.-at.x,at.y),level).rgb;
  return mix(.5*(sampleA+sampleB),sampleA,smoothstep(.0,.034,seam));
}
`,_e=J+`
// Der Blick in die Baumkronen ist eine Aufnahme nach oben. Eine
// Projektion auf die obere Halbkugel vermeidet eine Naht im Zenit.
vec3 canopyLight(vec3 d,float level){
  d=normalize(d);
  vec2 at=.5+vec2(.57,.83)*d.xz;
  vec2 size=vec2(textureSize(materialPhoto,0));
  float footprint=max(length(dFdx(at)*size),length(dFdy(at)*size));
  return textureLod(materialPhoto,at,max(level,log2(max(1.,footprint)))).rgb;
}
`,le=J+`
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
`;var N=s((i,T=0,e=1)=>Math.min(e,Math.max(T,i)),"clamp"),Ie=2*Math.PI;function se(i=25){return()=>(i=Math.imul(i,1664525)+1013904223>>>0)/4294967296}s(se,"random");function ce(i){return[1,3,5].map(T=>parseInt(i.slice(T,T+2),16)/255)}s(ce,"rgb");function fe(i,T,e={}){let{el:o,on:x,cleanup:h,frame:d,signal:r,size:w,mode:v}=i,a=i.gpu?.canvas||document.createElement("canvas");a.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none",a.setAttribute("aria-hidden","true");let n=i.gpu?.gl||e.gl&&a.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:"low-power"});if(e.gl&&!n){i.fail();return}o.append(a),n&&(x(a,"webglcontextlost",()=>{r.aborted||i.fail()}),i.gpu||h(()=>{n.isContextLost()||n.getExtension("WEBGL_lose_context")?.loseContext()}));let f={ctx:i,canvas:a,gl:n,c:n?null:a.getContext("2d"),o:i.o,w:0,h:0,d:1,t:0,age:100,mode:v},E,y=!1,p=null,m=null,R={x:.52,y:.47},L=e.hz||120,A=0,I=s(l=>{if(r.aborted||!y)return!1;A+=Math.max(0,l)*L;let c=!0;for(;A>=1-1e-9;)if(f.t+=1/L,f.age+=1/L,A--,c=E.step(1/L),!c){A=0;break}return E.draw(),!!c},"tick"),P=s((l,c)=>{y&&(f.age=0,E.act(l,c),d(I))},"act");try{E=T(f)}catch(l){console.error(l),i.fail();return}w((l,c,_)=>{if(l<2||c<2||r.aborted)return;let t=Math.min(_,v==="card"?1.4:2,Math.sqrt((e.pixels||165e4)/(l*c)));f.w=l,f.h=c,f.d=t,a.width=Math.round(l*t),a.height=Math.round(c*t),n?n.viewport(0,0,a.width,a.height):f.c.setTransform(t,0,0,t,0,0),E.resize(),E.draw(),y||(y=!0,i.ready())});let M=s(l=>{let c=o.getBoundingClientRect();return{x:N((l.clientX-c.left)/c.width),y:N((l.clientY-c.top)/c.height),time:l.timeStamp}},"point");if(i.reduced){o.tabIndex=-1,o.style.touchAction="auto";return}if(x(o,"fx-intro",l=>{p===null&&P("intro",{x:l.detail?.x??.5,y:l.detail?.y??.45})}),v==="card")return;x(o,"pointerdown",l=>{if(!(p!==null||l.button!==0)){if(p=l.pointerId,m=R=M(l),o.hasPointerCapture&&!o.hasPointerCapture(p))try{o.setPointerCapture(p)}catch{}P("start",m)}}),x(o,"pointermove",l=>{if(p!==l.pointerId&&(!e.hover||l.pointerType!=="mouse"||p!==null))return;let c=M(l);m&&Math.hypot((c.x-m.x)*f.w,(c.y-m.y)*f.h)<1.7||(P(p===null?"hover":"move",{...c,last:m}),m=R=c)});let u=s(l=>{if(l.pointerId!==p)return;let c=l.type!=="pointerup";if(!c){let _=M(l);Math.hypot((_.x-m.x)*f.w,(_.y-m.y)*f.h)>1.7&&(P("move",{..._,last:m}),m=R=_)}p=null,P("end",{...m,last:m,cancel:c}),m=null},"end");for(let l of["pointerup","pointercancel","lostpointercapture"])x(o,l,u);let U=s(()=>{p!==null&&u({pointerId:p,type:"pointercancel"})},"stop");x(window,"blur",U),x(o,"pointerleave",()=>{p===null&&(m=null)}),x(o,"keydown",l=>{if(l.key==="Escape"&&U(),l.altKey||l.ctrlKey||l.metaKey||p!==null)return;let c=+(l.key==="ArrowRight")-+(l.key==="ArrowLeft"),_=+(l.key==="ArrowDown")-+(l.key==="ArrowUp");if(!c&&!_&&l.key!==" "&&l.key!=="Enter"||(l.preventDefault(),l.repeat&&!c&&!_))return;let t=R;R={x:N(R.x+.072*c,.06,.94),y:N(R.y+.085*_,.06,.94)},P("key",{...R,last:t,dx:c,dy:_})})}s(fe,"atelier");var ye=`#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  uv=vec2(p.x,1.-p.y);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`,we=`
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
}`;function ue(i,T){let{gl:e}=i,o=e.createProgram();i.ctx.cleanup(()=>e.deleteProgram(o));function x(a,n){let f=e.createShader(a);if(e.shaderSource(f,n),e.compileShader(f),!e.getShaderParameter(f,e.COMPILE_STATUS)){let E=e.getShaderInfoLog(f);throw e.deleteShader(f),Error(E)}e.attachShader(o,f),e.deleteShader(f)}if(s(x,"use"),x(e.VERTEX_SHADER,ye),x(e.FRAGMENT_SHADER,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
out vec4 color;
uniform vec2 dim;
uniform float t;
uniform vec3 paint;
${we}
${T}`),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))throw Error(e.getProgramInfoLog(o));e.useProgram(o);let h={};for(let a=0;a<e.getProgramParameter(o,e.ACTIVE_UNIFORMS);a++){let n=e.getActiveUniform(o,a).name.replace(/\[0\]$/,"");h[n]=e.getUniformLocation(o,n)}let d=0,r=[],w=s((a,n=!1)=>{let f=e.createTexture(),E=d++,y=0,p=0,m=0;r.push(f);function R(){e.activeTexture(e.TEXTURE0+E),e.bindTexture(e.TEXTURE_2D,f)}return s(R,"bind"),R(),e.uniform1i(h[a],E),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,n?e.MIRRORED_REPEAT:e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,n?e.MIRRORED_REPEAT:e.CLAMP_TO_EDGE),{image(L,A=!1){R(),y=p=m=0,e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,L),A&&(e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR))},floats(L,A,I,P=!1){R();let M=P?e.RGBA:e.RED;L===y&&A===p&&m===M?e.texSubImage2D(e.TEXTURE_2D,0,0,0,L,A,M,e.FLOAT,I):(e.texImage2D(e.TEXTURE_2D,0,P?e.RGBA16F:e.R16F,L,A,0,M,e.FLOAT,I),y=L,p=A,m=M)}}},"texture");return i.ctx.cleanup(()=>{for(let a of r)e.deleteTexture(a)}),{texture:w,u:h,draw:s((a=i.t)=>{e.uniform2f(h.dim,i.w,i.h),e.uniform1f(h.t,a),e.drawArrays(e.TRIANGLES,0,3)},"draw")}}s(ue,"program");var Ee=le+`
uniform sampler2D speed;
uniform float impact;
uniform float hit;
uniform vec4 drops[24];
uniform vec2 scale;
float bell(float x){return exp(-x*x);}
uniform float wet;
vec3 tiles(vec2 p){
  // Dünne Glasur auf handgeformten Keramikriemchen. Der hohe Glanz sitzt
  // auf der sanft gekrümmten Flanke und bricht an der unglasierten Fuge.
  vec2 q=p*vec2(6.5,5.);
  q.x+=.5*mod(floor(q.y),2.);
  vec2 k=floor(q),r=fract(q)-.5;
  float relief=noise(q*11.);
  r+=.009*(noise(q*2.)-.5)+.004*(relief-.5);
  float d=max(abs(r.x),abs(r.y));
  float vary=hash(k);
  vec3 tile=mix(vec3(.107,.206,.201),paint,.68);
  tile*=.73+.51*vary+.18*relief+.13*noise(q*3.);
  if(hasPhoto){
    vec2 pore=glaze(q,.52);
    tile*=pore.x;
    tile+=vec3(.64,.86,.88)*pore.y*(.21+.36*bell((r.y+.24)*5.));
  }
  tile+=vec3(.10,.13,.09)*smoothstep(.15,.49,r.y);
  tile+=vec3(.17,.21,.19)*bell((r.y+.461)*47.);
  tile*=1.-.38*bell((r.y-.47)*40.);
  tile+=.08*bell((r.x+.466)*60.);
  tile=mix(tile,vec3(.054,.10,.101),smoothstep(.476,.497,d));
  float shine=bell((r.y+.151-.09*noise(q*3.))*8.)*bell((r.x+.15)*2.);
  return tile*(1.37-.88*p.y)+(.08+.31*shine)*bell((p.x*.41+p.y-.55)*5.);
}
vec3 brass(float v){
  float stripe=.24+.45*bell((v-.27)*4.)+.36*bell((v-.87)*17.);
  return vec3(1.,.675,.33)*stripe+vec3(.81,.79,.61)*bell((v-.22)*13.);
}
void main(){
  vec2 p=(uv-.5)*scale+.5;
  float x=p.x,y=p.y;
  vec3 col=tiles(p);
  vec2 jetRoot=vec2(.241,.232);
  float flow=texture(speed,vec2(.0,.5)).g;
  // Der Gusskörper hat einen Kragen, griffige Rändelung und eine abgerundete Lippe.
  float shoulder=step(.113,x)*(1.-step(.213,x));
  float outer=.065+.019*shoulder+.008*smoothstep(.214,.232,x);
  float lip=(y-jetRoot.y)/outer;
  float ring=length(vec2((x-jetRoot.x)/.025,lip));
  col*=1.-.31*bell(max(.0,abs(y-.312)-.065)*17.)*(1.-smoothstep(.25,.41,x));
  if((x<jetRoot.x&&abs(lip)<1.)||ring<1.){
    float q=.5+.5*lip;
    col=brass(q)*(.95+.08*noise(vec2(x*133.,q*391.)));
    float metal=clamp((x-.115)/.095,0.,1.);
    if(shoulder>.5){
      col*=.76+.128*cos(metal*113.+.27*lip)+.10*cos(metal*56.5);
      col+=.27*bell((metal-.039)*49.)+.21*bell((metal-.954)*39.);
      col*=1.-.55*bell((metal-.866)*32.);
    }
    if(x>.212)col*=.72+.48*bell((x-.232)*210.);
    if(x>.212&&ring<1.){
      col=brass(.5-.5*lip)*(.85+.52*bell((ring-.91)*21.));
      col=mix(vec3(.023,.037,.029)+vec3(.17,.128,.058)*bell((ring-.73)*36.),col,smoothstep(.76,.82,ring));
    }
  }
  // Vor dem Öffnen hängt ein letzter Tropfen an der Unterkante.
  float hang=(1.-smoothstep(.0,.24,flow))*(.91+.09*wet);
  if(hang>.01&&x>.183&&x<.281&&y>.29){
    vec2 bead=(p-vec2(.235,.302+.043*hang))*vec2(1.49,1.);
    float r=.026*hang;
    vec2 n=bead/max(.0001,r);
    float d=length(n);
    float neck=abs(n.x)+.41*bell((n.y+1.34)*2.);
    float mask=max(1.-smoothstep(.89,1.05,d),(1.-smoothstep(.47,.7,neck))*step(n.y,-.43));
    vec3 glint=tiles(p-n*.145)*.64+.21+.91*bell(length(n+vec2(.33,.52))*3.7);
    glint+=vec3(.34,.39,.29)*bell((d-.84)*9.)*sat(n.y+.2);
    col=mix(col,glint,mask*hang);
  }
  float tick=sqrt(sat((y-jetRoot.y)/.546));
  vec2 jet,delta,velocity;
  for(int j=0;j<4;j++){
    vec3 parcel=texture(speed,vec2(tick,.5)).rgb;
    jet=parcel.xy;
    velocity=vec2(1.49*(jet.x+tick*parcel.z),1.052*tick);
    delta=(p-jetRoot-vec2(tick*jet.x,.526*tick*tick))*vec2(1.49,1.);
    if(j<3)tick=sat(tick+clamp(dot(delta,velocity)/max(.012,dot(velocity,velocity)),-.069,.069));
  }
  float r=1.49*jet.x;
  float radius=.051*sqrt(max(0.,jet.y*r/max(.05,length(vec2(r,1.052*tick)))));
  float age=t-.4961*tick;
  float twist=noise(vec2(age*12.6,tick*3.9))-.5;
  float glint=noise(vec2(age*36.,x*73.+tick*13.));
  float corrugation=sin(age*74.+4.*twist)*sin(age*127.);
  radius*=1.-.17*smoothstep(0.,.18,tick)+twist*tick*(.28+.17*tick)+.089*corrugation*tick;
  vec2 perpendicular=vec2(velocity.y,-velocity.x)/max(length(velocity),.01);
  float dist=dot(delta,perpendicular)/max(.0002,radius)+(.039+.129*tick*tick)*(glint-.5);
  float norm=abs(dist);
  if(norm<1.&&length(delta)<radius*1.27&&jet.y>.012&&y>=jetRoot.y-.052&&y<.772&&x>jetRoot.x-.0187*sqrt(sat(1.-pow(abs(y-jetRoot.y)/.055,2.)))){
    vec2 n=perpendicular*dist;
    vec3 ref=tiles(p-(.068+.083*norm*norm)*(n+.17*twist*tick*perpendicular.yx));
    float fresnel=pow(min(1.,norm),3.);
    vec3 film=mix(ref,vec3(.36,.62,.57),.23);
    film+=vec3(.71,.57,.36)*bell((dist-.37-.026*corrugation)*8.)*exp(-tick*4.6);
    film-=vec3(.22,.17,.134)*bell((dist+.71+twist*.11)*18.);
    float shine=dist+.13*tick*twist;
    film+=vec3(.57,.89,.91)*(bell((shine-.76)*13.)+.43*bell((shine+.53)*18.))*(.48+.76*glint);
    film+=.14*fresnel+.116*glint-.17*bell((dist+.29)*8.);
    film+=.22*bell((dist+.22*sin(age*21.+tick*3.))*37.)*(.6+twist);
    col=mix(col,film,smoothstep(0.,.06,1.-norm));
  }
  float dx=x-impact;
  float wave=hit*exp(-abs(dx)*6.5);
  float height=texture(speed,vec2(sat(x),.5)).a;
  float surfaceY=.758+.0024*(noise(vec2(x*63.,2.))-.5)+.016*height-.006*wave*(sin(89.*abs(dx)-13.*t)+.92*glint);
  if(y>surfaceY){
    float depth=y-surfaceY;
    vec2 bend=vec2(.037*sin(y*111.+t*4.),.011)*wave+vec2(.028,.024)*height*exp(-depth*7.);
    float rings=length(vec2(dx,depth*3.4));
    float rim=cos(rings*97.-t*17.)*exp(-rings*4.9)*hit;
    bend+=vec2(.024,.042)*rim;
    vec2 ref=vec2(x,1.51-y)+bend+.026*(noise(vec2(x*11.,depth*112.))-.5)*vec2(.59,1.1);
    col=mix(tiles(ref),paint,.32+.37*sat(depth*4.));
    float light=sin(14.*ref.x+11.*ref.y+2.*sin(ref.y*18.)+3.*rim);
    col+=.14*bell((light+.39)*3.6)*sat(depth*9.);
    col+=vec3(.35,.53,.56)*max(0.,rim)*hit;
    float cavity=bell((dx-depth*.21)*22.)*exp(-depth*7.)*hit;
    col+=vec3(.23,.41,.43)*cavity*noise(vec2(x*91.,y*72.-11.*t));
    col+=.43*bell((depth-.006)*291.)+.36*wave*glint*exp(-depth*14.);
    float air=noise(vec2(p.x*221.,p.y*240.-18.*t));
    col+=vec3(.56,.82,.77)*wave*exp(-depth*13.)*smoothstep(.61,.84,air);
    col+=.21*wave*exp(-depth*33.)*cos(88.*depth);
    col*=.97-.73*depth;
    if(depth<.004)col=mix(col,vec3(.79,.98,.91),.74+.15*glint);
  }
  for(int i=0;i<24;i++){
    vec4 drop=drops[i];
    if(drop.z==0.)continue;
    vec2 d=(p-drop.xy)*vec2(1.49,1.)/drop.z;
    if(dot(d,d)<1.&&y<=surfaceY){
      vec3 ref=tiles(p-.045*d);
      float hot=bell(length(d+vec2(.28,.43))*2.8);
      col=mix(col,ref+.52*hot+.37*dot(d,d),drop.w);
    }
  }
  col*=1.-.72*dot(uv-.5,uv-.5);
  color=vec4(finishColor(col),1.);
}`;function de(i){Z(i,"glasur.webp",Re)}s(de,"mount");function Re(i,T){fe(i,e=>{let o=ue(e,Ee),x=e.gl,h=o.u,d=o.texture("speed"),r=se(48);ie(e,o,T);let w=new Float32Array(128),v=new Float32Array(128),a=new Float32Array(512),n=[],f=new Float32Array(96);x.uniform3fv(h.paint,ce(e.o.farbe));let E=.462,y=0,p=.462,m=0,R=0,L=0,A=.703,I=0,P=0,M=!1;for(let u=0;u<128;u++)a[4*u]=p;return{resize(){let u=Math.min(e.w,e.h*1.49);x.uniform2f(h.scale,e.w/u,e.h/u*1.49)},act(u,U){if(u==="end"){M=!1,U.cancel&&(I=0);return}M=u==="start"||u==="move",E=N((u==="intro"?.486:.17+.491*U.x)*e.o.druck,.12,.716),u==="key"&&U.dy&&(E*=1-.13*U.dy),I=u==="intro"?1.54:1.15},step(u){let U=p,l=y;for(I=Math.max(0,I-u),m=N(m+((E-p)*99-m*16.5)*u,-.79,.79),p=N(p+m*u,.116,.735),y+=(Number(M||I>0)-y)*(1-Math.exp(-12*u)),R+=u*256;R>=1;){a.copyWithin(4,0,508);let t=N(1-(R-1)/(u*256));a[0]=U+t*(p-U),a[1]=l+t*(y-l),a[1]<.016&&(a[1]=0),R--}for(let t=0;t<128;t++)a[4*t+2]=63.5*(a[4*Math.min(t+1,127)]-a[4*Math.max(t-1,0)]);let c=a[509];if(L+=(c-L)*(1-Math.exp(-5*u)),c>.04)for(A=.241+a[508],P=Math.min(2,P+u*83*c);P>=1&&n.length<24;)if(P--,r()<.17){let t=.45+.43*r(),z=a[4*Math.floor(t*127)];n.push({x:.241+t*z,y:.232+.526*t*t-.012,vx:z*2+.41*r(),vy:2.104*t-.35*r(),r:.0028+.0086*r()})}else n.push({x:A+(r()-.5)*.051,y:.75,vx:r()*.89-.34,vy:-.15-r()*1.04*c,r:.0031+.008*r()});for(let t of n){let z=.0033/t.r;t.vy+=u*(4.208-z*t.vy),t.vx*=Math.exp(-u*z),t.y+=t.vy*u,t.x+=t.vx*u}for(let t=n.length-1;t>=0;t--){let z=n[t],B=N(Math.round(127*z.x),1,126);z.y>.758+.015*w[B]&&(v[B]+=z.vy*z.r*93,n.splice(t,1))}let _=0;for(let t=1;t<127;t++){let z=((t/127-A)*32)**2,B=z<10?c*476*(1-2*z)*Math.exp(-z):0,W=Math.min(t,127-t),V=4.7+(W<9?(9-W)*3.2:0);v[t]+=u*(4900*(w[t-1]+w[t+1]-2*w[t])+B-V*v[t])}for(let t=1;t<127;t++)w[t]+=u*v[t],_=Math.max(_,Math.abs(w[t])+.02*Math.abs(v[t])),a[4*t+3]=w[t];return M||I>0||y>.003||L>.004||n.length>0||_>.009||e.age<1.53},draw(){d.floats(128,1,a,!0),x.uniform1f(h.wet,Math.exp(-e.age*2)*Math.sin(e.age*14)),x.uniform1f(h.hit,L),x.uniform1f(h.impact,A),f.fill(0),n.forEach((u,U)=>f.set([u.x,u.y,u.r,.97],4*U)),x.uniform4fv(h.drops,f),o.draw()}}},{gl:!0,pixels:11e5})}s(Re,"start");var ke=Object.freeze({druck:1,farbe:"#185c61"}),j={id:"quellstrahl",gruppe:"wasser",name:"Quellstrahl",bild:"Ein klarer Wasserstrahl fällt in ein Becken und wirft Spritzer auf.",tasten:"Links und rechts ändern die Weite, oben und unten variieren den Druck und die Leertaste öffnet die Quelle."},ee=new WeakMap;function Ge(i,T={},e="embed"){let o=typeof i=="string"?document.querySelector(i):i;if(!(o instanceof Element))throw new TypeError("Für die Szene fehlt der Zielcontainer.");ee.get(o)?.destroy();let x=s(g=>new URL(g,import.meta.url).href,"url"),h=window.matchMedia("(prefers-reduced-motion: reduce)"),d={get matches(){return h.matches||y.ruhig===!0}},r=e!=="card"&&["schrift","wechsel","wasser","physik","material","produkt"].includes(j.gruppe),w=j.gruppe==="film"&&!["card","hero"].includes(e),v=document.createElement("div"),a=document.createElement("div"),n=o.querySelector(":scope > img[data-startbild]")||new Image,f=[],E={intro:B,destroy:V,update:W,scroll(g){if(m||d.matches)return;let b=Math.max(0,Math.min(1,Number(g)||0));if(!p||E.state!=="aktiv"){I=b;return}I=null,p.el.dispatchEvent(new CustomEvent("fx-scroll",{detail:{p:b}}))},get element(){return p?.el},get ready(){return u},get options(){return{...y}},get state(){return v.dataset.zustand}},y={...ke,...T},p=null,m=!1,R=!1,L=!1,A=null,I=null,P,M,u;ee.set(o,E),v.dataset.szene=j.id,v.dataset.zustand="wartet",v.style.cssText="display:block;isolation:isolate;box-sizing:border-box;position:relative;width:100%;margin:0;padding:0;border:none",a.style.cssText="box-sizing:border-box;display:block;width:100%;overflow:hidden;border-radius:inherit",n.alt=j.bild,n.style.cssText="position:absolute;display:block;inset:0;width:100%;height:100%;object-fit:var(--fx-fit,contain);background:var(--fx-bg,#071b1c);pointer-events:none",n.decoding="async",o.hasAttribute("data-standbild")||(n.src=x("vorschaubild.webp"),a.append(n)),v.append(a),o.append(v);function l(){let g=w&&!d.matches&&!R,b="var(--buehne, clamp(12rem, 56.25vw, 68svh))";v.style.height=g?"calc("+b+" + "+Math.max(.1,Number(y.weg)||1)*100+"svh)":w?"auto":"100%",v.style.minHeight=w?"":"var(--mindesthoehe, 0px)",a.style.position=g?"sticky":"relative",a.style.top=g?"var(--oben, 1rem)":"0px",a.style.height=w?b:"100%",!w&&a.offsetHeight<2&&(a.style.height=b)}s(l,"layout");function c(){u=new Promise(g=>{M=g})}s(c,"wait");function _(g){v.dataset.zustand=g,n.style.visibility="";let b=p;p=null,b?.close()}s(_,"pause");function t(){if(!(m||R)){if(d.matches&&!r){_("ruhig"),A=null,M(!1);return}if(!L||document.hidden){p&&(_("pausiert"),M(!1));return}p||z()}}s(t,"evaluate");function z(){v.dataset.zustand==="pausiert"&&c();let g=d.matches;v.dataset.zustand="lädt";let b=document.createElement("div");b.style.cssText="position:relative;overflow:hidden;isolation:isolate;display:block;box-sizing:border-box;width:100%;height:100%;margin:0;padding:0;opacity:0;touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent;outline-offset:-4px",e!=="card"?(b.tabIndex=g&&j.gruppe!=="wechsel"?-1:0,b.setAttribute("role","group"),b.setAttribute("aria-label",j.name+". "+j.tasten)):(b.setAttribute("aria-hidden","true"),b.style.pointerEvents="none"),a.append(b);let te=new AbortController,D=te.signal,K=new Set,$=[],q=new Map,Y=0,re=!1;p={el:b,close:pe};function pe(){if(!D.aborted){te.abort(),cancelAnimationFrame(Y),K.clear(),q.clear();for(let k of $.reverse())try{k()}catch(S){console.warn(j.name,S)}$.length=0,b.remove()}}s(pe,"close");function X(k){typeof k=="function"&&(D.aborted?k():$.push(k))}s(X,"cleanup");function Q(k,S,C,F){D.aborted||(k.addEventListener(S,C,F),X(()=>k.removeEventListener(S,C,F)))}s(Q,"on");function he(k){let S="",C=s(()=>{if(D.aborted)return;let F=b.clientWidth,O=b.clientHeight,oe=Math.min(Math.max(1,Number(y.aufnahmeSkala)||devicePixelRatio||1),2),ae=F+"/"+O+"/"+oe;if(!(F<1||O<1||S===ae)){S=ae;try{k(F,O,oe)}catch(xe){G(xe)}}},"resize");if(typeof ResizeObserver=="function"){let F=new ResizeObserver(C);F.observe(b),X(()=>F.disconnect())}Q(window,"resize",C,{passive:!0}),C()}s(he,"size");function ne(k){D.aborted||g||(q.has(k)||q.set(k,performance.now()),K.add(k),Y||(Y=requestAnimationFrame(me)))}s(ne,"frame");function me(k){if(Y=0,D.aborted||!L||document.hidden)return;let S=Array.from(K);K.clear();for(let C of S){if(D.aborted)break;let F=Math.min(.05,Math.max(0,(k-q.get(C))/1e3));try{C(F,k)&&!D.aborted?(q.set(C,k),ne(C)):q.delete(C)}catch(O){G(O)}}}s(me,"step");function ve(){D.aborted||re||(re=!0,v.dataset.zustand=g?"ruhig":"aktiv",b.style.opacity="1",n.style.visibility="hidden",M(!0),queueMicrotask(()=>{!D.aborted&&I!==null&&E.scroll(I),!D.aborted&&A&&B(A)}))}s(ve,"ready");function G(k){D.aborted||(k&&console.warn(j.name,k),R=!0,y.foto&&/^(blob:|data:image\/|https?:|\.\/)/.test(y.foto)&&(n.src=x(y.foto),n.style.objectFit="cover"),_("standbild"),l(),M(!1))}s(G,"fail");async function ge(){let k={el:b,o:y,on:Q,size:he,frame:ne,cleanup:X,signal:D,url:x,ready:ve,fail:G,mode:e,track:v,stage:a,pinned:w,reduced:g},S=Te(j.gruppe==="wasser"?"wasser":j.gruppe==="physik"?"physik":"studio",D);if(!S){G();return}X(S.release),Q(S.canvas,"webglcontextlost",()=>G()),k.gpu=S,D.aborted||X(await de(k))}s(ge,"create"),ge().catch(G)}s(z,"start");function B(g={x:.53,y:.46}){if(!(m||R||d.matches)){if(!p||E.state!=="aktiv"){A=g;return}A=null,p.el.dispatchEvent(new CustomEvent("fx-intro",{detail:g}))}}s(B,"intro");function W(g={}){return m||(M(!1),_("wartet"),y={...y,...g},R=!1,c(),l(),t()),E}s(W,"update");function V(){if(!m){m=!0,M(!1),P?.disconnect();for(let g of f)g();_("beendet"),v.remove(),ee.delete(o)}}s(V,"destroy");function H(){m||(M(!1),_("wartet"),A=null,R=!1,c(),l(),t())}if(s(H,"accessibility"),c(),l(),document.addEventListener("visibilitychange",t),f.push(()=>document.removeEventListener("visibilitychange",t)),h.addEventListener?(h.addEventListener("change",H),f.push(()=>h.removeEventListener("change",H))):(h.addListener(H),f.push(()=>h.removeListener(H))),"IntersectionObserver"in window)P=new IntersectionObserver(g=>{L=g[g.length-1].isIntersecting,t()}),P.observe(a);else{let g=s(()=>{let b=a.getBoundingClientRect();L=b.bottom>0&&b.top<innerHeight&&b.right>0&&b.left<innerWidth,t()},"visibility");window.addEventListener("scroll",g,{passive:!0}),f.push(()=>window.removeEventListener("scroll",g)),g()}return t(),E}s(Ge,"init");function Te(i,T){if(T.aborted)return null;let e=Symbol.for("fschrx.webgl2.2"),o=document[e]??=new Set,x=i!=="wasser";function h(n,f=!1){o.delete(n)&&(clearTimeout(n.timer),n.canvas.removeEventListener("webglcontextlost",n.verlust),!f&&!n.gl.isContextLost()&&n.gl.getExtension("WEBGL_lose_context")?.loseContext())}s(h,"weg");let d;for(let n of o)if(!n.vergeben){if(n.gl.isContextLost()){h(n,!0);continue}if(n.typ===i){d=n;break}}if(!d){if(o.size>=8){let E=Array.from(o).find(y=>!y.vergeben);if(E)h(E);else return null}let n=document.createElement("canvas"),f=n.getContext("webgl2",{preserveDrawingBuffer:!0,antialias:x,alpha:!1,depth:x,stencil:!1,powerPreference:"low-power",premultipliedAlpha:!x});if(!f)return null;d={typ:i,canvas:n,gl:f,vergeben:!1,timer:0},d.verlust=()=>h(d,!0),n.addEventListener("webglcontextlost",d.verlust),o.add(d)}clearTimeout(d.timer),d.vergeben=!0;let{gl:r,canvas:w}=d,v=!1;function a(){if(!v){if(v=!0,w.remove(),d.vergeben=!1,r.isContextLost()){h(d,!0);return}r.bindVertexArray(null),r.useProgram(null),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindRenderbuffer(r.RENDERBUFFER,null),r.bindBuffer(r.ARRAY_BUFFER,null),r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,null),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,null),r.bindTexture(r.TEXTURE_CUBE_MAP,null),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.pixelStorei(r.UNPACK_ALIGNMENT,4),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,r.BROWSER_DEFAULT_WEBGL),r.disable(r.CULL_FACE),r.disable(r.SCISSOR_TEST),r.disable(r.BLEND),r.disable(r.DEPTH_TEST),r.depthMask(!0),r.depthFunc(r.LESS),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.clearDepth(1),w.width=w.height=1,r.viewport(0,0,1,1);for(let n of Array.from(w.attributes))["width","height"].includes(n.name)||w.removeAttribute(n.name);document.hidden||Array.from(o).filter(n=>!n.vergeben&&n.typ===i).length>3?h(d):d.timer=setTimeout(()=>{d.vergeben||h(d)},12e3)}}return s(a,"release"),{canvas:w,gl:r,release:a}}s(Te,"ausleihen");export{Ge as init,ke as options};
