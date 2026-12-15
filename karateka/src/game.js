import * as T from '../vendor/three.module.min.js'
const $=id=>document.getElementById(id)
$('startup').textContent='The game could not start. Check that WebGL 2 and hardware acceleration are available, then reload.'
const R=new T.WebGLRenderer({canvas:$('world'),alpha:true,antialias:true}),S=new T.Scene,C=new T.PerspectiveCamera(29,1,.48,40),V=(...v)=>new T.Vector3(...v),{sin,cos,PI,random:r}=Math
let edge=2.3;C.position.set(0,1.95,6.65);C.lookAt(0,1.24,0)
let quality=1
function resize(){let {clientWidth:w,clientHeight:h}=$('world');R.setPixelRatio(Math.min(2,Math.max(1.2,devicePixelRatio),Math.sqrt(3890000/(w*h)))*quality);R.setSize(w,h,false);C.aspect=w/h;edge=1.70*C.aspect-.61;C.updateProjectionMatrix()}window.onresize=resize;resize()
S.add(new T.HemisphereLight(0xffeed9,0xc0adff,1.52))
// Only the key light projects the pose. A fixed light frustum avoids shimmer
// from re-fitting it to the moving fighters. The rim light remains unshadowed.
R.shadowMap.enabled=true
R.shadowMap.type=T.PCFSoftShadowMap
const key37=new T.DirectionalLight(0xffd69a,2.1)
key37.position.set(4,7,3)
key37.castShadow=true
Object.assign(key37.shadow.camera,{left:-4.8,right:4.8,bottom:-3.7,top:3.7,near:1,far:17})
key37.shadow.camera.updateProjectionMatrix()
key37.shadow.mapSize.set(1024,1024)
key37.shadow.bias=-.00015
key37.shadow.normalBias=.007
key37.shadow.intensity=.93
S.add(key37)
const rim37=new T.DirectionalLight(0xff9140,4)
rim37.position.set(-3,4,-4);S.add(rim37)

// A tiny shared opacity map adds local shading at the two pressure points
// of each foot. This avoids a dark disk following the airborne torso.
function makeSoftMap37(){
 const size=64,pixels=new Uint8Array(size*size*4)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
 const d=((x+.5)/32-1)**2+((y+.5)/32-1)**2
 const i=(y*size+x)*4
 pixels[i]=pixels[i+1]=pixels[i+2]=255
 pixels[i+3]=Math.round(255*Math.max(0,1-d)**2.7)
 }
 const map=new T.DataTexture(pixels,size,size)
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearFilter;map.needsUpdate=true
 return map
}
const softMap37=makeSoftMap37(),plane37=new T.PlaneGeometry(1,1)
function feetShadows37(){
 const container=group(),point=V(),forward=V()
 function add(node,x,y,width,depth){
 const mat=new T.MeshBasicMaterial({map:softMap37,color:0x160d19,transparent:true,depthWrite:false,toneMapped:false})
 const mark=new T.Mesh(plane37,mat)
 mark.rotation.order='YXZ';mark.rotation.x=-PI/2
 mark.name='Foot contact';mark.renderOrder=1;container.add(mark)
 return ()=>{
 node.updateWorldMatrix(true,false)
 point.set(x,y,0).applyMatrix4(node.matrixWorld)
 const lift=Math.max(0,point.y),fade=Math.max(0,1-lift/.24)
 mark.visible=fade>0&&Math.abs(point.z)<.93
 mat.opacity=.48*fade*fade
 if(!mark.visible)return
 forward.set(1,0,0).transformDirection(node.matrixWorld)
 mark.rotation.y=Math.atan2(-forward.z,forward.x)
 mark.position.set(point.x,.004,point.z)
 mark.scale.set(width+lift*.43,depth+lift*.37,1)
 }
 }
 container.userData.bindFoot=foot=>{
 const heel=add(foot,-.021,-.071,.35,.23)
 const toes=add(foot.getObjectByName('Forefoot'),.02,-.023,.39,.255)
 return ()=>{heel();toes()}
 }
 return container
}

const bodyBall28=new T.SphereGeometry(1,24,16),box=new T.BoxGeometry, ball=new T.SphereGeometry(1,10,8), mats={}
function group(parent=S){let g=new T.Group;parent.add(g);return g}
function mesh(g,geo,c,x=0,y=0,z=0,a=1,b=1,d=1){let m=new T.Mesh(geo,mats[c]??=new T.MeshStandardMaterial({color:c,flatShading:true}));g.add(m);m.position.set(x,y,z);m.scale.set(a,b,d);return m}
const blob=(g,...args)=>mesh(g,ball,...args)
function pole(g,c,p,q,w,end=w){let v=q.clone().sub(p),m=mesh(g,new T.CylinderGeometry(end,w,v.length(),9),c);m.position.lerpVectors(p,q,.5);m.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return m}
const bridge=group(),terrace=group()
for(let n=-10;n<=10;n++){
 mesh(terrace,box,n%2?0x514452:0x5b515d,n*.81,-.15,0,.8,.295,2.38)
 mesh(terrace,box,0xb4814b,n*.81,-.177,1.197,.8,.024,.016)
}
for(let n=-8;n<=8;n+=2){
 mesh(terrace,box,0x601c19,n,.26,-1.15,.115,.61,.12)
 mesh(terrace,box,0xc4823c,n,.58,-1.15,.14,.08,.14)}
for(let h of [.16,.42])mesh(terrace,box,0xa2331e,0,h,-1.15,17,.072,.09)
for(let i=-21;i<=21;i++){
 let x=i*.4;mesh(bridge,box,[0x9c5534,0x84432c,0xa45b32,0xc57b41][Math.floor(r()*4)],x,-.087,-.1,.39,.17,2.38+r()*.1)
 for(let z of [-.85,.85])blob(bridge,0x41232a,x,.002,z,.028,.008,.028)
 if(i%6===0){
 mesh(bridge,box,0x492828,x,.22,-1.15,.135,1.47,.15)
 for(let h of [.4,.82]){
 for(let j=0;j<4;j++)mesh(bridge,new T.CylinderGeometry(.113,.113,.029,9),0xb58655,x,h+j*.03,-1.15)
 let points=Array.from({length:10},(_,k)=>V(x+2.4*k/9,h-.16*sin(PI*k/9),-1.15))
 mesh(bridge,new T.TubeGeometry(new T.CatmullRomCurve3(points),20,.024,6),0x935736)
 }}}
for(let z of [-.8,.88])mesh(bridge,box,0x38212a,0,-.24,z,17,.19,.24)
// A fractured sandstone shelf with concentric brass inlays.
const valley35=group()
mesh(valley35,box,0x38212b,0,-.23,-.03,18,.38,2.88)
for(let i=-11;i<=11;i++){
 const x=i*.76
 mesh(valley35,box,[0x693c39,0x73433c,0x77443d,0x66383a][(i+12)%4],x,-.084,-.05,.755,.165,2.72)
 mesh(valley35,box,0x351e2b,x,-.095,1.34,.752,.17,.073)
 mesh(valley35,box,0xd18a4d,x,-.064,1.381,.742,.018,.012)
}
for(const radius of [.58,.63,1.17,1.21]){
 const m=mesh(valley35,new T.RingGeometry(radius,radius+.013,96),0xc48148,0,.001,0)
 m.rotation.x=-PI/2
}
for(const side of [-1,1]){
 for(let i=0;i<6;i++){
 const x=side*(2.5+i*.38)
 const h=.14+.095*i+.08*sin(i*9)
 const rock=mesh(valley35,new T.DodecahedronGeometry(1),i%2?0x462333:0x633437,x,.02,-1.62,.49,h,.39)
 rock.rotation.y=i*1.73
 }
}
// Receive shadows on walkable surfaces, including the brass inlays.
for(const floor of [bridge,terrace,valley35]){
 for(const piece of floor.children){
 if((piece.geometry===box&&piece.scale.z>2&&piece.position.y<0)||piece.geometry.type==='RingGeometry')piece.receiveShadow=true
 }
}
const ash35=new T.MeshBasicMaterial({color:0xffbb60})
const alternate35=new Map()
function outfit35(f,on){
 if(f.dark35===on)return
 f.dark35=on
 f.g.traverse(m=>{
 if(!m.isMesh)return
 if(!m.userData.base35)m.userData.base35=m.material
 const base=m.userData.base35
 if(!on){m.material=base;return}
 if(!alternate35.has(base)){
 const mat=base.clone()
 const accent=/belt|thread|wrap/.test(base.name)
 mat.color.multiply(new T.Color(accent?0xff9659:0x5c4d83))
 mat.emissive.set(accent?0x70220d:0x110820)
 alternate35.set(base,mat)
 }
 m.material=alternate35.get(base)
 })
}
const leaves=Array.from({length:74},()=>{let m=mesh(S,new T.OctahedronGeometry, r()<.65?0xe42d0b:0xff8408,12*r()-6,6*r()-1,5*r()-3,.055,.013,.032);return m})
// Shared, deterministic linear-colour maps. No frame-dependent shader noise.
const painted=new Map(),swatches28=new Map()
const tau28=2*PI, frac28=x=>x-Math.floor(x)
const band28=(d,w,aa=.0016)=>Math.min(1,Math.max(0,.5+(w-Math.abs(d))/aa))
const color28=h=>{const c=new T.Color(h);return [c.r,c.g,c.b]}
const palette28=[
 [0xf8e3c2,0x27253c,0xab2822,0xf5c585,0x4c2631],
 [0x353048,0x212139,0x996043,0xecc17b,0x171625],
 [0x127970,0x192338,0x15344a,0x85e2ca,0x0d2937],
 [0x992733,0x262036,0xe6a638,0xffd686,0x3a1424]
].map(p=>p.map(color28))
function swatch28(style,part){
 const key=style+'-'+part
 if(swatches28.has(key))return swatches28.get(key)
 const robe=part==='robe',leg=part==='leg',waist=part==='belt',wrap=part==='wrap',cloth=robe||leg||part==='sleeve'
 const w=robe||part==='face'?1024:leg?512:256,h=robe||leg||part==='face'||part==='arm'?512:256
 const [coat,pants,trim,gold,ink]=palette28[style],base=cloth?(leg?pants:coat):part==='joint'?pants:part==='cap'?coat:part==='face'?color28(style===0?0xc5794a:0x9d5539):[1,1,1]
 const black=color28(0x211323),lip=color28(0x622925),white=color28(0xffebd0),iris=color28(0x814026)
 const lut=Uint8Array.from({length:4097},(_,i)=>Math.round(255*(i/4096<.0031308?12.92*i/4096:1.055*(i/4096)**(1/2.4)-.055)))
 const encode=v=>lut[Math.min(4096,Math.max(0,Math.round(v*4096)))]
 const wrapping=color28([0x65302e,0xe9cfa2,0xe9cfa2,0xd09038][style]),skin29=color28(style?0x9d5539:0xc5794a),nailColor=color28(style?0xdd9370:0xf7b485)
 const beard=color28(0x948579)
 const pixels=new Uint8Array(w*h*4)
 let seed=12731,rr,gg,bb
 function dye(c,a){rr+=(c[0]-rr)*a;gg+=(c[1]-gg)*a;bb+=(c[2]-bb)*a}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const u=(x+.5)/w,v=(y+.5)/h,a=tau28*u,idx=(x+y*w)*4
 seed=(Math.imul(seed,1664525)+1013904223)>>>0
 const grain=seed/4294967296-.5
 const cross=cos(tau28*(x+y)/5)*.043+sin(tau28*(x-y)/7)*.036
 let shade=1
 rr=base[0];gg=base[1];bb=base[2]
 if(cloth){
 // Brocade, chevrons, wave scales and interlocking diamonds.
 const U=u*(robe?18:12),V=v*(robe?10:leg?12:7),dx=frac28(U+.5*Math.floor(V))-.5,dy=frac28(V)
 const lozenge=Math.abs(frac28(U)-.5)+Math.abs(dy-.5)
 const arc=Math.sqrt(dx*dx+dy*dy)
 const motif=style===0?band28(arc-.52,.029,.035)+band28(arc-.35,.022,.035):
 style===1?band28(lozenge-.46,.044,.035):style===2?band28(frac28(dy+Math.abs(dx))-.46,.046,.04):
 band28(arc-.44,.035,.04)+band28(lozenge-.24,.03,.04)
 dye(style===0&&!leg?ink:gold,(leg?.042:style===0?.092:.119)*motif)
 const fold=sin(9*a+3.1*sin(v*5+a*2)+v*3),fine=cos(17*a+fold*2+v*5)
 shade=.925+.12*fold+.058*fine-.25*Math.max(0,-fold)**6+.12*grain+cross
 if(robe){
 const front=Math.min(u,1-u),back=u-.5
 const lapel=Math.abs(front-(v-.56)*.49)
 if(v>.55&&front<.205){
 const gap=Math.min(1,(v-.55)*26)
 dye(ink,gap*band28(lapel,.041)*.81)
 dye(style===0?coat:trim,gap*band28(lapel,.032))
 dye(gold,gap*band28(lapel-.024,.003))
 dye(ink,gap*band28(lapel-.013,.0016)*.58)
 }
 // Hem binding and short running stitches.
 if(v<.089){dye(ink,.88);dye(trim,band28(v-.043,.029));dye(gold,band28(v-.066,.004)+band28(v-.022,.003));if(frac28(u*74)<.51)dye(gold,.82*band28(v-.044,.003))}
 // Circular embroidered back insignia in the non-stretching chest region.
 const bx=back*1.52,by=v-.733,r2=bx*bx+by*by
 if(r2<.029){
 const rad=Math.sqrt(r2),phi=Math.atan2(by,bx),petals=[3,4,6,8][style]
 dye(ink,.94*band28(rad,.161))
 dye(trim,band28(rad,.148))
 dye(gold,band28(rad-.154,.003)+band28(rad-.132,.004))
 const bloom=.087+.034*cos(petals*phi+style*.46+rad*6)
 dye(gold,band28(rad,bloom))
 dye(ink,band28(rad,bloom*.56))
 dye(gold,band28(rad,.026))
 shade=.965+cross+grain*.13
 }
 shade*=1-.32*Math.exp(-((v-.35)**2)/.003)-.19*band28(v-.97,.042)
 }else if(leg){
 const side=Math.abs(frac28(u*2)-.5)
 dye(ink,.74*band28(side,.077))
 dye(trim,.85*band28(side,.038))
 dye(gold,.83*band28(side-.05,.006))
 shade*=.79+.21*sin(PI*v)-.09*band28(v-.57,.032,.058)+.052*cos(86*v+sin(4*a))*band28(v-.57,.21,.08)
 }else{
 dye(ink,.9*band28(v-.908,.093))
 dye(trim,band28(v-.90,.059))
 dye(gold,band28(v-.932,.009))
 }
 }else if(wrap||waist){
 const line=frac28(v*(wrap?6:3)+(wrap?u:0)+.07*sin(2*a+v*8))
 shade=.74+.25*line+.13*grain+cross-.36*band28(line-.07,.055,.01)+.18*band28(line-.17,.04,.01)
 if(waist){dye(gold,.54*band28(Math.min(v,1-v)-.081,.018,.006));shade*=.87+.1*sin(6*a)}
 }else if(part==='sole'||part==='toe'){
 dye(skin29,1)
 const top=Math.min(u,1-u),sole=Math.max(0,-cos(a))
 shade=.965+.078*grain+.043*cos(3*a)
 dye(nailColor,sole*.36)
 if(part==='toe'){
 const nail=Math.hypot(top/.127,(v-.789)/.139)
 dye(lip,.38*band28(nail-1,.084,.05))
 dye(nailColor,.85*band28(nail,.94,.06))
 shade-=.166*band28(v-.476,.012,.024)+.184*band28(v-.165,.075,.085)
 }else{
 const ridge=sin(5*a+3*v)
 shade+=.068*ridge*band28(top,.196,.24)-.114*band28(v-.935,.033,.048)
 shade-=.07*band28(v-.4,.015,.019)*band28(top,.16,.13)
 }
 }else if(part==='arm'||part==='palm'||part==='digit'){
 dye(skin29,1);shade=.949+.045*grain+.047*cos(a*3+v*4)-.07*cos(a*2)
 if(part==='arm'){
 const crease=band28(v-.502,.007,.012)*Math.max(0,cos(a))
 shade-=.18*crease+.079*band28(v-.507,.034,.06)
 shade+=.08*sin(4*a+v*9)*sin(PI*v)
 if(v>.776){
 const strip=frac28((v-.776)*24+u+.075*sin(3*a))
 dye(wrapping,1)
 shade=.8+.24*strip+.13*grain+cross-.32*band28(strip-.115,.056,.07)
 dye(gold,.49*band28(v-.795,.006,.003))
 }
 }else if(part==='digit'){
 const nail=Math.hypot((u-.25)/.116,(v-.866)/.082)
 if(nail<1)dye(nailColor,.66*band28(nail,.91,.12))
 shade-=.16*(band28(v-.454,.012,.008)+band28(v-.70,.011,.007))*(.5+.5*sin(a))
 shade+=.055*band28(v-.16,.062,.1)
 }else {
 const back33=Math.max(0,sin(a)),palm33=Math.max(0,-sin(a))
 shade-=.18*band28(v-.83,.05,.14)
 shade+=.09*back33*sin(PI*v)*cos(12*a+v*.85)
 shade-=palm33*(.15*band28(v-.72-.074*cos(a),.012,.022)+.10*band28(v-.58+.09*cos(a),.01,.024))
 shade-=.08*band28(v-.23,.018,.024)
 }
 }else if(part==='skin'||part==='face'){
 shade=.95+.074*grain+.047*cos(a*3+v*4)-.12*band28(v-.03,.12,.19)
 if(part==='face'){
 const d=Math.min(u,1-u)
 const cheek=Math.exp(-((d-.11)**2)/.003-((v-.335)**2)/.008)
 const socket=Math.exp(-((d-.083)**2)/.0019-((v-.451)**2)/.0025)
 shade*=1-.38*socket-.16*cheek-.22*band28(v-.09,.06,.12)
 gg*=1-.23*cheek;bb*=1-.17*cheek
 // Landmarks are periodic about the nose. Keep expression legible when
 // the mip level changes from a full portrait to the gameplay distance.
 const eye=(d-.078)/.046,ey=(v-.441-.008*eye)/.031
 const lid=1-eye*eye
 const old=style===3||style===1
 const arch=.493+.52*d-1.6*(d-.078)**2
 if(d<.19){
 const shadeLine=(y,w,a)=>dye(lip,a*band28(v-y,w,.005))
 if(Math.abs(eye)<1.02)shadeLine(.382+.025*eye*eye,.003,old?.52:.17)
 if(old&&d>.094&&d<.157)shadeLine(.405-.38*(d-.1),.003,.51)
 if(d>.024&&d<.148){
 const thickness=(.012+.016*Math.sin(PI*(d-.024)/.124))*(style===2?.73:1)
 dye(style===3?white:black,.97*band28(v-arch,thickness,.006))
 shadeLine(arch-.04,.003,.48)
 }
 if(lid>0&&ey<lid+.22&&ey>-.91*lid-.11){
 dye(black,1)
 if(ey<.68*lid&&ey>-.75*lid){
 dye(white,.87)
 const radius=Math.hypot((eye+.09)*2.74,ey-.095)
 if(radius<1.04)dye(black,1)
 if(radius<.84&&radius>.43)dye(style===2?palette28[2][3]:iris,.5-.34*ey)
 if(Math.hypot((eye+.19)*2.74,ey-.25)<.143)dye(white,1)
 }
 shade=1
 }
 if(style===1&&u<.2&&Math.abs(v-.445)>.024)dye(lip,.77*band28(d-.108-.044*(v-.45),.004)*band28(v-.45,.216,.026))
 if(style!==2){
 const nose29= Math.hypot((d-.018)/.011,(v-.307+.22*(d-.018))/.008)
 dye(black,.79*band28(nose29,.93,.28))
 if(d<.064){
 const line=.227-.009*(d/.064)**2+.004*band28(d-.016,.011,.012)
 dye(lip,.44*band28(v-line,.014,.009))
 shadeLine(line,.0055,.97)
 dye(white,.22*band28(v-line+.012,.004,.005)*band28(d,.037,.009))
 shadeLine(.189,.004,.24)
 }
 if(old&&d>.034&&d<.079)shadeLine(.306-1.82*(d-.034),.006,.57)
 }
 }
 if(style===2&&d<.29&&v<.349+.045*cos(a*3)){dye(ink,1);shade=.8+.24*cos(87*v+6*d)}
 if(old&&v<.303&&d<.219&&v<.166+d*.65+.013*sin(14*a)){
 dye(style===1?beard:white,.89)
 shade*=.83+.18*cos(127*a+v*14)+.13*grain
 }
 if(d<.14&&v>.25&&v<.395)shade+=.08*band28(d,.018,.022)
 if(style!==2)shade*=1-(.11-grain*.12)*band28(d,.14,.08)*band28(v,.26,.055)
 }
 }else if(part==='cap'||part==='joint'){
 shade=.87+.085*sin(10*a+4*v)+cross+grain*.14
 }else if(part==='hair'){
 shade=.79+.23*sin(23*a+2*sin(5*v+a*2))+.13*cos(39*a+6*v)+.14*grain+.17*sin(v*PI)
 }else shade=.89+cross+.11*grain
 pixels[idx]=encode(rr*shade);pixels[idx+1]=encode(gg*shade);pixels[idx+2]=encode(bb*shade);pixels[idx+3]=255
 }
 const map=new T.DataTexture(pixels,w,h,T.RGBAFormat)
 map.colorSpace=T.SRGBColorSpace;map.name='Karateka '+key;map.wrapS=T.RepeatWrapping;map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true
 map.anisotropy=Math.min(8,R.capabilities?.getMaxAnisotropy?.()||1)
 map.needsUpdate=true;swatches28.set(key,map);return map
}
function finish28(o,style,part){
 const hex=o.material.color.getHex()
 const key=style+'-'+part+'-'+hex
 if(!painted.has(key)){
 const dyed=['robe','leg','sleeve','cap','face','joint','arm','digit','palm','sole','toe'].includes(part)
 const map=part==='plain'?null:swatch28(style,part)
 const metal=part==='thread'
 const m=new T.MeshStandardMaterial({color:dyed?0xffffff:hex,map,roughness:metal?.5:part==='hair'?.57:part==='skin'||part==='face'?.73:.88,metalness:metal?.34:0})
 m.name='Karateka '+key;painted.set(key,m)
 }
 o.material=painted.get(key)
}
// Split only the UV seam. Weld its normals after deformation.
function normals28(geo,n){
 geo.computeVertexNormals()
 const normal=geo.attributes.normal
 for(let i=0;i<normal.count;i+=n+1){
 const j=i+n,x=normal.getX(i)+normal.getX(j),y=normal.getY(i)+normal.getY(j),z=normal.getZ(i)+normal.getZ(j),l=Math.hypot(x,y,z)||1
 normal.setXYZ(i,x/l,y/l,z/l);normal.setXYZ(j,x/l,y/l,z/l)
 }
 normal.needsUpdate=true
}
function surface28(geo,n,ys){
 const uv=[],idx=[],r=n+1
 for(let i=0;i<ys.length;i++)for(let k=0;k<=n;k++){
 uv.push(k/n,(ys[i]-ys[0])/(ys.at(-1)-ys[0]))
 const a=i*r+k
 if(i&&k<n)idx.push(a-r,a,a+1,a+1,a+1-r,a-r)
 }
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);normals28(geo,n)
 geo.userData.segments=n
}
// Each row describes load, delivery and recoil. Root X and height, lean,
// torso yaw, then the working wrist or ankle in fighter space.
// Contact is constrained separately so a pose cannot change frame data.
const poses19={
 j:[[-.025,.79,-.08,.32,.28,1.42,-.19],[.04,.81,-.24,-.11,.63,1.48,-.15],[.07,.79,-.28,-.28,.53,1.37,-.15]],
 u:[[-.07,.71,-.26,.48,.21,.97,-.21],[.09,.71,-.45,-.18,.59,1.01,-.14],[.04,.74,-.32,-.33,.42,1.08,-.14]],
 k:[[-.07,.73,-.03,-.39,.12,.32,-.2],[.14,.91,.36,.19,.25,1.02,-.31],[.22,.84,.27,.54,.42,.75,-.26]],
 i:[[-.08,.77,-.27,-.32,.08,.19,-.25],[.03,.79,.05,.22,.33,.53,-.35],[.12,.75,-.04,.63,.36,.28,-.2]],
 sj:[[-.14,.44,-.7,-.85,.06,.47,-.23],[.08,.62,-.51,-.42,.51,.73,-.21],[.18,.88,.13,.61,.44,1.73,-.16]],
 su:[[-.06,.49,-.41,.22,.19,.84,-.14],[.07,.51,-.53,-.31,.57,.79,-.17],[.05,.48,-.34,-.16,.41,.82,-.1]],
 sk:[[-.09,.46,-.08,-.34,.04,.18,-.21],[.02,.52,.33,.17,.33,.51,-.26],[.08,.48,.29,.45,.43,.32,-.23]],
 si:[[-.06,.49,-.32,-.21,.17,.12,-.17],[.03,.48,.12,.31,.52,.24,-.22],[.04,.49,.18,.26,.4,.14,-.2]],
 dj:[[-.1,.69,-.32,.66,.06,1.19,-.23],[.12,.78,-.46,.06,.52,1.38,-.16],[.14,.77,-.41,-.49,.62,1.27,-.19]],
 du:[[-.11,.59,-.57,.79,.22,.92,-.13],[.13,.68,-.65,.32,.43,1.03,-.08],[.16,.71,-.56,-.52,.38,1.09,-.1]],
 dk:[[-.06,.76,-.07,-.29,.19,.42,-.19],[.07,.92,.19,.08,.44,1.72,-.16],[.21,.71,-.32,.4,.69,.36,-.17]],
 di:[[-.07,.67,-.36,-.31,.03,.18,-.19],[.14,.86,-.12,.22,.21,.54,-.22],[.19,.79,-.22,.35,.29,.4,-.17]],
 aj:[[-.07,.74,-.27,1.23,-.09,1.38,.14],[.01,.8,-.16,.81,.41,1.58,.27],[.05,.83,-.06,-.57,.56,1.46,-.34]],
 au:[[-.1,.69,-.29,.96,.16,.89,.1],[-.04,.72,-.24,.23,.48,1.06,.27],[-.09,.77,.07,-.58,.35,1.19,-.24]],
 ak:[[-.06,.69,-.43,.41,.04,.42,-.29],[-.14,.84,-.66,.35,-.18,.84,-.28],[-.18,.77,-.55,-.34,-.22,.57,-.25]],
 ai:[[-.12,.48,-.05,-.76,.11,.14,-.28],[-.05,.35,.84,-1.19,.55,.19,.48],[.03,.36,.71,.86,.54,.15,-.41]],
 wj:[[-.08,.76,-.35,.61,.11,1.37,-.21],[.03,.77,-.68,.19,.57,1.04,-.24],[.08,.76,-.53,-.62,.39,1.08,-.18]],
 wu:[[-.08,.78,-.08,.4,.24,1.73,-.23],[.05,.75,-.69,-.26,.51,1.19,-.15],[.12,.67,-.8,-.55,.54,.76,-.16]],
 wk:[[-.11,.81,.14,-.33,.1,.54,-.25],[.02,.86,.34,.21,.34,.9,-.31],[.06,.8,.42,.53,.27,.69,-.22]],
 wi:[[-.06,.84,-.18,-.42,.04,.69,-.3],[.03,.84,.08,.09,.43,.68,-.27],[.15,.66,-.16,.32,.51,.24,-.22]],
 sdj:[[-.18,.53,-.43,.81,.02,.82,-.26],[.06,.69,-.62,.14,.47,1.02,-.16],[.18,.76,-.47,-.55,.62,1.16,-.16]],
 adk:[[-.14,.61,-.58,-.32,.07,.29,-.16],[.02,.86,.27,.33,.26,.85,-.26],[.17,.77,.32,.64,.41,.59,-.22]],
 sak:[[-.07,.61,-.48,.46,.13,.29,-.21],[.02,.88,.15,.78,.28,.96,-.41],[.18,.81,.27,.88,.53,.72,-.37]],
 ddj:[[-.13,.59,-.71,.56,.11,.98,-.21],[.13,.71,-.64,-.22,.61,1.32,-.12],[.19,.73,-.55,-.65,.67,1.26,-.16]],
 asdk:[[-.17,.44,-.75,-.39,.11,.2,-.18],[-.06,.73,.11,.12,.23,.81,-.3],[.16,.82,.39,.61,.36,1.03,-.2]],
 sdsj:[[-.17,.54,-.06,.78,-.09,.87,-.23],[-.06,.61,-.37,.43,.19,1.09,-.13],[.14,.66,-.51,-.32,.74,1.21,-.16]],
 knee:[[-.04,.68,-.52,-.35,.11,.2,-.17],[.1,.81,-.14,.1,.25,.47,-.2],[.16,.78,-.35,.42,.38,.35,-.16]],
 elbow:[[-.05,.74,-.13,.77,.3,1.36,-.02],[.08,.8,-.37,.12,.43,1.53,.04],[.13,.76,-.4,-.61,.39,1.41,-.19]],
 cross:[[-.06,.75,-.16,-.52,.21,1.21,.18],[.08,.8,-.31,.09,.58,1.39,.18],[.09,.78,-.34,.55,.49,1.28,.16]]
}
// Pose timing in fractions of startup and recovery. The simulation owns
// contact, hitstop and cancel windows. Shoulders and hips can lead the hand.
const rhythms27={
 // gather, accelerate, hold, return
 jab:[.18,.34,0,.68],body:[.22,.43,.045,.78],elbow:[.21,.38,.07,.81],
 knee:[.25,.47,.12,.87],kick:[.28,.56,.11,.86],low:[.23,.42,.025,.74],
 sweep:[.34,.49,.08,.92],spin:[.24,.57,.17,.91],axe:[.29,.69,.14,.95],
 heavy:[.31,.54,.15,.94],upper:[.24,.56,.43,1],air:[.22,.46,.035,.76]
}
function rhythm27(key,kick){
 const name=({j:'jab',cross:'jab',u:'body',su:'jab',elbow:'elbow',knee:'knee',di:'knee',
 flarej:'upper',gatej:'heavy',tidek:'sweep',sunk:'axe',sj:'upper',ai:'sweep',ak:'spin',aj:'spin',sak:'spin',dk:'axe',i:'low',si:'low',sk:'low',
 wj:'air',wu:'air',wk:'air',wi:'air'})[key]||(kick?'kick':'heavy')
 return rhythms27[name]
}
function sample19(f){
 const kick=f.act==='kick'
 const key=f.close?(kick?'knee':'elbow'):f.move==='j'&&f.reverseHand?'cross':f.move||(kick?'k':'j')
 const keys=poses19[key]
 if(!keys)return null
 const end=f.first+f.active-1,progress=f.age/f.first
 const recovery=Math.max(0,(f.age-end)/Math.max(1,f.duration*60-end))
 const rhythm=rhythm27(key,kick),[split,fire,hold,settle]=rhythm
 const return27=smooth((recovery-hold)/(settle-hold))
 const strike27=smooth((progress-fire)/(1-fire))*(1-return27)
 let from=keys[0],to=keys[1],t=0,mix=0
 if(progress<split)mix=smooth(progress/split)
 else if(progress<fire){mix=1;t=smooth((progress-split)/(fire-split))}
 else if(progress<1){t=1;mix=1-smooth((progress-fire)/(1-fire))}
 else if(recovery>0){
 from=to=keys[2]
 const rt=(recovery-hold)/(1-hold)
 mix=smooth(rt/.35)*(1-smooth((rt-.35)/.65))
 }
 const pose=from.map((v,i)=>v+(to[i]-v)*t)
 return {pose,mix,key,recovery,rhythm,strike27,return27}
}

