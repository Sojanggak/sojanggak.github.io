/* ---------- v223 모바일: 걷기 전용 · 왼쪽 아래 조이스틱 · 톡 눌러 걸어가기 ---------- */
function MOBW(){return MOBV&&VISITOR;}
const JOY={on:false,x:0,y:0,id:null},MW={t:0,cool:0,face:null};let WALKP=null;
const joy=el('div');joy.id='joy';joy.hidden=true;joy.innerHTML='<div class="kn"></div><span class="u">▲</span><span class="d">▼</span><span class="l">◀</span><span class="r">▶</span>';document.body.append(joy);
{const st=document.createElement('style');st.textContent=`#joy{position:fixed;left:calc(16px + env(safe-area-inset-left));bottom:calc(20px + env(safe-area-inset-bottom));width:83px;height:83px;border-radius:50%;background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.32);box-shadow:0 3px 12px rgba(0,0,0,.08);z-index:7;touch-action:none;-webkit-user-select:none;user-select:none;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}#joy[hidden]{display:none}
#joy .kn{position:absolute;left:50%;top:50%;width:37px;height:37px;margin:-18.5px 0 0 -18.5px;border-radius:50%;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.3);transition:transform .15s}#joy.on .kn{transition:none;background:#e9f3ff}
#joy span{position:absolute;font-size:10px;color:rgba(255,255,255,.95);text-shadow:0 1px 2px rgba(0,0,0,.4);pointer-events:none}#joy .u{left:50%;top:6px;transform:translateX(-50%)}#joy .d{left:50%;bottom:6px;transform:translateX(-50%)}#joy .l{left:7px;top:50%;transform:translateY(-50%)}#joy .r{right:7px;top:50%;transform:translateY(-50%)}
body.mobw #bWalk{display:none!important}body.mobw #vtb{bottom:calc(116px + env(safe-area-inset-bottom))!important}body.mobw #bGuide{display:none!important}#vtb .vmt{font-weight:700;background:#036eb7;color:#fff;border-color:#036eb7}#vtb .vmt.on{background:#fff;color:#036eb7}body.mobw #bGuide{bottom:calc(152px + env(safe-area-inset-bottom))!important}#tapR{pointer-events:none}`;document.head.append(st);}
const joyK=joy.querySelector('.kn');
function jmv(e){const r=joy.getBoundingClientRect(),R=r.width/2,dx=e.clientX-(r.left+R),dy=e.clientY-(r.top+R),d=Math.hypot(dx,dy),lim=R*.75,k=d>lim?lim/d:1;JOY.x=dx*k/lim;JOY.y=dy*k/lim;joyK.style.transform=`translate(${dx*k}px,${dy*k}px)`;}
joy.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();JOY.on=true;JOY.id=e.pointerId;try{joy.setPointerCapture(e.pointerId);}catch(_){}joy.classList.add('on');WALKP=null;MW.face=null;jmv(e);});
joy.addEventListener('pointermove',e=>{if(!JOY.on||e.pointerId!==JOY.id)return;e.preventDefault();e.stopPropagation();jmv(e);});
{const jend=e=>{if(e.pointerId!==JOY.id)return;JOY.on=false;JOY.x=JOY.y=0;joy.classList.remove('on');joyK.style.transform='';};joy.addEventListener('pointerup',jend);joy.addEventListener('pointercancel',jend);joy.addEventListener('lostpointercapture',jend);}
function mobBusy(){return !!((SMR&&SMR.open)||SCR.on||LP.on||camTw||BKV.on||SEAT.on||TOURS.on||LIFT||!pip.hidden||!flp.hidden||pov||(window.__smOpen&&__smOpen()));}
function mobIdle(dt){if(SMAP.cv&&SMAP.lang!==LANG)smRedraw();const m=MOBW();document.body.classList.toggle('mobw',m);if(!m){if(!joy.hidden)joy.hidden=true;return;}{const h=$('hintV'),t=L('동그라미를 밀어 걷기 · 가고 싶은 곳을 톡 · 화면을 끌어 둘러보기','Push the circle to walk · tap where to go · drag to look');if(h&&h.textContent!==t)h.textContent=t;}
  if(controls){controls.enableZoom=false;controls.enablePan=false;}const busy=mobBusy();joy.hidden=!walk||busy||!lp.hidden;
  if(!walk&&!busy){MW.t+=dt;if(MW.t>.35){MW.t=0;mobResume();}}else MW.t=0;}
function mobResume(){const d=new THREE.Vector3();camera.getWorldDirection(d);const y0=camera.position.y;setWalk(true,true);camera.position.y=y0;pitch=Math.max(-.7,Math.min(.7,Math.asin(Math.max(-1,Math.min(1,d.y)))));}
/* 걸음: 막히면 옆으로 미끄러지고, 문 가까이에서는 문 가운데로 살짝 끌어 줌 */
function walkMove(dx,dz){const p=camera.position,x0=p.x,z0=p.z,mv=()=>Math.hypot(p.x-x0,p.z-z0)>1e-5;
  if(walkTry(p.x+dx,p.z+dz)||(Math.abs(dx)>1e-6&&walkTry(p.x+dx,p.z))||(Math.abs(dz)>1e-6&&walkTry(p.x,p.z+dz))){if(mv())return true;}
  const sp=Math.hypot(dx,dz),mx=(DL+DR)/2,px=PXR-PDW/2;let cx=null;
  if(mainT>.7&&Math.abs(p.z-TL)<1&&Math.abs(p.x-mx)<DW/2+.7)cx=mx;else if(partT>.7&&Math.abs(p.z-BL)<.9&&Math.abs(p.x-px)<PDW/2+.7)cx=px;
  if(cx!=null){const s=Math.sign(cx-p.x)*Math.min(Math.abs(cx-p.x),sp*1.2);if(Math.abs(s)>1e-6)walkTry(p.x+s,p.z);}return mv();}
function mobBlocked(){if(MW.cool>0)return;const p=camera.position,px=PXR-PDW/2,mx=(DL+DR)/2;
  if(!partOpen&&Math.abs(p.z-BL)<.9&&Math.abs(p.x-px)<PDW/2+.5){MW.cool=1.5;togglePart();return;}
  if(!mainOpen&&Math.abs(p.z-TL)<1.2&&Math.abs(p.x-mx)<DW/2+.6){MW.cool=3;if(p.z>TL){try{langPick();}catch(_){toggleMain();}}else toggleMain();}}
