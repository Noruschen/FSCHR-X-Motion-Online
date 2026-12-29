var xe=Object.defineProperty;var c=(f,k)=>xe(f,"name",{value:k,configurable:!0});function Q(f,k,t){if(Array.isArray(k)){let y=k.map(u=>new Promise(n=>Q(f,u,(b,M)=>n(M))));Promise.all(y).then(u=>{f.signal.aborted||t(f,...u)}).catch(u=>f.fail(u));return}let i=new Image;function A(y){if(i.onload=i.onerror=null,!f.signal.aborted)try{t(f,y)}catch(u){f.fail(u)}}c(A,"finish"),i.onload=()=>A(i),i.onerror=()=>A(null),f.cleanup(()=>{i.onload=i.onerror=null,i.removeAttribute("src")}),i.src=f.url(k)}c(Q,"stock");function re(f,k,t){let i=!t&&document.createElement("canvas");i&&(i.width=i.height=1),k.texture("materialPhoto",!0).image(t||i,!0),f.gl.uniform1i(k.u.hasPhoto,t?1:0)}c(re,"materialMap");var ee=`
uniform sampler2D materialPhoto;
uniform bool hasPhoto;
`,se=ee+`
vec3 panorama(vec3 d,float level){
  d=normalize(d);
  vec2 at=vec2(.5+atan(d.x,d.z)*.159154943,.5-asin(clamp(d.y,-1.,1.))*.318309886);
  vec3 sampleA=textureLod(materialPhoto,at,level).rgb;
  float seam=min(at.x,1.-at.x);
  if(seam>.034)return sampleA;
  vec3 sampleB=textureLod(materialPhoto,vec2(1.-at.x,at.y),level).rgb;
  return mix(.5*(sampleA+sampleB),sampleA,smoothstep(.0,.034,seam));
}
`,Re=ee+`
// Der Blick in die Baumkronen ist eine Aufnahme nach oben. Eine
// Projektion auf die obere Halbkugel vermeidet eine Naht im Zenit.
vec3 canopyLight(vec3 d,float level){
  d=normalize(d);
  vec2 at=.5+vec2(.57,.83)*d.xz;
  vec2 size=vec2(textureSize(materialPhoto,0));
  float footprint=max(length(dFdx(at)*size),length(dFdy(at)*size));
  return textureLod(materialPhoto,at,max(level,log2(max(1.,footprint)))).rgb;
}
`,Pe=ee+`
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
`;var _=c((f,k=0,t=1)=>Math.min(t,Math.max(k,f)),"clamp"),_e=2*Math.PI;function le(f){return[1,3,5].map(k=>parseInt(f.slice(k,k+2),16)/255)}c(le,"rgb");function ce(f,k,t={}){let{el:i,on:A,cleanup:y,frame:u,signal:n,size:b,mode:M}=f,d=f.gpu?.canvas||document.createElement("canvas");d.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none",d.setAttribute("aria-hidden","true");let r=f.gpu?.gl||t.gl&&d.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:"low-power"});if(t.gl&&!r){f.fail();return}i.append(d),r&&(A(d,"webglcontextlost",()=>{n.aborted||f.fail()}),f.gpu||y(()=>{r.isContextLost()||r.getExtension("WEBGL_lose_context")?.loseContext()}));let h={ctx:f,canvas:d,gl:r,c:r?null:d.getContext("2d"),o:f.o,w:0,h:0,d:1,t:0,age:100,mode:M},p,R=!1,x=null,w=null,g={x:.52,y:.47},z=t.hz||120,L=0,U=c(o=>{if(n.aborted||!R)return!1;L+=Math.max(0,o)*z;let e=!0;for(;L>=1-1e-9;)if(h.t+=1/z,h.age+=1/z,L--,e=p.step(1/z),!e){L=0;break}return p.draw(),!!e},"tick"),I=c((o,e)=>{R&&(h.age=0,p.act(o,e),u(U))},"act");try{p=k(h)}catch(o){console.error(o),f.fail();return}b((o,e,l)=>{if(o<2||e<2||n.aborted)return;let E=Math.min(l,M==="card"?1.4:2,Math.sqrt((t.pixels||165e4)/(o*e)));h.w=o,h.h=e,h.d=E,d.width=Math.round(o*E),d.height=Math.round(e*E),r?r.viewport(0,0,d.width,d.height):h.c.setTransform(E,0,0,E,0,0),p.resize(),p.draw(),R||(R=!0,f.ready())});let a=c(o=>{let e=i.getBoundingClientRect();return{x:_((o.clientX-e.left)/e.width),y:_((o.clientY-e.top)/e.height),time:o.timeStamp}},"point");if(f.reduced){i.tabIndex=-1,i.style.touchAction="auto";return}if(A(i,"fx-intro",o=>{x===null&&I("intro",{x:o.detail?.x??.5,y:o.detail?.y??.45})}),M==="card")return;A(i,"pointerdown",o=>{if(!(x!==null||o.button!==0)){if(x=o.pointerId,w=g=a(o),i.hasPointerCapture&&!i.hasPointerCapture(x))try{i.setPointerCapture(x)}catch{}I("start",w)}}),A(i,"pointermove",o=>{if(x!==o.pointerId&&(!t.hover||o.pointerType!=="mouse"||x!==null))return;let e=a(o);w&&Math.hypot((e.x-w.x)*h.w,(e.y-w.y)*h.h)<1.7||(I(x===null?"hover":"move",{...e,last:w}),w=g=e)});let s=c(o=>{if(o.pointerId!==x)return;let e=o.type!=="pointerup";if(!e){let l=a(o);Math.hypot((l.x-w.x)*h.w,(l.y-w.y)*h.h)>1.7&&(I("move",{...l,last:w}),w=g=l)}x=null,I("end",{...w,last:w,cancel:e}),w=null},"end");for(let o of["pointerup","pointercancel","lostpointercapture"])A(i,o,s);let T=c(()=>{x!==null&&s({pointerId:x,type:"pointercancel"})},"stop");A(window,"blur",T),A(i,"pointerleave",()=>{x===null&&(w=null)}),A(i,"keydown",o=>{if(o.key==="Escape"&&T(),o.altKey||o.ctrlKey||o.metaKey||x!==null)return;let e=+(o.key==="ArrowRight")-+(o.key==="ArrowLeft"),l=+(o.key==="ArrowDown")-+(o.key==="ArrowUp");if(!e&&!l&&o.key!==" "&&o.key!=="Enter"||(o.preventDefault(),o.repeat&&!e&&!l))return;let E=g;g={x:_(g.x+.072*e,.06,.94),y:_(g.y+.085*l,.06,.94)},I("key",{...g,last:E,dx:e,dy:l})})}c(ce,"atelier");var ye=`#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  uv=vec2(p.x,1.-p.y);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`,be=`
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
}`;function ue(f,k){let{gl:t}=f,i=t.createProgram();f.ctx.cleanup(()=>t.deleteProgram(i));function A(d,r){let h=t.createShader(d);if(t.shaderSource(h,r),t.compileShader(h),!t.getShaderParameter(h,t.COMPILE_STATUS)){let p=t.getShaderInfoLog(h);throw t.deleteShader(h),Error(p)}t.attachShader(i,h),t.deleteShader(h)}if(c(A,"use"),A(t.VERTEX_SHADER,ye),A(t.FRAGMENT_SHADER,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
out vec4 color;
uniform vec2 dim;
uniform float t;
uniform vec3 paint;
${be}
${k}`),t.linkProgram(i),!t.getProgramParameter(i,t.LINK_STATUS))throw Error(t.getProgramInfoLog(i));t.useProgram(i);let y={};for(let d=0;d<t.getProgramParameter(i,t.ACTIVE_UNIFORMS);d++){let r=t.getActiveUniform(i,d).name.replace(/\[0\]$/,"");y[r]=t.getUniformLocation(i,r)}let u=0,n=[],b=c((d,r=!1)=>{let h=t.createTexture(),p=u++,R=0,x=0,w=0;n.push(h);function g(){t.activeTexture(t.TEXTURE0+p),t.bindTexture(t.TEXTURE_2D,h)}return c(g,"bind"),g(),t.uniform1i(y[d],p),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,r?t.MIRRORED_REPEAT:t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,r?t.MIRRORED_REPEAT:t.CLAMP_TO_EDGE),{image(z,L=!1){g(),R=x=w=0,t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,z),L&&(t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR))},floats(z,L,U,I=!1){g();let a=I?t.RGBA:t.RED;z===R&&L===x&&w===a?t.texSubImage2D(t.TEXTURE_2D,0,0,0,z,L,a,t.FLOAT,U):(t.texImage2D(t.TEXTURE_2D,0,I?t.RGBA16F:t.R16F,z,L,0,a,t.FLOAT,U),R=z,x=L,w=a)}}},"texture");return f.ctx.cleanup(()=>{for(let d of n)t.deleteTexture(d)}),{texture:b,u:y,draw:c((d=f.t)=>{t.uniform2f(y.dim,f.w,f.h),t.uniform1f(y.t,d),t.drawArrays(t.TRIANGLES,0,3)},"draw")}}c(ue,"program");var we=se+`
uniform sampler2D liquid;
uniform float level;
uniform vec3 cubes[3];
uniform vec3 roll;
uniform vec3 scale;
float gauss(float v){return exp(-v*v);}
float glassBox(vec2 p,vec2 b,float r){
  vec2 q=abs(p)-b+r;
  return length(max(q,vec2(0.)))+min(max(q.x,q.y),0.)-r;
}
vec3 studio(vec2 p){
  vec3 col=mix(vec3(.024,.029,.031),vec3(.16,.115,.075),gauss((p.x+.17)*2.7));
  if(hasPhoto){
    vec3 room=panorama(vec3(1.38*p.x,-p.y,-.68),5.);
    col+=room*room*vec3(.29,.17,.093);
  }
  col+=vec3(.68,.41,.185)*gauss((p.x+.214)*5.8)*gauss((p.y+.08)*3.8);
  col+=vec3(.92,.58,.31)*gauss((p.x-.477)*26.)*gauss((p.y+.12)*6.);
  return col;
}
void main(){
  vec2 p=(uv-.5)*dim/min(dim.x,dim.y);
  vec3 col=studio(p);
  float bokeh=gauss((length(p-vec2(.462,-.162))-.08)*37.);
  col+=vec3(.122,.059,.021)*bokeh;
  float floorY=.348;
  if(p.y>floorY){
    vec2 wood=p*vec2(2.,70.);
    col=vec3(.38,.244,.138)*(.47+.62*fbm(wood));
    col+=vec3(.44,.22,.067)*gauss((p.x+.26)*4.);
    col*=1.-.82*gauss(p.x*2.63)*gauss((p.y-.387)*32.);
    // Die Facetten bündeln den Lichtfächer auf dem Holz. Jede Rille trifft
    // in einer anderen Entfernung auf die Tischplatte.
    float offset=p.y-.381;
    float a=p.x/(.302+.73*offset);
    if(abs(a)<1.&&offset>-.01){
      float phi=asin(a);
      float phase=24.*phi+.61*sin(phi*2.7)+.27;
      float focus=phase+10.3*offset*sin(3.8*phi+.41)+.13*(noise(wood*6.)-.5);
      float fan=pow(sat(.5+.5*cos(focus)),11.);
      float span=gauss((offset-.025-.022*cos(4.6*phi))*25.);
      float light=span*fan*gauss(a*1.72)*smoothstep(-.002,.013,offset);
      col+=mix(paint,vec3(1.,.73,.45),.38)*light*(.11+.45*noise(wood*2.));
    }
    col*=1.-.66*gauss(p.x*3.9)*gauss((p.y-.383)*141.);
  }

  float wall=.322-.055*p.y;
  float cx=abs(p.x)/wall;
  float top=-.337-.014*(1.-cx*cx);
  float bottom=.371+.018*(1.-cx*cx);
  float edge=glassBox(p-vec2(0.,.019),vec2(wall,.375),.024);
  if(edge<.0&&p.y>=top&&p.y<=bottom) {
    float glass=pow(sat(cx),4.);
    vec2 q=p-vec2(p.x*(.21+.67*glass),.006*sin(26.*p.x));
    float angle=asin(clamp(p.x/wall,-.999,.999));
    float bevel=angle*24.+.61*sin(angle*2.7)+p.y*.71;
    float facet=sin(bevel);
    float fluting=smoothstep(.028,.26,p.y+.024*cos(bevel));
    q.x+=facet*.058*fluting;
    col=mix(studio(q),vec3(.57,.48,.33),.13+.09*glass);
    float sampleX=clamp(.5+.5*p.x/(wall-.021),.0,1.);
    float wave=texture(liquid,vec2(sampleX,.5)).r;
    float surface=.305-.62*level+wave+.013*(1.-cx*cx)-.006*gauss((cx-.919)*29.);
    // Die kontaktnahe Flüssigkeit steigt ein wenig an kalten Kanten hoch.
    for(int i=0;i<3;i++){
      vec2 c=cubes[i].xy;
      float dist=abs(p.x-c.x)-.052*scale[i];
      surface-=.005*gauss(dist*58.)*gauss((surface-c.y+.055)*17.);
    }
    float depth=p.y-surface;
    float slope=35.*(texture(liquid,vec2(sampleX+.018,.5)).r-wave);
    float meniscus=max(.0,.026*(1.-cx*cx));
    float side=glassBox(p-vec2(0.,.001),vec2(wall-.021,.32),.026);
    if(depth<=0.&&depth>-meniscus&&side<.0){
      vec2 shine=q+vec2(slope*.14,.05);
      col=mix(mix(col,studio(shine),.46),paint,.37);
      col+=vec3(.53,.38,.13)*gauss((depth+meniscus)*403.);
    }
    if(depth>0.&&side<.0){
      vec3 tonic=paint*(.66+.56*gauss((p.x+.102)*5.)+.46*gauss((p.x-.219)*18.));
      tonic*=vec3(.95,.73,.63);
      float streak=gauss((p.x+.182*facet+.052*slope)*13.);
      tonic*=.51+.27*gauss((p.y-.257)*15.)+.13*facet*facet+.28*streak;
      col=mix(tonic,studio(q+vec2(slope*.14,0.)),.29);
      col+=paint*.29*gauss((p.y-.281)*59.)*(.8+.37*facet);
      col+=paint*.48*gauss((depth-.012)*96.);
      col+=vec3(.91,.61,.24)*gauss(depth*418.);
    }
    for(int i=0;i<3;i++){
      vec3 b=cubes[i];
      vec2 v=p-b.xy;
      if(depth>.01&&side<.0){
        float trace=gauss((v.x-v.y*.28)*14.)*gauss((v.y-.08)*16.);
        col*=1.-.35*trace;
        col+=paint*.28*gauss((v.x+.056-v.y*.46)*41.)*gauss((v.y-.122)*13.);
      }
      if(dot(v,v)>.0191*scale[i]*scale[i]||side>=.0)continue;
      // Der obere Teil steht in Luft, der untere hinter Glas und Flüssigkeit.
      // Die Verschiebung ist an der echten Wellenhöhe jedes Schnittpunkts geknickt.
      float wet=smoothstep(-.005,.004,depth);
      v.x+=wet*(-.042*p.x+.021*wave+.009*slope);
      v.y+=.01*min(depth,.15)*sin(p.x*53.);
      v=mat2(cos(b.z),sin(b.z),-sin(b.z),cos(b.z))*v;
      float id=float(i);
      float fog=fbm(v*31.+vec2(id*5.4,3.8));
      float salt=noise(v*101.+id);
      vec2 chip=vec2(fog-.5,salt-.5);
      // Schnitt des Blickstrahls mit einem leicht gekippten Eisquader.
      // Vorder- und Rückseite bestimmen den Lichtweg durch den Kristall.
      float tx=.365+.176*sin(id*2.4)+roll[i],ty=.44*cos(id*2.49)+.022;
      mat3 cube=mat3(1.,0.,0.,0.,cos(tx),sin(tx),0.,-sin(tx),cos(tx))
               *mat3(cos(ty),0.,-sin(ty),0.,1.,0.,sin(ty),0.,cos(ty));
      vec3 at=cube*vec3(v+chip*.008,-.25);
      vec3 view=cube*vec3(0.,0.,1.);
      vec3 halfSize=scale[i]*vec3(.066,.065,.054);
      vec3 inverseDir=1./(view+.00001);
      vec3 t0=(-halfSize-at)*inverseDir,t1=(halfSize-at)*inverseDir;
      vec3 nearPlane=min(t0,t1),farPlane=max(t0,t1);
      float front=max(nearPlane.x,max(nearPlane.y,nearPlane.z));
      float back=min(farPlane.x,min(farPlane.y,farPlane.z));
      if(back>front){
        vec3 entry=at+view*front,exitP=at+view*back;
        vec3 ns=sign(entry)*max(vec3(.0),abs(entry)-halfSize+.011);
        vec3 normal=normalize(transpose(cube)*ns+vec3(chip*.003,0.));
        // Unterhalb des Spiegels liegen die Brechzahlen dicht beieinander.
        // Flache Strahlen an der Grenzfläche werden total reflektiert.
        vec3 inside=refract(vec3(0.,0.,1.),normal,mix(.762,1.026,wet));
        float internal=1.-sat(2.*length(inside));
        vec2 ref=q+v*1.47+inside.xy*.52+chip*.091;
        vec3 through=studio(ref);
        if(hasPhoto){
          vec3 bounce=reflect(vec3(0.,0.,1.),normal);
          vec3 panel=panorama(bounce*vec3(1.,-1.,1.),2.3);
          vec3 behind=panorama(vec3(inside.x,-inside.y,inside.z+.26),1.7);
          float gloss=.104+.73*pow(1.-abs(normal.z),3.);
          through+=behind*vec3(.40,.36,.34);
          through=mix(through,panel,gloss);
        }
        through+=paint*.61*gauss((ref.x+.068)*13.)*wet;
        through+=vec3(.98,.82,.61)*internal*.38;
        float attenuation=1.-exp(-17.*(back-front));
        float scatter=attenuation*smoothstep(.24,.83,fog);
        float rim=1.-smoothstep(.007,.034,back-front);
        float light=sat(dot(normal,normalize(vec3(-.71,-.84,-.32))));
        vec3 ice=mix(through,vec3(.84,.93,.97),.07+.48*scatter);
        ice=mix(ice,mix(col,paint,.31)*vec3(1.,.92,.77),wet*(.22+.46*sat(depth*8.)));
        ice*=.64+.57*light+.21*salt;
        float highlight=gauss((normal.x+.33)*7.)*gauss((normal.y+.54)*5.);
        ice+=vec3(.98,.97,.94)*(.78*highlight+.17*light*light);
        vec3 seam=abs(exitP)/halfSize;
        float crease=max(min(seam.x,seam.y),min(max(seam.x,seam.y),seam.z));
        ice+=vec3(.87,.94,.96)*smoothstep(.89,1.,crease)*(.28+.38*salt)*(1.-.24*wet);
        float hair=gauss((fog+.11*salt-.53)*42.);
        ice+=vec3(.57,.72,.83)*hair*(.22+.53*salt)*(.55+.43*light);
        ice+=vec3(.97,.90,.79)*rim*(.58+.29*salt)*(.55+.36*light)*(1.-.34*wet);
        vec2 lattice=(v+chip*.008)*83.+vec2(4.1*id,.13);
        vec2 cell=floor(lattice);
        vec2 air=fract(lattice)-.25-.5*vec2(hash(cell+2.),hash(cell+13.));
        float radius=.064+.167*hash(cell+8.);
        float gas=gauss((length(air)-radius)*17.)*smoothstep(.59,.94,hash(cell));
        ice+=vec3(.54,.63,.78)*gas*sat(.32+3.*air.y);
        ice*=1.-.36*gas*sat(.37-5.*air.y);
        ice+=vec3(.47,.4,.25)*gauss((depth-.003)*212.);
        vec3 passage=exp(-vec3(.93,4.31,7.28)*max(depth,0.));
        col=mix(col,ice*passage,.954-.198*wet);
      }
    }
    if(p.y>.318){
      col=mix(col,studio(vec2(p.x*2.,-.01)),.39);
      col+=paint*.43*gauss((p.y-.338)*52.)+.24*gauss((p.y-.358)*273.);
    }
    // Geschliffene Rillen fangen das Licht an jeder zweiten Facette.
    float facetEdge=gauss((cos(bevel)-.88)*5.)*fluting;
    col*=1.-.36*fluting*gauss((facet+.56)*3.);
    col+=vec3(.63,.47,.26)*fluting*(.15+.34*gauss((p.y-.311)*26.))*facetEdge;
    col+=vec3(.83,.64,.42)*gauss((p.y-.361-.012*(1.-cx*cx))*194.)*(.6+.25*facet);
    float reflection=.76*gauss((p.x+.255)*69.)+.22*gauss((p.x+.222)*172.);
    reflection+=.26*gauss((p.x-.241)*52.)+.79*gauss((p.x-.261)*190.);
    col+=vec3(.98,.92,.81)*reflection*(.97-.32*smoothstep(-.01,.03,depth));
    col+=vec3(.81,.67,.5)*gauss((p.y-.328)*180.)*(.72+.27*facet);
    col+=.28*gauss((edge+.004)*210.);
    col*=1.-.21*gauss((edge+.018)*159.);
  }
  float rim=length(vec2(p.x/.34,(p.y+.337)/.031))-1.;
  float edgeWidth=max(.006,fwidth(rim));
  col+=vec3(.74,.69,.54)*gauss(rim/(1.24*edgeWidth));
  float inside=length(vec2(p.x/.326,(p.y+.335)/.028))-1.;
  col+=vec3(.64,.59,.47)*gauss(inside/max(.061,edgeWidth))*.67;
  color=vec4(finishColor(col),1.);
}`;function fe(f){Q(f,"atelier.webp",Ee)}c(fe,"mount");function Ee(f,k){ce(f,t=>{let i=ue(t,we),A=i.texture("liquid"),y=t.gl;re(t,i,k),y.uniform1f(i.u.level,t.o.pegel),y.uniform3fv(i.u.paint,le(t.o.farbe));let u=53,n=new Float32Array(u),b=new Float32Array(u),M=new Float32Array(9),d=0,r=0,h=0,p=null,R=new Float32Array(3),x=c(a=>({x:(a.x-.5)*t.w/Math.min(t.w,t.h),y:(a.y-.5)*t.h/Math.min(t.w,t.h)}),"local"),w=.305-.62*t.o.pegel,g=[[-.173,.047,-.475,1.17],[.022,.075,.126,.82],[.186,.039,.653,.98]].map(([a,s,T,o])=>({x:a,y:w+s+.013*(1-(a/.31)**2),off:s,a:T,base:T,vx:0,vy:0,spin:0,size:o,mass:o**3,co:Math.cos(T),si:Math.sin(T)}));y.uniform3fv(i.u.scale,g.map(a=>a.size));function z(){for(let[a,s]of g.entries())M.set([s.x,s.y,-s.a],a*3),R[a]=_(-.13*s.spin+.72*s.vy,-.34,.34)}c(z,"submit");let L=c((a,s,T)=>a.size*(.058*Math.abs(s*a.co+T*a.si)+.055*Math.abs(T*a.co-s*a.si)+.017),"radius");function U(a,s){let T=s.x-a.x,o=s.y-a.y,e=1/0,l=0,E=0;for(let[m,v]of[[a.co,a.si],[-a.si,a.co],[s.co,s.si],[-s.si,s.co]]){let O=T*m+o*v,S=L(a,m,v)+L(s,m,v)-Math.abs(O);if(S<=0)return;S<e&&(l=O<0?-m:m,E=O<0?-v:v,e=S)}let F=1/(1/a.mass+1/s.mass),G=e*F;a.x-=l*G/a.mass,a.y-=E*G/a.mass,s.x+=l*G/s.mass,s.y+=E*G/s.mass;let X=(a.vx-s.vx)*l+(a.vy-s.vy)*E;if(X<=0)return;let C=X*1.28*F;a.vx-=l*C/a.mass,a.vy-=E*C/a.mass,s.vx+=l*C/s.mass,s.vy+=E*C/s.mass;let W=(T*E-o*l)*C*43;a.spin-=W,s.spin-=W}c(U,"contact");function I(a){let s=.299-.055*a.y-L(a,1,0),T=.314-L(a,0,1);if(Math.abs(a.x)>s){let o=Math.sign(a.x);a.x=o*s,o*a.vx>0&&(a.spin-=a.vx*2.32,a.vx*=-.29)}a.y>T&&(a.y=T,a.vy=-Math.abs(a.vy)*.19),a.y<-T&&(a.y=-T,a.vy=Math.abs(a.vy)*.17)}return c(I,"walls"),{resize:z,act(a,s){if(a==="end"){p&&s.cancel&&(p.b.vx*=.21,p.b.vy*=.21),d=0,p=null;return}if(a==="start"){let e=x(s);for(let l of g)if(Math.hypot(e.x-l.x,e.y-l.y)<.106*l.size){p={b:l,x:l.x,y:l.y+.041,dx:l.x-e.x,dy:l.y-e.y},l.vy=_(l.vy+.28/l.mass,-.52,.57),l.spin+=_(24*(e.x-l.x),-2.3,2.3);return}}if(a==="move"&&p){let e=x(s),l=_(e.x+p.dx,-.213,.213),E=_(l-p.x,-.24,.24);p.x=l,p.y=_(e.y+p.dy,w-.035,.199),r=_(r+4.7*E,-3.2,3.2);for(let F=0;F<u;F++)b[F]=_(b[F]+3.1*E*(F/(u-1)-.5),-.92,.92);return}let T=a==="intro"?1:_((s.x-.5)*4,-1,1)||1,o=a==="move"?_((s.x-s.last.x)*3.2,-.45,.45):T;a==="move"&&(d=T*.18),r=_(r+o*2.8,-4.9,4.9);for(let e=0;e<u;e++)b[e]=_(b[e]+o*(e/(u-1)-.5)*2.16,-1.31,1.31);for(let e of g)e.vx=_(e.vx+.22*o/e.mass,-.64,.64)},step(a){let s=0;r+=(-47*(h-d)-3.66*r)*a,h=_(h+r*a,-.51,.51);for(let e=0;e<u;e++){let l=n[Math.max(0,e-1)]+n[Math.min(u-1,e+1)]-2*n[e],E=h*(e/(u-1)-.5);b[e]+=(l*9400-3.5*b[e]+6.7*E)*a}let T=0,o=0;for(let e=0;e<u;e++)n[e]=_(n[e]+b[e]*a,-.124,.124),T+=n[e],o+=b[e],s=Math.max(s,Math.abs(n[e])+Math.abs(b[e]));for(let e=0;e<u;e++)n[e]-=T/u,b[e]-=o/u;for(let e of g){let l=_(Math.round((.5+e.x/.59)*(u-1)),4,u-5),E=(n[l+3]-n[l-3])/.069,F=w+n[l]+.013*(1-(e.x/.31)**2)+e.off-e.y,G=_(8-32*F,3.8,11.5),X=_(F*188+(b[l]-e.vy)*G,-5.6,5.6);p?.b===e&&(e.vx+=a*(310*(p.x-e.x)-23*e.vx),e.vy+=a*(277*(p.y-e.y)-19*e.vy)),e.vy+=a*X/e.mass,e.vx+=a*(.61*E-.97*h-5.6*e.vx)/e.mass,e.spin+=a*(46*(e.base+Math.atan(E)*.62-e.a)-6.24*e.spin)/e.mass,e.x+=a*e.vx,e.y+=a*e.vy,e.a+=a*e.spin,e.co=Math.cos(e.a),e.si=Math.sin(e.a);for(let C=-4;C<=4;C++)b[l+C]-=a*.17*X*(1-Math.abs(C)*.2)}for(let e=0;e<4;e++){U(g[0],g[1]),U(g[1],g[2]),U(g[0],g[2]);for(let l of g)I(l)}z();for(let e of g)s=Math.max(s,Math.abs(e.vx)+Math.abs(e.vy)+Math.abs(e.spin)*.13);return s>.0015||Math.abs(r)>.005},draw(){A.floats(u,1,n),y.uniform3fv(i.u.cubes,M),y.uniform3fv(i.u.roll,R),i.draw()}}},{gl:!0,hz:240,pixels:115e4})}c(Ee,"start");var Me=Object.freeze({pegel:.54,farbe:"#d77919"}),q={id:"bernstein",gruppe:"wasser",name:"Bernstein",bild:"Eis schaukelt in einem schweren, halb gefüllten Tumbler.",tasten:"Mit den Pfeilen die Seite wechseln und mit der Leertaste das Getränk erneut aufschaukeln."},te=new WeakMap;function Ge(f,k={},t="embed"){let i=typeof f=="string"?document.querySelector(f):f;if(!(i instanceof Element))throw new TypeError("Für die Szene fehlt der Zielcontainer.");te.get(i)?.destroy();let A=c(m=>new URL(m,import.meta.url).href,"url"),y=window.matchMedia("(prefers-reduced-motion: reduce)"),u={get matches(){return y.matches||R.ruhig===!0}},n=t!=="card"&&["schrift","wechsel","wasser","physik","material","produkt"].includes(q.gruppe),b=q.gruppe==="film"&&!["card","hero"].includes(t),M=document.createElement("div"),d=document.createElement("div"),r=i.querySelector(":scope > img[data-startbild]")||new Image,h=[],p={intro:G,destroy:C,update:X,scroll(m){if(w||u.matches)return;let v=Math.max(0,Math.min(1,Number(m)||0));if(!x||p.state!=="aktiv"){U=v;return}U=null,x.el.dispatchEvent(new CustomEvent("fx-scroll",{detail:{p:v}}))},get element(){return x?.el},get ready(){return s},get options(){return{...R}},get state(){return M.dataset.zustand}},R={...Me,...k},x=null,w=!1,g=!1,z=!1,L=null,U=null,I,a,s;te.set(i,p),M.dataset.szene=q.id,M.dataset.zustand="wartet",M.style.cssText="display:block;isolation:isolate;box-sizing:border-box;position:relative;width:100%;margin:0;padding:0;border:none",d.style.cssText="box-sizing:border-box;display:block;width:100%;overflow:hidden;border-radius:inherit",r.alt=q.bild,r.style.cssText="position:absolute;display:block;inset:0;width:100%;height:100%;object-fit:var(--fx-fit,contain);background:var(--fx-bg,#071b1c);pointer-events:none",r.decoding="async",i.hasAttribute("data-standbild")||(r.src=A("vorschaubild.webp"),d.append(r)),M.append(d),i.append(M);function o(){let m=b&&!u.matches&&!g,v="var(--buehne, clamp(12rem, 56.25vw, 68svh))";M.style.height=m?"calc("+v+" + "+Math.max(.1,Number(R.weg)||1)*100+"svh)":b?"auto":"100%",M.style.minHeight=b?"":"var(--mindesthoehe, 0px)",d.style.position=m?"sticky":"relative",d.style.top=m?"var(--oben, 1rem)":"0px",d.style.height=b?v:"100%",!b&&d.offsetHeight<2&&(d.style.height=v)}c(o,"layout");function e(){s=new Promise(m=>{a=m})}c(e,"wait");function l(m){M.dataset.zustand=m,r.style.visibility="";let v=x;x=null,v?.close()}c(l,"pause");function E(){if(!(w||g)){if(u.matches&&!n){l("ruhig"),L=null,a(!1);return}if(!z||document.hidden){x&&(l("pausiert"),a(!1));return}x||F()}}c(E,"evaluate");function F(){M.dataset.zustand==="pausiert"&&e();let m=u.matches;M.dataset.zustand="lädt";let v=document.createElement("div");v.style.cssText="position:relative;overflow:hidden;isolation:isolate;display:block;box-sizing:border-box;width:100%;height:100%;margin:0;padding:0;opacity:0;touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent;outline-offset:-4px",t!=="card"?(v.tabIndex=m&&q.gruppe!=="wechsel"?-1:0,v.setAttribute("role","group"),v.setAttribute("aria-label",q.name+". "+q.tasten)):(v.setAttribute("aria-hidden","true"),v.style.pointerEvents="none"),d.append(v);let O=new AbortController,S=O.signal,Y=new Set,J=[],j=new Map,$=0,ae=!1;x={el:v,close:de};function de(){if(!S.aborted){O.abort(),cancelAnimationFrame($),Y.clear(),j.clear();for(let P of J.reverse())try{P()}catch(D){console.warn(q.name,D)}J.length=0,v.remove()}}c(de,"close");function K(P){typeof P=="function"&&(S.aborted?P():J.push(P))}c(K,"cleanup");function Z(P,D,B,N){S.aborted||(P.addEventListener(D,B,N),K(()=>P.removeEventListener(D,B,N)))}c(Z,"on");function he(P){let D="",B=c(()=>{if(S.aborted)return;let N=v.clientWidth,V=v.clientHeight,oe=Math.min(Math.max(1,Number(R.aufnahmeSkala)||devicePixelRatio||1),2),ie=N+"/"+V+"/"+oe;if(!(N<1||V<1||D===ie)){D=ie;try{P(N,V,oe)}catch(ge){H(ge)}}},"resize");if(typeof ResizeObserver=="function"){let N=new ResizeObserver(B);N.observe(v),K(()=>N.disconnect())}Z(window,"resize",B,{passive:!0}),B()}c(he,"size");function ne(P){S.aborted||m||(j.has(P)||j.set(P,performance.now()),Y.add(P),$||($=requestAnimationFrame(pe)))}c(ne,"frame");function pe(P){if($=0,S.aborted||!z||document.hidden)return;let D=Array.from(Y);Y.clear();for(let B of D){if(S.aborted)break;let N=Math.min(.05,Math.max(0,(P-j.get(B))/1e3));try{B(N,P)&&!S.aborted?(j.set(B,P),ne(B)):j.delete(B)}catch(V){H(V)}}}c(pe,"step");function me(){S.aborted||ae||(ae=!0,M.dataset.zustand=m?"ruhig":"aktiv",v.style.opacity="1",r.style.visibility="hidden",a(!0),queueMicrotask(()=>{!S.aborted&&U!==null&&p.scroll(U),!S.aborted&&L&&G(L)}))}c(me,"ready");function H(P){S.aborted||(P&&console.warn(q.name,P),g=!0,R.foto&&/^(blob:|data:image\/|https?:|\.\/)/.test(R.foto)&&(r.src=A(R.foto),r.style.objectFit="cover"),l("standbild"),o(),a(!1))}c(H,"fail");async function ve(){let P={el:v,o:R,on:Z,size:he,frame:ne,cleanup:K,signal:S,url:A,ready:me,fail:H,mode:t,track:M,stage:d,pinned:b,reduced:m},D=Te(q.gruppe==="wasser"?"wasser":q.gruppe==="physik"?"physik":"studio",S);if(!D){H();return}K(D.release),Z(D.canvas,"webglcontextlost",()=>H()),P.gpu=D,S.aborted||K(await fe(P))}c(ve,"create"),ve().catch(H)}c(F,"start");function G(m={x:.53,y:.46}){if(!(w||g||u.matches)){if(!x||p.state!=="aktiv"){L=m;return}L=null,x.el.dispatchEvent(new CustomEvent("fx-intro",{detail:m}))}}c(G,"intro");function X(m={}){return w||(a(!1),l("wartet"),R={...R,...m},g=!1,e(),o(),E()),p}c(X,"update");function C(){if(!w){w=!0,a(!1),I?.disconnect();for(let m of h)m();l("beendet"),M.remove(),te.delete(i)}}c(C,"destroy");function W(){w||(a(!1),l("wartet"),L=null,g=!1,e(),o(),E())}if(c(W,"accessibility"),e(),o(),document.addEventListener("visibilitychange",E),h.push(()=>document.removeEventListener("visibilitychange",E)),y.addEventListener?(y.addEventListener("change",W),h.push(()=>y.removeEventListener("change",W))):(y.addListener(W),h.push(()=>y.removeListener(W))),"IntersectionObserver"in window)I=new IntersectionObserver(m=>{z=m[m.length-1].isIntersecting,E()}),I.observe(d);else{let m=c(()=>{let v=d.getBoundingClientRect();z=v.bottom>0&&v.top<innerHeight&&v.right>0&&v.left<innerWidth,E()},"visibility");window.addEventListener("scroll",m,{passive:!0}),h.push(()=>window.removeEventListener("scroll",m)),m()}return E(),p}c(Ge,"init");function Te(f,k){if(k.aborted)return null;let t=Symbol.for("fschrx.webgl2.2"),i=document[t]??=new Set,A=f!=="wasser";function y(r,h=!1){i.delete(r)&&(clearTimeout(r.timer),r.canvas.removeEventListener("webglcontextlost",r.verlust),!h&&!r.gl.isContextLost()&&r.gl.getExtension("WEBGL_lose_context")?.loseContext())}c(y,"weg");let u;for(let r of i)if(!r.vergeben){if(r.gl.isContextLost()){y(r,!0);continue}if(r.typ===f){u=r;break}}if(!u){if(i.size>=8){let p=Array.from(i).find(R=>!R.vergeben);if(p)y(p);else return null}let r=document.createElement("canvas"),h=r.getContext("webgl2",{preserveDrawingBuffer:!0,antialias:A,alpha:!1,depth:A,stencil:!1,powerPreference:"low-power",premultipliedAlpha:!A});if(!h)return null;u={typ:f,canvas:r,gl:h,vergeben:!1,timer:0},u.verlust=()=>y(u,!0),r.addEventListener("webglcontextlost",u.verlust),i.add(u)}clearTimeout(u.timer),u.vergeben=!0;let{gl:n,canvas:b}=u,M=!1;function d(){if(!M){if(M=!0,b.remove(),u.vergeben=!1,n.isContextLost()){y(u,!0);return}n.bindVertexArray(null),n.useProgram(null),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindRenderbuffer(n.RENDERBUFFER,null),n.bindBuffer(n.ARRAY_BUFFER,null),n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,null),n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,null),n.bindTexture(n.TEXTURE_CUBE_MAP,null),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.disable(n.CULL_FACE),n.disable(n.SCISSOR_TEST),n.disable(n.BLEND),n.disable(n.DEPTH_TEST),n.depthMask(!0),n.depthFunc(n.LESS),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.clearDepth(1),b.width=b.height=1,n.viewport(0,0,1,1);for(let r of Array.from(b.attributes))["width","height"].includes(r.name)||b.removeAttribute(r.name);document.hidden||Array.from(i).filter(r=>!r.vergeben&&r.typ===f).length>3?y(u):u.timer=setTimeout(()=>{u.vergeben||y(u)},12e3)}}return c(d,"release"),{canvas:b,gl:n,release:d}}c(Te,"ausleihen");export{Ge as init,Me as options};