const identity21=new T.Quaternion()
function fighter(dir,kind=0,ren=false){
 const g=group(),body=group(g),left=ren,skin=left?0xc5794a:0x9d5539,coat=left?0xffe6bc:[0x242336,0x106d65,0x8c1f23][kind],pants=left?0x232036:0x171628,hair=left?0x180f21:[0xb8a389,0x171427,0xffdbac][kind],belt=left?0xe3230a:[0x815439,0x151b34,0xe6a638][kind]
 g.scale.x=dir
 const shadow=feetShadows37()
 // Horizontal sections shape the jaw, robe and hairline.
 function form(parent,color,sections,N=16){
 N=Math.max(24,N*2);let P=[]
 sections.forEach(([y,x,rx,rz,fold=0],i)=>{
 for(let n=0;n<=N;n++){
 let t=n*PI*2/N,r=1+fold*cos(6*t+.6*i)
 P.push(x+rx*cos(t)*r,y,rz*sin(t)*r)
 
 }})
 let geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(P,3));surface28(geo,N,sections.map(row=>row[0]))
 const shape=mesh(parent,geo,color)
 shape.userData.surface=color===coat?'robe':color===skin?(sections.length>4?'face':'skin'):color===hair?'hair':'belt'
 return shape}
 const swift=kind===1,master=kind===2,keeper=!left&&!kind
 const edge=left?0xd4ac7d:master?0xf9b348:swift?0x59d0ad:0x5d5460
 const robe=form(body,coat,[[-.209,0,.165,.26,.09],[-.174,0,.21,.286,.07],[-.04,0,.16,.209,.08],[.06,0,.151,.185],[.15,0,.157,.194,.06],[.178,.004,.161,.203,.07],[.205,.005,.153,.187],[.4,.017,.19,.245,.04],[.48,.018,.194,.262],[.55,.006,.15,.247],[.6,.001,.114,.154],[.614,0,.06,.085]])