function mobWalkTick(dt){if(!MOBW())return;MW.cool-=dt;const p=camera.position;
  if(JOY.on){const ax=Math.abs(JOY.x)>.2?JOY.x:0,ay=Math.abs(JOY.y)>.18?JOY.y:0;yaw-=ax*Math.abs(ax)*dt*1.3;
    if(ay){const sp=-ay*(Math.abs(ay)>.92?1.5:1.1)*dt;if(!walkMove(-Math.sin(yaw)*sp,-Math.cos(yaw)*sp))mobBlocked();walkBob+=dt*9*Math.abs(ay);pitch+=(-.04-pitch)*Math.min(1,dt*1.2);}return;}
  if(WALKP){const P=WALKP,t=P.pts[P.i],dx=t[0]-p.x,dz=t[1]-p.z,d=Math.hypot(dx,dz);
    if(d<.14){P.i++;if(P.i>=P.pts.length){WALKP=null;if(P.face)MW.face=P.face;}return;}
    const want=Math.atan2(-dx,-dz);let da=Math.atan2(Math.sin(want-yaw),Math.cos(want-yaw));yaw+=da*Math.min(1,dt*6);pitch+=(-.05-pitch)*Math.min(1,dt*3);
    if(Math.abs(da)<1.1){const s=Math.min(d,1.8*dt*(1-Math.abs(da)/1.5)),bx=p.x,bz=p.z;walkMove(dx/d*s,dz/d*s);walkBob+=dt*9;
      if(Math.hypot(p.x-bx,p.z-bz)<1e-4){P.st+=dt;if(P.st>.25)mobBlocked();if(P.st>.8){WALKP=null;toast(L('이 길로는 더 갈 수 없어요 · 다른 곳을 눌러 보세요','Can’t get through here · try another spot'));}}else P.st=0;}
    return;}
  if(MW.face){const f=MW.face,dx=f.x-p.x,dz=f.z-p.z,h=Math.hypot(dx,dz)||1,wy=Math.atan2(-dx,-dz),wp=Math.max(-.6,Math.min(.5,Math.atan2(f.y-p.y,h)));const da=Math.atan2(Math.sin(wy-yaw),Math.cos(wy-yaw));yaw+=da*Math.min(1,dt*5);pitch+=(wp-pitch)*Math.min(1,dt*5);if(Math.abs(da)<.01&&Math.abs(wp-pitch)<.01)MW.face=null;}}
/* 톡 누른 곳(바닥이면 그 자리, 가구면 그 앞)까지 걸어감. 현관문·칸막이 문은 알아서 지나감 */
const tapRing=new THREE.Mesh(new THREE.RingGeometry(.12,.17,32),new THREE.MeshBasicMaterial({color:0x2a8fd6,transparent:true,opacity:0,depthWrite:false}));tapRing.rotation.x=-Math.PI/2;tapRing.renderOrder=5;tapRing.visible=false;scene.add(tapRing);
function ringAt(x,z){tapRing.position.set(x,.012,z);tapRing.visible=true;const t0=performance.now();const f=()=>{const u=(performance.now()-t0)/900;if(u>=1){tapRing.visible=false;return;}tapRing.material.opacity=.85*(1-u);tapRing.scale.setScalar(1+u*.6);requestAnimationFrame(f);};f();}
function tapWalk(e){if(camTw||BKV.on)return;rcAt(e);const R=sgRc.ray,p=camera.position;
  const hs=sgRc.intersectObjects(furnRoot.children,true).filter(q=>{for(let o=q.object;o;o=o.parent)if(!o.visible)return false;return true;});
  const fl=new THREE.Vector3(),flOk=R.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),fl);let dest=null,face=null;
  if(flOk&&(!hs.length||fl.distanceTo(R.origin)<hs[0].distance+.01))dest=[fl.x,fl.z];
  else if(hs.length){const q=hs[0].point;face=q.clone();const vx=p.x-q.x,vz=p.z-q.z,l0=Math.hypot(vx,vz)||1;dest=[q.x+vx/l0*.85,q.z+vz/l0*.85];}
  else return;
  const okAt=(x,z)=>{const w=walkZone(x,z);return w&&(w!==1||walkFree(x,z));};let ok=false;
  for(let k=0;k<40;k++){if(okAt(dest[0],dest[1])){ok=true;break;}dest=[dest[0]+(p.x-dest[0])*.1,dest[1]+(p.z-dest[1])*.1];}
  if(!ok){toast(L('그쪽으로는 갈 수 없어요','You can’t go there'));return;}
  const rg=z=>z>TL?2:z>BL?1:0,a=rg(p.z),b=rg(dest[1]),mx=(DL+DR)/2,px=PXR-PDW/2,pts=[];
  if(a!==b){if((a===2||b===2)&&!mainOpen){if(a===2){try{langPick();}catch(_){toggleMain();}return;}toggleMain();}
    if((a===0)!==(b===0)&&!partOpen)togglePart();
    const M_in=[[mx,TL+.5],[mx,TL-.55]],P_in=[[px,BL+.5],[px,BL-.5]];
    if(a===2){pts.push(...M_in);if(b===0)pts.push(...P_in);}
    else if(a===1){if(b===2)pts.push(...[...M_in].reverse());else pts.push(...P_in);}
    else{pts.push(...[...P_in].reverse());if(b===2)pts.push(...[...M_in].reverse());}}
  {const ei=!!STAFF&&staffPolys().some(P=>inPolyS(P,p.x,p.z)),eo=!!STAFF&&staffPolys().some(P=>inPolyS(P,dest[0],dest[1])),X=exhWay();if(X&&ei!==eo){if(ei)pts.unshift(X.inn,X.out);else pts.push(X.out,X.inn);}}
  pts.push(dest);WALKP={pts,i:0,st:0,face};MW.face=null;ringAt(dest[0],dest[1]);}
/* v227: 음악은 늘 켜 두고(현관문을 열면 시작), 음악 버튼 하나로 음악·효과음을 함께 켜고 끔 */
const AUD={on:(()=>{try{return LS.get('sj-aud')!=='0';}catch(_){return true;}})(),started:false};
function audStart(){AUD.started=true;try{spkInit();if(SPK.ctx&&SPK.ctx.state==='suspended')SPK.ctx.resume();}catch(_){}
  try{SND.on=true;const c=sndCtx();if(c&&c.state==='suspended')c.resume();sndAmb(true);}catch(_){}
  if(MUS.i<0){try{MUS.audio.src='data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';const p=MUS.audio.play();if(p)p.catch(()=>{});}catch(_){}setTimeout(()=>{if(AUD.on&&MUS.audio.paused)musPlay(0);},500);}else MUS.audio.play().catch(()=>{});audBtn();}
