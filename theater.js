// Balcony | House lights. All dimensions in metres. No external dependencies.
function theaterData(){
 const v=[],idx=[],chairs=[],{sin,cos,PI}=Math
 function grid(n,m,fn,mat){
  let base=v.length/7
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const x=i/n,y=j/m,p=fn(x,y),a=fn(x+.0001,y).map((t,k)=>t-fn(x-.0001,y)[k]),b=fn(x,y+.0001).map((t,k)=>t-fn(x,y-.0001)[k])
   const [l,h,d]=a,[r,s,t]=b,N=[h*t-d*s,d*r-l*t,l*s-h*r],len=Math.hypot(...N)||1
   v.push(...p,...N.map(q=>q/len),mat)
   if(i*j){let k=base+i+j*(n+1);idx.push(k-n-2,k-n-1,k,k,k-1,k-n-2)}
  }
 }
 // Rounded upholstery generated from bevelled cube patches.
 function pad(x,y,z,w,h,d,r,mat,tilt=0){
  const size=[w/2,h/2,d/2],steps=r?[0,.58,1]:[0]
  for(let axis=0;axis<3;axis++)for(let side of [-1,1]){
   const last=steps.length*2-1
   grid(last,last,(u,f)=>{
    let q=[0,0,0];q[axis]=side*size[axis]
    function edge(t,R){
     let a=t*last,k=Math.min(last,Math.max(0,Math.round(a)))
     return (k<steps.length?-1:1)*(R-r*steps[Math.min(k,last-k)])+(a-k)*(r||R)
    }
    let A=(axis+1)%3,B=(axis+2)%3
    q[A]=edge(u,size[A]);q[B]=edge(f,size[B])
    let c=q.map((a,i)=>Math.sign(a)*Math.min(Math.abs(a),size[i]-r)),b=q.map((a,i)=>a-c[i]),len=Math.hypot(...b)||1
    let [X,Y,Z]=c.map((a,i)=>a+b[i]*r/len)
    return [x+X,y+Y,z+Z+Y*tilt+(tilt?-.048*(X/.36)**2:0)]
   },mat)
  }
 }
 pad(0,.77,.08,.765,1.01,.19,.093,2,.115)
 pad(0,.79,-.008,.713,.947,.163,.08,1,.115)
 pad(0,.425,-.281,.718,.163,.585,.079,1)
 pad(0,.32,-.26,.72,.084,.55,.04,2)
 pad(0,.17,-.14,.42,.34,.27,0,2)
 for(let x of [-.404,.404]){
  pad(x,.427,-.195,.094,.426,.44,0,2)
  pad(x,.638,-.234,.108,.022,.579,.01,3)
  pad(x,.69,-.234,.112,.089,.596,.043,2)
 }
 let split=idx.length
 for(let j=-7;j<=5;j++){
  for(let i=-11;i<=11;i++){
   if(Math.abs(i)==5)continue
   let x=i*.904;chairs.push(x,j*.192,j*1.32-.006*x*x)
  }
  pad(0,j*.192-.15,j*1.32-.55,23,.29,1.33,0,4)
  for(let x of [-4.52,4.52])pad(x,j*.192-.002,j*1.32-1.18,.69,.018,.036,0,5)
 }
 for(let a of [-1,1]){
  for(let j=-6;j<=3;j++){
   pad(a*11.3,3,j*2.3,.4,12,2.28,0,6)
   for(let k=-1;k<=1;k++)pad(a*11.05,3.3+j*.23,j*2.3+k*.123,.075,1.65-.52*Math.abs(k),.036,0,5)
  }
  for(let k=0;k<4;k++)pad(a*11,7+k*.17,0,.03,.024,31,0,5)
  grid(120,1,(u,w)=>[a*(8+u*3.5),w*12-3,-14.7+.16*sin(u*63)],7)
 }
 pad(0,4,7.8,24,14,.3,0,6)
 pad(0,5,7.55,2.1,.53,.2,0,2)
 pad(0,5,7.43,.19,.126,.05,0,8)
 pad(0,2,-15.34,23,23,.4,0,6)
 for(let k=0;k<3;k++)pad(0,2,-15.1+k*.036,16.88-k*.32,7.88-k*.32,.03,0,3)
 grid(1,1,(u,w)=>[(u-.5)*16,2+(w-.5)*7,-15],9)
 return {v:new Float32Array(v),idx:new Uint32Array(idx),chairs:new Float32Array(chairs),split}
}
function camera(p,aspect){
 const ease=(a,b)=>{let t=Math.min(1,Math.max(0,(p-a)/(b-a)));return t*t*(3-2*t)}
 let pull=ease(0,.38),turn=ease(.12,.635),rise=ease(.02,.55),push=ease(.66,1),mobile=Math.min(1,Math.max(0,1.3-aspect))
 const yaw=.055+.39*(1-mobile)-(.055+.39*(1-mobile)+Math.PI)*turn
 let f=.476+.137*pull+.19*mobile
 let dist=13.86-1.34*pull,finish=Math.min((3.48-1.05*mobile)/f,(7.98-4.65*mobile)/f/aspect)
 return [(-.165+.17*mobile)*(1-rise),1.05+1.75*rise-.8*push,dist-15+(finish-dist)*push,yaw,-.154+.094*rise+.06*push,f,aspect,p]
}
const vertex=`#version 300 es
layout(location=0)in vec3 pos;
layout(location=1)in vec3 norm;
layout(location=2)in float kind;
layout(location=3)in vec3 offset;
uniform vec4 eye,lens;
out vec3 P,N,L;
flat out int M;
void main(){
 P=pos+offset;N=norm;L=pos;M=int(kind);
 float mobile=clamp(1.3-lens.z,0.,1.);
 if(M==9||(M==3&&P.z< -14.)){
 P.x*=1.-.58*mobile; P.y=2.+(P.y-2.)*(1.-.30*mobile);
 }
 if(M==7)P.x=sign(P.x)*(abs(P.x)-.58*mobile*8.*(11.5-abs(P.x))/3.5);
 vec3 q=P-eye.xyz;
 float a=eye.w,b=lens.x,x=-cos(a)*q.x+sin(a)*q.z,z=sin(a)*q.x+cos(a)*q.z;
 float D=z*cos(b)+q.y*sin(b);
 gl_Position=vec4(x/lens.z,(q.y*cos(b)-z*sin(b)),lens.y*(D*1.002-.1001),D*lens.y);
}`
const fragment=`#version 300 es
precision highp float; precision highp int;
in vec3 P,N,L;
flat in int M;
uniform vec4 eye,lens;
uniform sampler2D art;
uniform float ratio;
out vec4 color;
float hash(vec2 p){
 vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);
}
float noise(vec2 p){
 vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
}
float fb(vec2 p){
 float v=0.,a=.5;for(int i=0;i<6;i++){v+=a*noise(p);p=p*2.07+3.4;a*=.51;}return v;
}
vec3 dawn(vec2 uv,float t){
 float mobile=clamp(1.3-lens.z,0.,1.);float ar=16./7.*(1.-.58*mobile)/(1.-.30*mobile);if(ratio>0.)return texture(art,(uv-.5)*min(vec2(1),vec2(ar/ratio,ratio/ar))+.5).rgb;
 vec2 q=(uv-.5)*vec2(ar,1.);
 float d=length(q-vec2(.0,.018+.082*t));
 float sky=fb(q*vec2(3,17)+vec2(.2*t,2));
 vec3 c=mix(vec3(1.,.53,.23),vec3(.125,.061,.144),smoothstep(.02,.59,q.y+.24*sky));
 c+=vec3(1.,.69,.29)*(.43*exp(-d*4.)+.74*(1.-smoothstep(.083,.085,d)));
 c+=vec3(.25,.14,.084)*(sky-.45);
 for(int i=0;i<6;i++){
  float h=float(i),u=q.x*(3.+h*.5)+h*13.+t*.025*h;
  float y=.03-h*.066+(fb(vec2(u,h))-.5)*.4+abs(q.x)*.19;
  vec3 ridge=mix(vec3(.85,.368,.188),vec3(.042,.018,.047),h*.19);
  c=mix(c,ridge+vec3(.25,.12,.056)*min(.9,(y-q.y)*5.)*(1.-h*.2),smoothstep(-.002,.002,y-q.y));
 }
 return c;
}
void main(){
 float p=lens.w,t=smoothstep(.49,.87,p),grain=hash(gl_FragCoord.xy)-.5;
 vec3 V=eye.xyz-P;float D=length(V);V/=D;
 vec3 n=normalize(N);if(dot(V,n)<0.)n=-n;
 vec3 gold=vec3(1.,.52,.21),c=vec3(.022,.013,.025);
 float spot=exp(-dot(P.xz,P.xz)*2.91);
 float rim=pow(clamp(1.-dot(n,V),0.,1.),3.);
 float top=max(0.,n.y),front=max(0.,-n.z);
 if(M<=3){
  float ao=smoothstep(.28,1.13,L.y)*.89+.11;
  float key=max(0.,dot(n,normalize(vec3(-.65,.83,-.65))));
  float back=max(0.,dot(n,normalize(vec3(.13,.55,1.))));
  float light=(.05+.29*key+.16*top+.08*back+.12*t)*(.58+.42*cos(P.x*.69+P.z*.27))+
      spot*(.35+.76*key+.08*back)*(1.-t)+t*.18*top;
  if(M==1){
    float seam=abs(abs(L.x)-.285);
    float fold=1.-.26*exp(-seam*285.)*smoothstep(.45,.6,L.y);
    c=vec3(.74,.045,.071)*light*ao*fold;
    c+=vec3(1.,.326,.18)*rim*(.065+.53*light)*ao;
    c+=grain*.032*light;
  }else if(M==2){
    c=vec3(.092,.034,.05)*light+vec3(.45,.092,.058)*ao*(.2*back+top*.68+rim*.48)*(.4+light);
    c+=gold*pow(max(0.,dot(n,normalize(V+normalize(vec3(-.4,.78,-.71))))),38.)*(spot+.09)*.62;
  }else c=gold*(.12+.44*light+.23*rim);
  c+=vec3(.014,.009,.017);
 }else if(M==5)c=gold*1.3;
 else if(M==6){
  float z=mod(P.z+1.15,2.3)-1.15;
  c+=gold*.26*exp(-abs(z)*2.1-abs(P.y-3.3-P.z*.1)*1.26)*step(10.8,abs(P.x));
  c+=vec3(.038,.008,.016)*pow(abs(sin(14.*(P.z+P.x))),6.);
 }else if(M==7)c+=vec3(.39,.023,.05)*(.46+.42*n.x)*(.5+.5*cos(P.y*.66));
 else if(M==8)c=vec3(1.);
 else if(M==9)c=dawn(vec2(L.x/16.,(L.y-2.)/7.)+.5,t)*(.12+.88*smoothstep(.48,.72,p));
 vec3 dir=-V,source=vec3(0.,5.,7.4)-eye.xyz;
 float r=length(dir-normalize(source));
 // Amber wall sconces, integrated haze and forward spill from the lens
 float travel=abs((sign(dir.x)*11.05-eye.x)/max(abs(dir.x),.001));
 vec3 hit=eye.xyz+travel*dir;
 float dz=mod(hit.z+1.15,2.3)-1.15,dy=hit.y-3.3-.1*hit.z;
 float glow=length(vec2(dz,max(abs(dy)-.55,0.)));
 if(travel<D+.48 && hit.z> -14.7 && hit.z<8.)c+=gold*(.23*exp(-glow*2.3)+.39*exp(-glow*14.));
 float shaft=length(vec2(dir.x,dir.y-.135));
 c+=vec3(1.,.69,.52)*(.135*exp(-shaft*4.)+.045*exp(-abs(dir.y-.12)*12.))*smoothstep(1.,9.,D);
 c+=vec3(1.,.45,.19)*.17*t*exp(-length(vec2(dir.x,dir.y+.04))*3.)*(1.-smoothstep(.76,1.,p));
 c+=vec3(1.,.75,.51)*(.47*exp(-r*8.)+exp(-r*92.));
 if(M!=9)c+=gold*(.11*t*exp(-abs(P.z+15.)*.2)+.046*exp(-abs(P.y-4.)*1.2));
 vec2 xy=vec2(dot(dir,vec3(-cos(eye.w),0,sin(eye.w))),dir.y-sin(lens.x));
 c*=1.-(.78-.71*smoothstep(.7,1.,p))*smoothstep(.16,.93,length(xy));
 color=vec4(c+grain*.009,1.);
}`