// The belt follows the pelvis. The lapels, neck, arms and collar follow
// the ribs. Blend the robe around the lumbar and thoracic pivots.
 const pelvis=group(body),lumbar=group(body),chest=group(body)
 pelvis.name='Pelvis';lumbar.name='Spine';chest.name='Chest'
 const upperMatrix=new T.Matrix4(),point=V(),tmp=V()
 const restVerts=robe.geometry.attributes.position.clone()
 const weights=Array.from({length:restVerts.count},(_,i)=>{
 const h=restVerts.getY(i)
 return [ease((h-.085)/.21),ease((h-.22)/.205)]
 })
 const angles=new T.Euler(0,0,0,'ZYX'),desired=new T.Quaternion(),inverse=new T.Quaternion()
 function pivotAt(node,h){
 node.position.set(0,h,0).sub(tmp.set(0,h,0).applyQuaternion(node.quaternion))
 node.updateMatrix()
 }
 function bendTorso(hips,pitch,twist,bank,breathe,lean31){
 inverse.copy(body.quaternion).invert()
 desired.setFromEuler(angles.set(0,hips,lean31*.38,'ZYX'))
 pelvis.quaternion.copy(inverse).multiply(desired)
 const angle=pelvis.quaternion.angleTo(identity21)
 const limit=groundMotion(f)?.565:.88
 if(angle>limit)pelvis.quaternion.slerp(identity21,1-limit/angle)
 pivotAt(pelvis,.035)
 chest.quaternion.setFromEuler(angles.set(bank,twist,pitch,'ZYX'))
 pivotAt(chest,.255)
 chest.position.y+=breathe;chest.updateMatrix()
 lumbar.quaternion.copy(pelvis.quaternion).slerp(chest.quaternion,.56)
 pivotAt(lumbar,.154)
 const verts=robe.geometry.attributes.position
 for(let i=0;i<verts.count;i++){
 const [l,h]=weights[i]
 point.fromBufferAttribute(restVerts,i)
 if(h===1)point.applyMatrix4(chest.matrix)
 else if(l===0)point.applyMatrix4(pelvis.matrix)
 else{
 tmp.copy(point).applyMatrix4(lumbar.matrix)
 if(h>0)point.applyMatrix4(chest.matrix).lerp(tmp,1-h)
 else point.applyMatrix4(pelvis.matrix).lerp(tmp,l)
 }
 verts.setXYZ(i,point.x,point.y,point.z)
 }
 verts.needsUpdate=true
 normals28(robe.geometry,robe.geometry.userData.segments)
 upperMatrix.multiplyMatrices(body.matrix,chest.matrix)
 }
 pole(chest,skin,V(0,.52,0),V(.06,.73,0),.095)
 // Close the waist under the flared hem when the hips turn away.
 const seat31=blob(pelvis,pants,0,-.074,0,.157,.129,.211)
 seat31.userData.surface='joint'
 const girdle=form(pelvis,belt,[[-.013,0,.132,.168],[-.012,0,.179,.221],[.001,0,.187,.227],[.047,.001,.182,.217],[.094,0,.179,.218],[.111,0,.17,.213],[.112,0,.128,.16]])
 girdle.userData.surface='belt'
 blob(pelvis,belt,.17,.05,.05,.063,.058,.06)
 const sash=group(pelvis);sash.position.set(-.12,.068,.11);let tail=sash
 for(let j=0;j<8;j++){let a=group(tail);a.position.x=j?-.103:0;mesh(a,box,belt,-.0515,0,0,.104,.096-j*.004,.026-j*.0015)
 if(j===7)for(let k=0;k<3;k++)pole(a,belt,V(-.09,(k-1)*.021,0),V(-.18+.035*k,(k-1)*.036,0),.017,.001)
 tail=a}
 const flap=group(pelvis);flap.position.set(.13,.04,.14)
 for(let s of [-1,1]){let m=mesh(flap,box,belt,.04*s,-.144,.012*s,.061,.295,.021);m.rotation.z=.24*s}
 const head=group(chest);head.position.set(.045,.773,0);head.rotation.y=-.54;head.scale.setScalar(.91)
 // Sculpt the face on one continuous surface. UV landmarks match the
 // eyelids, philtrum and jaw, so there are no floating facial decals.
 const profile29=[
 [-.167,.088,.015,.025],[-.155,.077,.055,.061],[-.137,.052,.086,.084],
 [-.11,.031,.108,.107],[-.083,.014,.128,.116],[-.057,.006,.136,.124],
 [-.031,0,.142,.133],[.001,-.002,.142,.136],[.029,-.004,.151,.139],
 [.062,-.01,.148,.137],[.095,-.014,.14,.132],[.131,-.016,.12,.116],
 [.155,-.019,.087,.089],[.174,-.021,.049,.048],[.181,-.024,.001,.001]]
 const detail29=[]
 for(let i=0;i<profile29.length-1;i++){
 const a=profile29[Math.max(0,i-1)],b=profile29[i],c=profile29[i+1],d=profile29[Math.min(i+2,profile29.length-1)]
 for(let k=0;k<5;k++){
 const t=k/5
 detail29.push(b.map((v,j)=>j===0?v+(c[j]-v)*t:v+.5*t*(c[j]-a[j]+t*(2*a[j]-5*v+4*c[j]-d[j]+t*(-a[j]+3*v-3*c[j]+d[j])))))
 }
 }
 detail29.push(profile29.at(-1))
 const face29=form(head,skin,detail29,48),fg=face29.geometry,vertices29=fg.attributes.position
 face29.name='Face'
 for(let i=0;i<vertices29.count;i++){
 let x=vertices29.getX(i),y=vertices29.getY(i),z=vertices29.getZ(i)
 const az=Math.abs(z),bump=(l,h,w,r)=>Math.exp(-(((az-l)/w)**2+((y-h)/r)**2))
 if(x<.012)continue
 const brow=bump(.063,.013,.047,.016),socket=bump(.061,-.013,.044,.019)
 const cheek=bump(.079,-.04,.047,.024),ridge=bump(0,-.021,.018,.046)
 const tip=bump(0,-.052,.019,.013),nostril=bump(.019,-.057,.011,.009)
 const mouth=bump(.012,-.084,.044,.007)+.86*bump(0,-.093,.037,.006)
 const chin=bump(0,-.127,.054,.019),jaw=bump(.091,-.099,.033,.036)
 x+=(.011*brow-.014*socket+.011*cheek+.024*ridge+.025*tip+.012*nostril+.009*mouth+.011*chin+.004*jaw)*ease((x-.012)/.072)
 z*=1+(keeper?.126:master?.061:swift?-.066:.016)*ease((-y+.024)/.121)
 vertices29.setXYZ(i,x,y,z)
 }
 normals28(fg,96)
 for(const side of [-1,1]){
 const ear29=blob(head,skin,-.02,-.038,side*.13,.03,.044,.019)
 ear29.rotation.z=.21
 blob(head,0x904537,-.017,-.036,side*.146,.015,.026,.004)
 blob(head,skin,-.008,-.041,side*.149,.007,.013,.004)
 }
 let pony=group(head);pony.position.set(-.118,.148,0)
 if(left||swift){
 form(head,hair,[[-.103,-.098,.041,.086],[.022,-.042,.157,.147],[.085,-.013,.177,.155],[.156,-.024,.139,.118],[.203,-.051,.045,.045],[.21,-.062,.002,.001]])
 for(let s of [-1,1])for(let n=0;n<5;n++){
 let i=n/4
 pole(head,hair,V(.113-.199*i,.115,s*(.064+.056*sin(PI*i))),V(.164-.332*i,.023-.158*i,s*(.063+.09*sin(PI*i))),.051,.001)}
 if(left){
 for(let side of [-1,1]){
 pole(pony,0xc41c0e,V(-.038,.017,side*.018),V(-.32,-.068+side*.046,side*.068),.019,.005)
 pole(head,hair,V(.069,.135,side*.096),V(.09,-.093,side*.121),.035,.001)}
 pole(pony,belt,V(.018,0,0),V(-.04,.018,0),.05)
 for(let j=0;j<6;j++)pole(pony,hair,V(-.054,.018,0),V(-.282+.014*j,.122-j*.044,(j%3-1)*.056),.06,.002)
 }else{
 blob(head,hair,-.096,.195,0,.093,.083,.086)
 for(let s of [-1,1])pole(pony,0xd78b27,V(-.014,-.09,0),V(-.297,-.149+s*.041,.03*s),.022,.003)
 const mask29=form(head,0x111726,[[-.164,.07,.07,.077],[-.133,.043,.115,.104],[-.09,.022,.15,.13],[-.061,.012,.18,.137],[-.047,.008,.182,.137]])
 mask29.userData.surface='joint'
 pole(head,0xdb9f52,V(0,.039,0),V(0,.069,0),.167,.17)
 g.scale.set(dir*.925,.97,.94)}
 }else{
 
 const beard29=form(head,hair,[[-(master?.335:.214),.118,.009,.012],[-(master?.239:.186),.098,.041,.046],[-.154,.093,.051,.069],[-.121,.086,.056,.084],[-.105,.075,.05,.077]])
 beard29.userData.surface='hair'
 for(const side of [-1,1])pole(head,hair,V(.153,-.076,side*.006),V(.109,-.108,side*.086),.012,.004)
 if(keeper)g.scale.set(dir*1.07,1,1.08)
 if(master){
 for(let side of [-1,1])for(let n=0;n<3;n++){
 pole(head,hair,V(-.074,.039,.096*side),V(-.273+n*.019,.158-n*.063,.122*side),.038,.002)
 pole(head,hair,V(.137,.012,.055*side),V(.021,.055,.162*side),.022,.002)}
 g.scale.set(dir*1.14,1.08,1.13)
 for(let i=0;i<17;i++){let t=i*PI*2/17;blob(chest,0x341828,.224*cos(t),.57-.127*cos(t),.249*sin(t),.044,.044,.044)}
 pole(head,0x460f16,V(0,.045,0),V(0,.1,0),.16,.155)
 blob(head,0xfcbb36,.162,.072,0,.02,.034,.034)
 for(let s of [-1,1])pole(head,hair,V(-.072,.081,.087*s),V(-.252,.133,.123*s),.067,.001)
 }}
 // Rings follow the muscles and taper sharply where cloth is bound.
 function limb(c,rings,cloth=false){
 const v=[],N=cloth?32:24
 rings.forEach(([h,radius],i)=>{
 for(let n=0;n<=N;n++){
 let theta=n*2*PI/N,rad=radius*.84*(cloth?1+.068*cos(5*theta+i*.59):1)
 v.push(rad*cos(theta),h,rad*sin(theta))
 
 }})
 let geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(v,3));surface28(geo,N,rings.map(row=>row[0]))
 const m=mesh(g,geo,c),basis=new T.Matrix4(),axis=V(),lateral=V(),normal=V()
 m.userData.surface=cloth?(c===pants?'leg':'sleeve'):c===skin?'skin':c===wrap?'wrap':'thread'
 // Keep the side seam aligned with the fighting plane when the leg
 // passes through vertical. Avoid the antiparallel alignment singularity.
 return (a,b)=>{
 axis.subVectors(b,a);m.position.copy(a);m.scale.y=axis.length()
 if(m.scale.y<1e-6)return
 axis.normalize()
 normal.set(0,0,1).addScaledVector(axis,-axis.z)
 if(normal.lengthSq()<.0001)normal.set(1,0,0).addScaledVector(axis,-axis.x)
 normal.normalize();lateral.crossVectors(axis,normal)
 m.quaternion.setFromRotationMatrix(basis.makeBasis(lateral,axis,normal))
 }}
 // A single welded arm section spans the elbow. Local frames are transported
 // along the bone so a near-vertical forearm cannot invert the UVs.
 function arm29(side){
 const sections=[[0,.076],[.18,.081],[.31,.076],[.43,.082],[.55,.085],[.66,.08],[.78,.068],[.88,.059],[.935,.058],[1,.061],[1.065,.058],[1.135,.059],[1.25,.069],[1.38,.068],[1.49,.059],[1.60,.051],[1.72,.044],[1.84,.041],[1.91,.039],[1.99,.022]]
 const N=20,geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(sections.length*(N+1)*3),3)
 geo.setAttribute('position',pos);surface28(geo,N,sections.map(row=>row[0]))
 const obj=mesh(g,geo,skin);obj.name='Arm';obj.userData.surface='arm';obj.frustumCulled=false
 const u=V(),v=V(),hingeDir=V(),bendN=V(),cross=V(),center=V(),axis=V(),width=V(),depth=V(),radial=V()
 const rot=new T.Quaternion(),m=new T.Matrix4(),oldPlane=V(0,0,side)
 let last=null,previous33=null
 return (shoulder,elbow,fist,reset,dt)=>{
 u.subVectors(elbow,shoulder).normalize();v.subVectors(fist,elbow).normalize()
 if(reset)oldPlane.set(0,0,side)
 width.copy(oldPlane).addScaledVector(u,-u.dot(oldPlane))
 if(width.lengthSq()<.0001)width.set(1,0,0).addScaledVector(u,-u.x)
 width.normalize()
 const reference=depth.set(0,0,side).addScaledVector(u,-side*u.z)
 if(reference.lengthSq()>.22)width.lerp(reference.normalize(),1-Math.exp(-dt*9)).normalize()
 oldPlane.copy(width)
 bendN.crossVectors(u,v)
 const mag=bendN.length(),angle=Math.atan2(mag,u.dot(v))
 if(mag<.00001)bendN.copy(width);else bendN.multiplyScalar(1/mag)
 const inside=cross.crossVectors(bendN,u).normalize()
 const nip=Math.min(.031,.017*Math.tan(angle*.5))
 const wrist=center.clone().copy(fist).addScaledVector(v,-.046)
 for(let i=0;i<sections.length;i++){
 const [t,r]=sections[i],sweep=ease((t-.82)/.36)
 rot.setFromAxisAngle(bendN,angle*sweep)
 axis.copy(u).applyQuaternion(rot)
 depth.copy(width).applyQuaternion(rot)
 hingeDir.crossVectors(axis,depth).normalize()
 if(t<=.82)center.lerpVectors(shoulder,elbow,t)
 else if(t>=1.18)center.lerpVectors(elbow,wrist,t-1)
 else{
 const p=(t-.82)/.36
 center.copy(elbow).addScaledVector(u,-.18*(1-p)**2*shoulder.distanceTo(elbow)).addScaledVector(v,.18*p*p*wrist.distanceTo(elbow))
 }
 const soften=1-ease(Math.abs(t-1)/.32)
 for(let k=0;k<=N;k++){
 const th=k*2*PI/N
 radial.copy(hingeDir).multiplyScalar(cos(th)*r).addScaledVector(depth,sin(th)*r*.94)
 const inner=Math.max(0,radial.dot(inside)/r)
 const flex32=Math.min(1,angle/2.1)
 const bulge32=t<1?.135*Math.max(0,1-((t-.58)/.28)**2):.079*Math.max(0,1-((t-1.32)/.29)**2)
 const compress=(1+bulge32*flex32*(.4+.6*inner))*(1-.32*inner*soften*Math.min(1,angle/1.82))
 radial.multiplyScalar(compress).add(center)
 if(t<1)radial.addScaledVector(u,-nip*inner*soften*(1-sweep))
 else radial.addScaledVector(v,nip*inner*soften*sweep)
 pos.setXYZ(i*(N+1)+k,radial.x,radial.y,radial.z)
 }
 }
 pos.needsUpdate=true;normals28(geo,N)
 // Orient the palm from the forearm with a limited roll toward the outside.
 const out=depth.set(0,0,side).addScaledVector(v,-side*v.z)
 if(!last||reset)last=out.lengthSq()>.04?out.clone().normalize():V(1,0,0)
 else if(previous33){
 // Transport palm roll with the wrist so crossing vertical keeps the thumb stable.
 rot.setFromUnitVectors(previous33,v);last.applyQuaternion(rot)
 }
 if(!previous33)previous33=V()
 previous33.copy(v)
 last.addScaledVector(v,-v.dot(last))
 if(last.lengthSq()<.0001)last.copy(width).applyQuaternion(rot)
 last.normalize()
 if(out.lengthSq()>.1){
 out.normalize()
 const twist=Math.atan2(v.dot(cross.crossVectors(last,out)),last.dot(out))
 last.applyAxisAngle(v,Math.max(-dt*14,Math.min(dt*14,twist)))
 }
 hingeDir.crossVectors(v,last).normalize()
 return m.makeBasis(hingeDir,v,last)
 }
 }
 // The hand retains its silhouette through every transition. Fingertips are
 // part of the same tubular surface as the finger, including in a closed fist.
 function hand29(a){
 const root=a.fist,side=a.s
 const glove33=group(root)
 // Opposite chirality without reflecting the forearm or its roll basis.
 glove33.scale.x=side
 root.name='Hand'
 const palm=form(glove33,skin,[[-.082,0,.029,.026],[-.064,.002,.041,.035],[-.048,0,.048,.036],[-.029,-.002,.058,.04],[-.009,0,.061,.038],[.008,0,.063,.034],[.023,0,.061,.03],[.033,0,.054,.021],[.038,0,.041,.009],[.039,0,.001,.001]],24)
 palm.userData.surface='palm'
 const digits=[]
 for(let i=0;i<5;i++){
 const thumb=i===4,scale=[.96,1,.947,.795,1][i]
 const pivot=group(glove33)
 pivot.position.set(thumb?-.045:(i-1.5)*.029,thumb?-.036:.02-(i===3?.008:0),thumb?-.012:.009)
 const shape=[[0,.014],[.007,.0155],[.012,.0162],[.016,.0164],[.021,.016],[.025,.0151],[.029,.0142],[.042,.013],[.048,.0136],[.053,.0126],[.066,.0116],[.071,.012],[.078,.0114],[.092,.0104],[.096,.008],[.099,.003],[.1,.0003]]
 const N=16,geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(shape.length*(N+1)*3),3)
 geo.setAttribute('position',pos);surface28(geo,N,shape.map(row=>row[0]))
 const tip=mesh(pivot,geo,skin)
 tip.name=thumb?'Thumb':'Finger';tip.userData.surface='digit';tip.frustumCulled=false
 let prev=-1
 digits.push(open=>{
 if(Math.abs(prev-open)<.001)return
 prev=open
 const closed=1-open
 pivot.rotation.order='ZXY'
 pivot.rotation.z=thumb?(.59*open-1.10*closed):(.086*(1.5-i)*open)
 if(thumb){pivot.position.set(-.044-.002*closed,-.035+.021*closed,-.012-.002*closed)}
 pivot.rotation.y=thumb?-.23*open:.032*(1.5-i)
 let y=0,z=0,prevTilt=0
 for(let j=0;j<shape.length;j++){
 const [h,r]=shape[j]
 const tilt=thumb?(open*(.36+.49*ease((h-.03)/.035))+closed*(1.24-1.27*ease((h-.011)/.059))):
 .07+.09*i*open+closed*((1.19+.03*i)*ease(h/.026)+1.66*ease((h-.034)/.022)+.95*ease((h-.064)/.02))
 if(j){
 const length=(h-shape[j-1][0])*(thumb?.98:scale),angle=(tilt+prevTilt)*.5
 y+=cos(angle)*length;z-=sin(angle)*length
 }
 prevTilt=tilt
 const radius=r*(thumb?(1.22+.25*(1-ease(h/.043))):Math.sqrt(scale)*(1+.115*closed*(1-ease(h/.032))))
 for(let k=0;k<=N;k++){
 const th=k*2*PI/N+(thumb?PI*closed:0),d=sin(th)*radius
 pos.setXYZ(j*(N+1)+k,radius*cos(th),y+sin(tilt)*d,z+cos(tilt)*d)
 }
 }
 pos.needsUpdate=true;normals28(geo,N)
 })
 }
 a.open29=0
 return (basis,target,reset,dt,drive33)=>{
 const step=1-Math.exp(-dt*40)
 a.open29=reset?target:a.open29+(target-a.open29)*step
 a.open29=Math.min(a.open29,1-drive33)
 root.quaternion.setFromRotationMatrix(basis)
 root.rotateY(side*(.42+.12*a.open29+.81*drive33))
 for(const move of digits)move(a.open29)
 }
 }
 const wrap=left?0x59302c:kind===2?0xd09038:0xe9cfa2
 // Station profiles run from the heel towards the toes. The side facing
 // the other leg has a higher arch and a wider first metatarsal.
 function foot30(side){
 const root=group(g),ball=group(root)
 root.name='Foot';ball.name='Forefoot'
 const scale=master?1.06:swift?.942:keeper?1.024:1
 ball.position.set(.128,-.048,0)
 const floorSamples=[]
 function loft(parent,part,rows,N=24){
 const xyz=[],geo=new T.BufferGeometry
 for(const [x,cy,ry,width,offset=0] of rows){
 for(let k=0;k<=N;k++){
 const theta=k*2*PI/N,z=-sin(theta),up=cos(theta)
 const medial=Math.max(0,-side*z)
 const arch=part==='sole'?.022*medial*Math.exp(-(((x-.068)/.041)**2))*Math.max(0,-up):0
 const y=cy+ry*up+arch
 xyz.push(x*scale,y,(width*z-side*offset)*scale)
 if(k%3===0)floorSamples.push({p:V(x*scale,y,(width*z-side*offset)*scale),ball:parent===ball})
 }}
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));surface28(geo,N,rows.map(r=>r[0]))
 const shape=mesh(parent,geo,skin);shape.name=part;shape.userData.surface=part
 }
 loft(root,'sole',[
 [-.068,-.032,.0001,.0001],[-.067,-.032,.003,.008],[-.061,-.032,.024,.027],[-.043,-.027,.044,.043],
 [-.025,-.012,.061,.049],[0,-.005,.068,.048],[.018,-.012,.059,.047],
 [.039,-.021,.045,.046],[.059,-.027,.037,.046],[.08,-.034,.032,.049,.001],
 [.102,-.04,.031,.056,.003],[.119,-.044,.029,.06,.003],[.132,-.047,.026,.061,.004],
 [.144,-.048,.022,.056,.004],[.153,-.049,.016,.047,.005],[.159,-.048,.005,.028,.005]],32)
 ball.position.x*=scale
 for(let digit=0;digit<5;digit++){
 const w=[.0168,.0134,.0124,.0112,.0097][digit],len=[.086,.084,.076,.065,.052][digit]
 const z=[.044,.015,-.01,-.0325,-.052][digit]
 const y=-.024+w
 const rows=[[0,.79],[.18,1.04],[.36,.98],[.48,.88],[.56,.94],[.7,1],[.85,.94],[.95,.72],[1,.005]]
 loft(ball,'toe',rows.map(([t,r])=>[len*t,y+.003*sin(PI*t)+.002*t,t===1?.0001:w*r,w*r,z*(.94+.08*t)]),16)
 }
 // The ankle pivots independently of the toe joints.
 const tester=V()
 root.userData.flex=(bend,grounded,plant)=>{
 ball.rotation.z=bend
 if(!grounded)return
 let minY=Infinity
 for(const entry of floorSamples){
 tester.copy(entry.p)
 if(entry.ball)tester.applyQuaternion(ball.quaternion).add(ball.position)
 tester.applyQuaternion(root.quaternion)
 minY=Math.min(minY,tester.y)
 }
 // Pivot the heel about the ball, keeping the planted toes in place.
 if(plant){
 const yaw=root.rotation.y
 tester.copy(ball.position).applyQuaternion(root.quaternion)
 root.position.x+=plant*(ball.position.x*cos(yaw)-tester.x)
 root.position.z+=plant*(-ball.position.x*sin(yaw)-tester.z)
 }
 root.position.y=Math.max(root.position.y,.001-minY)
 }
 return root
 }
 // Transport the cloth grain around the knee. One UV island from hip to wrap.
 function trouser32(){
 const rows=[[-.12,.088],[0,.113],[.13,.127],[.25,.134],[.38,.13],[.49,.128],[.57,.119],[.62,.128],[.68,.125],[.74,.116],[.79,.124],[.84,.119],[.89,.113],[.945,.109],[1,.108],[1.055,.108],[1.11,.111],[1.16,.116],[1.21,.11],[1.26,.121],[1.33,.115],[1.41,.111],[1.49,.116],[1.55,.106],[1.63,.092],[1.69,.085],[1.735,.091],[1.776,.078],[1.79,.057],[1.81,.049]]
 const N=28,geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(rows.length*(N+1)*3),3)
 geo.setAttribute('position',pos.setUsage(T.DynamicDrawUsage));surface28(geo,N,rows.map(r=>r[0]))
 const obj=mesh(g,geo,pants);obj.name='Trousers';obj.userData.surface='leg';obj.frustumCulled=false
 const u=V(),v=V(),normal=V(),side=V(),across=V(),pivot=V(),center=V(),axis=V(),depth=V(),ray=V(),inner=V(),q=new T.Quaternion(),last=V(0,0,1)
 const circle=Array.from({length:N+1},(_,k)=>[cos(k*2*PI/N),sin(k*2*PI/N)])
 return (hip,knee,ankle,reset,dt)=>{
 u.subVectors(knee,hip);v.subVectors(ankle,knee)
 const a=u.length(),b=v.length()
 u.normalize();v.normalize()
 if(reset)last.set(0,0,1)
 side.copy(last).addScaledVector(u,-last.dot(u))
 if(side.lengthSq()<.0001)side.set(1,0,0).addScaledVector(u,-u.x)
 side.normalize()
 depth.set(0,0,1).addScaledVector(u,-u.z)
 if(depth.lengthSq()>.15)side.lerp(depth.normalize(),reset?1:1-Math.exp(-dt*12)).normalize()
 last.copy(side)
 normal.crossVectors(u,v)
 const mag=normal.length(),angle=Math.atan2(mag,u.dot(v)),bend=Math.min(1,angle/2.1)
 if(mag<.00001)normal.copy(side);else normal.multiplyScalar(1/mag)
 const arc=Math.min(a,b)*.34
 pivot.copy(knee).addScaledVector(u,-arc)
 for(let i=0;i<rows.length;i++){
 const [t,r]=rows[i],p=Math.max(0,Math.min(1,(t-.66)/.68))
 if(t<=.66)center.lerpVectors(hip,knee,t)
 else if(t>=1.34)center.lerpVectors(knee,ankle,t-1)
 else center.copy(pivot).addScaledVector(u,arc*p*(2-p)).addScaledVector(v,arc*p*p)
 const roll=Math.atan2(p*mag,1-p+p*u.dot(v))
 q.setFromAxisAngle(normal,roll)
 axis.copy(u).applyQuaternion(q);depth.copy(side).applyQuaternion(q);across.crossVectors(axis,depth).normalize()
 inner.crossVectors(normal,axis);const fade=sin(PI*p),fold=.034+.049*bend*fade
 for(let k=0;k<=N;k++){
 const [c,s]=circle[k]
 ray.copy(across).multiplyScalar(c).addScaledVector(depth,s)
 const inside=Math.max(0,inner.dot(ray))
 const pattern=1+fold*cos(10*PI*k/N+5*t+.48*sin(33*t))+bend*.046*cos(37*t+2*c)*fade
 const radius=r*pattern*(1-.39*inside*fade*bend)
 ray.multiplyScalar(radius).add(center)
 pos.setXYZ(i*(N+1)+k,ray.x,ray.y,ray.z)
 }
 }
 pos.needsUpdate=true;normals28(geo,N)
 }
 }
 const sides=[-1,1].map(s=>({
 s,trousers:trouser32(),
 cuff:limb(wrap,[[.745,.079],[.775,.082],[.805,.078],[.84,.071],[.88,.073],[.96,.06],[1,.059],[1.016,.046],[1.022,.001]]),
 foot:foot30(s),knee:group(g),
 arm:arm29(s),
 shoulder:group(g),sleeve:limb(coat,[[-.34,.002],[-.315,.057],[-.25,.094],[-.155,.124],[-.048,.14],[.055,.142],[.125,.134],[.205,.139],[.252,.126],[.302,.128],[.34,.131],[.348,.089]],true),
 fist:group(g),elbow:group(g)}))
 function ease(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 function hinge(a,b,len,bend){
 let axis=b.clone().sub(a),h=Math.sqrt(Math.max(.0005,len*len-axis.lengthSq()*.25))
 axis.normalize();bend.addScaledVector(axis,-bend.dot(axis)).normalize()
 return a.clone().lerp(b,.5).addScaledVector(bend,h)}
 for(let a of sides){
 a.articulate=hand29(a)
 a.contact37=shadow.userData.bindFoot(a.foot)
 }
 // Separate palette for the fighter geometry. The scenery retains its original lighting.
 g.traverse(o=>{
 if(!o.isMesh)return
 const hex=o.material.color.getHex()
 if(o.geometry===ball)o.geometry=bodyBall28
 const category=o.userData.surface||(hex===skin?'skin':hex===hair?'hair':hex===belt?'belt':hex===edge?'thread':hex===pants?'leg':hex===wrap?'wrap':'plain')
 finish28(o,left?0:kind+1,category)
 // Tiny details add noise to a projected silhouette and cost a draw each.
 o.castShadow=['leg','joint','sleeve','arm','palm','robe','face','sole','wrap'].includes(category)||category==='hair'&&o.geometry.userData.segments>0
 if(o.castShadow)o.material.shadowSide=T.DoubleSide
 })
 body.scale.set(.84,1,.85)

 let prior=0
 // Transitions start at the last displayed pose, even if several inputs
 // were consumed between renders. Only visual transforms are blended.
 let shown=null,bridgePose=null
 const joinable=new Set(['idle','guard','punch','kick','step','hurt','reach','break','shove','plant'])
 function takePose(){
 return {root:body.position.clone(),rotation:body.quaternion.clone(),neck:head.quaternion.clone(),
 lean31:shown.lean31,turn:g.rotation.y,hip:shown.hip,act:shown.act,
 limbs:sides.map(a=>({wrist:a.fist.position.clone(),ankle:a.sole.clone(),curl32:a.curl32||0,toe:a.foot.quaternion.clone(),
 elbow:a.elbow.position.clone(),knee:a.knee.position.clone(),shoulder:a.shoulder.position.clone()}))}
 }
 for(const a of sides)a.sole=V(0,0,0)
 let f={g,dir,style:ren?0:kind+1,shadow,pose(t){
 const changed=shown&&shown.serial!==f.serial
 if(changed){
 const continuous=shown.round===f.motion&&shown.dir===f.dir&&shown.live&&!grapple&&finish<0&&
 joinable.has(f.act)&&joinable.has(shown.act)&&!f.turn&&!f.pivot
 bridgePose=continuous?takePose():null
 }
 if(grapple||finish>=0||f.turn||f.pivot||shown?.dir!==f.dir)bridgePose=null
 dir=f.dir;g.scale.x=dir*Math.abs(g.scale.x)
 let delta=Math.max(0,Math.min(.06,t-prior));prior=t
 let progress=f.elapsed/f.duration
 const pivot=f.act==='kick'?.54:.45
 let u=['punch','kick'].includes(f.act)?(progress<f.contact?pivot*progress/f.contact:pivot+(1-pivot)*Math.max(0,(f.age-f.first-f.active+1)/Math.max(1,f.duration*60-f.first-f.active+1))):Math.min(1,progress),act=f.act,hit=act==='hurt'?sin(PI*Math.sqrt(u)):0,dodge=act==='step'?sin(PI*u):0,down=act==='down'?ease(u):act==='trip'?ease(u/.31)*(1-ease((u-.56)/.44)):0
 // Independent timing for initial contact, weight transfer and arm follow-through.
 const response=act==='hurt'&&f.response
 const kind=response?.kind
 const pulse=(peak,end)=>ease(u/peak)*(1-ease((u-peak)/(end-peak)))
 const force=response?response.power:0
 const snapHit=force*(.64+.36*ease(u/.105))*(1-ease((u-.11)/.52))
 const weightHit=force*(.2+.8*ease(u/.29))*(1-ease((u-.3)/.7)),lagHit=force*pulse(.405,1)
 const away=response?-response.dir*dir:1
 const twistHit=response?response.side*away:0
 const high=kind==='head',midHit=kind==='body',lowHit=kind==='leg',liftHit=kind==='lift',falling=kind==='drop'
 if(response){hit=weightHit;f.recoil=0}
 f.block+=((act==='guard'?1:0)-f.block)*(1-Math.exp(-30*delta))
 f.stride+=(f.moving-f.stride)*(1-Math.exp(-18*delta))
 let guard=f.block,step=Math.min(1,f.stride),tech=book[f.move],air=Math.min(1,f.air*2),duck=f.duck
 g.position.y=f.air
 // The grounded pose shares its timeline between knockdowns and throws.
 const rising25=act==='rise',trip25=act==='trip',floor25=rising25||trip25
 const fall25=rising25?1:trip25?ease(u/.32):0
 const recover25=rising25?u:trip25?Math.max(0,(u-.32)/.68):0
 const sit25=ease((recover25-.18)/.42)
 const stand25=ease((recover25-.55)/.45)
 const brace25=sit25*(1-stand25)
 const bounce25=sin(PI*Math.min(1,recover25/.25))*fall25
 const flat25=fall25*(1-sit25)
 const weight25=fall25*(1-stand25)
 if(floor25)down=0
 g.rotation.z=rising25?0:f.turn||0
 
 const base=stances[f.style],ground=groundMotion(f)
 const pivot36=!f.air&&!f.turn&&!grapple&&!f.move&&['idle','guard'].includes(act)?f.pivot||0:0
 const turn36=sin(PI*pivot36)**2
 const dash36=ground&&act==='step'&&f.step36?f.step36:0
 const burst36=dash36*sin(PI*ease(u))**2
 const brake36=dash36*ease((u-.56)/.24)*(1-ease((u-.8)/.20))
 const gait=ground&&f.feet&&!f.feet.striking?f.feet:null
 const speed=gait?.speed||0,run=gait?.run||0,beat=gait?.beat||0,stop=gait?.brake||0
 if(ground)step=gait?.pace||0
 let recoil=response?0:(f.recoil||0);f.recoil=recoil*Math.exp(-delta*14)
 let attacking=act==='kick'||act==='punch',q=u/pivot
 const clip=attacking?sample19(f):null
 let p=clip?clip.strike27:attacking?ease(q)*(1-ease((u-pivot-.025)/.29)):0
 const prev=bridgePose
 const span=f.flip&&f.air&&act==='idle'?2:attacking?Math.min(f.first,act==='kick'?6:4):act==='hurt'?2:act==='guard'?4:act==='step'?4:6
 const join=prev&&f.age<span?(1-ease(f.age/span))*(response?.63:1):0
 const footJoin=join&&!(ground&&['idle','guard','step'].includes(prev.act))?join:0
 const limb=join?prev.limbs:null
 if(!join&&f.age>=span)bridgePose=null
 const missed36=clip&&!f.landed&&!f.air&&f.age>=f.first+f.active
 const follow36=missed36?sin(PI*ease(Math.min(1,clip.recovery*1.35)))*(act==='kick'?1:.58):0
 const shift=f.move==='sw'?ease(progress/.24)*(1-ease((progress-.64)/.36)):0
 const blend=f.move==='sj'?0:clip?.mix||0,pose=clip?.pose
 let k=act==='kick'?p:0,j=act==='punch'?p:0
 const sweep=f.move==='ai'||f.move==='tidek',axe=f.move==='dk'||f.move==='sunk',kneeStrike=f.move==='di'||(f.close&&act==='kick')
 // Hips start before the shoulder. Keep extension through the active window.
 const elbow26=f.close&&act==='punch',boxing26=act==='punch'&&['j','u'].includes(f.move)
 const short26=boxing26||kneeStrike
 const low26=f.move==='u',rear26=boxing26&&f.reverseHand
 const arm26=rear26?1:-1
 const load26=short26?sin(PI*Math.min(1,q))*(1-ease((q-.38)/.52)):0
 const release26=short26?1-clip.return27:0
 const drive26=short26?clip.strike27:0
 const hips26=short26?ease((q-.105)/.665)*(1-ease((clip.recovery-clip.rhythm[2])/.69)):0
 const highKick=act==='kick'&&!kneeStrike&&(!tech||['k','ak','dk','sak','sunk'].includes(f.move))
 const groundedKick=act==='kick'&&!f.air&&(!tech||['k','i','ak','ai','dk','di','sk','si','sunk','tidek'].includes(f.move))
 const rising=f.move==='sj'?upperPhase(f):0
 let chamber=act==='kick'?ease(q/(axe?.43:sweep?.57:.68))*(1-ease((clip.recovery-.21)/.79)):0
 let wind=clip?ease(q/clip.rhythm[0])*(1-ease((q-clip.rhythm[0])/(clip.rhythm[1]-.5*clip.rhythm[0]))):0
 let snap=attacking?Math.max(0,sin(PI*Math.max(0,Math.min(1,(u-pivot)/.46)))):0
 let breath=sin(t*(swift?4.6:master?2.1:2.9)+dir)
 let rest=(1-Math.max(guard,hit,dodge,down,wind,j,chamber))
 let sway=rest*(swift?.05*sin(t*5):master?.015*breath:.021*breath)
 let broad=keeper?.061:swift?-.047:master?.028:0
 const artPose34=isArt34(f)?p:0
 const win34=finish>=0&&!ending&&roundEnd>0&&f===(roundWon?player:foe)&&f.act==='idle'?ease((.97-roundEnd)/.38):0
 const upper=f.move==='sj',back=f.move==='ak'
 // Coil low, drive the pelvis first, then carry the fist past contact.
 const liftPunch=upper?(.57*ease((q-.58)/.42)+.43*ease((f.age-f.first)/3))*(1-clip.return27):0
 const load=upper?ease(q/.31)*(1-ease((q-.47)/.53)):0
 const uncoil=upper?ease((f.age/f.first-.39)/.73)*(1-ease((clip.recovery-.34)/.66)):0
 const turn27=upper?ease((f.age/f.first-.48)/.76)*(1-ease((clip.recovery-.45)/.55)):0
 const upperMix=upper?ease(q/.22)*(1-ease((clip.recovery-.55)/.45)):0
 const flight=Math.max(0,Math.min(1,(6.1-f.vy)/12.1))
 const airMove=f.air&&attacking&&f.move?.startsWith('w')
 const freeJump=f.air&&act==='idle'&&(f.flip||f.takeoff||f.chase)
 const jumping=freeJump||airMove
 const travel=Math.sign(f.vx)*dir
 const soar=jumping?ease(f.air/.42):0
 const coil27=freeJump&&f.flip?ease(flight/.09)*(1-ease((flight-.09)/.123)):0
 const gather=ease((flight-.165)/.24)*(1-ease((flight-.585)/.235))
 const tuck=f.flip&&f.air?gather:0
 const reachFloor=freeJump?ease((flight-.69)/.29):0
 const fireAir=airMove?clip.strike27:0
 const airSet=airMove?Math.min(1,soar+fireAir):0
 const fall=airMove&&['wu','wi'].includes(f.move)
 const landingTime=(elapsed-(f.touchTime??-9))/.242
 const compress=ground&&f.jumpLand?(.22+.78*ease(landingTime/.25))*(1-ease((landingTime-.31)/.69)):0
 f.roll=f.flip&&f.air?(f.rollStart||0)+(-f.flip*2*PI-(f.rollStart||0))*ease((flight-Math.max(.125,f.rollAt||0))/(.847-Math.max(.125,f.rollAt||0))):f.air&&f.move?.startsWith('w')?(f.releaseAngle||0)*(1-ease(q)):0
 g.rotation.order='ZXY';g.rotation.z+=f.roll
 const knocked=f.launched&&f.air?Math.min(1,f.air*1.6):0
 const tilt=-dir*.91*knocked
 g.rotation.z-=tilt
 const headHit=f.impact==='head'?hit:0,bodyHit=f.impact==='body'?hit:0,legHit=f.impact==='leg'?hit:0
 const drive=f.drive?sin(PI*Math.min(1,progress)):0
 const land=f.jumpLand?compress:Math.max(0,1-(elapsed-(f.touchTime??-9))/.135)
 let hipTwist=(ground?.25*beat+.34*run*beat:.46*step*sin(f.walk))+.54*j-.63*k-.24*wind
 if(response)hipTwist+=twistHit*(lowHit?.41:midHit?.25:.19)*weightHit
 hipTwist+=.27*tuck+.38*fireAir*(act==="kick"?1:-1)-.14*compress*(f.jumpDir||0)
 if(short26)hipTwist=(kneeStrike?-.44:arm26*.49)*hips26-(kneeStrike?-.24:arm26*.28)*load26
 if(upper)hipTwist=-.52*load+1.12*uncoil
 if(join)hipTwist+=(prev.hip-hipTwist)*join
 let y=.816-.15*legHit-.075*bodyHit-.108*land-.05*drive-.29*duck+rest*(swift?.038*breath:keeper?-.057:master?.03:0)+.012*breath+.026*Math.abs(sin(f.walk))*step-.118*dodge-.051*wind+.095*chamber-.055*guard-.56*down
 let x=sway+.115*drive-.086*headHit-.048*bodyHit-.038*snap+.082*j-.115*chamber-.065*wind-.077*hit
 if(response){
 x=sway-away*(midHit?.193:lowHit?.085:liftHit?.064:.126)*weightHit
 y=.816-.29*duck+(liftHit?.104:falling?-.232:lowHit?-.177:midHit?-.113:-.047)*weightHit
 }
 if(upper){
 const keepLow=(f===player?keys:other.keys).has('s')
 y=.81-.39*load+.117*uncoil-.245*duck*(1-upperMix)*(keepLow?1:0)
 x=-.118*load+.179*uncoil
 }
 if(groundedKick){
 // Transfer the hips over the base before extending the striking leg.
 const weight=back?-.335:sweep?.235:kneeStrike?.213:highKick?.36:.218
 x+=(weight-x)*k
 const level=sweep?.384:kneeStrike?.91:highKick?.924:f.move==='sk'?.596:f.move==='si'?.49:.804
 y+=(level-y)*k
 if(!kneeStrike){
 const ankleX=(back?-1:1)*((tech?tech[3]:1.3)-.274)/Math.abs(g.scale.x)
 const rise=(tech?tech[4]:1.18)/g.scale.y-(level-.05)
 const span=Math.sqrt(Math.max(.1,.953**2-rise*rise-.002))
 const origin=ankleX-Math.sign(ankleX)*span+.092*sin(hipTwist)
 x+=(origin-x)*k
 }
 }

 if(shift){x+=.17*shift;y-=.185*shift}

 if(ground){
 const sway=.013*sin(t*4.3+f.style)
 x=base[5]+sway+.052*speed+.074*run*speed+.121*stop-.048*guard
 y=base[1]+.014*breath+.012*sin(t*5.2)-.246*duck-.052*guard-.071*run-.086*Math.abs(stop)-.058*land+.032*Math.abs(beat)
 // Lower the hips to keep the support leg within its reach.
 if(gait)for(let i=0;i<2;i++){
 const a=gait.ankles[i],offset=(a.x-f.x)*dir/Math.abs(g.scale.x)
 const span=offset-x-(i?1:-1)*.092*sin(hipTwist)
 const bounded=Math.max(-.734,Math.min(.734,span))
 x+=span-bounded
 const ceiling=.123+a.h+Math.sqrt(Math.max(.12,.95**2-bounded**2-.01))
 y=Math.min(y,ceiling)
 }
 }
 if(blend){x+=(pose[0]-x)*blend;y+=(pose[1]-y)*blend}

 if(boxing26){
 x+=((elbow26?.182:rear26?.179:.105)-x)*drive26-.041*load26
 y+=((low26?.659:.808)-y)*drive26-.048*load26
 }
 if(kneeStrike){
 x+=(.223-x)*drive26
 y+=(.911-y)*drive26
 }
 if(freeJump){y+=.055*soar-.11*tuck-.044*reachFloor-.234*coil27;x+=.068*travel*soar-.091*coil27}
 if(airMove){x+=.102*fireAir;y+=.044*fireAir}
 if(compress){x+=.064*f.jumpDir*compress;y-=.154*compress}
 // Quaternion transitions can decompose into a nonzero X rotation.
 // Build the complete local target each frame, after takePose snapshots it.
 x+=.067*burst36+.05*brake36+.037*follow36
 y-=.084*Math.abs(burst36)+.061*Math.abs(brake36)+.056*turn36+.044*follow36
 body.rotation.set(0,0,0)
 if(artPose34&&act==='punch'){
 x+=((keeper?.23:.14)-x)*p;y+=((keeper?.685:.885)-y)*p
 }
 if(win34){x*=1-win34;y+=([.77,.835,.714,.86][f.style]-y)*win34}
 body.position.set(x,y,0);body.rotation.z=-.143-.13*j+.47*k+.52*hit+.32*dodge+.22*wind+1.53*down-.08*guard
 body.rotation.z+=.24*headHit-1.01*bodyHit-.64*legHit-.18*drive-.17*land
 body.rotation.z-=.17*duck+(f.running?.19*step:0)
 if(f.close)body.rotation.z-=.13*p
 if(f.move==='sk'||f.move==='si'||f.move==='ai')body.rotation.z+=.29*k
 if(sweep)body.rotation.z+=.41*k
 if(f.move==='ak')body.rotation.z+=.14*k
 if(f.move==='wi')body.rotation.z-=.36*k
 if(f.move==='wk'||f.move==='wi')body.rotation.z-=.19*k
 if(f.move==='aj')body.rotation.z+=.18*wind
 if(f.move==='sdj')body.rotation.z-=.13*j
 if(f.chase&&air)body.rotation.z-=.24*air
 if(f.move==='sj'||f.move==='asdk')body.rotation.z+=.24*p
 if(f.move==='du')body.rotation.z-=.32*p
 const spin=f.move==='sak'
 const yaw=back?PI*(ease((q-.18)/.82)+ease((clip.recovery-.13)/.84)):spin?2*PI*ease(u/.545):0
 g.rotation.y=dir*(yaw+PI*smooth(f.pivot||0))+(f.swivel||0)
 if(highKick)body.rotation.z+=.29*k
 if(kneeStrike)body.rotation.z-=.28*k
 if(back)body.rotation.z=-.143-.33*k-.23*chamber
 if(upper)body.rotation.z=-.15-.52*load+.32*liftPunch
 body.rotation.z-=.36*tuck
 body.rotation.z-=.44*(f.bow||0);body.rotation.z+=.21*recoil;body.rotation.y=(f.move==='j'&&f.reverseHand?.93*j:0)+.23*snap+(master?-.14:swift?.24:.065)-.36*j+.17*wind-.084*step*sin(f.walk)
body.rotation.y+=.32*step*sin(f.walk+.55)+.43*k-.42*wind+.91*liftPunch-.63*load
 const torque=f.move==='aj'?-.85*wind+.89*j:f.move==='ai'?1.04*k-.58*wind:f.move==='dk'?.6*k-.65*wind:0
 body.rotation.y+=torque
 if(highKick&&!back)body.rotation.y-=.13*k
 if(sweep)body.rotation.y-=1.55*sin(PI*Math.min(1,q))*chamber+1.66*k
 if(upper)body.rotation.y-=.64*liftPunch
 if(clip){
 const follow=sin(PI*Math.min(1,clip.recovery*2.7))
 body.rotation.z+=(pose[2]-body.rotation.z)*blend-.09*follow
 body.rotation.y+=(pose[3]-body.rotation.y)*blend+.13*follow
 }

 if(boxing26){
 body.rotation.y+=((rear26?.93:elbow26?-.89:-.65)-body.rotation.y)*drive26-arm26*.25*load26
 body.rotation.z+=((low26?-.39:elbow26?-.258:-.21)-body.rotation.z)*drive26
 }
 if(kneeStrike){
 body.rotation.y+=(-.59-body.rotation.y)*drive26
 body.rotation.z+=(.076-body.rotation.z)*drive26
 }
 if(upper){
 body.rotation.y=.05-.87*load+1.57*turn27
 body.rotation.z=-.143-.52*load+.285*uncoil
 }
 if(freeJump){
 body.rotation.z-=.37*coil27
 body.rotation.z+=.116*tuck-.21*travel*soar*(1-tuck)-.155*reachFloor
 body.rotation.y+=.39*tuck-.24*travel*soar
 }
 if(airMove){
 body.rotation.z+=(act==='punch'?(fall?-.69:-.47):fall?-.18:.43)*fireAir-body.rotation.z*fireAir
 body.rotation.y+=(act==='kick'?.42:-.49)*fireAir
 }
 body.rotation.z-=.105*compress
 if(response){
 body.rotation.z=-.143+away*(high?.42*snapHit+.18*weightHit:liftHit?.52*snapHit+.25*weightHit:midHit?-.49*weightHit:falling?-.56*weightHit:-.22*weightHit)
 body.rotation.y+=twistHit*(high?.49:midHit?.31:lowHit?-.24:.22)*snapHit
 }
 if(shift){body.rotation.z-=.73*shift;body.rotation.y+=.61*sin(progress*PI*2)*shift}
 if(ground){
 body.rotation.z=base[2]-.344*compress-.086*speed-.236*run*speed-.19*duck-.108*guard-.19*stop+.019*breath
 body.rotation.y=base[3]-.105*beat-.125*beat*run+.13*guard+.035*sin(t*3.7)
 }
 body.rotation.z+=-(burst36<0?.29:.19)*burst36+.115*brake36-.115*follow36
 body.rotation.y+=-.42*turn36+.18*burst36+(f.reverseHand?.18:-.18)*follow36
 head.rotation.x=0;head.rotation.y=-.54-.68*torque+.12*wind-.16*snap
 if(sweep)head.rotation.y+=1.02*k
 if(highKick&&!back)head.rotation.y-=.3*k
 head.rotation.z=.55*headHit-.24*bodyHit-body.rotation.z*.65+.12*hit-.09*guard-.04*breath
 g.position.x=f.x-(response?.slide||0)*(1-ease(f.age/5))
 g.position.z=f.depth||0
 if(join&&Math.abs(prev.turn)>.001&&!back&&!spin){
 const delta=prev.turn-g.rotation.y
 g.rotation.y+=join*Math.atan2(sin(delta),cos(delta))
 }
 if(tilt){g.position.x-=.85*sin(tilt);g.position.y+=.85*(1-cos(tilt))}
 if(f.roll){g.position.x+=.85*sin(f.roll);g.position.y+=.85*(1-cos(f.roll))}
 if(back){
 const anchor=-.085*(1-ease(q))*(1-ease((u-.55)/.45))
 g.position.x+=dir*anchor*(1-cos(yaw))
 g.position.z+=anchor*sin(yaw)
 head.rotation.y-=2.38*chamber
 }
 if(spin){
 const angle=g.rotation.y,pivot=-.35*dir
 g.position.x+=pivot*(1-cos(angle))-.18*sin(angle)
 g.position.z=pivot*sin(angle)+.18*(1-cos(angle))
 }
 if(f.turn&&!rising25){g.position.x+=.85*sin(f.turn);g.position.y+=.85*(1-cos(f.turn))}
 if(!rising25)g.position.y-=f.floorDrop||0
 const prone=rising25?0:f.lowPose||0,carry=f.carry||0,plant=act==='plant'?1-ease(u):0
 const reach=act==='shove'?1-ease(u):act==='reach'?sin(PI*u):0
 body.position.y-=(f.sink||0)+.16*plant
 body.rotation.z-=.21*(f.grab||0)+.25*(f.grab||0)*sin(Math.abs(f.swivel))+.26*plant+.24*reach
 body.rotation.z*=1-prone
 if(carry){
 body.rotation.z-=.36*carry
 body.rotation.y+=.34*carry
 }
 if(floor25){
 x=body.position.x=x*(1-weight25)-.09*flat25+.059*brace25
 body.position.y=body.position.y*(1-weight25)+.216*flat25+.392*brace25+.083*bounce25
 body.rotation.z=body.rotation.z*(1-weight25)+1.548*flat25-.39*brace25-.15*bounce25
 body.rotation.y=body.rotation.y*(1-weight25)+.29*brace25
 hipTwist=.29*brace25
 head.rotation.z=-.13*flat25-.22*bounce25+.21*brace25
 }
 if(plant)body.position.y-=.145*plant
 body.rotation.y+=.36*(f.grab||0)
 if(ground)head.rotation.y=-.51-body.rotation.y*.84
 head.rotation.z*=1-prone

 let seg=sash;for(let i=0;i<8;i++){seg=seg.children.at(-1);seg.rotation.z=(i===0?(left?.24:swift?.39:.89):0)+.125*sin(6*t-i*.69)+.025*step+.031*hit-.028*j-.039*k;seg.rotation.y=.04*sin(5*t-i*.67);seg.rotation.z+=(i===0?-1.61:0)*prone-seg.rotation.z*prone}
 if(weight25){
 let link=sash
 for(let i=0;i<8;i++){
 link=link.children.at(-1)
 link.rotation.z+=( (i===0?-.64*(1-stand25)-.19*brace25:0) - link.rotation.z)*weight25
 }
 }
 if(groundedKick)sash.rotation.z=-body.rotation.z*.38*chamber-.18*chamber
 else sash.rotation.z=0
 pony.rotation.z=.16*sin(t*5)+.39*j-.34*hit-.2*k
 flap.rotation.z=-.29+.17*breath-.43*chamber-.16*step
 if(!ground)body.rotation.z+=rest*(master?.118:swift?-.12:keeper?-.05:0)
 if(artPose34){
 body.rotation.z+=([.03,-.39,.31,.27][f.style]-body.rotation.z)*p
 body.rotation.y+=([.91,-.14,-1.41,.63][f.style]-body.rotation.y)*p
 }
 if(win34){
 body.rotation.z+=([-.45,-.04,-.22,0][f.style]-body.rotation.z)*win34
 body.rotation.y+=([-.35,-.88,-.54,-1.16][f.style]-body.rotation.y)*win34
 }
 // Preserve the authored lean across yaw angles beyond 90 degrees.
 let lean31=body.rotation.z
 if(join){
 lean31+=(prev.lean31-lean31)*join
 body.position.lerp(prev.root,join);x=body.position.x
 body.quaternion.slerp(prev.rotation,join)
 }
 // Counter-rotate the neck through the turn to keep sight of the opponent.
 if(highKick||sweep||upper){
 const look=back?2.54:upper?.37:-.73
 const target=new T.Quaternion().setFromEuler(new T.Euler(0,look,upper?.16:0,'ZYX'))
 const local=body.quaternion.clone().invert().multiply(target)
 head.quaternion.slerp(local,upper?liftPunch:chamber)
 }
 body.updateMatrix()
 const m=f.motion
 const upright=(1-weight25)*(1-prone)*(1-down)*(1-carry)*(1-tuck)
 const subdued=upper||sweep||back||f.grab?.48:1
 const strength=upright*subdued
 const inhale=.012*breath*rest*upright*(1-turn27)
 const chestPitch=(m.lean-.04*duck)*strength*(1-turn27)
 const chestYaw=(m.yaw+.045*breath*rest)*strength*(1-turn27)
 const bank=m.roll*strength*(1-turn27)
 bendTorso(hipTwist,chestPitch,chestYaw,bank,inhale,lean31)
 if(grapple?.b===f){
 f.torsoGrip=g.localToWorld(V(.055,.39-.205*smooth((grapple.t*60/32-.26)/.32),0).applyMatrix4(upperMatrix))
 }
 // Keep the gaze on the rival during footwork and tilt after launch.
 desired.copy(chest.quaternion).invert().multiply(head.quaternion)
 head.quaternion.slerp(desired,.81*upright)
 head.rotateZ((m.look-.09*guard-.058*step)*upright)
 head.rotateX(-bank*.24)
 if(response){
 head.rotation.z=away*((high||liftHit?.47:falling?-.36:midHit?-.19:-.1)*snapHit-.13*lagHit)
 head.rotation.y=twistHit*(high?.51:.21)*snapHit
 head.rotation.x=-twistHit*.13*weightHit
 }
 if(short26){
 head.rotation.y+=(-.48-body.rotation.y*.82-head.rotation.y)*drive26
 head.rotation.z+=(-.56*lean31-head.rotation.z)*drive26
 }
 if(upper){
 head.rotation.y=-.48+.65*load-.64*turn27
 head.rotation.z=.24*load-.068*turn27
 }
 if(freeJump)head.rotation.z+=.22*coil27-.38*tuck
 if(ground||attacking||response){
 const neck=head.quaternion.angleTo(identity21)
 const limit=back?2.36:sweep?1.99:1.55
 if(neck>limit)head.quaternion.slerp(identity21,1-limit/neck)
 }
 if(join)head.quaternion.slerp(prev.neck,join)
 if(turn36)head.rotateY(-.51*turn36)
 for(let a of sides){
 let s=a.s,front=s===-1
 const ankle=gait?.ankles[front?0:1]
 const lift=(ankle?.h||0)/.24
 let hip=V(x+s*.092*sin(hipTwist),body.position.y-.05,s*.092*cos(hipTwist)),foot=V(-s*(.419+broad*rest),.073,s*.18)
 if(ground){
 foot.x=ankle?(ankle.x-f.x)*dir/Math.abs(g.scale.x):-s*base[0]
 foot.y=.073+(ankle?.h||0)
 foot.z=s*(.157+.04*run)
 }
 if(pivot36){
 // Draw the trailing foot in, then replace the lead foot in the new stance.
 const phase36=1-pivot36
 const arc36=sin(PI*ease((phase36-(front?.36:0))/.64))**2
 foot.x=-s*base[0]*(1-.40*turn36)
 foot.y+=.138*arc36
 foot.z=s*(.157+.06*turn36)
 }
 if(front&&lowHit){
 foot.y+=.26*snapHit+.08*weightHit;foot.x-=away*(.36*snapHit+.1*weightHit)
 foot.z+=.13*twistHit*weightHit
 }else if(front&&!response){foot.y+=.24*legHit;foot.x-=.33*legHit}
 else foot.x-=.12*drive
 foot.y+=air*(front?.22:.32);foot.x*=1-.37*air
 if(f.chase&&!front)foot.lerp(V(-.35,.61,.19),air)
 if(front){foot.lerp(V(.083,.661,-.182),chamber);foot.lerp(V(tech?Math.min(.91,tech[3]-.46):swift?.747:.837,tech?tech[4]:swift?1.38:keeper?1.047:1.172,-.169),k)}
 else foot.x+=.056*chamber
 foot.x+=.57*down
 if(front&&f.move==='ai'){foot.z+=.66*sin(PI*u*1.85)*chamber;foot.y=Math.max(.086,foot.y-.24*wind)}
 if(front&&f.move==='sk')foot.x+=.052*k
 if(front&&f.move==='i'){foot.x+=.095*k;foot.y-=.042*k}
 if(front&&f.move==='k'&&!f.close)foot.y-=.045*k
 if(front&&f.move==='dk')foot.y+=.46*wind
 if(front&&f.move==='di'){foot.x-=.33*k;foot.y-=.35*k}
 if(front&&f.close){foot.lerp(V(.34,.62,-.13),k)}
 if(!front&&['sk','si','ai'].includes(f.move)){foot.x+=.23*chamber;foot.z+=.09*chamber}
 if(!front&&attacking){foot.x+=.12*wind+.072*snap;foot.y+=.046*snap}
 if(!front&&f.move==='adk'){foot.x+=.22*k;foot.y+=.19*k}
 if(back){
 if(front){foot.lerp(V(-.19,.67,-.11),chamber);foot.lerp(V(-1.06,1.35,-.1),k)}
 else foot.x+=.42*chamber
 }
 if(coil27)foot.lerp(V(-s*base[0],.073,s*.162),coil27)
 if(upper){
 foot.x=front?base[0]-.061*uncoil:-base[0]+.31*uncoil
 foot.y=.073+(front?.012:.108)*uncoil
 foot.z=s*(.166-.043*turn27)
 }
 foot.lerp(V(front?.43:-.12,front?.39:.18,s*.17),knocked)
 foot.lerp(V(front?.15:-.27,front?.66:.51,s*.155),tuck)
 foot.lerp(V(front?.28:-.24,.073+(front?.095:0)*sin(Math.abs(f.swivel)),s*.16),f.grab||0)
 foot.lerp(V(front?.44:.03,front?.33:.075,s*.15),carry)
 foot.lerp(V(-.098,front?.12:.025,s*.15),prone)
 if(floor25){
 const sweepLift=trip25?sin(PI*Math.min(1,u/.39)):0
 const pull=ease((recover25-(front?.19:.33))/.34)
 const footGoal=V((front?.65:.75)*(1-pull)+(front?.42:-.25)*pull,
 .085+.13*bounce25+(front?.52:.32)*sweepLift+.08*sin(PI*pull),s*.17)
 foot.lerp(footGoal,weight25)
 }
 if(plant)foot.lerp(V(front?.32:-.29,.073,s*.16),plant)
 if(groundedKick&&!front&&!kneeStrike){
 const settle=ease(q/.49)*(1-ease((clip.recovery-.13)/.8))
 const start=f.origin??f.x
 const base=back?.249:highKick?.18:sweep?-.17:kneeStrike?.19:-.162
 const planted=V(start+dir*base,.073*g.scale.y,.125)
 foot.lerp(g.worldToLocal(planted),settle)
 foot.y+=.11*sin(PI*settle)
 }
 if(front&&act==='kick'&&!kneeStrike){
 // The ankle stops just short of the end of the hit zone.
 const reach=(tech?tech[3]:1.3)-.19
 const target=V((back?-1:1)*(reach-.084)/Math.abs(g.scale.x),(tech?tech[4]:1.18)/g.scale.y,-.11)
 foot.lerp(target,k)
 
 if(sweep)foot.z+=.41*sin(PI*Math.min(1,q))*chamber
 }
 if(front&&blend&&act==='kick')foot.lerp(V(pose[4],pose[5],pose[6]),blend)
 if(front&&axe&&q<1)foot.lerp(V(.38,1.724,-.14),ease((q-.26)/.34)*(1-ease((q-.715)/.285)))
 if(freeJump){
 const trailing=travel<0?front:!front
 const open=V(trailing?(front?.55:-.58):(front?.29:-.27),trailing?.43:.31,s*.18)
 open.lerp(V(front?.19:-.09,front?.72:.57,s*.22),tuck)
 open.lerp(V(front?base[0]:-base[0],.073+(trailing?.10:0)*(1-reachFloor),s*.15),reachFloor)
 foot.lerp(open,Math.max(soar,reachFloor))
 }
 if(airMove){
 const chambered=front?V(.16,.71,-.19):V(-.49,.53,.21)
 if(front&&act==='kick')chambered.lerp(V((tech[3]-.274)/Math.abs(g.scale.x),tech[4]/g.scale.y,-.11),fireAir)
 else chambered.lerp(front?V(.23,.47,-.22):V(fall?-.66:-.52,fall?.69:.47,.19),fireAir)
 foot.lerp(chambered,airSet)
 }
 if(groundedKick&&!front&&foot.y<.09){
 const span=foot.clone().sub(hip),limit=Math.sqrt(Math.max(.002,.957**2-span.y**2))
 const flat=Math.hypot(span.x,span.z)
 if(flat>limit){foot.x=hip.x+span.x*limit/flat;foot.z=hip.z+span.z*limit/flat}
 }
 if(shift)foot.lerp(front?V(.58,.08,-.13):V(-.49,.12,.17),shift)
 if(clip&&f.feet&&f.feet.dir===dir&&!f.air){
 const a=f.feet.ankles[front?0:1]
 const hold=act==='punch'&&!upper&&!f.drive&&Math.abs(f.x-f.feet.root)<.15
 const factor=hold?1-ease((clip.recovery-.25)/.75):1-ease(q/.68)
 foot.x+=((a.x-f.x)*dir/Math.abs(g.scale.x)-foot.x)*factor
 foot.y+=(.073+a.h*(1-ease(q)) -foot.y)*factor
 }
 if(kneeStrike&&!front){
 // Step under the pelvis, then lock the support foot during contact.
 const shift26=ease(q/.77)*(1-ease(clip.recovery/.93))
 const stance26=f.origin-dir*base[0]*Math.abs(g.scale.x)
 const goal26=f.origin+dir*((tech?.[5]||0)+(f.drive||0)-.018)
 foot.x=((stance26+(goal26-stance26)*shift26)-f.x)*dir/Math.abs(g.scale.x)
 foot.y=.073+.079*sin(PI*shift26)
 foot.z=.14
 }
 const old=limb?.[front?0:1]
 if(footJoin&&!(act==='punch'&&f.feet&&!upper&&!f.drive&&prev.act==='idle'&&!f.air)){
 const raised=Math.max(0,old.ankle.y-.12)
 foot.lerp(old.ankle,footJoin)
 if(raised>.16)foot.y+=Math.min(.11,raised*.22)*4*footJoin*(1-footJoin)
 }
 if(weight25||carry||jumping||front&&act==='kick')foot.copy(foot.clone().sub(hip).clampLength(0,.957).add(hip))
 const kneeDir=V(.87,front?1.13:.08,s*(front?.19:1.28))
 kneeDir.lerp(V(front?.54:.04,1.52,s*.26),weight25)
 let knee=hinge(hip,foot,.479,kneeDir)
 if(front&&kneeStrike){
 const height26=(f.close?.98:.96)/g.scale.y
 const aim26=V(0,height26-hip.y,-.035)
 aim26.x=Math.sqrt(Math.max(.04,.479**2-aim26.y**2-aim26.z**2))
 const thigh26=knee.clone().sub(hip).lerp(aim26,drive26).setLength(.479)
 const shin26=foot.clone().sub(knee).lerp(V(-.34,-.336,.026),drive26).setLength(.479)
 knee.copy(hip).add(thigh26);foot.copy(knee).add(shin26)
 }
 if(footJoin){
 const mid=hip.clone().lerp(foot,.5),axis=foot.clone().sub(hip).normalize()
 const bend=knee.clone().lerp(old.knee,footJoin*.76).sub(mid)
 bend.addScaledVector(axis,-bend.dot(axis))
 // Evaluate the bend radius before overwriting the joint.
 const bendRadius=knee.distanceTo(mid)
 if(bend.lengthSq()>.00001)knee.copy(mid).add(bend.setLength(bendRadius))
 }
 a.sole.copy(foot)
 a.knee.position.copy(knee)
 a.foot.position.copy(foot);a.foot.rotation.set(0,0,0,'YXZ');a.foot.rotation.z=front?1.12*k-.43*chamber*(1-k):.14*lift
 if(kneeStrike&&front)a.foot.rotation.z-=1.64*drive26
 if(weight25)a.foot.rotation.z=1.16*flat25
 const cycle30=gait?.swing?.i===(front?0:1)?gait.swing.tick/gait.swing.frames:0
 const rolling30=sin(PI*cycle30)*Math.abs(speed)
 if(ground)a.foot.rotation.z=rolling30*(-.32+.54*cycle30)*Math.sign(gait?.side||1)
 const heel30=ground&&!front?(swift?.158:keeper?.048:master?.065:.105)*(1+.31*breath)*(1-Math.min(1,Math.abs(speed)))*rest:0
 a.foot.rotation.z-=heel30
 if(groundedKick&&!front)a.foot.rotation.z=-.16*chamber
 a.foot.rotation.y=ground?(front?.11:-.43)*(1-run):front?0:(back?-1.24:highKick?1.32:.51)*chamber
 if(back&&front){a.foot.rotation.z+=.54*k;a.foot.position.x-=.024*k;foot.x=a.foot.position.x;a.sole.copy(foot)}
 if(jumping)a.foot.rotation.z=front&&act==='kick'?(fall?.48:1.04)*fireAir:-.53*soar+.25*tuck
 if(upper){
 a.foot.rotation.y+=(front?.57:1.04)*uncoil
 a.foot.rotation.z-=(front?.03:.61)*uncoil
 }
 if(footJoin)a.foot.quaternion.slerp(old.toe,footJoin)
 if(pivot36)a.foot.rotation.y+=turn36*(front?-.46:.4)
 const targetCurl32=ground?heel30+.26*rolling30*(1-cycle30):upper&&!front?.38*uncoil:jumping?-.103*soar:front&&k?.16*k:.09*chamber
 const curl30=footJoin?targetCurl32+(old.curl32-targetCurl32)*footJoin:targetCurl32
 a.curl32=curl30
 a.foot.userData.flex(curl30,!f.air&&!f.turn&&!f.grab&&!down&&!weight25,ground&&!front?(1-footJoin)*(1-Math.min(1,lift*4)):0)
 // Re-solve the planted knee after heel roll, keeping its bend plane.
 if(a.foot.position.distanceToSquared(foot)>1e-10){
 const pole32=knee.clone().sub(hip.clone().lerp(foot,.5))
 foot.copy(a.foot.position);a.sole.copy(foot)
 if(pole32.lengthSq()>.000001&&!(kneeStrike&&front)){
 knee.copy(hinge(hip,foot,.479,pole32))
 a.knee.position.copy(knee)
 }
 }
 a.contact37()
 a.trousers(hip,knee,foot,!shown||shown.round!==f.motion||shown.dir!==dir,delta)
 a.cuff(knee,foot)
 const working=front!==!!(rear26||upper)
 const reachArm=(working?.041:-.037)*j
 const protract32=(working?1:-.55)*(.026*j+.018*guard)
 const shrug=.048*guard+.024*step+.035*headHit+(working?.044*j:0)
 let shoulder=V((front?.129:-.072)+reachArm,.491+shrug,s*(.216-.35*protract32)).applyMatrix4(upperMatrix)
 shoulder.x+=protract32
 let fist=V(front?.502:.315,front?.646+.018*breath:.411,s*.133)
 if(!left)fist.lerp(front?(master?V(.635,.694,-.1):swift?V(.391,.717,-.165):V(.466,.495,-.16)):(master?V(.261,.282,.155):swift?V(.245,.6,.145):V(.339,.495,.148)),rest)
 fist.lerp(V(.295,.772,s*.12),guard);fist.lerp(V(.17,.34,s*.17),wind)
 fist.lerp(V(front?.79:.192,front?.68:.41,s*.12),j)
 fist.lerp(V(front?.451:.295,front?.63:.6,s*.17),chamber)
 fist.lerp(V(.12,.06,s*.25),down)
 fist.lerp(V(.19,.012,s*.238),f.bow||0);fist.lerp(V(.42,.85,s*.16),f.grab||0);if(f.move==='ak')fist.lerp(V(.1,.47,s*.25),k)
 if(f.move==='ai'&&!front)fist.lerp(V(-.06,-.31,.2),k)
 fist.applyMatrix4(upperMatrix)
 if(tech&&front&&j){let limit=Math.min(1.02,tech[3]-.1);fist.lerp(V(limit,tech[4],-.125),j)
 let ray=fist.clone().sub(shoulder);if(ray.length()>.73)fist.copy(shoulder).add(ray.setLength(.73))}
 if(tech&&!front&&j){
 if(f.move==='sdsj')fist.lerp(V(.61,1.18,.11),j)
 if(f.move==='sdj')fist.lerp(V(.36,1.12,.19),j)
 }
 if(f.move==='sj'&&front)fist.y-=.22*wind
 if(f.move==='aj'&&front){
 fist.lerp(V(-.06,1.31,.24),wind)
 fist.z+=.21*sin(j*PI)
 }
 if(f.move==='j'&&f.reverseHand){
 if(front)fist.lerp(V(.43,1.31,-.18),j)
 else fist.lerp(V(.851,1.47,.085),j)
 }

 if(highKick&&!back)fist.lerp(front?V(.53,1.43,-.15):V(-.42,1.02,.18),k)
 if(sweep)fist.lerp(front?V(.53,.71,-.18):V(-.45,.085,.19),k)

 if(back)fist.lerp(V(front?.71:.33,front?1.14:1.55,s*.23),chamber)
 fist.lerp(V(.38,1.18,s*.182),tuck)
 fist.x+=s*.16*step*sin(f.walk)*rest
 fist.lerp(V(front?.57:-.32,front?1.54:1.04,s*.23),knocked)
 if(response){
 // Let the hands trail the shoulders, then return to the guard.
 const out=s*twistHit>0
 const goal=midHit?V(front?.17:.09,.85+front*.09,s*.16):
 lowHit?V(front?.54:-.34,front?1.32:1.04,s*.35):
 falling?V(front?.51:.18,.74,s*.23):
 liftHit?V(front?.44:-.49,.96,s*.37):
 V(out?-.54:.36,out?1.04:1.23,s*.39)
 fist.lerp(goal,Math.min(1,.41*snapHit+.83*lagHit))
 }else{
 fist.lerp(V(.29,.83,s*.135),bodyHit)
 fist.lerp(V(front?.25:-.32,front?1.02:1.04,s*.23),headHit)}
 if(f.grip){
 const goal=g.worldToLocal(f.grip.clone().add(V(0,front?.073:-.078,s*.088)))
 const reach25=goal.distanceTo(shoulder)
 if(reach25>.54)goal.lerp(shoulder,Math.min(.136,reach25-.54)/reach25)
 const ray=goal.sub(shoulder).clampLength(0,.71)
 fist.lerp(ray.add(shoulder),f.handLock)
 }
 fist.lerp(V(.92,1.22+s*.08,s*.13),reach)
 fist.lerp(front?V(.58,1.32,-.18):V(-.38,1.02,.29),carry)
 fist.lerp(V(-.088,.69,s*.31),prone)
 if(floor25){
 const hand25=V(front?.05:-.83,.103+.14*bounce25,s*.31)
 hand25.lerp(front?V(.61,.74,-.21):V(-.24,.088,.26),sit25)
 fist.lerp(hand25,weight25)
 }
 if(plant)fist.lerp(front?V(.62,.67,-.18):V(.26,1.04,.21),plant)
 if(clip){
 const striking=act==='punch'&&(front!==(clip.key==='cross'))
 if(striking)fist.lerp(V(pose[4],pose[5],pose[6]),blend)
 else if(!sweep&&!back){
 const counter=V(front?.43:.29,front?.66:.69,s*.17).applyMatrix4(upperMatrix)
 if(act==='kick'&&!front){counter.x-=.33*blend;counter.y-=.14*blend}
 fist.lerp(counter,.84*blend)
 }
 }
 if(ground){
 const extension=front?base[4]:master?.28:.251
 const height=front?(keeper?.59:.652):(master?.385:.592)
 const hand=V(extension+.023*breath,height+.014*breath,s*.16)
 if(keeper){hand.x+=front?-.038:.034;hand.y+=front?.04:.114}
 if(swift){hand.y+=front?-.134:.061;hand.x+=front?.087:-.024}
 if(master){hand.y+=front?.074:-.083;hand.x+=front?.033:-.048}
 hand.y+=sin(t*(swift?6:3)+s)*(.011+step*.013)
 hand.x+=s*.063*beat+s*.27*beat*run
 hand.y-=.151*run+.061*Math.abs(beat)
 hand.lerp(V(front?.32:.256,.713+s*.04,s*.126),guard)
 fist.copy(hand.applyMatrix4(upperMatrix))
 }
 if(burst36||turn36){
 const close36=Math.min(1,Math.abs(burst36)+turn36)
 const frame36=V(front?.32:.235,front?.665:.60,s*.16).applyMatrix4(upperMatrix)
 fist.lerp(frame36,close36*.85)
 }
 if(ground&&guard){
 const anchor=head.getWorldPosition(tmp)
 g.worldToLocal(anchor)
 fist.lerp(V(anchor.x+(front?.295:.148),anchor.y-(front?.035:.09),s*.153),guard)
 }
 if(shift)fist.lerp(front?V(.73,.97,-.11):V(-.35,.76,.14),shift)

 if(working&&j&&!upper&&!f.close&&['j','u','dj','su','ddj'].includes(f.move)){
 const ray=fist.clone().sub(shoulder)
 if(ray.length()<.676)fist.lerp(ray.setLength(.676).add(shoulder),j*(1-blend))
 }
 if(freeJump){
 const open=front?V(.46,1.66,-.24):V(-.46,1.06,.31)
 open.lerp(V(front?.47:.26,front?1.03:.91,s*.26),tuck)
 open.lerp(V(front?.54:-.23,1.18,s*.4),reachFloor)
 fist.lerp(open,Math.max(soar,reachFloor))
 }
 if(airMove){
 const target=front?V(.41,1.45,-.18):V(-.45,1.1,.36)
 if(act==='punch'&&front)target.lerp(V((tech[3]-.19)/Math.abs(g.scale.x),tech[4]/g.scale.y,-.13),fireAir)
 if(act==='punch'&&!front)target.lerp(V(-.2,1.6,.24),fireAir)
 fist.lerp(target,airSet)
 }
 if(upper){
 const target27=front?V(.46-.34*turn27,1.28-.395*load,-.199):
 V(.093+.50*liftPunch+.377*sin(PI*liftPunch),.412+1.612*liftPunch,.153-.203*turn27)
 fist.lerp(target27,upperMix)
 }
 if(coil27)fist.lerp(front?V(.37,.99,-.21):V(-.52,.68,.26),coil27)
 if(compress)fist.lerp(front?V(.51,1.09,-.25):V(-.23,.99,.32),compress*.84)
 if(short26){
 const guard26=V(.47,low26?1.265:1.38,s*.183)
 if(kneeStrike)fist.lerp(front?V(.58,1.44,-.16):V(.28,1.28,.19),drive26)
 else if(!working)fist.lerp(guard26,Math.min(1,drive26+load26))
 else {
 fist.lerp(V(.223,low26?1.06:1.419,s*.246),load26)
 if(!elbow26)fist.lerp(V((tech[3]-.177)/Math.abs(g.scale.x),tech[4]/g.scale.y,s*.085),drive26)
 }
 }
 if(artPose34&&act==='punch'){
 const hand34=keeper?V(.86,1.06+s*.061,s*.125):front?V(.94,1.37,-.1):V(.15,1.17,.23)
 fist.lerp(hand34,p)
 }
 if(win34){
 const salute=left?V(.45,1.17,s*.072):keeper?V(.14,1.39,-s*.2):swift?(front?V(.68,1.36,-.16):V(.24,.91,.2)):(front?V(.17,1.9,-.26):V(.24,1.07,.13))
 fist.lerp(salute,win34)
 }
 if(attacking||freeJump||compress||weight25||carry||plant||prone||win34)fist.copy(fist.clone().sub(shoulder).clampLength(0,.72).add(shoulder))
 if(join){
 shoulder.lerp(old.shoulder,join)
 fist.lerp(old.wrist,join)
 }
 // Fold the forearm across the chest so the elbow leads the falling strike.
 const dropArm=front&&f.move==='wu'?fireAir:0
 if(dropArm)fist.lerp(shoulder.clone().add(V(-.033,-.157,-.13)),dropArm)
 const poleArm=V(-.43,-1,s*.31)
 if(weight25)poleArm.lerp(V(-.37,.56,s*1.03),weight25)
 if(dropArm)poleArm.lerp(V(1.05,.48,-.17),dropArm)
 // Transport the last bend plane through an ambiguous, nearly collinear pose.
 const reset29=!shown||shown.round!==f.motion||shown.dir!==dir
 const axis29=fist.clone().sub(shoulder).normalize()
 poleArm.addScaledVector(axis29,-poleArm.dot(axis29))
 const strength29=poleArm.length()
 if(!reset29&&a.bend29){
 const old=a.bend29.clone().addScaledVector(axis29,-a.bend29.dot(axis29))
 if(old.lengthSq()>.0001){
 old.normalize()
 if(strength29<.04)poleArm.copy(old)
 else{
 poleArm.normalize()
 const twist=Math.atan2(axis29.dot(old.clone().cross(poleArm)),old.dot(poleArm))
 // Near a tightly folded arm, the same wrist motion can spin the
 // bend plane through a large angle. Bound roll, never strike travel.
 const reach29=fist.distanceTo(shoulder)
 const limit=Math.min(PI,delta*(attacking||hit||carry||prone?19+39*ease((reach29-.135)/.29):21))
 poleArm.copy(old).applyAxisAngle(axis29,Math.max(-limit,Math.min(limit,twist))*ease(strength29/.19))
 }
 }
 }
 if(poleArm.lengthSq()<.0001)poleArm.set(0,0,s)
 a.bend29=poleArm.clone().normalize()
 let elbow=hinge(shoulder,fist,.34,poleArm)
 if(working&&elbow26){
 // Drive the point of the elbow to head height. Fold the wrist across the chin.
 const goal26=V(.82/Math.abs(g.scale.x),1.41/g.scale.y,s*.098).sub(shoulder).setLength(.34)
 const fore26=fist.clone().sub(elbow).lerp(V(-.211,.067,-s*.237),drive26).setLength(.34)
 elbow.sub(shoulder).lerp(goal26,drive26).setLength(.34).add(shoulder)
 fist.copy(elbow).add(fore26)
 }
 if(join){
 const mid=shoulder.clone().lerp(fist,.5),axis=fist.clone().sub(shoulder).normalize()
 const bend=elbow.clone().lerp(old.elbow,join*.82).sub(mid)
 bend.addScaledVector(axis,-bend.dot(axis))
 // Evaluate the bend radius before overwriting the joint.
 const bendRadius=elbow.distanceTo(mid)
 if(bend.lengthSq()>.00001)elbow.copy(mid).add(bend.setLength(bendRadius))
 }
 a.shoulder.position.copy(shoulder);a.elbow.position.copy(elbow)
 a.sleeve(shoulder,elbow)
 const basis29=a.arm(shoulder,elbow,fist,reset29,delta)
 a.fist.position.copy(fist)
 const open29=front&&!swift&&!keeper?Math.max(ground?.84*(1-guard):0,tech?.[6]?j:0,carry*.72,weight25*.63):weight25*.43
 const palm34=f.move==='flarej'&&front
 const punch33=!palm34&&act==='punch'&&working&&f.move!=='sdsj'
 const drive33=punch33?ease(q/.79)*(1-ease(((clip?.recovery??u)-.24)/.76)):0
 a.articulate(basis29,palm34?.94:punch33?0:win34&&(front&&!keeper)?.83:open29,reset29,delta,drive33)
 if(palm34&&p>0){
 // Rotate about the wrapped wrist so the palm leads the rising strike.
 const pivot34=V(0,-.061,0).applyQuaternion(a.fist.quaternion)
 const palmQ34=new T.Quaternion().setFromAxisAngle(V(0,1,0),-PI/2)
 a.fist.quaternion.slerp(palmQ34,p)
 a.fist.position.add(pivot34).sub(V(0,-.061,0).applyQuaternion(a.fist.quaternion))
 }
 if(upper?!front:front){f.tip=f.tip||V(0,0,0);f.tip.copy(upper||act==='punch'?fist:foot)}

 }
 shown={lean31,round:f.motion,serial:f.serial,dir:f.dir,act,hip:hipTwist,live:!grapple&&finish<0&&!f.turn}
 }};return f}
