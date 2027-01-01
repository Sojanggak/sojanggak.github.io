// ---------------- 안내판 (방콕 거리 표지판 모양, 공간에 고정된 3D 판) ----------------
// uid: 붙을 가구 번호, lx/lz: 가구 기준 위치(앞 = +z), y: 판 가운데 높이. 방향은 가구의 sgr(45° 단위)로 돌림
const SIGNS=[{id:'books',uid:10,k:'소장각의 책',e:'SOJANGGAK BOOKS',act:'books',lx:-.43,lz:.75,y:1.95},
  {id:'rr',uid:10,k:'리딩룸',e:'READING ROOM',act:'popup',url:'rr/reading-room.html',lx:-.43,lz:-.75,y:1.95},
  {id:'cgk',uid:-1,k:'Congkak 게임',e:'CONGKAK GAME',act:'cgk',lx:0,lz:0,y:1.2},
  {id:'pharm',uid:153,k:'태국 약 패키지 아카이브',e:'THAI PHARMACY ARCHIVE',act:'popup',url:'https://www.instagram.com/thainy.pharmacy/',lx:0,lz:.3,y:1.4},
  {id:'about',uid:234,k:'소장각 소개',e:'ABOUT SOJANGGAK',act:'about',lx:0,lz:.22,y:.85},
  {id:'sea',uid:21,k:'동남아 리서치',e:'SEA RESEARCH',act:'sea',lx:-1.55,lz:.3,y:1.4},
  {id:'seat15',uid:15,k:'창가 자리',e:'WINDOW SEAT',act:'seat',lx:0,lz:0,y:1.3},
  {id:'seat17',uid:17,k:'창가 자리',e:'WINDOW SEAT',act:'seat',lx:0,lz:0,y:1.35},
  {id:'smap',uid:237,k:'소장각의 책이 바라보는 곳',e:'WHERE OUR BOOKS LOOK',ken:'Where Our Books Look',een:'SOJANGGAK BOOK MAP',act:'map',lx:0,lz:.22,y:2.13,sc:.5},
  {id:'guest',uid:254,k:'방명록',e:'GUESTBOOK',act:'guest',lx:0,lz:.25,y:1.2},
  {id:'notice',uid:253,k:'게시판',e:'NOTICE BOARD',act:'notice',lx:-.3,lz:.25,y:2.08},
  {id:'cal',uid:42,k:'8요일 달력',e:'MYANMAR 8 DAYS',ken:'8 Days',een:'MYANMAR CALENDAR',act:'cal',lx:-.138,lz:.62,y:2.42,r:180},
  {id:'stamp',uid:152,k:'문자 도장',e:'NAME STAMP',ken:'Name Stamp',een:'KHMER · THAI · BURMESE',act:'stamp',lx:-.27,lz:-.2,y:1.22,r:180},
  {id:'imac',uid:241,k:'Coming Soon',e:'소장각의 다음 책',ken:'Coming Soon',een:'NEXT FROM SOJANGGAK',act:'imac',lx:0,lz:.12,y:1.62},
  {id:'sdg',uid:550,k:'Saudagar 게임',e:'SAUDAGAR GAME',ken:'Saudagar',een:'DRIVING ZINE GAME',act:'sdg',lx:0,lz:-.06,y:1.42,yAuto:1,yOff:.43,lap:1},
  {id:'open',fixed:1,k:'OPEN',e:'SOJANGGAK',ken:'OPEN',een:'SOJANGGAK',act:'door',y:2.32},
  {id:'staff',fixed:2,k:'STAFF ONLY',e:'직원 전용 · 소장각 창고',ken:'STAFF ONLY',een:'SOJANGGAK STORAGE',act:'staff',y:1.75}];
const SGPX=.00104;
// 태국 거리 간판 디자인(Thai_signage.svg): 가운데 몸통만 글자 길이에 맞춰 가로로 늘거나 줄고, 위아래 장식은 그대로
const SGSVG=/*@inc data/sign-shape.json*/;
function signCanvas(k,e){const S=2.2,mx=document.createElement('canvas').getContext('2d');mx.font=`bold ${40*S}px sans-serif`;const w1=mx.measureText(k).width/S;mx.font=`600 ${17*S}px sans-serif`;const w2=e?mx.measureText(e).width*1.12/S:0;
  const dx=Math.max(-105,(Math.max(w1,w2)+44-300)/2),X0=474.5-dx-4,Y0=258.5-3,Wu=891.5+dx+4-X0,Hu=509.3+3-Y0,c=document.createElement('canvas');c.width=Math.ceil(Wu*S);c.height=Math.ceil(Hu*S);const x=c.getContext('2d');
  x.setTransform(S,0,0,S,-X0*S,-Y0*S);const fx=(v,g)=>g==='body'?v+(v<683?-dx:dx):v;
  for(const p of SGSVG){const pa=new Path2D();for(const sg of p.s){const t=sg[0];if(t==='M')pa.moveTo(fx(sg[1],p.g),sg[2]);else if(t==='L')pa.lineTo(fx(sg[1],p.g),sg[2]);else if(t==='C')pa.bezierCurveTo(fx(sg[1],p.g),sg[2],fx(sg[3],p.g),sg[4],fx(sg[5],p.g),sg[6]);else pa.closePath();}
    x.globalAlpha=p.c==='#036eb7'?.93:1;x.fillStyle=p.c;x.fill(pa,p.c==='#f7b52c'?'evenodd':'nonzero');}
  x.globalAlpha=1;x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='bold 40px sans-serif';x.fillText(k,683,e?371:385);
  if(e){x.font='600 17px sans-serif';x.globalAlpha=.9;x.fillText(e.split('').join(String.fromCharCode(8202)),683,409);x.globalAlpha=1;}
  return{c,W:c.width,H:c.height,boardC:(384-Y0)*S};}
const sgCfg=S=>{if(S.fixed)return Object.assign({},S,S.fixed===1&&OPENP&&OPENP.cam?{cam:OPENP.cam}:{},S.fixed===1&&OPENP&&OPENP.sc?{sc:OPENP.sc}:{});const it=items.find(i=>i.uid===S.uid),one=SIGNS.filter(q=>q.uid===S.uid).length===1,lg=it&&one?Object.assign({},it.sg||{},it.sgr?{r:it.sgr}:{}):{};return Object.assign({},S,lg,(it&&it.sgs&&it.sgs[S.id])||{});};
const sgSet=(S,o)=>{const it=items.find(i=>i.uid===S.uid);if(!it)return;const cur=sgCfg(S),keep={};for(const k of['k','e','act','url','y','r','cam','lx','lz','sc'])if(cur[k]!==S[k]&&cur[k]!=null)keep[k]=cur[k];delete it.sg;delete it.sgr;it.sgs=Object.assign({},it.sgs||{});it.sgs[S.id]=Object.assign(keep,o);for(const k in o)if(o[k]==null)delete it.sgs[S.id][k];if(!Object.keys(it.sgs[S.id]).length)delete it.sgs[S.id];if(!Object.keys(it.sgs).length)delete it.sgs;};
function sgTxt(C){return LANG==='en'?{k:C.ken||(C.e?C.e.replace(/\B\w+/g,w=>w.toLowerCase()):C.k),e:C.een!=null?C.een:''}:{k:C.k,e:C.e};}
function buildSign(S,Cf){const C=signCanvas(Cf.k||' ',Cf.e||''),t=new THREE.CanvasTexture(C.c);t.encoding=THREE.sRGBEncoding;t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  for(const m of S.g.children.slice()){S.g.remove(m);m.material.dispose();}if(S.tex)S.tex.dispose();if(S.geo)S.geo.dispose();S.tex=t;
  const geo=S.geo=new THREE.PlaneGeometry(C.W*SGPX,C.H*SGPX);S.hit=[];
  for(const back of[0,1]){const gh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.5,depthTest:false,depthWrite:false}));gh.renderOrder=30;
    const vi=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));vi.renderOrder=31;for(const m of[gh,vi]){m.position.y=(C.H/2-C.boardC)*SGPX;if(back)m.rotation.y=Math.PI;S.g.add(m);}S.hit.push(vi);}
  S.halfH=C.boardC*SGPX;S.key=Cf.k+'|'+Cf.e;if(S.id==='sdg')S.needScr=1;}
for(const S of SIGNS){S.g=new THREE.Group();S.g.visible=false;scene.add(S.g);buildSign(S,S);
  const ch=el('button','sgRot','↻ 45°');ch.title='안내판 방향 돌리기';ch.hidden=true;ch.onclick=ev=>{ev.stopPropagation();if(S.fixed)return;pushUndo();sgSet(S,{r:(((sgCfg(S).r||0)+45)%360)||null});changed();};ch.addEventListener('pointerdown',ev=>ev.stopPropagation());document.body.append(ch);S.chip=ch;}
const sgnP=new THREE.Vector3();
function signAt(S0){if(S0.fixed===2)return VISITOR&&STAFF_SG?{it:null,a:STAFF_SG.a,S:sgCfg(S0),x:STAFF_SG.x,z:STAFF_SG.z,y:S0.y}:null;if(S0.fixed){const O=OPENP||{x:W/2,z:TL+.42,y:S0.y,r:0};return(LAYOK&&camera.position.z>TL+.05&&!mainOpen&&mainT<.05)?{it:null,a:O.r*Math.PI/180,S:sgCfg(S0),x:O.x,z:Math.max(O.z,TL+.165),y:O.y}:null;}const it=S0.lap?SDG.it:items.find(i=>i.uid===S0.uid);if(!it||isStoreX(it.x))return null;const S=sgCfg(S0),a=it.rot*Math.PI/180,c=Math.cos(a),sn=Math.sin(a);let yy=S.y;if(S0.yAuto&&S.y===S0.y){try{yy=boxOf(it).y1+(S0.yOff||1.02);}catch(_){}}return{it,a,S,x:it.x+S.lx*c+S.lz*sn,z:it.z-S.lx*sn+S.lz*c,y:yy};}
const csRc=new THREE.Raycaster(),csV=new THREE.Vector3();
function corrSees(x,y,z){const c=camera.position;if(c.z<=TL+.05)return true;if(mainT<.5)return false;const t=(TL-c.z)/(z-c.z);if(!(t>0&&t<1))return true;const px=c.x+(x-c.x)*t,py=c.y+(y-c.y)*t;if(!(px>DL+.03&&px<DR-.03&&py>0&&py<DH-.03))return false;
  /* v221: 열린 문짝·칸막이 문에 가려지면 숨김 */csV.set(x-c.x,y-c.y,z-c.z);const L=csV.length();csV.multiplyScalar(1/L);csRc.set(c,csV);csRc.far=L-.03;return!csRc.intersectObjects(doorMeshes,false).length;}
function signTick(){feedTick();try{actTick();}catch(_){}const inCorr=camera.position.z>TL+.05&&mainT<.5,bt=performance.now()/1000;let si=0;for(const S of SIGNS){si++;if(S.needScr){S.needScr=0;try{if(!SDG.m)SDG.m=sdgScreen();S.hit.push(SDG.m);}catch(e){console.warn(e);}}if(S.lap){try{sdgLapTick();if(SDG.it)S.uid=SDG.it.uid;}catch(e){console.warn(e);}}const P=signAt(S),show=!!P&&!(SEAT.on&&S.act==='seat')&&!(ACT.S&&(ACT.S===S||ACT.S===P.S))&&!(BKV.on&&(BKV.S===S||BKV.S===P.S))&&(S.fixed===1||(!inCorr&&corrSees(P.x,P.y,P.z)));if(P){const tk=sgTxt(P.S);if(S.key!==tk.k+'|'+tk.e)buildSign(S,tk);}const showO=show&&(!!S.fixed||!(VISITOR||walk)||!sgOccl(S,P));S.g.visible=showO;let chip=false;
    if(showO){S.g.position.set(P.x,P.y+(locked?Math.sin(bt*2.4+si*1.3)*.018:0),P.z);S.g.rotation.y=P.a+((P.S.r||0)*Math.PI/180);S.g.scale.setScalar(P.S.sc||1);
      if(!locked&&!walk&&!S.fixed){sgnP.set(P.x,P.y-S.halfH-.04,P.z);const d=camera.position.distanceTo(sgnP);sgnP.project(camera);if(sgnP.z<1&&Math.abs(sgnP.x)<1&&Math.abs(sgnP.y)<1&&d<14){chip=true;S.chip.style.transform=`translate(${(sgnP.x+1)/2*innerWidth}px,${(1-sgnP.y)/2*innerHeight}px) translate(-50%,0)`;}}}
    S.chip.hidden=!chip;}
  /* v235: 콩깍 게임 중에는 안내판·점·말풍선을 잠시 끔 (게임창을 닫으면 다시) */
  if(window.CGKON){for(const S of SIGNS){S.g.visible=false;S.chip.hidden=true;}try{feedSp.visible=false;}catch(_){}try{if(musSp)musSp.visible=false;}catch(_){}dotG.visible=false;}else if(!dotG.visible)dotG.visible=true;}
// 카메라 부드럽게 옮기기 (끝나면 after 실행)
let camTw=null;
function camTo(px,py,pz,tx,ty,tz,dur,after){if(walk)setWalk(false);camTw={p0:camera.position.clone(),t0:controls.target.clone(),p1:new THREE.Vector3(px,py,pz),t1:new THREE.Vector3(tx,ty,tz),t:0,dur:dur||1.1,after};}
function camTwTick(dt){if(!camTw)return;camTw.t+=dt;const u=Math.min(1,camTw.t/camTw.dur),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
  camera.position.lerpVectors(camTw.p0,camTw.p1,e);controls.target.lerpVectors(camTw.t0,camTw.t1,e);controls.update();if(u>=1){const f=camTw.after;camTw=null;try{if(BKV.on&&!walk)bkLock();}catch(_){}if(f)f();}}
const okCam=c=>c&&Array.isArray(c.p)&&Array.isArray(c.t)&&c.p.length===3&&c.t.length===3&&c.p.concat(c.t).every(v=>isFinite(v));
function curCam(){const p=camera.position,d=new THREE.Vector3();camera.getWorldDirection(d);const t=walk?p.clone().add(d.multiplyScalar(2)):controls.target;const R=v=>Math.round(v*1000)/1000;return{p:[R(p.x),R(p.y),R(p.z)],t:[R(t.x),R(t.y),R(t.z)]};}
let RESUME=false; // 안내판 동작 전에 걷고 있었으면, 창을 닫은 뒤 다시 걷기로
function resumeWalk(){if(ACT.quiet)return;try{const a=document.activeElement;if(a&&a!==document.body&&a!==cv&&a.blur&&a.closest&&!a.closest('.fp:not([hidden])'))a.blur();window.focus();cv.focus({preventScroll:true});}catch(_){}let busy=BKV.on||!pip.hidden;try{busy=busy||SEAT.on||SCR.on||(typeof flp!=='undefined'&&!flp.hidden);}catch(_){}if((RESUME||WALKPREF)&&!walk&&!busy&&!camTw){RESUME=false;setWalk(true,true);}else if(!busy)RESUME=false;}
function signGo(S0){const S=sgCfg(S0);actBegin(S0);RESUME=RESUME||walk;if(okCam(S.cam)&&S.act!=='books'&&!(S.act==='map'&&VISITOR)&&!(S0.fixed===1&&Math.hypot(camera.position.x-S.cam.p[0],camera.position.z-S.cam.p[2])<.7)){const c=S.cam;camTo(c.p[0],c.p[1],c.p[2],c.t[0],c.t[1],c.t[2],1,()=>signAct(S0,S));return;}signAct(S0,S);}
function bkQuiet(){if(!BKV.on)return;bkUnlock();BKV.on=false;bkv.hidden=true;closeInfo();}
{let d0=null;addEventListener('pointerdown',e=>{d0=(BKV.on&&e.target===cv)?{x:e.clientX,y:e.clientY}:null;},true);addEventListener('pointerup',e=>{if(!d0||!BKV.on||camTw)return;const m=Math.hypot(e.clientX-d0.x,e.clientY-d0.y);d0=null;if(m>8||e.target!==cv)return;let b=null;try{b=pickBook(e);}catch(_){}if(!b)setTimeout(()=>{if(BKV.on&&!camTw)closeBooks();},0);},true);}
const ACT={S:null,t:0,back:null,cam1:null,fp0:null,quiet:false};
function seatQuiet(){if(!SEAT.on)return;SEAT.on=false;controls.maxPolarAngle=Math.PI-.02;stp.hidden=true;}
function signAct(S0,S){try{VST.signs.add(S0.id);}catch(_){}ACT.S=S0;ACT.t=performance.now();if(SEAT.on&&S.act!=='seat')seatQuiet();if(BKV.on&&S.act!=='books')bkQuiet();if(!['popup','books','about','sea','seat','guest','imac','notice','cal','stamp','map','cgk','sdg'].includes(S.act))setTimeout(resumeWalk,50);
  if(S.act==='cgk'){openCgkPanel();return;}if(S.act==='sdg'){openSdg();return;}if(S.act==='notice'){openNotice();return;}if(S.act==='cal'){openCal();return;}if(S.act==='stamp'){openStamp();return;}
  if(S.act==='imac'){const it=items.find(i=>i.uid===S0.uid);if(it)openNext(it);return;}
  if(S.act==='map'){if(VISITOR)smFocus(smShow);else openSeaMap();return;}
  if(S.act==='about'){openAbout();return;}if(S.act==='guest'){openGuest();return;}
  if(S.act==='sea'||S.act==='seat'){const it=items.find(i=>i.uid===S0.uid);if(!it)return;if(S.act==='sea')openSea(it);else if(SEAT.on)standUp();else sitDown(it);return;}if(S.act==='url'){openUrl(S.url);toast(L(S.k+' 페이지를 새 창으로 열어요','Opening '+sgTxt(S).k+' in a new window'));return;}
  if(S.act==='popup'){openPip(S.url,sgTxt(S).k);return;}
  if(S.act==='staff'){toast(L('직원 전용 공간이에요 · 책 재고와 작업 공간이 있어요','Staff only · book stock and workspace'));return;}
  if(S.act==='door'){if(!mainOpen)langPick();return;}
  if(S.act==='books')openBooks(S0);}