function audSet(on){AUD.on=on;try{LS.set('sj-aud',on?'1':'0');}catch(_){}if(on)audStart();else{try{MUS.audio.pause();}catch(_){}SND.on=false;try{sndAmb(false);}catch(_){}}audBtn();}
function audBtn(){const b=$('bMusic');if(!b||!VISITOR)return;b.textContent=AUD.on?L('♪ 음악 켬','♪ Music on'):L('♪ 음악 꺼짐','♪ Music off');b.classList.toggle('on',AUD.on);b.title=L('눌러서 음악과 소리를 켜고 꺼요','Turn music and sound on or off');}
$('bMusic').onclick=()=>{if(VISITOR){audSet(!AUD.on);return;}$('mus').hidden=!$('mus').hidden;};
addEventListener('pointerdown',()=>{if(VISITOR&&AUD.on&&mainOpen&&!AUD.started)audStart();},true);
setInterval(()=>{try{audBtn();}catch(_){}},1500);
/* v227: 밤에는 형광등을 뺀 조명(스탠드·클램프·라탄 등)을 더 밝게 */
function lampBoost(){const n=!!TOD.night;furnRoot.traverse(o=>{if(o.userData&&o.userData.glow){o.visible=n;return;}if(o.isLight){if(o.userData.i0==null)o.userData.i0=o.intensity;o.intensity=o.userData.i0*(n?2.4:1);}else if(o.isMesh&&o.material&&!Array.isArray(o.material)&&o.material.emissive&&o.material.emissiveIntensity>0&&(o.material.emissive.r+o.material.emissive.g+o.material.emissive.b)>.3){const m=o.material;if(m.userData.e0==null)m.userData.e0=m.emissiveIntensity;m.emissiveIntensity=m.userData.e0*(n?1.9:1);}});}
setInterval(()=>{if(window.CGKFZ)return;try{lampBoost();}catch(_){}},1500);
/* v227: 안내판은 벽·책장·가방 벽에 가려지면 숨김(그 자리에 가야 보임) */
var sgOcRc=new THREE.Raycaster();
function sgOccl(S,P){const now=performance.now();if(S._oct&&now-S._oct<200)return S._oc;S._oct=now;const to=new THREE.Vector3(P.x,P.y,P.z),from=camera.position,d=to.distanceTo(from);if(d<.5)return S._oc=false;
  sgOcRc.set(from,to.sub(from).normalize());sgOcRc.far=d-.15;const host=P.it;let oc=false;
  for(const h of sgOcRc.intersectObjects([furnRoot,staffG,leftG,rightG,backG,partG],true)){let vis=true;for(let p=h.object;p;p=p.parent)if(!p.visible){vis=false;break;}if(!vis)continue;const m=h.object.material;if(m&&!Array.isArray(m)&&m.transparent&&m.opacity<.5)continue;const hi=hostOf(h.object);if(hi){if(hi===host)continue;const dm=dimsOf(hi);if(dm.h<1.3||Math.max(dm.w,dm.d)<.45)continue;}oc=true;break;}
  return S._oc=oc;}
/* v227: 첫 화면을 OPEN 안내판에 저장한 시점에서 시작 */
function openStartCam(){if(!VISITOR||mainOpen||camera.position.z<TL)return;const c=(OPENP&&okCam(OPENP.cam))?OPENP.cam:{p:[1.977,1.757,14.967],t:[1.97,1.62,11.95]};let x=c.p[0],y=c.p[1],z=c.p[2];CAMHOLD=true;
  if(walk){camera.position.set(x,y,z);const dx=c.t[0]-x,dy=c.t[1]-y,dz=c.t[2]-z;yaw=Math.atan2(-dx,-dz);pitch=Math.max(-.6,Math.min(.5,Math.atan2(dy,Math.hypot(dx,dz))));camera.rotation.set(pitch,yaw,0,'YXZ');}
  else{camera.position.set(x,y,z);controls.target.set(c.t[0],c.t[1],c.t[2]);controls.update();}}
setTimeout(()=>{try{openStartCam();}catch(_){}},0);
function preOpen(){return VISITOR&&!mainOpen&&camera.position.z>TL+.05;}
document.addEventListener('pointerdown',e=>{if(e.target!==cv||!preOpen())return;let S=null;try{S=pickSign(e);}catch(_){}if(S&&S.fixed===1)return;e.stopPropagation();});
/* v227: 모바일 — 조이스틱 위 메뉴를 '길잡이' 하나로 접고, 누르면 위로 펼침. 메뉴를 쓴 뒤 30초가 지나면 저절로 접힘 */
const VM={open:false,t:0};
function vmKick(){clearTimeout(VM.t);VM.t=setTimeout(()=>{if(VM.open){VM.open=false;vtbRender();}},30000);}
/* v227: 모바일 돋보기 — 화면을 꾹 누르면 손가락 위에 동그란 돋보기가 나와 글씨를 크게 보여 줌 */
{const st=document.createElement('style');st.textContent='canvas,body.mobw{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}';document.head.append(st);cv.addEventListener('contextmenu',e=>{if(MOBV)e.preventDefault();});cv.addEventListener('selectstart',e=>e.preventDefault());}
const LP={on:false,tm:0,x:0,y:0,sx:0,sy:0,id:null,rt:null,cam:null,buf:null,img:null,ctx:null,el:null,last:0};
function lpInit(){if(LP.el)return;const d=el('div');d.id='loupe';const c=document.createElement('canvas');c.width=c.height=300;d.append(c);document.body.append(d);LP.el=d;LP.ctx=c.getContext('2d');LP.img=LP.ctx.createImageData(300,300);LP.buf=new Uint8Array(300*300*4);
  LP.rt=new THREE.WebGLRenderTarget(300,300);LP.rt.texture.encoding=THREE.sRGBEncoding;LP.cam=new THREE.PerspectiveCamera(10,1,.03,80);
  const st=document.createElement('style');st.textContent='#loupe{position:fixed;width:168px;height:168px;border-radius:50%;overflow:hidden;border:4px solid #fff;box-shadow:0 8px 26px rgba(0,0,0,.45),inset 0 0 0 1px rgba(0,0,0,.25);z-index:66;pointer-events:none;display:none;background:#222}#loupe canvas{width:100%;height:100%;display:block}#lpHint{position:fixed;left:50%;top:calc(58px + env(safe-area-inset-top));transform:translateX(-50%);z-index:64;background:rgba(20,24,30,.86);color:#fff;font-size:13px;line-height:1.4;padding:9px 14px 9px 12px;border-radius:22px;box-shadow:0 4px 16px rgba(0,0,0,.3);display:flex;align-items:center;gap:8px;pointer-events:none;white-space:nowrap;animation:lpIn .35s ease-out}#lpHint i{font-style:normal;font-size:20px;animation:lpPulse 1.1s ease-in-out infinite}@keyframes lpIn{from{opacity:0;transform:translate(-50%,-8px)}to{opacity:1;transform:translate(-50%,0)}}@keyframes lpPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.25)}}';document.head.append(st);}
const lpV=new THREE.Vector3(),lpM=new THREE.Vector2();
function lpDraw(){if(!LP.on)return;requestAnimationFrame(lpDraw);const now=performance.now();if(now-LP.last<110)return;LP.last=now;
  const r=cv.getBoundingClientRect();lpM.set((LP.x-r.left)/r.width*2-1,-(LP.y-r.top)/r.height*2+1);lpV.set(lpM.x,lpM.y,.5).unproject(camera).sub(camera.position).normalize();
  const C=LP.cam;C.position.copy(camera.position);C.fov=camera.fov/10.2;C.aspect=1;C.updateProjectionMatrix();C.up.set(0,1,0);C.lookAt(camera.position.clone().add(lpV));C.layers.mask=camera.layers.mask;
  const prev=renderer.getRenderTarget();renderer.setRenderTarget(LP.rt);renderer.render(scene,C);renderer.readRenderTargetPixels(LP.rt,0,0,300,300,LP.buf);renderer.setRenderTarget(prev);
  const D=LP.img.data,B=LP.buf;for(let y=0;y<300;y++){const s=(299-y)*1200,t=y*1200;for(let i=0;i<1200;i++)D[t+i]=B[s+i];}LP.ctx.putImageData(LP.img,0,0);
  let top=LP.y-168-70,left=LP.x-84;if(top<6){top=Math.max(6,LP.y-84);left=LP.x+70+168<innerWidth?LP.x+70:LP.x-70-168;}LP.el.style.left=Math.max(4,Math.min(innerWidth-172,left))+'px';LP.el.style.top=top+'px';}