const stages=[
 ['Vermilion Bridge','The Keeper',100,'Hold guard to block. Tap it just before impact to parry.'],
 ['Bamboo Pass','The Swift',108,'Watch for a second punch. A parry leaves time for a kick.'],
 ['Moon Gate','Master En',154,'At half health, En quickens his pace. Backstep or parry his heavy kick.'],
 ['Death Valley','Shadow',136,'Watch your shadow’s signature and punish its recovery.']]
let stage=0,parries=0,elapsed=0,phase=false,muted=false,cueTime=0,chain=0
const names=['Ren','The Keeper','The Swift','Master En']
const styles=['Counter striker','Heavy hands','Fast footwork','Long kicks']
const arts34=[
 {id:'flarej',name:'Ember Palm',effect:'Launcher',stats:[21,.43,1.18,1.32,.32,30,4.85],frames:[7,4,11],color:0xff6a32,walk:1,link:'ju'},
 {id:'gatej',name:'Gate Breaker',effect:'Pushback',stats:[24,.49,1.1,1.06,.43,30],frames:[10,4,13],color:0xffc15d,walk:.94,link:'uu'},
 {id:'tidek',name:'Tidal Sweep',effect:'Low knockdown',stats:[16,.36,1.38,.29,.26,30],frames:[7,3,10],color:0x42ffdb,walk:1.10,link:'ij'},
 {id:'sunk',name:'Sunfall Heel',effect:'Overhead',stats:[22,.55,1.47,1.31,.18,30],frames:[12,4,12],color:0xffde76,walk:.98,link:'ku'}
]
const art34=f=>arts34[f.style]
const isArt34=f=>f.move===art34(f).id
let game='Training',pick=0,target=1,arenaByMode={Training:0,Versus:3},dummy=0,record=0,history=[],mapSide=0
const versus=()=>game==='Versus',practice=()=>game==='Training',cpu=()=>game==='Arcade'
const rightMap={KeyN:'x',KeyJ:'d',KeyL:'a',KeyK:'s',KeyI:'w',KeyR:'j',KeyF:'u',KeyY:'k',KeyH:'i',KeyG:'l',KeyB:'f',KeyT:' '}
const leftMap={KeyX:'x',ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d',KeyQ:'j',KeyA:'u',KeyE:'k',KeyD:'i',KeyS:'l',Space:'f',KeyW:' '}
const leftLabels={x:'X',j:'Q',u:'A',k:'E',i:'D',l:'S',f:'Space',a:'←',d:'→',w:'↑',s:'↓',' ':'W',escape:'Esc'}
const rightLabels={x:'N',j:'R',u:'F',k:'Y',i:'H',l:'G',f:'B',a:'L',d:'J',w:'I',s:'K',' ':'T'}
function label(k){
 const f=versus()&&mapSide?foe:player
 if(mode!=='intro'&&f)k=localKey(f,k)
 return (versus()&&mapSide?rightLabels:leftLabels)[k]
}
function capacity(){return cpu()?stages[stage][2]:100}
let selecting=0
function faceAt(id,n){$(id).style.backgroundPosition=(n%2?'100%':'0%')+' '+(n>1?'100%':'0%')}
function paintRoster(){
 const intro=mode==='intro',op=cpu()?(stage===3?pick:stage+1):target
 $('menu').classList[intro?'add':'remove']('select')
 $('selectArt').hidden=!intro
 faceAt('badgeA',pick);faceAt('badgeB',op)
 if(!intro)return
 faceAt('faceA',pick);faceAt('faceB',op)
 $('opLabel').textContent=cpu()?'CPU':versus()?'PLAYER 2':'TRAINING DUMMY'
 $('artA').textContent='X  ·  '+arts34[pick].name
 $('artB').textContent=(versus()?'N  ·  ':'')+arts34[op].name
 $('two').textContent=cpu()&&stage===3?'Shadow':names[op];$('role2').textContent=styles[op]
 $('opSelect').hidden=false
 $('two').disabled=cpu()
 mapUI30()
 $('selectHint').textContent=cpu()?'SELECT FIGHTER':selecting?versus()?'SELECT PLAYER 2':'SELECT DUMMY':'SELECT PLAYER 1'
 for(let i=0;i<4;i++){
 faceAt('card'+i,i)
 let a=pick===i,b=op===i
 $('card'+i).className='face'+(a||b?' chosen':'')+(a?' red':b?' blue':'')
 $('token'+i).textContent=[a?'P1':'',b?cpu()?'CPU':versus()?'P2':'CPU':''].filter(Boolean).join(' / ')
 }
 $('one').classList[!cpu()&&!selecting?'add':'remove']('active')
 $('two').classList[!cpu()&&selecting?'add':'remove']('active')
}
function choose(n){
 if(selecting&&!cpu())target=n;else pick=n
 if(!cpu())selecting=1-selecting
 lobby()
}
function rosterKey(e){
 if(mode!=='intro'||menuMode)return false
 if(e.code==='KeyA'||e.code==='KeyD'){cycle('one',e.code==='KeyA'?-1:1);return true}
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){cycle(cpu()?'one':'two',e.code==='ArrowLeft'?-1:1);return true}
 if(e.code==='KeyV'&&!cpu()){cycle('venue',1);return true}
 if(e.code==='KeyC'){game=game==='Arcade'?'Versus':game==='Versus'?'Training':'Arcade';selecting=0;lobby();return true}
 return false
}
const speeds=[1,1.25,1.5,1.75,2]
let rate=1
try{const stored=Number(localStorage.getItem('kage.speed.30'));if(speeds.includes(stored))rate=stored}catch{}
function paceUI(){
 $('pace').textContent='Speed '+rate+'×'
 $('slower').disabled=rate===1;$('faster').disabled=rate===2
 $('speedPanel').classList[mode==='play'?'add':'remove']('live')
 $('speedPanel').classList[practice()&&mode==='play'?'add':'remove']('train')
 $('speedPanel').hidden=!!menuMode
}
function changeRate(d){
 rate=speeds[Math.max(0,Math.min(speeds.length-1,speeds.indexOf(rate)+d))]
 paceUI()
 try{localStorage.setItem('kage.speed.30',rate)}catch{}
}
$('slower').onclick=()=>changeRate(-1);$('faster').onclick=()=>changeRate(1)
function redraw(){
 paceUI()
 $('pickers').hidden=mode!=='intro'
 $('sideB').hidden=$('mapSwitch').hidden=$('p2HUD').hidden=!versus()

 $('practice').hidden=!practice()||mode!=='play'
 $('home').hidden=mode==='intro'
 $('p1').textContent=names[pick]
 $('one').textContent=names[pick]
 $('two').textContent=names[target]
 $('role').textContent=styles[pick]
 $('role2').textContent=styles[target]
 $('opLabel').textContent=versus()?'P2':'Dummy'
 $('opSelect').hidden=cpu()
 for(let name of ['Training','Arcade','Versus'])$(name).classList[name===game?'add':'remove']('selected')
 for(let [k,node] of Object.entries(caps))node.textContent=leftLabels[k]
 $('manualHeading').textContent=versus()?'Player '+(mapSide+1):names[pick]
 $('mapSwitch').textContent=mapSide?'Show P1':'Show P2'
 $('tips').textContent='Tap '+label(' ')+' without forward just before impact. On Clean evade, tap '+label('j')+' or '+label('u')+' to strike back. Hold guard after a hit to recover early. Back + guard after blocking pushes away for 20 focus. '+(practice()?'T shows hit zones. B changes the dummy. R resets.':label('l')+' guards, '+label('f')+' throws.')
 $('instructions').textContent=label('s')+' + '+label('j')+' uppercut. Hold '+label('a')+' + '+label('k')+' for a back kick, '+label('a')+' + '+label('i')+' to sweep, '+label('s')+' + '+label('k')+' for a down kick. After launching, tap '+label('w')+' then '+label('k')+' to chase. Run with forward + '+label(' ')+', then strike. Back kick near a wall to bounce.'
 makeList();paintRoster()
}
function lobby(){
 mode='intro';menuMode='';finish=-1;roundEnd=0;ending=grapple=null;mapSide=0
 stage=cpu()?savedStage:arenaByMode[game];wins=losses=0;reset(); show('intro')
 $('chapter').textContent='Karateka   /   '+game
 $('title').textContent='Karateka'
 $('note').textContent=cpu()?'A / D   Fighter     ·     C   Mode     ·     Enter   Fight':'A / D   P1     ·     ← / →   Opponent     ·     V   Arena     ·     C   Mode'
 $('start').textContent=cpu()&&stage?'Continue ▸':practice()?'Train ▸':'Fight ▸'
 $('restart').hidden=!cpu()||!stage
 if(audio)volume()
}
function cycle(key,delta){
 if(key==='one')pick=(pick+delta+4)%4
 else if(key==='two')target=(target+delta+4)%4
 else if(!cpu())arenaByMode[game]=(arenaByMode[game]+delta+4)%4
 lobby()
}
function mapUI30(){
 for(let i=0;i<4;i++){
 $('arena'+i).disabled=cpu()
 for(const prefix of ['arena','trainMap']){
 const node=$(prefix+i)
 node.dataset.selected=String(stage===i)
 node.setAttribute('aria-pressed',String(stage===i))
 }
 }
}
function terrain30(){
 bridge.visible=stage===0;terrace.visible=stage===1||stage===2;valley35.visible=stage===3
 $('arenaName35').textContent=stages[stage][0]
 $('stage').dataset.duel=String(stage)
 for(const m of leaves){
 m.material=stage===3?ash35:mats[stage===1?0xc4823c:0xe42d0b]
 if(stage===3)m.scale.set(.018,.006,.007);else m.scale.set(.055,.013,.032)
 }
 mapUI30()
}
function changeArena30(index){
 if(mode!=='play'||!practice()||menuMode)return
 arenaByMode.Training=stage=index;terrain30()
 if(windFilter)windFilter.frequency.setTargetAtTime([410,1250,235,635][stage],audio.currentTime,.34)
}
function trainDisplay(){
 $('dummy').textContent='B · '+['Idle','Block','Counter'][dummy]
 $('trace').textContent=history.join('  ')||'Input history'
 $('best').textContent='Best   '+record+' hits'
}
function trainingReset(){if(!practice()||mode!=='play')return;newRound();trainDisplay()}
function changeDummy(){if(!practice()||mode!=='play')return;dummy=(dummy+1)%3;trainingReset()}
function bindUI(){
 $('zonesBtn').onclick=()=>press('t')
 for(let n of ['Training','Arcade','Versus'])$(n).onclick=()=>{game=n;selecting=0;lobby()}
 for(let i=0;i<4;i++)$('card'+i).onclick=()=>choose(i)
 $('one').onclick=()=>{selecting=0;paintRoster()}
 $('two').onclick=()=>{if(!cpu()){selecting=1;paintRoster()}}
 for(let i=0;i<4;i++){
 $('arena'+i).onclick=()=>{if(!cpu()){arenaByMode[game]=i;lobby()}}
 $('trainMap'+i).onclick=()=>changeArena30(i)
 }
 $('home').onclick=lobby;$('dummy').onclick=changeDummy;$('refresh').onclick=trainingReset
 $('mapSwitch').onclick=()=>{mapSide=1-mapSide;redraw()}
 $('restart').onclick=()=>{stage=savedStage=0;mode='intro';begin()}
}