// 클릭 판정: 안내판(가려져도 누를 수 있음) → 잠금 상태의 소장각 책
const sgRc=new THREE.Raycaster(),sgM=new THREE.Vector2();
/* v263: 전시장 안에서는 바깥 상호작용이 눌리지 않게 */
function inExP(x,z){try{return !!STAFF&&staffPolys().some(P=>inPolyS(P,x,z));}catch(_){return false;}}
function EXIN(){return inExP(camera.position.x,camera.position.z);}
function exOut(x,z){return EXIN()&&!inExP(x,z);}
function rcAt(e){const r=cv.getBoundingClientRect();sgM.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);sgRc.setFromCamera(sgM,camera);}
function pickSign(e){rcAt(e);let best=null;const exi=EXIN();for(const S of SIGNS){if(!S.g.visible)continue;if(exi){const wp=S.g.getWorldPosition(new THREE.Vector3());if(!inExP(wp.x,wp.z))continue;}const h=sgRc.intersectObjects(S.hit,false)[0];if(h){if(!best||h.distance<best.d)best={S,d:h.distance};}}return best&&best.S;}
function pickBook(e){rcAt(e);const hs=sgRc.intersectObjects(furnRoot.children,true);const exi=EXIN();for(const h of hs){if(exi&&!inExP(h.point.x,h.point.z))return null;let o=h.object,vis=true;for(let p=o;p;p=p.parent)if(!p.visible){vis=false;break;}if(!vis)continue;return o.userData&&o.userData.bk?{n:o.userData.bk,o}:null;}return null;}
let sgDown=null,actDn=null;
addEventListener('pointerdown',e=>{actDn=e.target===cv?{x:e.clientX,y:e.clientY}:null;},true);
addEventListener('pointerup',e=>{const d=actDn;actDn=null;if(!d||!ACT.S||performance.now()-ACT.t<350||camTw&&!ACT.cam1||Math.hypot(e.clientX-d.x,e.clientY-d.y)>8||e.target!==cv)return;if(typeof TOURS!=='undefined'&&TOURS.on)return;if(actInside(e))return;signExit();},true); /* v221→v269: 다른 곳을 누르면 상태창 기능을 모두 닫고 누르기 전 상태(시점·걷기)로 돌아감 */
/* ---------- v269: 상태창(안내판) 세션 — 누르기 전 상태를 기억했다가 다른 곳을 누르면 매끄럽게 되돌림 ---------- */
function actCam(){const p=camera.position.clone(),d=new THREE.Vector3();camera.getWorldDirection(d);return{p,t:walk?p.clone().addScaledVector(d,2):controls.target.clone()};}
function actBegin(S0){if(ACT.S&&ACT.back){actClose(S0);ACT.cam1=null;return;}const B=SEAT.on&&SEAT.back?{p:SEAT.back.p.clone(),t:SEAT.back.t.clone()}:BKV.on&&BKV.back?{p:BKV.back.p.clone(),t:BKV.back.t.clone()}:actCam();
  ACT.back=Object.assign(B,{walk:walk||RESUME||(BKV.on&&BKV.wasWalk)});ACT.cam1=null;ACT.fp0=new Set([...document.querySelectorAll('.fp:not([hidden])')]);}
/* 기능 안에서 누른 것(책장의 책·지도 핀·방명록 메모·다른 점·안내판)은 빠져나가지 않음 */
function actInside(e){try{if(pickSign(e)||pickDot(e)||pickFeed(e)||pickMus(e))return true;}catch(_){}try{if(BKV.on&&pickBook(e))return true;}catch(_){}
  try{if((typeof gbPick==='function'&&gbPick(e))||(typeof memoPick==='function'&&memoPick(e)))return true;}catch(_){}
  try{rcAt(e);const h=sgRc.intersectObjects(furnRoot.children,true).find(q=>{for(let o=q.object;o;o=o.parent)if(!o.visible)return false;return true;});if(h&&h.distance<6){const o=h.object;if(o.userData.pin||o.userData.smFace||(o.parent&&o.parent.name==='smpins')||(o.parent&&o.parent.parent&&o.parent.parent.name==='smpins'))return true;}}catch(_){}return false;}
/* 열린 창·모드를 조용히 닫기 (각자 시점을 옮기거나 걷기를 켜지 않게) */
function actClose(keep){ACT.quiet=true;try{
  try{if(!pip.hidden)closePip();}catch(_){}try{const o=document.getElementById('sdgM');if(o)o.remove();}catch(_){}try{if(!thg.hidden){thg.hidden=true;thg.innerHTML='';}}catch(_){}
  try{if(SCR.on||!scrOv.hidden){SCR.on=false;scrOv.hidden=true;const fr=scrOv.querySelector('iframe');fr.removeAttribute('srcdoc');fr.src='about:blank';fr.dataset.u='';}}catch(_){}
  try{if(SMP.open)smClose();}catch(_){}try{if(SMS.on)smShowEnd();smRb.hidden=true;smSg.hidden=true;}catch(_){}
  if(!keep||keep.act!=='books'){try{if(BKV.on)bkQuiet();}catch(_){}}if(!keep||keep.act!=='seat'){try{if(SEAT.on)seatQuiet();}catch(_){}}
  const f0=ACT.fp0||new Set();for(const p of document.querySelectorAll('.fp:not([hidden])')){if(f0.has(p))continue;const x=p.querySelector('.hd .x');try{if(x)x.click();else p.hidden=true;}catch(_){p.hidden=true;}}
}finally{ACT.quiet=false;}}
function signExit(){const B=ACT.back,moved=ACT.cam1&&camera.position.distanceTo(ACT.cam1)>.25;ACT.S=null;ACT.back=null;ACT.cam1=null;ACT.fp0=null;
  actClose();ACT.quiet=true;setTimeout(()=>{try{WALKP=null;}catch(_){}},0);
  const fin=()=>{ACT.quiet=false;if(B&&B.walk)RESUME=true;resumeWalk();};
  if(B&&!moved&&(camera.position.distanceTo(B.p)>.05||controls.target.distanceTo(B.t)>.05)){camTo(B.p.x,B.p.y,B.p.z,B.t.x,B.t.y,B.t.z,.9,fin);setTimeout(()=>{if(ACT.quiet&&!camTw)fin();},2500);}else{camTw=null;setTimeout(fin,60);}}
/* 기능이 시점을 다 옮긴 뒤의 자리를 기억(그 뒤 사용자가 직접 돌아다녔으면 되돌리지 않음) · ✕·Esc로 다 닫혔으면 상태창만 다시 보이게 */
function actBusy(){try{if(!pip.hidden||document.getElementById('sdgM')||!thg.hidden||SCR.on||!scrOv.hidden||SEAT.on||BKV.on||SMS.on||SMP.open||!smRb.hidden)return true;}catch(_){}const f0=ACT.fp0||new Set();for(const p of document.querySelectorAll('.fp:not([hidden])'))if(!f0.has(p))return true;return false;}
function actTick(){if(!ACT.S||ACT.quiet)return;const now=performance.now();if(camTw)return;if(!ACT.cam1&&now-ACT.t>120)ACT.cam1=camera.position.clone();if(now-ACT.t>900&&!actBusy()){ACT.S=null;ACT.back=null;ACT.cam1=null;ACT.fp0=null;}}
addEventListener('pointerdown',e=>{sgDown=null;if(SD.on||SMV||e.target!==cv||e.button!==0)return;{const D=pickDot(e);if(D){e.stopPropagation();sgDown={x:e.clientX,y:e.clientY,D};return;}}if(pickFeed(e)){e.stopPropagation();sgDown={x:e.clientX,y:e.clientY,F:1};return;}if(pickMus(e)){e.stopPropagation();sgDown={x:e.clientX,y:e.clientY,M:1};return;}const S=pickSign(e);let B=null;if(!S&&(!walk||BKV.on||VISITOR))B=pickBook(e);if(S||B){const BK=!!(B&&!S&&!locked&&B.o&&B.o.userData.bloc);if(!BK&&!(walk&&B&&!S))e.stopPropagation();sgDown={x:e.clientX,y:e.clientY,S,B,BK};if(S&&S.fixed===1&&!locked&&!walk){sgDown.drag=1;sgDown.s0=snap();const O=OPENP||{x:W/2,z:TL+.42,y:S.y,r:0};sgDown.O={...O};rcAt(e);const p=new THREE.Vector3();if(sgRc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-O.y),p))sgDown.off=[O.x-p.x,O.z-p.z];}}},true);
addEventListener('pointerup',e=>{if(!sgDown)return;const d=sgDown;sgDown=null;if(d.BK){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<=8&&!BKV.on)openBookEd(d.B,e.clientX,e.clientY);return;}e.stopPropagation();if(d.D){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<=8){/* v269: 점으로 연 창도 다른 곳을 누르면 빠져나감 */try{actBegin(null);}catch(_){}runDot(d.D);if(!ACT.S)ACT.S={dot:1};ACT.t=performance.now();}return;}if(d.F){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<=8)doFeed();return;}if(d.M){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<=8)musToggle();return;}if(d.moved){pushUndo(d.s0);changed();cv.style.cursor='';toast('OPEN 안내판을 옮겼어요');return;}if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>8)return;
  if(d.S){if(locked||walk)signGo(d.S);else openSignEd(d.S,e.clientX,e.clientY);}else if(d.B&&!locked&&!BKV.on)openBookEd(d.B,e.clientX,e.clientY);else if(d.B){if(!BKV.on&&(locked||walk||VISITOR)){const n=d.B.n,S=SIGNS.find(S=>S.act==='books'&&(()=>{try{const P=signAt(S);return P&&unitBooks(P.it).includes(n);}catch(_){return false;}})());if(S){openBooks(S);const k=BKV.list.indexOf(n);if(k>=0){BKV.i=k;showBook(true);}const f=()=>infoNear(n);if(camTw){const a0=camTw.after;camTw.after=()=>{if(a0)a0();f();};}else f();return;}}if(BKV.on){const k=BKV.list.indexOf(d.B.n);if(k>=0){BKV.i=k;showBook(true);}}openInfo(d.B.n,e.clientX,e.clientY);}},true);
addEventListener('pointermove',e=>{if(sgDown&&sgDown.drag&&sgDown.off&&Math.hypot(e.clientX-sgDown.x,e.clientY-sgDown.y)>6){rcAt(e);const O=sgDown.O,p=new THREE.Vector3();if(sgRc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-O.y),p)){OPENP={...O,x:Math.max(CX0+.3,Math.min(CX1-.3,p.x+sgDown.off[0])),z:Math.max(TL+.15,Math.min(CZ1-.15,p.z+sgDown.off[1]))};sgDown.moved=1;cv.style.cursor='grabbing';}e.stopPropagation();return;}if(sgDown){if(!sgDown.BK)e.stopPropagation();}else if(e.target===cv&&!e.buttons){const S=pickSign(e)||pickFeed(e)||pickMus(e)||pickDot(e);const now=performance.now(),B=!S&&!walk&&now-(window.__pbT||0)>150?(window.__pbT=now,pickBook(e)):null;if(S||B)cv.style.cursor='pointer';else if(cv.style.cursor==='pointer')cv.style.cursor='';}},true);
// 소장각 책 상세 설명 창 (끌어서 옮기기, Esc·✕로 닫기)
function mkPanel(id,onClose){const p=el('div','fp');p.id=id;p.hidden=true;p.innerHTML='<div class="hd"><span class="tt"></span><button class="x" title="닫기 (Esc)">✕</button></div><div class="bd"></div>';document.body.append(p);
  p.addEventListener('pointerdown',e=>e.stopPropagation());p.querySelector('.x').onclick=()=>onClose();const hd=p.querySelector('.hd');let dr=null;
  hd.addEventListener('pointerdown',e=>{if(e.target.classList.contains('x'))return;dr={x:e.clientX-p.offsetLeft,y:e.clientY-p.offsetTop};hd.setPointerCapture(e.pointerId);});
  hd.addEventListener('pointermove',e=>{if(!dr)return;p.style.left=Math.max(-p.offsetWidth+60,Math.min(innerWidth-60,e.clientX-dr.x))+'px';p.style.top=Math.max(0,Math.min(innerHeight-40,e.clientY-dr.y))+'px';});
  hd.addEventListener('pointerup',()=>{dr=null;});return p;}
function placeNear(p,sx,sy){const W=p.offsetWidth,H=p.offsetHeight;let L,T;if(innerWidth<760){L=(innerWidth-W)/2;T=sy<innerHeight/2?innerHeight-H-12:60;}else{L=sx<innerWidth/2?Math.min(innerWidth-W-12,sx+90):Math.max(12,sx-90-W);T=Math.max(56,Math.min(innerHeight-H-12,sy-H/2));}p.style.left=L+'px';p.style.top=T+'px';}

// ===== 상호작용 점 (잠금·방문자 화면): 가구 앞에 작은 형광 점, 누르면 열기·켜기·창 띄우기 =====
const LAPLINK={287:'https://www.instagram.com/yamji_yamji/'};const POTTOP={stalk:.19,bird:.43,twig:.16,aglaS:.22,aglaR:.22};
function drawerSlots(w,h,d){const t=.012,iw=w-2*t,topH=(h-t-.02)*.27,y2=h-t-topH,colW=(iw-t)/2,out=[];
  for(let i=0;i<3;i++)out.push({x:0,y0:y2+topH*i/3,y1:y2+topH*(i+1)/3,w:iw});
  for(const sx of[-1,1])for(let i=0;i<5;i++)out.push({x:sx*(t/2+colW/2),y0:.02+(y2-.02)*i/5,y1:.02+(y2-.02)*(i+1)/5,w:colW});return out;}
