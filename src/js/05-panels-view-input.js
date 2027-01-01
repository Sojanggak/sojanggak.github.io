// ---------------- 패널: 가구 목록 ----------------
function renderLib(){const L=$('libList');L.innerHTML='';for(const[k,T]of Object.entries(types).sort((a,b)=>a[1].name.localeCompare(b[1].name,'ko'))){
  const r=el('div','lib-row'),b=el('button','b lib-item'),s=el('span'),sw=el('i','sw');sw.style.background=T.color;s.append(sw,document.createTextNode(T.name));
  b.append(s,el('small',null,`${Math.round(T.w*1000)}×${Math.round(T.d*1000)}×${Math.round(T.h*1000)}`));
  b.onclick=()=>{const t=controls?controls.target:{x:W/2,z:TL/2};placeNew(k,0,Math.min(W,Math.max(0,t.x)),Math.min(TL,Math.max(BL,t.z)));};r.append(b);
  if(T.custom){const x=el('button','b del','×');x.title='목록에서 빼기';x.setAttribute('aria-label',T.name+' 목록에서 빼기');x.onclick=()=>{if(items.some(i=>i.type===k)){toast('배치된 가구를 먼저 지워 주세요');return;}pushUndo();delete types[k];renderLib();changed();};r.append(x);}
  L.append(r);}}
$('cKind').onchange=()=>{$('cColsRow').hidden=$('cKind').value!=='cabinet';};
$('cAdd').onclick=()=>{const key='c'+Date.now().toString(36);
  types[key]=cleanType({name:($('cName').value||'가구').trim(),w:$('cW').value/1000,d:$('cD').value/1000,h:$('cH').value/1000,color:$('cC').value,kind:$('cKind').value,cols:$('cCols').value},null);
  renderLib();placeNew(key,0,W/2,TL/2);toast('목록에 추가했어요. 다음부터 위 목록에서 바로 놓을 수 있어요');};


// ---------------- 문 ----------------
let mainOpen=false,partOpen=false,mainT=0,partT=0;
function toggleMain(){if(!mainOpen&&WARM.on){if(!WARM.after.length)WARM.after.push(()=>{if(!mainOpen)toggleMain();});warmUI();return;}mainOpen=!mainOpen;if(mainOpen&&performance.now()>3000)try{lzOpen();}catch(_){}if(mainOpen&&VISITOR&&!guideSeen){guideSeen=true;setTimeout(()=>{try{tipsStart();}catch(_){}},900);}if(mainOpen&&VISITOR&&AUD.on&&!AUD.started)try{audStart();}catch(_){}$('bMain').textContent=mainOpen?'현관문 닫기':'현관문 열기';$('bMain').classList.toggle('on',mainOpen);}
function togglePart(){partOpen=!partOpen;$('bPart').textContent=partOpen?'칸막이 문 닫기':'칸막이 문 열기';$('bPart').classList.toggle('on',partOpen);}
$('bMain').onclick=toggleMain;$('bPart').onclick=togglePart;
const doorMeshes=[];scene.traverse(o=>{if(o.isMesh&&o.userData.door)doorMeshes.push(o);});

// ---------------- 시점 ----------------
let walk=false,yaw=0,pitch=0;const keys={};
let baseFov=null;
/* v268: 관리자 시작 시점 저장·불러오기(이 브라우저) */function admViewApply(){let v=null;try{v=JSON.parse(localStorage.getItem('sj-admview')||'null');}catch(_){}if(!v||!Array.isArray(v.p))return false;if(walk)setWalk(false);corrMode=false;if(baseFov!=null){camera.fov=baseFov;camera.updateProjectionMatrix();}camera.position.set(...v.p);controls.target.set(...v.t);controls.update();return true;}
function setView(v){if(walk)setWalk(false);const t=Math.tan(10*Math.PI/180);corrMode=v==='corr';if(baseFov==null)baseFov=camera.fov;camera.fov=corrMode?82:baseFov;camera.updateProjectionMatrix();
  if(v==='corr'){camera.position.set(W/2,1.6,CZ1-.3);controls.target.set(W/2,1.62,TL-.5);controls.update();return;}
  if(v==='default'){camera.position.set(W/2,1.8,TL+2);controls.target.set(W/2,1.8-t*8,TL+2-8);}
  else if(v==='top'||v==='topw'||v==='roomw'){const room=v==='roomw';if(room)v='topw';const ty=Math.tan(camera.fov*Math.PI/360),asp=camera.aspect||1,cx=room?W/2:(NEED.x0+W)/2,cz=TL/2,ew=room?W+1.2:W-NEED.x0+.8,el_=TL+.8;
    const sw=v==='top'?ew:el_,sh=v==='top'?el_:ew,hgt=Math.max(sh/2/ty,sw/2/(ty*asp))*1.08;
    if(v==='top')camera.position.set(cx,hgt,cz+.001*hgt);else camera.position.set(cx-.001*hgt,hgt,cz);controls.target.set(cx,0,cz);}
  else if(v==='back'){camera.position.set(W/2,1.8,-2);controls.target.set(W/2,1.8-t*8,6);}
  controls.update();}
function setWalk(on,quiet){if(on)WALKPREF=true;if(!on&&pov){const g=objs.get(pov.id);if(g)g.visible=true;pov=null;}walk=on;controls.enabled=!on;$('bWalk').textContent=on?'걷기 끝내기':'걷기 모드';$('bWalk').classList.toggle('on',on);
  const d=new THREE.Vector3();camera.getWorldDirection(d);
  if(on){yaw=Math.atan2(-d.x,-d.z);pitch=CAMHOLD?Math.max(-.6,Math.min(.5,Math.asin(Math.max(-1,Math.min(1,d.y))))):0;camera.rotation.order='YXZ';if(CAMHOLD){}else if(camera.position.z>TL+.05)camera.position.set(Math.min(CX1-.5,Math.max(CX0+.5,camera.position.x)),1.6,Math.min(CZ1-.3,Math.max(CZ0+.3,camera.position.z)));else camera.position.set(Math.min(W-.3,Math.max(.3,camera.position.x)),1.6,Math.min(TL-.3,Math.max(.3,camera.position.z)));if(!quiet)toast(L('걷기 모드: W A S D로 걷기 · Shift 달리기 · ←→ 돌기 · 드래그로 둘러보기 · Esc 끝내기','Walk mode: W A S D to walk · Shift to run · ←→ to turn · drag to look · Esc to stop'));}
  else{controls.target.copy(camera.position).addScaledVector(d,2);controls.update();}}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
