import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas=document.querySelector('#view');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x8bbbd2);scene.fog=new THREE.Fog(0x9cbfca,900,9000);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,15000);
const hemi=new THREE.HemisphereLight(0xc7eaff,0x52664f,2.0);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffedcf,3.1);sun.position.set(-500,900,300);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-500;sun.shadow.camera.right=500;sun.shadow.camera.top=500;sun.shadow.camera.bottom=-500;scene.add(sun);
const mat=(color,rough=.7,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const groundMat=mat(0x506c55),asphalt=mat(0x252d35,.95),lineMat=mat(0xf1f0df),white=mat(0xe6e8e7,.35,.18),blue=mat(0x123f68,.3,.4),glass= new THREE.MeshPhysicalMaterial({color:0x183c50,metalness:.25,roughness:.12,transparent:true,opacity:.72});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(12000,12000),groundMat);ground.rotation.x=-Math.PI/2;ground.position.y=-3;ground.receiveShadow=true;scene.add(ground);
function box(parent,w,h,d,material,x,y,z){let m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function cyl(parent,r1,r2,len,material,x,y,z,rx=0,rz=0){let m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,len,24),material);m.position.set(x,y,z);m.rotation.x=rx;m.rotation.z=rz;m.castShadow=true;parent.add(m);return m}
// runway and markings
box(scene,95,.18,1900,asphalt,0,-2.8,-350);
for(let z=-1200;z<500;z+=70)box(scene,1.2,.22,35,lineMat,0,-2.68,z);
for(let s of [-1,1]){box(scene,1,.22,1850,lineMat,s*44,-2.67,-350);for(let i=0;i<8;i++)box(scene,4,.22,18,lineMat,s*(8+i*8),-2.67,530)}
// taxiway and hangars
box(scene,34,.12,360,asphalt,105,-2.85,-270);box(scene,140,.12,24,asphalt,55,-2.85,-80);
for(let i=0;i<5;i++){let x=220+i*115;box(scene,76,24,58,mat(0x87949a,.8),x,9,-280);let roof=box(scene,82,3,64,mat(0x344b5d,.55,.15),x,22,-280);box(scene,58,16,1,mat(0x263e4d),x,7,-250)}
// distant rolling terrain
for(let i=0;i<95;i++){let x=(Math.random()-.5)*7000,z=-1300-Math.random()*6500,r=120+Math.random()*330;let hill=new THREE.Mesh(new THREE.SphereGeometry(r,16,10,0,Math.PI*2,0,Math.PI/2),mat(i%3?0x59755a:0x6c8061));hill.position.set(x,-3,z);hill.scale.y=.22+Math.random()*.2;hill.receiveShadow=true;scene.add(hill)}
// clouds
const cloudMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:.86});
for(let i=0;i<65;i++){let g=new THREE.Group();let x=(Math.random()-.5)*5500,y=220+Math.random()*450,z=-800-Math.random()*5500;for(let j=0;j<6;j++){let p=new THREE.Mesh(new THREE.SphereGeometry(35+Math.random()*40,12,10),cloudMat);p.position.set((Math.random()-.5)*120,(Math.random()-.5)*35,(Math.random()-.5)*90);p.scale.y=.48;g.add(p)}g.position.set(x,y,z);scene.add(g)}
// airplane: detailed stylized C172-like trainer mesh, fully integrated with flight physics
const plane=new THREE.Group();scene.add(plane);
const fuselage= new THREE.Mesh(new THREE.CylinderGeometry(.72,.9,12,32,1,true),white);fuselage.rotation.x=Math.PI/2;fuselage.position.y=0;fuselage.castShadow=true;plane.add(fuselage);
// nose and tail taper
let nose=new THREE.Mesh(new THREE.ConeGeometry(.72,3.1,32),white);nose.rotation.x=-Math.PI/2;nose.position.z=-7.2;plane.add(nose);
let tailcone=new THREE.Mesh(new THREE.ConeGeometry(.42,3.5,24),white);tailcone.rotation.x=Math.PI/2;tailcone.position.z=7.4;plane.add(tailcone);
box(plane,34,.22,3.2,white,0,.05,0); // wing
box(plane,34,.13,.8,blue,0,-.08,1.2);
box(8,.2,2.3,white,0,1.1,5.2);box(1.4,2.4,.22,white,0,2.1,6.2);
box(10,.16,2.3,blue,0,1.12,5.25);
for(let s of [-1,1]){let strut= new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,3.1,10),mat(0x9aa7ac,.4,.6));strut.position.set(s*5,-1.2,.6);strut.rotation.z=s*.42;plane.add(strut)}
// cockpit windows
let canopy= new THREE.Mesh(new THREE.SphereGeometry(1.35,24,16,0,Math.PI*2,0,Math.PI/2),glass);canopy.scale.set(1.2,.8,2.4);canopy.position.set(0,.65,-2.2);plane.add(canopy);
for(let s of [-1,1]){let wheel=cyl(plane,.48,.48,.22,mat(0x111820),s*4,-1.9,2,Math.PI/2);let hub=cyl(plane,.18,.18,.24,mat(0x9aa6ad,.3,.7),s*4,-1.9,2,Math.PI/2);}
// propeller
const prop=new THREE.Group();prop.position.set(0,0,-8.5);plane.add(prop);cyl(prop,.18,.18,.3,mat(0xb5c3cb,.25,.8),0,0,0,Math.PI/2);
for(let a=0;a<2;a++){let blade=box(prop,.24,3.1,.08,mat(0x151e25,.35,.3),0,0,0);blade.rotation.z=a*Math.PI/2;blade.position.y=0}
// nav lights
for(let s of [-1,1]){let light=new THREE.PointLight(s<0?0xff4444:0x33aaff,1.3,35);light.position.set(s*17,0,0);plane.add(light)}
// initial flight state
const state={pos:new THREE.Vector3(0,1,80),yaw:0,pitch:0,roll:0,speed:0,throttle:.65,flaps:0,gear:true,paused:false,view:'chase',vs:0};
const keys={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(e.key.toLowerCase()))e.preventDefault()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));let last=performance.now();
function toast(t){let el=document.querySelector('#toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),1700)}
function reset(){state.pos.set(0,1,80);state.yaw=0;state.pitch=0;state.roll=0;state.speed=0;state.throttle=.65;state.flaps=0;state.gear=true;document.querySelector('#throttle').value=65;document.querySelector('#flaps').value=0;toast('FLIGHT RESET')}
document.querySelector('#throttle').oninput=e=>{state.throttle=+e.target.value/100;document.querySelector('#powerLabel').textContent=e.target.value+'%';document.querySelector('#thr').textContent=e.target.value+'%'};
document.querySelector('#flaps').oninput=e=>{state.flaps=+e.target.value;document.querySelector('#flapLabel').textContent=['0°','10°','20°','30°'][state.flaps]};
document.querySelector('#gearBtn').onclick=()=>{state.gear=!state.gear;document.querySelector('#gearBtn').textContent=state.gear?'▣ GEAR DOWN':'▣ GEAR UP';document.querySelector('#gearBtn').classList.toggle('active',state.gear);toast(state.gear?'LANDING GEAR DOWN':'LANDING GEAR UP')};
document.querySelector('#pauseBtn').onclick=()=>{state.paused=!state.paused;document.querySelector('#pauseBtn').textContent=state.paused?'▶ RESUME':'Ⅱ PAUSE';document.querySelector('#simState').textContent=state.paused?'PAUSED':'LIVE'};
document.querySelector('#resetBtn').onclick=reset;
document.querySelectorAll('.viewbtn').forEach(b=>b.onclick=()=>{state.view=b.dataset.view;document.querySelectorAll('.viewbtn').forEach(x=>x.classList.toggle('selected',x===b));toast(state.view.toUpperCase()+' CAMERA')});
document.querySelector('#settingsBtn').onclick=()=>document.querySelector('#settings').classList.remove('hidden');document.querySelector('#closeSettings').onclick=()=>document.querySelector('#settings').classList.add('hidden');
document.querySelector('#quality').onchange=e=>{let d=e.target.value==='low'?1:e.target.value==='medium'?1.35:2;renderer.setPixelRatio(Math.min(devicePixelRatio,d));toast('GRAPHICS: '+e.target.value.toUpperCase())};
// touch joystick
let stick=document.querySelector('#stick'),nub=document.querySelector('#sticknub'),touch={x:0,y:0};let active=false;
stick.addEventListener('pointerdown',e=>{active=true;stick.setPointerCapture(e.pointerId);moveStick(e)});stick.addEventListener('pointermove',e=>{if(active)moveStick(e)});function moveStick(e){let r=stick.getBoundingClientRect(),x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2),lim=36,len=Math.hypot(x,y);if(len>lim){x=x/len*lim;y=y/len*lim}touch.x=x/lim;touch.y=y/lim;nub.style.transform=`translate(${x}px,${y}px)`}function endStick(){active=false;touch.x=touch.y=0;nub.style.transform='translate(0,0)'}stick.addEventListener('pointerup',endStick);stick.addEventListener('pointercancel',endStick);
let touchKeys={};[['touchUp','pitchUp'],['touchDown','pitchDown'],['touchYawL','yawL'],['touchYawR','yawR']].forEach(([id,k])=>{let b=document.getElementById(id);b.onpointerdown=e=>{touchKeys[k]=true;b.setPointerCapture(e.pointerId)};b.onpointerup=b.onpointercancel=()=>touchKeys[k]=false});
function update(dt){
 if(!state.paused){
  let pitchIn=(keys.w?1:0)-(keys.s?1:0)-touch.y+(touchKeys.pitchUp?1:0)-(touchKeys.pitchDown?1:0);
  let rollIn=(keys.d?1:0)-(keys.a?1:0)+touch.x;
  let yawIn=(keys.e?1:0)-(keys.q?1:0)+(touchKeys.yawR?1:0)-(touchKeys.yawL?1:0);
  if(keys.shift)state.throttle=clamp(state.throttle+dt*.25,0,1);if(keys.control)state.throttle=clamp(state.throttle-dt*.25,0,1);
  state.roll=THREE.MathUtils.damp(state.roll,rollIn*.72,2.3,dt);
  state.pitch=THREE.MathUtils.damp(state.pitch,pitchIn*.42,1.8,dt);
  state.yaw+=yawIn*dt*.35+Math.sin(state.roll)*dt*(state.speed/95)*.45;
  let target=state.throttle*115;state.speed=THREE.MathUtils.damp(state.speed,target,0.12,dt);
  let lift=Math.max(0,(state.speed-32)/70)*13*(1+state.flaps*.08);
  let drag=.018*state.speed+state.flaps*.16+(state.gear?.4:0);
  let vertical=state.speed*Math.sin(state.pitch)*.62+(lift-5.5)*.12;
  state.vs=vertical*196.85;
  state.pos.y+=vertical*dt;
  state.pos.y=Math.max(0,state.pos.y);
  let forward=new THREE.Vector3(Math.sin(state.yaw),0,-Math.cos(state.yaw));
  state.pos.addScaledVector(forward,state.speed*.45*dt);
  state.speed=Math.max(0,state.speed-drag*dt);
  state.pos.x=clamp(state.pos.x,-5000,5000);state.pos.z=clamp(state.pos.z,-9000,1500);
  state.pitch=clamp(state.pitch,-.65,.65);
  state.throttle=clamp(state.throttle,0,1);
 }
 plane.position.copy(state.pos);plane.rotation.order='YXZ';plane.rotation.y=state.yaw;plane.rotation.x=-state.pitch;plane.rotation.z=-state.roll;
 prop.rotation.z+=dt*(state.throttle*80+5);
 let forward=new THREE.Vector3(Math.sin(state.yaw),0,-Math.cos(state.yaw));
 let target,look;
 if(state.view==='cockpit'){target=state.pos.clone().add(new THREE.Vector3(0,.65,0)).addScaledVector(forward,-1.1);look=state.pos.clone().addScaledVector(forward,80).add(new THREE.Vector3(0,2,0))}
 else if(state.view==='orbit'){let t=performance.now()*.00018;target=state.pos.clone().add(new THREE.Vector3(Math.sin(t)*34,12,Math.cos(t)*34));look=state.pos.clone()}
 else{target=state.pos.clone().add(new THREE.Vector3(0,9,0)).addScaledVector(forward,-32);look=state.pos.clone().addScaledVector(forward,65)}
 camera.position.lerp(target,1-Math.pow(.001,dt));camera.lookAt(look);
}
function render(now){let dt=Math.min(.04,(now-last)/1000);last=now;update(dt);renderer.render(scene,camera);updateUI(now);requestAnimationFrame(render)}
let lastUI=0;function updateUI(now){if(now-lastUI<100)return;lastUI=now;let kts=Math.round(state.speed*.92),alt=Math.round(state.pos.y*3.28084),heading=(Math.round(THREE.MathUtils.radToDeg(state.yaw))+360)%360;
document.querySelector('#speed').textContent=String(kts).padStart(3,'0');document.querySelector('#alt').innerHTML=String(alt).padStart(4,'0')+' <small>FT</small>';document.querySelector('#vs').innerHTML=(state.vs>=0?'+':'')+String(Math.round(state.vs)).padStart(3,'0')+' <small>FPM</small>';document.querySelector('#hdg').textContent=String(heading).padStart(3,'0')+'°';document.querySelector('#thr').textContent=Math.round(state.throttle*100)+'%';document.querySelector('#powerLabel').textContent=Math.round(state.throttle*100)+'%';document.querySelector('#throttle').value=Math.round(state.throttle*100);document.querySelector('#attSky').style.transform=`rotate(${state.roll*57.3}deg) translateY(${state.pitch*35}px)`;document.querySelector('#clock').textContent=new Date().toISOString().slice(11,19);document.querySelector('#pos').textContent=state.pos.y<4?'RUNWAY · 09':'FREE FLIGHT';}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
document.querySelector('#simState').textContent='LIVE';toast('FLIGHT SYSTEMS ONLINE');requestAnimationFrame(render);
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
