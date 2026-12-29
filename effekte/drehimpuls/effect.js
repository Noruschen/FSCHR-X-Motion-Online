var xe=Object.defineProperty;var l=(e,L)=>xe(e,"name",{value:L,configurable:!0});function re(e,L,M){if(Array.isArray(L)){let x=L.map(o=>new Promise(n=>re(e,o,(s,c)=>n(c))));Promise.all(x).then(o=>{e.signal.aborted||M(e,...o)}).catch(o=>e.fail(o));return}let f=new Image;function U(x){if(f.onload=f.onerror=null,!e.signal.aborted)try{M(e,x)}catch(o){e.fail(o)}}l(U,"finish"),f.onload=()=>U(f),f.onerror=()=>U(null),e.cleanup(()=>{f.onload=f.onerror=null,f.removeAttribute("src")}),f.src=e.url(L)}l(re,"stock");var ne=`
uniform sampler2D materialPhoto;
uniform bool hasPhoto;
`,ce=ne+`
vec3 panorama(vec3 d,float level){
  d=normalize(d);
  vec2 at=vec2(.5+atan(d.x,d.z)*.159154943,.5-asin(clamp(d.y,-1.,1.))*.318309886);
  vec3 sampleA=textureLod(materialPhoto,at,level).rgb;
  float seam=min(at.x,1.-at.x);
  if(seam>.034)return sampleA;
  vec3 sampleB=textureLod(materialPhoto,vec2(1.-at.x,at.y),level).rgb;
  return mix(.5*(sampleA+sampleB),sampleA,smoothstep(.0,.034,seam));
}
`,Re=ne+`
// Der Blick in die Baumkronen ist eine Aufnahme nach oben. Eine
// Projektion auf die obere Halbkugel vermeidet eine Naht im Zenit.
vec3 canopyLight(vec3 d,float level){
  d=normalize(d);
  vec2 at=.5+vec2(.57,.83)*d.xz;
  vec2 size=vec2(textureSize(materialPhoto,0));
  float footprint=max(length(dFdx(at)*size),length(dFdy(at)*size));
  return textureLod(materialPhoto,at,max(level,log2(max(1.,footprint)))).rgb;
}
`,ze=ne+`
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
`;function le(e,L,M,f,U,x,o,n,s){let c=e.createProgram();L.cleanup(()=>e.deleteProgram(c));for(let[t,P]of[[e.VERTEX_SHADER,M],[e.FRAGMENT_SHADER,f]]){let E=e.createShader(t);if(e.shaderSource(E,P),e.compileShader(E),!e.getShaderParameter(E,e.COMPILE_STATUS)){let R=e.getShaderInfoLog(E);throw e.deleteShader(E),Error(R)}e.attachShader(c,E),e.deleteShader(E)}if(e.linkProgram(c),!e.getProgramParameter(c,e.LINK_STATUS))throw Error(e.getProgramInfoLog(c));e.useProgram(c);let p=e.createVertexArray(),a=e.createBuffer(),g=e.createBuffer();e.bindVertexArray(p),e.bindBuffer(e.ARRAY_BUFFER,a),e.bufferData(e.ARRAY_BUFFER,new Float32Array(U),e.STATIC_DRAW);let T=Object.values(o).reduce((t,P)=>t+P,0),d=0;for(let[t,P]of Object.entries(o)){let E=e.getAttribLocation(c,t);e.enableVertexAttribArray(E),e.vertexAttribPointer(E,P,e.FLOAT,!1,T*4,d),d+=P*4}if(U.length/T>65535)throw Error("Zu viele Netzpunkte für 16-Bit-Indizes");e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,g),e.bufferData(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(x),e.STATIC_DRAW),L.cleanup(()=>{e.deleteBuffer(a),e.deleteBuffer(g),e.deleteVertexArray(p)});let b={};for(let t of["ground","ink","box",...n])b[t]=e.getUniformLocation(c,t);e.uniform3fv(b.ink,[1,3,5].map(t=>parseInt(L.o.farbe.slice(t,t+2),16)/255));let A=e.createTexture();return e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,A),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),s?e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,s):e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(4)),e.generateMipmap(e.TEXTURE_2D),e.uniform1i(e.getUniformLocation(c,"materialPhoto"),0),e.uniform1i(e.getUniformLocation(c,"hasPhoto"),s?1:0),L.cleanup(()=>e.deleteTexture(A)),e.enable(e.DEPTH_TEST),{uniforms:b,paint(){e.clear(e.DEPTH_BUFFER_BIT),e.uniform1i(b.ground,1),e.drawArrays(e.TRIANGLES,0,3),e.uniform1i(b.ground,0),e.drawElements(e.TRIANGLES,x.length,e.UNSIGNED_SHORT,0)}}}l(le,"mesh");var B=l((e,L=0,M=1)=>Math.max(L,Math.min(M,e)),"clamp"),ue=Math.PI*2;function fe(e,L,{hz:M=180,max:f=18,fit:U=1,narrow:x=1,pixel:o=!1,space:n=!1}={}){let{el:s,on:c,frame:p,size:a,mode:g,signal:T}=e,d=e.gpu?.canvas||document.createElement("canvas"),b=n&&(e.gpu?.gl||d.getContext("webgl2",{alpha:!1,antialias:!0,depth:!0,stencil:!1,preserveDrawingBuffer:!0,powerPreference:"low-power"}));if(n&&!b){e.fail();return}b&&(c(d,"webglcontextlost",()=>{T.aborted||e.fail()}),e.gpu||e.cleanup(()=>{b.isContextLost()||b.getExtension("WEBGL_lose_context")?.loseContext()})),d.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none",d.setAttribute("aria-hidden","true"),s.append(d);let A=b?null:d.getContext("2d",o?{alpha:!1,willReadFrequently:!0}:{alpha:!1}),t={gl:b,c:A,o:e.o,mode:g,w:1e3,h:600,x:0,y:0,t:0,age:100,held:!1},P=L(t),E=!1,R=null,y=null,_={x:500,y:300},C=0,J=l(()=>{A?.save(),P.draw(),A?.restore()},"draw");function h(r){if(!E||T.aborted)return!1;C+=Math.max(0,r)*M;let v=!0;for(;C>=1-1e-9;)if(t.t+=1/M,t.age+=1/M,v=P.step(1/M),C--,!v){C=0;break}return t.age>f&&!t.held&&(v=!1),v||(C=0,P.rest?.()),J(),!!v}l(h,"tick"),a((r,v,I)=>{if(r<=1||v<=1||T.aborted)return;let N=Math.min(I,g==="card"?1.5:2,Math.sqrt((o?595e3:18e5)/(r*v))),i=Math.min(r/1e3*x,v/600)*U;t.w=r/i,t.h=v/i,t.x=500-t.w/2,t.y=300-t.h/2,t.scale=i*N,d.width=Math.round(r*N),d.height=Math.round(v*N),b?b.viewport(0,0,d.width,d.height):A.setTransform(t.scale,0,0,t.scale,-t.x*t.scale,-t.y*t.scale),P.resize?.(),J(),E||(E=!0,e.ready())});let u=l((r,v)=>{E&&(t.age=0,P.act(r,v),p(h))},"act");if(e.reduced){s.tabIndex=-1,s.style.touchAction="auto";return}if(c(s,"fx-intro",r=>{t.held||u("intro",{x:t.x+t.w*(r.detail?.x??.5),y:t.y+t.h*(r.detail?.y??.45)})}),g==="card")return;s.style.cursor="grab",e.cleanup(()=>{s.style.cursor=""});let S=l(r=>{let v=s.getBoundingClientRect(),I=B(t.x+(r.clientX-v.left)/v.width*t.w,t.x,t.x+t.w),N=B(t.y+(r.clientY-v.top)/v.height*t.h,t.y,t.y+t.h),i=B((r.timeStamp-(y?.time??r.timeStamp))*.001,.001,.12),m=y?I-y.x:0,G=y?N-y.y:0,w=-Math.expm1(-32*i),O=B((1-w)*(y?.vx||0)+w*m/i,-2100,2100),V=B((1-w)*(y?.vy||0)+w*G/i,-2100,2100);return{x:I,y:N,vx:O,vy:V,dx:m,dy:G,time:r.timeStamp}},"point");c(s,"pointerdown",r=>{if(!(R!==null||r.button!==0)){R=r.pointerId,t.held=!0;try{s.setPointerCapture(R)}catch{}s.style.cursor="grabbing",y=S(r),u("start",y)}}),c(s,"pointermove",r=>{R===r.pointerId&&(y=S(r),u("move",y))});let z=l(r=>{if(R!==r.pointerId)return;let v=r.type!=="pointerup";if(!v){let i=S(r);Math.hypot(i.dx,i.dy)>1.1&&(y=i,u("move",y))}let I=v?0:Math.exp(-Math.max(0,r.timeStamp-y.time-12)/32),N={...y,vx:I*y.vx,vy:I*y.vy,cancel:v};t.held=!1,y=R=null,s.style.cursor="grab",u("end",N)},"end");for(let r of["pointerup","pointercancel","lostpointercapture"])c(s,r,z);let D=l(()=>{R!==null&&z({pointerId:R,type:"pointercancel"})},"stop");c(window,"blur",D),c(s,"keydown",r=>{if(r.key==="Escape"&&D(),r.altKey||r.ctrlKey||r.metaKey||R!==null)return;let v=+(r.key==="ArrowRight")-+(r.key==="ArrowLeft"),I=+(r.key==="ArrowDown")-+(r.key==="ArrowUp");!v&&!I&&r.key!==" "&&r.key!=="Enter"||(r.preventDefault(),_={x:B(_.x+v*74,75,925),y:B(_.y+I*60,55,545)},!(r.repeat&&!v&&!I)&&u("key",{..._,dx:v,dy:I,key:r.key}))})}l(fe,"stage");var Z=[[0,0],[2,.34],[4,1.44],[6,4],[8.1,12],[10.7,16],[12,18],[12.2,24],[16,25],[20,28],[21,33],[22,37],[29,45],[48,60],[80,84],[104,104],[126,123],[138,135],[145,143],[148,147],[149,151],[149,154],[147.6,155],[147.6,156.2],[150,157.3],[151,160],[151,163],[150,167],[147,170],[141,175],[130,180],[117,186],[98,193],[79,198],[59,202],[42,204],[37,207],[36,211],[33,213],[28,213.5],[24,215],[19,220],[17,226],[16,239],[14.5,258],[15,267],[18,273],[20,274],[20.8,276],[20.4,278],[18.6,279.6],[19.3,282],[22,285],[24,289],[24.4,293.5],[22.3,298],[18.7,301],[13,303],[6,304],[0,304.5]],ye=`#version 300 es
in vec3 point;
in vec3 normal;
uniform mat3 basis;
uniform vec4 box;
uniform vec2 centre;
uniform bool ground;
out vec3 p;
out vec3 n;
out vec2 screen;
void main(){
  if(ground){
    vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    screen=box.xy+v*box.zw;
    gl_Position=vec4(v.x*2.-1.,1.-2.*v.y,.99,1.);
    p=n=vec3(0.);
  }else{
    p=point;
    n=basis*normal;
    vec3 pos=basis*point;
    screen=centre+pos.xy;
    vec2 v=(screen-box.xy)/box.zw;
    gl_Position=vec4(v.x*2.-1.,1.-2.*v.y,-pos.z/480.,1.);
  }
}`,ge=`#version 300 es
precision highp float;
${ce}
in vec3 p;
in vec3 n;
in vec2 screen;
uniform vec3 ink;
uniform vec3 pivot;
uniform vec3 shoulder;
uniform vec2 mass;
uniform vec2 axis;
uniform vec2 spin;
uniform bool ground;
out vec4 color;
float hash(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
  a+=dot(a,a.yzx+19.19);
  return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
  vec2 k=floor(p),a=fract(p);
  a=a*a*(3.-2.*a);
  return mix(mix(hash(k),hash(k+vec2(1.,0.)),a.x),
      mix(hash(k+vec2(0.,1.)),hash(k+1.),a.x),a.y);
}
float cup(vec2 d){
  return exp(-dot(d,d));
}
float ring(float z,float m,float w){
  float aa=max(.13,fwidth(z)*.55);
  return 1.-smoothstep(w-aa,w+aa,abs(z-m));
}
void main(){
  float grain=(hash(gl_FragCoord.xy)-.5)*.012;
  if(ground){
    vec2 g=screen;
    float key=1.-smoothstep(80.,770.,length((g-vec2(335.,150.))*vec2(.9,1.2)));
    vec3 base=mix(vec3(.56,.55,.45),vec3(.97,.94,.86),key);
    float y=g.y+.011*g.x+2.6*noise(g*vec2(.0014,.008));
    float fibre=noise(vec2(g.x*.009,y*.75))*.85+.45*noise(vec2(.004*g.x,y*.19));
    base+=(fibre-.59)*.039;
    vec2 d=screen-mass;
    vec2 turn=vec2(dot(d,axis),dot(d,vec2(-axis.y,axis.x)));
    float broad=cup((d-vec2(39.,7.))/vec2(165.,40.));
    float direct=cup(turn/vec2(133.,21.));
    float spot=cup((screen-pivot.xy)/vec2(17.,4.5))*pivot.z;
    float edge=cup((screen-shoulder.xy)/vec2(29.,5.1))*shoulder.z;
    edge+=.59*cup((screen-shoulder.xy)/vec2(12.,2.6))*shoulder.z;
    base*=1.-min(.88,.34*broad+.16*direct+.42*spot+.37*edge);
    color=vec4(base+grain,1.);
    return;
  }
  vec3 N=normalize(n);
  vec3 V=vec3(0.,0.,1.);
  vec3 R=reflect(-V,N);
  vec3 L=normalize(vec3(-.56,-.78,.56));
  float light=max(0.,dot(N,L));
  float rim=pow(max(0.,1.-N.z),3.);
  vec2 q=mat2(spin.x,-spin.y,spin.y,spin.x)*p.xy;
  float radius=length(q),z=p.z;
  float phase=atan(q.y,q.x);
  float wood=noise(vec2(q.x*.54+sin(q.y*.122+z*.076),z*.052));
  float longGrain=sin(.87*q.x+.1*z+2.6*wood);
  vec3 maple=mix(vec3(.61,.34,.14),vec3(.91,.655,.348),.69+.14*longGrain+.23*(wood-.5));
  vec3 cream=vec3(.976,.859,.576),black=vec3(.065,.17,.21);
  vec3 brass=vec3(.86,.579,.235);
  float metal=0.,varnish=.63;
  vec3 base=ink;
  if(z<39.||z>206.){
    base=maple;
    if(z<25.||z>206.&&z<215.||z>274.&&z<281.){
      base=brass;metal=1.;
    }
    if(z>281.){
      base=ink;varnish=1.;
      base=mix(base,cream,ring(z,292.,1.05));
    }
    base=mix(base,black,ring(z,31.,1.6)+ring(z,222.,.95));
  }else{
    varnish=1.;
    float waves=sin(phase*7.+radius*.029);
    float aa=max(.03,.68*fwidth(waves));
    float fan=smoothstep(.42-aa,.42+aa,waves);
    float cartouche=ring(z,97.,29.)+ring(radius,86.,34.)*step(178.,z);
    base=mix(ink,cream,fan*cartouche);
    base=mix(base,cream,ring(z,58.,1.7)+ring(z,130.,1.24));
    if(z>=140.&&z<174.){
      base=black;
      float ruled=ring(z,142.,1.15)+ring(z,173.,1.15);
      base=mix(base,cream,ruled);
      if(z>148.&&z<168.){base=brass;metal=1.;}
      if(z>153.8&&z<157.)base*=.48;
    }
    if(z>=177.){
      base=mix(base,cream,ring(radius,127.,1.53)+ring(radius,46.,1.07));
      if(radius<42.){base=black;metal=.48;}
    }
    float grooves=sin(.91*radius+.73*z);
    base*=1.+.018*grooves*(1.-smoothstep(1.3,3.,fwidth(z)));
  }
  // Die Lampen spiegeln sich auf Lack und Messing. Die gedrehte
  // Holzmaserung und das aufgedruckte Fächermuster bleiben am Körper.
  float sky=smoothstep(-.09,.01,-R.y);
  float softbox=cup((R.xy-vec2(-.57,-.64))/vec2(.32,.42))*smoothstep(-.3,.46,R.z);
  float strip=cup((R.xy-vec2(.73,-.29))/vec2(.082,.62));
  float glare=pow(max(0.,dot(N,normalize(L+V))),58.);
  float reflectance=.05+.89*rim;
  vec3 colour=base*(.48+.53*light-.115*N.y+.08*N.z);
  colour+=varnish*(.2*softbox+.105*strip+.47*glare);
  colour=mix(colour,vec3(.95,.94,.91),(.38*sky+.18)*reflectance);
  vec3 polished=base*(.49+.29*light+.42*sky)+vec3(1.,.96,.69)*(.68*softbox+.34*strip+.43*glare);
  if(hasPhoto){
    vec3 panel=panorama(R*vec3(1.,-1.,1.),mix(2.93,1.14,metal));
    colour=mix(colour,panel,.068*varnish+.37*reflectance);
    polished=.70*polished+.47*panel*base;
  }
  colour=mix(colour,polished,metal);
  color=vec4(colour+grain,1.);
}`;function Ee(e,L,M){let f=[],U=[];for(let o=0;o<Z.length;o++){let[n,s]=Z[o],c=Z[o-1]||Z[o],p=Z[o+1]||Z[o],a=Math.atan2(p[0]-c[0],p[1]-c[1]);for(let g=0;g<176;g++){let T=ue*g/176,d=Math.cos(T),b=Math.sin(T);if(f.push(d*n,b*n,s,d*Math.cos(a),b*Math.cos(a),-Math.sin(a)),o){let A=(o-1)*176+g,t=(o-1)*176+(g+1)%176;U.push(A,t,A+176,t,t+176,A+176)}}}return le(e,L,ye,ge,f,U,{point:3,normal:3},["basis","centre","pivot","shoulder","mass","axis","spin"],M)}l(Ee,"lathe");function de(e){re(e,"atelier.webp",we)}l(de,"mount");function we(e,L){fe(e,M=>{let{gl:f,o:U}=M,{uniforms:x,paint:o}=Ee(f,e,L),n=Math.atan2(123-1.44,122),s=0,c=.7,p=n,a=0,g=.56,T=0,d=!1,b=!1,A=0,t=0,P=p,E=0,R=0,y=0,_=0,C=1;function J(h,u){A=.21,t=h*u}return l(J,"launch"),{act(h,u){(h==="intro"||h==="key")&&J(u.dx||1,u.dy>0?14:20),h==="start"&&(d=!0,b=!1,P=p,A=0,t=0,C=B(.82+Math.abs(u.y-302)*.002,.71,1.23)),h==="move"&&(b=b||Math.hypot(u.dx,u.dy)>1.5,t=B(u.vx*.014*C,-22,22),P=B(Math.abs(u.x-500-E)/436,.092,n),y+=B(.14*u.vx-y,-81,81),_+=B(.13*u.vy-_,-42,42)),h==="end"&&(d=!1,u.cancel?(y*=.18,_*=.18):J(Math.sign(u.vx||t||s)||1,b?B(Math.abs(u.vx)*.024*C,8,23):20))},step(h){let u=Math.abs(s),S=Math.sign(s)||1,z=A>0;z||d?s+=(t-s)*-Math.expm1(-h*(d?13:18)):s=S*Math.max(0,u-h*(2.13+u*.114+4.4*Math.sin(p))/U.dauer),A=Math.max(0,A-h),c+=s*h;let D=B(u/14),r=d?P:.093+(n-.093)*(1-D*D*(3-2*D)),v=z||d,I=v?181:63,N=.038*D*(1-D)*Math.sin(c+g);a+=h*(I*Math.sin(r+N-p)-(v?19:4.4+3.3*(1-D))*a),p+=a*h,p<.024&&(p=.024,a=Math.abs(a)*.27),p>n&&(p=n,a=-Math.abs(a)*.28,s*=.989);let i=d?0:S*66*D/(u+3.8);T+=h*(i-T)*(4.9+5.8*(1-D)),g+=T*h;let m=B((p-.598)/.194),G=B(s*(1.82+m*17.4),-137,137),w=d?1.8:6.1;return y+=h*w*(Math.sin(g)*G-y),_+=h*w*(-Math.cos(g)*G-_),E+=y*h,R+=_*h,Math.abs(E)>92&&(E=B(E,-92,92),y*=-.15),Math.abs(R)>53&&(R=B(R,-53,53),_*=-.15),A>0||Math.abs(s)+Math.abs(a)+Math.abs(T)+Math.abs(p-r)+.005*Math.hypot(y,_)>.003},draw(){let h=Math.cos(g),u=Math.sin(g),S=Math.cos(p),z=Math.sin(p),D=Math.cos(.38),r=Math.sin(.38),v=[S*h,z*D+S*u*r,-z*r+S*u*D,-u,h*r,h*D,z*h,-S*D+z*u*r,S*r+z*u*D],I=1/0,N=1/0,i=0,m=0;for(let[K,Y]of Z){let $=Y*S-K*z,j=Y*z+K*S;Y<36&&$<I&&(I=$,i=j),Y>=36&&$<N&&(N=$,m=j)}let G=Math.min(I,N),w=1.186,O=500+E-109*z*h,V=460+G*D+R*r,H=Math.hypot(h,u*r);f.uniformMatrix3fv(x.basis,!1,v),f.uniform4f(x.box,500+(M.x-500)/w,460+(M.y-481)/w,M.w/w,M.h/w),f.uniform2f(x.centre,O,V),f.uniform3f(x.pivot,O+i*h,460+(R+i*u)*r,Math.exp((G-I)*.12)),f.uniform3f(x.shoulder,O+m*h,460+(R+m*u)*r,Math.exp((G-N)*.102)),f.uniform2f(x.mass,O+128*z*h,462+(R+128*z*u)*r),f.uniform2f(x.axis,h/H,u*r/H),f.uniform2f(x.spin,Math.cos(c),Math.sin(c)),o()}}},{hz:180,narrow:1.28,space:!0})}l(we,"start");var Me=Object.freeze({dauer:1,farbe:"#3f76ac"}),q={id:"drehimpuls",gruppe:"physik",name:"Drehimpuls",bild:"Ein bemalter Kreisel präzediert, taumelt und legt sich auf die Seite.",tasten:"Links und rechts bestimmen die Drehrichtung, unten startet langsamer und die Leertaste dreht erneut an."},ae=new WeakMap;function Ge(e,L={},M="embed"){let f=typeof e=="string"?document.querySelector(e):e;if(!(f instanceof Element))throw new TypeError("Für die Szene fehlt der Zielcontainer.");ae.get(f)?.destroy();let U=l(i=>new URL(i,import.meta.url).href,"url"),x=window.matchMedia("(prefers-reduced-motion: reduce)"),o={get matches(){return x.matches||d.ruhig===!0}},n=M!=="card"&&["schrift","wechsel","wasser","physik","material","produkt"].includes(q.gruppe),s=q.gruppe==="film"&&!["card","hero"].includes(M),c=document.createElement("div"),p=document.createElement("div"),a=f.querySelector(":scope > img[data-startbild]")||new Image,g=[],T={intro:r,destroy:I,update:v,scroll(i){if(A||o.matches)return;let m=Math.max(0,Math.min(1,Number(i)||0));if(!b||T.state!=="aktiv"){R=m;return}R=null,b.el.dispatchEvent(new CustomEvent("fx-scroll",{detail:{p:m}}))},get element(){return b?.el},get ready(){return C},get options(){return{...d}},get state(){return c.dataset.zustand}},d={...Me,...L},b=null,A=!1,t=!1,P=!1,E=null,R=null,y,_,C;ae.set(f,T),c.dataset.szene=q.id,c.dataset.zustand="wartet",c.style.cssText="display:block;isolation:isolate;box-sizing:border-box;position:relative;width:100%;margin:0;padding:0;border:none",p.style.cssText="box-sizing:border-box;display:block;width:100%;overflow:hidden;border-radius:inherit",a.alt=q.bild,a.style.cssText="position:absolute;display:block;inset:0;width:100%;height:100%;object-fit:var(--fx-fit,contain);background:var(--fx-bg,#071b1c);pointer-events:none",a.decoding="async",f.hasAttribute("data-standbild")||(a.src=U("vorschaubild.webp"),p.append(a)),c.append(p),f.append(c);function h(){let i=s&&!o.matches&&!t,m="var(--buehne, clamp(12rem, 56.25vw, 68svh))";c.style.height=i?"calc("+m+" + "+Math.max(.1,Number(d.weg)||1)*100+"svh)":s?"auto":"100%",c.style.minHeight=s?"":"var(--mindesthoehe, 0px)",p.style.position=i?"sticky":"relative",p.style.top=i?"var(--oben, 1rem)":"0px",p.style.height=s?m:"100%",!s&&p.offsetHeight<2&&(p.style.height=m)}l(h,"layout");function u(){C=new Promise(i=>{_=i})}l(u,"wait");function S(i){c.dataset.zustand=i,a.style.visibility="";let m=b;b=null,m?.close()}l(S,"pause");function z(){if(!(A||t)){if(o.matches&&!n){S("ruhig"),E=null,_(!1);return}if(!P||document.hidden){b&&(S("pausiert"),_(!1));return}b||D()}}l(z,"evaluate");function D(){c.dataset.zustand==="pausiert"&&u();let i=o.matches;c.dataset.zustand="lädt";let m=document.createElement("div");m.style.cssText="position:relative;overflow:hidden;isolation:isolate;display:block;box-sizing:border-box;width:100%;height:100%;margin:0;padding:0;opacity:0;touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent;outline-offset:-4px",M!=="card"?(m.tabIndex=i&&q.gruppe!=="wechsel"?-1:0,m.setAttribute("role","group"),m.setAttribute("aria-label",q.name+". "+q.tasten)):(m.setAttribute("aria-hidden","true"),m.style.pointerEvents="none"),p.append(m);let G=new AbortController,w=G.signal,O=new Set,V=[],H=new Map,K=0,Y=!1;b={el:m,close:$};function $(){if(!w.aborted){G.abort(),cancelAnimationFrame(K),O.clear(),H.clear();for(let k of V.reverse())try{k()}catch(F){console.warn(q.name,F)}V.length=0,m.remove()}}l($,"close");function j(k){typeof k=="function"&&(w.aborted?k():V.push(k))}l(j,"cleanup");function te(k,F,X,W){w.aborted||(k.addEventListener(F,X,W),j(()=>k.removeEventListener(F,X,W)))}l(te,"on");function he(k){let F="",X=l(()=>{if(w.aborted)return;let W=m.clientWidth,ee=m.clientHeight,ie=Math.min(Math.max(1,Number(d.aufnahmeSkala)||devicePixelRatio||1),2),se=W+"/"+ee+"/"+ie;if(!(W<1||ee<1||F===se)){F=se;try{k(W,ee,ie)}catch(be){Q(be)}}},"resize");if(typeof ResizeObserver=="function"){let W=new ResizeObserver(X);W.observe(m),j(()=>W.disconnect())}te(window,"resize",X,{passive:!0}),X()}l(he,"size");function oe(k){w.aborted||i||(H.has(k)||H.set(k,performance.now()),O.add(k),K||(K=requestAnimationFrame(me)))}l(oe,"frame");function me(k){if(K=0,w.aborted||!P||document.hidden)return;let F=Array.from(O);O.clear();for(let X of F){if(w.aborted)break;let W=Math.min(.05,Math.max(0,(k-H.get(X))/1e3));try{X(W,k)&&!w.aborted?(H.set(X,k),oe(X)):H.delete(X)}catch(ee){Q(ee)}}}l(me,"step");function pe(){w.aborted||Y||(Y=!0,c.dataset.zustand=i?"ruhig":"aktiv",m.style.opacity="1",a.style.visibility="hidden",_(!0),queueMicrotask(()=>{!w.aborted&&R!==null&&T.scroll(R),!w.aborted&&E&&r(E)}))}l(pe,"ready");function Q(k){w.aborted||(k&&console.warn(q.name,k),t=!0,d.foto&&/^(blob:|data:image\/|https?:|\.\/)/.test(d.foto)&&(a.src=U(d.foto),a.style.objectFit="cover"),S("standbild"),h(),_(!1))}l(Q,"fail");async function ve(){let k={el:m,o:d,on:te,size:he,frame:oe,cleanup:j,signal:w,url:U,ready:pe,fail:Q,mode:M,track:c,stage:p,pinned:s,reduced:i},F=Ae(q.gruppe==="wasser"?"wasser":q.gruppe==="physik"?"physik":"studio",w);if(!F){Q();return}j(F.release),te(F.canvas,"webglcontextlost",()=>Q()),k.gpu=F,w.aborted||j(await de(k))}l(ve,"create"),ve().catch(Q)}l(D,"start");function r(i={x:.53,y:.46}){if(!(A||t||o.matches)){if(!b||T.state!=="aktiv"){E=i;return}E=null,b.el.dispatchEvent(new CustomEvent("fx-intro",{detail:i}))}}l(r,"intro");function v(i={}){return A||(_(!1),S("wartet"),d={...d,...i},t=!1,u(),h(),z()),T}l(v,"update");function I(){if(!A){A=!0,_(!1),y?.disconnect();for(let i of g)i();S("beendet"),c.remove(),ae.delete(f)}}l(I,"destroy");function N(){A||(_(!1),S("wartet"),E=null,t=!1,u(),h(),z())}if(l(N,"accessibility"),u(),h(),document.addEventListener("visibilitychange",z),g.push(()=>document.removeEventListener("visibilitychange",z)),x.addEventListener?(x.addEventListener("change",N),g.push(()=>x.removeEventListener("change",N))):(x.addListener(N),g.push(()=>x.removeListener(N))),"IntersectionObserver"in window)y=new IntersectionObserver(i=>{P=i[i.length-1].isIntersecting,z()}),y.observe(p);else{let i=l(()=>{let m=p.getBoundingClientRect();P=m.bottom>0&&m.top<innerHeight&&m.right>0&&m.left<innerWidth,z()},"visibility");window.addEventListener("scroll",i,{passive:!0}),g.push(()=>window.removeEventListener("scroll",i)),i()}return z(),T}l(Ge,"init");function Ae(e,L){if(L.aborted)return null;let M=Symbol.for("fschrx.webgl2.2"),f=document[M]??=new Set,U=e!=="wasser";function x(a,g=!1){f.delete(a)&&(clearTimeout(a.timer),a.canvas.removeEventListener("webglcontextlost",a.verlust),!g&&!a.gl.isContextLost()&&a.gl.getExtension("WEBGL_lose_context")?.loseContext())}l(x,"weg");let o;for(let a of f)if(!a.vergeben){if(a.gl.isContextLost()){x(a,!0);continue}if(a.typ===e){o=a;break}}if(!o){if(f.size>=8){let T=Array.from(f).find(d=>!d.vergeben);if(T)x(T);else return null}let a=document.createElement("canvas"),g=a.getContext("webgl2",{preserveDrawingBuffer:!0,antialias:U,alpha:!1,depth:U,stencil:!1,powerPreference:"low-power",premultipliedAlpha:!U});if(!g)return null;o={typ:e,canvas:a,gl:g,vergeben:!1,timer:0},o.verlust=()=>x(o,!0),a.addEventListener("webglcontextlost",o.verlust),f.add(o)}clearTimeout(o.timer),o.vergeben=!0;let{gl:n,canvas:s}=o,c=!1;function p(){if(!c){if(c=!0,s.remove(),o.vergeben=!1,n.isContextLost()){x(o,!0);return}n.bindVertexArray(null),n.useProgram(null),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindRenderbuffer(n.RENDERBUFFER,null),n.bindBuffer(n.ARRAY_BUFFER,null),n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,null),n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,null),n.bindTexture(n.TEXTURE_CUBE_MAP,null),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.disable(n.CULL_FACE),n.disable(n.SCISSOR_TEST),n.disable(n.BLEND),n.disable(n.DEPTH_TEST),n.depthMask(!0),n.depthFunc(n.LESS),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.clearDepth(1),s.width=s.height=1,n.viewport(0,0,1,1);for(let a of Array.from(s.attributes))["width","height"].includes(a.name)||s.removeAttribute(a.name);document.hidden||Array.from(f).filter(a=>!a.vergeben&&a.typ===e).length>3?x(o):o.timer=setTimeout(()=>{o.vergeben||x(o)},12e3)}}return l(p,"release"),{canvas:s,gl:n,release:p}}l(Ae,"ausleihen");export{Ge as init,Me as options};
