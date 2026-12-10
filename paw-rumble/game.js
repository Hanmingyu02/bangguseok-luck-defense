import * as T from './vendor/three.module.js';

const $ = s => document.querySelector(s);
const canvas = $('#game');
const wide = matchMedia('(pointer:fine)');
const view = {w:0,h:0};
let renderer;
try {
  renderer = new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
} catch {
  $('#desc').textContent='이 기기에서 WebGL을 열 수 없어요. 브라우저의 그래픽 가속을 켜거나 다른 브라우저에서 열어 보세요.';
  $('#start').disabled = $('#local').disabled = true;
  throw new Error('WebGL unavailable');
}
renderer.setPixelRatio(Math.min(devicePixelRatio,wide.matches?1.6:1.35));
renderer.shadowMap.enabled=wide.matches;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.22;
const scene = new T.Scene();
scene.background=new T.Color(0x514660);
scene.fog=new T.FogExp2(0x514660,.016);
const camera=new T.PerspectiveCamera(40,1,.1,240);
scene.add(new T.HemisphereLight(0xffe6d0,0x8782ba,2.3));
const sun=new T.DirectionalLight(0xffd4a2,3.15);
sun.position.set(-13,25,8);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-15,right:15,top:13,bottom:-15,near:1,far:55});
sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.035;scene.add(sun);
const rim=new T.DirectionalLight(0xb6d8ff,1.7);rim.position.set(0,12,-16);scene.add(rim);

const sphere=new T.SphereGeometry(1,20,14);
const box=new T.BoxGeometry(1,1,1);
const ring=new T.RingGeometry(.86,1,40);
const cylinder=new T.CylinderGeometry(1,1,1,64);
const mats=new Map();
function mat(c,glow=false){
  const key=c+':'+glow;
  if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color:c,roughness:glow?.45:.83,emissive:glow?c:0,emissiveIntensity:glow?.5:0}));
  return mats.get(key);
}
function mesh(parent,geo,c,x,y,z,sx,sy,sz,shadow=false,glow=false){
  const m=new T.Mesh(geo,mat(c,glow));m.position.set(x,y,z);m.scale.set(sx,sy,sz);
  m.castShadow=shadow;parent.add(m);return m;
}
const orb=(p,c,x,y,z,a,b,d,sh=true)=>mesh(p,sphere,c,x,y,z,a,b,d,sh);
const block=(p,c,x,y,z,a,b,d,sh=false,g=false)=>mesh(p,box,c,x,y,z,a,b,d,sh,g);
const disk=(p,c,x,y,z,a,b,d)=>mesh(p,cylinder,c,x,y,z,a,b,d);
const DECK=10.1;
disk(scene,0x273d58,0,-2.65,0,10.2,4.2,10.2);
disk(scene,0xe09d4d,0,-.52,0,10.24,.51,10.24);
disk(scene,0x306e72,0,-.13,0,DECK,.26,DECK).receiveShadow=true;
disk(scene,0x4b8788,0,.009,0,7.85,.016,7.85).receiveShadow=true;
for(let i=0;i<48;i++){
  const a=i*Math.PI/24;
  const m=block(scene,i%2?0x22364d:0xf9c05e,9.58*Math.sin(a),.042,9.58*Math.cos(a),1.09,.06,.55,false,i%2===0);
  m.rotation.y=a;
}
function groundRing(radius,c,y=.031){
  const r=mesh(scene,ring,c,0,y,0,radius,radius,1);r.rotation.x=-Math.PI/2;return r;
}
groundRing(8.9,0xe6b671);
groundRing(2.8,0x579798);
groundRing(1.4,0x83afad);
for(let i=0;i<4;i++){
 const a=i*Math.PI/2; const m=block(scene,0x8db8ac,3.7*Math.sin(a),.035,3.7*Math.cos(a),.08,.025,1.25);m.rotation.y=a;
}
for(let i=0;i<16;i++){
 const a=i*Math.PI/8;
 block(scene,0xf4b078,10.02*Math.sin(a),-.66,10.02*Math.cos(a),.39,.24,.42,false,true).rotation.y=a;
}
const sky=new T.Group();scene.add(sky);
orb(sky,0xffbe83,-25,14,-54,5.2,5.2,5.2,false).material= new T.MeshBasicMaterial({color:0xffc48a});
let seed=431;
const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
for(let i=0;i<64;i++){
 const a=rnd()*Math.PI*2, r=16+rnd()*46, w=1.1+rnd()*3.4, h=3+rnd()*19;
 const x=Math.cos(a)*r,z=Math.sin(a)*r, y=-18+h*.5;
 block(sky,[0x3b4163,0x544964,0x485270,0x63506c][i%4],x,y,z,w,h,w);
 for(let j=0;j<3;j++){
  block(sky,j%2?0xe5a35a:0x8fb3d8,x,y+h/2-j*.73-.6,z+w/2+.01,w*.57,.11,.035,false,true);
 }
}
for(let i=0;i<18;i++){
 const a=rnd()*Math.PI*2,r=27+rnd()*45;
 orb(sky,0xcd9ea8,Math.cos(a)*r,5+rnd()*16,Math.sin(a)*r,2+rnd()*6,.26+rnd()*.55,1+rnd()*2,false);
}