function lpOn(){lpInit();try{const s=getSelection();if(s)s.removeAllRanges();}catch(_){}LP.on=true;window.__lpk=performance.now();try{if(ptr)ptr.mode='none';}catch(_){}sgDown=null;actDn=null;LP.el.style.display='block';try{navigator.vibrate&&navigator.vibrate(12);}catch(_){}lpHint(true);LP.last=0;requestAnimationFrame(lpDraw);}
function lpOff(){if(!LP.on)return;LP.on=false;window.__lpk=performance.now();if(LP.el)LP.el.style.display='none';}
addEventListener('pointerdown',e=>{if(!MOBV||e.pointerType==='mouse'||e.target!==cv)return;clearTimeout(LP.tm);LP.id=e.pointerId;LP.sx=LP.x=e.clientX;LP.sy=LP.y=e.clientY;LP.tm=setTimeout(()=>{if(LP.id===e.pointerId&&!camTw)lpOn();},430);},true);
addEventListener('pointermove',e=>{if(e.pointerId!==LP.id)return;if(LP.on){LP.x=e.clientX;LP.y=e.clientY;e.stopPropagation();e.preventDefault();return;}if(Math.hypot(e.clientX-LP.sx,e.clientY-LP.sy)>9)clearTimeout(LP.tm);},{capture:true,passive:false});
for(const ev of['pointerup','pointercancel'])addEventListener(ev,e=>{if(e.pointerId!==LP.id)return;clearTimeout(LP.tm);LP.id=null;if(LP.on){lpOff();e.stopPropagation();}},true);
addEventListener('pointerdown',e=>{if(LP.id!==null&&e.pointerId!==LP.id){clearTimeout(LP.tm);lpOff();}},true);
/* 돋보기 알림: 모바일에서 방명록·게시판 가까이 가면 한 번씩 알려 줌 */
const LPH={seen:{},el:null,t:0};
function lpHint(hide){if(hide){if(LPH.el){LPH.el.remove();LPH.el=null;}return;}lpInit();if(LPH.el)LPH.el.remove();const d=el('div');d.id='lpHint';d.innerHTML='<i>🔍</i><span>'+L('글씨가 작으면 화면을 <b>꾹</b> 눌러 보세요 · 돋보기가 나와요','Text too small? <b>Press and hold</b> for a magnifier')+'</span>';document.body.append(d);LPH.el=d;clearTimeout(LPH.t);LPH.t=setTimeout(()=>lpHint(true),5200);}
setInterval(()=>{if(!MOBV||!VISITOR||!mainOpen||LP.on)return;const p=camera.position,d=new THREE.Vector3();camera.getWorldDirection(d);for(const it of items){if(it.uid!==253&&it.uid!==254)continue;if(LPH.seen[it.uid])continue;const dx=it.x-p.x,dz=it.z-p.z,dist=Math.hypot(dx,dz);if(dist<2.6&&(dx*d.x+dz*d.z)/dist>.75){LPH.seen[it.uid]=1;lpHint();break;}}},700);

/* v228: 시트 관리(추천 도시 검토·방명록 숨김)·방문 통계 — 관리 열쇠는 관리자 개인 저장소에서 */
var ADK=null;
function adKey(){try{return ADK||LS.get('sj-adk')||null;}catch(_){return ADK;}}
async function gasGet(q){const u=GB_API+'?'+new URLSearchParams(q).toString();try{const r=await fetch(u,{cache:'no-store'});return await r.json();}catch(_){}return await gbJsonp(u);}
const admP=el('div');admP.id='admP';admP.hidden=true;document.body.append(admP);admP.addEventListener('pointerdown',e=>e.stopPropagation());admP.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
{const st=document.createElement('style');st.textContent=`#admP{position:fixed;right:14px;top:60px;bottom:14px;width:min(460px,calc(100vw - 28px));z-index:59;background:#fbfaf6;color:#222;border-radius:14px;box-shadow:0 10px 34px rgba(0,0,0,.32);display:flex;flex-direction:column;font-size:12.5px;line-height:1.5}#admP[hidden]{display:none}
#admP .hd{background:#1f2d3d;color:#fff;padding:10px 12px;border-radius:14px 14px 0 0;display:flex;gap:8px;align-items:center}#admP .hd b{flex:1;font-size:14px}#admP .hd button{background:none;border:0;color:#fff;font-size:17px;cursor:pointer}
#admP .bd{overflow:auto;padding:10px 12px 14px;display:flex;flex-direction:column;gap:6px}#admP .it{background:#fff;border:1px solid #ece8df;border-radius:9px;padding:7px 9px;display:flex;gap:8px;align-items:flex-start}#admP .it .tx{flex:1;min-width:0}#admP .it .mt{font-size:11px;color:#777}
#admP .it button{font:600 11.5px inherit;border:0;border-radius:7px;padding:5px 9px;cursor:pointer;background:#eef3f8;color:#123;white-space:nowrap}#admP .it button.y{background:#2a73dd;color:#fff}#admP .it button.n{background:#f6e3e0;color:#8a2a1a}#admP .it.off{opacity:.5}
#admP h5{margin:10px 0 2px;font-size:13px}#admP .bar{display:flex;align-items:center;gap:6px;font-size:12px}#admP .bar i{display:block;height:10px;background:#2a73dd;border-radius:3px;min-width:2px}#admP .bar span{width:92px;flex:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#admP .bar b{font-weight:600;color:#555;margin-left:4px}
#admP .kpi{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}#admP .kpi div{background:#fff;border:1px solid #ece8df;border-radius:9px;padding:7px 9px}#admP .kpi b{display:block;font-size:18px}`;document.head.append(st);}
function admOpen(title){admP.hidden=false;admP.innerHTML=`<div class="hd"><b></b><button aria-label="닫기">✕</button></div><div class="bd"></div>`;admP.querySelector('.hd b').textContent=title;admP.querySelector('.hd button').onclick=()=>{admP.hidden=true;};return admP.querySelector('.bd');}
function admNoKey(bd){bd.append(el('div',null,'관리 열쇠가 없어요. 아래에 열쇠를 넣어 주세요 (한 번만).'));const i=el('input');i.style.cssText='font:13px inherit;padding:7px;border:1px solid #ccc;border-radius:7px';const b=el('button','b pri','저장');b.onclick=()=>{const k=i.value.trim();if(!k)return;ADK=k;try{LS.set('sj-adk',k);}catch(_){}admP.hidden=true;toast('관리 열쇠를 저장했어요');};bd.append(i,b);}
const fmtDt=t=>{try{return new Date(t).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});}catch(_){return '';}};
async function openReview(){const bd=admOpen('📍 추천 도시 · 방명록 검토');const k=adKey();if(!k){admNoKey(bd);return;}bd.append(el('div',null,'불러오는 중…'));const d=await gasGet({a:'pending',k});bd.innerHTML='';
  if(!d||!d.ok){bd.append(el('div',null,'시트에서 불러오지 못했어요. 열쇠나 연결을 확인해 주세요.'));return;}
  const mod=async(tab,id,v,row,after)=>{row.style.opacity=.5;const r=await gasGet({a:'mod',k,tab,id,v});row.style.opacity='';if(r&&r.ok){after();try{gbLoad().then(()=>{smRefresh();if(typeof gbRender==='function')gbRender();});}catch(_){}}else toast('바꾸지 못했어요');};
  bd.append(el('h5',null,`추천 도시 · 공개 ${d.cities.filter(c=>c.pub==='y').length} / 대기 ${d.cities.filter(c=>!c.pub).length}`),el('div','mt','공개를 누르면 지도에 파란 핀이 꽂혀요. 시트 [도시 추천] 탭의 공개 칸과 같아요.'));
  for(const c of d.cities){const row=el('div','it'+(c.pub==='n'?' off':'')),tx=el('div','tx');tx.append(el('b',null,'📍 '+c.c+(c.co?' · '+c.co:'')),el('div',null,c.why||''),el('div','mt',(c.n||'익명')+' · '+fmtDt(c.t)+(c.pub==='y'?' · 공개 중':c.pub==='n'?' · 거절':' · 검토 대기')));
    const by=el('button','y',c.pub==='y'?'내리기':'공개'),bn=el('button','n','거절');by.onclick=()=>{const v=c.pub==='y'?'':'y';mod('c',c.id,v,row,()=>{c.pub=v;openReviewRow();});};bn.onclick=()=>mod('c',c.id,'n',row,()=>{c.pub='n';openReviewRow();});
    const openReviewRow=()=>{row.className='it'+(c.pub==='n'?' off':'');by.textContent=c.pub==='y'?'내리기':'공개';tx.lastChild.textContent=(c.n||'익명')+' · '+fmtDt(c.t)+(c.pub==='y'?' · 공개 중':c.pub==='n'?' · 거절':' · 검토 대기');};row.append(tx,by,bn);bd.append(row);}
  if(!d.cities.length)bd.append(el('div','mt','아직 추천이 없어요.'));
  bd.append(el('h5',null,'방명록 (최근)'),el('div','mt','숨기면 벽과 목록에서 빠져요. 시트 첫 탭의 숨김 칸과 같아요.'));
  for(const g of d.gb){const row=el('div','it'+(g.hid?' off':'')),tx=el('div','tx');tx.append(el('div',null,g.m),el('div','mt',(g.n||'익명')+' · '+fmtDt(g.t)));const b=el('button',g.hid?'y':'n',g.hid?'보이기':'숨기기');
    b.onclick=()=>{const v=g.hid?'':'y';mod('g',g.id,v,row,()=>{g.hid=!g.hid;row.className='it'+(g.hid?' off':'');b.className=g.hid?'y':'n';b.textContent=g.hid?'보이기':'숨기기';});};row.append(tx,b);bd.append(row);}}
