// Anteprima 3D dell'area gestione: una birra col bicchiere, un disco nella sua copertina o una locandina appesa.
TG.anteprima=cv=>{
const T=window.THREE;let gl=null;try{gl=T&&new T.WebGLRenderer({canvas:cv,antialias:true})}catch(e){}if(!gl)return null;
T.ColorManagement.legacyMode=false;gl.outputEncoding=T.sRGBEncoding;gl.setPixelRatio(Math.min(devicePixelRatio,2));gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
const Q=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,60);Q.background=new T.Color('#78837c');Q.fog=new T.Fog('#78837c',16,30);
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.6,...o}),add=(g,m,x,y,z,p=Q,k=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=k;o.receiveShadow=true;p.add(o);return o};
{const e=new T.Scene();e.background=new T.Color('#5d625e');const pl=(x,y,z,w,h,k)=>{const m=new T.MeshBasicMaterial({color:'#fff7ea',side:2});m.color.multiplyScalar(k);const q=new T.Mesh(new T.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.lookAt(0,0,0);e.add(q)};pl(-6,4,4,2.5,8,4);pl(7,3,2,1.6,8,4);pl(0,9,0,8,3,3);Q.environment=new T.PMREMGenerator(gl).fromScene(e,.03).texture}
const key=new T.DirectionalLight('#fff6e8',1.3);key.position.set(-5,9,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=5;Object.assign(key.shadow.camera,{left:-6,right:6,top:7,bottom:-4});Q.add(key);
add(new T.CircleGeometry(40,48),M('#78837c',{roughness:1,envMapIntensity:.8}),0,0,0).rotation.x=-Math.PI/2;
const gruppi={birre:new T.Group(),dischi:new T.Group(),eventi:new T.Group()};Object.values(gruppi).forEach(g=>{g.visible=false;Q.add(g)});

// birra e bicchiere
const prod=new T.Group();prod.position.x=-1.05;prod.scale.setScalar(1/.0455);gruppi.birre.add(prod);const et=document.createElement('canvas'),beer=M('#e9ac33',{emissive:'#e9ac33',emissiveIntensity:.35,roughness:.15});let mod=null,formato='';
{const H=3.3,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),rad=y=>.72+.26*Math.pow(cl(y/H),.8)+(y>H*.68&&y<H*.86?.07*Math.sin((y/H-.68)/.18*Math.PI):0),prof=(o,a,b)=>{const p=[new T.Vector2(.001,a)];for(let i=0;i<=40;i++){const y=a+(b-a)*i/40;p.push(new T.Vector2(rad(y)-o,y))}if(o)p.push(new T.Vector2(.001,b));return p};
const B=new T.Group();B.position.set(1.15,.04,-.2);gruppi.birre.add(B);add(new T.LatheGeometry(prof(.05,.12,H*.8),64),beer,0,0,0,B);const sch=M('#fff1d6',{roughness:.95,emissive:'#6b5a3c',emissiveIntensity:.3});add(new T.LatheGeometry(prof(.05,H*.8,H*.93),64),sch,0,0,0,B);let sd=7;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
{const im=new T.InstancedMesh(new T.SphereGeometry(1,12,10),sch,120),x=new T.Matrix4(),R=rad(H*.93)-.05;for(let i=0;i<120;i++){const a=rn()*6.283,d=Math.sqrt(rn())*.88*R,s=.05+rn()*.12;x.makeScale(s,s,s).setPosition(Math.cos(a)*d,H*.93-s*.35+(1-d*d)*.1,Math.sin(a)*d);im.setMatrixAt(i,x)}B.add(im)}
add(new T.LatheGeometry(prof(0,0,H),64),M('#fff',{transparent:true,opacity:.18,roughness:.04,envMapIntensity:2,side:2,depthWrite:false}),0,0,0,B,false).renderOrder=3;add(new T.TorusGeometry(rad(H),.025,10,64),M('#fff',{transparent:true,opacity:.6}),0,H,0,B,false).rotation.x=Math.PI/2;
add(new T.CylinderGeometry(1.9,1.9,.04,96),M('#382f31',{roughness:.45}),1.15,.02,-.2,gruppi.birre);add(new T.CylinderGeometry(.62,.62,.042,64),M('#cd1b0b'),1.15,.021,-.2,gruppi.birre)}

// disco che esce dalla copertina
const L=3.7,cop=document.createElement('canvas');cop.width=cop.height=1024;const ct=new T.CanvasTexture(cop);ct.encoding=T.sRGBEncoding;ct.anisotropy=8;const gira=new T.Group();gira.position.set(-.45,L/2+.05,0);gruppi.dischi.add(gira);
{const lato=M('#cfcdc9'),nero=M('#1b1718',{roughness:.35});add(new T.BoxGeometry(L,L,.07),[lato,lato,lato,lato,M('#fff',{map:ct,roughness:.5}),lato],0,0,0,gira);const d=new T.Group();d.position.set(1.25,0,-.06);gira.add(d);
add(new T.CylinderGeometry(1.75,1.75,.03,128),nero,0,0,0,d).rotation.x=Math.PI/2;for(let r=.75;r<1.7;r+=.12)add(new T.TorusGeometry(r,.006,6,96),M('#3a3334',{roughness:.3}),0,0,.016,d,false);add(new T.CylinderGeometry(.58,.58,.034,64),M('#cd1b0b'),0,0,0,d).rotation.x=Math.PI/2;add(new T.CylinderGeometry(.06,.06,.038,24),M('#f4f1ea'),0,0,0,d,false).rotation.x=Math.PI/2}

// locandina appesa al filo
const lc=document.createElement('canvas'),lt=new T.CanvasTexture(lc);lt.encoding=T.sRGBEncoding;lt.anisotropy=8;const appesa=new T.Group();appesa.position.set(0,4.45,0);gruppi.eventi.add(appesa);
const foglio=add(new T.PlaneGeometry(1,1),M('#fff',{map:lt,roughness:.85,side:2}),0,0,0,appesa),molle=[-1,1].map(()=>add(new T.BoxGeometry(.08,.26,.09),M('#2b211d'),0,0,.02,appesa));add(new T.CylinderGeometry(.015,.015,30,6),M('#2b211d'),0,4.5,0,gruppi.eventi,false).rotation.z=Math.PI/2;

const still=matchMedia('(prefers-reduced-motion: reduce)');let yaw=.12,vy=0,dn=null,w0=0,h0=0,tipo='',ult=null;
const mostra=(t,d,img)=>{ult=[t,d,img];if(t!==tipo){tipo=t;yaw=t==='birre'?.12:-.16;vy=0;for(const k in gruppi)gruppi[k].visible=k===t}
 if(t==='birre'){TG.disegna(et,d,img);if(d.formato!==formato){mod&&mod.butta();mod=TG.modello(T,d,et);prod.add(mod.g);formato=d.formato}mod.ridisegna();const c=TG.COLORI[d.colore][1];beer.color.set(c);beer.emissive.set(c)}
 else if(t==='dischi'){TG.copertina(cop.getContext('2d'),1024,d,img);ct.needsUpdate=true}
 else if(t==='eventi'){const a=lc.width,b=lc.height;TG.locandina(lc,d,img);if(a!==lc.width||b!==lc.height)lt.dispose();lt.needsUpdate=true;const k=lc.width/lc.height,h=Math.min(4,3.9/k),w=h*k;foglio.scale.set(w,h,1);foglio.position.y=-h/2;molle.forEach((q,i)=>q.position.x=(i?1:-1)*w*.36)}};
cv.onpointerdown=e=>{dn=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(dn===null)return;vy=(e.clientX-dn)*.01;yaw+=vy;dn=e.clientX};cv.onpointerup=cv.onpointercancel=()=>dn=null;
(function f(){requestAnimationFrame(f);const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h||!tipo)return;if(w!==w0||h!==h0){w0=w;h0=h;const a=w/h;gl.setSize(w,h,false);cam.aspect=a;cam.position.set(0,3.6,Math.max(12.5,9.6/Math.min(a,1.2)*1.25));cam.lookAt(0,2.15,0);cam.updateProjectionMatrix()}
 if(dn===null&&!still.matches){yaw+=vy;vy*=.93}prod.rotation.y=-Math.PI/2+yaw;gira.rotation.y=yaw;appesa.rotation.y=yaw;gl.render(Q,cam)})();
// quando arrivano i caratteri e il personaggio, ridisegna
const ancora=()=>ult&&mostra(...ult);document.fonts.load('900 40px Unbounded').then(ancora).catch(()=>{});document.fonts.load('700 40px Barlow').then(ancora).catch(()=>{});TG.omino.then(ancora);
return mostra};