const types=[
 ['코기',0xd99253,0xffdfaa,0x18c7a8,'dog'], ['토끼',0xb594dd,0xf6ddfd,0xf7b068,'rabbit'],
 ['판다',0xe9e0ce,0xfff4dc,0x65a9ff,'panda'], ['여우',0xec814d,0xffddbb,0xf2687b,'fox'],
 ['고양이',0x7e98ba,0xdce5fa,0x71d8d9,'cat'], ['곰',0x9e673f,0xe2b78e,0xc397f6,'bear'],
 ['햄스터',0xc89874,0xffddbb,0xffaa68,'bear'], ['시바',0xe4ba74,0xffe7ae,0x99c57c,'dog']
];
const roster=[];
const indicatorMat=new T.MeshBasicMaterial({color:0xffdc78,side:T.DoubleSide});
const indicator2=new T.MeshBasicMaterial({color:0x89dbff,side:T.DoubleSide});
const shadowMat=new T.MeshBasicMaterial({color:0x142f39,transparent:true,opacity:.23,depthWrite:false});
const circle=new T.CircleGeometry(1,22);circle.rotateX(-Math.PI/2);
function pet(i){
 const [name,fur,cream,band,kind]=types[i], root=new T.Group(), rig=new T.Group();
 root.add(rig);scene.add(root);
 const shade=new T.Mesh(circle,shadowMat);scene.add(shade);
 const pointer=new T.Mesh(new T.ConeGeometry(.23,.34,5),i===0?indicatorMat:indicator2);pointer.rotation.z=Math.PI;pointer.visible=false;root.add(pointer);pointer.position.y=2.77;
 orb(rig,fur,0,.88,0,.52,.69,.44);
 orb(rig,cream,0,.85,.31,.39,.50,.21);
 orb(rig,band,0,1.28,0,.52,.12,.42);
 const head=new T.Group();rig.add(head);head.position.y=1.66;
 orb(head,fur,0,0,.045,.62,.52,.53);
 orb(head,cream,0,-.20,.43,.39,.23,.23);
 orb(head,0x211e32,0,-.125,.638,.14,.082,.075);
 const earRound=['bear','panda'].includes(kind);
 for(const s of [-1,1]){
  const ar=s*.43, eyes=kind==='panda'?0x352b39:fur;
  const h=kind==='rabbit'?.44:earRound?.22:.28;
  const ear=orb(head,earRound&&kind==='panda'?0x352b39:fur,ar,.39+(kind==='rabbit'?.19:0),0,.22,h,.18);
  ear.rotation.z=-s*.30;
  const inner=orb(head,0xe8a89a,ar,.42+(kind==='rabbit'?.20:0),.129,.114,h*.65,.064,false);inner.rotation.z=-s*.30;
  if(kind==='panda')orb(head,eyes,s*.267,.007,.477,.157,.179,.077,false).rotation.z=s*.32;
  orb(head,0x241e32,s*.246,.047,.520,.064,.090,.045,false);
  orb(head,0xfff4e4,s*.246-.015,.077,.558,.021,.027,.015,false);
  orb(head,0xe98f80,s*.421,-.136,.449,.084,.049,.037,false);
 }
 orb(head,0x633c47,0,-.27,.624,.077,.032,.018,false);
 const arms=[],feet=[];
 for(const s of [-1,1]){
  const arm=new T.Group();arm.position.set(s*.44,1.03,0);rig.add(arm);
  orb(arm,fur,s*.15,-.18,.03,.21,.36,.22);orb(arm,cream,s*.19,-.40,.095,.19,.17,.205);arms.push(arm);
  const foot=orb(rig,cream,s*.27,.21,.12,.238,.235,.327);feet.push(foot);
 }
 const tail=orb(rig,fur,0,.72,-.43,.18,.39,.17);tail.rotation.x=-.65;
 return {name,root,rig,shade,pointer,arms,feet,head,tail,phase:0,gait:0,stride:0,land:0,throwPose:0,thrown:0,fallSpin:0,airtime:0,x:0,z:0,y:0,vx:0,vz:0,vy:0,fx:0,fz:1,hp:100,alive:true,held:null,holder:null,bot:i>0,cd:0,stun:0,swing:0,dash:0,brain:0,input:[0,0],fall:false};
}