const roster=d=>[fighter(d,0,true),...[0,1,2].map(n=>fighter(d,n))]
const heroes=roster(1),rivals=roster(-1)
let player=heroes[0],foe=rivals[1],fighters=[player,foe],mode='intro',keys=new Set,wait,freeze=0,audio,clock=0,savedStage=0
const routes=[
 ['Flashpoint','jjk','Knockback'],['Crush','ujik','Wall push'],['Updraft','jjuj','Launcher'],['Breakwater','iuk','Knockdown'],['Redline','jujuki','Six hits'],['Riptide','jik','Launcher'],['Faultline','ujk','Knockdown']]
function confirmChain(f,b,code){
 const seq=elapsed<f.until?f.seq:[]
 f.seq=[...seq,code].slice(-6);f.until=elapsed+.49*rate
 let match=allRoutes(f).find(row=>row[1]===f.seq.join(''))
 if(!match)return ''
 cue(match[0],.48)
 if(match[2]==='Launcher'){b.vy=4.8;b.vx=0}
 else b.x=clamp(b.x+f.dir*(match[1]==='ujik'?.65:.31))
 rush(950,.14,.4);sound(97,.22,.46)
 return match[1]
}
// Startup (first active tick), active ticks, recovery ticks. 60 game ticks per second.
const timing={
 j:[4,3,6],u:[5,3,6],k:[8,4,10],i:[6,4,7],sj:[8,5,10],su:[4,3,5],sk:[6,4,8],si:[4,3,6],
 dj:[6,3,8],du:[7,4,9],dk:[10,5,11],di:[6,4,6],aj:[7,4,7],au:[5,4,8],ak:[10,5,10],ai:[8,5,9],
 wj:[4,4,6],wu:[5,4,7],wk:[6,6,6],wi:[5,6,7],sdj:[8,5,12],adk:[9,6,13],sak:[10,6,13],sw:[1,9,3],
 ddj:[5,4,10],asdk:[11,6,14],sdsj:[12,1,13]}