$('bWalk').onclick=()=>{setWalk(!walk);WALKPREF=walk;};
$('bAdmView').onclick=()=>{if(walk){toast('걷기 모드를 끝낸 뒤 저장해 주세요');return;}const r=v=>Math.round(v*1000)/1000;try{localStorage.setItem('sj-admview',JSON.stringify({p:camera.position.toArray().map(r),t:controls.target.toArray().map(r)}));toast('지금 시점을 관리자 시작 시점으로 저장했어요');}catch(_){toast('저장하지 못했어요');}};
$('bAdmViewGo').onclick=()=>{if(!admViewApply())toast('저장한 시작 시점이 없어요');};
function setDrop(cm){scrDrop=cm;for(const it of items)if(types[it.type].kind==='screen')rebuild(it);
  const sc=items.find(i=>types[i.type].kind==='screen');$('scrV').textContent=cm<=0?'올림':`${cm} cm`+(sc?` · 아래 끝 바닥에서 ${Math.round(((sc.y||0)-cm/100-.035)*100)} cm`:'');}
// ---------------- 시간대별 햇빛: 해 위치(그림자 방향)·빛 색 온도·하늘색 ----------------
const SEASON={now:{rise:7.4,set:17.25,max:31},winter:{rise:7.7,set:17.3,max:29},eq:{rise:6.4,set:18.6,max:52},summer:{rise:5.2,set:19.9,max:76}};
const lerpC=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),Math.max(0,Math.min(1,t)));
function applySun(){const t=+$('sunT').value,S=SEASON[$('sunS').value]||SEASON.now,D=+$('sunD').value,hh=Math.floor(t),mm=Math.round((t-hh)*60);
  const day=(t-S.rise)/(S.set-S.rise),up=day>0&&day<1,el=up?Math.sin(Math.PI*day)*S.max*Math.PI/180:0,az=up?90+180*day:0; // 해 뜨는 동쪽(90°) → 남쪽 → 지는 서쪽(270°)
  const rel=(az-D)*Math.PI/180,front=Math.cos(rel),hx=Math.sin(rel),hz=-Math.cos(rel),ce=Math.cos(Math.max(el,.05)),se=Math.sin(Math.max(el,.05));
  sun.target.position.set(W/2,0,5);sun.position.set(W/2+hx*ce*14,se*14,5+hz*ce*14);
  const lowK=Math.min(1,el/(25*Math.PI/180)),warm=lerpC(0xff8a3a,0xfff4e4,lowK);sun.color.copy(warm);
  sun.intensity=up?(front>0?.62:.08)*Math.min(1,el/(6*Math.PI/180))*(front>0?Math.min(1,.35+front):1):0;
  // 하늘: 밤 → 새벽·저녁 노을 → 낮
  const tw=up?Math.min(1,Math.min(day,1-day)*6):0,dusk=up?1-Math.min(1,el/(14*Math.PI/180)):0,night=up?0:Math.min(1,Math.min(Math.abs(t-S.rise),Math.abs(t-S.set))/1.2);
  let skyC=lerpC(0xffffff,0xffb27a,dusk*.9);if(!up)skyC=lerpC(0xff9c6a,0x1c2848,night);sky.material.color.copy(skyC);
  hemi.color.copy(up?lerpC(0xffd9b8,0xffffff,lowK):lerpC(0xd8d2ff,0xc8ccff,night));hemi.intensity=(up?.42+.16*tw:.42)*.6; // 밤에는 실내 조명이 켜진 정도로 유지
  const pre=up?'':' · 해가 진 시간',dir=up?(front>0?' · 창으로 햇빛이 들어와요':' · 해가 건물 반대편이에요'):'';
  $('sunV').textContent=`${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}${pre}${dir}`;LS.set('sj1315-sun',JSON.stringify([t,$('sunS').value,D]));try{beamUpdate();envLevel(up?.65+.35*lowK:.35);}catch(_){}}
{let v=null;try{v=JSON.parse(LS.get('sj1315-sun')||'null');}catch(e){}if(Array.isArray(v)){$('sunT').value=v[0];$('sunS').value=v[1]||'now';$('sunD').value=String(v[2]??180);}applySun();}
$('sunT').oninput=applySun;$('sunS').onchange=applySun;$('sunD').onchange=applySun;
$('bl').oninput=e=>{setBlind(+e.target.value,blAng);LS.set('sj1315-blind',JSON.stringify([blDrop,blAng]));};
$('ba').oninput=e=>{setBlind(blDrop,+e.target.value);LS.set('sj1315-blind',JSON.stringify([blDrop,blAng]));};
{let v=[0,0];try{v=JSON.parse(LS.get('sj1315-blind')||'[0,0]');}catch(e){}$('bl').value=+v[0]||0;$('ba').value=+v[1]||0;setBlind(+$('bl').value,+$('ba').value);}
$('scr').oninput=e=>{setDrop(+e.target.value);LS.set('sj1315-screen',e.target.value);};
const LGK={lgF:'f',lgB:'b',lgV:'v'};function saveLights(){LS.set('sj1315-light',JSON.stringify(['f','b','v'].map(k=>LIGHTS[k].on!==false?1:0)));}
function applyLights(v){['f','b','v'].forEach((k,i)=>{const on=!Array.isArray(v)||v[i]!==0;setLight(k,on);$(Object.keys(LGK).find(id=>LGK[id]===k)).checked=on;});}
for(const id in LGK)$(id).onchange=e=>{setLight(LGK[id],e.target.checked);saveLights();};
{let v=null;try{v=JSON.parse(LS.get('sj1315-light')||'null');}catch(e){}applyLights(v);}
$('bg').oninput=e=>{const v=+e.target.value,g=Math.round(v*25.5);scene.background=new THREE.Color(`rgb(${g},${g},${g})`);document.body.style.background=`rgb(${g},${g},${g})`;$('bgV').textContent=`${v} / 10`;};