async function openStats(){const bd=admOpen('📊 방문 통계 (최근 30일)');const k=adKey();if(!k){admNoKey(bd);return;}bd.append(el('div',null,'불러오는 중…'));const d=await gasGet({a:'stats',k,days:30});bd.innerHTML='';
  if(!d||!d.ok){bd.append(el('div',null,'시트에서 불러오지 못했어요.'));return;}
  const kp=el('div','kpi');const K=(a,b)=>{const x=el('div');x.append(el('b',null,String(a)),el('span',null,b));kp.append(x);};K(d.total,'방문');K(d.total?Math.round(d.entered/d.total*100)+'%':'-','현관문을 연 비율');K(d.avgSec>=60?Math.round(d.avgSec/60)+'분':d.avgSec+'초','평균 머문 시간');bd.append(kp);
  const bars=(title,o,map,lim)=>{const e=Object.entries(o||{}).sort((a,b)=>b[1]-a[1]).slice(0,lim||8);if(!e.length)return;bd.append(el('h5',null,title));const mx=e[0][1];for(const[kk,v]of e){const r=el('div','bar'),nm=el('span',null,map?map(kk):kk),bar=el('i');bar.style.width=Math.max(2,v/mx*230)+'px';r.append(nm,bar,el('b',null,String(v)));bd.append(r);}};
  {const days=Object.entries(d.byDay||{}).sort((a,b)=>a[0]<b[0]?-1:1);if(days.length){bd.append(el('h5',null,'날짜별 방문'));const mx=Math.max(...days.map(x=>x[1]));const box=el('div');box.style.cssText='display:flex;align-items:flex-end;gap:2px;height:90px;border-bottom:1px solid #ccc';for(const[dk,v]of days){const c=el('i');c.title=dk+' · '+v;c.style.cssText=`display:block;flex:1;background:#2a73dd;border-radius:2px 2px 0 0;height:${Math.max(2,v/mx*86)}px`;box.append(c);}bd.append(box,el('div','mt',days[0][0]+' → '+days[days.length-1][0]));}}
  const SN={};try{for(const S of SIGNS)SN[S.id]=S.k;}catch(_){}
  bars('추정 지역 (시간대 기준)',d.region);bars('기기',d.dev,x=>x==='mobile'?'모바일':x==='desktop'?'데스크톱':x);bars('많이 누른 안내판',d.signs,x=>SN[x]||x,10);bars('많이 본 책',d.books,x=>{try{return bT(BKM[x])||x;}catch(_){return x;}},10);bars('언어',d.lang);bars('들어온 경로',d.ref);bars('낮·밤 선택',d.tod);
  bd.append(el('div','mt',`음악을 끈 방문 ${d.mute} · 글이나 추천을 남긴 방문 ${d.posts} · 자세한 기록은 시트 [방문] 탭에 있어요.`));}
/* 방문 기록: 페이지를 떠날 때(또는 20초 뒤) 한 줄씩. 개인을 알아볼 정보는 모으지 않음 */
const VST={vid:Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-5),t0:Date.now(),signs:new Set(),books:new Set(),post:new Set(),inn:false};
function vstSend(){try{if(!VISITOR||ADMIN||!GB_API)return;if(mainOpen)VST.inn=true;let ref='';try{ref=document.referrer?new URL(document.referrer).hostname:'';}catch(_){}
  const d={a:'visit',vid:VST.vid,src:location.hostname.includes('github.io')?'homepage':'artifact',dev:MOBV?'mobile':'desktop',scr:innerWidth+'x'+innerHeight,lang:LANG+'/'+(navigator.language||''),tz:(Intl.DateTimeFormat().resolvedOptions().timeZone||''),in:VST.inn?1:0,sec:Math.round((Date.now()-VST.t0)/1000),signs:[...VST.signs].join(','),books:[...VST.books].join(','),post:[...VST.post].join(','),ref,tod:TOD.m,mute:AUD.on?0:1};
  const b=JSON.stringify(d);try{fetch(GB_API,{method:'POST',body:b,keepalive:true,mode:'no-cors'}).catch(()=>{});}catch(_){try{navigator.sendBeacon(GB_API,b);}catch(__){}}}catch(_){}}
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')vstSend();});addEventListener('pagehide',vstSend);setTimeout(vstSend,20000);setInterval(()=>{if(mainOpen)VST.inn=true;},2000);
/* v228: OPEN을 누르기 전 첫 안내 */
const OPH=el('div');OPH.id='opHint';OPH.hidden=true;document.body.append(OPH);
{const st=document.createElement('style');st.textContent='#opHint{position:fixed;left:50%;bottom:calc(22% + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9;background:rgba(3,110,183,.92);color:#fff;font-size:14px;font-weight:700;padding:10px 18px;border-radius:24px;box-shadow:0 6px 20px rgba(0,0,0,.25);pointer-events:none;white-space:nowrap;animation:opB 1.6s ease-in-out infinite}#opHint[hidden]{display:none}@keyframes opB{0%,100%{transform:translate(-50%,0)}50%{transform:translate(-50%,-6px)}}';document.head.append(st);}
setInterval(()=>{const on=VISITOR&&!mainOpen&&camera.position.z>TL+.05&&lp.hidden&&performance.now()>2700;if(on)OPH.textContent=L('👆 문에 붙은 OPEN 간판을 눌러 들어오세요','👆 Tap the OPEN sign on the door to come in');OPH.hidden=!on;},400);