function dotsFor(it){const T=types[it.type];if(!T)return[];const k=T.kind,dm=dimsOf(it),{w,d,h}=dm,o=[];
  if(k==='cabinet'){const pl=Math.min(.07,h*.15);o.push({p:[0,(pl+h)/2,d/2+.035],a:'open'});}
  else if(k==='cabopen'){const pl=Math.min(.05,h*.06),sp=Math.min(T.gap!=null?T.gap:.25,h-.25);o.push({p:[0,(pl+h-.018-sp)/2,d/2+.035],a:'open'});}
  else if(k==='curtaincab')o.push({p:[0,h*.45,d/2+.05],a:'open'});
  else if(k==='housecab')o.push({p:[0,Math.max(.2,h-.16)*.55,d/2+.05],a:'open'});
  else if(k==='lacquer'){if(it.open){const lh=.07,th=-1.95;o.push({p:[0,h-lh+lh*Math.cos(th)-d*Math.sin(th)+.04,-d/2+lh*Math.sin(th)+d*Math.cos(th)],a:'open'});}else o.push({p:[0,h+.04,0],a:'open'});}
  else if(k==='trashbin')o.push({p:[0,h+.035,d*.15],a:'open'});
  else if(k==='coffeemug'){if(!PACT)o.push({p:[0,h+.05,0],a:'coffee'});}
  else if(k==='person'){const gg=objs.get(it.id),pm=gg&&gg.userData.parm;if(pm&&!PACT)o.push({p:[0,pm.hp.y+pm.hr*1.4+.09,pm.hp.z],a:'wave'});}
  else if(k==='totebag')o.push({p:[0,.3,.06],a:'bag'});
  else if(k==='phonestand'){if(!PACT&&!it.noPh)o.push({p:[0,.118,.028],a:'phone'});}
  else if(k==='thaicush')o.push({p:[0,h+.05,0],a:'fold'});
  else if(k==='clothesrack'){for(const i of[1,4,6])o.push({p:[-.4+i*(.8/7),h-.25,0],a:'coat',i,face:.2});}
  else if(k==='rattanlamp'||k==='desklamp')o.push({p:[0,h+.05,0],a:'lamp'});
  else if(k==='drawercab'){const op=it.dOpen||[];drawerSlots(w,h,d).forEach((s,i)=>o.push({p:[s.x,(s.y0+s.y1)/2,d/2+.02+(op.includes(i)?d*.7:0)],a:'drawer',i}));}
  else if(k==='laserprinter'||k==='inkjet')o.push({p:[0,h*.55,d/2+.035],a:'pdf'});
  else if(k==='airpurifier')o.push({p:[0,h+.05,0],a:'air'});
  else if(k==='potplant'){const s=it.sc||1;o.push({p:[0,((POTTOP[T.style]||.2)+.1)*s,0],a:'water',face:(POTD[T.style]||.2)*s/2+.04});}
  else if(k==='plant')o.push({p:[0,.07+Math.min(.55,h*.2)+.1,0],a:'water',face:Math.min(w,d)/2+.04});
  else if(k==='dog')o.push({p:[0,h+.1,0],a:'dog'});
  else if(k==='speaker')o.push({p:[0,h+.05,0],a:'music'});
  else if(k==='circulator')o.push({p:[0,h+.045,0],a:'fan'});
  else if(k==='laptop'&&it.open&&(it.link||LAPLINK[it.uid]))o.push({p:[0,.16,-d/2+.06],a:'link'});
  else if(k==='projector'){const bh=Math.min(.157,h*.5);o.push({p:[-w*.25,bh/2-.06,d/2+.05],a:'proj'});}
  else if(k==='awardbk')o.push({p:[0,h*.62,.03],a:'book',n:2});
  else if(k==='awardins'||k==='awardkst')o.push({p:[0,h*.72,.05],a:'book',n:1});
  else if(k==='exframe')o.push({p:[0,h*.5,d/2+.05],a:'frame'});
  else if(k==='telescope'){const ae=it._ae==null?.05:it._ae,ay=it._ay||0,px=-.235*Math.cos(ae),py=.33-.235*Math.sin(ae)+.035;o.push({p:[px*Math.cos(ay),py,-px*Math.sin(ay)],a:'scope'});}
  return o;}
let DOTT=null;const dotG=new THREE.Group();scene.add(dotG);const DOTS=[];
let DOTP=null;function dotTexP(){if(DOTP)return DOTP;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g2=x.createRadialGradient(32,32,0,32,32,32);g2.addColorStop(0,'rgba(255,255,255,1)');g2.addColorStop(.3,'rgba(255,140,200,1)');g2.addColorStop(.55,'rgba(255,70,160,.95)');g2.addColorStop(.75,'rgba(255,70,160,.3)');g2.addColorStop(.9,'rgba(255,70,160,0)');x.fillStyle=g2;x.fillRect(0,0,64,64);DOTP=new THREE.CanvasTexture(c);return DOTP;}
function dotTex(){if(DOTT)return DOTT;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g2=x.createRadialGradient(32,32,0,32,32,32);
  g2.addColorStop(0,'rgba(255,255,255,1)');g2.addColorStop(.3,'rgba(120,255,90,1)');g2.addColorStop(.55,'rgba(57,255,20,.95)');g2.addColorStop(.75,'rgba(57,255,20,.3)');g2.addColorStop(.9,'rgba(57,255,20,0)');x.fillStyle=g2;x.fillRect(0,0,64,64);
  DOTT=new THREE.CanvasTexture(c);return DOTT;}
const dotV=new THREE.Vector3();
function idotTick(){const now=performance.now(),inCorr=camera.position.z>TL+.05&&mainT<.5,on=!inCorr&&!SCR.on&&!(typeof SD!=='undefined'&&SD.on);let n=0;
  if(on)for(const it of items){if(isStoreX(it.x))continue;const g=objs.get(it.id);if(!g||!g.visible)continue;const L=dotsFor(it);if(!L.length)continue;g.updateMatrixWorld();
    for(const q of L){let sp=DOTS[n];if(!sp){sp=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex(),transparent:true,depthWrite:false}));sp.renderOrder=11;dotG.add(sp);DOTS.push(sp);}
      dotV.set(q.p[0],q.p[1],q.p[2]);g.localToWorld(dotV);if(q.face){const dx=camera.position.x-dotV.x,dz=camera.position.z-dotV.z,dl=Math.hypot(dx,dz)||1;dotV.x+=dx/dl*q.face;dotV.z+=dz/dl*q.face;}sp.position.copy(dotV);if(sp.material.map!==dotTex()){sp.material.map=dotTex();sp.material.needsUpdate=true;}sp.material.depthTest=!q.face;sp.userData.owner=it;sp.userData.win=0;sp.userData.door=0;if(q.face&&dotOcc(sp,it,now)){sp.visible=false;n++;continue;}const dist=camera.position.distanceTo(dotV),s=Math.max(.035,Math.min(.09,dist*.018))*.8*(1+.18*Math.sin(now/260+n));sp.scale.set(s,s,1);
      sp.userData.it=it;sp.userData.q=q;sp.visible=corrSees(dotV.x,dotV.y,dotV.z);n++;}}
  if(on&&!inCorr)WINS.forEach((wn,wi)=>{let sp=DOTS[n];if(!sp){sp=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex(),transparent:true,depthWrite:false}));sp.renderOrder=11;dotG.add(sp);DOTS.push(sp);}sp.position.set(wn.x,wn.y,wn.z+.04);const dist=camera.position.distanceTo(sp.position),s2=Math.max(.035,Math.min(.09,dist*.018))*.8*(1+.18*Math.sin(now/260+wi));sp.scale.set(s2,s2,1);sp.material.depthTest=true;if(sp.material.map!==dotTexP()){sp.material.map=dotTexP();sp.material.needsUpdate=true;}sp.userData.it=null;sp.userData.q={a:'win'};sp.userData.win=wi+1;sp.userData.door=0;sp.visible=true;n++;});
  /* v221: 현관문·칸막이 문 = 핑크 점 (누르면 여닫기) */
  if(!SCR.on&&!(typeof SD!=='undefined'&&SD.on)){const cz=camera.position.z,DD=[{door:'main',x:W/2+.2,y:1.15,z:cz>TL?TL+.08:TL-.08}];if(cz<TL+.05)DD.push({door:'part',x:PXR-.04-(PDW-.07)+.16,y:1.15,z:cz>BL?BL+.08:BL-.08});try{if(EXHM.piv&&EXD&&EXHM.Wd&&cz<TL+.05){const v=new THREE.Vector3(EXHM.Wd-.14,1.05,0);EXHM.piv.localToWorld(v);const ux=(EXD.bx-EXD.ax)/EXD.L,uz=(EXD.bz-EXD.az)/EXD.L,nx=-uz,nz=ux,s=((camera.position.x-v.x)*nx+(camera.position.z-v.z)*nz)>0?1:-1;if(Math.hypot(camera.position.x-v.x,camera.position.z-v.z)<8)DD.push({door:'exh',x:v.x+nx*s*.04,y:v.y,z:v.z+nz*s*.04});}}catch(_){}
    try{if(EXHM.piv2&&EXD2&&EXHM.Wd2&&cz<TL+.05&&(EXH.o||!VISITOR)){const v=new THREE.Vector3((EXHM.hB2?-1:1)*(EXHM.Wd2-.14),1.05,0);EXHM.piv2.localToWorld(v);const ux=(EXD2.bx-EXD2.ax)/EXD2.L,uz=(EXD2.bz-EXD2.az)/EXD2.L,nx=-uz,nz=ux,s=((camera.position.x-v.x)*nx+(camera.position.z-v.z)*nz)>0?1:-1;if(Math.hypot(camera.position.x-v.x,camera.position.z-v.z)<8)DD.push({door:'exh2',x:v.x+nx*s*.04,y:v.y,z:v.z+nz*s*.04});}}catch(_){}
    DD.forEach((q,di)=>{let sp=DOTS[n];if(!sp){sp=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTexP(),transparent:true,depthWrite:false}));sp.renderOrder=11;dotG.add(sp);DOTS.push(sp);}if(sp.material.map!==dotTexP()){sp.material.map=dotTexP();sp.material.needsUpdate=true;}sp.position.set(q.x,q.y,q.z);const dist=camera.position.distanceTo(sp.position),s3=Math.max(.05,Math.min(.13,dist*.026))*.8*(1+.18*Math.sin(now/260+di*2));sp.scale.set(s3,s3,1);sp.material.depthTest=true;sp.userData.it=null;sp.userData.q={a:'door'};sp.userData.win=0;sp.userData.door=q.door;sp.visible=true;n++;});}
  for(let i=n;i<DOTS.length;i++)DOTS[i].visible=false;
  for(const wn of WINS){const tg=wn.open?.5:0;wn.a+=(tg-wn.a)*.12;wn.g.rotation.x=wn.a;}
  const dt_=IDL?Math.min(.05,(now-IDL)/1000):0;IDL=now;fanTick(now);airTick(now);dropTick(now);canTick(dt_);phbTick(dt_);paperTick(dt_);winWindTick(dt_);v192Tick(dt_);scrTick();}
let IDL=0;
const occRc=new THREE.Raycaster();
function dotOcc(sp,it,now){const u=sp.userData;if(u.ot&&now-u.ot<200&&u.oi===it)return u.oh;u.ot=now;u.oi=it;occRc.camera=camera;const to=sp.position.clone(),d=to.distanceTo(camera.position);occRc.set(camera.position,to.sub(camera.position).normalize());occRc.far=d-.03;const own=objs.get(it.id);let hid=false;
  for(const h of occRc.intersectObjects(scene.children,true)){const o=h.object;if(o.isSprite||o.isLine||o.isPoints)continue;let skip=false,vis=true;for(let q=o;q;q=q.parent){if(q===own||q===dotG){skip=true;break;}if(!q.visible){vis=false;break;}}if(skip||!vis)continue;const m=Array.isArray(o.material)?o.material[0]:o.material;if(m&&m.transparent&&m.opacity<.6)continue;hid=true;break;}
  return u.oh=hid;}
const pdV=new THREE.Vector3();
function pickDot(e){if(!DOTS.some(s=>s.visible))return null;rcAt(e);
  /* 점 둘레 넓게: 화면에서 점 중심과의 거리로 판정 (마우스 26px, 터치 38px) */
  const r=cv.getBoundingClientRect(),R=(e.pointerType==='touch'||matchMedia('(pointer:coarse)').matches)?38:26;let best=null,bd=R;
  const exi=EXIN();for(const sp of DOTS){if(!sp.visible)continue;if(exi&&!inExP(sp.position.x,sp.position.z))continue;pdV.copy(sp.position).project(camera);if(pdV.z>1)continue;const sx=r.left+(pdV.x+1)/2*r.width,sy=r.top+(1-pdV.y)/2*r.height,dd=Math.hypot(sx-e.clientX,sy-e.clientY);if(dd<bd){bd=dd;best=sp;}}
  if(best){const dist=camera.position.distanceTo(best.position),blk=sgRc.intersectObjects(furnRoot.children,true).find(q=>{for(let p=q.object;p;p=p.parent)if(!p.visible)return false;return true;});
    if(!(blk&&blk.distance<dist-.25&&hostOf(blk.object)!==best.userData.it))return best.userData;}
  if(locked){const f=sgRc.intersectObjects(furnRoot.children,true).find(q=>{for(let p=q.object;p;p=p.parent)if(!p.visible)return false;return true;});if(f){for(let o=f.object;o&&o!==furnRoot;o=o.parent)if(o.userData&&o.userData.dq!=null){const it=hostOf(f.object);if(it&&!isStoreX(it.x))return{it,q:{a:'drawer',i:o.userData.dq}};break;}
    const ow=hostOf(f.object);if(ow&&types[ow.type].kind==='dog'&&!isStoreX(ow.x))return{it:ow,q:{a:'dog'}};if(ow&&!isStoreX(ow.x)&&types[ow.type].kind==='person'){const gg=objs.get(ow.id),pm=gg&&gg.userData.parm;if(pm&&!PACT){const hy=gg.localToWorld(pm.hp.clone()).y;if(f.point.y>hy-pm.hr*1.6)return{it:ow,q:{a:'wave'}};}}if(ow&&!isStoreX(ow.x)&&types[ow.type].kind==='totebag')return{it:ow,q:{a:'bag'}};if(ow&&!isStoreX(ow.x)&&types[ow.type].kind==='phonestand'&&!PACT&&!ow.noPh)return{it:ow,q:{a:'phone'}};if(ow&&types[ow.type].kind==='lacquer'&&ow.open&&!isStoreX(ow.x))return{it:ow,q:{a:'open'}};}}
  return null;}
function runDot(D){if(BKV.on)bkQuiet();seatQuiet();if(D.door){if(D.door==='main')toggleMain();else if(D.door==='exh')exhClick();else if(D.door==='exh2')exhClick2();else togglePart();return;}if(D.win){const wn=WINS[D.win-1];if(!wn)return;wn.open=!wn.open;toast(L(wn.open?'창문을 바깥으로 열었어요':'창문을 닫았어요',wn.open?'Window opened':'Window closed'));return;}const it=D.it,q=D.q,T=types[it.type];if(!items.includes(it))return;
  if(q.a==='frame'){try{awardGo(it,0);}catch(_){}return;}
  if(q.a==='book'){try{awardGo(it,q.n);}catch(_){try{openInfo(q.n,null,null);}catch(__){}}return;}
  if(q.a==='open'){it._v=1;if(it.open)delete it.open;else it.open=1;rebuild(it);toast(L(it.open?'열었어요':'닫았어요',it.open?'Opened':'Closed'));}
  else if(q.a==='fold')toggleCush(it);
  else if(q.a==='lamp'){if(T.kind==='rattanlamp'){if(it.open)delete it.open;else it.open=1;}else{if(it.off)delete it.off;else it.off=1;}rebuild(it);const lit=T.kind==='rattanlamp'?!!it.open:!it.off;toast(L(lit?'조명을 켰어요':'조명을 껐어요',lit?'Light on':'Light off'));}
  else if(q.a==='drawer'){const op=(it.dOpen||[]).slice(),j=op.indexOf(q.i);if(j>=0)op.splice(j,1);else{op.push(q.i);setTimeout(()=>drwSay(q.i,it),700);}if(op.length)it.dOpen=op;else delete it.dOpen;rebuild(it);}
  else if(q.a==='pdf'){if(PRT_BUSY)return;PRT_BUSY=1;paperOut(it);setTimeout(()=>{PRT_BUSY=0;openPdf();},2100);}
  else if(q.a==='about')openAbout();
  else if(q.a==='water')waterPlant(it);
  else if(q.a==='coffee')personAct(it,'drink');
  else if(q.a==='wave')personWave(it);
  else if(q.a==='bag')bagSay(it);
  else if(q.a==='phone')personAct(it,'phone');
  else if(q.a==='dog')dogPlay(it);
  else if(q.a==='music')musToggle();
  else if(q.a==='fan'){if(FANS.has(it.id)){const f=FANS.get(it.id);scene.remove(f.g);FANS.delete(it.id);const g0=objs.get(it.id);if(g0)g0.rotation.y=it.rot*Math.PI/180;toast(L('선풍기를 껐어요','Fan off'));}else{fanOn(it);toast(L('선풍기를 켰어요','Fan on'));}}
  else if(q.a==='proj'){if(it.on)delete it.on;else it.on=1;rebuild(it);toast(L(it.on?'프로젝터를 켰어요':'프로젝터를 껐어요',it.on?'Projector on':'Projector off'));}
  else if(q.a==='sea')openSea(it);
  else if(q.a==='link'){const u=it.link||LAPLINK[it.uid];const m=/instagram\.com\/([\w.]+)/i.exec(u||'');RESUME=RESUME||walk;
    /* 사람 머리 위·뒤에서 내려다보듯 노트북 화면을 바라보는 시점으로 옮긴 뒤 창을 띄움 */const a=it.rot*Math.PI/180,c=Math.cos(a),sn=Math.sin(a),d=dimsOf(it).d,W_=(lx,ly,lz)=>[it.x+lx*c+lz*sn,(it.y||0)+ly,it.z-lx*sn+lz*c];
    const P=W_(0,.72,d/2+.62),T_=W_(0,.06,-d/2+.02);camTo(P[0],P[1],P[2],T_[0],T_[1],T_[2],1,()=>openPip(u,m?'@'+m[1]:u));}
  else if(q.a==='coat'){const cs=(Array.isArray(it.coats)?it.coats:(it.open?[1,4,6]:[])).slice(),j=cs.indexOf(q.i);if(j>=0)cs.splice(j,1);else cs.push(q.i);it.coats=cs;delete it.open;rebuild(it);toast(L(j>=0?'옷을 내렸어요':'옷을 걸었어요',j>=0?'Took the coat off':'Hung a coat'));}
  else if(q.a==='air'){if(AIRS.has(it.id)){const f=AIRS.get(it.id);scene.remove(f.g);AIRS.delete(it.id);toast(L('공기청정기를 껐어요','Air purifier off'));}else{airOn(it);toast(L('공기청정기를 켰어요 · 옆으로 빨아들여 위로 깨끗한 바람','Air purifier on · draws air in from the sides, fresh air out the top'));}}
  else if(q.a==='seat')openSeat(it);
  else if(q.a==='scope')scopeOpen(it);}