for(let i=0;i<8;i++)roster.push(pet(i));
const dust=new T.IcosahedronGeometry(1,0);
const particles=[];
for(let i=0;i<32;i++){
 const m=mesh(scene,dust,i%2?0xffdc84:0xfff0d8,0,0,0,.1,.1,.1,false,true);m.visible=false;particles.push({m,life:0,x:0,z:0,y:0});
}
function burst(x,y,z,n=8){
 for(let i=0;i<n;i++){
  const p=particles.find(p=>p.life<=0);if(!p)break;
  p.life=.22+rnd()*.25;p.m.visible=true;p.m.position.set(x,y,z);
  p.x=(rnd()-.5)*8;p.z=(rnd()-.5)*8;p.y=2+rnd()*5;
 }
}

const keys=new Set(), just=new Set();
const maps=[['KeyA','KeyD','KeyW','KeyS','KeyF','KeyG','Space','KeyH','KeyR'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyJ','KeyK','KeyL','KeyI','KeyO']];
const relevant=new Set(maps.flat());
const carryText=$('#carry'),mobileTip=$('#mobile-tip');
const throwButton=$('#actions [data-key=KeyR]');
const quiet=matchMedia('(prefers-reduced-motion: reduce)');
const mix=(a,b,t)=>a+(b-a)*t;
const ease=(a,b,rate,dt)=>mix(a,b,1-Math.exp(-rate*dt));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
function carryHUD(){
 const p1=roster[0],p2=roster[1];
 const text=p1.held?(wide.matches?'R · '+p1.held.name+' 던지기':p1.held.name+' 잡았어! 던지기 버튼을 눌러'):(local&&p2.held?'2P · O로 '+p2.held.name+' 던지기':'');
 if(carryText.textContent!==text)carryText.textContent=text;
 carryText.hidden=state!=='play'||!text;
 mobileTip.hidden=state!=='play'||wide.matches||!!text||time<79;
 throwButton.classList.toggle('ready',!!p1.held);
 throwButton.classList.toggle('idle',!p1.held);
}
let state='menu', local=false, time=85, grace=0, elapsed=0, shake=0, px=0,pz=0, pointerId=null, lastHUD='';
let audio;
function sound(freq, duration=.09){
 if(!audio||audio.state!=='running')return;
 const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;
 o.type='triangle';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*.48,t+duration);
 v.gain.setValueAtTime(.075,t);v.gain.exponentialRampToValueAtTime(.001,t+duration);
 o.connect(v).connect(audio.destination);o.start(t);o.stop(t+duration);
}
function positions(){
 roster.forEach((p,i)=>{
  const a=i*Math.PI/4, r=i===0?3.7:5.8;
  Object.assign(p,{x:Math.sin(a)*r,z:Math.cos(a)*r,y:0,vx:0,vz:0,vy:0,fx:-Math.sin(a),fz:-Math.cos(a),hp:100,alive:true,held:null,holder:null,bot:i>(local?1:0),cd:0,stun:0,swing:0,dash:0,brain:.1+i*.05,fall:false,input:[0,0],phase:i*.62,gait:0,stride:0,land:0,throwPose:0,thrown:0,fallSpin:0,airtime:0});
  p.root.visible=true;p.shade.visible=true;p.pointer.visible=false;p.rig.rotation.set(0,0,0);p.root.rotation.y=Math.atan2(p.fx,p.fz);
 });
}
positions();
function controls(){
 const active=state==='play';
 $('.hud').hidden=!active;$('#meter').hidden=!active;$('#menu').hidden=state==='menu';
 $('#touch').hidden=!active||wide.matches;
 $('#welcome').hidden=active;
 $('#controls').hidden=!active;$('#p2keys').hidden=!local;carryHUD();
}
function start(two){
 try{audio??=new AudioContext();audio.resume().catch(()=>{});}catch{}
 local=two;time=85;grace=.7;shake=0;lastHUD='';keys.clear();just.clear();resetStick();
 positions();roster[0].pointer.visible=true;roster[1].pointer.visible=local;
 state='play';controls();sound(420);
}
function goMenu(){
 state='menu';keys.clear();just.clear();resetStick();positions();
 $('#title').innerHTML='포우<br>럼블';$('#desc').innerHTML='옥상 경기장에서 벌어지는 8인 동물 난투.<br>밀치고, 붙잡고, 가장자리 밖으로 던져!';
 $('#start').textContent='혼자 플레이';controls();
}
$('#start').onclick=()=>start(false);$('#local').onclick=()=>start(true);$('#menu').onclick=goMenu;
function finish(winner){
 state='result';controls();resetStick();
 $('#title').textContent=winner?(winner.bot?'경기 종료':local?(winner===roster[0]?'1P 승리!':'2P 승리!'):'승리!'):'무승부';
 $('#desc').textContent=winner?winner.name+' · 옥상 난투 최종 승자':'마지막 두 선수가 동시에 떨어졌어.';
 $('#start').textContent='다시 혼자 플레이';sound(winner&&!winner.bot?780:150,.24);
}
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'&&state!=='menu'){goMenu();return;}
 if(state!=='play'||!relevant.has(e.code))return;
 if(e.target instanceof HTMLButtonElement&&(e.code==='Space'))e.target.blur();
 if(!keys.has(e.code)&&!e.repeat)just.add(e.code);
 keys.add(e.code);e.preventDefault();
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{keys.clear();just.clear();resetStick();});
function resetStick(){px=pz=0;pointerId=null;$('#knob').style.transform='';}
const stick=$('#stick');
function point(e){
 const b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2;
 const s=Math.max(36,Math.hypot(x,z));px=x/s;pz=z/s;
 $('#knob').style.transform='translate('+px*33+'px,'+pz*33+'px)';
}
stick.onpointerdown=e=>{e.preventDefault();if(pointerId!==null)return;pointerId=e.pointerId;stick.setPointerCapture(e.pointerId);point(e);};
stick.onpointermove=e=>{if(e.pointerId===pointerId)point(e);};
stick.onlostpointercapture=stick.onpointerup=stick.onpointercancel=e=>{if(e.pointerId===pointerId)resetStick();};
for(const b of document.querySelectorAll('#actions button')){
 b.onpointerdown=e=>{e.preventDefault(); if(state==='play')just.add(b.dataset.key);};
 b.onclick=e=>{if(e.detail===0&&state==='play')just.add(b.dataset.key);};
}
wide.addEventListener('change',controls);

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function target(p,max=Infinity,aim=false){
 let best=null;
 for(const q of roster){
  if(q===p||!q.alive||q.fall||q.holder)continue;
  const d=distance(p,q);
  if(d>=max)continue;
  if(aim&&((q.x-p.x)*p.fx+(q.z-p.z)*p.fz)/Math.max(.01,d)<.08&&d>.85)continue;
  if(Math.abs(p.y-q.y)>1.2)continue;
  max=d;best=q;
 }
 return best;
}
function release(p,power){
 const q=p.held;if(!q)return;
 p.held=q.holder=null;
 q.vx=p.vx*.35+p.fx*power;q.vz=p.vz*.35+p.fz*power;q.vy=power?6.0+.07*power:0;
 if(power){p.throwPose=.33;q.thrown=.72;q.fallSpin=p.fx>=0?1:-1;q.stun=.85;q.hp=Math.max(0,q.hp-12);burst(q.x,q.y+.8,q.z,10);if(!p.bot){shake=.10;sound(225,.14);}}
}
function hit(p,q,strength,damage){
 const dx=q.x-p.x,dz=q.z-p.z,h=Math.hypot(dx,dz);
 const weight=1+(100-q.hp)/170;
 q.vx+=(h>.04?dx/h:p.fx)*strength*weight;q.vz+=(h>.04?dz/h:p.fz)*strength*weight;
 q.vy=Math.max(q.vy,strength*.27);
 q.hp=Math.max(0,q.hp-damage);
 q.stun=q.hp===0?1.45:.34;
 
 if(q.held)release(q,0);
 burst(q.x,q.y+1,q.z);
 if(!p.bot||!q.bot){shake=.13;sound(135);}
}
function act(p,a){
 if(p.stun>0||p.holder||p.fall||grace>0)return;
 if(a===2){if(p.y<.045&&Math.hypot(p.x,p.z)<DECK){p.vy=p.held?4.8:6.7;if(!p.bot)sound(315);}return;}
 if(a===4){if(p.held){p.cd=.5;release(p,14.5);}return;}
 if(p.cd>0)return;
 if(a===0){
  p.cd=.45;p.swing=.24;
  const q=target(p,1.85,true);if(q)hit(p,q,7.1,20);
 }else if(a===1){
  if(p.held)return;
  const q=target(p,1.55,true);p.cd=q?.28:.23;p.swing=.15;
  if(q&&!q.held){q.holder=p;p.held=q;p.grabTime=p.bot?1.8:4.2;if(!p.bot)sound(290,.10);}
 }else{
  p.cd=.94;p.dash=.26;p.ram=false;p.vx=mix(p.vx,p.fx*14,.67);p.vz=mix(p.vz,p.fz*14,.67);
  if(!p.bot)sound(260);
 }
}
function logic(dt){
 time-=dt;grace=Math.max(0,grace-dt);
 for(const p of roster){
  if(!p.alive)continue;
  p.land=Math.max(0,p.land-dt);p.throwPose=Math.max(0,p.throwPose-dt);p.thrown=Math.max(0,p.thrown-dt);
  if(p.holder)continue;
  p.cd=Math.max(0,p.cd-dt);p.stun=Math.max(0,p.stun-dt);if(p.hp===0&&p.stun===0)p.hp=36;p.swing=Math.max(0,p.swing-dt);p.dash=Math.max(0,p.dash-dt);
  let mx=0,mz=0,choice=-1;
  if(p.fall){if(p.held)release(p,0);}
  else if(!p.bot){
   const k=maps[p===roster[0]?0:1];
   mx=Number(keys.has(k[1]))-Number(keys.has(k[0]));mz=Number(keys.has(k[3]))-Number(keys.has(k[2]));
   if(p===roster[0]&&Math.hypot(px,pz)>.12){mx=px;mz=pz;}
   for(const j of [2,3,0,1,4])if(just.has(k[j+4]))choice=j;
  } else {
   p.brain-=dt;
   if(p.brain<=0){
    const q=target(p); p.brain=.15+rnd()*.16;
    const edge=Math.hypot(p.x,p.z);
    if(p.held){
     p.input=edge>2?[p.x,p.z]:[p.fx,p.fz];if(edge>6.6||p.grabTime<.33)choice=4;
    }else if(edge>8.3&&(!q||distance(p,q)>1.4))p.input=[-p.x,-p.z];
    else if(q){
     p.input=[q.x-p.x,q.z-p.z];
     const d=distance(p,q);
     if(d<1.65&&rnd()<.72)choice=d<1.25&&rnd()<.28?1:0;
     if(d>1.9&&d<4.2&&edge<6&&rnd()<.09)choice=3;
    }else p.input=[-p.x,-p.z];
   }
   [mx,mz]=p.input;const r=Math.hypot(mx,mz);if(r>.2){const n=Math.max(1,r/.86);mx/=n;mz/=n;}
  }
  const m=Math.hypot(mx,mz);
  if(m>.13&&!p.fall&&p.stun===0&&p.dash===0){
   const prev=Math.atan2(p.fx,p.fz), next=Math.atan2(mx,mz);
   const face=prev+clamp(turn(prev,next),-dt*15,dt*15);
   p.fx=Math.sin(face);p.fz=Math.cos(face);
  }
  if(choice!==-1)act(p,choice);
  if(p.held){p.grabTime-=dt;if(p.grabTime<0)release(p,0);}
  if(!p.fall){
   const move=p.stun<=0&&p.dash<=0;
   const speed=(p.bot?4.00:5.75)*(p.held?.73:1);
   const rate=p.dash>0?1.3:p.stun>0?(p.thrown>0?.55:2.15):p.y>.1?4.4:m>.13?9.4:11.2;
   p.vx=ease(p.vx,move?mx/Math.max(1,m)*speed:0,rate,dt);
   p.vz=ease(p.vz,move?mz/Math.max(1,m)*speed:0,rate,dt);
   if(p.dash>0&&!p.ram){
    const q=target(p,1.38,true);if(q){hit(p,q,9.2,25);p.ram=true;}
   }
  }
  p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;
  if(!p.fall&&Math.hypot(p.x,p.z)>DECK+.22&&p.y<.18){
   p.fall=true;p.vy=Math.min(p.vy,0);if(p.held)release(p,0);
  }
  if(p.y>0||p.vy||p.fall)p.vy-=19*dt;
  if(p.y>0.10||p.fall)p.airtime+=dt;
  if(p.y<0&&!p.fall){if(p.airtime>.14){p.land=.19;if(!p.bot&&p.airtime>.37)burst(p.x,.14,p.z,4);}p.airtime=0;p.y=0;p.vy=0;}
  if(p.y<-9){p.alive=false;if(!p.bot)sound(86,.3);}
 }
 for(const p of roster){
  if(!p.alive||p.fall||p.holder)continue;
  for(let j=roster.indexOf(p)+1;j<roster.length;j++){
   const q=roster[j];if(!q.alive||q.fall||q.holder||Math.abs(q.y-p.y)>1)continue;
   const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);
   if(d>0&&d<.91){const k=(.91-d)/d*.5;p.x-=dx*k;p.z-=dz*k;q.x+=dx*k;q.z+=dz*k;}
  }
 }
 for(const p of roster){
  if(!p.holder)continue;
  const q=p.holder, carryDist=.80, a=p.y===0?.48:.62;
  p.x=ease(p.x,q.x+q.fx*carryDist,28,dt);p.z=ease(p.z,q.z+q.fz*carryDist,28,dt);
  p.y=ease(p.y,q.y+a,25,dt);p.vx=p.vz=p.vy=0;p.fx=-q.fx;p.fz=-q.fz;
 }
 const alive=roster.filter(p=>p.alive&&!p.fall);
 const stillPlaying=alive.some(p=>!p.bot);
 if(alive.length<=1||!stillPlaying||time<=0){finish(alive.sort((a,b)=>b.hp-a.hp)[0]);}
 const hud=alive.length+'명 생존|'+Math.max(0,Math.ceil(time));
 if(hud!==lastHUD){const [left,sec]=hud.split('|');$('#score').textContent=left;$('#timer').textContent=sec+'초';lastHUD=hud;}
 $('progress').value=roster[0].alive&&!roster[0].fall?roster[0].hp:0;
 carryHUD();
}
function animate(p,i,dt){
 const demo=state==='menu', spotlight=demo&&i<3;
 p.root.visible=demo?spotlight:p.alive;p.shade.visible=p.root.visible&&!p.fall;
 if(!p.root.visible)return;
 const xx=demo?2.8+i*2.25:p.x, zz=demo?2.2-i*1.4:p.z;
 const v=Math.hypot(p.vx,p.vz), grounded=demo||p.y<.09&&!p.fall&&!p.holder;
 p.gait=ease(p.gait,grounded&&!demo?clamp(v/5.2,0,1):0,grounded?12:17,dt);
 p.phase=(p.phase+dt*(4.5+v*1.15))%(Math.PI*2);
 const sway=Math.sin(p.phase), opposite=-sway;
 const lean=clamp(v/16,0,.31), lateral=clamp((p.vx*p.fz-p.vz*p.fx)*.044,-.29,.29);
 const bounce=grounded?Math.abs(Math.sin(p.phase))*.145*p.gait:0;
 const impact=p.land>0?Math.sin(Math.PI*(p.land/.19))*.12:0;
 const stretch=grounded?0:clamp(p.vy*.017,-.09,.12);
 const floating=demo?Math.sin(elapsed*2.5+i)*.026:0;
 p.root.position.set(xx,p.y+.043+bounce+floating,zz);
 const rot=demo?-.06+i*.15:Math.atan2(p.fx,p.fz);
 p.root.rotation.y+=turn(p.root.rotation.y,rot)*(1-Math.exp(-dt*19));
 const hurt=p.stun>0&&!p.thrown?Math.sin(elapsed*28+i)*.20:0;
 const tumble=p.fall?(p.airtime*4.4+p.fallSpin*.6):(p.thrown?(1-p.thrown/.72)*2.8:0);
 p.rig.rotation.z=ease(p.rig.rotation.z, p.fall?Math.sin(tumble)*.47:p.holder?.21:lateral+sway*.065*p.gait+hurt,13,dt);
 p.rig.rotation.x=ease(p.rig.rotation.x,p.fall||p.thrown?tumble:p.holder?-.28: p.throwPose>0?-.30: lean + (grounded?0:-p.vy*.022),16,dt);
 const squash=1-impact+stretch+Math.sin(elapsed*3+i)*.012;
 p.rig.scale.set(ease(p.rig.scale.x,1+impact*.74,15,dt),ease(p.rig.scale.y,squash,17,dt),ease(p.rig.scale.z,1+impact*.74,15,dt));
 p.head.rotation.z=ease(p.head.rotation.z,demo?Math.sin(elapsed*1.6+i)*.12:-p.rig.rotation.z*.39,11,dt);
 p.tail.rotation.z=Math.sin(p.phase*1.5+i)*(.12+p.gait*.32);
 for(let j=0;j<2;j++){
   const limb=p.arms[j], foot=p.feet[j], phase=j?sway:opposite;
   const armX=p.throwPose>0?-1.78+(1-p.throwPose/.33)*1.1:p.held?-1.30:p.holder||p.fall?-1.15+Math.sin(elapsed*18+j*3)*.56:(!grounded?-.58:phase*.82*p.gait);
   limb.rotation.x=ease(limb.rotation.x,j===1&&p.swing>0?-1.88:armX,21,dt);
   limb.rotation.z=ease(limb.rotation.z,(j?1:-1)*(p.held?.15:p.fall?.6:.12+.14*p.gait),12,dt);
   foot.position.z=ease(foot.position.z,.12+phase*.29*p.gait+(grounded?0:j?.12:-.07),24,dt);
   foot.position.y=ease(foot.position.y,.21+Math.max(0,phase)*.24*p.gait+(grounded?0:.11),24,dt);
   foot.rotation.x=ease(foot.rotation.x,phase*.45*p.gait+(grounded?0:.18),20,dt);
 }
 p.shade.position.set(xx,.059,zz);
 const sh=clamp(1-p.y*.24,.45,1);
 p.shade.scale.set(.66*sh,.94,.52*sh);
 p.pointer.position.y=2.73+Math.sin(elapsed*5)*.10;
}
const look=new T.Vector3();
function render(dt){
 let w=canvas.clientWidth,h=canvas.clientHeight;
 if(w&&h&&(w!==view.w||h!==view.h)){view.w=w;view.h=h;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
 const portrait=w/h<.82;
 const demo=state==='menu';
 const damp=!quiet.matches&&shake>0?Math.sin(elapsed*88)*shake*.8:0;
 const fit=Math.max(1,.655/Math.max(.25,camera.aspect));
 const camY=demo?(portrait?15:9.4):(portrait?24*fit:18);
 const camZ=demo?(portrait?23:18):(portrait?35*fit:23);
 camera.position.set(damp,camY,camZ);
 look.set(demo?(portrait?2.1:0):0,demo?1.03:0,demo?(portrait?-1:0):0);camera.lookAt(look);
 roster.forEach((p,i)=>animate(p,i,dt));
 for(const p of particles)if(p.life>0){p.life-=dt;p.m.visible=p.life>0;p.m.position.x+=p.x*dt;p.m.position.y+=p.y*dt;p.m.position.z+=p.z*dt;p.y-=16*dt;p.m.rotation.y+=dt*8;}
 renderer.render(scene,camera);
}
let last=performance.now(), acc=0;
renderer.setAnimationLoop(now=>{
 const dt=Math.min(.075,(now-last)/1000);last=now;elapsed+=dt;shake=Math.max(0,shake-dt);
 acc+=dt;const step=1/60;
 while(acc>=step){if(state==='play'){logic(step);just.clear();}acc-=step;}
 render(dt);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();just.clear();resetStick();}});
controls();