// ---------------- 포인터 (OrbitControls보다 먼저 등록) ----------------
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),floorPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0),dragPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
function setRay(e){const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera);}
function floorHit(){const p=new THREE.Vector3();return ray.ray.intersectPlane(floorPlane,p)?p:null;}
function planeHit(){const p=new THREE.Vector3();return ray.ray.intersectPlane(dragPlane,p)?p:null;}
function visible(o){while(o){if(!o.visible)return false;o=o.parent;}return true;}
function pickDoor(){const exi=EXIN();const hs=ray.intersectObjects(doorMeshes.filter(m=>visible(m)&&(!exi||/^exh/.test(m.userData.door||''))),false);return hs.length?hs[0].object.userData.door:null;}
let ptr=null,spaceDown=false;
// 스페이스+드래그: 손 도구처럼 화면이 커서를 따라 상하좌우로 이동
const _pr=new THREE.Vector3(),_pu=new THREE.Vector3();
/* ━━━ 끌기 방향 설정 (v220 확정) ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   마우스로 끌 때의 모든 방향은 오직 이 DRAG 한 줄로만 정해요. 다른 기능을 고칠 때 이 값과
   dragLook / orbitBy / panBy 세 함수는 건드리지 않아요. (1 = three.js 기본, -1 = 반대)
   LOOK_X·LOOK_Y : 왼쪽 버튼 끌기(둘러보기 회전 · 걷기 시선) 좌우 · 상하
   PAN_X·PAN_Y   : 오른쪽 버튼 끌기 · 스페이스+끌기(바닥과 나란히 이동) 좌우 · 앞뒤
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const DRAG=Object.freeze({LOOK_X:1,LOOK_Y:-1,PAN_X:-1,PAN_Y:1}); /* v222: 왼쪽 끌기 상하좌우 반전(오른쪽으로 끌면 장면도 오른쪽, 아래로 끌면 장면도 아래) */
const PAN_SX=DRAG.PAN_X,PAN_SY=DRAG.PAN_Y;
const _osph=new THREE.Spherical(),_ooff=new THREE.Vector3();
function orbitBy(dx,dy){/* 왼쪽 버튼 둘러보기 회전 (OrbitControls 왼쪽 버튼 대신 직접) */const h=cv.clientHeight||innerHeight,k=2*Math.PI/h*(controls.rotateSpeed||1);
  if(true){/* v230: 어떤 상황에서도 시점을 돌리면 내 자리는 그대로, 고개만 돌림 */if(SEAT.on)controls.maxPolarAngle=Math.PI*.96;_ooff.copy(controls.target).sub(camera.position);const L0=Math.max(.12,_ooff.length());_osph.setFromVector3(_ooff);_osph.theta+=DRAG.LOOK_X*dx*k;_osph.phi+=DRAG.LOOK_Y*dy*k;_osph.phi=Math.max(.2,Math.min(Math.PI-.06,_osph.phi));_osph.radius=L0;_ooff.setFromSpherical(_osph);/* v268: 아래를 볼 때 바라보는 점이 바닥 밑으로 내려가 잘려 화면이 떨리던 문제 — 점을 시선 방향 그대로 바닥 위까지만 당김 */if(_ooff.y<0&&camera.position.y+_ooff.y<.001){const k=Math.max(.001,camera.position.y-.001)/(-_ooff.y);if(k<1)_ooff.multiplyScalar(Math.max(k,.12/L0));}controls.target.copy(camera.position).add(_ooff);camera.lookAt(controls.target);return;}
  _ooff.copy(camera.position).sub(controls.target);_osph.setFromVector3(_ooff);_osph.theta-=DRAG.LOOK_X*dx*k;_osph.phi-=DRAG.LOOK_Y*dy*k;
  _osph.phi=Math.max(.02,Math.min(controls.maxPolarAngle,_osph.phi));_osph.makeSafe();_ooff.setFromSpherical(_osph);camera.position.copy(controls.target).add(_ooff);camera.lookAt(controls.target);}
function dragLook(dx,dy){/* 걷기 시선 — 관리자 둘러보기(orbitBy)와 화면이 같은 쪽으로 움직이게 맞춤(v221 측정: 오른쪽으로 끌면 장면이 왼쪽, 아래로 끌면 장면이 위로) */yaw+=DRAG.LOOK_X*dx*.004;pitch=Math.max(-1.2,Math.min(1.2,pitch-DRAG.LOOK_Y*dy*.004));}
function panBy(dx,dy){camera.updateMatrixWorld();_pr.setFromMatrixColumn(camera.matrixWorld,0);_pr.y=0;_pr.normalize();
  camera.getWorldDirection(_pu);_pu.y=0;if(_pu.lengthSq()<1e-3){_pu.setFromMatrixColumn(camera.matrixWorld,1);_pu.y=0;}_pu.normalize();
  const dist=walk?2:camera.position.distanceTo(controls.target),s=2*dist*Math.tan(camera.fov*Math.PI/360)/cv.clientHeight;
  // 높이는 그대로, 바닥과 수평으로만 이동: 바닥을 잡고 끄는 방식(오른쪽으로 끌면 장면이 오른쪽으로, 아래로 끌면 장면이 다가옴)
  const v=_pr.multiplyScalar(PAN_SX*dx*s).add(_pu.multiplyScalar(PAN_SY*dy*s));v.y=0;
  if(walk){const p=camera.position;walkTry(p.x+v.x,p.z+v.z)||walkTry(p.x+v.x,p.z)||walkTry(p.x,p.z+v.z);}else{camera.position.add(v);controls.target.add(v);}}