// 봉식이: 누를 때마다 무작위 행동
function dogPlay(it){const cm=dogSt.get(it.id)?.mode,acts=['sit','lie','run','play','vpet','vpet'],m=(cm==='sit'||cm==='lie')?'vpet':cm==='vpet'?'sit':acts[Math.floor(Math.random()*acts.length)];dogDo(it,m,false);
  const st=dogSt.get(it.id);if(st)st.nextSay=0;dogSay(it,['나는 봉식','뛰뛰!','우다다다','나를 만져라','심심해','멍!','왈왈!','헥헥'],1,true);
  if(m==='pet'||m==='vpet'||Math.random()<.5){const g=objs.get(it.id);if(g){const p=new THREE.Vector3(0,dimsOf(it).h+.05,0);g.localToWorld(p);for(let i=0;i<3;i++)setTimeout(()=>spawnHeart(p.clone()),i*220);}}}
// 화분 물주기: 물방울이 떨어짐
const DROPS=[];let DROPT=null;
/* 프린터: 앞쪽 출력구에서 종이 한 장이 스르륵 나옴 */
let PRT_BUSY=0;const PAPERS=[];let PAPT=null;
function paperOut(it){const g=objs.get(it.id);if(!g)return;const{w,d,h}=dimsOf(it);if(!PAPT){const c=document.createElement('canvas');c.width=210;c.height=297;const x=c.getContext('2d');x.fillStyle='#fbfaf6';x.fillRect(0,0,210,297);x.fillStyle='#2a6fb8';x.font='bold 22px sans-serif';x.fillText('소장각',20,46);x.fillStyle='#9a9a9a';for(let i=0;i<9;i++)x.fillRect(20,70+i*16,150-(i%3)*30,5);x.fillStyle='#e8c25a';x.fillRect(20,230,170,40);PAPT=new THREE.CanvasTexture(c);}
  const pw=Math.min(.21,w*.7),ph=.297*pw/.21,m=new THREE.Mesh(new THREE.PlaneGeometry(pw,ph),new THREE.MeshStandardMaterial({map:PAPT,side:THREE.DoubleSide,roughness:.9,transparent:true}));m.rotation.x=-Math.PI/2+.12;m.raycast=()=>{};const pg=new THREE.Group();pg.add(m);g.add(pg);
  const y0=Math.min(h*.45,h-.06);PAPERS.push({it,pg,m,t:0,y0,z0:d/2-ph/2-.02,z1:d/2+ph/2-.06,ph});}
function paperTick(dt){for(const q of PAPERS){q.t+=dt;const u=Math.min(1,q.t/1.6),e=1-Math.pow(1-u,3);q.pg.position.set(0,q.y0-e*.015,q.z0+(q.z1-q.z0)*e);q.m.rotation.x=-Math.PI/2+.12+e*.1;q.m.material.opacity=q.t>8?Math.max(0,1-(q.t-8)/1):1;}
  for(let i=PAPERS.length-1;i>=0;i--)if(PAPERS[i].t>9){PAPERS[i].pg.parent&&PAPERS[i].pg.parent.remove(PAPERS[i].pg);PAPERS.splice(i,1);}}
/* 열린 창문 틈으로 가끔 들어오는 바람: 창마다 따로 랜덤 리듬, 칸막이 문이 닫혀 있으면 덜 자주·짧게 */
const WWG=new THREE.Group();scene.add(WWG);const WGUST=[];
function wwNext(wi,now){const slow=!partOpen;let t=now+(slow?7+Math.random()*13:3.5+Math.random()*7.5);
  for(let k=0;k<8;k++){const clash=WINS.some((o,j)=>j!==wi&&o.nx&&Math.abs(o.nx-t)<1.6);if(!clash)break;t+=1.7+Math.random()*1.2;}return t;}
function wwSpawn(wn){const slow=!partOpen,n=slow?3+(Math.random()*2|0):4+(Math.random()*3|0),reach=BL-.12-Math.random()*(slow?.45:.2),dur=slow?2.6+Math.random():3.2+Math.random()*1.4,hw=.22;
  const ls=[];for(let i=0;i<n;i++){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(24*3),3));const ln=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xdff4ff,transparent:true,opacity:0,depthWrite:false}));ln.raycast=()=>{};ln.renderOrder=10;ln.frustumCulled=false;WWG.add(ln);
    ls.push({ln,x:wn.x+(Math.random()*2-1)*hw,y:OROW[1]+.12+Math.random()*.35,dl:Math.random()*.6,sp:.8+Math.random()*.45,len:.35+Math.random()*.3,ph:Math.random()*6,amp:.03+Math.random()*.05,dy:-.15-Math.random()*.35,sx:(Math.random()*2-1)*.25});}
  WGUST.push({ls,t:0,dur,reach});}
function winWindTick(dt){const now=performance.now()/1000;
  WINS.forEach((wn,wi)=>{if(!wn.open||wn.a<.3){wn.nx=0;return;}if(!wn.nx)wn.nx=now+.6+Math.random()*2.5+wi*.9;if(now>=wn.nx){wwSpawn(wn);wn.nx=wwNext(wi,now);}});
  for(let g=WGUST.length-1;g>=0;g--){const G=WGUST[g];G.t+=dt;let alive=false;
    for(const q of G.ls){const u=(G.t-q.dl)/G.dur;const P=q.ln.geometry.attributes.position.array;if(u<0||u>1){q.ln.visible=false;if(u<0)alive=true;continue;}alive=true;q.ln.visible=true;
      const z0=.06,head=z0+(G.reach-z0)*Math.min(1,u*q.sp*1.15);
      for(let i=0;i<24;i++){const s_=i/23,z=Math.max(z0,head-q.len*(1-s_)),f=(z-z0)/Math.max(.1,G.reach-z0),w=Math.sin(z*7+q.ph+G.t*3)*q.amp*(.4+f);
        P[i*3]=q.x+q.sx*f+w;P[i*3+1]=q.y+q.dy*f*f+Math.cos(z*5+q.ph)*q.amp*.5;P[i*3+2]=z;}
      q.ln.geometry.attributes.position.needsUpdate=true;q.ln.material.opacity=Math.sin(Math.min(1,u)*Math.PI)*.55;}
    if(!alive||G.t>G.dur+1){for(const q of G.ls){WWG.remove(q.ln);q.ln.geometry.dispose();q.ln.material.dispose();}WGUST.splice(g,1);}}}
const CANS=[];
const WATERED=new Set();
function waterPlant(it){const T=types[it.type],g=objs.get(it.id);if(!g)return;if(CANS.some(c=>c.it===it))return;if(WATERED.has(it.id)){plantSay(it,L('충분해요','I’m good!'));return;}WATERED.add(it.id);const pot=T.kind==='potplant';const top=pot?(POTTOP[T.style]||.2)*(it.sc||1):.07+Math.min(.55,dimsOf(it).h*.2),r=pot?Math.max(.08,(POTD[T.style]||.2)*(it.sc||1)/2):.2;
  if(!DROPT){const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.fillStyle='#5ec8ff';x.beginPath();x.moveTo(16,3);x.quadraticCurveTo(28,20,16,29);x.quadraticCurveTo(4,20,16,3);x.fill();x.fillStyle='rgba(255,255,255,.8)';x.fillRect(12,14,3,6);DROPT=new THREE.CanvasTexture(c);}
  /* 물조리개: 몸통·주둥이·손잡이 */const can=new THREE.Group(),cm=new THREE.MeshStandardMaterial({color:0xf5c518,roughness:.35,metalness:.2,transparent:true,opacity:0,depthTest:false}),body=new THREE.Mesh(new THREE.CylinderGeometry(.065,.075,.14,24),cm);can.add(body);
  const sp=new THREE.Mesh(new THREE.CylinderGeometry(.008,.014,.2,10),cm);sp.position.set(.11,.03,0);sp.rotation.z=-1.05;can.add(sp);const rose=new THREE.Mesh(new THREE.CylinderGeometry(.022,.012,.02,12),cm);rose.position.set(.2,.085,0);rose.rotation.z=-1.05;can.add(rose);
  const hd=new THREE.Mesh(new THREE.TorusGeometry(.055,.008,8,20,Math.PI),cm);hd.position.set(-.02,.07,0);hd.rotation.z=.25;can.add(hd);
  g.updateMatrixWorld();const base=new THREE.Vector3(0,top,0);g.localToWorld(base);const cd=new THREE.Vector3().subVectors(camera.position,base);cd.y=0;cd.normalize();const side=new THREE.Vector3(-cd.z,0,cd.x);
  const pos=base.clone().addScaledVector(side,-(r+.2)).add(new THREE.Vector3(0,.32,0));can.position.copy(pos);can.rotation.y=Math.atan2(-side.z,side.x)*-1;can.lookAt(pos.clone().add(side));can.rotateY(-Math.PI/2);can.traverse(o=>{o.renderOrder=14;});scene.add(can);
  CANS.push({it,can,cm,t:0,base,side,r,done:false});toast(L('💧 물을 주는 중…','💧 Watering…'));}
function canTick(dt){for(const c of CANS){c.t+=dt;const t=c.t,op=t<.3?t/.3:t>2.6?Math.max(0,1-(t-2.6)/.4):1;c.cm.opacity=op;const tilt=t<.4?0:t<.8?(t-.4)/.4:t<2.1?1:t<2.5?1-(t-2.1)/.4:0;c.can.rotation.z=0;c.can.rotateZ(0);c.can.children.forEach(()=>{});c.tilt=tilt;
    c.can.quaternion.setFromAxisAngle(new THREE.Vector3(0,1,0),Math.atan2(-c.side.z,c.side.x));c.can.rotateZ(-tilt*.75);
    if(t>.75&&t<2.15&&Math.random()<.7){const tip=new THREE.Vector3(.2,.085,0);c.can.localToWorld(tip);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:DROPT,transparent:true,depthWrite:false}));sp.scale.set(.022,.022,1);sp.position.copy(tip);scene.add(sp);DROPS.push({sp,t:0,y0:tip.y,y1:c.base.y+.01,x0:tip.x,z0:tip.z,x1:c.base.x+(Math.random()-.5)*c.r,z1:c.base.z+(Math.random()-.5)*c.r});}
    if(t>2.4&&!c.done){c.done=true;plantHeart(c.it);}}
  for(let i=CANS.length-1;i>=0;i--)if(CANS[i].t>3.05){scene.remove(CANS[i].can);CANS.splice(i,1);}}
/* 물을 다 주면 봉식이처럼 빨간 ♥ 말풍선 */
function plantSay(it,tx){const g=objs.get(it.id);if(!g)return;const p=new THREE.Vector3(0,Math.min(dimsOf(it).h,1.4)+.12,0);g.localToWorld(p);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:bubTex(tx),transparent:true,opacity:0,depthTest:false}));sp.scale.set(.46,.25,1);sp.position.copy(p);sp.renderOrder=13;scene.add(sp);PHB.push({sp,t:0,y:p.y});}
function plantHeart(it){const g=objs.get(it.id);if(!g)return;const p=new THREE.Vector3(0,Math.min(dimsOf(it).h,1.4)+.12,0);g.localToWorld(p);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:bubTex('♥'),transparent:true,opacity:0,depthTest:false}));sp.scale.set(.3,.17,1);sp.position.copy(p);sp.renderOrder=13;scene.add(sp);PHB.push({sp,t:0,y:p.y});for(let i=0;i<3;i++)setTimeout(()=>spawnHeart(p.clone().add(new THREE.Vector3(0,-.08,0))),i*200);toast(L('💚 고마워요!','💚 Thank you!'));}
const PHB=[];function phbTick(dt){for(const b of PHB){b.t+=dt;b.sp.material.opacity=Math.min(1,b.t/.25,Math.max(0,(2.6-b.t)/.5));b.sp.position.y=b.y+Math.min(b.t,.3)*.1;}for(let i=PHB.length-1;i>=0;i--)if(PHB[i].t>2.6){scene.remove(PHB[i].sp);PHB[i].sp.material.dispose();PHB.splice(i,1);}}
let dropLast=0;function dropTick(now){const dt=dropLast?Math.min(.05,(now-dropLast)/1000):0;dropLast=now;for(const q of DROPS){q.t+=dt;const u=Math.max(0,q.t)/.6;q.sp.visible=q.t>=0;q.sp.position.y=q.y0+(q.y1-q.y0)*Math.min(1,u*u);if(q.x1!=null){const v=Math.min(1,u);q.sp.position.x=q.x0+(q.x1-q.x0)*v;q.sp.position.z=q.z0+(q.z1-q.z0)*v;}q.sp.material.opacity=u>1?Math.max(0,1-(u-1)*4):1;}
  for(let i=DROPS.length-1;i>=0;i--)if(DROPS[i].t>.9){scene.remove(DROPS[i].sp);DROPS[i].sp.material.dispose();DROPS.splice(i,1);}}
// 선풍기: 앞으로 물결 바람
const FANS=new Map();
function fanOn(it){const g=new THREE.Group();scene.add(g);const lines=[];for(let i=0;i<5;i++){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(40*3),3));const ln=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0x8fd6ff,transparent:true,opacity:.75,depthWrite:false}));ln.renderOrder=10;g.add(ln);lines.push({ln,ph:i*1.3,oy:(i-2)*.045,ox:((i*37)%5-2)*.03});}FANS.set(it.id,{g,lines,it,ty:it.type,uid:it.uid,t0:performance.now()});}
const fanV=new THREE.Vector3(),fanF=new THREE.Vector3();
function fanTick(now){for(const[id,f]of FANS){const it=items.find(i=>i.id===id),g0=objs.get(id);if(!it||!g0||isStoreX(it.x)||it!==f.it||it.type!==f.ty||now-f.t0>60000){/* v222: 1분 뒤 자동으로 꺼짐 */scene.remove(f.g);FANS.delete(id);if(it&&g0)g0.rotation.y=it.rot*Math.PI/180;continue;}const dm=dimsOf(it),osc=Math.sin((now-f.t0)/1000*.7)*Math.PI/4,a=it.rot*Math.PI/180+osc;g0.rotation.y=a;fanF.set(Math.sin(a),0,Math.cos(a));const side=new THREE.Vector3(fanF.z,0,-fanF.x);
    const c0=new THREE.Vector3(it.x,(it.y||0)+dm.h*.62,it.z).addScaledVector(fanF,dm.d/2+.03),t=now/1000;
    for(const L_ of f.lines){const P=L_.ln.geometry.attributes.position.array;for(let i=0;i<40;i++){const s=i/39,dist=s*1.3,amp=.025+s*.05,off=Math.sin(dist*9-t*7+L_.ph)*amp;fanV.copy(c0).addScaledVector(fanF,dist).addScaledVector(side,L_.ox*(1+s*1.5)+off);fanV.y+=L_.oy*(1+s*1.2);P[i*3]=fanV.x;P[i*3+1]=fanV.y;P[i*3+2]=fanV.z;}
      L_.ln.geometry.attributes.position.needsUpdate=true;L_.ln.material.opacity=.45+.3*Math.sin(t*3+L_.ph);}}}