const unique=[['Fireline','jkuk','Launcher'],['Iron Gate','uujk','Knockdown'],['Slipstream','ijji','Wall push'],['Sunfall','kuki','Knockdown']]
const allRoutes=f=>[...routes,unique[f.style]]
function attack(f,code){

 if(!f.flip&&code.startsWith("w"))f.releaseAngle=0
 if(f.flip&&code[0]==='w'){const a=f.roll||0
 // Open early jumps directly. Once committed, finish the turn into contact.
 f.releaseAngle=Math.abs(a)>2.38&&a*f.flip<0?a+f.flip*2*PI:Math.atan2(sin(a),cos(a));f.flip=0}
 const rival=f===player?foe:player,dist=Math.abs(rival.x-f.x)
 const riposte36=f.counter36>elapsed&&!f.air&&(code==='j'||code==='u')
 const driving=!f.air&&code.length===1&&(f.running||f.act==='step'&&!f.move&&(f===player?dash:other.dash)>0)
 const close=!riposte36&&dist<.995&&!f.air&&!rival.air&&(code==='j'||code==='k')
 const seq=(elapsed<f.until?f.seq:[]).join('')+code
 const link=seq.length>1&&allRoutes(f).some(x=>x[1].startsWith(seq))
 let [first,active,recovery]=timing[code]
 if(close){first=code==='j'?4:5;active=3;recovery=7}
 if(riposte36)first=3
 if(link)first=Math.max(3,first-2)
 if(f.style===2){first=Math.max(3,first-1);recovery=Math.max(3,recovery-1)}
 if(f.style===1&&!link)recovery++
 const type=code==='sw'?'step':'ki'.includes(code.at(-1))?'kick':'punch'
 // Count the arm when the strike goes active, including blocks and misses.
 // Retargeting a buffered input during startup must not consume a hand.
 const shortPunch=code==='j'||code==='u'
 f.reverseHand=!!(shortPunch&&f.lastArm?.dir===f.dir&&elapsed<=f.lastArm.until&&!f.lastArm.rear)
 act(f,type,(first+active+recovery-1)/60)
 f.riposte36=riposte36
 const drive=riposte36?Math.max(0,Math.min(.84,dist-.86)):driving?Math.min(.48,Math.max(0,dist-.86)):0
 if(drive){rush(540,.11,.21);cue(riposte36?'Return strike':'Rush',.18)}
 Object.assign(f,{origin:f.x,drive,move:code,first,active,close,link,contact:first/(first+active+recovery-1)})
 if(close)$(f===player?'tech':'p2count').textContent=code==='j'?'Elbow':'Knee'
}
// Real-time input windows are independent of combat speed.
function inputStamp(){return {ms:performance.now(),sim:elapsed}}
function recent(t,limit){return t&&elapsed>=t.sim&&Math.max(performance.now()-t.ms,(elapsed-t.sim)*1000/rate)<=limit+.001}
function clearIntent(f){f.arrow=f.button=f.takeoff=f.jumpQueue=null}
function horizontal(f,k){return (k==='d'?1:-1)*(f===player?1:-1)}
function launchFollow(f,held){
 const b=f===player?foe:player
 if(f.air||!f.connected||!recent(f.jumpQueue,145)||!(b.air||b.vy>0)||b.vy<-.5||juggles>=3)return false
 leap(f,held)
 f.chase=1;f.flip=0;f.takeoff=null;f.vy=5.1
 f.vx=f.dir*Math.min(1.65,Math.max(0,(Math.abs(b.x-f.x)-.85)*3))
 cue('Pursuit',.24)
 return true
}
function leap(f,held){
 const side=held.has('d')!==held.has('a')?(held.has('d')?'d':'a'):recent(f.arrow,f.arrow?.released?65:145)&&['a','d'].includes(f.arrow.key)?f.arrow.key:''
 f.arc27=0;f.releaseAngle=f.roll=f.rollStart=f.rollAt=0;f.jumpDir=0;f.jumpLand=false;f.vy=6.1;f.vx=side?horizontal(f,side)*3.65:0;f.air=.001;f.flip=Math.sign(f.vx)||f.dir
 clearIntent(f);f.takeoff=inputStamp();act(f,'idle');rush(780,.2,.11)
}
function steer(f,k){
 if(!f.air||!recent(f.takeoff,145)||!['a','d'].includes(k)||!['idle','kick','punch'].includes(f.act))return false
 const sign=horizontal(f,k)
 if(!f.vx||Math.sign(f.vx)!==sign){
 f.vx=sign*(3.65+Math.min(1.05,(6.1-f.vy)*.34))
 if(f.flip&&sign!==f.flip){f.rollStart=f.roll||0;f.rollAt=(6.1-f.vy)/12.1;f.flip=sign}
 }
 f.arrow=null;return true
}
function retarget(f,k,queue,held,start){
 const pending=f.button
 if(!recent(pending,115)||f.air||k==='w'&&held.has('s'))return false
 const code=localKey(f,k)+pending.key
 if(!book[code])return false
 const queued=queue.includes(pending)
 if(queued&&k==='w')return false
 if(!queued&&!(f.move===pending.key||f.act==='idle'&&pending.started))return false
 if(f.blocked||f.act==='hurt'||f.act==='trip')return false
 f.button=f.arrow=null
 if(queued){pending.code=code;return true}
 const follow=f.connected||pending.connected
 if(k==='w')leap(f,held)
 start(code)
 // A landed normal stays committed. Scale the follow-through so a late
 // chord can't produce two full hits with one press.
 if(follow)f.credit=pending.damage||book[pending.key][1]
 return true
}
function frontKey(f){return (f===player?1:-1)===f.dir?'d':'a'}
function localKey(f,k){return frontKey(f)==='a'?(k==='a'?'d':k==='d'?'a':k):k}
function drain(f,n){
 if(practice()||f.stamina>=n){if(!practice())f.stamina-=n;f.rest=24;return true}return false
}
function pushGuard(f,k,held){
 if(f.act!=='guard'||f.air||elapsed>=f.shieldUntil||!held.has('l')||localKey(f,k)!=='a')return false
 const rival=f===player?foe:player
 if(Math.abs(rival.x-f.x)>1.65||rival.air||['trip','down','rise'].includes(rival.act))return false
 if((f===player?power:other.focus)<20){cue('Need 20 focus',.27);return false}
 if(f===player)energy(-20);else other.gain(-20)
 for(const who of fighters){clearIntent(who);who.seq=[];who.until=who.shieldUntil=0}
 other.broken();buffer=[];directions='';lastDir=-1;expiry=hits=total=0;directionClear()
 act(f,'shove',.165);act(rival,'hurt',.25)
 rival.recoil=1;rival.impact='body';rival.push=f.dir*.91;f.push=-f.dir*.19
 f.safe=.32;freeze=.044;cue('Push block',.34);sound(126,.17,.41);rush(630,.15,.43)
 return true
}
function canLink33(f,chainable,count){
 // Keep the contact pose on screen while the next button waits in the queue.
 if(freeze>0||count>=6||book[f.move]?.[6])return false
 if(f.blocked)return ['j','u'].includes(f.move)&&f.age>=f.first+(rate===1?2:1)
 if(!f.connected)return false
 return f.age>=f.first+(chainable?0:1)
}
function jabCancel(f,k){
 if(!['j','u','su'].includes(f.move)||f.age<3||f.close||![' ','l'].includes(k))return false
 if(k===' '&&!drain(f,9))return false
 act(f,k==='l'?'guard':'idle')
 if(k===' ')f.x=clamp(f.x+f.dir*.088)
 return true
}
// Rest width, hip height, guard lean, torso angle, hand spacing, weight bias.
const stances=[
 [.356,.782,-.146,-.19,.47,.035],
 [.413,.734,-.223,-.08,.38,.062],
 [.314,.808,-.125,-.33,.51,-.015],
 [.388,.766,-.038,-.39,.59,-.068]
]
function groundMotion(f){
 return !f.air&&!f.turn&&!f.pivot&&!grapple&&finish<0&&
 (f.act==='idle'||f.act==='guard'||(f.act==='step'&&!f.move))
}
function newFeet(f,x){
 const width=stances[f.style][0]*Math.abs(f.g.scale.x)
 return {dir:f.dir,root:x,width,ankles:[1,-1].map(side=>({x:x+side*width*f.dir,h:0})),
 swing:null,next:-1,speed:0,run:0,brake:0,beat:0,side:0,pace:0}
}
function advanceFeet(f,start){
 if(!groundMotion(f)){
 if(f.act!=='punch'&&f.act!=='kick')f.feet=null
 return
 }
 let state=f.feet
 if(!state||state.dir!==f.dir||Math.abs(state.root-start)>.12||state.striking){
 state=f.feet=newFeet(f,start)
 }
 if(f.jumpLand&&f.touchTime===elapsed){f.feet=newFeet(f,f.x);return}
 const dx=f.x-start,d=f.dir,way=Math.sign(dx)*d,dist=Math.abs(dx)
 if(dist>.20){f.feet=newFeet(f,f.x);return}
 const fast=dist>.068,move=dist>.0001
 const prev=state.speed
 state.root=f.x
 state.speed+=(way*Math.min(1,dist/.048)-state.speed)*(move?.36:.28)
 state.run+=((fast?1:0)-state.run)*.39
 state.brake=state.brake*.71+(prev-state.speed)*.43
 state.pace+=((move?1:0)-state.pace)*.36
 const ankles=state.ankles
 const neutral=i=>f.x+(i===0?1:-1)*d*state.width
 function begin(i,frames,peak){
 const a=ankles[i]
 state.swing={i,frames,peak,tick:0,x:a.x,h:a.h}
 }
 if(move&&way!==state.side){
 // Recover the raised foot first on a sudden reversal.
 const raised=ankles.findIndex(a=>a.h>.015)
 state.next=raised>=0?raised:way>0?0:1
 state.swing=null
 }
 if(move&&!state.swing){
 const i=state.next<0?(way>0?0:1):state.next
 const first=way!==state.side
 begin(i,fast?(first?4:6):(first?4:5),fast?(first?.16:.245):way>0?.104:.081)
 }
 if(!move){
 if(state.side){
 state.swing=null
 state.next=-1
 }
 if(!state.swing){
 const error=ankles.map((a,i)=>Math.abs(a.x-neutral(i))+a.h*4)
 const i=error[0]>error[1]?0:1
 if(error[i]>.009)begin(i,Math.max(5,Math.min(8,Math.ceil(error[i]*12))),Math.min(.086,error[i]*.32))
 }
 }
 state.side=move?way:0
 const swing=state.swing
 if(swing){
 const {i,frames,peak,x,h}=swing,a=ankles[i]
 const u=++swing.tick/frames
 // In a run each foot passes the other. In a shuffle the lead stays ahead.
 const target=!move?neutral(i):fast?f.x+d*way*.239:neutral(i)+dx*2.35
 a.x=x+(target-x)*smooth(u)
 a.h=h*(1-smooth(u))+peak*Math.sin(PI*u)**2
 state.beat=(i?1:-1)*Math.sin(PI*u)
 if(u>=1){a.h=0;state.next=1-i;state.swing=null}
 }else state.beat*=.62
 f.walk+=dx*d*PI/(fast?.505:.26)
}

function walkStep(f,v,dt){
 const old=f.x
 f.x=clamp(old+dt*v*3.13*art34(f).walk)
 const delta=(f.x-old)*f.dir
 f.moving=Math.abs(delta)/(3.13*dt)

}
function stamina(f,held){
 const running=held.has(' ')&&held.has(frontKey(f))&&!f.air&&f.act==='idle'&&!held.has('s')
 f.running=running&&drain(f,1.35)
 if(f.rest>0)f.rest--;else if(!running)f.stamina=Math.min(100,f.stamina+1.6)
 const el=$(f===player?'run1':'run2')
 el.style.width=f.stamina+'%';el.style.backgroundColor=f.stamina<12?'#ed6440':'#75f7bd'
}
function face(f,d){
 if(f.dir===d)return
 f.dir=d
 f.pivot=1
}
function separate(){
 let a=player,b=foe,d=b.x-a.x,flip=d<0?-1:d>0?1:a.dir
 if(Math.max(a.air,b.air)>.36){
 if(Math.abs(d)>.035){face(a,flip);face(b,-flip)}
 }else{
 if(Math.abs(d)<.74){
 let mid=Math.max(-edge+.37,Math.min(edge-.37,(b.x+a.x)/2))
 a.x=mid-.37*flip;b.x=mid+.37*flip
 }
 face(a,flip);face(b,-flip)
 }
}
// Backstep timing is tested against the stance the defender just vacated.
function step36(f,d){
 act(f,'step',.185)
 f.step36=d;f.counter36=0
 f.start36=elapsed;f.launch36=f.dir*d
 f.stance36=zones(f,true)
}
function evade36(f,b,box){
 if(b.act!=='step'||b.move||b.step36!==-1||elapsed-b.start36>5/60+.00001||b.counter36||f.evaded36)return
 if(!b.stance36?.some(zone=>overlap(box,zone)))return
 f.evaded36=true
 b.counter36=elapsed+.235*rate
 b.stamina=Math.min(100,b.stamina+8)
 cue('Clean evade  ·  '+(b===player?'Q / A':'R / F'),.29)
 rush(1200,.08,.28)
}
function zones(f,base36=false){
 if(['trip','down','rise'].includes(f.act)||!base36&&f.act==='step'&&(f.step36?elapsed-f.start36<=5/60+.00001:f.age<6))return []
 const evasion=f.move==='ai'?smooth(f.age/4)*(1-smooth((f.age-f.first-f.active)/6)):0
 const x=f.x,y=f.air,d=f.dir,h=Math.max(evasion,f.duck),lean=f.act==='hurt'?-.12:0
 const box=(name,dx,dy,w,r)=>({name,x:x+d*dx,y:y+dy,w,h:r})
 const upper=1.25-h*.37
 return [box('head',.14+lean,1.56-.5*h,.17,.18),
 box('body',.04+lean,1.04-.32*h,.215,.34-.07*h),
 box('arms',f.act==='guard'?.32:.27,upper-.10,.14,.145),
 box('lead leg',.26,.4+.14*Math.min(1,y),.22,.39),
 box('rear leg',-.23,.39+.14*Math.min(1,y),.22,.38)]
}
function upperPhase(f){return smooth((f.age-f.first)/Math.max(1,f.active-1))}
function hitZone(f){
 const m=book[f.move],kick=f.act==='kick',y=f.close?(kick?.98:1.41):m?m[4]:kick?1.18:1.49
 const reach=f.close?1.02:m?m[3]:kick?1.3:1.04
 const end=reach-.19,start=f.close?.16:kick?.31:.24
 const rise=f.move==='sj'?upperPhase(f):0
 return {x:f.x+f.dir*(end+start)/2,y:f.air+y+(f.move==='sj'?-.22+.61*rise:0),w:(end-start)/2,h:f.move==='sj'?.23:kick?.135:.105}
}
const overlap=(a,b)=>Math.abs(a.x-b.x)<=a.w+b.w&&Math.abs(a.y-b.y)<=a.h+b.h
const activeFrame=f=>['kick','punch'].includes(f.act)&&f.age>=f.first&&f.age<f.first+f.active
function applyContact(f,b){
 if(f.evaded36||f.landed||!activeFrame(f))return
 if(f.age===f.first)f.lastArm=['j','u'].includes(f.move)?{rear:f.reverseHand,dir:f.dir,until:elapsed+.36*rate}:null
 if(f.move!=='sdsj'){
 const z=hitZone(f)
 if(!zones(b).some(r=>overlap(z,r))){evade36(f,b,z);return}
 }
 f.landed=true;strike(f,b)
}
let debug=false
const visuals=Array.from({length:12},(_,i)=>{
 const plane=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:i%6===5?0xff4021:0x18eaff,transparent:true,opacity:.35,depthTest:false,depthWrite:false}))
 plane.visible=false;plane.renderOrder=10;S.add(plane);return plane})
function diagnostic(){
 const info=$('frameInfo')
 info.hidden=!(debug&&practice()&&mode==='play')
 if(!info.hidden){
 const f=player
 if(f.move&&f.act!=='step')f.lastFrames=(f.close?f.act==='kick'?'Knee':'Elbow':book[f.move][0])+'   '+f.first+' / '+f.active+' / '+(Math.round(f.duration*60)-f.first-f.active+1)
 const status=f.act==='kick'||f.act==='punch'?f.age<f.first?'STARTUP':activeFrame(f)?'ACTIVE':'RECOVERY':f.act.toUpperCase()
 info.textContent='START / ACTIVE / RECOVERY'+String.fromCharCode(10)+(f.lastFrames||'Throw a strike')+String.fromCharCode(10)+status+'   ·   '+(f.dir===1?'→':'←')+'   ·   RUN '+Math.round(f.stamina)+'   ·   '+Math.round(visibleFPS)+' FPS'
 }

 for(let n=0;n<12;n++){
 let f=fighters[n<6?0:1],i=n%6,m=visuals[n]
 m.visible=false
 if(!debug||!practice()||mode!=='play')continue
 let z=i===5?activeFrame(f)&&hitZone(f):zones(f)[i]
 if(z){m.visible=true;m.position.set(z.x,z.y,.03);m.scale.set(z.w*2,z.h*2,1)}
 }}
function act(f,a,d=1){
 f.evaded36=false;f.riposte36=false;f.step36=0;f.stance36=null
 if(a!=='idle')f.counter36=0
 if(["hurt","trip","rise","break","down","plant"].includes(a))f.lastArm=null;f.response=null;if(f.feet&&(a==='punch'||a==='kick'))f.feet.striking=true;if(['hurt','trip','down'].includes(a)){f.chase=0;f.flip=f.launched=0;clearIntent(f)}Object.assign(f,{serial:(f.serial||0)+1,origin:f.x,impact:'',drive:0,credit:0,blocked:false,age:0,first:Math.ceil(d*60*(a==='kick'?.54:.45)),active:3,link:false,close:false,move:'',connected:false,act:a,duration:d,elapsed:0,swish:false,read:false,landed:false,contact:a==='kick'?.54:.45,moving:0})}