cv.addEventListener('pointerdown',e=>{
  cv.focus();setRay(e);ptr={sx:e.clientX,sy:e.clientY,lx:e.clientX,ly:e.clientY,moved:false,btn:e.button,mode:'orbit'};
  if(e.button===0&&memoMode&&!spaceDown){const p=floorHit();if(p){ptr.mode='memo';ptr.m0=[snapG(p.x),snapG(p.z)];if(controls)controls.enabled=false;cv.setPointerCapture(e.pointerId);}return;}
  if((e.button===0&&spaceDown)||e.button===2){ptr.mode='pan';if(controls)controls.enabled=false;cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing';return;}
  if(e.button!==0)return;
  if(walk||pov||locked){if(walk)ptr.mode='look';return;} // 걷기·사람 시선에서는 가구를 집지 않고 시선만 움직임
  const hs=ray.intersectObjects(furnRoot.children,true);
  if(hs.length)hs[0].object.userData.fidX=undefined;
  if(hs.length&&!e.altKey){const f0=hs[0].object.userData.fid,b=items.find(i=>i.id===f0);if(b&&types[b.type].kind==='books'){const h=sysHostAt(b);if(h)hs[0].object.userData.fidX=h.id;}}
  if(hs.length&&preview){toast('미리보기 중이에요 · 아래에서 적용하거나 취소해 주세요');return;}
  if(hs.length&&!e.shiftKey&&hs[0].object.userData.bloc){const fid=hs[0].object.userData.fid,it=items.find(i=>i.id===fid);if(it&&types[it.type].kind==='system000'){const[key,t,k,r]=hs[0].object.userData.bloc.split('|');selectGroup(fid);ptr.mode='book';ptr.it=it;ptr.src={key,t,k:+k,r:+r};ptr.n=hs[0].object.userData.bk;ptr.obj=hs[0].object;if(controls)controls.enabled=false;cv.setPointerCapture(e.pointerId);return;}}
  if(hs.length&&e.shiftKey){toggleSel(hs[0].object.userData.fidX||hs[0].object.userData.fid);ptr.mode='none';if(controls)controls.enabled=false;return;}
  if(hs.length){const fid=hs[0].object.userData.fidX||hs[0].object.userData.fid,it=items.find(i=>i.id===fid),inMulti0=selMore.size>0&&allSel().includes(fid);if(!inMulti0)selectGroup(fid);{const dk=hs[0].object.userData.drw,sf=hs[0].object.userData.shf;if(it&&types[it.type].kind==='system000'){if(dk){SYSSEC=dk;SYSSHF=null;updateSel();}else if(sf){const[a,b]=sf.split(':');SYSSEC=a;SYSSHF=+b;updateSel();}else if(SYSSHF!=null){SYSSHF=null;updateSel();}}}const inMulti=selMore.size>0&&allSel().includes(fid);dragPlane.constant=-hs[0].point.y;const p=planeHit();
    if(it&&p&&inMulti){ptr.mode='furnM';ptr.it=it;ptr.fid=fid;ptr.off={x:it.x-p.x,z:it.z-p.z};ptr.before=snap();ptr.roots=multiRoots();if(controls)controls.enabled=false;cv.setPointerCapture(e.pointerId);return;}
    if(it&&p){ptr.mode='furn';ptr.it=it;ptr.off={x:it.x-p.x,z:it.z-p.z};ptr.before=snap();ptr.ex=new Set([it.id,...stackOf(it).map(s=>s.id)]);ptr.alt=false;
      if(controls)controls.enabled=false;cv.setPointerCapture(e.pointerId);}}
  else if(walk)ptr.mode='look';
});
cv.addEventListener('pointermove',e=>{
  if(!ptr)return;if(e.pointerType==='mouse'&&!e.buttons&&(ptr.mode==='look'||ptr.mode==='orbit'||ptr.mode==='pan')){if(ptr.mode==='pan'&&controls)controls.enabled=!walk;ptr=null;cv.style.cursor='';return;}if(Math.hypot(e.clientX-ptr.sx,e.clientY-ptr.sy)>4)ptr.moved=true;
  if(ptr.mode==='book'){if(ptr.moved)cv.style.cursor='grabbing';return;}
  if(ptr.mode==='furnM'){setRay(e);const p=planeHit();if(p){let x=p.x+ptr.off.x,z=p.z+ptr.off.z;if(!e.shiftKey){x=Math.round(x/.05)*.05;z=Math.round(z/.05)*.05;}const it=ptr.it,dx=x-it.x,dz=z-it.z;if(Math.abs(dx)+Math.abs(dz)>1e-6)moveMulti(ptr.roots,dx,dz,0)||moveMulti(ptr.roots,dx,0,0)||moveMulti(ptr.roots,0,dz,0);}}
  else if(ptr.mode==='furn'){setRay(e);const it=ptr.it;
    if((e.altKey||e.ctrlKey||e.metaKey)&&!CEIL.has(types[it.type].kind)&&!FLOATK.has(types[it.type].kind)){
      if(!ptr.alt){ptr.alt=true;cv.style.cursor='ns-resize';toast('쌓기 이동(Ctrl): 가구 윗면을 가리키면 위에 올라가고, 바닥을 가리키면 내려와요');}
      const hs=ray.intersectObjects(furnRoot.children,true).filter(h=>!ptr.ex.has(h.object.userData.fid));
      const p=hs.length?hs[0].point:floorHit();if(p)stackMove(it,p.x,p.z,ptr.ex,!e.shiftKey,hs.length?hs[0].point.y+.03:0);
    }else if(false&&(()=>{ /* v147: 일반 끌기는 바닥에만. 다른 가구 위에 올리려면 Alt(⌥)를 누른 채 끌기 */ // 일반 끌기: 다른 가구 윗면을 가리키면 그 위에 올리고, 한 번 올린 뒤에는 쌓기 이동처럼 움직임
        const hs=ray.intersectObjects(furnRoot.children,true).filter(h=>!ptr.ex.has(h.object.userData.fid)&&h.face);const h0=hs[0];
        if(h0){const n=h0.face.normal.clone().transformDirection(h0.object.matrixWorld);if(n.y>.7&&h0.point.y>(it.y||0)+.04&&stackMove(it,h0.point.x,h0.point.z,ptr.ex,true,h0.point.y+.03)){if(!ptr.stk){ptr.stk=true;toast('위에 올렸어요 · 바닥 쪽으로 끌면 내려와요');}return true;}}
        if(ptr.stk){const p=h0?h0.point:floorHit();if(p)stackMove(it,p.x,p.z,ptr.ex,true,h0?h0.point.y+.03:0);return true;}return false;})()){
    }else{
      if(ptr.alt){ptr.alt=false;cv.style.cursor='';dragPlane.constant=-((it.y||0)+dimsOf(it).h/2);const q=planeHit();if(q)ptr.off={x:it.x-q.x,z:it.z-q.z};}
      const p=planeHit();if(p){let x=p.x+ptr.off.x,z=p.z+ptr.off.z;const mv=(x,z)=>{if((it.y||0)>.005&&!CEIL.has(types[it.type].kind)&&!FLOATK.has(types[it.type].kind)&&stackMove(it,x,z,ptr.ex,false,0))return;tryMove(it,x,z);};if(!e.shiftKey){const a=alignSnap(it,x,z,ptr.ex);x=a.sx!=null?a.sx:Math.round(x/.05)*.05;z=a.sz!=null?a.sz:Math.round(z/.05)*.05;mv(x,z);showGuides(it,a);}else{hideGuides();mv(x,z);}}
    }}
  else if(ptr.mode==='memo'){setRay(e);const p=floorHit();if(p){ptr.m1=[snapG(p.x),snapG(p.z)];drawTmp(ptr.m0,ptr.m1);}}
  else if(ptr.mode==='pan'){panBy(e.clientX-ptr.lx,e.clientY-ptr.ly);}
  else if(ptr.mode==='look'){dragLook(e.clientX-ptr.lx,e.clientY-ptr.ly);}
  else if(ptr.mode==='orbit'&&ptr.btn===0&&!walk&&controls&&controls.enabled&&!camTw){orbitBy(e.clientX-ptr.lx,e.clientY-ptr.ly);}
  ptr.lx=e.clientX;ptr.ly=e.clientY;
});
// 벽에 거는 가구(타공판·사진 보드·포스터·벽 선반 등)를 벽 가까이(8cm 이내) 놓으면 벽에 딱 붙임. 앞에 붙어 있던 타공판 선반도 같이 옮김
function wallGap(list){let U=null;for(const it of list){const b=aabb(boxOf(it).C);U=U?{x0:Math.min(U.x0,b.x0),x1:Math.max(U.x1,b.x1),z0:Math.min(U.z0,b.z0),z1:Math.max(U.z1,b.z1)}:b;}
  const r=((Math.round(list[0].rot)%180)+180)%180,c=[];if(r===90){c.push([-U.x0,0],[W-U.x1,0]);}else if(r===0){c.push([0,TL-U.z1],[0,(BL+PT)-U.z0],[0,ZMIN-U.z0],[0,(BL-PT)-U.z1]);}
  let best=null;for(const[dx,dz]of c){const g=Math.abs(dx||dz);if(g>.0005&&g<=.08&&(!best||g<best.g))best={dx,dz,g};}return best;}
function wallFlush(list){const fl=list.filter(it=>FLOATK.has(types[it.type].kind)&&!isStoreX(it.x));if(!fl.length)return false;const sh=wallGap(fl);if(!sh)return false;
  const front=[];if(fl.some(it=>types[it.type].kind==='pegboard'))for(const j of items){if(fl.includes(j)||types[j.type].kind!=='pegshelf'||isStoreX(j.x))continue;const J=boxOf(j),jb=aabb(J.C);for(const it of fl){const B=boxOf(it),b=aabb(B.C);if(J.y1<=B.y0-.08||J.y0>=B.y1+.08)continue;const ovx=Math.min(jb.x1,b.x1)-Math.max(jb.x0,b.x0),ovz=Math.min(jb.z1,b.z1)-Math.max(jb.z0,b.z0);if(sh.dz&&ovx>.02&&(Math.abs(jb.z1-b.z0)<.015||Math.abs(jb.z0-b.z1)<.015)){front.push(j);break;}if(sh.dx&&ovz>.02&&(Math.abs(jb.x1-b.x0)<.015||Math.abs(jb.x0-b.x1)<.015)){front.push(j);break;}}}
  const all=[...fl,...front],old=all.map(j=>[j,j.x,j.z]),ids=new Set(all.map(j=>j.id));for(const j of all){j.x+=sh.dx;j.z+=sh.dz;}
  if(all.some(j=>blockedB(boxOf(j),ids))){for(const[j,x,z]of old){j.x=x;j.z=z;}return false;}for(const j of all)sync(j);return true;}
function endPtr(e){
  if(!ptr)return;const p=ptr;ptr=null;cv.style.cursor=spaceDown?'grab':'';
  if(p.mode==='pan'){if(controls)controls.enabled=!walk;return;}
  if(p.mode==='none'){if(controls)controls.enabled=!walk;return;}
  if(p.mode==='book'){if(controls)controls.enabled=!walk;if(p.obj)p.obj.visible=true;if(!p.moved)return;setRay(e);const hs=ray.intersectObjects(objs.get(p.it.id)?[objs.get(p.it.id)]:[],true).filter(h=>h.object!==p.obj);const h=hs.find(q=>q.object.userData.bloc||q.object.userData.shf||q.object.userData.drw);if(!h){toast('책은 디스플레이 선반·캐비닛 윗면·다른 책 위에 놓아 주세요');return;}const r=bookDrop(p.it,p.src,p.n,h);if(r&&r!=='ok')toast(r);else if(r==='ok')toast((BKM[p.n]||{}).t?BKM[p.n].t+' 옮김':'책을 옮겼어요');return;}
  if(p.mode==='furnM'){if(controls)controls.enabled=!walk;if(p.moved){const fi=items.find(i=>i.id===p.fid);const L=fi&&fi.grp?items.filter(j=>j.grp===fi.grp):allSel().map(id=>items.find(i=>i.id===id)).filter(Boolean);if(L.length)wallFlush(L);}if(p.moved&&p.before!==snap()){pushUndo(p.before);changed();updateSel();}else if(!p.moved){const it=items.find(i=>i.id===p.fid);if(it&&it.grp)selectGroup(p.fid);else select(p.fid);}return;}
  if(p.mode==='memo'){if(controls)controls.enabled=!walk;finishDraw(p);return;}
  if(p.mode==='furn'){hideGuides();if(controls)controls.enabled=!walk;if(p.moved&&p.it){const L=p.it.grp?items.filter(j=>j.grp===p.it.grp):[p.it];wallFlush(L);}if(p.moved&&p.before!==snap()){pushUndo(p.before);changed();}updateSel();return;}
  if(!p.moved&&p.btn===2&&!VISITOR){try{if(exPick(e))return;}catch(_){}if(performance.now()-AWEDT<600)return;try{const r=cv.getBoundingClientRect(),v=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),rc=new THREE.Raycaster();rc.setFromCamera(v,camera);const h=rc.intersectObjects(furnRoot.children,true)[0],it=h&&items.find(i=>i.id===h.object.userData.fid);if(it&&AWK.has(types[it.type].kind))return;}catch(_){}}
  if(!p.moved&&p.btn===2&&!walk&&!pov&&!locked&&!preview){setRay(e);const hs=ray.intersectObjects(furnRoot.children,true);if(hs.length){const fid=hs[0].object.userData.fid;select(fid);requestAnimationFrame(()=>placeSelNear());}return;}
  if(p.mode==='look'&&!p.moved&&p.btn===0&&MOBW()){setRay(e);const d=pickDoor();if(d==='main'){if(!mainOpen&&camera.position.z>TL){try{langPick();}catch(_){toggleMain();}}else toggleMain();return;}if(d==='part'){togglePart();return;}if(d==='exh'){exhClick();return;}if(d==='exh2'){exhClick2();return;}tapWalk(e);return;}
  if(!p.moved&&p.btn===0){setRay(e);const d=pickDoor();if(d==='main')toggleMain();else if(d==='part')togglePart();else if(d==='exh')exhClick();else if(d==='exh2')exhClick2();else select(null);}
}
cv.addEventListener('pointerup',endPtr);addEventListener('pointerup',e=>{if(ptr&&e.target!==cv&&(ptr.mode==='look'||ptr.mode==='orbit'||ptr.mode==='pan')){if(ptr.mode==='pan'&&controls)controls.enabled=!walk;ptr=null;cv.style.cursor='';}},true);cv.addEventListener('pointercancel',()=>{if(ptr&&['furn','furnM','pan','none'].includes(ptr.mode)&&controls)controls.enabled=!walk;ptr=null;cv.style.cursor='';});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{if(!walk)return;e.preventDefault();const f=Math.max(-.4,Math.min(.4,-e.deltaY*.003)),p=camera.position,dx=-Math.sin(yaw)*f,dz=-Math.cos(yaw)*f;walkTry(p.x+dx,p.z+dz)||walkTry(p.x+dx,p.z)||walkTry(p.x,p.z+dz);},{passive:false});