// 공기청정기: 옆으로 먼지 낀 공기가 빨려 들어가고, 위로 맑은 바람이 올라감
const AIRS=new Map();let AIRT=null;
function airTex(){if(AIRT)return AIRT;const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g2=x.createRadialGradient(16,16,0,16,16,16);g2.addColorStop(0,'rgba(150,150,150,.9)');g2.addColorStop(1,'rgba(150,150,150,0)');x.fillStyle=g2;x.fillRect(0,0,32,32);return AIRT=new THREE.CanvasTexture(c);}
function airOn(it){const g=new THREE.Group();scene.add(g);const parts=[],lines=[];for(let i=0;i<26;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:airTex(),transparent:true,depthWrite:false,opacity:0}));sp.scale.set(.03,.03,1);g.add(sp);parts.push({sp,a:Math.random()*Math.PI*2,ph:Math.random(),hy:.15+Math.random()*.5});}
  for(let i=0;i<4;i++){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(30*3),3));const ln=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0x7cc8ff,transparent:true,opacity:.85,depthWrite:false}));ln.renderOrder=10;g.add(ln);lines.push({ln,a:i*Math.PI/2+.4,ph:i*1.7});}
  const ar=[];for(let i=0;i<4;i++){const sh=new THREE.Shape();sh.moveTo(0,.035);sh.lineTo(.025,0);sh.lineTo(-.025,0);sh.lineTo(0,.035);const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:0x7cc8ff,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false}));g.add(m);ar.push(m);}
  AIRS.set(it.id,{g,parts,lines,ar});}
const airV=new THREE.Vector3();
function airTick(now){const t=now/1000;for(const[id,f]of AIRS){const it=items.find(i=>i.id===id);if(!it||!objs.get(id)||isStoreX(it.x)){scene.remove(f.g);AIRS.delete(id);continue;}const dm=dimsOf(it),y0=it.y||0,R=dm.w/2;
    for(const q of f.parts){const u=((t*.45+q.ph)%1),rad=R+.32*(1-u),y=y0+dm.h*q.hy;q.sp.position.set(it.x+Math.cos(q.a+u*.6)*rad,y,it.z+Math.sin(q.a+u*.6)*rad);q.sp.material.opacity=Math.sin(u*Math.PI)*.7;if(u<.02)q.a=Math.random()*Math.PI*2;}
    f.lines.forEach((L_,k)=>{const P=L_.ln.geometry.attributes.position.array;for(let i=0;i<30;i++){const s_=i/29,h_=s_*.9,sw=Math.sin(h_*8-t*4+L_.ph)*(.02+s_*.04),rr=R*.45+s_*.08;P[i*3]=it.x+Math.cos(L_.a)*rr+Math.cos(L_.a+1.57)*sw;P[i*3+1]=y0+dm.h+.02+h_;P[i*3+2]=it.z+Math.sin(L_.a)*rr+Math.sin(L_.a+1.57)*sw;}L_.ln.geometry.attributes.position.needsUpdate=true;L_.ln.material.opacity=.5+.3*Math.sin(t*2.5+L_.ph);});
    f.ar.forEach((m,k)=>{const a=k*Math.PI/2+.4,u=((t*.6+k*.25)%1);m.position.set(it.x+Math.cos(a)*R*.45,y0+dm.h+.05+u*.75,it.z+Math.sin(a)*R*.45);m.lookAt(camera.position.x,m.position.y,camera.position.z);m.material.opacity=Math.sin(u*Math.PI)*.9;});}}
// 베란다 의자: 앉으면 창밖을 보는 시선
const stp=mkPanel('stp',()=>{stp.hidden=true;if(!SEAT.on)resumeWalk();});stp.style.width='240px';const SEAT={on:false,back:null,it:null};
function openSeat(it){RESUME=RESUME||walk;const T=types[it.type],bd=stp.querySelector('.bd');stp.querySelector('.tt').textContent=T.kind==='rocker'?L('흔들의자','Rocking chair'):L('티크 암체어','Teak armchair');bd.innerHTML='';bd.style.cssText='padding:10px 14px 14px;display:flex;flex-direction:column;gap:8px';
  const p=el('div',null,L('베란다 창가 자리예요. 앉아서 창밖을 바라볼 수 있어요.','A seat by the balcony window. Sit down and look outside.'));p.style.cssText='font-size:12.5px;line-height:1.55';bd.append(p);
  const b=el('button','b',SEAT.on&&SEAT.it===it?L('일어나기','Stand up'):L('앉기','Sit'));b.style.cssText='background:rgba(255,255,255,.92);color:#123;border:0;border-radius:8px;padding:8px 12px;font-size:14px;font-weight:700;cursor:pointer';b.onclick=()=>{if(SEAT.on)standUp();else sitDown(it);};bd.append(b);if(SEAT.on&&SEAT.it===it)seatRead(bd);
  stp.hidden=false;placeNear(stp,innerWidth*.3,innerHeight/2);}
function sitDown(it){const T=types[it.type],eye=T.kind==='rocker'?1.08:1.1;SEAT.back={p:camera.position.clone(),t:controls.target.clone()};SEAT.it=it;const P=new THREE.Vector3(it.x,eye+.08,Math.min(it.z+.38,BL-.05)),tg=new THREE.Vector3(it.x,eye+.08,P.z-.12);
  stp.hidden=true;camTo(P.x,P.y,P.z,tg.x,tg.y,tg.z,1.2,()=>{SEAT.on=true;stp.hidden=false;openSeat(it);stp.style.top='auto';stp.style.bottom='70px';stp.style.top=(innerHeight-stp.offsetHeight-70)+'px';stp.style.left=Math.max(8,(innerWidth-stp.offsetWidth)/2)+'px';});toast(L('창가에 앉았어요 · 드래그하면 둘러볼 수 있어요','Seated by the window · drag to look around'));}
function standUp(){const B=SEAT.back;SEAT.on=false;controls.maxPolarAngle=Math.PI-.02;stp.hidden=true;if(B)camTo(B.p.x,B.p.y,B.p.z,B.t.x,B.t.y,B.t.z,1,()=>resumeWalk());else resumeWalk();}
addEventListener('keydown',e=>{if(e.key==='Escape'&&SEAT.on){standUp();e.stopPropagation();}},true);
// 방명록 (현관 오른쪽 타공판): 로그인한 방문자는 한 사람당 한 장씩 남기고 고칠 수 있음, 관리자는 지울 수 있음
const gbp=mkPanel('gbp',()=>{gbp.hidden=true;resumeWalk();});gbp.style.width='380px';const GB={src:null,render:null};
const PRIV=()=>{const d=el('div',null,L('남긴 이름과 글은 이곳을 찾은 누구나 볼 수 있어요. 지우고 싶으면 소장각 인스타그램(@sojanggak) 메시지로 알려 주세요.','Your name and message are visible to every visitor. To remove them, message @sojanggak on Instagram.'));d.style.cssText='font-size:11px;opacity:.75;line-height:1.5';return d;};
function openGuest(){RESUME=RESUME||walk;if(walk)setWalk(false);const bd=gbp.querySelector('.bd');gbp.querySelector('.tt').textContent=L('방명록','Guestbook');bd.innerHTML='';bd.style.cssText='padding:10px 14px 14px;display:flex;flex-direction:column;gap:8px;overflow:auto;min-height:0';
  const intro=el('div',null,L('소장각에 다녀간 흔적을 남겨 주세요. 남긴 글은 현관 옆 타공판에 바로 붙어요.','Leave a note from your visit — it appears on the pegboard by the door right away.'));intro.style.cssText='font-size:12.5px';bd.append(intro);
  const form=el('div');form.style.cssText='display:flex;flex-direction:column;gap:5px';const nm=el('input');nm.placeholder=L('이름 (선택, 20자)','Name (optional)');nm.maxLength=20;const tx=el('textarea');tx.placeholder=L('남길 말 (200자)','Your message (200 chars)');tx.maxLength=200;tx.rows=3;const hp=el('input');hp.tabIndex=-1;hp.autocomplete='off';hp.style.cssText='position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
  for(const x of[nm,tx])x.style.cssText='font:13px inherit;border:0;border-radius:7px;padding:7px 9px;background:rgba(255,255,255,.92);color:#123;resize:vertical';
  
  const sb=el('button','b',L('남기기','Post'));sb.style.cssText='align-self:flex-end;background:#ffd24a;color:#222;border:0;border-radius:8px;padding:6px 16px;font-weight:700;cursor:pointer';form.append(nm,tx,hp,sb);bd.append(form);
  const st=el('div');st.style.cssText='font-size:11.5px;opacity:.85;min-height:1em';bd.append(st,PRIV());
  const tg=el('button','b');tg.style.cssText='align-self:flex-start;background:none;border:0;color:inherit;font:12.5px inherit;opacity:.9;cursor:pointer;padding:2px 0;text-decoration:underline;text-underline-offset:3px';const list=el('div');list.style.cssText='display:none;flex-direction:column;gap:6px';bd.append(tg,list);
  let open=false;const tgTx=()=>{tg.textContent=(open?'▴ ':'▾ ')+L(`다른 사람의 방문 기록 보기 (${GBM.length})`,`See other visitors’ notes (${GBM.length})`);};tg.onclick=()=>{open=!open;list.style.display=open?'flex':'none';tgTx();if(open)render();};
  const render=()=>{tgTx();if(!open)return;list.innerHTML='';const arr=GBM.filter(d=>d&&d.m);if(!arr.length){const e=el('div',null,L('아직 남긴 글이 없어요. 첫 번째로 남겨 주세요!','No notes yet — be the first!'));e.style.cssText='font-size:12px;opacity:.8';list.append(e);}
    for(const d of arr.slice(0,80)){const c=el('div');c.style.cssText='background:rgba(255,255,255,.14);border-radius:8px;padding:7px 9px';const h=el('div');h.style.cssText='display:flex;gap:6px;font-size:11px;opacity:.85;margin-bottom:2px';h.append(el('b',null,String(d.n||L('익명','Anonymous')).slice(0,20)),el('span',null,new Date(d.t||0).toLocaleDateString()));c.append(h,el('div',null,String(d.m).slice(0,200)));list.append(c);}};
  GB.render=render;gbp.hidden=false;placeNear(gbp,innerWidth*.7,innerHeight/2);render();gbLoad().then(render);
  sb.onclick=async()=>{const m=tx.value.trim().slice(0,200);if(!m){toast(L('남길 말을 적어 주세요','Please write a message'));tx.focus();return;}const last=+(LS.get('sj-gb-last')||0);if(Date.now()-last<30000){toast(L('조금 뒤에 다시 남겨 주세요','Please wait a moment before posting again'));return;}
    sb.disabled=true;st.textContent=L('붙이는 중…','Posting…');const n=nm.value.trim().slice(0,20);try{LS.set('sj-gb-name',n);}catch(_){}
    const r=await gbPost(n,m,hp.value);sb.disabled=false;
    if(r&&r.ok){LS.set('sj-gb-last',String(Date.now()));tx.value='';st.textContent=L('타공판에 붙였어요 · 고마워요!','Pinned to the board — thank you!');GBM=[{_id:r._id||('l'+Date.now()),n,m,t:r.t||Date.now()},...GBM.filter(x=>x._id!==r._id)];render();toast(L('방명록을 남겼어요 · 현관 옆 타공판을 보세요','Your note is on the pegboard by the door'));}
    else st.textContent=L('지금은 남기지 못했어요. 잠시 뒤 다시 해 주세요.','Couldn’t post right now. Please try again shortly.');};}
/* 방명록 기록: 구글 시트(Apps Script 웹 앱). 시트에 못 닿으면(아티팩트 등) claude 데이터베이스로 */
const GB_API='https://script.google.com/macros/s/AKfycbzR0Eaiqc1vlqZGecuYH1x9dQs1dFkci5u_YgBY7NfT0tTqMXD6eNG_32NVGwSYZmEE/exec';
function gbJsonp(url){return new Promise(res=>{const cb='__gb'+Math.random().toString(36).slice(2);const sc=document.createElement('script');let done=false;const fin=v=>{if(done)return;done=true;try{delete window[cb];}catch(_){}sc.remove();res(v);};window[cb]=v=>fin(v);sc.onerror=()=>fin(null);sc.src=url+(url.includes('?')?'&':'?')+'callback='+cb;document.head.append(sc);setTimeout(()=>fin(null),9000);});}
async function gbSheetGet(){if(!GB_API)return null;try{const r=await fetch(GB_API,{cache:'no-store'});const a=await r.json();if(Array.isArray(a))return a;}catch(_){}const a=await gbJsonp(GB_API);return Array.isArray(a)?a:null;}
async function gbDb(){try{return window.claude&&await window.claude.use('db');}catch(_){return null;}}
async function gbLoad(){await gbLoad0();const isR=v=>v&&typeof v.m==='string'&&v.m.startsWith('📍');SMAP.recs=GBM.filter(isR).map(smParse).filter(Boolean);GBM=GBM.filter(v=>!isR(v));try{smRefresh();}catch(_){}return GBM;}
async function gbLoad0(){const a=await gbSheetGet();if(a){GB.src='sheet';GBM=a.filter(v=>v&&v.m).sort((x,y)=>(y.t||0)-(x.t||0));return GBM;}
  const db=await gbDb();if(db){GB.src='db';try{const sn=await db.collection('guest').get();const o=[];(sn.docs||[]).forEach(d=>{const v=d.data();if(v&&v.m)o.push(Object.assign({_id:d.id},v));});o.sort((x,y)=>(y.t||0)-(x.t||0));GBM=o;}catch(_){}}return GBM;}
async function gbPost(n,m,hp){const src=location.hostname.includes('github.io')?'homepage':'artifact';
  if(GB_API){try{const r=await fetch(GB_API,{method:'POST',body:JSON.stringify({n,m,hp,src})});const j=await r.json();if(j&&j.ok){try{VST.post.add(String(m).startsWith('📍')?'city':'guest');}catch(_){}return j;}if(j&&j.limit)return j;}catch(_){}
    const q=new URLSearchParams({n,m,src});if(hp)q.set('hp',hp);const j=await gbJsonp(GB_API+'?'+q.toString());if(j&&j.ok)return j;}
  const db=await gbDb();if(db){try{let uid=null;try{const u=await window.claude.use('user');uid=u&&await u.id();}catch(_){}const id=uid||('a'+Date.now());await db.doc('guest/'+id).set({n,m,t:Date.now()});return{ok:true,_id:id,t:Date.now()};}catch(_){}}return null;}