// Call once per canvas. Drive setProgress with normalized section scroll.
function createBalcony(canvas,{onError=console.error,maxPixels=1800000}={}){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true})
 if(!gl)throw Error('WebGL2 unavailable')
 const data=theaterData(),visible=new Float32Array(data.chairs.length)
 let program,buffers,texture,loc,progress=0,frame=0,disposed=false,still=null
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 function init(){
  program=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const shader=gl.createShader(type)
   gl.shaderSource(shader,src);gl.compileShader(shader)
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
   gl.attachShader(program,shader);gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  loc=Object.fromEntries(['eye','lens','ratio'].map(n=>[n,gl.getUniformLocation(program,n)]))
  buffers=[]
  function bind(values,target=gl.ARRAY_BUFFER){
   const b=gl.createBuffer();buffers.push(b)
   gl.bindBuffer(target,b);gl.bufferData(target,values,gl.STATIC_DRAW)
  }
  bind(data.v)
  for(let i=0;i<3;i++){
   gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?1:3,gl.FLOAT,false,28,i*12)
  }
  bind(data.idx,gl.ELEMENT_ARRAY_BUFFER)
  bind(visible)
  gl.vertexAttribPointer(3,3,gl.FLOAT,false,12,0);gl.vertexAttribDivisor(3,1)
  texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  for(let k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true)
  project(still)
  gl.enable(gl.DEPTH_TEST);gl.clearColor(.025,.014,.027,1)
 }
 function project(img){
  if(disposed)return
  if(img){
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
   gl.uniform1f(loc.ratio,(img.naturalWidth||img.videoWidth)/(img.naturalHeight||img.videoHeight))
  }else{
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
   gl.uniform1f(loc.ratio,0)
  }
  still=img;request()
 }
 function draw(){
  frame=0
  if(disposed||gl.isContextLost())return
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const scale=Math.min(devicePixelRatio||1,1.8,Math.sqrt(maxPixels/(w*h)))
  if(canvas.width!==Math.round(w*scale))canvas.width=Math.round(w*scale)
  if(canvas.height!==Math.round(h*scale))canvas.height=Math.round(h*scale)
  gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  const c=camera(reduce.matches ? .69 : progress,w/h)
  gl.uniform4fv(loc.eye,c.slice(0,4));gl.uniform4fv(loc.lens,c.slice(4))
  // Sphere vs horizontal frustum. Omit chairs behind the lens.
  const a=data.chairs,co=Math.cos(c[3]),si=Math.sin(c[3]),tan=c[5]*c[6],margin=1.3*Math.hypot(1,tan)
  let n=0
  for(let i=0;i<a.length;i+=3){
   let x=a[i]-c[0],z=a[i+2]-.2-c[2],depth=si*x+co*z
   if(depth< -1.2||Math.abs(-co*x+si*z)>tan*depth+margin)continue
   visible[n++]=a[i];visible[n++]=a[i+1];visible[n++]=a[i+2]
  }
  gl.bufferSubData(gl.ARRAY_BUFFER,0,visible)
  gl.enableVertexAttribArray(3)
  gl.drawElementsInstanced(gl.TRIANGLES,data.split,gl.UNSIGNED_INT,0,n/3)
  gl.disableVertexAttribArray(3)
  gl.drawElements(gl.TRIANGLES,data.idx.length-data.split,gl.UNSIGNED_INT,data.split*4)
 }
 function request(){if(!disposed&&!frame)frame=requestAnimationFrame(draw)}
 function lost(e){e.preventDefault();onError(Error('Context lost'))}
 function restored(){try{init()}catch(e){onError(e)}}
 init()
 const observer=new ResizeObserver(request);observer.observe(canvas)
 reduce.addEventListener('change',request)
 canvas.addEventListener('webglcontextlost',lost);canvas.addEventListener('webglcontextrestored',restored)
 return {
  setProgress(t){if(Number.isFinite(t)){progress=Math.max(0,Math.min(t,1));if(!reduce.matches)request()}},
  setArtwork:project,
  destroy(){
   disposed=true;observer.disconnect();cancelAnimationFrame(frame)
   reduce.removeEventListener('change',request)
   canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('webglcontextrestored',restored)
   buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteTexture(texture);gl.deleteProgram(program)
  }
 }
}
export {createBalcony}