$('bReview').onclick=openReview;$('bStats').onclick=openStats;
/* v228: 지도 핀을 누르면 도시 이름(추천은 이유까지) */
const smT=el('div');smT.id='smT';smT.hidden=true;document.body.append(smT);
{const st=document.createElement('style');st.textContent='#smT{position:fixed;z-index:56;max-width:260px;background:#fff;color:#222;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.28);padding:8px 11px;font-size:12.5px;line-height:1.45;pointer-events:none}#smT[hidden]{display:none}#smT b{display:block;font-size:13.5px}#smT .y{color:#8a6a00}#smT .bl{color:#163f78}#smT .r{margin-top:4px;border-top:1px solid #eee;padding-top:4px}#smT .w{opacity:.6;font-size:11px}';document.head.append(st);}
let smTt=0;function smTip3(e,pin){smT.innerHTML='';if(pin.k==='both'){const c=pin.c,g=pin.g,why=LANG==='en'?(c.we||c.w):(c.w||c.we);const hd=el('b','y',(LANG==='en'&&c.e?c.e:c.n));hd.style.color='#1f8a45';smT.append(hd,el('div','w',L('소장각, 방문객 모두의 추천 도시','Recommended by both Sojanggak and visitors')));
    const d0=el('div','r');d0.style.whiteSpace='pre-wrap';d0.textContent=why||L('소장각이 다녀온 도시예요','Sojanggak has been here');smT.append(d0,el('div','w',L('— 소장각','— Sojanggak')));for(const r of g.items.slice(0,3)){const d=el('div','r');d.append(document.createTextNode(r.why||''));d.append(el('div','w','— '+(r.who||L('방문객','a visitor'))));smT.append(d);}if(g.items.length>3)smT.append(el('div','w',L(`외 ${g.items.length-3}개`,`+${g.items.length-3} more`)));}
  else if(pin.k==='city'){const c=pin.c,why=LANG==='en'?(c.we||c.w):(c.w||c.we);smT.append(Object.assign(el('b','y',(LANG==='en'&&c.e?c.e:c.n))));if(why){const d=el('div','r');d.textContent=why;d.style.whiteSpace='pre-wrap';smT.append(d,el('div','w',L('— 소장각 소장의 추천','— Recommended by Sojanggak')));}else smT.append(el('div','w',L('소장각이 다녀온 도시','A city Sojanggak visited')));}
  else{const g=pin.g;smT.append(el('b','bl','📍 '+g.items[0].c+(g.items.length>1?L(` · 추천 ${g.items.length}`,` · ${g.items.length} recs`):'')));for(const r of g.items.slice(0,4)){const d=el('div','r');d.append(document.createTextNode(r.why||''));if(r.who)d.append(el('div','w','— '+r.who));smT.append(d);}if(g.items.length>4)smT.append(el('div','w',L(`외 ${g.items.length-4}개`,`+${g.items.length-4} more`)));}
  smT.hidden=false;const w=smT.offsetWidth,h=smT.offsetHeight;smT.style.left=Math.max(6,Math.min(innerWidth-w-6,e.clientX-w/2))+'px';smT.style.top=(e.clientY-h-18<6?e.clientY+18:e.clientY-h-18)+'px';clearTimeout(smTt);smTt=setTimeout(()=>{smT.hidden=true;},6000);}
addEventListener('pointerdown',()=>{if(!smT.hidden){smT.hidden=true;}},true);

try{if(VISITOR)warmStart();}catch(_){}
window.__v192ok=1;
/* ---------- 로딩 화면 걷기 ---------- */
{const ld=document.getElementById('ld');if(ld)requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{ld.style.opacity=0;setTimeout(()=>ld.remove(),700);},500)));}

requestAnimationFrame(tick);
/* ================= v261: 릴스 촬영 모드 (?rec) =================
   주소 끝에 ?rec 를 붙여 열면: 메뉴·안내 문구를 숨기고, 「● 촬영 시작」을 누르면 3·2·1 뒤 컷 순서대로 카메라가 움직이고
   자막(한·영)이 나오며, 무언가를 누르는 순간마다 터치 표시가 퍼짐. 화면 녹화는 휴대폰(세로)이나 9:16 창에서 */