function cue(msg,time=.58){$('cue').textContent=msg;cueTime=time}
function setup(){
 player=heroes[pick];foe=rivals[cpu()?(stage===3?pick:stage+1):target];heroes.forEach(f=>f.g.visible=f.shadow.visible=f===player);fighters=[player,foe];terrain30()
 rivals.forEach(f=>f.g.visible=f.shadow.visible=f===foe)
 outfit35(foe,cpu()&&stage===3)
 $('rival').textContent=cpu()&&stage===3?'Shadow '+names[foe.style]:names[foe.style]
 $('area').textContent='0'+(stage+1)+' / 04   ·   '+stages[stage][0].toUpperCase()

}
function reset(){setup();other.reset();foe.lastReply35=-10;foe.nextArt34=2.2;history=[];initFight();phase=false;chain=elapsed=parries=0;cue('');for(let m of ink)m.visible=false;for(let f of fighters){f.dir=f===player?1:-1;f.counter36=0;f.lastArm=null;f.wallUntil=f.push=f.chase=f.shieldUntil=0;f.feet=null;f.motion={yaw:0,lean:0,roll:0,yawV:0,leanV:0,rollV:0,look:0};f.touchTime=-9;f.stamina=100;f.rest=0;f.running=false;f.x=-f.dir*1.27;f.hp=f===foe?capacity():100;f.lastFrames='';f.wake='';f.seq=[];f.until=0;clearIntent(f);clearPair(f);f.safe=f.pivot=0;f.roll=f.rollStart=f.rollAt=f.launched=f.flip=f.grab=f.turn=f.bow=f.recoil=f.walk=f.stride=f.block=0;act(f,'idle')}wait=.26;freeze=0;bars()}
function bars(){$('life').style.width=player.hp+'%';$('enemy').style.width=100*foe.hp/capacity()+'%'}
function sound(freq,d,vol){if(!audio||muted)return;let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type='triangle';o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*.21,t+d);g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(masterBus);o.start();o.stop(t+d)}
const ink=Array.from({length:42},()=>{let m=mesh(S,new T.OctahedronGeometry,0x0b0714);m.visible=false;return m})
function strike(f,b,projectile=''){
 let code=projectile||f.move,m=book[code]
 if(!projectile&&code==='sdsj'){let orb=f===player?bolt:other.wave;orb.visible=true;orb.travel=f.dir;orb.scale.x=f.dir;orb.position.set(f.x+.48*f.dir,1.15,.22);return}
 if(!b.hp||!f.hp||b.act==='trip')return
 let kick=f.act==='kick',dist=Math.abs(b.x-f.x)
 if(!projectile&&!zones(b).some(z=>overlap(hitZone(f),z)))return
 const antiAir=!projectile&&!f.air&&b.air>.24&&(code==='k'||code==='ak')
 const challenge=['kick','punch'].includes(b.act)&&b.age<b.first
 const punish=b.act==='reach'||(['kick','punch'].includes(b.act)&&!b.landed&&b.age>=b.first+b.active)
 const impactY=projectile?1.15:hitZone(f).y-b.air
 let route='',preRouteX=b.x
 const low=m&&m[4]<.66&&!f.air,overhead=code==='dk'||code==='sunk'||f.air>.26
 let guard=b.act==='guard'&&(!low||b.duck>.33||(!versus()&&b===foe))&&(!overhead||b.duck<.4)
 let parry=(b===player||versus())&&guard&&b.elapsed<.125*rate
 if(parry){chime(880,.78,.086);f.recoil=1;parries++;if(b===player)energy(20);else other.gain(20);cue('Parry');chain=0;f.seq=[];act(f,'hurt',.44);sound(1030,.24,.25)}
 else{b.recoil=guard?.44:1;let damage=guard?2:m?m[1]:(kick?21:13)+(phase?6:0)
 
 if(!guard){b.seq=[];if(m&&!projectile)route=confirmChain(f,b,code)}
 else f.seq=[]
 if(route)damage+=4
 if(!guard&&f.close)damage=kick?11:9
 if(!guard&&m&&(f.style===1&&!kick||f.style===3&&kick))damage+=2
 if(!guard&&m&&!projectile&&(challenge||punish)&&!f.credit){
 damage+=punish?4:2
 cue(punish?'Punish':'Counter',.38)
 sound(punish?83:115,.16,.28)
 }
 if(f.riposte36&&!guard&&!projectile){damage+=3;cue('Return strike',.36)}
 if(!guard&&f.credit)damage=Math.max(1,damage-f.credit)
 if(!guard&&f.button&&f.button.key===code){f.button.connected=true;f.button.damage=damage}
 if(b===foe&&!guard&&m){
 if(versus())other.broken()
 if(hits>=6||elapsed>expiry){hits=total=0}
 hits++;if(practice()){record=Math.max(record,hits);trainDisplay()}damage=Math.max(1,Math.round(damage*(1-.07*(hits-1))))
 total+=Math.min(b.hp,damage);expiry=elapsed+.49*rate;previous=code
 if(!projectile)f.connected=true
 if(b.air>.03&&juggles<3){juggles++;b.vy=2.65-.38*juggles;b.vx=0;cue('Air chain  ×'+juggles,.48)}
 energy(9);if(m[7]&&b.hp>0&&!b.air){b.vy=m[7];b.vx=0}
 $('count').textContent=hits>1?hits+' hits  ·  '+Math.round(total/capacity()*100)+'%':''
 }else if(b===player&&!guard){
 if(cpu()&&m&&!guard)other.gain(9)
 if(versus()&&m){
 damage=Math.max(1,Math.round(damage*(1-.07*(other.hits%6))))
 other.landed(Math.min(b.hp,damage));if(!projectile)f.connected=true
 if(b.air>.03&&juggles<3){b.vy=2.65-.38*(++juggles);b.vx=0}
 if(m[7]&&!b.air)b.vy=m[7]
 }
 buffer=[];expiry=hits=total=0;directionClear();energy(5)}
 b.hp=Math.max(0,b.hp-damage);bars()
 if(practice()&&!b.hp){b.hp=100;bars()}
 if(guard){
 if(!projectile&&m&&kick&&!f.air){
 const lock=f.close?5:code==='ak'||code==='dk'?6:code==='ai'?4:2
 f.duration+=lock/60
 f.contact=f.first/(60*f.duration)
 if(f.close)f.push=-f.dir*.27
 }
 if(!projectile)b.shieldUntil=elapsed+.155*rate
 if(b===foe)wait=0
 f.blocked=true
 if(Math.abs(b.x)>edge-.13)f.x=clamp(f.x-f.dir*(code==='u'?.12:.35))
 cue('Blocked',.15)
 }
 if(!b.hp)knockout(b)
 else if(!guard){
 const count=f===player?hits:other.hits
 const repeated=code==='j'&&f.seq.slice(-3).join('')==='jjj'
 if(repeated||count>=6){f.connected=false;f.x=clamp(f.x-f.dir*.59);b.x=clamp(b.x+f.dir*.48);f.seq=[]}
 const trip=(code==='tidek'||code==='ai'||['iuk','jujuki','uujk','kuki','ujk'].includes(route))&&!b.air
 if(trip){b.wake='';b.vy=0;act(b,'trip',.51);f.connected=false}
 else {
 act(b,'hurt',(repeated?.105:(route==='jjuj'||route==='jik'||m?.[7])?.43:count>=6?.105:m?.274:.198)+(challenge||punish?.055:0))
 b.impact=impactY<.71?'leg':impactY<1.32?'body':'head'
 // Bind to this hit only. Direction is relative to the defender's facing.
 const kind=code==='flarej'||code==='sj'||code==='asdk'?'lift':code==='sunk'||code==='dk'||code==='wu'?'drop':b.impact
 const side=(code==='aj'||code==='ak'||code==='au'||['j','u'].includes(code)&&f.reverseHand)?-1:1
 // Keep the initial contact visible through hitstop. The simulation still
 // resolves the combo displacement on the original tick.
 b.response={kind,side,dir:f.dir,slide:route&&f.close?b.x-preRouteX:0,power:Math.max(.58,Math.min(1.19,.33+damage*.038+(challenge||punish?.11:0)+(route?.16:0)))}
 if(!b.air&&code==='ak'&&edge-b.x*f.dir<.53&&elapsed>=b.wallUntil&&count<6){
 b.wallUntil=elapsed+.9*rate;b.vy=3.62;b.vx=-f.dir*.77;b.launched=1
 b.duration=.42;f.connected=true
 cue('Wall bounce',.42);sound(68,.22,.52)
 }
 }
 
 }
 const force=guard?.075:code==='gatej'?.87:m?(m[6]?.37:code==='ak'?.47:route?.14:code==='dk'?.19:challenge||punish?.078:.045):kick?.18:.075
 const carry=b.hp&&b.wallUntil<=elapsed&&!b.air&&!b.vy&&force>.10?.65:0
 b.x=clamp(b.x+f.dir*force*(1-carry));b.push=f.dir*force*carry;sound(guard?237:134,.21,.56)}
 // Integer contact holds in simulation ticks. The tick that drains the last
 // fraction resumes simulation, so retain half a tick beyond the hold.
 const heavy33=['ak','dk','sj','asdk','sak'].includes(code)
 const hold33=!b.hp?5:parry?3:guard?1:route?4:heavy33||m?.[6]?3:punish||challenge||kick?2:1
 freeze=Math.max(freeze,(hold33+.5)*fixed)
 if(!guard&&!parry&&(heavy33||route||punish))sound(route?59:86,.14,.38)
 if(antiAir&&!guard&&!parry&&b.hp&&juggles<=2){
 b.launched=1;b.vy=code==='ak'?3.76:3.18;b.vx=.52*f.dir
 cue('Anti-air',.32)
 }
 if((code==='sj'||code==='flarej')&&!guard&&!parry){
 if(b.hp&&b.vy>0){b.launched=1;b.vx=.32*f.dir}
 sound(72,.19,.68);rush(480,.18,.39)
 }
 if(!guard)rush(kick?830:1550,.089,kick?.42:.27)
 let contactHeight=projectile?1.15:hitZone(f).y;for(let [i,m] of ink.entries()){let a=guard||parry?r()*PI*2:(r()-.5)*2.65+(f.dir<0?PI:0)+(code==='sj'?-1.03:code==='dk'?.75:0)*f.dir
 if(i%4===0)a+=PI
 m.visible=!reduce;m.position.set(projectile?b.x-f.dir*.18:f.x+f.dir*Math.min(Math.abs(b.x-f.x)-.16,Math.abs(hitZone(f).x-f.x)+hitZone(f).w),contactHeight,.34);m.rotation.z=a;m.scale.set(.02+r()*.126,.006+r()*.022,.012);m.v=V(cos(a),sin(a),0).multiplyScalar((1+r()*3)*(guard?.56:heavy33||route?1.32:1));m.material=i%4?mats[0x0b0714]:mats[0xffe6bc]}
}
function clamp(x){return Math.max(-edge,Math.min(edge,x))}
function checkpoint(n){if(!cpu())return;savedStage=n;try{localStorage.setItem('kage.ascent.1',String(n))}catch{}}
function show(state){clearCaps();buffer=[];directions='';lastDir=-1;fighters.forEach(clearIntent)
 mode=state;keys.clear();other.clear();cue('');redraw();$('frameInfo').hidden=true
 if(state==='win'||state==='loss')finish=-1
 $('guideBtn').disabled=false;let live=mode==='play',won=mode==='win',done=cpu()&&won&&stage===3
 $('menu').hidden=live;$('area').hidden=$('touch').hidden=$('hud').hidden=!live
 if(versus())$('touch').hidden=true
 if(live)return
 if(won)checkpoint(done?0:stage+1)
 $('chapter').textContent=done?'Karateka   /   Death Valley':stages[stage][0]+'   /   0'+(stage+1)
 $('title').textContent=done?'Valley conquered':won?'Victory':mode==='loss'?'Defeat':mode==='pause'?'Paused':'Karateka'
 $('start').textContent=done?'Play again ▸':won&&cpu()?stages[stage+1][0]+' ▸':mode==='loss'?'Retry duel ▸':mode==='pause'?'Resume ▸':stage?'Continue ▸':'Start fight ▸'
 $('restart').hidden=!cpu()||!stage||won
 if(versus()&&(won||state==='loss')){$('title').textContent=won?'P1 wins':'P2 wins';$('start').textContent='Rematch ▸'}
 $('note').textContent=won||state==='loss'?wins+' – '+losses+'   /   '+names[foe.style]:state==='pause'?stages[stage][0]:'Best of three   ·   60 seconds   ·   M for moves'
}
let masterBus,windFilter,noiseBuffer,beat=0,nextNote=0,finish=-1
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
function wake(){
 try{
 if(!audio){
 let ctx=new AudioContext(),bus=ctx.createGain(),comp=ctx.createDynamicsCompressor()
 bus.connect(comp).connect(ctx.destination);bus.gain.value=muted?0:.68
 const noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),d=noise.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 const src=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),w=ctx.createGain()
 src.buffer=noise;src.loop=true;bp.type='bandpass';bp.Q.value=.72;w.gain.value=.18
 src.connect(bp).connect(w).connect(bus);src.start()
 const gust=ctx.createOscillator(),depth=ctx.createGain()
 gust.frequency.value=.14;depth.gain.value=.065;gust.connect(depth).connect(w.gain);gust.start()
 masterBus=bus;windFilter=bp;noiseBuffer=noise;audio=ctx}
 audio.resume().catch(()=>{})
 }catch{}
}
function volume(){if(masterBus)masterBus.gain.setTargetAtTime(muted||mode!=='play'?0:.68,audio.currentTime,.028)}
function chime(frequency,length,volume,harmonic=2.01){
 if(!audio||muted)return
 const now=audio.currentTime
 for(let [n,v] of [[1,1],[harmonic,.28],[3.04,.09]]){
 const o=audio.createOscillator(),a=audio.createGain()
 o.frequency.value=frequency*n;a.gain.setValueAtTime(.0001,now);a.gain.exponentialRampToValueAtTime(volume*v,now+.017)
 a.gain.exponentialRampToValueAtTime(.0001,now+length/Math.sqrt(n))
 o.connect(a).connect(masterBus);o.start();o.stop(now+length+.02)}
}
function rush(freq,duration,level){
 if(!audio||muted)return
 const o=audio.createBufferSource(),a=audio.createGain(),bp=audio.createBiquadFilter(),t=audio.currentTime
 o.buffer=noiseBuffer;bp.type='bandpass';bp.frequency.value=freq;bp.frequency.exponentialRampToValueAtTime(freq*.3,t+duration)
 a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(level,t+.025);a.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(bp).connect(a).connect(masterBus);o.start(t);o.stop(t+duration)
}
function score(dt){
 if(!audio||muted||mode!=='play'||finish>=0)return
 nextNote-=dt;if(nextNote>0)return
 const f=[[147,220,294,330,0,220,196,0],[392,0,587,494,0,440,0,294],[110,0,165,220,0,247,165,0],[98,147,196,233,220,147,131,0]][stage][beat%8]
 if(f)chime(f,stage===1?.79:2.7,stage===1?.044:.071,stage===1?2:2.09)
 if(stage>=2&&beat%2===0)sound(phase?119:98,.45,.21)
 beat++;nextNote=[1.43,.95,phase?.48:.93,.73][stage]
}
let wins=0,losses=0,seconds=60,roundEnd=0,roundWon=false,grapple=null,ending=null,juggles=0
const finalNames=arts34.map(a=>a.name)
function roundHUD(){
 $('timer').textContent=practice()?'∞':String(Math.ceil(seconds)).padStart(2,'0')
 $('timer').style.color=seconds<=10?'#ff6340':'#ffdf95'
 $('dotsA').textContent='◆'.repeat(wins)+'◇'.repeat(2-wins)
 $('dotsB').textContent='◆'.repeat(losses)+'◇'.repeat(2-losses)
 $('area').textContent='ROUND '+(wins+losses+1)+'   /   '+stages[stage][0].toUpperCase()
}
function newRound(){
 freeze=0
 reset();finish=-1;seconds=60;roundEnd=0;grapple=ending=null;juggles=0
 for(let f of fighters){f.turn=0;f.grab=0}
 $('throwBtn').textContent='Throw';show('play');roundHUD();if(practice()){$('area').textContent='Training';$('dotsA').textContent=$('dotsB').textContent='';trainDisplay();$('area').textContent='Training';player.x=-.48;foe.x=.48}cue('Fight!',.48);sound(168,.24,.25)
}
function suspend(){if(mode==='play'){show('pause');volume()}}
function begin(){
 if(mode==='play'||menuMode)return
 wake()
 if(mode==='pause'){show('play');if(ending)cue('Space · '+finalNames[player.style],2);volume();return}
 if(cpu()&&mode==='win')stage=(stage+1)%4
 wins=losses=0;checkpoint(stage);beat=0;nextNote=.6
 if(windFilter)windFilter.frequency.setTargetAtTime([410,1250,235,635][stage],audio.currentTime,.34)
 newRound();volume()
}
function toggle(){muted=!muted;volume();$('audioBtn').textContent=muted?'Muted':'Sound'}
$('audioBtn').onclick=toggle
function endRound(won,reason){
 if(grapple){grapple=null;for(let f of fighters){clearPair(f);f.lastFrames='';f.wake='';f.seq=[];f.until=0;f.grab=f.turn=f.air=0}}
 if(roundEnd)return
 other.wave.visible=false;roundWon=won;roundEnd=1.02;finish=0;bolt.visible=false;keys.clear();buffer=[]
 if(won)wins++;else losses++
 roundHUD();cue(versus()?(won?'P1 wins':'P2 wins'):reason|| (won?'Round won':'Round lost'),1)
 sound(won?256:106,.46,.32)
}
function knockout(b){
 bolt.visible=false;buffer=[];grapple=null
 if(cpu()&&b===foe&&wins===1){
 ending={t:1.55,chosen:false};finish=0;act(b,'hurt',2);act(player,'idle')
 cue('Space  ·  '+finalNames[player.style],2);$('throwBtn').textContent='Finish';chime(330,1.3,.14)
 }else{act(b,'down',.53);endRound(b===foe)}
}
function signature(){
 if(!ending||ending.chosen)return
 ending={t:0,chosen:true,started:false}
 cue(finalNames[player.style],1);rush(1650,.36,.33)
}
function resolveRound(dt){
 if(ending){
 for(let f of fighters)f.air=Math.max(0,f.air-4*dt)
 const e=ending
 if(!e.chosen){
 e.t-=dt;foe.elapsed+=dt
 if(e.t<=0){ending=null;act(foe,'down',.52);endRound(true,'Match won')}
 return}
 e.t+=dt
 if(!e.started){
 e.started=true
 let center=clamp((foe.x+player.x)/2)
 e.ax=player.x;e.bx=foe.x;e.center=Math.max(-edge+.64,Math.min(edge-.64,center))
 }
 let t=smooth(e.t/.18)
 player.x=e.ax+(e.center-.51*player.dir-e.ax)*t;foe.x=e.bx+(e.center+.51*player.dir-e.bx)*t
 if(e.t>=.18&&!e.cast){
 e.cast=true;attack(player,art34(player).id);player.first=17;player.active=4;player.duration=.68;player.contact=17/40.8
 }
 if(e.cast){player.age=Math.min(40,player.age+1);player.elapsed=player.age/60}
 if(e.t>.46&&!e.hit){e.hit=true;act(foe,'down',.49);sound(91,.53,.52);rush(890,.41,.42);freeze=.09
 for(let [i,m] of ink.entries()){let a=i*2.4;m.visible=true;m.rotation.z=a;m.position.set(foe.x,1.16,.41);m.scale.set(.22,.024,.016);m.v=V(cos(a),sin(a),0).multiplyScalar(3+i%5)}}
 if(e.hit){let u=Math.min(1,(e.t-.46)/.6);foe.elapsed+=dt;foe.x=clamp(e.center+player.dir*(.51+[.52,1.21,.69,.86][player.style]*u));foe.air=[.87,.28,.14,.54][player.style]*4*u*(1-u)}
 if(e.t>1.07){ending=null;act(player,'idle');endRound(true,'Match won')}
 return
 }
 roundEnd-=dt
 for(let f of fighters){
 f.pivot=Math.max(0,(f.pivot||0)-(f.move?1/Math.min(6,f.first):.104))
 f.safe=Math.max(0,(f.safe||0)-dt)
 f.age++;f.elapsed=f.age/60;f.air=Math.max(0,f.air-dt*3);if(f.elapsed>=f.duration&&f.act!=='down')act(f,'idle')}
 if(roundEnd<=0){
 if(wins===2||losses===2){finish=-1;show(roundWon?'win':'loss')}
 else newRound()
 }}
function clearPair(f){
 f.grab=f.turn=f.carry=f.sink=f.swivel=f.lowPose=f.depth=f.floorDrop=f.handLock=0
 f.grip=null
}
function attemptThrow(reverse=false){
 const [a,b]=reverse?[foe,player]:fighters
 if(a.air||!['idle','guard'].includes(a.act)||grapple)return
 if(Math.abs(b.x-a.x)>1.01||b.air||b.safe>0||['step','hurt','trip','rise','down'].includes(b.act)){
 act(a,'reach',.32);cue('Miss',.25);return}
 const d=Math.sign(b.x-a.x)||a.dir
 // Solve the two landing points together, leaving room for the fallen body.
 const gap=Math.min(1.38,edge*1.35)
 const margin=Math.min(.38,Math.max(0,edge-gap/2))
 const mid=Math.min(edge-gap/2-margin,Math.max(-edge+gap/2+margin,(a.x+b.x)/2))
 grapple={a,b,d,t:0,real:0,ax:a.x,bx:b.x,endA:mid+d*gap/2,endB:mid-d*gap/2}
 buffer=[];directions='';lastDir=-1;expiry=hits=total=0;other.broken()
 $('count').textContent=$('tech').textContent=''
 bolt.visible=other.wave.visible=false
 for(const f of fighters){
 clearIntent(f);clearPair(f);f.lastArm=null;f.push=f.chase=f.shieldUntil=0;act(f,'idle');f.pivot=f.duck=f.vx=f.vy=f.block=f.stride=f.until=0;f.seq=[];f.wake=''
 }
 a.dir=d;b.dir=-d;cue(versus()?(reverse?'Space · Escape':'B · Escape'):'Shoulder throw',.28)
 rush(800,.15,.23)
}
function escapeThrow(f){
 const q=grapple
 if(!versus()||q.b!==f||q.real>.115||q.t>.215)return
 const {a,b,d}=q
 grapple=null
 // Keep the escape destination independent of the animated lift.
 const phase25=q.t*60/32
 const span25=q.bx-q.ax+(d*.735-q.bx+q.ax)*smooth(phase25/.17)
 const dist25=span25+(q.endB-q.endA-span25)*smooth((phase25-.25)/.71)
 const half=Math.min(.74,edge),mid=clamp((a.x+clamp(a.x+dist25))/2)
 const center=Math.max(-edge+half,Math.min(edge-half,mid))
 for(const who of fighters){
 clearPair(who);who.air=0;who.safe=.42;who.recoil=1;act(who,'break',.21)
 who.breakX=who.x;who.breakEnd=center+(who===a?-d:d)*half
 }
 freeze=.035;cue('Throw escape',.45);rush(1350,.13,.35)
}
function throwFrame(dt){
 const q=grapple,{a,b,d}=q
 q.t+=dt;q.real+=dt/rate
 const u=Math.min(1,q.t*60/32),mix=(x,y,k)=>x+(y-x)*k
 const grip=smooth(u/.16),lift=smooth((u-.23)/.39),drop=Math.max(0,(u-.62)/.38)**1.68
 const cross=smooth((u-.32)/.64),pivot=smooth((u-.19)/.46)
 a.x=mix(q.ax,q.endA,smooth((u-.19)/.70))
 a.swivel=d*PI*pivot
 a.grab=grip*(1-.39*drop)
 a.sink=.254*grip*(1-lift)+.168*smooth((u-.61)/.36)
 a.depth=.072*sin(PI*u)
 const gap=mix(q.bx-q.ax,d*.57,grip)
 b.x=clamp(a.x+mix(gap,q.endB-q.endA,cross))
 b.air=.69*lift*(1-drop)
 b.carry=lift*(1-drop)
 b.turn=d*PI*(.5*smooth((u-.24)/.48)+.115*sin(PI*smooth((u-.46)/.54)))
 b.swivel=-d*PI*smooth((u-.41)/.44)
 b.depth=-.14*sin(PI*u)
 b.lowPose=drop;b.floorDrop=.635*drop
 a.handLock=grip*(1-smooth((u-.565)/.19))
 
 if(q.t>=.22&&q.t-dt<.22){cue('');rush(480,.23,.33)}
 if(u<1-1e-8)return
 grapple=null
 a.x=q.endA;b.x=q.endB;a.dir=-d;b.dir=d
 clearPair(a);clearPair(b);b.air=0
 b.hp=Math.max(0,b.hp-18);if(practice()&&!b.hp)b.hp=100
 bars();if(a===foe)other.gain(12);else energy(12)
 sound(76,.24,.63);rush(260,.16,.51);freeze=.058
 for(const [i,n] of ink.entries()){
 n.visible=!reduce;n.position.set(b.x,.09,.28);n.v=V((i%2?1:-1)*(.55+i*.12),.3+(i%5)*.24,0)
 n.rotation.z=i*.67;n.scale.set(.088,.012,.012);n.material=mats[0xffe6bc]
 }
 if(!b.hp){knockout(b);if(b.act==='down'){b.elapsed=b.duration;b.age=Math.ceil(60*b.duration)}return}
 act(a,'plant',.18);act(b,'rise',.52);b.safe=.65;b.turn=d*PI/2;b.lowPose=1;b.floorDrop=.61;wait=.54
}
$('restart').onclick=()=>{stage=0;mode='intro';begin()}
$('start').onclick=begin;$('pause').onclick=suspend
// name, damage, seconds, reach, height, travel, energy, launch velocity
const book={
 j:['Jab',7,.31,1.08,1.48,.06],u:['Low punch',9,.37,1.09,1.01,.07],k:['High kick',15,.54,1.34,1.49,.08],i:['Shin kick',11,.42,1.18,.44,.05],
 sj:['Rising uppercut',18,.54,1.18,1.51,.16,0,5.15],su:['Low jab',8,.29,.98,.79,.02],sk:['Down kick',13,.41,1.38,.42,.13],si:['Low poke',8,.29,1.14,.2,.04],
 dj:['Driving fist',12,.43,1.14,1.4,.34],du:['Shoulder check',14,.47,.94,1.13,.46],dk:['Axe kick',18,.64,1.25,1.32,.27],di:['Step knee',13,.4,.94,.96,.28],
 aj:['Backfist',13,.45,1.21,1.53,-.09],au:['Fading hook',10,.39,1.11,1.04,-.12],ak:['Spinning back kick',18,.55,1.49,1.35,.17],ai:['Back sweep',13,.51,1.39,.23,.09],
 wj:['Diving fist',12,.36,1.15,.85,.16],wu:['Drop elbow',15,.43,.98,.58,.08],wk:['Sky kick',17,.47,1.38,.86,.22],wi:['Dive kick',14,.42,1.24,.32,.27],
 sdj:['Dragon Palm',25,.55,1.25,1.28,.47,25],adk:['Flying Kick',26,.61,1.35,1.25,1.1,30],sak:['Tornado Kick',27,.7,1.44,1.35,.45,30,3.1],sw:['Shadow Shift',0,.33,0,0,1.42,15],ddj:['Lightning Strike',21,.36,1.15,1.36,.84,20],asdk:['Rising Phoenix',35,.71,1.36,1.54,.6,45,4.6],sdsj:['Spirit Wave',30,.65,9,1.15,0,40]}
// Signature inputs are selected by fighter, separate from shared directional commands.
for(const a of arts34){
 Object.defineProperty(book,a.id,{value:[a.name,...a.stats]})
 timing[a.id]=a.frames
}
Object.assign(poses19,{
 flarej:[[-.13,.56,-.52,-.72,.18,.65,-.22],[.05,.68,-.35,-.35,.49,.82,-.24],[.14,.86,.06,.76,.61,1.55,-.17]],
 gatej:[[-.14,.68,-.09,.75,.22,1.21,-.22],[-.07,.62,-.28,.45,.3,.98,-.21],[.16,.71,-.41,-.49,.62,1.04,-.16]],
 tidek:[[-.12,.54,-.58,.41,.13,.23,-.27],[.02,.37,-.31,-.68,.22,.21,-.31],[.22,.43,.11,-1.14,.64,.18,-.21]],
 sunk:[[-.13,.78,-.31,.34,.14,.53,-.23],[-.025,.91,.23,.46,.43,1.71,-.22],[.14,.8,.24,.31,.52,.62,-.17]]
})
let power=50,directions='',lastDir=-1,buffer=[],hits=0,total=0,expiry=0,previous='',menuMode='',dash=-1
const bolt=group()
for(let n=0;n<6;n++){
 const m=blob(bolt,n?0xee5415:0xffe6bc,-n*.078,0,0,.19-n*.017,.155-n*.019,.12-n*.015)
 m.material=new T.MeshBasicMaterial({color:n?0xff5e1e:0xffefac})
}
bolt.visible=false
const streaks=Array.from({length:18},(_,i)=>{
 const node=new T.Mesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:i%3?0xffb534:0xfff6b6,transparent:true,depthWrite:false}))
 S.add(node);node.visible=false;return node})
const p2Trails=streaks.map(n=>{const c=n.clone();c.material=n.material.clone();c.material.color.set(0x71eeff);S.add(c);return c})
function specialFX(){drawTraces(player,streaks);drawTraces(foe,p2Trails)}
function drawTraces(f,streaks){
 const m=book[f.move],u=f.elapsed/f.duration
 const trail=(isArt34(f)||f.move==='sj'||f.move==='ak')&&!reduce
 if(trail&&f.tip){
 const pos=f.g.localToWorld(f.tip.clone())
 if(f.pathMove!==f.move||f.age<f.pathAge)f.path=[]
 if(f.age!==f.pathAge||f.move!==f.pathMove){f.path.unshift(pos);f.path.length=Math.min(8,f.path.length)}
 f.pathAge=f.age;f.pathMove=f.move
 }else f.pathMove=''
 for(let [i,n] of streaks.entries()){
 n.material.color.set(isArt34(f)?art34(f).color:f===player?(i%3?0xffb534:0xfff6b6):0x71eeff)
 if(trail){
 const a=f.path?.[i],b=f.path?.[i+1]
 n.visible=!!b&&u<.86
 if(!n.visible)continue
 const delta=b.clone().sub(a)
 n.position.copy(a).lerp(b,.5);n.position.z+=.08
 n.quaternion.setFromUnitVectors(V(1,0,0),delta.clone().normalize())
 n.scale.set(delta.length()*.72,.042*(1-i/8),.024)
 n.material.opacity=.83*(1-i/8)*Math.min(1,(.86-u)*5)
 continue
 }
 n.rotation.set(0,0,0)
 n.visible=!!m?.[6]&&u>.05&&u<.91&&!reduce
 if(!n.visible)continue
 let t=i/18,v=u*7.1-t*3.2,arc=f.move==='sak'||f.move==='asdk',dash=f.move==='sw'
 let x=dash?-1.35*t:arc?.85*sin(v):Math.min(1,u*2.15)-t*.91
 let y=dash?.39+(i%6)*.22:arc?1.03+.63*cos(v):m[4]+.16*sin(v+i*2)
 n.position.set(f.x+x*f.dir,f.air+y,arc?.46*cos(v):.26)
 n.material.opacity=Math.max(0,Math.sin(PI*u))*(1-t)*.94
 n.rotation.z=arc?-v:dash?.1:.18*sin(i)
 n.scale.set(.07+.14*t,.012+.009*(i%3),.015)
 }}