// 아이맥 Coming Soon: 다음 책 예고를 아이맥 화면에 맞춰 띄움
const escH=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function nextHtml(){const N=NEXTB,en=LANG==='en',body=(en&&N.en)?N.en:(N.ko||N.en||''),img=/^(https:\/\/|photos\/)[^\s"'<>]+$/i.test(N.img||'')?N.img:'',base=escH((()=>{try{return new URL('.',location.href).href;}catch(_){return '';}})());
  /* 폴더 목록: 관리자가 적은 폴더 → 없으면 책 제목 하나 → 그것도 없으면 '준비 중' */
  let F=(Array.isArray(N.f)?N.f:[]).filter(x=>x&&x.n).map(x=>({n:x.n,d:x.d||'',a:x.a||'',s:x.s||'',k:x.k||'',bz:x.bz||''}));if(!F.length&&N.t)F=[{n:N.t,d:body}];const none=!F.length;if(none)F=[{n:en?'Top secret':'아직 비밀',d:en?'Something new is on the way.':'곧 이곳에서 소장각의 다음 책을 먼저 소개할게요.'}];
  const DATA=JSON.stringify({F,body:F.length===1&&F[0].d===body?'':body,img,en}).replace(/</g,'\\u003c');
  return `<!doctype html><html><head><meta charset="utf-8"><base href="${base}"><style>
*{box-sizing:border-box}html,body{margin:0;height:100%;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Noto Sans KR',sans-serif;-webkit-user-select:none;user-select:none}
body{background:radial-gradient(120% 90% at 20% 10%,#ffd36e 0,#ff8f6b 38%,#7a5cff 75%,#2b2a6b 100%)}
.mb{position:absolute;left:0;right:0;top:0;height:3.4vh;min-height:16px;background:rgba(255,255,255,.55);backdrop-filter:blur(10px);display:flex;align-items:center;gap:2.2vw;padding:0 1.6vw;font-size:clamp(9px,1.5vh,13px);font-weight:600;color:#222}.mb b{font-weight:900}.mb .r{margin-left:auto;font-weight:500}
.win{position:absolute;left:6%;right:6%;top:9%;bottom:7%;background:#f6f5f2;border-radius:2.2vh;box-shadow:0 3vh 6vh rgba(30,10,60,.45),0 0 0 .25vh rgba(0,0,0,.12);display:flex;flex-direction:column;overflow:hidden;animation:pop .5s cubic-bezier(.2,1.6,.4,1)}
@keyframes pop{from{transform:scale(.6) translateY(8%);opacity:0}to{transform:none;opacity:1}}
.tb{height:9vh;min-height:34px;background:linear-gradient(#ecebe7,#dddbd5);border-bottom:.2vh solid #c9c6bd;display:flex;align-items:center;gap:1.4vw;padding:0 2vw}
.tl{display:flex;gap:.9vw}.tl i{width:2.4vh;height:2.4vh;min-width:11px;min-height:11px;border-radius:50%;display:block;box-shadow:inset 0 -.3vh 0 rgba(0,0,0,.15)}.tl i:nth-child(1){background:#ff5f57}.tl i:nth-child(2){background:#febc2e}.tl i:nth-child(3){background:#28c840}
.nav{display:flex;gap:.6vw;color:#888;font-size:2.6vh}.ttl{font-weight:800;font-size:clamp(11px,2.6vh,22px);color:#333;display:flex;align-items:center;gap:.8vw}.ttl .mini{width:3vh;height:2.3vh;background:#4aa3ff;border-radius:.4vh;position:relative}.ttl .mini:before{content:'';position:absolute;left:0;top:-.5vh;width:45%;height:.8vh;background:#4aa3ff;border-radius:.3vh .3vh 0 0}
.srch{margin-left:auto;background:#fff;border-radius:1.2vh;padding:.8vh 1.4vw;font-size:clamp(9px,1.8vh,14px);color:#aaa;min-width:18%}
.mn{flex:1;display:flex;min-height:0}
.sb{width:22%;background:rgba(225,222,214,.7);padding:2.2vh 1.4vw;font-size:clamp(9px,1.9vh,15px);color:#555;overflow:hidden}.sb h6{margin:0 0 .8vh;font-size:clamp(8px,1.5vh,12px);color:#999;font-weight:700}.sb div{padding:.7vh .8vw;border-radius:1vh;margin-bottom:.3vh;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sb .on{background:rgba(0,0,0,.09);color:#222;font-weight:700}.sb div{cursor:pointer;display:flex;align-items:center;gap:.6vw}.sb div:hover{background:rgba(0,0,0,.05)}.sb .c{margin-left:auto;font-size:.85em;color:#999;font-weight:400}.sb .dt{width:1.4vh;height:1.4vh;min-width:9px;min-height:9px;border-radius:50%;flex:none}.it.hid{display:none}
.gr{flex:1;padding:3vh 2.4vw;display:grid;grid-template-columns:repeat(auto-fill,minmax(clamp(70px,13vw,170px),1fr));gap:3vh 2vw;align-content:start;overflow:auto}
.it{display:flex;flex-direction:column;align-items:center;gap:1.2vh;cursor:pointer;padding:1vh .5vw;border-radius:1.4vh;transition:transform .15s}
.it:hover{transform:translateY(-.8vh) rotate(-2deg)}.it:active{transform:scale(.93)}
.fd{width:100%;max-width:150px;aspect-ratio:1.25;position:relative;filter:drop-shadow(0 1.2vh 1.2vh rgba(20,60,140,.28))}
.fd .bk{position:absolute;inset:8% 0 0 0;background:linear-gradient(#5db3ff,#3a8eea);border-radius:10%/13%}
.fd .tab{position:absolute;left:0;top:0;width:44%;height:22%;background:#5db3ff;border-radius:18% 18% 0 0/40% 40% 0 0}
.fd .fr{position:absolute;inset:22% 0 0 0;background:linear-gradient(#8fd0ff,#55aaf7);border-radius:10%/14%;box-shadow:inset 0 .4vh 0 rgba(255,255,255,.55)}
.fd .pp{position:absolute;left:10%;right:10%;top:12%;height:30%;background:#fff;border-radius:6%;transform:rotate(-3deg);box-shadow:0 .2vh .4vh rgba(0,0,0,.15)}
.fd .st{position:absolute;right:-6%;top:-6%;background:#ff4d6d;color:#fff;font-weight:900;font-size:clamp(7px,1.6vh,12px);padding:.4vh .9vw;border-radius:999px;transform:rotate(12deg);box-shadow:0 .3vh .6vh rgba(0,0,0,.2);letter-spacing:.05em}
.nm{font-size:clamp(9px,2vh,16px);font-weight:700;color:#222;text-align:center;line-height:1.3;max-width:100%;padding:.3vh .6vw;border-radius:.8vh;word-break:keep-all}
.it.sel .nm{background:#2f7cf6;color:#fff}
.doc{width:62%;aspect-ratio:.78;background:#fff;border-radius:8%;position:relative;box-shadow:0 1vh 1.4vh rgba(0,0,0,.18);overflow:hidden}.doc:after{content:'';position:absolute;right:0;top:0;width:28%;height:22%;background:linear-gradient(225deg,#f6f5f2 50%,#ddd 50%)}.doc i{display:block;height:5%;margin:12% 14% 0;background:#d9d6cf;border-radius:3px}.doc i+i{margin-top:8%}.doc img{width:100%;height:100%;object-fit:cover}
.stb{height:4.6vh;min-height:18px;border-top:.2vh solid #e2dfd8;display:flex;align-items:center;justify-content:center;font-size:clamp(8px,1.6vh,12px);color:#999}
.ql{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(20,15,40,.35)}.ql.on{display:flex}
.qc{width:min(70%,560px);max-height:78%;overflow:auto;background:rgba(255,255,255,.96);border-radius:2.4vh;padding:4vh 3.4vw;box-shadow:0 3vh 7vh rgba(0,0,0,.4);animation:pop .35s cubic-bezier(.2,1.6,.4,1);position:relative}
.qc .k{font-size:clamp(9px,1.7vh,13px);letter-spacing:.18em;color:#ff4d6d;font-weight:900}.qc .t{font-size:clamp(15px,4vh,34px);font-weight:900;margin:.6vh 0 1.4vh;color:#1d1d1b;line-height:1.2;word-break:keep-all}.qc .b{font-size:clamp(11px,2.1vh,17px);line-height:1.7;color:#333;white-space:pre-wrap}.qc .x{position:absolute;right:2vh;top:1.6vh;font-size:2.6vh;color:#999;cursor:pointer}.qc img{max-width:100%;max-height:40vh;border-radius:1vh;display:block;margin:0 auto 2vh}
.qc .fz{display:inline-block;font-size:clamp(9px,1.6vh,12px);font-weight:800;letter-spacing:.1em;text-transform:uppercase;border:1.5px solid #222;border-radius:999px;padding:.2vh 1vh;margin:-.4vh 0 1.2vh}.qc .au{font-size:clamp(10px,1.9vh,15px);color:#666;font-weight:700;margin:-.6vh 0 1.6vh}.qc.memo{background:#fffbe6;border-radius:1.2vh;background-image:repeating-linear-gradient(#fffbe6 0 3.3vh,#efe6c2 3.3vh calc(3.3vh + 1px))}.qc.memo .t{font-size:clamp(14px,3.2vh,26px)}.qc.memo .b{line-height:3.3vh;font-size:clamp(11px,2vh,16px)}
.doc.memo{background:#fffbe6;overflow:visible}.doc.memo:after{background:linear-gradient(225deg,#f6f5f2 50%,#e8dfb8 50%)}.doc.memo i{background:#e6dcb4}.doc.memo b{display:block;margin:12% 14% 0;font-size:clamp(7px,1.4vh,11px);color:#7a6a2a;line-height:1.2;max-height:2.4em;overflow:hidden}.doc .st{position:absolute;right:-12%;top:-8%;background:#ff4d6d;color:#fff;font-weight:900;font-size:clamp(7px,1.6vh,12px);padding:.4vh .9vw;border-radius:999px;transform:rotate(12deg);box-shadow:0 .3vh .6vh rgba(0,0,0,.2);letter-spacing:.05em;z-index:2}.st.s-soon{background:#ff9f1c!important}.st.s-wip{background:#7a5cff!important}
</style></head><body>
<div class="mb"><b>소장각</b><span>${en?'File':'파일'}</span><span>${en?'Edit':'편집'}</span><span>${en?'View':'보기'}</span><span class="r" id="clk"></span></div>
<div class="win"><div class="tb"><div class="tl"><i></i><i></i><i></i></div><div class="nav">‹ ›</div><div class="ttl"><span class="mini"></span>Coming Soon</div><div class="srch">⌕ ${en?'Search':'검색'}</div></div>
<div class="mn"><div class="sb" id="sb"></div>
<div class="gr" id="gr"></div></div><div class="stb" id="stb"></div></div>
<div class="ql" id="ql"><div class="qc" id="qc"></div></div>
<script>(function(){const D=${DATA},E=D.en,gr=document.getElementById('gr'),ql=document.getElementById('ql'),qc=document.getElementById('qc'),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let n=0;const add=(html,name,fn,st)=>{const d=document.createElement('div');d.className='it';d.innerHTML=html+'<div class="nm">'+esc(name)+'</div>';d.style.animation='pop .45s '+(n++*.07)+'s cubic-bezier(.2,1.6,.4,1) both';d.onclick=()=>{[...gr.children].forEach(c=>c.classList.remove('sel'));d.classList.add('sel');fn();};gr.append(d);};
const show=(t,b,im,au,kk,memo,fz)=>{qc.classList.toggle('memo',!!memo);qc.innerHTML='<div class="x">✕</div>'+(im?'<img src="'+esc(im)+'" alt="">':'')+'<div class="k">'+esc(kk||'COMING SOON')+'</div><div class="t">'+esc(t)+'</div>'+(fz?'<div class="fz">'+(fz==='zine'?'Zine':'Book')+'</div>':'')+(au?'<div class="au">'+esc(au)+'</div>':'')+'<div class="b">'+esc(b||(E?'Details coming soon.':'자세한 이야기는 곧 공개할게요.'))+'</div>';ql.classList.add('on');qc.querySelector('.x').onclick=e=>{e.stopPropagation();ql.classList.remove('on');};};
ql.onclick=e=>{if(e.target===ql)ql.classList.remove('on');};
D.F.forEach((f,i)=>{const sl=f.s?f.s.toUpperCase():'',bd=sl?'<div class="st s-'+f.s+'">'+sl+'</div>':'';if(f.k==='memo')add('<div class="doc memo"><b>'+esc(f.n)+'</b><i></i><i></i><i></i><i></i>'+bd+'</div>',f.n+'.txt',()=>show(f.n,f.d,'',f.a,sl,1,f.bz));else add('<div class="fd"><div class="bk"></div><div class="tab"></div><div class="pp"></div><div class="fr"></div>'+bd+'</div>',f.n,()=>show(f.n,f.d,'',f.a,sl,0,f.bz));});
[...gr.children].forEach((c,i)=>{const f=D.F[i];c.dataset.k=f.k==='memo'?'memo':'folder';if(f.s)c.dataset.s=f.s;if(f.bz)c.dataset.bz=f.bz;});
if(D.body)add('<div class="doc memo"><i></i><i></i><i></i><i></i><i></i></div>',E?'Read me.txt':'읽어 보세요.txt',()=>show(E?'Read me':'읽어 보세요',D.body,'','','',1));
if(D.img)add('<div class="doc"><img src="'+esc(D.img)+'" alt=""></div>',E?'cover.jpg':'표지.jpg',()=>show(E?'Cover preview':'표지 미리 보기','',D.img));
{const sb=document.getElementById('sb'),all=[...gr.children],K=(k,v)=>all.filter(c=>c.dataset[k]===v).length;let cur=null;
const row=(ic,lab,fil,n)=>{const d=document.createElement('div');d.innerHTML=ic+'<span>'+esc(lab)+'</span><span class="c">'+n+'</span>';d.onclick=()=>{cur=fil;sb.querySelectorAll('div').forEach(x=>x.classList.toggle('on',x===d));all.forEach(c=>c.classList.toggle('hid',!!fil&&c.dataset[fil[0]]!==fil[1]));};sb.append(d);return d;};
const h=(t,m)=>{const e=document.createElement('h6');e.textContent=t;if(m)e.style.marginTop='2vh';sb.append(e);};
h(E?'FAVORITES':'즐겨찾기');row('✨',E?'All':'전체 보기',null,all.length).classList.add('on');
if(K('k','folder'))row('📁',E?'Folders':'폴더',['k','folder'],K('k','folder'));if(K('k','memo'))row('📝',E?'Notes':'메모장',['k','memo'],K('k','memo'));
const T=[['s','new','NEW','#ff4d6d'],['s','soon','SOON','#ff9f1c'],['s','wip','WIP','#7a5cff'],['bz','book','Book','#3b82f6'],['bz','zine','Zine','#2bb673']].filter(t=>K(t[0],t[1]));
if(T.length){h(E?'TAGS':'태그',1);T.forEach(t=>row('<i class="dt" style="background:'+t[3]+'"></i>',t[2],[t[0],t[1]],K(t[0],t[1])));}}
document.getElementById('stb').textContent=(E?gr.children.length+' items':gr.children.length+'개 항목')+' · '+(E?'tap an item to peek':'항목을 눌러 살짝 엿보세요');
const ck=()=>{const d=new Date();document.getElementById('clk').textContent=d.toLocaleTimeString(E?'en-US':'ko-KR',{hour:'2-digit',minute:'2-digit'});};ck();setInterval(ck,20000);})();<\/script>
</body></html>`;}

function openNext(it){showOv(it,null,nextHtml(),'Coming Soon');}
// 가림 구역 집기 복구: 게시본에는 가림 구역 물건이 빠져 있어서, 11월 27일 저장본의 렉·싱크대·냉장고·상자 등을 다시 넣음
{const bf=document.getElementById('bStaffFix');if(bf)bf.onclick=async()=>{try{const j=await(await fetch('staff-1127.json',{cache:'no-store'})).json();const o=JSON.parse(snap()),cur=o.items||[];
  const add=(j.items||[]).filter(a=>!cur.some(b=>b.type===a.type&&Math.abs(b.x-a.x)<.06&&Math.abs(b.z-a.z)<.06&&Math.abs((b.y||0)-(a.y||0))<.06));
  if(!add.length){toast('이미 다 들어 있어요');return;}
  const c=await dialog('빠진 집기를 복구할까요?',[el('div','dlg-n',`렉·싱크대·냉장고·상자·연결판(11월 27일 저장본), 긴 접이식 책상, 태국 삼각 쿠션 2종, 캐리어 3종, 창고 보관용 렉 3개·상자 7개·연결판 중 지금 없는 ${add.length}개를 더해요. 이미 같은 자리에 있는 물건은 건너뛰어요. 실행 취소(Ctrl+Z)로 되돌릴 수 있어요.`)],[{label:'복구',value:1,primary:true},{label:'취소',value:0}]);if(!c)return;
  const used=new Set(cur.map(i=>i.uid));for(const a of add){const q={...a};if(used.has(q.uid))delete q.uid;else used.add(q.uid);cur.push(q);}o.items=cur;
  pushUndo();load(JSON.stringify(o));changed();toast(`빠진 집기 ${add.length}개를 복구했어요 · 위치를 확인해 주세요`);}catch(e){toast('복구하지 못했어요');}};}
// 소장각 소개 (#234 그래픽 보드)
const ABT={ko:{t:'소장각 小章閣',kw:['주변부','독창성','아름다운 형태'],p:['‘작은 책들의 집’ 소장각은 출판사 겸 디자인 스튜디오입니다. 가까운 이웃과 친구들의 대화 속에서 반짝이는 독창적인 이야기를 찾아내고, 그것을 빛나게 하는 아름다운 형태로 엮어내는 것이 소장각의 일입니다. ‘콘텐츠를 담는 그릇’으로서 콘텐츠에 어울리는 책의 꼴을 늘 고민하여 정성스럽게 제작합니다. 특별히 디자인과 생태, 동남아시아 시각 문화를 중심으로 책에서 시작해 다양한 매체로 국내외 독자들과 연결되고 있습니다.'],ct:'연락처'},
  en:{t:'Sojanggak 小章閣',kw:['Out of Sight','Originality','Beautiful Forms'],p:['Sojanggak, which means “house of small books,” is a one-person publishing house and design studio that discovers content that fits three keywords: ‘Out of Sight,’ ‘Originality,’ and ‘Beautiful Form,’ and presents it in books. Out of Sight refers to the people around you rather than the boundaries.','It is Sojanggak’s job to find original stories that sparkle in the conversations of our neighbors and friends, and weave them into books with beautiful physical objects that allow them to shine. With a particular focus on design, ecology and Southeast Asian visual culture, Sojanggak starts from books and connects with readers in Korea and abroad through a variety of media. With the understanding that a book is a ‘vessel for content’, Sojanggak always thinks about the form that suits the content and creates art books that you want to collect.'],ct:'Contact'}};
const abp=mkPanel('abp',()=>{abp.hidden=true;resumeWalk();});abp.style.width='420px';
function openAbout(){RESUME=RESUME||walk;if(walk)setWalk(false);const A=ABT[LANG==='en'?'en':'ko'],bd=abp.querySelector('.bd');abp.querySelector('.tt').textContent=A.t;bd.innerHTML='';bd.style.cssText='padding:12px 16px 16px;overflow:auto;font-size:13.5px;line-height:'+(LANG==='en'?'1.5':'1.7');
  const kw=el('div');kw.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px';for(const k of A.kw){const c=el('span',null,k);c.style.cssText='border:1px solid rgba(255,255,255,.6);border-radius:99px;padding:2px 10px;font-size:12px';kw.append(c);}bd.append(kw);
  for(const t of A.p){const p=el('p',null,t);p.style.margin='0 0 10px';bd.append(p);}
  const h=el('div',null,A.ct);h.style.cssText='font-weight:700;margin-top:6px';bd.append(h);
  for(const[u,t]of[['https://sojanggak.kr','sojanggak.kr'],['mailto:contact@sojanggak.kr','contact@sojanggak.kr'],['https://instagram.com/sojanggak','instagram.com/sojanggak']]){const a=el('a',null,t);a.href=u;a.target='_blank';a.rel='noopener';a.style.cssText='display:block;color:#fff;margin-top:3px';bd.append(a);}
  abp.hidden=false;placeNear(abp,innerWidth*.3,innerHeight/2);}
// 프린터: 방문자가 내려받을 PDF
const pdp=mkPanel('pdp',()=>{pdp.hidden=true;pdp.querySelector('.bd').innerHTML='';resumeWalk();});pdp.style.width='min(720px,calc(100vw - 24px))';pdp.style.maxHeight='86vh';
function openPdf(){RESUME=RESUME||walk;if(walk)setWalk(false);const bd=pdp.querySelector('.bd');pdp.querySelector('.tt').textContent=L('출력하기','Print');bd.innerHTML='';bd.style.cssText='display:flex;flex-direction:column;gap:8px;padding:10px;min-height:0;flex:1';
  const msg=el('div',null,'');msg.style.cssText='font-size:13px';bd.append(msg);keepUI(bd);pdp.hidden=false;pdp.style.height='min(86vh,820px)';pdp.querySelector('.bd').style.overflow='auto';placeNear(pdp,innerWidth/2,innerHeight/2);pdp.style.left=Math.max(12,(innerWidth-pdp.offsetWidth)/2)+'px';
  const url=PDF_URL;fetch(url,{method:'HEAD'}).then(r=>{if(!r.ok)throw 0;return true;}).catch(()=>false).then(ok=>{if(pdp.hidden)return;
    if(!ok){msg.remove();pdp.style.height='';return;}
    msg.remove();const row=el('div');row.style.cssText='display:flex;gap:6px;flex-wrap:wrap';const abs=new URL(url,location.href).href;
    const pb=el('button','b',L('🖨 인쇄하기','🖨 Print'));const db=el('button','b',L('⬇ 내려받기','⬇ Download'));const ob=el('button','b',L('새 창에서 열기','Open in new tab'));for(const b of[pb,db,ob])b.style.cssText='background:rgba(255,255,255,.92);color:#123;border:0;border-radius:8px;padding:6px 12px;font-size:13px;cursor:pointer';
    const fr=el('iframe');fr.src=url;fr.title='PDF';fr.style.cssText='flex:1;min-height:300px;width:100%;border:0;border-radius:8px;background:#fff';
    pb.onclick=()=>{try{fr.contentWindow.focus();fr.contentWindow.print();}catch(e){let w=null;try{w=window.open(abs,'_blank');}catch(_){}if(!w)toast(L('인쇄 창을 열지 못했어요 · 내려받아서 인쇄해 주세요','Could not open print · please download it'));}};
    ob.onclick=()=>{let w=null;try{w=window.open(abs,'_blank','noopener');}catch(_){}if(!w)toast(L('새 창을 열지 못했어요 · 내려받기를 눌러 주세요','Could not open a new tab · use Download'));};
    db.onclick=async()=>{const name=decodeURIComponent(url.split('/').pop()||'sojanggak.pdf');try{const buf=new Uint8Array(await(await fetch(url)).arrayBuffer());let dl=null;try{dl=await window.claude.use('downloads');}catch(_){}
      if(dl){await dl.save({filename:name,data:buf,mimeType:'application/pdf'});toast(L('내려받기를 요청했어요','Download requested'));return;}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([buf],{type:'application/pdf'}));a.download=name;document.body.append(a);a.click();a.remove();}catch(e){toast(L('내려받지 못했어요','Download failed'));}};
    row.append(pb,db,ob);bd.append(row,fr);});}