controls=new THREE.OrbitControls(camera,cv);
Object.assign(controls,{enableDamping:true,dampingFactor:.12,minDistance:.05,maxDistance:45,screenSpacePanning:true,panSpeed:-1,maxPolarAngle:Math.PI-.02,rotateSpeed:.6});
controls.mouseButtons={LEFT:-1,MIDDLE:THREE.MOUSE.DOLLY,RIGHT:-1}; /* 왼쪽(회전)·오른쪽(이동)은 위 DRAG 설정을 쓰는 orbitBy·panBy가 직접 처리 */
// 터치: 두 손가락 벌리기/오므리기 = 보는 방향으로 앞·뒤로 걸어감(가까이 가도 느려지지 않음), 두 손가락 끌기 = 옆으로, 바닥 두 번 톡 = 그곳으로 이동
if(THREE.TOUCH)controls.touches={ONE:-1,TWO:THREE.TOUCH.DOLLY_PAN};
{let pd=0,tap=null;const TD=new THREE.Vector3();
  const inRoom=p=>({x:Math.max(.3,Math.min(W-.3,p.x)),z:Math.max(.3,Math.min(TL-.3,p.z))});
  const stepFwd=m=>{if(walk||camTw||MOBW())return;camera.getWorldDirection(TD);const inside=camera.position.z<=TL+.05;TD.y*=.35;TD.normalize();const np=camera.position.clone().addScaledVector(TD,m);
    if(inside){const c0=inRoom(camera.position),c1=inRoom(np),d0=Math.hypot(c0.x-camera.position.x,c0.z-camera.position.z),d1=Math.hypot(c1.x-np.x,c1.z-np.z);if(d1>d0+1e-4)return;if(camera.position.y<H)np.y=Math.max(.4,Math.min(H-.15,np.y));}
    const dv=np.clone().sub(camera.position);camera.position.add(dv);controls.target.add(dv);controls.update();};
  cv.addEventListener('touchstart',e=>{if(e.touches.length===2){const[a,b]=e.touches;pd=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);}},{passive:true});
  cv.addEventListener('touchmove',e=>{if(e.touches.length!==2||!pd)return;const[a,b]=e.touches,d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),dd=d-pd;pd=d;if(Math.abs(dd)<.5)return;stepFwd(dd*.012);},{passive:true});
  cv.addEventListener('touchend',e=>{if(e.touches.length<2)pd=0;if(e.changedTouches.length!==1||e.touches.length)return;const t=e.changedTouches[0],now=performance.now();
    if(tap&&now-tap.t<330&&Math.hypot(t.clientX-tap.x,t.clientY-tap.y)<36){tap=null;goTap(t.clientX,t.clientY);}else tap={t:now,x:t.clientX,y:t.clientY};},{passive:true});
  cv.addEventListener('touchstart',e=>{if(e.touches.length>1)tap=null;},{passive:true});
  function goTap(cx,cy){if(walk||camTw||BKV.on||MOBW())return;if(camera.position.z>TL+.05)return;rcAt({clientX:cx,clientY:cy});let p=null;const f=sgRc.intersectObjects(furnRoot.children,true).find(q=>{for(let o=q.object;o;o=o.parent)if(!o.visible)return false;return true;});
    const fl=new THREE.Vector3();if(sgRc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),fl)&&(!f||fl.distanceTo(sgRc.ray.origin)<f.distance+.01))p=fl;else if(f&&f.point.y<.15)p=f.point;
    if(!p){toast(L('바닥을 두 번 톡 누르면 그곳으로 가요','Double-tap the floor to go there'));return;}if(isStoreX(p.x)||p.z>TL-.1||p.z<.1){toast(L('그쪽으로는 갈 수 없어요','You can’t go there'));return;}
    const c=inRoom(p);camera.getWorldDirection(TD);TD.y=0;if(TD.lengthSq()<1e-6)TD.set(0,0,-1);TD.normalize();const ey=1.6,P=new THREE.Vector3(c.x,ey,c.z).addScaledVector(TD,-.6),Pc=inRoom(P);
    camTo(Pc.x,ey,Pc.z,Pc.x+TD.x*1.2,ey-.08,Pc.z+TD.z*1.2,.9);}}