const REC={on:/[?&]rec\b/.test(location.search),run:false,f:+(new URLSearchParams(location.search).get('from')||1),logo:(new URLSearchParams(location.search).get('logo')||'')};
if(REC.on){const st=document.createElement('style');st.textContent=`body.rec #vtb,body.rec #ohs,body.rec #hintV,body.rec #bGuide,body.rec #bMusic,body.rec #ctl,body.rec #toast,body.rec #exTour,body.rec #exCap,body.rec .wvb{display:none!important}
#recSub{position:fixed;left:50%;bottom:9%;transform:translateX(-50%);z-index:95;text-align:center;pointer-events:none;width:92%;transition:opacity .35s;font-family:"Pretendard","Apple SD Gothic Neo","Noto Sans KR",sans-serif;text-shadow:0 2px 8px rgba(0,0,0,.55),0 0 2px rgba(0,0,0,.6);color:#fff}
#recSub .k{font-size:clamp(18px,4.6vw,30px);font-weight:800;line-height:1.3}#recSub .e{font-size:clamp(12px,3vw,18px);font-weight:600;opacity:.92;margin-top:4px}
#recLogo{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:95;pointer-events:none;transition:opacity .5s;text-align:center;color:#fff;font:900 clamp(26px,8vw,52px)/1.1 "Pretendard",sans-serif;text-shadow:0 3px 14px rgba(0,0,0,.5)}#recLogo img{max-width:70vw;max-height:30vh}
.recTap{position:fixed;z-index:96;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;border:3px solid rgba(255,255,255,.95);background:rgba(255,255,255,.28);box-shadow:0 0 0 2px rgba(0,0,0,.15);pointer-events:none;animation:recTap .75s ease-out forwards}
@keyframes recTap{0%{transform:scale(.35);opacity:1}70%{opacity:.9}100%{transform:scale(1.25);opacity:0}}
#recGo{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:97;border:0;border-radius:999px;padding:14px 26px;font:800 17px "Pretendard",sans-serif;background:#e23b2e;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.3);cursor:pointer}
#recCd{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:97;color:#fff;font:900 120px "Pretendard",sans-serif;text-shadow:0 4px 20px rgba(0,0,0,.5);pointer-events:none}`;document.head.append(st);document.body.classList.add('rec');}
const recSub=el('div');recSub.id='recSub';recSub.style.opacity=0;document.body.append(recSub);const recLogo=el('div');recLogo.id='recLogo';recLogo.style.opacity=0;document.body.append(recLogo);
const recW=s=>new Promise(r=>setTimeout(r,s*1000));
function recSay(ko,en){if(!ko){recSub.style.opacity=0;return;}recSub.innerHTML='';recSub.append(el('div','k',ko));if(en)recSub.append(el('div','e',en));recSub.style.opacity=1;}
function recLogoShow(on){if(on){recLogo.innerHTML='';if(REC.logo){const im=el('img');im.src=REC.logo;recLogo.append(im);}else recLogo.append(el('div',null,'ONLINE SOJANGGAK'));}recLogo.style.opacity=on?1:0;}
function recTapXY(x,y){const d=el('div','recTap');d.style.left=x+'px';d.style.top=y+'px';document.body.append(d);setTimeout(()=>d.remove(),800);}
function recTapW(v){const p=v.clone().project(camera);recTapXY((p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight);}
function recTapEl(e){if(!e)return false;const r=e.getBoundingClientRect();recTapXY(r.left+r.width/2,r.top+r.height/2);return true;}
function recFind(root,re){const L_=[...(root||document).querySelectorAll('button,a,[role=button]')].filter(b=>b.offsetParent&&re.test(b.textContent||''));return L_[0]||null;}
async function recClick(e){if(!e)return false;recTapEl(e);await recW(.35);e.click();return true;}
const recCam=(p,t,d)=>new Promise(r=>camTo(p[0],p[1],p[2],t[0],t[1],t[2],d,()=>r()));
function recClose(){try{closeFlip();}catch(_){}try{closeSmRec();}catch(_){}try{rdl.hidden=true;}catch(_){}try{if(BKV.on)closeBooks();}catch(_){}try{if(SEAT.on){seatQuiet();}}catch(_){}try{if(SCR.on)closeScr();}catch(_){}try{closePip();}catch(_){}try{closeInfo();}catch(_){}
  for(const id of['smp','stp','cgkp','gbp','ntp','pdp','sep','exInfo'])try{const e=document.getElementById(id);if(e)e.hidden=true;}catch(_){}try{if(SMP.open){SMP.open=false;smPan.hidden=true;}}catch(_){}}
async function recRun(){if(REC.run)return;REC.run=true;const sign=id=>SIGNS.find(s=>s.id===id),dog=items.find(i=>types[i.type].kind==='dog'&&!isStoreX(i.x));
  try{if(dog&&dogSt.get(dog.id)?.mode==='house')dogDo(dog,'wander',true);if(REC.f>2){if(!mainOpen)toggleMain();if(walk)setWalk(false);}
  /* 1. 복도 → 문 (0–4초) */
  if(REC.f<=1){if(mainOpen)toggleMain();if(walk)setWalk(false);await recCam([1.977,1.72,17.2],[1.97,1.6,11.95],.01);recLogoShow(true);await recCam([1.977,1.7,14.2],[1.97,1.6,11.95],3.6);recLogoShow(false);}
  /* 2. OPEN 간판 터치 → 문 열림 (4–7) */
  if(REC.f<=2){recSay('문을 열면, 소장각','Open the door to Sojanggak');{const op=OPENP?new THREE.Vector3(OPENP.x,OPENP.y,OPENP.z):new THREE.Vector3(2.35,1.55,TL+.05);recTapW(op);}await recW(.3);toggleMain();/* v263: 문이 열리면 봉식이가 집 앞에서 현관 쪽으로 뛰어옴 */if(dog){const Hs=items.find(i=>types[i.type].kind==='doghouse');if(Hs){const p=fwd(Hs,dimsOf(Hs).d/2+.25);dog.x=p[0];dog.z=p[1];dog.rot=Hs.rot;sync(dog);}dogDo(dog,'run',false);const st=dogSt.get(dog.id);if(st){st.legs=1;st.t=[2.55,TL-.8];}}await recW(.6);await recCam([3.05,1.62,12.0],[2.7,1.45,8.0],2.1);}
  /* 3. 사무실 패닝 (7–12) */
  if(REC.f<=3){recSay('소장각의 새 사무실을 그대로 옮겼어요','Sojanggak’s new office, brought online');await recCam([3.2,1.75,9.6],[2.2,1.25,3.0],2.4);await recCam([3.1,1.9,7.6],[.4,1.1,3.4],2.6);}
  /* 4. 소장각의 책 선반 (12–18) */
  if(REC.f<=4){recSay('소장각에서 펴낸 책들을','Books published by Sojanggak');{const S=sign('books'),P=signAt(S),it=P&&P.it;const a=it?it.rot*Math.PI/180:Math.PI,fx=Math.sin(a),fz=Math.cos(a);const cx=it?it.x-Math.cos(a)*.43:1.28,cz=it?it.z+Math.sin(a)*.43:5.84;await recCam([cx+fx*1.7-.3,1.5,cz+fz*1.7],[cx,1.2,cz],2.6);await recCam([cx+fx*1.15,1.3,cz+fz*1.15],[cx,1.2,cz],3.2);}}
  /* 5. 책 고르기 → 정보 (18–22) */
  if(REC.f<=5){recSay('한 권씩 꺼내 보세요','Pick them up, one by one');signGo(sign('books'));await recW(1.4);{const i=BKV.list.indexOf(1);if(i>=0){BKV.i=i;showBook(true);}await recClick(bkv.querySelector('[data-a="i"]'));}await recW(2.2);}
  /* 6. 『사는 모양』 미리보기 (22–26) */
  if(REC.f<=6){recSay('안을 미리 넘겨볼 수도 있어요','Flip through the pages');{const i=BKV.list.indexOf(30);if(i>=0){BKV.i=i;showBook(true);}await recW(.5);await recClick(bkv.querySelector('[data-a="p"]'));await recW(1.6);const nx=recFind(document,/다음|▶|›|→/);if(nx)await recClick(nx);await recW(1.4);}}
  recClose();
  /* 7. 지도 (26–31) */
  if(REC.f<=7){recSay('책이 태어난 나라, 다녀온 도시','Where our books come from, where we’ve been');signGo(sign('smap'));await recW(5);}
  /* 8. 도시 추천하기 (31–34) */
  if(REC.f<=8){recSay('당신의 도시도 추천해 주세요','Recommend your city');{const b=document.getElementById('smRb');if(b&&!b.hidden)await recClick(b.lastElementChild);}await recW(2.6);recClose();}
  /* 9. 창가 (34–42) */
  if(REC.f<=9){recSay('창밖에 앉아 잠시 여유를','Take a moment by the window');{const c1=items.find(i=>i.uid===15);await recCam([1.9,1.55,3.2],[c1?c1.x:1.3,.7,c1?c1.z:.9],1.0);if(c1){sitDown(c1);await recW(1.5);const pk=recFind(stp,/책 한 권|Pick a book/);if(pk)await recClick(pk);await recW(.9);{const im=[...rdl.querySelectorAll('img')].find(m=>/bk\/8\./.test(m.src));const tgt=im?(im.closest('button,div')||im):null;if(tgt){recTapEl(tgt);await recW(.35);}rdl.hidden=true;openFlipFx(8,null);}await recW(1.2);const nx=recFind(document,/다음|▶|›|→/);if(nx)await recClick(nx);await recW(3.6);}}}
  recClose();
  /* 10. 콩깍 (42–48) */
  if(REC.f<=10){recSay('말레이시아 전통 놀이 콩깍도 한 판','A round of congkak, a Malaysian game');await recCam([1.0,1.5,4.4],[1.5,.8,2.6],1.0);openCgkPanel();await recW(.8);{const b=recFind(cgkp,/게임하기|Play/);if(b){recTapEl(b);await recW(.35);}cgkp.hidden=true;cgkStart();}for(let k=0;k<40&&pip.hidden;k++)await recW(.1);await recW(.9);try{const fd=pip.querySelector('iframe').contentDocument;const nb=[...fd.querySelectorAll('button')].find(b=>/아니|나중|No|Skip|건너/.test(b.textContent));if(nb){const r=pip.querySelector('iframe').getBoundingClientRect(),q=nb.getBoundingClientRect();recTapXY(r.left+q.left+q.width/2,r.top+q.top+q.height/2);await recW(.3);nb.click();}}catch(_){}await recW(2.6);recClose();}
  /* 11. 봉식이 (48–51) */
  if(REC.f<=11){recSay('사무실 식구 봉식이','Meet Bongsik, our office dog');if(dog){const bw=items.find(i=>types[i.type].kind==='dogbowl');if(bw){const bd=dimsOf(bw),fp=fwd(bw,bd.d/2+.32);dog.x=fp[0];dog.z=fp[1];dog.rot=bw.rot+180;sync(dog);dogDo(dog,'sit',true);await recCam([bw.x+.9,.75,bw.z+.6],[bw.x,.2,bw.z],.6);recTapW(new THREE.Vector3(bw.x,.35,bw.z));bw.fed=true;rebuild(bw);dogDo(dog,'eat',false);}await recW(1.3);dogDo(dog,'sit',false);await recW(.2);const a=dog.rot*Math.PI/180;await recCam([dog.x+Math.sin(a)*.95,.85,dog.z+Math.cos(a)*.95],[dog.x,.3,dog.z],.3);recTapW(new THREE.Vector3(dog.x,.35,dog.z));dogDo(dog,'vpet',false);await recW(1.2);}}
  /* 12. Coming Soon (51–54) */
  if(REC.f<=12){recSay('곧 나올 책들 힌트도 얻어보고','Get hints of books to come');signGo(sign('imac'));for(let k=0;k<40&&!SCR.on;k++)await recW(.1);await recW(1.8);recClose();}
  /* 13. 전시장 (54–62) */
  if(REC.f<=13){recSay('때때로 온라인 전시도 열려요','Online exhibitions, from time to time');if(EXD){const mx=(EXD.ax+EXD.bx)/2,mz=(EXD.az+EXD.bz)/2,ux=(EXD.bx-EXD.ax)/EXD.L,uz=(EXD.bz-EXD.az)/EXD.L,nx=-uz,nz=ux,s=staffPolys().some(P=>inPolyS(P,mx+nx*.3,mz+nz*.3))?-1:1;}
    await recCam([mx+nx*s*1.3,1.5,mz+nz*s*1.3],[mx,1.2,mz],1.6);recTapW(new THREE.Vector3(mx,1.1,mz));if(!EXH.door)exhClick();await recW(1.0);
    const C=EXH.cur?[1.15,10.1]:[(EXD.ax+.6),(EXD.az+1.5)];await recCam([mx-nx*s*.6,1.45,mz-nz*s*.6],[C[0],1.0,C[1]],1.6);for(let k=0;k<3;k++){const an=-1.0+k*.9;await recCam([C[0]+Math.cos(an)*.62,1.3+k*.08,C[1]+Math.sin(an)*.62],[C[0],1.05,C[1]],1.25);}}
  /* 14. 방명록 (62–65) */
  if(REC.f<=14){recSay('다녀간 흔적을 남겨 주세요','Leave a note on your way out');signGo(sign('guest'));await recW(3);recClose();}
  /* 15. 밤 (65–68) */
  if(REC.f<=15){recSay('밤에도 열려 있어요','Open at night, too');try{TOD.m='night';todApply(true);}catch(_){}await recCam([2.6,1.6,4.0],[1.2,1.3,.2],1.5);await recCam([.9,1.6,3.6],[2.4,1.3,.2],1.5);}
  /* 16. 문 밖으로 (68–72) */
  if(REC.f<=16){recSay('');await recCam([1.97,1.62,12.3],[1.97,1.55,10.0],1.3);await recCam([1.977,1.7,16.6],[1.97,1.6,11.95],2.4);recLogoShow(true);recSay('온라인 소장각 · sojanggak.kr','Online Sojanggak · sojanggak.kr');await recW(2.5);}
  }catch(e){console.warn('rec',e);}REC.run=false;}
if(REC.on){const go=el('button',null,'● 촬영 시작');go.id='recGo';go.onclick=async()=>{go.remove();for(const n of[3,2,1]){const c=el('div',null,String(n));c.id='recCd';document.body.append(c);await recW(.8);c.remove();}recRun();};const w=()=>{if(typeof LAYOK!=='undefined'&&LAYOK)document.body.append(go);else setTimeout(w,500);};setTimeout(w,1500);}

window.__app={cam:(a,b,c,d,e,f,t)=>{if(!mainOpen)toggleMain();if(walk)setWalk(false);camTo(a,b,c,d,e,f,t||.01);},items:()=>items,st:()=>({mainOpen,mainT,VISITOR,ADMIN,walk}),camera,controls,scene,renderer,W,TL,BL,H,fn:{stackMove,tryMove,stackOf,topUnder,applySize,rotateSel,delSel,select,dimsOf,setItems,supportOf,stoolGather,stoolSplit,snap,dupSel,freeSpot,rotateSel,updateSel,sendAllToStore,sendSeries,blockedB,boxOf,mkBox,parseMemo,fillTops,supTop,gapInfo,setGap,alignSnap,dogTick,dogDo,setPose,sitNearest,personGeo,setMountH,placeFabric,setFull,makeGroup,breakGroup,groupIds,selectGroup,flatOf,diffFlat,getVers,toggleSel,moveMulti,rotateMulti,multiRoots,allSel,setDeskH,toggleFold,reseatBooks,rasterPlace,keepZones,savePos,restorePos,placeNear,snap,load,nrot}};
window.__app.tel={scopeOpen,scopeClose,telAim,SCP,objs,camTo,cv}; // v270 망원경 시험용
}
}
