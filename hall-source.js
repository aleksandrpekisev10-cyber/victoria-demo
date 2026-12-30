import * as T from 'three';
export function mount(host,layout){
const r=new T.WebGLRenderer({antialias:true,alpha:true}), c=r.domElement;
r.setPixelRatio(Math.min(1.6,devicePixelRatio));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),camera=new T.OrthographicCamera(-7,7,7,-7,.1,100),sun=new T.DirectionalLight(0xffedce,2.1);
sun.position.set(6,12,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:32});sun.shadow.normalBias=.018;
scene.add(sun,new T.HemisphereLight(0xfff9f2,0xe5c1a8,1.8));
const gold=0xb08a4d,wood=0x875d44,ivory=0xfff6e5,red=0x93263e,black=0x31343c;
const box=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,32),orb=new T.SphereGeometry(.5,8,6),cone=new T.ConeGeometry(.5,1,5);
const part=(parent,geo,col,x,y,z,w,h,d)=>{let o=new T.Mesh(geo,new T.MeshStandardMaterial({color:col,roughness:.72,metalness:col===gold?.38:0}));o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;parent.add(o);return o};
const block=(...a)=>part(scene,box,...a);
block(wood,0,-.16,0,10.3,.28,11.5);block(gold,0,-.045,0,10.34,.04,11.54);
for(let i=0;i<10;i++)for(let j=0;j<11;j++)block([0xd8bda2,0xe2cbae,0xdcc4ab][(i*7+j*5)%3],i-4.5,-.02,j-5,.99,.04,.99);
block(0xeee2cf,0,1.65,-5.58,10.22,3.3,.16);
block(0xf5ebd9,-5.05,1.65,0,.15,3.3,11.2);
for(let y of [.12,3.18]){block(ivory,0,y,-5.45,10,.16,.13);block(ivory,-4.94,y,0,.12,.16,11)}
for(let x of [-3.45,0,3.45]){
 block(gold,x,1.85,-5.45,2.15,2.05,.08);block(0xf3e7d4,x,1.85,-5.39,2.08,1.98,.07)
}
for(let z=-4;z<=4;z+=2){block(gold,-4.95,1.65,z,.07,2.4,1.65);block(0xebe0cd,-4.90,1.65,z,.06,2.33,1.58)}
block(0x312123,0,.59,-5.24,1.7,1.17,.54);block(ivory,0,1.32,-5.12,2.46,.17,.75);
for(let s of [-1,1]){block(ivory,s*.97,.63,-5.14,.36,1.24,.68);block(gold,s*.97,1.14,-5.14,.39,.09,.7)}
block(0xff822b,0,.23,-4.96,1.22,.14,.08);
for(let i=0;i<9;i++)part(scene,cone,0xffbb4a,i*.13-.52,.4,-4.94,.13,.2+.3*Math.abs(Math.sin(i)),.12);
for(let s of [-1,1]){
 let x=4*s;part(scene,cyl,ivory,x,.36,-4.38,.67,.72,.67);
 for(let j=0;j<16;j++){let a=j*2.4;let l=part(scene,orb,j%2?0x496445:0x72875d,x+Math.cos(a)*.3,1.15+j*.034,-4.38+Math.sin(a)*.3,.22,1.22,.14);l.rotation.set(Math.sin(a)*.65,a,-Math.cos(a)*.7)}
}
for(let j=0;j<33;j++){let a=j/32;part(scene,orb,0xffda83,-4.8+a*9.6,3.08-.32*Math.abs(Math.sin(a*Math.PI*3)),-5.2,.075,.09,.075)}
const proto=new T.Group();
part(proto,cyl,ivory,0,.4,0,1.78,.78,1.78);part(proto,cyl,gold,0,.07,0,1.79,.035,1.79);
part(proto,cyl,red,0,.804,0,1.16,.025,1.16);
part(proto,cyl,gold,0,.986,0,.14,.36,.14);
for(let j=0;j<24;j++)part(proto,orb,[0xfdf6e3,0xe5a09a,0x546a45][j%3],.16*Math.sin(j*2.4),1.16+.1*Math.sin(j),.16*Math.cos(j*2.4),.15,.16,.15);
for(let j=0;j<8;j++){
 let p=new T.Group();p.rotation.y=j*Math.PI/4;proto.add(p);
 for(let x of [-.18,.18])for(let z of [1,1.32])part(p,box,gold,x,.235,z,.034,.47,.034);
 part(p,box,black,0,.47,1.16,.45,.095,.43);
 part(p,box,gold,0,.76,1.36,.46,.58,.06);
 part(p,box,black,0,.76,1.36,.414,.54,.08);
 part(p,cyl,gold,0,.81,.695,.32,.022,.32);
 part(p,cyl,0xfffefe,0,.825,.695,.297,.017,.297);
 part(p,cone,red,0,.925,.695,.137,.2,.137);
 part(p,cyl,gold,.17,.9,.57,.024,.18,.024);part(p,orb,0xf0d4b8,.17,1,.57,.09,.115,.09)
}
// Batch identical geometry and materials, including place settings.
function batch(root){
 root.updateMatrixWorld(true);const bins=new Map(),out=new T.Group();
 root.traverse(m=>{if(!m.isMesh)return;let k=m.geometry.uuid+m.material.color.getHex();if(!bins.has(k))bins.set(k,[]);bins.get(k).push(m)});
 for(const list of bins.values()){let o=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);list.forEach((v,i)=>o.setMatrixAt(i,v.matrixWorld));o.castShadow=o.receiveShadow=true;out.add(o)}return out
}
const room=batch(scene);scene.children.filter(m=>m.isMesh).forEach(m=>scene.remove(m));scene.add(room);
const model=batch(proto),sets=Array.from({length:6},()=>{let m=model.clone();scene.add(m);return m});
let angle=.42,pitch=.67,zoom=1,raf=0,visible=true;
const draw=()=>{raf=0;if(!visible)return;let w=host.clientWidth,h=host.clientHeight,aspect=w/h;if(!h||!w)return;
let size=Math.max(8.15/aspect,7.7)/zoom;
Object.assign(camera,{left:-size*aspect,right:size*aspect,top:size,bottom:-size});camera.updateProjectionMatrix();camera.position.set(24*Math.cos(pitch)*Math.sin(angle),1+24*Math.sin(pitch),24*Math.cos(pitch)*Math.cos(angle));camera.lookAt(0,1,0);if(c.width!==Math.floor(w*r.getPixelRatio())||c.height!==Math.floor(h*r.getPixelRatio()))r.setSize(w,h,false);r.render(scene,camera)};
const request=()=>{if(!raf)raf=requestAnimationFrame(draw)};
function sync(data){sets.forEach((s,i)=>{s.visible=!!data[i];if(s.visible)s.position.set((data[i][0]-50)/10,0,(data[i][1]-50)*.11)});r.shadowMap.needsUpdate=true;request()}
r.shadowMap.autoUpdate=false;
let anim;function pose(a,p,z){cancelAnimationFrame(anim);let t0=performance.now(),start=[angle,pitch,zoom];function tween(t){let k=matchMedia('(prefers-reduced-motion: reduce)').matches?1:1-Math.pow(1-Math.min(1,(t-t0)/640),3);angle=start[0]+(a-start[0])*k;pitch=start[1]+(p-start[1])*k;zoom=start[2]+(z-start[2])*k;request();if(k<1)anim=requestAnimationFrame(tween)}anim=requestAnimationFrame(tween)}
c.onpointerdown=e=>{if(!e.isPrimary)return;cancelAnimationFrame(anim);c.setPointerCapture(e.pointerId);let a=angle,p=pitch;c.onpointermove=t=>{if(t.pointerId!==e.pointerId)return;angle=Math.max(-1.36,Math.min(1.54,a+(t.clientX-e.clientX)*.009));pitch=Math.max(.16,Math.min(1.54,p+(t.clientY-e.clientY)*.008));request()};c.onlostpointercapture=()=>c.onpointermove=null};
const buttons=document.querySelectorAll('#views button');buttons.forEach((b,i)=>b.onclick=()=>pose(...[[.42,.67,1],[0,1.55,1],[-.32,.37,1.48]][i]));
c.setAttribute('aria-label','Объёмный макет банкетного зала');host.replaceChildren(c);sync(layout);draw();
new ResizeObserver(request).observe(host);new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)request()}).observe(host);
return sync
}
