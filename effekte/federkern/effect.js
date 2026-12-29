var xe=Object.defineProperty;var l=(e,z)=>xe(e,"name",{value:z,configurable:!0});function ee(e,z,T){if(Array.isArray(z)){let y=z.map(h=>new Promise(n=>ee(e,h,(x,u)=>n(u))));Promise.all(y).then(h=>{e.signal.aborted||T(e,...h)}).catch(h=>e.fail(h));return}let g=new Image;function I(y){if(g.onload=g.onerror=null,!e.signal.aborted)try{T(e,y)}catch(h){e.fail(h)}}l(I,"finish"),g.onload=()=>I(g),g.onerror=()=>I(null),e.cleanup(()=>{g.onload=g.onerror=null,g.removeAttribute("src")}),g.src=e.url(z)}l(ee,"stock");var te=`
uniform sampler2D materialPhoto;
uniform bool hasPhoto;
`,se=te+`
vec3 panorama(vec3 d,float level){
  d=normalize(d);
  vec2 at=vec2(.5+atan(d.x,d.z)*.159154943,.5-asin(clamp(d.y,-1.,1.))*.318309886);
  vec3 sampleA=textureLod(materialPhoto,at,level).rgb;
  float seam=min(at.x,1.-at.x);
  if(seam>.034)return sampleA;
  vec3 sampleB=textureLod(materialPhoto,vec2(1.-at.x,at.y),level).rgb;
  return mix(.5*(sampleA+sampleB),sampleA,smoothstep(.0,.034,seam));
}
`,Me=te+`
// Der Blick in die Baumkronen ist eine Aufnahme nach oben. Eine
// Projektion auf die obere Halbkugel vermeidet eine Naht im Zenit.
vec3 canopyLight(vec3 d,float level){
  d=normalize(d);
  vec2 at=.5+vec2(.57,.83)*d.xz;
  vec2 size=vec2(textureSize(materialPhoto,0));
  float footprint=max(length(dFdx(at)*size),length(dFdy(at)*size));
  return textureLod(materialPhoto,at,max(level,log2(max(1.,footprint)))).rgb;
}
`,Te=te+`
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
`;var F=l((e,z=0,T=1)=>Math.max(z,Math.min(T,e)),"clamp"),$=Math.PI*2;function le(e,z,{hz:T=180,max:g=18,fit:I=1,narrow:y=1,pixel:h=!1,space:n=!1}={}){let{el:x,on:u,frame:_,size:a,mode:r,signal:c}=e,d=e.gpu?.canvas||document.createElement("canvas"),s=n&&(e.gpu?.gl||d.getContext("webgl2",{alpha:!1,antialias:!0,depth:!0,stencil:!1,preserveDrawingBuffer:!0,powerPreference:"low-power"}));if(n&&!s){e.fail();return}s&&(u(d,"webglcontextlost",()=>{c.aborted||e.fail()}),e.gpu||e.cleanup(()=>{s.isContextLost()||s.getExtension("WEBGL_lose_context")?.loseContext()})),d.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none",d.setAttribute("aria-hidden","true"),x.append(d);let w=s?null:d.getContext("2d",h?{alpha:!1,willReadFrequently:!0}:{alpha:!1}),t={gl:s,c:w,o:e.o,mode:r,w:1e3,h:600,x:0,y:0,t:0,age:100,held:!1},P=z(t),m=!1,p=null,i=null,k={x:500,y:300},E=0,f=l(()=>{w?.save(),P.draw(),w?.restore()},"draw");function R(o){if(!m||c.aborted)return!1;E+=Math.max(0,o)*T;let b=!0;for(;E>=1-1e-9;)if(t.t+=1/T,t.age+=1/T,b=P.step(1/T),E--,!b){E=0;break}return t.age>g&&!t.held&&(b=!1),b||(E=0,P.rest?.()),f(),!!b}l(R,"tick"),a((o,b,B)=>{if(o<=1||b<=1||c.aborted)return;let G=Math.min(B,r==="card"?1.5:2,Math.sqrt((h?595e3:18e5)/(o*b))),v=Math.min(o/1e3*y,b/600)*I;t.w=o/v,t.h=b/v,t.x=500-t.w/2,t.y=300-t.h/2,t.scale=v*G,d.width=Math.round(o*G),d.height=Math.round(b*G),s?s.viewport(0,0,d.width,d.height):w.setTransform(t.scale,0,0,t.scale,-t.x*t.scale,-t.y*t.scale),P.resize?.(),f(),m||(m=!0,e.ready())});let M=l((o,b)=>{m&&(t.age=0,P.act(o,b),_(R))},"act");if(e.reduced){x.tabIndex=-1,x.style.touchAction="auto";return}if(u(x,"fx-intro",o=>{t.held||M("intro",{x:t.x+t.w*(o.detail?.x??.5),y:t.y+t.h*(o.detail?.y??.45)})}),r==="card")return;x.style.cursor="grab",e.cleanup(()=>{x.style.cursor=""});let S=l(o=>{let b=x.getBoundingClientRect(),B=F(t.x+(o.clientX-b.left)/b.width*t.w,t.x,t.x+t.w),G=F(t.y+(o.clientY-b.top)/b.height*t.h,t.y,t.y+t.h),v=F((o.timeStamp-(i?.time??o.timeStamp))*.001,.001,.12),A=i?B-i.x:0,V=i?G-i.y:0,U=-Math.expm1(-32*v),j=F((1-U)*(i?.vx||0)+U*A/v,-2100,2100),Y=F((1-U)*(i?.vy||0)+U*V/v,-2100,2100);return{x:B,y:G,vx:j,vy:Y,dx:A,dy:V,time:o.timeStamp}},"point");u(x,"pointerdown",o=>{if(!(p!==null||o.button!==0)){p=o.pointerId,t.held=!0;try{x.setPointerCapture(p)}catch{}x.style.cursor="grabbing",i=S(o),M("start",i)}}),u(x,"pointermove",o=>{p===o.pointerId&&(i=S(o),M("move",i))});let N=l(o=>{if(p!==o.pointerId)return;let b=o.type!=="pointerup";if(!b){let v=S(o);Math.hypot(v.dx,v.dy)>1.1&&(i=v,M("move",i))}let B=b?0:Math.exp(-Math.max(0,o.timeStamp-i.time-12)/32),G={...i,vx:B*i.vx,vy:B*i.vy,cancel:b};t.held=!1,i=p=null,x.style.cursor="grab",M("end",G)},"end");for(let o of["pointerup","pointercancel","lostpointercapture"])u(x,o,N);let C=l(()=>{p!==null&&N({pointerId:p,type:"pointercancel"})},"stop");u(window,"blur",C),u(x,"keydown",o=>{if(o.key==="Escape"&&C(),o.altKey||o.ctrlKey||o.metaKey||p!==null)return;let b=+(o.key==="ArrowRight")-+(o.key==="ArrowLeft"),B=+(o.key==="ArrowDown")-+(o.key==="ArrowUp");!b&&!B&&o.key!==" "&&o.key!=="Enter"||(o.preventDefault(),k={x:F(k.x+b*74,75,925),y:F(k.y+B*60,55,545)},!(o.repeat&&!b&&!B)&&M("key",{...k,dx:b,dy:B,key:o.key}))})}l(le,"stage");function ce(e,z,T,g,I,y,h,n,x){let u=e.createProgram();z.cleanup(()=>e.deleteProgram(u));for(let[t,P]of[[e.VERTEX_SHADER,T],[e.FRAGMENT_SHADER,g]]){let m=e.createShader(t);if(e.shaderSource(m,P),e.compileShader(m),!e.getShaderParameter(m,e.COMPILE_STATUS)){let p=e.getShaderInfoLog(m);throw e.deleteShader(m),Error(p)}e.attachShader(u,m),e.deleteShader(m)}if(e.linkProgram(u),!e.getProgramParameter(u,e.LINK_STATUS))throw Error(e.getProgramInfoLog(u));e.useProgram(u);let _=e.createVertexArray(),a=e.createBuffer(),r=e.createBuffer();e.bindVertexArray(_),e.bindBuffer(e.ARRAY_BUFFER,a),e.bufferData(e.ARRAY_BUFFER,new Float32Array(I),e.STATIC_DRAW);let c=Object.values(h).reduce((t,P)=>t+P,0),d=0;for(let[t,P]of Object.entries(h)){let m=e.getAttribLocation(u,t);e.enableVertexAttribArray(m),e.vertexAttribPointer(m,P,e.FLOAT,!1,c*4,d),d+=P*4}if(I.length/c>65535)throw Error("Zu viele Netzpunkte für 16-Bit-Indizes");e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,r),e.bufferData(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(y),e.STATIC_DRAW),z.cleanup(()=>{e.deleteBuffer(a),e.deleteBuffer(r),e.deleteVertexArray(_)});let s={};for(let t of["ground","ink","box",...n])s[t]=e.getUniformLocation(u,t);e.uniform3fv(s.ink,[1,3,5].map(t=>parseInt(z.o.farbe.slice(t,t+2),16)/255));let w=e.createTexture();return e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,w),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),x?e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,x):e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(4)),e.generateMipmap(e.TEXTURE_2D),e.uniform1i(e.getUniformLocation(u,"materialPhoto"),0),e.uniform1i(e.getUniformLocation(u,"hasPhoto"),x?1:0),z.cleanup(()=>e.deleteTexture(w)),e.enable(e.DEPTH_TEST),{uniforms:s,paint(){e.clear(e.DEPTH_BUFFER_BIT),e.uniform1i(s.ground,1),e.drawArrays(e.TRIANGLES,0,3),e.uniform1i(s.ground,0),e.drawElements(e.TRIANGLES,y.length,e.UNSIGNED_SHORT,0)}}}l(ce,"mesh");var be=`#version 300 es
in vec3 point;
in vec3 normal;
in float type;
uniform vec4 box;
uniform vec2 nodes[15];
uniform vec2 swing;
uniform bool ground;
out vec3 n;
out vec3 local;
out vec3 pos;
out vec2 screen;
flat out float surface;

vec3 coil(float t){
  float cl=clamp(t,0.,14.);
  int i=int(min(13.,floor(cl)));
  float u=cl-float(i);
  vec2 a=nodes[i],b=nodes[i+1];
  vec2 m0=.5*(b-nodes[max(0,i-1)]);
  vec2 m1=.5*(nodes[min(14,i+2)]-a);
  vec2 mid=mix(a,b,u)+u*(1.-u)*mix(m0-(b-a),(b-a)-m1,u);
  // Enge Windungen bleiben auch bei starker Stauchung in ihrer Reihenfolge.
  mid.y=mix(a.y,b.y,u);
  float phi=6.28318531*cl;
  float r=99.+4.5*sin(3.14159*cl/14.);
  if(t<0.)return vec3(nodes[0]+vec2((t+1.)*r,t*7.),0.);
  if(t>14.)return vec3(nodes[14]+vec2((15.-t)*r,(t-14.)*8.),0.);
  return vec3(mid.x+r*cos(phi),mid.y,-r*sin(phi));
}
void main(){
  surface=type;
  if(ground){
    vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    screen=box.xy+v*box.zw;
    gl_Position=vec4(v.x*2.-1.,1.-2.*v.y,.99,1.);
    pos=local=n=vec3(0.);
  }else{
    vec3 N=normal;
    pos=local=point;
    if(type==1.||type==2.){
      mat2 m=mat2(swing.x,swing.y,-swing.y,swing.x);
      pos.xy=nodes[14]+vec2(0.,8.)+m*(point.xy-vec2(0.,8.));
      N.xy=m*normal.xy;
    }
    if(type==3.){
      float t=point.x;
      vec3 dir=normalize(coil(t+.001)-coil(t-.001));
      vec3 side=normalize(cross(dir,vec3(0.,1.,0.)));
      N=point.y*side+point.z*cross(side,dir);
      pos=coil(t)+5.47*N;
      local=vec3(t,pos.z,point.y);
    }
    mat2 view=mat2(.9856,-.169,.169,.9856);
    n=vec3(N.x,view*N.yz);
    screen=pos.xy+vec2(0.,.1715*pos.z);
    vec2 v=(screen-box.xy)/box.zw;
    gl_Position=vec4(v.x*2.-1.,1.-2.*v.y,-(pos.z-.1715*pos.y)/480.,1.);
  }
}`,ge=`#version 300 es
precision highp float;
${se}
uniform vec3 ink;
uniform vec2 base;
uniform bool ground;
in vec3 n;
in vec3 local;
in vec3 pos;
in vec2 screen;
flat in float surface;
out vec4 color;
float hash(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
  a+=dot(a,a.yzx+19.19);
  return fract((a.x+a.y)*a.z);
}
float g(float q){return exp(-q*q);}
float spot(vec2 p){return exp(-dot(p,p));}
float lineAt(float v,float a,float w){
  return 1.-smoothstep(w-.5,w+.5,abs(v-a));
}
void main(){
  float grain=(hash(gl_FragCoord.xy)-.5)*.013;
  if(ground){
    float key=spot((screen-vec2(325.,82.))/vec2(481.,522.));
    vec3 wall=mix(vec3(.027,.068,.105),vec3(.234,.343,.394),key);
    float floorLight=smoothstep(443.,646.,screen.y)*(.11+.78*key);
    wall+=vec3(.09,.148,.157)*floorLight;
    float lift=max(0.,442.-base.y);
    vec2 floor=screen-vec2(base.x+8.+.21*lift,563.);
    wall*=1.-(.47+.41*exp(-.022*lift))*spot(floor/vec2(135.+.25*lift,13.+.073*lift));
    wall*=1.-.68*spot((screen-vec2(523.,63.))/vec2(204.,22.));
    color=vec4(wall+grain,1.);
    return;
  }
  vec3 N=normalize(n);
  vec3 V=vec3(0.,0.,1.);
  vec3 R=reflect(-V,N);
  vec3 L=normalize(vec3(-.62,-.83,.51));
  float diffuse=max(0.,dot(N,L));
  float highlight=pow(max(0.,dot(N,normalize(V+L))),46.);
  float edge=g((abs(R.y)-.72)*5.);
  float softbox=spot((R.xy-vec2(-.59,-.63))/vec2(.316,.45))*smoothstep(-.3,.47,R.z);
  float slit=g((R.x-.72)*12.)*g((R.y+.29)*1.42)*smoothstep(-.4,.55,R.z);
  float top=1.-smoothstep(-.5,.4,R.y);
  float horizon=g((R.y-.047)*19.);
  float rim=pow(max(0.,1.-N.z),3.);
  vec3 light=vec3(.76,.91,.99)*(.15+.36*top+.35*edge+.51*horizon)
    +vec3(1.,.99,.88)*(softbox*.85+highlight*.58+slit*.75+.22*rim);
  vec3 window=vec3(.0);
  if(hasPhoto){
    window=panorama(R*vec3(1.,-1.,1.),surface==1.?3.5:1.78);
    light=.68*light+.43*window*vec3(.91,.96,1.);
  }
  float brush=hash(floor(vec2(pos.x*.23,(pos.y+pos.z*.16)*2.)));
  vec3 col=light*(.79+.2*diffuse+.055*brush);
  if(surface==1.){
    float sleeve=local.y;
    col=ink*(.51+.44*diffuse+.108*N.z-.17*N.y);
    col+=.12*window*window;
    col+=vec3(.31,.29,.23)*(softbox+.66*slit+.45*highlight)+.093*rim;
    col*=1.-.54*lineAt(sleeve,37.,1.24)-.45*lineAt(sleeve,44.,1.3)-.61*lineAt(sleeve,96.,2.1);
    col+=vec3(.29,.19,.12)*(lineAt(sleeve,39.,.78)+lineAt(sleeve,98.,.9));
    if(sleeve<27.)col*=1.-.6*spot((local.xz-vec2(8.,-4.))/vec2(38.,44.));
    if(sleeve>101.)col=.65*light;
  }else if(surface==2.){
    col*=.84-.37*lineAt(local.y,19.,1.);
  }else if(surface==3.){
    float front=smoothstep(-74.,72.,pos.z);
    col*=.59+.48*front;
    col+=vec3(.15,.19,.21)*g((abs(R.x)-.69)*12.);
    float lift=clamp((pos.y-base.y+43.)/51.,0.,1.);
    col+=ink*.29*lift*max(0.,R.y);
  }else if(surface==4.){
    col*=.71;
  }else if(surface==5.){
    col*=.91;
    if(pos.z>26.&&abs(local.x-.31*local.y)<1.34&&abs(local.y)<6.9)col*=.19;
  }
  color=vec4(col+grain,1.);
}`;function fe(e,z,T){let g=[],I=[];function y(r,c,d){if(!r)return;let s=g.length/7-1,w=d===c-1?s-d:s+1;I.push(s-c,w-c,s,w-c,w,s)}l(y,"loop");function h(r,c,d=[0,0,0],s="y",w=92){for(let t=0;t<r.length;t++){let[P,m]=r[t],p=r[t-1]||r[t],i=r[t+1]||r[t],k=Math.atan2(i[0]-p[0],i[1]-p[1]),E=Math.cos(k),f=Math.sin(k);for(let R=0;R<w;R++){let M=Math.cos(R*$/w),S=Math.sin(R*$/w),N=[P*M,m,P*S],C=[M*E,-f,S*E],o=s==="y"?[0,1,2]:s==="z"?[0,2,1]:[1,0,2];g.push(...o.map((b,B)=>N[b]+d[B]),...o.map(b=>C[b]),c),y(t,w,R)}}}l(h,"body"),h([[0,22],[89,22],[115,22],[119,23.8],[121,26],[121,29],[121,98],[120,102],[117,105],[111,106],[0,106]],1,[0,0,0],"y",178),h([[0,3],[12,3],[16,6],[17,11],[27,13],[31,15],[32,19],[30,23],[0,24]],2),h([[0,-208],[12,-208],[15,-205],[15,205],[12,208],[0,208]],4,[500,41,0],"x"),h([[0,-24],[26,-24],[29,-19],[29,12],[27,14],[17,15],[16,19],[0,19]],4,[500,54,0]);for(let r of[317,683])h([[0,0],[10,0],[10,11],[9,13],[6,14],[0,14]],5,[r,41,14],"z",40);let n=80,x=16;for(let r=0;r<=14*n+28;r++){let c=r<14?r/14-1:r<=14+14*n?(r-14)/n:14+(r-14-14*n)/14;for(let d=0;d<x;d++){let s=d*$/x;g.push(c,Math.cos(s),Math.sin(s),0,0,0,3),y(r,x,d)}}let{uniforms:u,paint:_}=ce(e,z,be,ge,g,I,{point:3,normal:3,type:1},["nodes[0]","swing","base"],T),a=new Float32Array(30);return(r,c,d)=>{for(let s=0;s<c.length;s++)a[2*s]=c[s].x,a[2*s+1]=c[s].y;e.uniform4f(u.box,r.x,r.y,r.w,r.h),e.uniform2fv(u["nodes[0]"],a),e.uniform2f(u.swing,Math.cos(d),Math.sin(d)),e.uniform2f(u.base,c[14].x-99*Math.sin(d),c[14].y),_()}}l(fe,"spring");function ue(e){ee(e,"atelier.webp",we)}l(ue,"mount");function we(e,z){le(e,T=>{let{o:g,gl:I}=T,y=14,h=3100*g.steife,n=5,x=fe(I,e,z),u=1120,_=21,a=Array.from({length:y+1},(m,p)=>({x:500,y:74+_*p,vx:0,vy:0,fx:0,fy:0})),r=a[y],c=null,d=!1,s=0,w=0,t=0,P=l((m,p)=>F(m+p,-920,920),"force");return{act(m,p){if(s=0,m==="start"){let i=r;if(p.y<r.y-14)for(let k=1;k<y;k++){let E=a[k];Math.abs(p.x-E.x)<137&&Math.abs(p.y-E.y)<Math.abs(p.y-i.y)&&(i=E)}c={node:i,x:i.x,y:i.y,dx:F(p.x-i.x,-115,115),dy:F(p.y-i.y,-15,108)},d=!1}if(m==="move"&&c){let i=a.indexOf(c.node);c.x=F(p.x-c.dx,500-20*i,500+20*i),c.y=F(p.y-c.dy,Math.max(i===y?221:85,74+11.3*i),442-(y-i)*11.3),d=!0}if(m==="end"&&c){let i=c.node;!p.cancel&&d?(i.vx=.53*i.vx+p.vx*.31,i.vy=.53*i.vy+p.vy*.31):p.cancel&&(i.vx*=.21,i.vy*=.21),c=null}(m==="intro"||m==="key"||m==="end"&&!p.cancel&&!d)&&(r.vx=P(r.vx,325*(p.dx||1)),r.vy=P(r.vy,657*(p.dy||-1)))},step(m){for(let E=1;E<=y;E++){let f=a[E-1],R=a[E],M=R.x-f.x,S=R.y-f.y,N=Math.max(1,Math.hypot(M,S)),C=h*(N-_)+(y-E+n)*u-4200*Math.max(0,12-S),o=C*M/N+38*(R.vx-f.vx),b=C*S/N+38*(R.vy-f.vy);f.fx+=o,f.fy+=b,R.fx=-o,R.fy=-b}a[0].fx=a[0].fy=0;let p=r.vx,i=0;for(let E=1;E<=y;E++){let f=a[E],R=E===y?n:1;if(c&&c.node===f){let M=E===y?394:1090;f.fx+=R*(M*(c.x-f.x)-31*f.vx),f.fy+=R*(M*(c.y-f.y)-31*f.vy)}f.vx+=(f.fx/R-2.17*f.vx)*m,f.vy+=(u+f.fy/R-2.14*f.vy)*m,f.x+=f.vx*m,f.y+=f.vy*m,E===y&&(f.y>442&&(f.y=442,f.vy=-Math.abs(f.vy)*.26),f.y<212&&(f.y=212,f.vy=Math.abs(f.vy)*.28)),i=Math.max(i,Math.abs(f.vx)+Math.abs(f.vy))}for(let E=0;E<5;E++)for(let f=y;f>0;f--){let R=a[f-1],M=a[f],S=11.3-(M.y-R.y);if(S<=0)continue;let N=f===1?0:1,C=f===y?1/n:1,o=1/(N+C),b=Math.max(0,R.vy-M.vy)*o;R.y-=S*o*N,M.y+=S*o*C,R.vy-=N*b,M.vy+=C*b}t+=(r.vx-p)/92-(29*w+6*t)*m,w+=t*m,Math.abs(w)>.21&&(w=F(w,-.21,.21),t*=.26);let k=560-99*Math.cos(w)-Math.hypot(121*Math.sin(w),19*Math.cos(w));return r.y>k&&(r.y=k,r.vy=-Math.abs(r.vy)*.23,t*=.85),i=Math.max(i,Math.abs(t)*105),s=i<.55?s+m:0,s<.1&&T.age<9},draw(){x(T,a,w)}}},{narrow:1.43,hz:240,space:!0})}l(we,"start");var Ee=Object.freeze({steife:1,farbe:"#f09936"}),X={id:"federkern",gruppe:"physik",name:"Federkern",bild:"Eine schwere Stahlfeder staucht sich und schickt die Bewegung von Windung zu Windung.",tasten:"Die Pfeile geben dem Gewicht die Richtung und die Leertaste regt die Feder erneut an."},ne=new WeakMap;function je(e,z={},T="embed"){let g=typeof e=="string"?document.querySelector(e):e;if(!(g instanceof Element))throw new TypeError("Für die Szene fehlt der Zielcontainer.");ne.get(g)?.destroy();let I=l(v=>new URL(v,import.meta.url).href,"url"),y=window.matchMedia("(prefers-reduced-motion: reduce)"),h={get matches(){return y.matches||d.ruhig===!0}},n=T!=="card"&&["schrift","wechsel","wasser","physik","material","produkt"].includes(X.gruppe),x=X.gruppe==="film"&&!["card","hero"].includes(T),u=document.createElement("div"),_=document.createElement("div"),a=g.querySelector(":scope > img[data-startbild]")||new Image,r=[],c={intro:o,destroy:B,update:b,scroll(v){if(w||h.matches)return;let A=Math.max(0,Math.min(1,Number(v)||0));if(!s||c.state!=="aktiv"){p=A;return}p=null,s.el.dispatchEvent(new CustomEvent("fx-scroll",{detail:{p:A}}))},get element(){return s?.el},get ready(){return E},get options(){return{...d}},get state(){return u.dataset.zustand}},d={...Ee,...z},s=null,w=!1,t=!1,P=!1,m=null,p=null,i,k,E;ne.set(g,c),u.dataset.szene=X.id,u.dataset.zustand="wartet",u.style.cssText="display:block;isolation:isolate;box-sizing:border-box;position:relative;width:100%;margin:0;padding:0;border:none",_.style.cssText="box-sizing:border-box;display:block;width:100%;overflow:hidden;border-radius:inherit",a.alt=X.bild,a.style.cssText="position:absolute;display:block;inset:0;width:100%;height:100%;object-fit:var(--fx-fit,contain);background:var(--fx-bg,#071b1c);pointer-events:none",a.decoding="async",g.hasAttribute("data-standbild")||(a.src=I("vorschaubild.webp"),_.append(a)),u.append(_),g.append(u);function R(){let v=x&&!h.matches&&!t,A="var(--buehne, clamp(12rem, 56.25vw, 68svh))";u.style.height=v?"calc("+A+" + "+Math.max(.1,Number(d.weg)||1)*100+"svh)":x?"auto":"100%",u.style.minHeight=x?"":"var(--mindesthoehe, 0px)",_.style.position=v?"sticky":"relative",_.style.top=v?"var(--oben, 1rem)":"0px",_.style.height=x?A:"100%",!x&&_.offsetHeight<2&&(_.style.height=A)}l(R,"layout");function M(){E=new Promise(v=>{k=v})}l(M,"wait");function S(v){u.dataset.zustand=v,a.style.visibility="";let A=s;s=null,A?.close()}l(S,"pause");function N(){if(!(w||t)){if(h.matches&&!n){S("ruhig"),m=null,k(!1);return}if(!P||document.hidden){s&&(S("pausiert"),k(!1));return}s||C()}}l(N,"evaluate");function C(){u.dataset.zustand==="pausiert"&&M();let v=h.matches;u.dataset.zustand="lädt";let A=document.createElement("div");A.style.cssText="position:relative;overflow:hidden;isolation:isolate;display:block;box-sizing:border-box;width:100%;height:100%;margin:0;padding:0;opacity:0;touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent;outline-offset:-4px",T!=="card"?(A.tabIndex=v&&X.gruppe!=="wechsel"?-1:0,A.setAttribute("role","group"),A.setAttribute("aria-label",X.name+". "+X.tasten)):(A.setAttribute("aria-hidden","true"),A.style.pointerEvents="none"),_.append(A);let V=new AbortController,U=V.signal,j=new Set,Y=[],q=new Map,J=0,oe=!1;s={el:A,close:de};function de(){if(!U.aborted){V.abort(),cancelAnimationFrame(J),j.clear(),q.clear();for(let L of Y.reverse())try{L()}catch(D){console.warn(X.name,D)}Y.length=0,A.remove()}}l(de,"close");function K(L){typeof L=="function"&&(U.aborted?L():Y.push(L))}l(K,"cleanup");function Q(L,D,W,O){U.aborted||(L.addEventListener(D,W,O),K(()=>L.removeEventListener(D,W,O)))}l(Q,"on");function he(L){let D="",W=l(()=>{if(U.aborted)return;let O=A.clientWidth,Z=A.clientHeight,ae=Math.min(Math.max(1,Number(d.aufnahmeSkala)||devicePixelRatio||1),2),ie=O+"/"+Z+"/"+ae;if(!(O<1||Z<1||D===ie)){D=ie;try{L(O,Z,ae)}catch(ye){H(ye)}}},"resize");if(typeof ResizeObserver=="function"){let O=new ResizeObserver(W);O.observe(A),K(()=>O.disconnect())}Q(window,"resize",W,{passive:!0}),W()}l(he,"size");function re(L){U.aborted||v||(q.has(L)||q.set(L,performance.now()),j.add(L),J||(J=requestAnimationFrame(me)))}l(re,"frame");function me(L){if(J=0,U.aborted||!P||document.hidden)return;let D=Array.from(j);j.clear();for(let W of D){if(U.aborted)break;let O=Math.min(.05,Math.max(0,(L-q.get(W))/1e3));try{W(O,L)&&!U.aborted?(q.set(W,L),re(W)):q.delete(W)}catch(Z){H(Z)}}}l(me,"step");function ve(){U.aborted||oe||(oe=!0,u.dataset.zustand=v?"ruhig":"aktiv",A.style.opacity="1",a.style.visibility="hidden",k(!0),queueMicrotask(()=>{!U.aborted&&p!==null&&c.scroll(p),!U.aborted&&m&&o(m)}))}l(ve,"ready");function H(L){U.aborted||(L&&console.warn(X.name,L),t=!0,d.foto&&/^(blob:|data:image\/|https?:|\.\/)/.test(d.foto)&&(a.src=I(d.foto),a.style.objectFit="cover"),S("standbild"),R(),k(!1))}l(H,"fail");async function pe(){let L={el:A,o:d,on:Q,size:he,frame:re,cleanup:K,signal:U,url:I,ready:ve,fail:H,mode:T,track:u,stage:_,pinned:x,reduced:v},D=Ae(X.gruppe==="wasser"?"wasser":X.gruppe==="physik"?"physik":"studio",U);if(!D){H();return}K(D.release),Q(D.canvas,"webglcontextlost",()=>H()),L.gpu=D,U.aborted||K(await ue(L))}l(pe,"create"),pe().catch(H)}l(C,"start");function o(v={x:.53,y:.46}){if(!(w||t||h.matches)){if(!s||c.state!=="aktiv"){m=v;return}m=null,s.el.dispatchEvent(new CustomEvent("fx-intro",{detail:v}))}}l(o,"intro");function b(v={}){return w||(k(!1),S("wartet"),d={...d,...v},t=!1,M(),R(),N()),c}l(b,"update");function B(){if(!w){w=!0,k(!1),i?.disconnect();for(let v of r)v();S("beendet"),u.remove(),ne.delete(g)}}l(B,"destroy");function G(){w||(k(!1),S("wartet"),m=null,t=!1,M(),R(),N())}if(l(G,"accessibility"),M(),R(),document.addEventListener("visibilitychange",N),r.push(()=>document.removeEventListener("visibilitychange",N)),y.addEventListener?(y.addEventListener("change",G),r.push(()=>y.removeEventListener("change",G))):(y.addListener(G),r.push(()=>y.removeListener(G))),"IntersectionObserver"in window)i=new IntersectionObserver(v=>{P=v[v.length-1].isIntersecting,N()}),i.observe(_);else{let v=l(()=>{let A=_.getBoundingClientRect();P=A.bottom>0&&A.top<innerHeight&&A.right>0&&A.left<innerWidth,N()},"visibility");window.addEventListener("scroll",v,{passive:!0}),r.push(()=>window.removeEventListener("scroll",v)),v()}return N(),c}l(je,"init");function Ae(e,z){if(z.aborted)return null;let T=Symbol.for("fschrx.webgl2.2"),g=document[T]??=new Set,I=e!=="wasser";function y(a,r=!1){g.delete(a)&&(clearTimeout(a.timer),a.canvas.removeEventListener("webglcontextlost",a.verlust),!r&&!a.gl.isContextLost()&&a.gl.getExtension("WEBGL_lose_context")?.loseContext())}l(y,"weg");let h;for(let a of g)if(!a.vergeben){if(a.gl.isContextLost()){y(a,!0);continue}if(a.typ===e){h=a;break}}if(!h){if(g.size>=8){let c=Array.from(g).find(d=>!d.vergeben);if(c)y(c);else return null}let a=document.createElement("canvas"),r=a.getContext("webgl2",{preserveDrawingBuffer:!0,antialias:I,alpha:!1,depth:I,stencil:!1,powerPreference:"low-power",premultipliedAlpha:!I});if(!r)return null;h={typ:e,canvas:a,gl:r,vergeben:!1,timer:0},h.verlust=()=>y(h,!0),a.addEventListener("webglcontextlost",h.verlust),g.add(h)}clearTimeout(h.timer),h.vergeben=!0;let{gl:n,canvas:x}=h,u=!1;function _(){if(!u){if(u=!0,x.remove(),h.vergeben=!1,n.isContextLost()){y(h,!0);return}n.bindVertexArray(null),n.useProgram(null),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindRenderbuffer(n.RENDERBUFFER,null),n.bindBuffer(n.ARRAY_BUFFER,null),n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,null),n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,null),n.bindTexture(n.TEXTURE_CUBE_MAP,null),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.disable(n.CULL_FACE),n.disable(n.SCISSOR_TEST),n.disable(n.BLEND),n.disable(n.DEPTH_TEST),n.depthMask(!0),n.depthFunc(n.LESS),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.clearDepth(1),x.width=x.height=1,n.viewport(0,0,1,1);for(let a of Array.from(x.attributes))["width","height"].includes(a.name)||x.removeAttribute(a.name);document.hidden||Array.from(g).filter(a=>!a.vergeben&&a.typ===e).length>3?y(h):h.timer=setTimeout(()=>{h.vergeben||y(h)},12e3)}}return l(_,"release"),{canvas:x,gl:n,release:_}}l(Ae,"ausleihen");export{je as init,Ee as options};