// 스크린: 동남아 리서치 창 + 스크린 크기에 맞춰 보여주기
const SEA_L=[['brahmi','sea/brahmi/index.html','브라흐미 문자 지도','Brahmi Script Map'],['tree','sea/brahmi/index.html#f-tree','브라흐미 문자 계보도','Brahmi Family Tree'],['hima','sea/himaphan.html','태국 히마판 리서치','Himaphan Forest (Thailand)'],['axis','sea/axis.html','악시스 문디','Axis Mundi']];
const sep=mkPanel('sep',()=>{sep.hidden=true;if(!SCR.on)resumeWalk();});sep.style.width='300px';
const SCR={on:false,it:null};const scrOv=el('div');scrOv.id='scrOv';scrOv.hidden=true;scrOv.innerHTML='<div class="sb"><span class="tt"></span><button class="mx" title="크게 보기">⤢</button><button class="x" title="닫기 (Esc)">✕</button></div><iframe title="스크린" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';document.body.append(scrOv);
scrOv.addEventListener('pointerdown',e=>e.stopPropagation());scrOv.querySelector('.x').onclick=()=>closeScr();scrOv.querySelector('.mx').onclick=()=>{const u=scrOv.querySelector('iframe').dataset.u,t=scrOv.querySelector('.tt').textContent;closeScr(true);openPip(u,t);};
function scrGeo(it){const T=types[it.type],{w,d}=dimsOf(it),L_=Math.max(.002,scrDrop/100),fw=Math.max(.3,w-.16),fz=-d/2+.012;return{L:L_,fw,fz};}
function ovGeo(it){const T=types[it.type],{w,d,h}=dimsOf(it);if(T.kind==='imac'){const BH=.448,by=h-BH,bz=d/2-.075,chin=.092,sw=w-.034,sh=BH-chin-.034,cy=by+chin+(BH-chin)/2,z=bz+.006;return{pts:[[-sw/2,cy+sh/2,z],[sw/2,cy+sh/2,z],[sw/2,cy-sh/2,z],[-sw/2,cy-sh/2,z]],c:[0,cy,z],w:sw,h:sh};}
  const{L:L_,fw,fz}=scrGeo(it);return{pts:[[-fw/2,0,fz],[fw/2,0,fz],[fw/2,-L_,fz],[-fw/2,-L_,fz]],c:[0,-L_/2,fz],w:fw,h:L_};}
/* v261: 스크린 = 소장각이 추천하는 동남아 영상 (리서치는 전시로 옮겨 감) */
var YTL=[];function ytId(u){u=String(u||'').trim();const m=/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/.exec(u);return m?m[1]:(/^[\w-]{11}$/.test(u)?u:'');}
function openSea(it,research){RESUME=RESUME||walk;SCR.it=it;const bd=sep.querySelector('.bd');bd.innerHTML='';bd.style.cssText='padding:10px 14px 14px;display:flex;flex-direction:column;gap:7px;max-height:70vh;overflow:auto';
  const note=(t,c)=>{const n=el('div',null,t);n.style.cssText=c||'font-size:11px;opacity:.8';bd.append(n);return n;};
  if(research){sep.querySelector('.tt').textContent=L('동남아 리서치','Southeast Asia Research');note(L('소장각이 이어 온 동남아시아 문자·시각 문화 연구예요.','Sojanggak’s research on Southeast Asian scripts and visual culture.'),'font-size:12.5px;line-height:1.55');
    for(const[k,u,ko,en]of SEA_L){const b=el('button','b',LANG==='en'?en:ko);b.style.cssText='text-align:left;background:rgba(255,255,255,.92);color:#123;border:0;border-radius:8px;padding:8px 12px;font-size:13.5px;font-weight:600;cursor:pointer';b.onclick=()=>showScr(it,u,LANG==='en'?en:ko);bd.append(b);}
    const bk=el('button','b',L('← 추천 영상으로','← Back to videos'));bk.style.cssText='font-size:11.5px;align-self:flex-start;background:none;border:0;color:inherit;text-decoration:underline;cursor:pointer;padding:2px 0';bk.onclick=()=>openSea(it);bd.append(bk);sep.hidden=false;placeNear(sep,innerWidth*.25,innerHeight/2);return;}
  sep.querySelector('.tt').textContent=L('소장각이 추천하는 동남아 영상','Southeast Asia on screen · our picks');
  note(L('동남아시아의 풍경·사람·문화를 담은 영상을 골라 두었어요. 고르면 스크린에 띄워 드려요.','Videos on Southeast Asian places, people and culture, picked by Sojanggak. Pick one to play it on the screen.'),'font-size:12.5px;line-height:1.55;margin-bottom:2px');
  if(!YTL.length)note(L('추천 영상을 곧 채워 둘게요.','Our picks are coming soon.'),'font-size:12.5px;opacity:.85;padding:6px 0');
  YTL.forEach((v,i)=>{const id=ytId(v.u);if(!id)return;const r=el('button','b');r.style.cssText='display:flex;gap:10px;align-items:flex-start;text-align:left;background:rgba(255,255,255,.94);color:#123;border:0;border-radius:9px;padding:7px;cursor:pointer;width:100%';
    const im=el('img');im.src='https://i.ytimg.com/vi/'+id+'/mqdefault.jpg';im.alt='';im.loading='lazy';im.style.cssText='width:112px;height:63px;object-fit:cover;border-radius:6px;flex:none;background:#ddd';
    const tx=el('div');tx.style.cssText='display:flex;flex-direction:column;gap:3px;min-width:0';const tt=(LANG==='en'&&v.te)||v.t||L('영상','Video'),cc=(LANG==='en'&&v.ce)||v.c||'';const a=el('div',null,tt);a.style.cssText='font-size:13.5px;font-weight:700;line-height:1.3';tx.append(a);if(cc){const b=el('div',null,cc);b.style.cssText='font-size:11.5px;line-height:1.45;opacity:.78';tx.append(b);}
    r.append(im,tx);r.onclick=()=>showScr(it,'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0&playsinline=1',tt);bd.append(r);});
  if(!VISITOR){const box=el('div');box.style.cssText='border-top:1px solid rgba(255,255,255,.35);margin-top:6px;padding-top:8px;display:flex;flex-direction:column;gap:5px';const h=el('div',null,'관리자 · 추천 영상 관리');h.style.cssText='font-size:12px;font-weight:700';box.append(h);
    const inp=(ph,w)=>{const e=el('input','t');e.placeholder=ph;e.style.cssText='font-size:12px;width:100%;box-sizing:border-box';return e;};
    YTL.forEach((v,i)=>{const r=el('div');r.style.cssText='display:flex;gap:4px;align-items:center;font-size:11.5px';const n=el('span',null,(i+1)+'. '+(v.t||v.u));n.style.cssText='flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
      const up=el('button','b','▲'),dn=el('button','b','✕');for(const b of[up,dn])b.style.cssText='font-size:10px;padding:1px 6px';up.disabled=i===0;up.onclick=()=>{pushUndo();[YTL[i-1],YTL[i]]=[YTL[i],YTL[i-1]];changed();openSea(it);};dn.onclick=()=>{pushUndo();YTL.splice(i,1);changed();openSea(it);};r.append(n,up,dn);box.append(r);});
    const u=inp('유튜브 주소'),t=inp('제목 (한국어)'),te=inp('Title (English, 선택)'),c=inp('추천 코멘트 한 줄 (한국어)'),ce=inp('Comment (English, 선택)'),ad=el('button','b','+ 추천 영상 추가');
    ad.onclick=()=>{if(!ytId(u.value)){toast('유튜브 주소를 확인해 주세요');return;}pushUndo();YTL.push({u:u.value.trim(),t:t.value.trim(),c:c.value.trim(),...(te.value.trim()?{te:te.value.trim()}:{}),...(ce.value.trim()?{ce:ce.value.trim()}:{})});changed();openSea(it);};box.append(u,t,te,c,ce,ad);bd.append(box);}
  const rs=el('button','b',L('동남아 리서치 보기 →','Our research →'));rs.style.cssText='font-size:11.5px;align-self:flex-start;background:none;border:0;color:inherit;text-decoration:underline;cursor:pointer;padding:4px 0 0';rs.onclick=()=>openSea(it,true);bd.append(rs);
  if(scrDrop<60)note(L('스크린이 거의 올라가 있어요 · 영상을 고르면 내려서 보여줘요','The screen is rolled up; it will come down when you pick one'));
  sep.hidden=false;placeNear(sep,innerWidth*.25,innerHeight/2);}
function showScr(it,url,title){sep.hidden=true;if(scrDrop<60){scrDrop=160;for(const s of items)if(types[s.type].kind==='screen')rebuild(s);}
  showOv(it,url,null,title);}
function showOv(it,url,html,title){RESUME=RESUME||walk;const g=objs.get(it.id);if(!g)return;g.updateMatrixWorld();const G=ovGeo(it),C=new THREE.Vector3(...G.c);g.localToWorld(C);const a=it.rot*Math.PI/180,n=new THREE.Vector3(Math.sin(a),0,Math.cos(a));
  const vf=camera.fov*Math.PI/180,hf=2*Math.atan(Math.tan(vf/2)*camera.aspect),dist=Math.min(3.4,Math.max(G.w*1.12/(2*Math.tan(hf/2)),G.h*1.2/(2*Math.tan(vf/2)),.35));const P=C.clone().addScaledVector(n,dist);
  const fr=scrOv.querySelector('iframe');scrOv.querySelector('.tt').textContent=title;scrOv.querySelector('.mx').hidden=!url;if(html!=null){fr.removeAttribute('src');fr.srcdoc=html;fr.dataset.u='';}else if(fr.dataset.u!==url){fr.removeAttribute('srcdoc');fr.src=url;fr.dataset.u=url;}
  camTo(P.x,P.y,P.z,C.x,C.y,C.z,1,()=>{SCR.on=true;SCR.it=it;scrOv.hidden=false;});}
function closeScr(keep){SCR.on=false;scrOv.hidden=true;if(!keep){const fr=scrOv.querySelector('iframe');fr.removeAttribute('srcdoc');fr.src='about:blank';fr.dataset.u='';
    const it=SCR.it;if(it&&items.includes(it)&&types[it.type].kind==='imac'){/* Coming Soon을 닫으면 앉은 사람 뒤·위에서 아이맥과 책상을 내려다보는 시점으로 */const a=it.rot*Math.PI/180,c=Math.cos(a),sn=Math.sin(a),d=dimsOf(it).d,W_=(lx,ly,lz)=>[it.x+lx*c+lz*sn,(it.y||0)+ly,it.z-lx*sn+lz*c];
      const P=W_(.18,.98,d/2+1.3),T_=W_(0,.05,d/2+.05);camTo(P[0],P[1],P[2],T_[0],T_[1],T_[2],1.1,()=>resumeWalk());return;}
    resumeWalk();}}