function energy(add){power=practice()?100:Math.min(100,Math.max(0,power+add));$('bar').style.width=power+'%';$('meter').textContent='Focus  '+power}
function directionClear(){directions='';$('count').textContent=$('tech').textContent=''}
function initFight(){
 energy(50-power);hits=total=expiry=0;previous=directions='';buffer=[];bolt.visible=false
 for(let f of fighters)Object.assign(f,{air:0,vy:0,vx:0,duck:0})
 $('count').textContent=$('tech').textContent=''
}
function logMove(code){$('tech').textContent=book[code][0]}
function toggleBook(){
 if(menuMode){
 mode=menuMode;menuMode='';$('manual').hidden=true;paceUI();volume();return}
 if(finish>=0)return
 clearCaps();fighters.forEach(clearIntent);directions='';menuMode=mode;redraw();mode='pause';other.clear();keys.clear();buffer=[];directions='';volume();$('manual').hidden=false
}
$('guideBtn').onclick=$('dismiss').onclick=toggleBook
function makeList(){
 const f=versus()&&mapSide?foe:player,a=art34(f)
 $('skill34').textContent=names[f.style]+'   /   '+label('x')+'   '+a.name+'   ·   '+a.effect+'   ·   30 Focus   /   Combo   '+(a.link+'x').split('').map(label).join(' → ')
 let columns=['Standing','Crouch · hold '+label('s'),'Forward · hold '+label('d'),'Back · hold '+label('a'),'Air · jump with '+label('w'),'Specials · tap in order']
 let html=''
 for(let [i,title] of columns.entries()){
 let rows=Object.entries(book).slice(i*4,i===5?27:i*4+4)
 html+='<article><h3>'+title+'</h3>'+rows.map(([code,m])=>'<div><strong>'+ (i===5?code:code.slice(-1)).split('').map(label).join(' ')+'</strong>'+m[0]+'<small>'+(m[6]?m[6]+' FP':m[1]+' dmg')+'</small></div>').join('')+'</article>'}
 $('catalog').innerHTML=html
 $('strings').innerHTML=allRoutes(versus()&&mapSide?foe:player).map(([name,pattern,fx])=>'<div><b>'+name+'</b><strong>'+pattern.split('').map(label).join(' ')+'</strong>'+fx+'</div>').join('')
}
makeList()
function startMove(code){
 const m=book[code],cost=m[6]||0
 if(cost>power){cue('Need '+cost+' focus');return}
 if(code==='sdsj'&&bolt.visible)return
 energy(-cost);logMove(code)
 let type=code==='sw'?'step':'ki'.includes(code.at(-1))?'kick':'punch'
 attack(player,code)
 if(type==='step')dash=1
 if(cost){chime(330+cost*6,.42,.12);cue(m[0],.49)}
 if(code==='wi'&&player.air)player.vy=-4.5
 if(code==='asdk'||code==='adk'){player.vy=code==='asdk'?3.45:2.4;player.vx=0}
}
function consume(){
 const f=player
 if(launchFollow(f,keys))directions=''
 if(f.move==='sj'&&!f.connected&&recent(f.jumpQueue,145)&&f.age<f.first+f.active)return
 if(f.jumpQueue&&recent(f.jumpQueue,125)&&!f.air&&['idle','guard'].includes(f.act))leap(f,keys)
 while(buffer.length&&buffer[0].until<elapsed)buffer.shift()
 if(!buffer.length)return
 let c=buffer[0].code
 if(c===art34(f).id&&f.air)return
 if(f.move==='sj'&&f.connected&&f.age<f.first+2)return
 if(!f.air&&c.length===2&&c[0]==='w')c=c[1]
 else if(f.air&&f.chase&&c.length<=2&&'juik'.includes(c.at(-1)))c='w'+c.at(-1)
 if(f.air&&f.vy<0&&f.air<.34&&f.connected&&f.move?.startsWith('w'))return
 const next=(elapsed<f.until?f.seq.join(''):'')+c
 const chainable=(c===art34(f).id&&f.seq.join('')===art34(f).link)||allRoutes(f).some(row=>row[1].startsWith(next))
 const cancel=canLink33(f,chainable,hits)
 if(['idle','guard'].includes(f.act)||cancel||(f.counter36>elapsed&&f.act==='step'&&(c==='j'||c==='u'))||(f.act==='step'&&!f.move&&f.elapsed>(rate===1?.065:.032))){const request=buffer.shift();request.started=true;startMove(c)}
}
function press(k){
 if(mode!=='play')return
 if(practice()&&k==='t'){debug=!debug;cue(debug?'Hit zones on':'Hit zones off');return}
 if(practice()&&k==='r'){trainingReset();return}
 if(practice()&&k==='b'){changeDummy();return}
 if(practice()&&'wasdjkiulfx '.includes(k)){history.push(leftLabels[k]);history=history.slice(-12);trainDisplay()}
 if(ending&&k==='f'){signature();return}
 if(grapple){if(k==='f')escapeThrow(player);else if(['a','d','s','l'].includes(k))keys.add(k);return}
 if(finish>=0||grapple||!player.hp||!foe.hp)return
 if([' ','l','f'].includes(k))clearIntent(player)
 if(k==='x'){
 if(player.air||player.act==='trip'||buffer.length>=6)return
 clearIntent(player);directions=''
 buffer.push({...inputStamp(),code:art34(player).id,key:'x',until:elapsed+.29*rate+.145*buffer.length})
 consume();return
 }
 if(k==='f'){attemptThrow();return}
 keys.add(k)
 if(player.act==='trip'&&['j','k','u','i'].includes(k)){
 if(player.age>=20)player.wake=k==='j'||k==='u'?'sj':'sk'
 return
 }
 if(pushGuard(player,k,keys))return
 if(jabCancel(player,k)){buffer=[];directions='';return}
 const free=['idle','guard'].includes(player.act)
 if('asdw'.includes(k)&&k.length===1){
 if(steer(player,k))return
 if(retarget(player,k,buffer,keys,startMove)){directions='';return}
 directions=((elapsed-lastDir<.34*rate?directions:'')+localKey(player,k)).slice(-3);lastDir=elapsed
 if(k!=='w'){player.arrow={...inputStamp(),key:k};return}
 if(!player.air){
 if(free&&directions.endsWith('sw')){startMove('sw');directions='';player.arrow=null;return}
 if(free){leap(player,keys);directions=''}
 else player.jumpQueue=inputStamp()
 }
 return}
 if(k===' '&&free&&!player.air&&drain(player,15)){dash=keys.has(frontKey(player))?1:-1;step36(player,dash);directions='';return}
 if(k==='l'&&free){if(player.act!=='guard')act(player,'guard');buffer=[];directions='';return}
 if(!['j','u','k','i'].includes(k))return
 const seq=(elapsed-lastDir<.34*rate?directions:'')+k
 let special=Object.keys(book).find(c=>book[c][6]&&seq.endsWith(c))
 const freshDir=recent(player.arrow,player.arrow?.released?60:120)?player.arrow.key:''
 const held=keys.has('s')?'s':keys.has(' ')?'':keys.has('d')?'d':keys.has('a')?'a':freshDir
 const return36=player.counter36>elapsed&&(k==='j'||k==='u')&&!special
 const prefix=return36?'':player.air?'w':localKey(player,held)
 directions='';player.arrow=player.button=null
 if(buffer.length<6){
 const entry={...inputStamp(),key:k,code:special||prefix+k,until:elapsed+.27*rate+.145*buffer.length}
 buffer.push(entry)
 if(!special&&!prefix&&!return36)player.button=entry
 }
 consume()
}
const other=(()=>{
 let keys=new Set,buffer=[],power=50,dash=-1,hits=0,total=0,expiry=0,directions='',lastDir=-1
 const wave=bolt.clone();S.add(wave);wave.scale.x=-1
 function clear(){keys.clear();buffer=[];directions='';lastDir=-1}
 function gain(n){power=Math.min(100,Math.max(0,power+n));$('p2bar').style.width=power+'%';$('p2meter').textContent='Focus  '+power}
 function broken(){lastDir=-1;buffer=[];directions='';hits=total=expiry=0;$('p2count').textContent=''}
 function reset(){clear();broken();gain(50-power);wave.visible=false}
 function landed(dmg){if(hits>=6||elapsed>expiry)hits=total=0;hits++;total+=dmg;expiry=elapsed+.49*rate;gain(9);$('p2count').textContent=hits>1?hits+' hits  ·  '+total+'%':''}
 function logMove(c){$('p2count').textContent=book[c][0]}
 function startMove(code){
 const m=book[code],cost=m[6]||0
 if(cost>power){cue('Need '+cost+' focus');return}
 if(code==='sdsj'&&wave.visible)return
 gain(-cost);logMove(code)
 let type=code==='sw'?'step':'ki'.includes(code.at(-1))?'kick':'punch'
 attack(foe,code)
 if(type==='step')dash=1
 if(cost){chime(330+cost*6,.42,.12);cue(m[0],.49)}
 if(code==='wi'&&foe.air)foe.vy=-4.5
 if(code==='asdk'||code==='adk'){foe.vy=code==='asdk'?3.45:2.4;foe.vx=0}
}
function consume(){
 const f=foe
 if(launchFollow(f,keys))directions=''
 if(f.move==='sj'&&!f.connected&&recent(f.jumpQueue,145)&&f.age<f.first+f.active)return
 if(f.jumpQueue&&recent(f.jumpQueue,125)&&!f.air&&['idle','guard'].includes(f.act))leap(f,keys)
 while(buffer.length&&buffer[0].until<elapsed)buffer.shift()
 if(!buffer.length)return
 let c=buffer[0].code
 if(c===art34(f).id&&f.air)return
 if(f.move==='sj'&&f.connected&&f.age<f.first+2)return
 if(!f.air&&c.length===2&&c[0]==='w')c=c[1]
 else if(f.air&&f.chase&&c.length<=2&&'juik'.includes(c.at(-1)))c='w'+c.at(-1)
 if(f.air&&f.vy<0&&f.air<.34&&f.connected&&f.move?.startsWith('w'))return
 const next=(elapsed<f.until?f.seq.join(''):'')+c
 const chainable=(c===art34(f).id&&f.seq.join('')===art34(f).link)||allRoutes(f).some(row=>row[1].startsWith(next))
 const cancel=canLink33(f,chainable,hits)
 if(['idle','guard'].includes(f.act)||cancel||(f.counter36>elapsed&&f.act==='step'&&(c==='j'||c==='u'))||(f.act==='step'&&!f.move&&f.elapsed>(rate===1?.065:.032))){const request=buffer.shift();request.started=true;startMove(c)}
}
function press(k){
 if(mode!=='play')return
 if(grapple){if(k==='f')escapeThrow(foe);else if(['a','d','s','l'].includes(k))keys.add(k);return}
 if(finish>=0||grapple||!foe.hp||!player.hp)return
 if([' ','l','f'].includes(k))clearIntent(foe)
 if(k==='x'){
 if(foe.air||foe.act==='trip'||buffer.length>=6)return
 clearIntent(foe);directions=''
 buffer.push({...inputStamp(),code:art34(foe).id,key:'x',until:elapsed+.29*rate+.145*buffer.length})
 consume();return
 }
 if(k==='f'){attemptThrow(true);return}
 keys.add(k)
 if(foe.act==='trip'&&['j','k','u','i'].includes(k)){
 if(foe.age>=20)foe.wake=k==='j'||k==='u'?'sj':'sk'
 return
 }
 if(pushGuard(foe,k,keys))return
 if(jabCancel(foe,k)){buffer=[];directions='';return}
 const free=['idle','guard'].includes(foe.act)
 if('asdw'.includes(k)&&k.length===1){
 if(steer(foe,k))return
 if(retarget(foe,k,buffer,keys,startMove)){directions='';return}
 directions=((elapsed-lastDir<.34*rate?directions:'')+localKey(foe,k)).slice(-3);lastDir=elapsed
 if(k!=='w'){foe.arrow={...inputStamp(),key:k};return}
 if(!foe.air){
 if(free&&directions.endsWith('sw')){startMove('sw');directions='';foe.arrow=null;return}
 if(free){leap(foe,keys);directions=''}
 else foe.jumpQueue=inputStamp()
 }
 return}
 if(k===' '&&free&&!foe.air&&drain(foe,15)){dash=keys.has(frontKey(foe))?1:-1;step36(foe,dash);directions='';return}
 if(k==='l'&&free){if(foe.act!=='guard')act(foe,'guard');buffer=[];directions='';return}
 if(!['j','u','k','i'].includes(k))return
 const seq=(elapsed-lastDir<.34*rate?directions:'')+k
 let special=Object.keys(book).find(c=>book[c][6]&&seq.endsWith(c))
 const freshDir=recent(foe.arrow,foe.arrow?.released?60:120)?foe.arrow.key:''
 const held=keys.has('s')?'s':keys.has(' ')?'':keys.has('d')?'d':keys.has('a')?'a':freshDir
 const return36=foe.counter36>elapsed&&(k==='j'||k==='u')&&!special
 const prefix=return36?'':foe.air?'w':localKey(foe,held)
 directions='';foe.arrow=foe.button=null
 if(buffer.length<6){
 const entry={...inputStamp(),key:k,code:special||prefix+k,until:elapsed+.27*rate+.145*buffer.length}
 buffer.push(entry)
 if(!special&&!prefix&&!return36)foe.button=entry
 }
 consume()
}

 function step(dt){
 if(expiry&&elapsed>expiry)broken()
 projectileStep(wave,foe,player,dt)
 if(finish>=0)return
 consume()
 const crouch=!foe.air&&(['idle','guard'].includes(foe.act)?keys.has('s'):['sj','su','sk','si'].includes(foe.move))
 foe.duck+=((crouch?1:0)-foe.duck)*(1-Math.exp(-22*dt))
 }
 function move(dt){
 if(foe.act==='guard'&&!keys.has('l'))act(foe,'idle')
 if(foe.act!=='idle')return
 if(keys.has('l'))act(foe,'guard')
 else{
 let v=foe.air||keys.has('s')?0:foe.running?foe.dir*1.58:+keys.has('a')-keys.has('d')
 walkStep(foe,v,dt)
 }}
 return {clear,reset,gain,keys,press,step,move,landed,broken,wave,get dash(){return dash},get hits(){return hits},get focus(){return power}}
})()

function projectileStep(orb,f,b,dt){
 if(!orb.visible)return
 orb.position.x+=orb.travel*dt*8.6;orb.rotation.x+=dt*12
 if(zones(b).some(z=>overlap(z,{x:orb.position.x,y:1.15,w:.18,h:.13}))){
 orb.visible=false;strike(f,b,'sdsj')
 }else if(Math.abs(orb.position.x)>edge+.7)orb.visible=false
}
function physics(dt){
 if(expiry&&elapsed>expiry){hits=total=expiry=0;previous='';$('count').textContent=$('tech').textContent=''}
 for(let f of fighters){
 if(f.push){const d=f.push*.41;f.x=clamp(f.x+d);f.push=Math.abs(f.push)<.004?0:f.push-d}
 if(f.air||f.vy){
 const gravity=f===player&&f.act!=='hurt'||f===foe&&versus()&&f.act!=='hurt'?20:16
 const curved=gravity===20&&f.arc27>=0&&Math.abs(f.vy-(6.1-f.arc27/3))<1e-5
 f.vy-=gravity*dt
 let stride27=1
 if(curved){
 // Preserve the 36-tick flight and travel. Start on bent knees and
 // decelerate the last few inches before the planted landing.
 const n=++f.arc27,h=.001+n*(6.1-(n+1)/6)/60
 f.air=n>=36?0:Math.max(.001,h*smooth((n-3)/8)*(.22+.78*smooth((36-n)/7)))
 stride27=36/30*smooth((n-.5)/7)*smooth((36.5-n)/5)
 }else{f.arc27=-1;f.air=Math.max(0,f.air+f.vy*dt)}
 f.x=clamp(f.x+f.vx*dt*stride27);if(!f.air){
 f.arc27=-1
 f.jumpDir=Math.sign(f.vx)*f.dir
 f.jumpLand=!!(f.flip||f.chase||f.move?.startsWith('w')||f.takeoff)&&!f.launched&&f.act!=='hurt'
 f.touchTime=elapsed;f.chase=0
 if(f.connected&&['wj','wu','wk','wi'].includes(f.move))act(f,'idle')
 f.takeoff=null;f.launched=f.flip=f.vy=f.vx=0;if(!player.air&&!foe.air)juggles=0}}
 if(f.move){let m=book[f.move],end=f.duration*f.contact
 if(f.elapsed<end){
 const t0=f.elapsed/end,t1=Math.min(1,(f.elapsed+dt)/end)
 const curve36=f.riposte36?.85:f.move==='sw'?.12:f.act==='kick'?.41:.30
 const distance36=(1-curve36)*(t1-t0)+curve36*(smooth(t1)-smooth(t0))
 f.x=clamp(f.x+f.dir*(m[5]+f.drive)*distance36)
 }}
 }
 const low=!player.air&&(['idle','guard'].includes(player.act)?keys.has('s'):['sj','su','sk','si'].includes(player.move))
 player.duck+=((low?1:0)-player.duck)*(1-Math.exp(-22*dt))
 projectileStep(bolt,player,foe,dt)
 if(finish<0){consume();if(versus())other.step(dt)}
}
const caps={x:$('kx'),f:$('kf'),w:$('kw'),s:$('ks'),u:$('ku'),i:$('ki'),a:$('ka'),d:$('kd'),j:$('kj'),k:$('kk'),l:$('kl'),' ':$('kspace'),escape:$('kesc')}
const secondCaps=Object.fromEntries(Object.keys(rightMap).map(code=>[code,$('p2'+code.slice(3))]))
function clearCaps(){for(const cap of [...Object.values(caps),...Object.values(secondCaps)])cap.classList.remove('on')}
function keyOf(e){return leftMap[e.code]??({KeyT:'t',KeyB:'b',KeyR:'r',KeyM:'m',Escape:'escape',Enter:'enter'})[e.code]??'unused'}
window.onkeydown=e=>{
 if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
 if(!menuMode&&['Equal','Minus','NumpadAdd','NumpadSubtract'].includes(e.code)){
 e.preventDefault();changeRate(['Equal','NumpadAdd'].includes(e.code)?1:-1);return}
 if(e.code==='KeyV'&&practice()&&mode==='play'&&!menuMode){e.preventDefault();changeArena30((stage+1)%4);return}
 if(rosterKey(e)){e.preventDefault();return}
 let k=keyOf(e);if(!versus()||k==='escape')caps[k]?.classList.add('on')
 if(e.code==='Space'||e.code.startsWith('Arrow')||k===' '||k==='enter')e.preventDefault()
 if(k==='m'||(menuMode&&k==='escape')){e.preventDefault();toggleBook();return}
 if(menuMode)return
 if(versus()&&mode==='play'&&(rightMap[e.code]||leftMap[e.code])){
 e.preventDefault();if(rightMap[e.code]){secondCaps[e.code].classList.add('on');other.press(rightMap[e.code])}else{let c=leftMap[e.code];caps[c]?.classList.add('on');press(c)}return}
 if(versus()&&k!=='escape'&&k!=='enter')return
 if(k==='escape'){if(mode==='play')suspend();else if(mode==='pause')begin()}
 else if(k==='enter')begin();else if(k!=='unused')press(k)}
function letGo(f,held,k){
 if(held.has(k)&&f.arrow?.key===k&&mode==='play'&&!menuMode){
 const t=f.arrow
 if(!recent(t,120))f.arrow={...inputStamp(),key:k,released:true}
 }
 held.delete(k)
}
window.onkeyup=e=>{if(versus()&&rightMap[e.code]){secondCaps[e.code].classList.remove('on');letGo(foe,other.keys,rightMap[e.code]);return}let k=versus()?leftMap[e.code]||keyOf(e):keyOf(e);caps[k]?.classList.remove('on');letGo(player,keys,k)}
window.onblur=()=>{clearCaps();if(mode==='play')suspend()}
for(let b of document.querySelectorAll('[data-k]')){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(b.dataset.k)};b.onlostpointercapture=()=>letGo(player,keys,b.dataset.k)}
function update(dt){
 let [a,b]=fighters,dist=Math.abs(b.x-a.x)
 if(finish>=0){resolveRound(dt);return}
 if(!practice()){
 seconds=Math.max(0,seconds-dt/rate)
 const display=String(Math.ceil(seconds)).padStart(2,'0')
 if($('timer').textContent!==display)$('timer').textContent=display
 }
 if(seconds<10)$('timer').style.color='#ff6340'
 if(seconds<=0){if(a.hp*capacity()===b.hp*100){seconds=10;cue('Overtime',.5)}
 else{endRound(a.hp*capacity()>b.hp*100,'Time up');return}}
 if(grapple){throwFrame(dt);return}
 elapsed+=dt;physics(dt);if(finish>=0)return
 separate();dist=Math.abs(b.x-a.x)
 stamina(a,keys);stamina(b,other.keys)
 if(cueTime>0&&(cueTime-=dt/rate)<=0)$('cue').textContent=''
 if(cpu()&&stage===2&&!phase&&b.hp<=77&&b.hp>0){phase=true;cue('Second wind',1.05);sound(168,.7,.25)}
 for(let f of fighters){
 f.pivot=Math.max(0,(f.pivot||0)-(f.move?1/Math.min(6,f.first):.104))
 f.safe=Math.max(0,(f.safe||0)-dt)
 f.age++;f.elapsed=f.age/60
 if(['kick','punch'].includes(f.act)&&!f.swish&&f.elapsed>f.duration*f.contact-.095){f.swish=true;rush(f.act==='kick'?1100:1900,.19,.32)}
 if(f.act==='break')f.x=f.breakX+(f.breakEnd-f.breakX)*smooth(f.elapsed/f.duration)
 if(f.act==='rise'){
 const t=f.elapsed/f.duration,r=1-smooth((t-.35)/.65)
 f.lowPose=r;f.floorDrop=.61*r-.085*sin(PI*Math.min(1,t/.32))
 f.turn=f.dir*PI*.5*r
 if(t>=1)clearPair(f)
 }
 if(f.act==='down')continue
 // A confirmed normal may retract into a held block in its last three ticks.
 const held36=f===player?keys:versus()?other.keys:null
 if(held36?.has('l')&&f.connected&&!f.air&&!f.blocked&&['j','u','k','i','su','si'].includes(f.move)&&f.age>=f.first+f.active&&f.duration*60-f.age<=3){
 act(f,'guard');continue
 }
 if(f.act==='trip'&&f.age>=30&&f.wake){
 const choice=f.wake;f.wake='';attack(f,choice);cue('Wake up',.28);continue
 }
 if(f.act==='step'&&!f.move){
 // Integrate an eased displacement, preserving the old twelve-tick distance.
 const n=Math.ceil(f.duration*60),t=f.age/n,z=(f.age-1)/n
 const drive36=.22*(t-z)+.78*(smooth(t)-smooth(z))
 f.x=clamp(f.x+(f.launch36||f.dir)*5.46*n/60*drive36)
 }
 applyContact(f,f===a?b:a);if(finish>=0)return
 if(f.elapsed>=f.duration&&!(f.act==='guard'&&(f===a?keys.has('l'):versus()&&other.keys.has('l'))))act(f,'idle')
 }
 if(!a.hp||!b.hp)return
 if(a.act==='guard'&&!keys.has('l'))act(a,'idle')
 function move(f,v){walkStep(f,v,dt)}
 if(versus())other.move(dt)
 if(practice()&&dummy===1&&b.act==='idle')act(b,'guard',1)
 if(a.act==='idle'){
 if(keys.has('l'))act(a,'guard')
 else if(!a.air&&!keys.has('s'))move(a,a.running?a.dir*1.58:+keys.has('d')-keys.has('a'))
 else a.moving=0}
 wait-=dt
 if((cpu()||practice()&&dummy===2)&&b.act==='idle'&&!b.air){if(dist<1.46&&a.act==='kick'&&!a.connected&&a.elapsed<a.duration*a.contact&&!a.read){
 a.read=true;if(r()<[.20,.31,.43,.36][stage])act(b,'guard',a.duration*a.contact+.09-a.elapsed)}
 if(b.act==='guard')b.moving=0
 else if(cpu()&&stage===3&&a.act==='idle'&&a.air>.32&&dist<1.08&&wait<=0&&elapsed-b.lastReply35>1.6){
 attack(b,'sj');b.lastReply35=elapsed;wait=.73
 }
 else if(cpu()&&wait<=0&&dist<1.14&&elapsed-b.lastReply35>1.35&&a.act==='guard'&&a.elapsed>.36){
 attack(b,a.duck>.38?'dk':'si');wait=b.duration+.19;b.lastReply35=elapsed
 }
 else if(dist>1.23)move(b,b.dir*(stage===1?1.12:phase?1.18:.92))
 else if(cpu()&&wait<=0&&!chain&&elapsed>=(b.nextArt34||0)&&other.focus>=30){
 const art=art34(b)
 other.gain(-30);attack(b,art.id);cue(art.name,.42)
 b.nextArt34=elapsed+4.5;wait=b.duration+.2
 }else if(wait<=0){
 if(cpu()&&elapsed-b.lastReply35>1.75&&(!chain||stage===3)){
 const move35=[['u','j'],['i','dj'],['k','dk'],['dj','i','ak']][stage]
 const selected=move35[Math.floor(r()*move35.length)]
 attack(b,selected);b.lastReply35=elapsed;wait=b.duration+.18;other.gain(4)
 }else{
 let kick=dist>1.06||chain===1||(!chain&&r()<.32)
 let speed=phase?.81:stage===1?.92:1
 let span=(kick?.418:.348)*speed
 act(b,kick?'kick':'punch',span);b.close=dist<.995
 if(cpu())other.gain(4)
 if(!chain&&!kick)chain=stage===0?1:2;else chain=Math.max(0,chain-1)
 wait=span+(chain?.015:.09+r()*.12)
 }
 }
 else if(dist>.9)move(b,b.dir*.78)
 else move(b,0)}
 separate()
}
try{stage=[0,1,2,3].includes(+localStorage.getItem('kage.ascent.1'))?+localStorage.getItem('kage.ascent.1'):0}catch{}
savedStage=stage;bindUI();lobby()
const fixed=1/60
let last=performance.now(),bank=0,visibleFPS=60,samples=0,sampleTime=0
// Integrate follow-through at simulation frequency, never at render frequency.
function torsoTick(f){
 const m=f.motion
 const gait=groundMotion(f)?f.feet:null
 const striking=f.act==='kick'||f.act==='punch'
 const hand=f.move==='sj'||f.reverseHand&&['j','u'].includes(f.move)?1:-1
 const progress=striking?f.age/f.first:0
 const pull=progress>0?Math.sin(PI*Math.min(1,progress)):0
 const returnTime=(f.age-f.first-f.active+1)/Math.max(1,f.duration*60-f.first-f.active+1)
 const extend=striking?smooth((progress-.32)/.68)*(1-smooth(returnTime/.72)):0
 const recoil=f.response?0:f.act==='hurt'?Math.sin(PI*Math.min(1,f.elapsed/f.duration)):0
 const kick=f.act==='kick'
 const twist=striking?(kick?1:hand)*(.31*extend-.34*pull):gait?-.108*gait.beat*(1+gait.run):0
 const tilt=striking?kick?.11*extend-.095*pull:-.115*extend+.064*pull:0
 const lean=tilt+(gait?-.105*gait.run*gait.speed-.17*gait.brake:0)-.16*(f.act==='guard')+recoil*(f.impact==='head'?.24:-.30)
 const roll=(kick?.16*extend:hand*.125*extend)+(gait?.beat||0)*.087+recoil*.16
 for(const [ch,target] of [['yaw',twist],['lean',lean],['roll',roll]]){
 const v=ch+'V'
 m[v]=m[v]*.53+(target-m[ch])*.34
 m[ch]+=m[v]
 }
 const otherF=f===player?foe:player
 const dy=(otherF.air-f.air)-.43*(otherF.duck-f.duck)
 const aim=Math.atan2(dy,Math.max(1.05,Math.abs(otherF.x-f.x)))
 m.look+=(Math.max(-.34,Math.min(.36,aim))-m.look)*.27
}

function simulationTick(){
 score(fixed/(finish>=0?1:rate))
 if(freeze>0){freeze=Math.max(0,freeze-fixed);if(freeze>0)return}
 const xA=player.x,xB=foe.x
 clock+=fixed;update(fixed)
 advanceFeet(player,xA);advanceFeet(foe,xB);torsoTick(player);torsoTick(foe)
 for(let m of ink)if(m.visible){m.position.addScaledVector(m.v,fixed);m.scale.multiplyScalar(.8465);if(m.scale.x<.006)m.visible=false}
}
function frame(now){
 const dt=Math.max(0,Math.min(.15,(now-last)/1000));last=now
 if(mode!=='pause'&&mode!=='intro'){
 if(mode==='play'){
 samples++;sampleTime+=dt
 if(sampleTime>=1.2){
 visibleFPS=samples/sampleTime;sampleTime=samples=0
 if(visibleFPS<40&&quality>.84){quality=Math.max(.84,quality-.08);resize()}
 }}
 bank+=dt*(finish>=0?1:rate)
 while(bank+1e-10>=fixed){
 bank-=fixed
 if(mode==='play')simulationTick()
 }
 if(grapple){
 const {a,b}=grapple
 b.pose(clock)
 a.grip=b.torsoGrip
 a.pose(clock)
 }else for(let f of fighters)f.pose(clock)
 specialFX();diagnostic()
 for(let m of leaves){
 if(stage===3){
 m.position.y+=dt*(.24+.15*sin(m.id*8+clock));m.position.x-=dt*(.32+.14*cos(clock+m.id))
 m.rotation.z=clock*.65+m.id
 if(m.position.y>3.32||m.position.x<-5){m.position.set(9*r()-4,-.17,-2.8+r()*2.9)}
 continue
 }
 m.position.x-=dt*(.6+.24*m.position.z);m.position.y-=dt*(.3+.21*sin(clock*3+m.id));m.rotation.set(clock*3+m.id,clock+m.id,clock*2);if(m.position.y<-.6||m.position.x< -6){m.position.set(13*r()-5,4+r(),5*r()-3)}}
 R.render(S,C)}
 requestAnimationFrame(frame)}
requestAnimationFrame(frame)
$('startup').hidden=true