// ---------------- 키보드 ----------------
window.addEventListener('keydown',e=>{
  const WK={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',ArrowUp:'arrowup',ArrowDown:'arrowdown',ArrowLeft:'arrowleft',ArrowRight:'arrowright',ShiftLeft:'shift',ShiftRight:'shift'};
  if(walk&&WK[e.code]&&!(e.target.matches&&e.target.matches('input,textarea,select'))){keys[WK[e.code]]=true;e.preventDefault();if(e.target.blur&&e.target!==document.body)e.target.blur();return;}
  /* v262: 지도·안내판을 본 뒤(걷기 모드가 아닐 때) WASD·방향키를 누르면 바로 걷기로 돌아감 */
  /* v264: 문이 닫혀 있어도 사무실 안이면 걷기로 돌아감, ←→ 도 포함 */if(!walk&&VISITOR&&(mainOpen||camera.position.z<TL)&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&!(e.target.matches&&e.target.matches('input,textarea,select'))&&!e.ctrlKey&&!e.metaKey){let busy=!pip.hidden;try{busy=busy||SCR.on||BKV.on||(typeof flp!=='undefined'&&!flp.hidden)||(typeof REC!=='undefined'&&REC.run);}catch(_){}if(!busy){try{if(SMS.on)smShowEnd();smRb.hidden=true;smFlashEnd();}catch(_){}try{if(SEAT.on)seatQuiet();}catch(_){}try{if(camTw)camTw=null;}catch(_){}RESUME=false;setWalk(true,true);keys[WK[e.code]]=true;e.preventDefault();if(e.target.blur&&e.target!==document.body)e.target.blur();return;}}
  if(e.target.matches&&e.target.matches('input,textarea,select,button'))return;
  if(e.key===' '){e.preventDefault();if(!spaceDown){spaceDown=true;if(!ptr)cv.style.cursor='grab';}return;}
  const k=e.key,mod=e.ctrlKey||e.metaKey;
  if(mod&&k.toLowerCase()==='z'){e.preventDefault();if(e.shiftKey)doRedo();else doUndo();return;}
  if(mod&&k.toLowerCase()==='y'){e.preventDefault();doRedo();return;}
  if(locked&&selId!=null&&((mod&&(k==='d'||k==='D'))||['ArrowLeft','ArrowRight','Delete','Backspace'].includes(k))){e.preventDefault();toast('배치가 잠겨 있어요');return;}
  if(mod&&(k==='d'||k==='D')){e.preventDefault();dupSel();return;}
  if(selId!=null&&k==='ArrowLeft'){e.preventDefault();selMore.size?rotateMulti(45):rotateSel(45);return;}
  if(selId!=null&&k==='ArrowRight'){e.preventDefault();selMore.size?rotateMulti(-45):rotateSel(-45);return;}
  if(selId!=null&&(k==='Delete'||k==='Backspace')){e.preventDefault();selMore.size?delMulti():delSel();return;}
  if(k==='Alt'){e.preventDefault();return;}
  if(k==='Escape'&&!$('cmp').hidden){$('cmp').hidden=true;return;}
  if(k==='Escape'){if(preview)endPreview(false);else if(memoMode)setMemoMode(false);else if(walk){setWalk(false);WALKPREF=false;}else select(null);return;}
  keys[k.toLowerCase()]=true;if(walk&&k.startsWith('Arrow'))e.preventDefault();
});
window.addEventListener('keyup',e=>{const WK={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',ArrowUp:'arrowup',ArrowDown:'arrowdown',ArrowLeft:'arrowleft',ArrowRight:'arrowright',ShiftLeft:'shift',ShiftRight:'shift'};if(WK[e.code])keys[WK[e.code]]=false;if(e.key===' '){spaceDown=false;if(!ptr)cv.style.cursor='';}if(e.key==='Alt')e.preventDefault();keys[e.key.toLowerCase()]=false;});
window.addEventListener('blur',()=>{spaceDown=false;cv.style.cursor='';for(const k in keys)keys[k]=false;});
let walkBob=0;
// 걷기: 방 안·(문이 열렸을 때) 현관 문틀·복도만 다닐 수 있고, 가구에는 부딪힘
function walkZone(x,z){if(exhBlock(x,z))return 0;
  if(Math.abs(z-BL)<.22&&!(partT>.7&&x>PXR-PDW+.22&&x<PXR-.22))return 0; /* 내창 벽·유리: 문이 열렸을 때 문틀로만 */
  if(x>W-PD-.22&&Math.abs(z-PZ)<PW/2+.22)return 0; /* 중간 기둥 */
  const inR=x>.22&&x<W-.22&&z>.22&&z<TL-.22,inC=z>CZ0+.2&&z<CZ1-.2&&x>CX0+.3&&x<CX1-.3,inD=mainT>.7&&x>DL+.28&&x<DR-.28&&z>TL-.4&&z<CZ0+.4;return inR?1:(inC||inD)?2:0;}
function walkFree(x,z){return!blockedB(mkBox({w:.34,d:.34,h:1.6},x,z,0,0,'person'),new Set());}
function walkTry(x,z){if(BKV.on&&!camTw)bkQuiet();if(SMR&&SMR.open&&!camTw)closeSmRec();if(BKV.on)return false;const p=camera.position;if(!walkZone(x,z)){if(!(p.z>TL+.05&&!walkZone(p.x,p.z)&&z<p.z&&z>CZ0+.2&&x>CX0+.3&&x<CX1-.3))return false;}else if(walkZone(x,z)===1&&!walkFree(x,z)&&walkFree(p.x,p.z))return false;p.x=x;p.z=z;CAMHOLD=false;return true;}
function clampWalk(){if(walkZone(camera.position.x,camera.position.z))return;camera.position.x=Math.min(W-.25,Math.max(.25,camera.position.x));camera.position.z=Math.min(TL-.25,Math.max(.25,camera.position.z));}
function doUndo(){const s=undo.pop();if(!s){toast('되돌릴 작업이 없어요');return;}redo.push(snap());load(s);autosave();updUR();toast('이전 상태로 돌렸어요');}
function doRedo(){const s=redo.pop();if(!s){toast('다시 적용할 작업이 없어요');return;}undo.push(snap());load(s);autosave();updUR();toast('다시 적용했어요');}

// ---------------- 배치 버튼 ----------------
$('bSave').onclick=()=>toast(LS.set('sj1315-saved',snap())?'이 브라우저에 저장했어요':'저장할 수 없는 환경이에요. JSON 복사를 써 주세요');
$('bLoad').onclick=()=>{const s=LS.get('sj1315-saved');if(!s){toast('저장된 배치가 없어요');return;}pushUndo();try{load(s);autosave();toast('저장한 배치를 불러왔어요');}catch(err){toast('불러오지 못했어요');}};
$('bCopy').onclick=()=>{const s=JSON.stringify(JSON.parse(snap()),null,1);const open=()=>{$('ioText').value=s;$('io').hidden=false;$('ioText').select();};try{navigator.clipboard.writeText(s).then(()=>toast('JSON을 복사했어요'),open);}catch(err){open();}};
$('bImp').onclick=()=>{$('ioText').value='';$('io').hidden=false;$('ioText').focus();};
$('ioClose').onclick=()=>{$('io').hidden=true;};
$('ioApply').onclick=()=>{const before=snap();try{load($('ioText').value);pushUndo(before);autosave();$('io').hidden=true;toast('배치를 불러왔어요');}catch(err){toast('JSON 형식을 확인해 주세요');}};
$('ioFile').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{$('ioText').value=t;});};
let resetArm=0;$('bReset').onclick=()=>{if(Date.now()-resetArm>3000){resetArm=Date.now();$('bReset').textContent='한 번 더 누르기';setTimeout(()=>{$('bReset').textContent='초기화';},3000);return;}resetArm=0;$('bReset').textContent='초기화';pushUndo();types=JSON.parse(JSON.stringify(BASE));renderLib();setItems(defaultItems());ensureV6();ensureV10();placePrinters();placeParts();placeRacks();placeHouse();placeDesks();placeTallCab();ensureSink();placeMotion();placeTaskChair();placeFold();ensureRack213();placeWallShelf();placeFabric();placePeople();placeDog();placeBoards();placeBox6();fixGeom();autosave();toast('처음 배치로 되돌렸어요');};
$('bUndo').onclick=doUndo;$('bRedo').onclick=doRedo;updUR();
// 배치 잠금: 켜면 가구를 집거나 선택하지 않고 화면 끌기는 시점만 움직임(문 열기는 그대로). 이 기기에 기억
let locked=true; // 열 때마다 항상 잠긴 상태로 시작
function setLock(v){if(!v&&VISITOR){v=true;if(typeof ADMIN!=='undefined'&&!ADMIN&&!PREVIEW)try{toast('관리자인지 확인하는 중이에요 · 잠시 뒤 다시 눌러 주세요');}catch(_){}else if(PREVIEW)try{toast('방문자 미리보기 중에는 잠금을 풀 수 없어요');}catch(_){}}locked=v;try{localStorage.setItem('sjg_lock',v?'1':'0');}catch(e){}const b=$('bLock');b.classList.toggle('on',v);b.textContent=v?'🔒 잠김':'🔓 잠금';if(v&&selId!=null)select(null);}
$('bLock').onclick=()=>{setLock(!locked);toast(locked?'배치를 잠갔어요 · 끌면 시점만 움직여요':'잠금을 풀었어요 · 가구를 옮길 수 있어요');};setLock(locked);
document.querySelectorAll('.ph[data-p]').forEach(b=>b.onclick=()=>{const p=b.parentElement;p.classList.toggle('shut');b.querySelector('i').textContent=p.classList.contains('shut')?'펼치기':'접기';});
/* v267: '온라인 전시장' 창은 가구 창 바로 아래에 붙음 */function placeExP(){const e=$('exP'),l=$('lib');if(!e||!l)return;const r=l.getBoundingClientRect();e.style.top=Math.round(r.bottom+8)+'px';e.style.maxHeight='calc(100% - '+Math.round(r.bottom+20)+'px)';e.style.left=Math.round(r.left)+'px';e.style.width=Math.round(r.width)+'px';}
try{new ResizeObserver(placeExP).observe($('lib'));}catch(_){}addEventListener('resize',placeExP);setTimeout(placeExP,0);
 /* v268: 오른쪽 창 셋 — 위에서부터 차례로 붙음. 방문자 화면에서는 '문 · 창 · 햇빛'을 '보기 옵션' 한 창으로 합침 */function placeCtl(){let prev=$('ctl');if(!prev)return;const r0=prev.getBoundingClientRect();for(const id of['ctl2','ctl3']){const e=$(id);if(!e)continue;if(getComputedStyle(e).display==='none')continue;const r=prev.getBoundingClientRect();const t=Math.round(r.bottom+8);e.style.top=t+'px';e.style.width=Math.round(r0.width)+'px';e.style.right=Math.round(innerWidth-r0.right)+'px';e.style.maxHeight=id==='ctl2'?'min(calc(100% - '+(t+14)+'px), 36vh)':'calc(100% - '+(t+14)+'px)';prev=e;}} function ctlMerge(){const v=document.body.classList.contains('visitor');const pb1=$('ctl').querySelector('.pb'),pb2=$('ctl2').querySelector('.pb');if(v){for(const c of[...pb2.children]){c.dataset.c2=1;pb1.appendChild(c);}$('ctl2').style.display='none';}else{for(const c of[...pb1.querySelectorAll(':scope>[data-c2]')])pb2.appendChild(c);$('ctl2').style.display='';}placeCtl();} try{const ro=new ResizeObserver(placeCtl);for(const id of['ctl','ctl2','ctl3'])ro.observe($(id));new MutationObserver(ctlMerge).observe(document.body,{attributes:true,attributeFilter:['class']});}catch(_){}addEventListener('resize',placeCtl);setTimeout(ctlMerge,0);
 /* v268: 사무실 벽 색 (전시장 벽과 따로, 배치와 함께 저장) */var OWC=null;var OWC_SW=['#f3f3f0','#f4efe4','#e9e6df','#dfe3dc','#dde4ea','#efe2dc','#e3e3e3'];function setOWC(c){const OWC_DEF='#f3f3f0';OWC=typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)&&c.toLowerCase()!==OWC_DEF?c.toLowerCase():null;try{wallMat.color.set(OWC||OWC_DEF);}catch(_){}try{$('owc').value=OWC||OWC_DEF;for(const b of $('owcSw').children)b.classList.toggle('on',b.dataset.c===(OWC||OWC_DEF));}catch(_){}} {const sw=$('owcSw');if(sw)for(const c of OWC_SW){const b=document.createElement('button');b.type='button';b.dataset.c=c;b.style.background=c;b.title=c;b.onclick=()=>{pushUndo();setOWC(c);changed();};sw.appendChild(b);} const inp=$('owc');if(inp){let t0=0;inp.oninput=()=>{if(Date.now()-t0>1500)pushUndo();t0=Date.now();setOWC(inp.value);changed();};} const rb=$('owcR');if(rb)rb.onclick=()=>{pushUndo();setOWC(null);changed();};if(OWC_SW)setOWC(window.__owcP||null);}
$('bStore').onclick=()=>{setStore(!STOREON);toast(STOREON?'보관 공간을 펼쳤어요 · 보관된 가구를 불러왔어요':'보관 공간을 접었어요 · 보관된 가구는 불러오지 않아요');};
{for(const id of['lib','ctl','ctl2','ctl3']){$(id).classList.add('shut');$(id).querySelector('i').textContent='펼치기';}}
let toastT=0;function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),2200);}