const scrV=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()];
function scrTick(){if(!SCR.on||!SCR.it)return;const it=SCR.it,g=objs.get(it.id);if(!g||!items.includes(it)){closeScr();return;}const G=ovGeo(it);g.updateMatrixWorld();
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,back=false;const r=cv.getBoundingClientRect();
  G.pts.forEach(([x,y,z],i)=>{const v=scrV[i].set(x,y,z);g.localToWorld(v);v.project(camera);if(v.z>1)back=true;const sx=r.left+(v.x+1)/2*r.width,sy=r.top+(1-v.y)/2*r.height;x0=Math.min(x0,sx);x1=Math.max(x1,sx);y0=Math.min(y0,sy);y1=Math.max(y1,sy);});
  if(MOBV&&types[it.type].kind!=='imac'){const ww=innerWidth-12,hh=innerHeight-76;scrOv.style.visibility='';scrOv.style.left='6px';scrOv.style.top='64px';scrOv.style.width=ww+'px';scrOv.style.height=hh+'px';return;}
  if(MOBV){const ww=Math.min(innerWidth-16,560),hh=Math.min(innerHeight*.62,ww*G.h/G.w+22);scrOv.style.visibility='';scrOv.style.left=((innerWidth-ww)/2)+'px';scrOv.style.top=Math.max(54,(innerHeight-hh)/2-50)+'px';scrOv.style.width=ww+'px';scrOv.style.height=hh+'px';return;}
  if(back||x1-x0<60||y1-y0<40){scrOv.style.visibility='hidden';return;}scrOv.style.visibility='';scrOv.style.left=x0+'px';scrOv.style.top=y0+'px';scrOv.style.width=(x1-x0)+'px';scrOv.style.height=(y1-y0)+'px';}
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(SCR.on){closeScr();e.stopPropagation();}else if(!sep.hidden){sep.hidden=true;resumeWalk();e.stopPropagation();}else if(!abp.hidden){abp.hidden=true;resumeWalk();e.stopPropagation();}else if(!pdp.hidden){pdp.querySelector('.x').click();e.stopPropagation();}},true);
// 잠금 풀린 상태: 안내판 설정 창
const sge=mkPanel('sge',()=>{sge.hidden=true;});
function openSignEd(S0,sx,sy){if(S0.fixed===1){openOpenEd(S0,sx,sy);return;}if(S0.fixed){signGo(S0);return;}const it=items.find(i=>i.uid===S0.uid);if(!it)return;const C=sgCfg(S0);sge.querySelector('.tt').textContent='안내판 설정 · '+C.k+' (#'+S0.uid+')';const bd=sge.querySelector('.bd');bd.innerHTML='';
  const set=(k,v)=>{pushUndo();sgSet(S0,{[k]:v});changed();openSignEd(S0);};
  const fld=(lab,inp)=>{const r=el('label','sgf');r.append(el('span',null,lab),inp);bd.append(r);};
  const tx=(k,v)=>{const e=el('input');e.value=v||'';e.onchange=()=>set(k,e.value.trim());return e;};
  fld('이름',tx('k',C.k));fld('영문',tx('e',C.e));
  const sa=el('select');const ACTN={cgk:'Congkak 게임 열기',seat:'자리에 앉기',map:'지도 보기'};let OPTS=[['books','소장각 책 보기 (시점 이동)'],['popup','화면 속 창 띄우기 (웹페이지)'],['url','링크 열기 (새 창)']];if(S0.act&&S0.act!=='books'&&!OPTS.some(q=>q[0]===S0.act)){OPTS=OPTS.filter(q=>q[0]!=='books');OPTS.unshift([S0.act,ACTN[S0.act]||'이 안내판 고유 기능']);}if(C.act&&!OPTS.some(q=>q[0]===C.act))OPTS.unshift([C.act,ACTN[C.act]||'이 안내판 고유 기능']);for(const[v,l]of OPTS){const o=el('option',null,l);o.value=v;if(C.act===v)o.selected=true;sa.append(o);}sa.onchange=()=>set('act',sa.value);fld('누르면',sa);
  if(C.act==='url'||C.act==='popup')fld(C.act==='popup'?'페이지 주소':'링크',tx('url',C.url));
  const hy=el('input');hy.type='number';hy.min=30;hy.max=260;hy.value=Math.round(C.y*100);hy.onchange=()=>{const v=Math.max(30,Math.min(260,Math.round(+hy.value)||Math.round(C.y*100)));set('y',v/100);};fld('높이 (cm)',hy);
  const bb=el('div','sgb'),r1=el('button',null,'↻ 45° 돌리기'),r2=el('button',null,'▶ 실행해 보기'),r3=el('button',null,'처음 설정으로');r1.onclick=()=>{pushUndo();sgSet(S0,{r:((C.r||0)+45)%360||null});changed();openSignEd(S0);};r2.onclick=()=>signGo(S0);r3.onclick=()=>{pushUndo();delete it.sg;delete it.sgr;if(it.sgs){delete it.sgs[S0.id];if(!Object.keys(it.sgs).length)delete it.sgs;}changed();openSignEd(S0);};bb.append(r1,r2,r3);bd.append(bb);
  {const cb=el('div','sgb'),c1=el('button',null,okCam(C.cam)?'📷 시점 다시 저장':'📷 지금 시점 저장'),c2=el('button',null,'저장한 시점 보기'),c3=el('button',null,'시점 지우기');
    c1.onclick=()=>{set('cam',curCam());toast('지금 보는 시점을 저장했어요 · 누르면 이 시점으로 이동한 뒤 동작해요');};c2.onclick=()=>{const c=C.cam;camTo(c.p[0],c.p[1],c.p[2],c.t[0],c.t[1],c.t[2],1);};c3.onclick=()=>set('cam',null);
    cb.append(c1);if(okCam(C.cam))cb.append(c2,c3);bd.append(cb);bd.append(el('div','nt',okCam(C.cam)?'저장한 시점이 있어요. 누르면 그 시점으로 이동한 뒤 동작해요'+(C.act==='books'?' (책 보기는 이 시점이 책장 보기 시점이 돼요).':'.'):'시점을 저장하지 않으면 '+(C.act==='books'?'책장 전체가 보이는 시점으로 자동 이동해요.':'지금 시점 그대로 동작해요.')));}
  const n_=el('div','nt','잠금 상태에서는 이 안내판을 누르면 위 동작이 실행돼요.');bd.append(n_);
  const was=!sge.hidden;sge.hidden=false;if(!was&&sx!=null)placeNear(sge,sx,sy);}
function openOpenEd(S0,sx,sy){const O=OPENP||{x:W/2,z:TL+.42,y:S0.y,r:0};sge.querySelector('.tt').textContent='OPEN 안내판 (복도)';const bd=sge.querySelector('.bd');bd.innerHTML='';
  const set=o=>{pushUndo();OPENP={...O,...o};changed();openOpenEd(S0);};
  const fld=(lab,inp)=>{const r=el('label','sgf');r.append(el('span',null,lab),inp);bd.append(r);};
  const hy=el('input');hy.type='number';hy.min=60;hy.max=250;hy.value=Math.round(O.y*100);hy.onchange=()=>{const v=Math.max(60,Math.min(250,Math.round(+hy.value)||232));set({y:v/100});};fld('높이 (cm)',hy);
  const bb=el('div','sgb'),r1=el('button',null,'↻ 45° 돌리기'),r2=el('button',null,'▶ 실행해 보기'),r3=el('button',null,'처음 자리로');r1.onclick=()=>set({r:((O.r||0)+45)%360});r2.onclick=()=>signGo(S0);r3.onclick=()=>{pushUndo();OPENP=OPENP&&OPENP.cam?{x:W/2,z:TL+.42,y:S0.y,r:0,cam:OPENP.cam}:null;changed();openOpenEd(S0);};bb.append(r1,r2,r3);bd.append(bb);
  {const cb=el('div','sgb'),c1=el('button',null,okCam(O.cam)?'📷 시점 다시 저장':'📷 지금 시점 저장'),c2=el('button',null,'저장한 시점 보기'),c3=el('button',null,'시점 지우기');
    c1.onclick=()=>{set({cam:curCam()});toast('시점을 저장했어요 · OPEN을 누르면 이 시점으로 이동한 뒤 문이 열려요');};c2.onclick=()=>{const c=O.cam;camTo(c.p[0],c.p[1],c.p[2],c.t[0],c.t[1],c.t[2],1);};c3.onclick=()=>{pushUndo();const o={...O};delete o.cam;OPENP=o;changed();openOpenEd(S0);};
    cb.append(c1);if(okCam(O.cam))cb.append(c2,c3);bd.append(cb);}
  bd.append(el('div','nt','잠금을 푼 상태에서 안내판을 끌면 복도 안에서 옮겨져요. 현관문이 닫혀 있고 복도에 있을 때만 보여요.'));
  const was=!sge.hidden;sge.hidden=false;if(!was&&sx!=null)placeNear(sge,sx,sy);}
// 잠금 풀린 상태: 소장각 책 크기·두께 바꾸기
const bke=mkPanel('bke',()=>{bke.hidden=true;hiBook(null);});
function hostOf(o){let r=o;while(r.parent&&r.parent!==furnRoot)r=r.parent;for(const[id,g]of objs)if(g===r)return items.find(i=>i.id===id);return null;}
function openBookEd(B,sx,sy){const it=hostOf(B.o);if(!it)return;const n=B.n,b=BKM[n],D=bkD(it,n);bke.querySelector('.tt').textContent=b.t;const bd=bke.querySelector('.bd');bd.innerHTML='';hiBook(n);
  const fld=(lab,inp)=>{const r=el('label','sgf');r.append(el('span',null,lab),inp);bd.append(r);};
  const num=(v,mn,mx,f)=>{const e=el('input');e.type='number';e.min=mn;e.max=mx;e.value=v;e.onchange=()=>{const x=Math.round(+e.value);if(!isFinite(x)||x<mn||x>mx){e.value=v;return;}pushUndo();f(x);rebuild(it);changed();openBookEd(B);};return e;};
  const sz=(i,x)=>{if(!it.bsz)it.bsz={};const c=(it.bsz[n]||[b.w,b.h]).slice();c[i]=x;if(c[0]===b.w&&c[1]===b.h)delete it.bsz[n];else it.bsz[n]=c;if(!Object.keys(it.bsz).length)delete it.bsz;};
  fld('가로 (mm)',num(Math.round(D.w*1000),40,400,x=>sz(0,x)));fld('세로 (mm)',num(Math.round(D.h*1000),40,450,x=>sz(1,x)));fld('두께 (mm)',num(Math.round(bkTh(it,n)*1000),1,80,x=>{if(!it.bth)it.bth={};if(x===10)delete it.bth[n];else it.bth[n]=x;}));
  {const e=el('input');e.placeholder='https://smartstore.naver.com/…';e.value=(it.bl&&it.bl[n])||'';e.onchange=()=>{const v=e.value.trim();if(v&&!/^https?:\/\//i.test(v)){toast('https://로 시작하는 주소를 넣어 주세요');return;}pushUndo();if(!it.bl)it.bl={};if(v)it.bl[n]=v;else delete it.bl[n];if(!Object.keys(it.bl).length)delete it.bl;changed();};fld('구매 링크',e);}
  {const e=el('select');for(const[v,l]of[['','—'],['book','Book'],['zine','Zine']]){const o=el('option',null,l);o.value=v;if((bkFmt(n)||'')===v)o.selected=true;e.append(o);}e.onchange=()=>{pushUndo();for(const x of items)if(x.bz){delete x.bz[n];if(!Object.keys(x.bz).length)delete x.bz;}if(e.value){if(!it.bz)it.bz={};it.bz[n]=e.value;}changed();if(!bki.hidden)openInfo(n);};fld('Book / Zine',e);}
  bd.append(el('div','nt',`웹사이트 기준 ${b.w} × ${b.h} mm, 두께 10mm`));const bb=el('div','sgb'),r1=el('button',null,'원래 크기로'),r2=el('button',null,'설명 보기');
  r1.onclick=()=>{pushUndo();if(it.bsz){delete it.bsz[n];if(!Object.keys(it.bsz).length)delete it.bsz;}if(it.bth)delete it.bth[n];rebuild(it);changed();openBookEd(B);};r2.onclick=()=>openInfo(n,sx,sy);bb.append(r1,r2);bd.append(bb);
  const was=!bke.hidden;bke.hidden=false;if(!was&&sx!=null)placeNear(bke,sx,sy);}
// 책별 스마트스토어 링크 (잠금 풀고 책을 눌러 넣음). SHOP_BASE를 정하면 링크가 없는 책은 기본 주소로 연결
function bkFmt(n){for(const it of items)if(it.bz&&it.bz[n])return it.bz[n];return '';}
const SHOP_BASE='';function buyUrl(n){for(const it of items)if(it.bl&&it.bl[n])return it.bl[n];return SHOP_BASE||'';}
// 화면 속의 화면: 웹페이지를 움직일 수 있는 창으로 띄우기 (리딩룸)
const pipBg=el('div');pipBg.id='pipBg';pipBg.hidden=true;document.body.append(pipBg);pipBg.addEventListener('pointerdown',e=>{e.stopPropagation();pipBg._d={x:e.clientX,y:e.clientY};});pipBg.addEventListener('pointerup',e=>{e.stopPropagation();const d=pipBg._d;pipBg._d=null;if(!d||Math.hypot(e.clientX-d.x,e.clientY-d.y)>8)return;/* v269: 게임 창 바깥 어두운 곳을 눌러도 빠져나감 */if(ACT.S)signExit();else closePip();});pipBg.addEventListener('wheel',e=>{e.stopPropagation();e.preventDefault();},{passive:false});
const pip=el('div');pip.id='pip';pip.hidden=true;pip.innerHTML='<div class="hd"><span class="tt"></span><button class="mx" title="크게/작게">⤢</button><button class="x" title="닫기 (Esc)">✕</button></div><iframe title="리딩룸" allow="fullscreen" referrerpolicy="strict-origin-when-cross-origin"></iframe><div class="ft" hidden><span></span><button class="cp">주소 복사</button></div>';document.body.append(pip);
pip.querySelector('.cp').onclick=()=>{const u=pip._u||'';(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast(L('주소를 복사했어요 · 브라우저 새 탭에 붙여 넣어 주세요','Link copied — paste it into a new browser tab')),()=>{prompt(L('주소를 복사해 주세요','Copy this link'),u);});};
pip.addEventListener('pointerdown',e=>e.stopPropagation());pip.querySelector('.x').onclick=()=>closePip();pip.querySelector('.mx').onclick=()=>pip.classList.toggle('big');
{const hd=pip.querySelector('.hd');let dr=null;hd.addEventListener('pointerdown',e=>{if(e.target.tagName==='BUTTON'||pip.classList.contains('big')||pip.classList.contains('cgk'))return;dr={x:e.clientX-pip.offsetLeft,y:e.clientY-pip.offsetTop};hd.setPointerCapture(e.pointerId);pip.classList.add('drag');});
  hd.addEventListener('pointermove',e=>{if(!dr)return;pip.style.left=Math.max(-pip.offsetWidth+80,Math.min(innerWidth-80,e.clientX-dr.x))+'px';pip.style.top=Math.max(0,Math.min(innerHeight-40,e.clientY-dr.y))+'px';});
  hd.addEventListener('pointerup',()=>{dr=null;pip.classList.remove('drag');});}
function embedUrl(u){const m=/^https?:\/\/(?:www\.)?instagram\.com\/([\w.]+)\/?$/i.exec(u||'');return m?`https://www.instagram.com/${m[1]}/embed/`:u;}
function openPip(url,title){if(/instagram\.com\/thainy\.pharmacy\/?$/i.test(url||'')){openThGrid(title);return;}const f=pip.querySelector('iframe');pip.querySelector('.tt').textContent=(title||'')+(/^@/.test(title||'')?'':L(' · 소장각',' · Sojanggak'));pip.querySelector('.cp').textContent=L('주소 복사','Copy link');if(/reading-room\.html/.test(url))url=url.split('#')[0]+(LANG==='en'?'#en':'#ko');pip._u=url;const ft=pip.querySelector('.ft');ft.hidden=!/^https?:/i.test(url);ft.querySelector('span').textContent=url;const src=embedUrl(url);if(f.dataset.u!==src){f.src=src;f.dataset.u=src;}
  {const cg=/congkak|saudagar/.test(url||'');pip.classList.toggle('cgk',cg);pipBg.hidden=!cg;window.CGKFZ=cg;tick.fz=0;}
  if(pip.hidden){const W=Math.min(innerWidth-24,1100),H=Math.min(innerHeight-90,760);pip.style.width=W+'px';pip.style.height=H+'px';pip.style.left=(innerWidth-W)/2+'px';pip.style.top=Math.max(50,(innerHeight-H)/2)+'px';}pip.hidden=false;}
function closePip(){pip.hidden=true;try{cgkRes.hidden=true;}catch(_){}pip.classList.remove('big');window.CGKON=false;window.CGKFZ=false;pipBg.hidden=true;try{cgkEnd();}catch(_){}resumeWalk();}
window.closeRR=closePip; // 리딩룸 안의 '소장각 홈페이지' 링크를 누르면 이 창을 닫음

