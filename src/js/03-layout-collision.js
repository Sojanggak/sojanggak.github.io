// ---------------- 배치 상태 ----------------
let items=[],nextId=1,selId=null;const objs=new Map();
const furnRoot=new THREE.Group();scene.add(furnRoot);
function defaultItems(){const a=[];for(let i=0;i<8;i++)a.push({type:'cab800',x:.2,z:BL+.45+.8*i,rot:90,y:0});a.push({type:'cab1200',x:W-.2,z:4.0,rot:-90,y:0});a.push({type:'sys000',x:W/2,z:8.95,rot:90,y:0},{type:'sys000',x:W/2,z:10.85,rot:90,y:0});a.push({type:'box3',x:W-.3,z:11.0,rot:0,y:0},{type:'box4',x:W-.3,z:11.5,rot:0,y:0},{type:'box5',x:W-.3,z:12.1,rot:0,y:0});return a;}
function addObj(it){seatClearSoon();if(!it.uid)it.uid=Math.max(0,...items.map(q=>q.uid||0))+1;
  /* v267: 보관 공간을 접어 두면 그 안의 가구는 만들지 않고 빈 자리표만 둠(화면·CPU 절약) */if(!STOREON&&isStoreX(it.x)){const g=new THREE.Group();g.userData.fid=it.id;g.userData.lazy=1;furnRoot.add(g);objs.set(it.id,g);g.position.set(it.x,it.y||0,it.z);g.rotation.y=it.rot*Math.PI/180;return;}
  const g=build(types[it.type],dimsOf(it),it);if(!INST_SKIP.has(it.type))instify(g);g.userData.fid=it.id;g.traverse(o=>{if(o.isMesh)o.userData.fid=it.id;else if(o.isLine||o.isPoints)o.raycast=()=>{};});if(it.lum&&it.lum!==1)g.traverse(o=>{if(o.isLight)o.intensity*=it.lum;else if(o.userData&&o.userData.glow&&o.material)o.material.opacity=Math.min(1,o.material.opacity*it.lum);});furnRoot.add(g);objs.set(it.id,g);sync(it);} /* v233: 가구 속 선(악기 줄 등)은 클릭에 걸리지 않게 — 선은 1m 둘레까지 잡혀서 #280 위 물건과 막대 조명을 가로막았음 */
/* v251: 앉은 사람의 몸통이 책상·테이블 상판에 걸리면 그만큼 뒤로 물러 앉힘 (데이터는 그대로, 화면에서만) */
/* v263: 책상 위 손이 노트북·물건을 뚫지 않게 — 손 아래 가장 높은 면을 찾아 손목을 올림 */
const HLIFT=new WeakMap();
function handLift(){try{const bb=new THREE.Box3();for(const p of items){const T=types[p.type];if(!T||T.kind!=='person'||!SITP.has(p.pose))continue;const g=objs.get(p.id);if(!g)continue;g.updateMatrixWorld(true);const LF=Object.assign({},HLIFT.get(p)||{});let ch=false;
  g.traverse(o=>{if(!o.userData||!o.userData.hand||o.userData.sx==null)return;bb.setFromObject(o);const cx=(bb.min.x+bb.max.x)/2,cz=(bb.min.z+bb.max.z)/2,r=.03,C=[[cx-r,cz-r],[cx+r,cz-r],[cx+r,cz+r],[cx-r,cz+r]];const t=topUnder(cx,cz,new Set([p.id]),bb.max.y+.25,C);if(!t||!t.sup)return;const need=t.y+.003-bb.min.y;if(need>.004&&need<.25){LF[o.userData.sx]=(LF[o.userData.sx]||0)+need;ch=true;}});
  if(ch){HLIFT.set(p,LF);rebuild(p);}}}catch(e){console.warn('handLift',e);}}
let _scT=0;function seatClearSoon(){clearTimeout(_scT);_scT=setTimeout(seatClear,60);}
function seatClear(){try{const bb=new THREE.Box3(),tmp=new THREE.Box3();for(const p of items){const T=types[p.type];if(!T||T.kind!=='person'||!SITP.has(p.pose))continue;const g=objs.get(p.id);if(!g)continue;
  if(g.userData.sc){g.position.x+=g.userData.sc[0];g.position.z+=g.userData.sc[1];g.userData.sc=null;}g.updateMatrixWorld(true);const tor=new THREE.Box3();g.traverse(o=>{if(o.isMesh&&o.geometry.type==='LatheGeometry'){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();tor.union(tmp.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld));}});if(tor.isEmpty())continue;
  const a=g.rotation.y,fx=Math.sin(a),fz=Math.cos(a),ax=Math.abs(fx)>Math.abs(fz);let pen=0;
  for(const q of items){if(q===p)continue;const K=types[q.type]&&types[q.type].kind;if(!K||K==='person'||K==='dog'||/chair|stool|sofa|bench/.test(K))continue;if(Math.hypot(q.x-p.x,q.z-p.z)>2)continue;const og=objs.get(q.id);if(!og)continue;og.updateMatrixWorld(true);
    og.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.visible)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);if(bb.max.y-bb.min.y>.12||bb.min.y<tor.min.y+.15||bb.min.y>tor.max.y-.1)return;if(!bb.intersectsBox(tor))return;
      const d=ax?(fx>0?tor.max.x-bb.min.x:bb.max.x-tor.min.x):(fz>0?tor.max.z-bb.min.z:bb.max.z-tor.min.z);const side=ax?Math.min(tor.max.z,bb.max.z)-Math.max(tor.min.z,bb.min.z):Math.min(tor.max.x,bb.max.x)-Math.max(tor.min.x,bb.min.x);if(side>.04&&d>0&&d<.25)pen=Math.max(pen,d);});}
  if(pen>0){const k=Math.min(.16,pen+.02),sx=fx*k,sz=fz*k;g.position.x-=sx;g.position.z-=sz;g.userData.sc=[sx,sz];}}}catch(e){console.warn('seatClear',e);}clearTimeout(handLift.t);handLift.t=setTimeout(handLift,120);}
function rebuild(it){const o=objs.get(it.id);if(o)furnRoot.remove(o);objs.delete(it.id);addObj(it);if(types[it.type]&&types[it.type].kind==='screen')projRefresh();}
function sync(it){const g=objs.get(it.id);if(!g)return;if(g.userData.lazy?!isStoreX(it.x)||STOREON:(!STOREON&&isStoreX(it.x)&&it.id!==selId)){rebuild(it);return;}g.position.set(it.x,it.y||0,it.z);g.rotation.y=it.rot*Math.PI/180;if(it.id===selId)updateSel();if(types[it.type]&&types[it.type].kind==='screen')projRefresh();}
let PRJ_T=0;function projRefresh(){clearTimeout(PRJ_T);PRJ_T=setTimeout(()=>{for(const p of items)if(p.on&&types[p.type].kind==='projector')rebuild(p);},30);}
function setItems(list){for(const g of objs.values())furnRoot.remove(g);objs.clear();items=[];nextId=1;
  for(const r of list){if(!r||!types[r.type])continue;const it={id:nextId++,type:r.type,x:+r.x||0,z:+r.z||0,rot:+r.rot||0,y:clampN(r.y||0,0,H)};
    if(r.uid&&+r.uid>0&&!items.some(q=>q.uid===Math.round(+r.uid)))it.uid=Math.round(+r.uid);if(Array.isArray(r.cities))it.cities=r.cities.filter(c=>c&&isFinite(+c.lo)&&isFinite(+c.la)).slice(0,120).map(c=>({n:String(c.n||'').slice(0,30),...(c.e?{e:String(c.e).slice(0,30)}:{}),...(c.w?{w:String(c.w).slice(0,400)}:{}),...(c.we?{we:String(c.we).slice(0,400)}:{}),lo:+c.lo,la:+c.la}));if(r.bkc&&typeof r.bkc==='object'){const o={};for(const k in r.bkc)if(/^\d{1,3}$/.test(k)&&/^[A-Z]{2,3}$/.test(String(r.bkc[k])))o[k]=String(r.bkc[k]);it.bkc=o;}if(r.col&&['white','ivory','black'].includes(r.col))it.col=r.col;
    for(const k of['w','d','h'])if(r[k])it[k]=clampN(r[k],k==='h'?.02:.05,k==='h'?2.7:4);if(r.perf)it.perf=true;if(r.open)it.open=true;if(r.n>1)it.n=Math.min(20,Math.round(r.n));if(r.noPart||r.noL)it.noL=true;if(r.pipe)it.pipe=true;if(r.fillL)it.fillL=true;if(r.fillR)it.fillR=true;if(+r.lum>=.1&&+r.lum<=4)it.lum=+r.lum;if(typeof r.lbl==='string')it.lbl=r.lbl.slice(0,80);if(typeof r.url==='string'&&/^https?:\/\//.test(r.url))it.url=r.url.slice(0,500);if(typeof r.src==='string')it.src=r.src.slice(0,500);if(typeof r.ttl==='string')it.ttl=r.ttl.slice(0,80);if(typeof r.cap==='string')it.cap=r.cap.slice(0,160);if(typeof r.fc==='string'&&/^#[0-9a-f]{6}$/i.test(r.fc))it.fc=r.fc;if(r.cam&&Array.isArray(r.cam.p)&&Array.isArray(r.cam.t)&&r.cam.p.length===3&&r.cam.t.length===3&&r.cam.p.concat(r.cam.t).every(v=>isFinite(+v)))it.cam={p:r.cam.p.map(Number),t:r.cam.t.map(Number)};if(r.pd!=null&&isFinite(+r.pd))it.pd=Math.max(-.1,Math.min(.55,Math.round(+r.pd*20)/20));if(r.noDr)it.noDr=true;if(+r.spread>=.3&&+r.spread<=1.6)it.spread=+r.spread;if(Array.isArray(r.coats))it.coats=r.coats.filter(v=>[1,4,6].includes(v));if(r.rowAl&&typeof r.rowAl==='object'){const o={};for(const k in r.rowAl)if(/^[fb]\d\|[cf]\|\d$/.test(k)&&(r.rowAl[k]==='l'||r.rowAl[k]==='r'))o[k]=r.rowAl[k];if(Object.keys(o).length)it.rowAl=o;}for(const q of['noDrK','drDoorK','cbTilt'])if(Array.isArray(r[q])&&r[q].length)it[q]=r[q].filter(v=>typeof v==='string'&&/^[fb]\d(:\d)?$/.test(v));if(Array.isArray(r.drDoor)&&r.drDoor.length)it.drDoor=r.drDoor.filter(v=>Number.isInteger(v)&&v>=0&&v<8);if(Array.isArray(r.noDrJ)&&r.noDrJ.length)it.noDrJ=r.noDrJ.filter(v=>Number.isInteger(v)&&v>=0&&v<8);if(r.stand)it.stand=true;if(Array.isArray(r.stat))it.stat=r.stat.filter(v=>STATK.includes(v)).slice(0,10);if([0,1,2].includes(+r.lv))it.lv=+r.lv;if(+r.sgr>0&&+r.sgr<360&&r.sgr%45===0)it.sgr=+r.sgr;if(r.sg&&typeof r.sg==='object')it.sg=Object.assign({},r.sg);if(r.sgs&&typeof r.sgs==='object')it.sgs=JSON.parse(JSON.stringify(r.sgs));if(r.bl&&typeof r.bl==='object')it.bl=Object.assign({},r.bl);if(r.bz&&typeof r.bz==='object'){const z={};for(const k in r.bz)if(r.bz[k]==='book'||r.bz[k]==='zine')z[k]=r.bz[k];if(Object.keys(z).length)it.bz=z;}if(r.bsz&&typeof r.bsz==='object')it.bsz=JSON.parse(JSON.stringify(r.bsz));if(r.cfg&&typeof r.cfg==='object')it.cfg=JSON.parse(JSON.stringify(r.cfg));if(r.cb&&typeof r.cb==='object')it.cb=JSON.parse(JSON.stringify(r.cb));if(r.bth&&typeof r.bth==='object')it.bth=Object.assign({},r.bth);if(+r.sc>=.3&&+r.sc<1)it.sc=+r.sc;if([0,1,2].includes(+r.ct))it.ct=+r.ct;if([2,3,4].includes(+r.fold))it.fold=+r.fold;if(r.shD===.2||r.shD===.3)it.shD=r.shD;if(r.fs!=null&&[1,2,3,4].includes(+r.fs))it.fs=+r.fs;if(r.folded)it.folded=true;if(r.mh!=null&&isFinite(r.mh))it.mh=clampN(r.mh,0,H);if(r.grp)it.grp=Math.round(+r.grp)||undefined;if(r.full)it.full=true;if(r.roam===0)it.roam=false;if(r.pose)it.pose=String(r.pose).slice(0,10);if(r.sh!=null&&isFinite(r.sh))it.sh=clampN(r.sh,.2,1.1);if(r.noPart||r.noR)it.noR=true;items.push(it);addObj(it);}
  select(null);}

// ---------------- 충돌 · 쌓기 ----------------
function cornersD(dm,x,z,rot){const a=rot*Math.PI/180,c=Math.cos(a),s=Math.sin(a),hw=dm.w/2,hd=dm.d/2;return[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([lx,lz])=>[x+lx*c+lz*s,z-lx*s+lz*c]);}
// 의자는 테이블 상판 아래로 들어갈 수 있음 — 테이블 다리(바닥 쪽 기둥·발·가로대)에만 걸림
const CHAIRK=new Set(['chair','shellchair','stool','taskchair','armchair','rocker']),TABLEK=new Set(['desk','quattro','folddesk','motiondesk']);
function legsLocal(kind,dm){const{w,d}=dm,R=[];const sq=(x,z,a,b)=>R.push([x,z,a,b]);
  if(kind==='desk'){for(const sx of[-1,1])for(const sz of[-1,1])sq(sx*(w/2-.04),sz*(d/2-.04),.04,.04);}
  else if(kind==='quattro'){const ix=w/2-.055,iz=d/2-.05;for(const sx of[-1,1])for(const sz of[-1,1])sq(sx*ix,sz*iz,.056,.056);}
  else if(kind==='folddesk'){if(d<.2||dm.stand)return null;const lx=w/2-.03,zf=d/2-.04,zb=-d/2+.05;for(const sx of[-1,1]){sq(sx*lx,(zf+zb)/2,.03,zf-zb+.03);}sq(0,zb,2*lx,.03);}
  else if(kind==='motiondesk'){const tw=w,lx=Math.max(.1,tw/2-.13-.03);for(const sx of[-1,1])sq(sx*lx,0,.08,Math.max(.3,d-.1));}
  else return null;return R;}
function mkBox(dm,x,z,rot,y,kind,clr){const B={C:cornersD(dm,x,z,rot),y0:y,y1:y+dm.h,kind,clr:clr||0};
  if(TABLEK.has(kind)&&y<.01){const L=legsLocal(kind,dm);if(L){const a=rot*Math.PI/180,c=Math.cos(a),s_=Math.sin(a);B.legs=L.map(([lx,lz,lw,ld])=>cornersD({w:lw,d:ld},x+lx*c+lz*s_,z-lx*s_+lz*c,rot));}}if(kind==='archfold'&&dm.fs!=null)B.parts=archParts(dm.fs,x,z,rot);return B;}
// 병풍 파티션: 판·받침 하나하나의 바닥 자리(얇은 사각형들) — 바깥 사각형 대신 이걸로 부딪힘 판정
function archParts(fs,x,z,rot){const L=archLayout(fs),a=rot*Math.PI/180,c=Math.cos(a),s_=Math.sin(a),W_=(lx,lz)=>[x+lx*c+lz*s_,z-lx*s_+lz*c],out=[];
  const rect=(px,pz,ang,len,th)=>{const dx=Math.cos(ang),dz=-Math.sin(ang),nx=-dz*th/2,nz=dx*th/2,ex=px+dx*len,ez=pz+dz*len;return[W_(px+nx,pz+nz),W_(ex+nx,ez+nz),W_(ex-nx,ez-nz),W_(px-nx,pz-nz)];};
  for(const sg of L.segs)out.push(rect(sg.x,sg.z,sg.a,ARCH.P,ARCH.t));
  return out;}
const polysOf=B=>B.parts||[B.C];
function ovB(A,B){if(!A.parts&&!B.parts)return overlap(A.C,B.C);if(!overlap(A.C,B.C))return false;for(const p of polysOf(A))for(const q of polysOf(B))if(overlap(p,q))return true;return false;}
const boxOf=it=>mkBox(dimsOf(it),it.x,it.z,it.rot,it.y||0,types[it.type].kind,clrOf(it.type,dimsOf(it)));
function aabb(cs){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of cs){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);}return{x0,x1,z0,z1};}
function overlap(A,B){for(const P of[A,B])for(let i=0;i<4;i++){const p=P[i],q=P[(i+1)%4],ax=q[1]-p[1],az=p[0]-q[0];let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const v of A){const d=v[0]*ax+v[1]*az;a0=Math.min(a0,d);a1=Math.max(a1,d);}for(const v of B){const d=v[0]*ax+v[1]*az;b0=Math.min(b0,d);b1=Math.max(b1,d);}const L=Math.hypot(ax,az)*1e-3;if(a1<=b0+L||b1<=a0+L)return false;}return true;}
function inPoly(px,pz,P){let s=0;for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],c=(b[0]-a[0])*(pz-a[1])-(b[1]-a[1])*(px-a[0]);if(Math.abs(c)>1e-9){const sg=Math.sign(c);if(!s)s=sg;else if(sg!==s)return false;}}return true;}
const OBST=[[[W-PD,PZ-PW/2],[W,PZ-PW/2],[W,PZ+PW/2],[W-PD,PZ+PW/2]],
  [[0,BL-PT],[PX2+.05,BL-PT],[PX2+.05,BL+PT],[0,BL+PT]],      // 내창 (문 왼쪽)
  [[PXR-.04,BL-PT],[W,BL-PT],[W,BL+PT],[PXR-.04,BL+PT]]];       // 내창 문틀 + 문 오른쪽 벽(35)
if(RECESS>0)OBST.push([[W-RECESS,PZ],[W,PZ],[W,TL],[W-RECESS,TL]]);
const inNeedX=x=>false;
// 중간 기둥(#153 서랍장 옆): 위치·폭·깊이를 실측에 맞춰 조정 (배치와 함께 저장)
function sysHostAt(b){for(const h of items){if(h===b||types[h.type].kind!=='system000'||isStoreX(h.x))continue;const dm=dimsOf(h),a=h.rot*Math.PI/180,dx=b.x-h.x,dz=b.z-h.z,lx=Math.cos(a)*dx-Math.sin(a)*dz,lz=Math.sin(a)*dx+Math.cos(a)*dz;if(Math.abs(lx)<dm.w/2&&Math.abs(lz)<dm.d/2&&(b.y||0)>.05)return h;}return null;}
function setPillar(z,w,d){PZ=z;PW=w;PD=d;pilM.scale.set(PD/PILLAR0.d,1,PW/PILLAR0.w);pilM.position.set(W-PD/2,H/2,PZ);pilB.scale.set((PD+.012)/(PILLAR0.d+.012),1,(PW+.024)/(PILLAR0.w+.024));pilB.position.set(W-PD/2-.006,.05,PZ);
  try{const o=OBST[0];o[0][0]=W-PD;o[0][1]=PZ-PW/2;o[1][1]=PZ-PW/2;o[2][1]=PZ+PW/2;o[3][0]=W-PD;o[3][1]=PZ+PW/2;}catch(_){}}
function pillarPanel(){const box=$('pilP');if(!box)return;box.innerHTML='';const g=el('div');g.style.cssText='display:grid;grid-template-columns:auto 1fr auto;gap:4px 6px;align-items:center;font-size:11.5px';
  const row=(lab,val,f,step)=>{const e=el('input');e.type='number';e.step=1;e.value=Math.round(val*100);e.style.cssText='width:100%;font-size:12px';const bb=el('div');bb.style.cssText='display:flex;gap:3px';
    const go=v=>{if(!isFinite(v))return;pushUndo();f(v/100);changed();pillarPanel();};e.onchange=()=>go(Math.round(+e.value));for(const dv of[-step,step]){const b=el('button','b',(dv>0?'+':'−')+step);b.style.cssText='padding:2px 6px;font-size:11px';b.onclick=()=>go(Math.round(val*100)+dv);bb.append(b);}g.append(el('span',null,lab),e,bb);};
  row('현관 벽→기둥 앞면',TL-(PZ+PW/2),v=>setPillar(TL-v-PW/2,PW,PD),5);row('폭 (cm)',PW,v=>setPillar(PZ,Math.max(.1,v),PD),1);row('깊이 (cm)',PD,v=>setPillar(PZ,PW,Math.max(.05,v)),1);
  const r=el('button','b','처음 치수로');r.style.marginTop='6px';r.onclick=()=>{pushUndo();setPillar(PILLAR0.z,PILLAR0.w,PILLAR0.d);changed();pillarPanel();};box.append(g,r,el('div','nt','오른쪽 벽의 기둥이에요. 걷기·가구 부딪힘도 함께 바뀌어요.'));}
function clampBox(dm,x,z,rot,zone){const b=aabb(cornersD(dm,x,z,rot)),st=zone?zone==='store':isStoreX(x),nd=st&&inNeedX(x),Z=nd?NEED:ST,X0=st?Z.x0:0,X1=st?Z.x1:W,Z0=st?Z.z0:ZMIN,Z1=st?Z.z1:TL;let dx=0,dz=0;if(b.x0<X0)dx=X0-b.x0;if(b.x1>X1)dx=X1-b.x1;if(b.z0<Z0)dz=Z0-b.z0;if(b.z1>Z1)dz=Z1-b.z1;return[x+dx,z+dz];}
const inRect=(b,Z)=>b.x0>=Z.x0-1e-6&&b.x1<=Z.x1+1e-6&&b.z0>=Z.z0-1e-6&&b.z1<=Z.z1+1e-6;
// 싱크대: 왼쪽 벽에 등을 붙이고(앞면 +x), 수도 구멍이 싱크대 아래(양 끝 10cm 안쪽)에 있어야 함
function sinkBoxOK(B,b){b=b||aabb(B.C);const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;return b.x0>-1e-6&&b.x0<.01&&B.C[0][0]<cx-.01&&B.C[0][1]>cz+.01&&b.z0<=SINK_Z-.1+1e-6&&b.z1>=SINK_Z+.1-1e-6;}
function sinkOK(sk){return true;}
function lockSink(sk){const d=dimsOf(sk),m=Math.max(.05,d.w/2-.1),z=Math.min(SINK_Z+m,Math.max(SINK_Z-m,isStoreX(sk.x)?SINK_Z:sk.z));sk.x=d.d/2;sk.z=+z.toFixed(3);sk.rot=90;sk.y=0;sync(sk);}
function blockedB(B,ex){const b=aabb(B.C),st=isStoreX((b.x0+b.x1)/2);if(st){if(CEIL.has(B.kind)||!(inRect(b,ST)||inRect(b,NEED))||B.y1>H+1e-6)return true;}
  else{if(b.x0<-1e-6||b.x1>W+1e-6||b.z0<ZMIN-1e-6||b.z1>TL+1e-6||B.y1>(b.z1<BL?HB:H)+1e-6)return true;
  if(PIPEON&&B.kind!=='sink'&&B.y0<.09&&b.x0<PIPE-1e-6&&b.z1>PIPEZ-.02)return true; // 왼쪽 벽 밑 수도 라인 (현관 벽~수도 구멍)
   // 싱크대는 수도 구멍 위에서만
  for(const o of OBST)if(polysOf(B).some(p=>overlap(p,o)))return true;
  if(SINKIN&&B.kind!=='sink'&&B.y0<.13&&overlap(B.C,SINKZ))return true;
  for(const f of WALLFIX)if(B.y1>f.y0+.005&&B.y0<f.y1-.005&&overlap(B.C,[[W-f.d,f.z0],[W,f.z0],[W,f.z1],[W-f.d,f.z1]]))return true;}
  for(const it of items){if(ex.has(it.id))continue;const O=boxOf(it);if(CEIL.has(B.kind)||CEIL.has(O.kind))continue;if(B.kind==='person'||O.kind==='person'||O.kind==='dog')continue;if(B.kind==='desklamp'||O.kind==='desklamp')continue;/* 클램프 조명은 책상 위 물건 위로 지나가므로 부딪힘 없음 */if(O.kind==='rack'&&!HOSTS.has(B.kind)&&B.y0<.01&&B.y1<=O.clr+.005&&inRackW(B,O))continue;if(B.kind==='rack'&&!HOSTS.has(O.kind)&&O.y0<.01&&O.y1<=B.clr+.005&&inRackW(O,B))continue;if(HOSTS.has(O.kind)&&!HOSTS.has(B.kind)&&B.y0>Math.max(.01,O.y0-.005)&&inPoly(...ctrOf(B.C),O.C))continue;if(HOSTS.has(B.kind)&&!HOSTS.has(O.kind)&&O.y0>Math.max(.01,B.y0-.005)&&inPoly(...ctrOf(O.C),B.C))continue;if(O.y1<=B.y0+.005||B.y1<=O.y0+.005)continue;
    if(CHAIRK.has(B.kind)||CHAIRK.has(O.kind)){const ch=CHAIRK.has(B.kind)?B:O,tb=ch===B?O:B;
      if(tb.legs){if(!overlap(ch.C,tb.C))continue;if(tb.legs.some(L=>overlap(ch.C,L)))return true;continue;}
      if(tb.y0>=.6&&ch.y0<.01)continue;} // 테이블 위에 놓인 물건과는 부딪히지 않음
    if(ovB(B,O))return true;}return false;}
const ctrOf=P=>[(P[0][0]+P[2][0])/2,(P[0][1]+P[2][1])/2];
// 렉 기둥 사이(안쪽 폭) 안에 들어오면 렉 아래로 앞뒤 출입 가능
function inRackW(G,R){const ax=R.C[1][0]-R.C[0][0],az=R.C[1][1]-R.C[0][1],L=Math.hypot(ax,az),ux=ax/L,uz=az/L,c=ctrOf(R.C);return G.C.every(q=>Math.abs((q[0]-c[0])*ux+(q[1]-c[1])*uz)<=L/2-.03+.002);}
// it 위에 (직간접으로) 얹힌 가구들
function stackOf(it){const out=[];if(HOSTS.has(types[it.type].kind)){const S=boxOf(it);for(const j of items){const jk=types[j.type].kind;if(j!==it&&!CEIL.has(jk)&&!HOSTS.has(jk)&&(j.y||0)>Math.max(.01,S.y0-.005)&&(j.y||0)<S.y1+.005&&inPoly(j.x,j.z,S.C))out.push(j);}}const walk=s=>{const S=boxOf(s);for(const j of items){if(j===it||j===s||out.includes(j)||CEIL.has(types[j.type].kind))continue;if(Math.abs((j.y||0)-S.y1)<.01&&inPoly(j.x,j.z,S.C)){out.push(j);walk(j);}}};walk(it);for(const j of out.slice())walk(j);return out;}
// (px,pz) 아래에서 maxY 이하인 가장 높은 윗면
function hostSlots(hs){const T=types[hs.type],dm=dimsOf(hs),out=[];
  if(T.kind==='system000'){const P=sysP(T,dm,hs);for(const s_ of P.sides){const a0=P.pz+s_*.02;for(let j=0;j<P.nb;j++){const cx=P.cx(j);secShelves(T,P,s_,j,hs).forEach(({k,y:sy,t})=>{const a1=a0+s_*shAt(P,k,hs,j);if(t==='flat')out.push({x0:cx-P.bw/2,x1:cx+P.bw/2,z0:Math.min(a0,a1),z1:Math.max(a0,a1),y:sy});});}}}
  else if(T.kind==='rack'){const{w,d,h}=dm,L=rackS(T,h);for(const y of(hs.full?[L[L.length-1]]:L))out.push({x0:-w/2+.03,x1:w/2-.03,z0:-d/2+.03,z1:d/2-.03,y,overZ:true});}
  else if(T.kind==='greenshelf'){const{w,d}=dm;for(const y of[.058,.288,.518])out.push({x0:-.215,x1:.215,z0:-d/2+.005,z1:d/2-.005,y,overZ:true,top:.2});out.push({x0:-w/2+.045,x1:w/2-.045,z0:-d/2+.005,z1:d/2-.005,y:.738,overZ:true});}
  else if(T.kind==='wallshelf'){const{w,d}=dm;for(const y of wsLv(dm.h))out.push({x0:-w/2+.01,x1:w/2-.01,z0:-d/2+.03,z1:d/2,y:y+.012,overZ:true});}
  else if(T.kind==='steelrack'){const{w,d,h}=dm,r=.011,L=rackLv(h);for(const[x0,x1]of[[-w/2+.015+r,-r],[r,w/2-.015-r]])for(const y of[L.lb,L.gm,h])out.push({x0,x1,z0:-d/2+.015,z1:d/2-.015,y,overZ:true});}
  else if(T.kind==='cabinet'||T.kind==='cabopen'){const{w,d,h}=dm,t=.018;let y0,y1;if(T.kind==='cabinet'){y0=Math.min(.07,h*.15);y1=h-t;}else{const sp=Math.min(T.gap!=null?T.gap:.25,h-.25);y0=Math.min(.05,h*.06);y1=h-t-sp;out.push({x0:-w/2+t,x1:w/2-t,z0:-d/2+.03,z1:d/2-.02,y:y1+t,top:h-t-y1-t});}
    const n=Math.max(1,Math.round(T.cols||2)),mid=(y0+y1)/2,secs=n===3?[[-w/2+t,-w/2+2*w/3-t/2],[-w/2+2*w/3+t/2,w/2-t]]:[[-w/2+t,w/2-t]];
    for(const[a,b]of secs){out.push({x0:a,x1:b,z0:-d/2+.03,z1:d/2-.035,y:y0+t,top:mid-.008-y0-t});out.push({x0:a,x1:b,z0:-d/2+.03,z1:d/2-.035,y:mid+.008,top:y1-mid-.008});}
    out.push({x0:-w/2,x1:w/2,z0:-d/2,z1:d/2,y:h,loose:true});}
  else if(T.kind==='lacquer'){const{w,d,h}=dm,t=.017;out.push({x0:-w/2+t,x1:w/2-t,z0:-d/2+t,z1:d/2-t,y:.05,top:hs.open?9:h-.07-.05});if(!hs.open)out.push({x0:-w/2,x1:w/2,z0:-d/2,z1:d/2,y:h,loose:true});}
  return out;}
function hostSurface(hs,px,pz,maxY,C){const a=hs.rot*Math.PI/180,c=Math.cos(a),sn=Math.sin(a),loc=(qx,qz)=>{const dx=qx-hs.x,dz=qz-hs.z;return[dx*c-dz*sn,dx*sn+dz*c];},[lx,lz]=loc(px,pz),y0=hs.y||0,e=.005;let best=null;
  for(const S of hostSlots(hs)){if(lx<S.x0-e||lx>S.x1+e||lz<S.z0-e||lz>S.z1+e)continue;
    if(C&&!S.loose&&!C.every(([qx,qz])=>{const[u,v]=loc(qx,qz);return u>=S.x0-e&&u<=S.x1+e&&(S.overZ||(v>=S.z0-e&&v<=S.z1+e));}))continue;
    const yy=y0+S.y;if(S.top!=null&&HS_H>S.top+.003)continue;if(yy<=maxY+e&&(best==null||yy>best))best=yy;}
  return best;}
function topUnder(px,pz,ex,maxY,C){let y=0,sup=null;for(const j of items){if(ex.has(j.id)||CEIL.has(types[j.type].kind)||types[j.type].kind==='person'||types[j.type].kind==='dog')continue;if(HOSTS.has(types[j.type].kind)){const hy=hostSurface(j,px,pz,maxY,C);if(hy!=null&&hy>y){y=hy;sup=j;}continue;}const J=boxOf(j);if(J.y1>maxY+.005)continue;if(inPoly(px,pz,J.C)&&J.y1>y){y=J.y1;sup=j;}}return{y,sup};}
const NUMT={};function numTex(n){if(NUMT[n])return NUMT[n];const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='rgba(30,30,30,.9)';x.textAlign='center';x.textBaseline='middle';x.font='bold 200px sans-serif';x.fillText(n,128,136);return NUMT[n]=new THREE.CanvasTexture(c);}
const BCOL={white:'#f5f5f2',ivory:'#efe7d2',black:'#262626'};
// 연결판: 가운데가 비어 있어도 판 아래에 걸친 렉·가구 윗면(가장 높은 것)에 올라감 → 렉 사이를 다리처럼 잇기
function supTop(it,px,pz,ex,maxY,rot){HS_H=dimsOf(it).h;if(types[it.type].kind!=='board')return topUnder(px,pz,ex,maxY,cornersD(dimsOf(it),px,pz,rot==null?it.rot:rot));
  const C=cornersD(dimsOf(it),px,pz,rot==null?it.rot:rot);let y=0,sup=null;for(const j of items){const k=types[j.type].kind;if(ex.has(j.id)||CEIL.has(k)||k==='person'||k==='dog')continue;const J=boxOf(j);if(J.y1>maxY+.005)continue;if(overlap(C,J.C)&&J.y1>y){y=J.y1;sup=j;}}return{y,sup};}
function supportOf(it){if(types[it.type].kind==='board'&&(it.y||0)>.005){const t=supTop(it,it.x,it.z,new Set([it.id,...stackOf(it).map(s=>s.id)]),it.y);return Math.abs(t.y-it.y)<.01?t.sup:null;}if((it.y||0)<.005||CEIL.has(types[it.type].kind)||FLOATK.has(types[it.type].kind))return null;const t=topUnder(it.x,it.z,new Set([it.id,...stackOf(it).map(s=>s.id)]),it.y);return Math.abs(t.y-it.y)<.01?t.sup:null;}
// 가구와 그 위에 쌓인 가구를 함께 옮기기/돌리기
function moveGroup(it,nx,nz,ny,rotDelta){
  if(FLOATK.has(types[it.type].kind))ny=it.mh!=null?it.mh:(it.y||0);
  const st=stackOf(it),ex=new Set([it.id,...st.map(s=>s.id)]),dy=ny-(it.y||0),a=(rotDelta||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  const plan=[it,...st].map(j=>{const rx=j.x-it.x,rz=j.z-it.z;return{j,x:nx+rx*c+rz*s,z:nz-rx*s+rz*c,y:(j.y||0)+dy,rot:j.rot+(rotDelta||0)};});
  for(const p of plan)if(blockedB(mkBox(dimsOf(p.j),p.x,p.z,p.rot,p.y,types[p.j.type].kind,clrOf(p.j.type,dimsOf(p.j))),ex))return false;
  for(const p of plan){p.j.x=p.x;p.j.z=p.z;p.j.y=p.y;p.j.rot=p.rot;sync(p.j);}return true;}
// 이동 경로에 얇은 병풍 판이 끼는지: 처음 닿는 비율(0~1) — 움직이는 쪽이 병풍이면 모든 가구, 아니면 병풍만 검사
function sweepThin(it,x,z){const mv=[it,...stackOf(it)],ids=new Set(mv.map(j=>j.id)),meArch=mv.some(j=>types[j.type].kind==='archfold');
  const obs=items.filter(o=>!ids.has(o.id)&&!CEIL.has(types[o.type].kind)&&(meArch||types[o.type].kind==='archfold')&&!['person','dog'].includes(types[o.type].kind)).map(o=>boxOf(o));if(!obs.length)return 1;
  const dx=x-it.x,dz=z-it.z,L=Math.hypot(dx,dz),n=Math.ceil(L/.012);if(n<2)return 1;
  const dms=mv.map(j=>[j,dimsOf(j),types[j.type].kind,clrOf(j.type,dimsOf(j))]);
  for(let k=1;k<=n;k++){const f=k/n;for(const[j,dm,kd,cl]of dms){const B=mkBox(dm,j.x+dx*f,j.z+dz*f,j.rot,j.y||0,kd,cl),bb=aabb(B.C);
      for(const O of obs){if(O.y1<=B.y0+.005||B.y1<=O.y0+.005)continue;const ob=aabb(O.C);if(ob.x1<bb.x0||bb.x1<ob.x0||ob.z1<bb.z0||bb.z1<ob.z0)continue;if(ovB(B,O))return(k-1)/n;}}}
  return 1;}
// 일반 드래그: 지금 높이 유지, 받침 밖으로는 못 나감
function tryMove(it,x,z){const dm=dimsOf(it);[x,z]=clampBox(dm,x,z,it.rot,CEIL.has(types[it.type].kind)?'room':undefined);
  // 칸막이 벽도 보관 공간처럼 넘어갈 수 있음: 벽에 걸치면 커서가 있는 쪽 벽면에 붙여 놓기
  if(!isStoreX(x)&&!CEIL.has(types[it.type].kind)){const bb=aabb(cornersD(dm,x,z,it.rot));if(bb.z0<BL+PT&&bb.z1>BL-PT&&!(bb.x0>=PX2+.05-1e-6&&bb.x1<=PXR-.04+1e-6)){z+=z<BL?(BL-PT)-bb.z1:(BL+PT)-bb.z0;}}const ex=new Set([it.id,...stackOf(it).map(s=>s.id)]);
  const ok=(px,pz)=>{if((it.y||0)>.005&&!CEIL.has(types[it.type].kind)&&!FLOATK.has(types[it.type].kind)){const t=supTop(it,px,pz,ex,it.y);if(Math.abs(t.y-it.y)>.01)return false;}return moveGroup(it,px,pz,it.y||0,0);};
  // 얇은 병풍 파티션만 '뚫고 건너뛰기'를 막음: 지나가는 길에 병풍 판이 있으면 그 앞까지만 (다른 가구는 예전처럼 빈자리로 바로 옮겨짐)
  if(isStoreX(it.x)===isStoreX(x)&&inNeedX(it.x)===inNeedX(x)){const f=sweepThin(it,x,z);if(f<1){x=it.x+(x-it.x)*f;z=it.z+(z-it.z)*f;}}
  if(ok(x,z))return;
  // 막히면 지금 자리에서 목표 쪽으로 닿기 직전까지 바짝 붙임(빠르게 끌어도 틈이 안 남도록)
  const sx=it.x,sz=it.z,near=(tx,tz)=>{let lo=0,hi=1;for(let k=0;k<12;k++){const m=(lo+hi)/2;if(moveGroup(it,sx+(tx-sx)*m,sz+(tz-sz)*m,it.y||0,0)){lo=m;}else hi=m;}if(lo>0)moveGroup(it,sx+(tx-sx)*lo,sz+(tz-sz)*lo,it.y||0,0);else{it.x=sx;it.z=sz;}return lo;};
  near(x,z);const bx_=it.x,bz_=it.z;if(Math.abs(x-bx_)>1e-4)ok(x,bz_)||near(x,bz_);if(Math.abs(z-it.z)>1e-4)ok(it.x,z)||near(it.x,z);}
// Ctrl 누른 채 드래그: 커서 아래 윗면 위로 올리거나 바닥으로 내리기
let STACKK=false;
// 선택한 가구를 놓을 수 있는 높이: 바닥 + 겹친 선반·렉의 각 칸 + 아래 가구 윗면
function levelsFor(it){const ex=new Set([it.id,...stackOf(it).map(s=>s.id)]),dm=dimsOf(it),C=cornersD(dm,it.x,it.z,it.rot),out=[{y:0,l:'바닥'}];
  for(const j of items){if(ex.has(j.id))continue;const k=types[j.type].kind;if(CEIL.has(k)||k==='person'||k==='dog')continue;
    if(HOSTS.has(k)){const a=j.rot*Math.PI/180,c=Math.cos(a),sn=Math.sin(a),dx=it.x-j.x,dz=it.z-j.z,lx=dx*c-dz*sn,lz=dx*sn+dz*c;const ys=[...new Set(hostSlots(j).filter(S=>lx>=S.x0-.02&&lx<=S.x1+.02&&lz>=S.z0-.02&&lz<=S.z1+.02&&!(S.top!=null&&dm.h>S.top+.003)).map(S=>+((j.y||0)+S.y).toFixed(3)))].sort((a,b)=>a-b);
      ys.forEach((y,i)=>{if(y+dm.h<=H+.01&&y>.01)out.push({y,l:`#${j.uid} ${i+1}단`});});continue;}
    const J=boxOf(j);if(inPoly(it.x,it.z,J.C)&&J.y1>.01&&J.y1+dm.h<=H+.01)out.push({y:+J.y1.toFixed(3),l:`#${j.uid} 위`});}
  const seen=new Set();return out.filter(o=>{const k=o.y.toFixed(2);if(seen.has(k))return false;seen.add(k);return true;}).sort((a,b)=>a.y-b.y);}
function setLevel(it,y){const before=snap();if(moveGroup(it,it.x,it.z,y,0)){pushUndo(before);changed();updateSel();return true;}toast('그 높이에는 자리가 없어요');return false;}
function stepLevel(it,dir){const L=levelsFor(it),cur=it.y||0;const nx=dir>0?L.find(o=>o.y>cur+.005):[...L].reverse().find(o=>o.y<cur-.005);if(nx)setLevel(it,nx.y);else toast(dir>0?'더 올릴 칸이 없어요':'바닥이에요');}
addEventListener('keydown',e=>{if(walk||locked||selId==null||(e.target.matches&&e.target.matches('input,textarea,select')))return;{const it0=items.find(i=>i.id===selId);if(it0&&types[it0.type].kind==='system000'){if(e.key==='ArrowUp'||e.key==='ArrowDown'){if(sysShelfStep(it0,e.key==='ArrowUp'?1:-1))e.preventDefault();}return;}}
  if(e.key===']'||e.key==='PageUp'||e.key==='ArrowUp'){const it=items.find(i=>i.id===selId);if(it&&!CEIL.has(types[it.type].kind)&&!FLOATK.has(types[it.type].kind)){stepLevel(it,1);e.preventDefault();}}else if(e.key==='['||e.key==='PageDown'||e.key==='ArrowDown'){const it=items.find(i=>i.id===selId);if(it&&!CEIL.has(types[it.type].kind)&&!FLOATK.has(types[it.type].kind)){stepLevel(it,-1);e.preventDefault();}}});
function levelPanel(){const it=items.find(i=>i.id===selId),body=$('selBody');if(!it||!body||selMore.size||locked)return;const k=types[it.type].kind;if(CEIL.has(k)||FLOATK.has(k)||HOSTS.has(k)&&k==='system000')return;
  const L=levelsFor(it);if(L.length<2&&(it.y||0)<.005)return;const box=el('div');box.style.cssText='margin-top:8px;padding-top:6px;border-top:1px solid rgba(128,128,128,.3)';
  const hd=el('div',null,'놓을 높이  ·  ↑↓ 키로 한 칸씩');hd.style.cssText='font-size:12px;font-weight:600;margin-bottom:4px';box.append(hd);const g=el('div');g.style.cssText='display:flex;flex-wrap:wrap;gap:4px';
  for(const o of L){const b=el('button','b'+(Math.abs((it.y||0)-o.y)<.01?' on':''),`${o.l} · ${Math.round(o.y*100)}cm`);b.style.cssText='font-size:11.5px;padding:3px 8px';b.onclick=()=>setLevel(it,o.y);g.append(b);}box.append(g);body.append(box);}
function stackMove(it,x,z,ex,snapOn,maxY){if(snapOn){x=Math.round(x/.05)*.05;z=Math.round(z/.05)*.05;}const dm=dimsOf(it);[x,z]=clampBox(dm,x,z,it.rot,CEIL.has(types[it.type].kind)?'room':undefined);
  const t=supTop(it,x,z,ex,Math.min(H-dm.h,maxY==null?H:maxY));return moveGroup(it,x,z,t.y,0);}
function settle(list){list.sort((a,b)=>(a.y||0)-(b.y||0));for(const j of list){const t=supTop(j,j.x,j.z,new Set([j.id]),(j.y||0));j.y=t.y;sync(j);}}
function freeSpot(dm,rot,nearX,nearZ,kind){let best=null,bd=1e9;const ex=new Set(),st=isStoreX(nearX)&&!CEIL.has(kind),Z=st&&inNeedX(nearX)?NEED:ST,xa=st?Z.x0+.1:.2,xb=st?Z.x1:W-.1,za=st?Z.z0+.1:BL+.3,zb=st?Z.z1:TL-.2;for(let z=za;z<zb;z+=.1)for(let x=xa;x<xb;x+=.1){const[cx,cz]=clampBox(dm,x,z,rot,st?'store':'room');if(blockedB(mkBox(dm,cx,cz,rot,0,kind),ex))continue;const d=Math.hypot(cx-nearX,cz-nearZ);if(d<bd){bd=d;best=[cx,cz];}}return best;}

// 되돌리기 / 저장
const undo=[];const r3=v=>+(+v).toFixed(3);
let memos=[],memoSeq=1,memoShow=false,memoMode=false,memoFlash=null,preview=null,sampleFn=null,tmpRect=null,bubbles=[];const memoG=new THREE.Group();memoG.visible=false;scene.add(memoG);
const snap=()=>JSON.stringify({v:2,geo:GEO,types,items:items.map(it=>{const o={type:it.type,x:r3(it.x),z:r3(it.z),rot:it.rot,y:r3(it.y||0)};for(const k of['w','d','h'])if(it[k])o[k]=r3(it[k]);if(it.perf)o.perf=1;if(it.open)o.open=1;if(it.n>1)o.n=it.n;if(it.noL)o.noL=1;if(it.pipe)o.pipe=1;if(it.fillL)o.fillL=1;if(it.fillR)o.fillR=1;if(it.lum&&it.lum!==1)o.lum=it.lum;if(it.lbl)o.lbl=it.lbl;if(it.url)o.url=it.url;if(it.cam)o.cam=it.cam;if(it.src)o.src=it.src;if(it.ttl)o.ttl=it.ttl;if(it.cap)o.cap=it.cap;if(it.fc)o.fc=it.fc;if(it.pd!=null)o.pd=it.pd;if(it.folded)o.folded=1;if(it.lv!=null)o.lv=it.lv;if(it.sgr)o.sgr=it.sgr;if(it.sg)o.sg=Object.assign({},it.sg);if(it.sgs)o.sgs=JSON.parse(JSON.stringify(it.sgs));if(it.bl)o.bl=Object.assign({},it.bl);if(it.bz)o.bz=Object.assign({},it.bz);if(it.bsz)o.bsz=JSON.parse(JSON.stringify(it.bsz));if(it.cfg)o.cfg=JSON.parse(JSON.stringify(it.cfg));if(it.cb)o.cb=JSON.parse(JSON.stringify(it.cb));if(it.bth)o.bth=Object.assign({},it.bth);if(it.sc)o.sc=it.sc;if(it.ct!=null)o.ct=it.ct;if(it.mh!=null)o.mh=r3(it.mh);if(it.grp)o.grp=it.grp;if(it.full)o.full=1;if(it.uid)o.uid=it.uid;if(it.col)o.col=it.col;if(it.pose)o.pose=it.pose;if(it.roam===false)o.roam=0;if(it.sh!=null)o.sh=r3(it.sh);if(it.noR)o.noR=1;if(it.fs)o.fs=it.fs;if(it.stand)o.stand=1;if(it.fold)o.fold=it.fold;if(it.noDr)o.noDr=1;if(it.noDrJ&&it.noDrJ.length)o.noDrJ=it.noDrJ.slice();if(it.drDoor&&it.drDoor.length)o.drDoor=it.drDoor.slice();if(it.noDrK&&it.noDrK.length)o.noDrK=it.noDrK.slice();if(Array.isArray(it.coats))o.coats=it.coats.slice();if(it.cbTilt&&it.cbTilt.length)o.cbTilt=it.cbTilt.slice();if(it.spread&&it.spread!==1)o.spread=it.spread;if(it.rowAl&&Object.keys(it.rowAl).length)o.rowAl={...it.rowAl};if(it.drDoorK&&it.drDoorK.length)o.drDoorK=it.drDoorK.slice();if(it.shD)o.shD=it.shD;if(Array.isArray(it.stat)&&it.stat.length)o.stat=it.stat.slice();if(Array.isArray(it.cities))o.cities=it.cities.map(c=>({n:c.n,...(c.e?{e:c.e}:{}),...(c.w?{w:c.w}:{}),...(c.we?{we:c.we}:{}),lo:Math.round(c.lo*100)/100,la:Math.round(c.la*100)/100}));if(it.bkc&&typeof it.bkc==='object')o.bkc={...it.bkc};return o;}),memos:memos.map(m=>({x0:r3(m.x0),z0:r3(m.z0),x1:r3(m.x1),z1:r3(m.z1),text:m.text,src:m.src,...(m.last?{last:m.last}:{})})),...(Math.abs(PZ-PILLAR0.z)+Math.abs(PW-PILLAR0.w)+Math.abs(PD-PILLAR0.d)>1e-4?{pillar:{z:r3(PZ),w:r3(PW),d:r3(PD)}}:{}),bubSc:BUBSC,staff:STAFF&&STAFF.length?STAFF.map(P=>P.map(p=>[r3(p[0]),r3(p[1])])):null,...(PDF_URL!==PDF_DEF?{pdf:PDF_URL}:{}),...(NEXTB.t||NEXTB.ko||NEXTB.en||NEXTB.img||(NEXTB.f&&NEXTB.f.length)?{next:{...NEXTB}}:{}),...exSnap(),...(OPENP?{openSign:{x:r3(OPENP.x),z:r3(OPENP.z),y:r3(OPENP.y),r:OPENP.r||0,...(OPENP.sc?{sc:OPENP.sc}:{}),...(OPENP.cam?{cam:OPENP.cam}:{})}}:{}),...(YTL&&YTL.length?{yt:YTL.map(x=>({...x}))}:{}),...(OWC?{owc:OWC}:{}),exh:exhSnapO()});
const redo=[];
function pushUndo(s){undo.push(s||snap());if(undo.length>60)undo.shift();redo.length=0;updUR();}
function updUR(){$('bUndo').disabled=!undo.length;$('bRedo').disabled=!redo.length;}
var LAYOK=false;setTimeout(()=>{LAYOK=true;},6000);
function load(json){const o=typeof json==='string'?JSON.parse(json):json;if(!o||!Array.isArray(o.items))throw new Error('형식');LAYOK=true;
  types=clone(BASE);
  if(o.types&&typeof o.types==='object')for(const[k,c]of Object.entries(o.types)){if(c&&typeof c==='object')types[String(k)]=cleanType(c,BASE[k]||null);}
  for(const c of o.custom||[]){if(c&&c.key)types[String(c.key)]=cleanType(c,null);}
  PDF_URL=typeof o.pdf==='string'&&o.pdf.length<600?o.pdf:PDF_DEF;{const n=o.next&&typeof o.next==='object'?o.next:{},f=(v,m)=>typeof v==='string'?v.slice(0,m):'';NEXTB={t:f(n.t,80),ko:f(n.ko,1200),en:f(n.en,1200),img:f(n.img,500),f:Array.isArray(n.f)?n.f.slice(0,24).map(x=>{const o={n:f(x&&x.n,60),d:f(x&&x.d,1200)};const a_=f(x&&x.a,80);if(a_)o.a=a_;if(x&&['new','soon','wip'].includes(x.s))o.s=x.s;if(x&&x.k==='memo')o.k='memo';if(x&&(x.bz==='book'||x.bz==='zine'))o.bz=x.bz;return o;}).filter(x=>x.n):[]};}YTL=Array.isArray(o.yt)?o.yt.slice(0,40).map(x=>({u:String(x&&x.u||'').slice(0,300),t:String(x&&x.t||'').slice(0,120),c:String(x&&x.c||'').slice(0,300),...(x&&x.te?{te:String(x.te).slice(0,120)}:{}),...(x&&x.ce?{ce:String(x.ce).slice(0,300)}:{})})).filter(x=>ytId(x.u)):[];exParse(o);OPENP=o.openSign&&isFinite(o.openSign.x)&&isFinite(o.openSign.z)?{x:+o.openSign.x,z:+o.openSign.z,y:isFinite(o.openSign.y)?+o.openSign.y:2.32,r:+o.openSign.r||0,...((v=>isFinite(v)&&v>=.1&&v<1)(+o.openSign.sc)?{sc:Math.round(+o.openSign.sc*10)/10}:{}),...(o.openSign.cam&&Array.isArray(o.openSign.cam.p)&&Array.isArray(o.openSign.cam.t)?{cam:o.openSign.cam}:{})}:null;
  if(o.bubSc&&typeof o.bubSc==='object')BUBSC={feed:(v=>isFinite(v)&&v>=.1&&v<1)(+o.bubSc.feed)?+o.bubSc.feed:1,mus:(v=>isFinite(v)&&v>=.1&&v<1)(+o.bubSc.mus)?+o.bubSc.mus:1};
  {const pl=o.pillar;if(pl&&isFinite(pl.z)&&isFinite(pl.w)&&isFinite(pl.d))setPillar(+pl.z,+pl.w,+pl.d);else setPillar(PILLAR0.z,PILLAR0.w,PILLAR0.d);}
  {const R=Array.isArray(o.staff)?staffNorm(o.staff):[];STAFF=R.length?R:STAFF_DEF.map(P=>P.map(p=>p.slice()));}exhParse(o.exh);EXH.door=false;EXH.door2=false;window.__owcP=o.owc;try{setOWC(o.owc);}catch(_){}setTimeout(()=>{try{openStartCam();}catch(_){}},0);
  /* v260: 시스템000 잡지칸의 오른쪽 앞칸(f1)에도 왼쪽(f0)과 같은 높이·개수의 선반을 (책은 비운 채로) */
  for(const r of o.items)if(r&&r.type==='sys000m'&&r.cfg&&r.cfg.f0&&Array.isArray(r.cfg.f0.L)&&!r.cfg.f1){r.cfg.f1={L:r.cfg.f0.L.map(e=>[e[0],e[1],[]])};if(Array.isArray(r.drDoorK)&&r.drDoorK.includes('f0')&&!r.drDoorK.includes('f1'))r.drDoorK=[...r.drDoorK,'f1'].sort();
    /* 예전 평선반 위에 따로 올려 두었던 채움용 책 묶음(books40)은 이제 떠 있게 되므로 치움 */const a=(+r.rot||0)*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);o.items=o.items.filter(q=>{if(!q||q.type!=='books40'||!(+q.y>.5))return true;const dx=q.x-r.x,dz=q.z-r.z,lx=dx*ca-dz*sa,lz=dx*sa+dz*ca;return!(lz>0&&lz<.5&&lx>.02&&lx<.86);});}
  renderLib();setItems(o.items);
  memos=(Array.isArray(o.memos)?o.memos:[]).filter(m=>m&&isFinite(m.x0)&&isFinite(m.z1)).map(m=>({id:memoSeq++,x0:+m.x0,z0:+m.z0,x1:+m.x1,z1:+m.z1,text:String(m.text||'').slice(0,500),src:m.src==='all'?'all':'store',last:m.last?String(m.last).slice(0,200):undefined}));drawMemos();renderMemoList();
  const skL=items.find(i=>types[i.type].kind==='sink');
  if((+o.geo||1)<GEO||(skL&&!sinkOK(skL))){const r=fixGeom(+o.geo||1);if(r.moved.length||r.nudged.length||r.added.length){geoReport=r;setTimeout(()=>{changed();if(!VISITOR)showGeoReport();},400);}}}
/* v270 황동 망원경: 게시판(#253) 앞 콰트로 에어데스크 위 빈자리에, 데스크 긴 방향으로 */
function telPlace(){const bd=items.find(i=>i.uid===253&&!isStoreX(i.x)),Q=items.filter(i=>types[i.type]&&types[i.type].kind==='quattro'&&!isStoreX(i.x));if(!Q.length)return null;
  const bx0=bd?bd.x:0,bz0=bd?bd.z:TL/2;Q.sort((a,b)=>Math.hypot(a.x-bx0,a.z-bz0)-Math.hypot(b.x-bx0,b.z-bz0));
  const it={id:0,type:'telescope',x:0,z:0,rot:0,y:0},dm=dimsOf(it);
  for(const q of Q){const qd=dimsOf(q),top=boxOf(q).y1,a=q.rot*Math.PI/180,c=Math.cos(a),sn=Math.sin(a),rot=((Math.round(q.rot)%360)+360)%360,cand=[];
    for(let lx=-qd.w/2+dm.w/2+.02;lx<=qd.w/2-dm.w/2-.02+1e-6;lx+=.05)for(let lz=-qd.d/2+dm.d/2+.01;lz<=qd.d/2-dm.d/2-.01+1e-6;lz+=.04){const x=q.x+lx*c+lz*sn,z=q.z-lx*sn+lz*c;cand.push([Math.hypot(x-bx0,z-bz0),x,z]);}
    cand.sort((u,v)=>u[0]-v[0]);for(const[,x,z]of cand){if(!blockedB(mkBox(dm,x,z,rot,top,'telescope'),new Set([q.id])))return{...it,id:nextId++,uid:Math.max(551,...items.map(i=>i.uid||0))+1,x:+x.toFixed(3),z:+z.toFixed(3),rot,y:+top.toFixed(3)};}}
  return null;}
// ---- 실측 반영(geo 2): 벽·기둥·내창·수도 라인·싱크대 자리에 걸리는 가구는 5cm 안에서 살짝 밀어 보고, 안 되면 '배치 필요' 구역으로 ----
const GEO=36;let geoReport=null;
function fixGeom(g0=1){const K=it=>types[it.type].kind,nudged=[],moved=[],added=[];
  if(g0<36&&!items.some(i=>i.type==='telescope')){try{const it=telPlace();if(it){items.push(it);addObj(it);added.push(it);}}catch(e){console.warn(e);}}
  if(g0<35&&!items.some(i=>i.type==='congkak')){try{const P=cgkFind();if(P){const it={id:nextId++,type:'congkak',x:+P.x.toFixed(3),z:+P.z.toFixed(3),rot:Math.round(P.ang*180/Math.PI),y:+P.top.toFixed(3)};items.push(it);addObj(it);added.push(it);}}catch(e){console.warn(e);}}
  if(g0<34){/* 보관 공간이 절반으로 줄어 밖에 남은 물건은 안쪽 빈자리로 */const outs=items.filter(i=>isStoreX(i.x)&&aabb(boxOf(i).C).x0<ST.x0-1e-6).sort((a,b)=>(a.y||0)-(b.y||0));
    for(const it of outs){const dm=dimsOf(it),ex=new Set([it.id]);let p=null;for(let zz=ST.z0+.1;!p&&zz<ST.z1;zz+=.1)for(let xx=ST.x1-.1;!p&&xx>ST.x0;xx-=.1){const[cx,cz]=clampBox(dm,xx,zz,it.rot,'store');if(!blockedB(mkBox(dm,cx,cz,it.rot,0,K(it)),ex))p=[cx,cz];}
      if(!p)p=clampBox(dm,it.x,it.z,it.rot,'store');it.x=p[0];it.z=p[1];it.y=0;if(it.mh!=null)it.mh=0;try{sync(it);}catch(_){}moved.push(it);}
    const gs=items.find(i=>i.type==='greenshelf'&&!isStoreX(i.x));const add=o=>{const it={id:nextId++,...o};items.push(it);addObj(it);added.push(it);};
    if(gs){const a=gs.rot*Math.PI/180,c=Math.cos(a),s=Math.sin(a),Y=gs.y||0,at=(lx,ly,lz,ty,extra)=>{if(items.some(i=>i.type===ty))return;add({type:ty,x:+(gs.x+lx*c+lz*s).toFixed(3),z:+(gs.z-lx*s+lz*c).toFixed(3),rot:((gs.rot+180)%360+360)%360,y:+(Y+ly).toFixed(3),...(extra||{})});};
      at(.15,.738,-.03,'flipclock');at(-.11,.738,.083,'awardbk');at(.15,.518,0,'mushlamp');at(.07,.288,0,'awardkst');at(-.145,.288,0,'awardins');at(-.36,.06,.075,'lute',{mh:+(Y+.06).toFixed(3)});
      if(!items.some(i=>i.type==='ledbar')){const it={id:0,type:'ledbar',x:0,z:0,rot:((gs.rot+180)%360+360)%360,y:0},dm=dimsOf(it),p=freeSpot(dm,it.rot,gs.x-.45,gs.z-.75,'ledbar');if(p){it.id=nextId++;it.x=p[0];it.z=p[1];items.push(it);addObj(it);added.push(it);}}}}
  if(g0<33){const sk=items.find(i=>K(i)==='sink'&&!isStoreX(i.x));if(sk){const dm=dimsOf(sk);let p=null;for(let zz=ST.z0+.3;!p&&zz<ST.z1;zz+=.1)for(let xx=ST.x1-.3;!p&&xx>ST.x0+.1;xx-=.1){const[cx,cz]=clampBox(dm,xx,zz,90,'store');if(!blockedB(mkBox(dm,cx,cz,90,0,'sink'),new Set([sk.id])))p=[cx,cz];}if(p){sk.x=p[0];sk.z=p[1];sk.rot=90;sk.y=0;delete sk.pipe;try{rebuild(sk);}catch(_){}moved.push(sk);}}}
  if(g0<25){const dg=items.find(i=>K(i)==='dog'&&!isStoreX(i.x));let hs=items.find(i=>i.type==='doghouse');
    if(!hs){const it={id:0,type:'doghouse',x:0,z:0,rot:0,y:0},p=freeSpot(dimsOf(it),0,dg?dg.x:W/2,dg?dg.z:TL/2,'doghouse');if(p){it.x=p[0];it.z=p[1];it.id=nextId++;items.push(it);addObj(it);added.push(it);hs=it;}}
    if(hs&&!items.some(i=>i.type==='dogbowl')){const it={id:0,type:'dogbowl',x:0,z:0,rot:hs.rot,y:0},[nx,nz]=(()=>{const a=hs.rot*Math.PI/180,[fx,fz]=fwd(hs,.5);return[fx+Math.cos(a)*.55,fz-Math.sin(a)*.55];})(),p=freeSpot(dimsOf(it),hs.rot,nx,nz,'dogbowl');if(p){it.x=p[0];it.z=p[1];it.id=nextId++;items.push(it);addObj(it);added.push(it);}}
    if(dg&&hs){const bw=items.find(i=>i.type==='dogbowl');if(items.some(j=>j!==dg&&(j===hs||j===bw)&&Math.hypot(dg.x-j.x,dg.z-j.z)<.7)){const p=freeSpot(dimsOf(dg),dg.rot,hs.x+1.2,hs.z+.6,'dog');if(p){dg.x=p[0];dg.z=p[1];const o=objs.get(dg.id);if(o)o.position.set(dg.x,0,dg.z);}}}}
  if(g0<24){for(const[ty,cnt,mh]of[['spirebox',1],['bluepot',1],['birdpot',1],['aglaR',1],['aglaS',1],['twigbowl',1],['plantbench',1],['rattanlamp',1],['barchair',2],['alframe',1],['palmfan',1,1.3]]){for(let q=items.filter(i=>i.type===ty).length;q<cnt;q++){const it={id:0,type:ty,x:0,z:0,rot:90,y:0},dm=dimsOf(it),kd=types[ty].kind;if(mh!=null){it.mh=0;}let p=null;for(let zz=ST.z0+.2;!p&&zz<ST.z1;zz+=.1)for(let xx=ST.x1-.2;!p&&xx>ST.x0+.1;xx-=.1){const[cx,cz]=clampBox(dm,xx,zz,90,'store');if(!blockedB(mkBox(dm,cx,cz,90,0,kd),new Set()))p=[cx,cz];}if(p){it.x=p[0];it.z=p[1];it.id=nextId++;items.push(it);addObj(it);added.push(it);}}}}
  if(g0<23&&!items.some(i=>i.type==='lamp134')){for(const dk of items.filter(i=>i.type==='motion'&&!isStoreX(i.x))){const dd=dimsOf(dk),a=dk.rot*Math.PI/180,off=dd.d/2-.11,it={id:0,type:'lamp134',x:dk.x-Math.sin(a)*off,z:dk.z-Math.cos(a)*off,rot:dk.rot,y:(dk.y||0)+dd.h,lv:2,ct:1};it.id=nextId++;items.push(it);addObj(it);added.push(it);}}
  if(g0<22){for(let q=items.filter(i=>i.type==='mbp16').length;q<2;q++){const it={id:0,type:'mbp16',x:0,z:0,rot:90,y:0,open:true},dm=dimsOf(it);let p=null;for(let zz=ST.z0+.2;!p&&zz<ST.z1;zz+=.1)for(let xx=ST.x1-.2;!p&&xx>ST.x0+.1;xx-=.1){const[cx,cz]=clampBox(dm,xx,zz,90,'store');if(!blockedB(mkBox(dm,cx,cz,90,0,'laptop'),new Set()))p=[cx,cz];}if(p){it.x=p[0];it.z=p[1];it.id=nextId++;items.push(it);addObj(it);added.push(it);}}}
  if(g0<21){for(const[ty,cnt]of[['pmzAir',1],['mujiS',2],['mujiL',2]]){for(let q=items.filter(i=>i.type===ty).length;q<cnt;q++){const it={id:0,type:ty,x:0,z:0,rot:90,y:0},dm=dimsOf(it),kd=types[ty].kind;let p=null;for(let zz=ST.z0+.2;!p&&zz<ST.z1;zz+=.1)for(let xx=ST.x1-.2;!p&&xx>ST.x0+.1;xx-=.1){const[cx,cz]=clampBox(dm,xx,zz,90,'store');if(!blockedB(mkBox(dm,cx,cz,90,0,kd),new Set()))p=[cx,cz];}if(p){it.x=p[0];it.z=p[1];it.id=nextId++;items.push(it);addObj(it);added.push(it);}}}}
  if(g0<20&&!items.some(i=>i.type==='greenshelf')){const it={id:0,type:'greenshelf',x:0,z:0,rot:90,y:0},dm=dimsOf(it);let p=null;for(let zz=ST.z0+.2;!p&&zz<ST.z1;zz+=.1)for(let xx=ST.x1-.2;!p&&xx>ST.x0+.1;xx-=.1){const[cx,cz]=clampBox(dm,xx,zz,90,'store');if(!blockedB(mkBox(dm,cx,cz,90,0,'greenshelf'),new Set()))p=[cx,cz];}if(p){it.x=p[0];it.z=p[1];it.id=nextId++;items.push(it);addObj(it);added.push(it);}}
  if(g0<19){const seen=new Set();for(const it of items.slice()){if(seen.has(it.id)||types[it.type].kind!=='pegboard'||isStoreX(it.x))continue;const L=it.grp?items.filter(j=>j.grp===it.grp):[it];L.forEach(j=>seen.add(j.id));wallFlush(L);}}
  if(g0<18){for(const sz of['A4','A3','A2'])for(let k=1;k<=3;k++){const ty='pst'+sz+k;if(items.some(i=>i.type===ty))continue;const it={id:0,type:ty,x:0,z:0,rot:90,y:0,mh:0},dm=dimsOf(it);let p=null;
      for(let zz=ST.z0+.2;!p&&zz<ST.z1;zz+=.1)for(let xx=ST.x1-.2;!p&&xx>ST.x0+.1;xx-=.1){const[cx,cz]=clampBox(dm,xx,zz,90,'store');if(!blockedB(mkBox(dm,cx,cz,90,0,'blurposter'),new Set()))p=[cx,cz];}
      if(p){it.x=p[0];it.z=p[1];it.id=nextId++;items.push(it);addObj(it);added.push(it);}}}
  if(g0<17){const old=items.filter(i=>['pegH1','pegH2','pegV'].includes(i.type)),o1=old.find(i=>i.type==='pegH1');let sx=ST.x1-.3,sz=ST.z0+13.4,rot=90;if(o1&&!isStoreX(o1.x)){sx=o1.x;sz=o1.z;rot=o1.rot;}
    for(const o of old){const ob=objs.get(o.id);if(ob)furnRoot.remove(ob);objs.delete(o.id);items.splice(items.indexOf(o),1);}
    const mk=(ty,mh,nx,nz,r)=>{if(items.some(i=>i.type===ty))return;const it={id:0,type:ty,x:0,z:0,rot:r,y:mh,mh},dm=dimsOf(it),kd=types[ty].kind;let p=null;if(!isStoreX(nx)&&!blockedB(mkBox(dm,nx,nz,r,mh,kd),new Set()))p=[nx,nz];for(let zz=ST.z0+.2;!p&&zz<ST.z1;zz+=.1)for(let xx=ST.x1-.2;!p&&xx>ST.x0+.1;xx-=.1){const[cx,cz]=clampBox(dm,xx,zz,r,'store');if(!blockedB(mkBox(dm,cx,cz,r,mh,kd),new Set()))p=[cx,cz];}if(p){it.x=p[0];it.z=p[1];it.id=nextId++;items.push(it);addObj(it);added.push(it);}};
    mk('peg120a',1.3,sx,sz,rot);mk('peg120b',.8,sx,sz,rot);mk('peg83a',1.39,ST.x1-.3,ST.z0+15.2,90);mk('peg83b',.8,ST.x1-.3,ST.z0+15.2,90);
    let k=0;for(const ty of['pgsF60','pgsF40','pgsT40','pgsS40','pgsB30','pgsC10','pgsR40']){mk(ty,0,0,0,90);k++;}}
  if(g0<16){let k=0;for(const ty of['thai1','thai2'])if(!items.some(i=>i.type===ty)){const it={id:0,type:ty,x:0,z:0,rot:90,y:0},p=freeSpot(dimsOf(it),90,ST.x1-.5,ST.z0+14+k*.6,'thaicush');k++;if(p){it.x=p[0];it.z=p[1];it.id=nextId++;items.push(it);addObj(it);added.push(it);}}}
  if(g0<14&&!items.some(i=>i.type==='hanger')){const it={id:0,type:'hanger',x:0,z:0,rot:90,y:0},p=freeSpot(dimsOf(it),90,ST.x1-.3,ST.z0+12.8,'clothesrack');if(p){it.x=p[0];it.z=p[1];it.id=nextId++;items.push(it);addObj(it);added.push(it);}}
  if(g0<13){let k=0;for(const ty of['arker','arker','imac27','mkbd','mmouse']){if(ty!=='arker'&&items.some(i=>i.type===ty))continue;if(ty==='arker'&&k===0&&items.filter(i=>i.type==='arker').length>=2){continue;}const it={id:0,type:ty,x:0,z:0,rot:90,y:0},p=freeSpot(dimsOf(it),90,ST.x1-.3,ST.z0+10.6+k*.3,KINDS[types[ty].kind]?types[ty].kind:'box');k++;if(p){it.x=p[0];it.z=p[1];it.id=nextId++;items.push(it);addObj(it);added.push(it);}}}
  if(g0<12){let ch=false;for(const k of['pbBayon','pbBagan','pbYaksha','pbTerrace','pbPoster'])if(types[k]&&BASE[k]&&(Math.abs(types[k].w-BASE[k].w)>.001||Math.abs(types[k].h-BASE[k].h)>.001||Math.abs(types[k].d-BASE[k].d)>.0005)){Object.assign(types[k],{w:BASE[k].w,d:BASE[k].d,h:BASE[k].h});ch=true;for(const it of items)if(it.type===k){if(it.y+BASE[k].h>H)it.y=it.mh=Math.max(0,H-BASE[k].h);rebuild(it);}}if(ch)renderLib();}
  if(types.drawer13&&/서랍장/.test(types.drawer13.name||'')){types.drawer13.name='약장 (13칸)';renderLib();}if(types.extinguisher&&types.extinguisher.w<.2){Object.assign(types.extinguisher,{name:'소화기 (받침대 25cm)',w:.25,d:.25,h:.55});renderLib();for(const it of items)if(it.type==='extinguisher'&&!it.w)rebuild(it);}
  if(types.sink&&(types.sink.w<.85||types.sink.d<.53)){Object.assign(types.sink,{name:'싱크대 900',w:.9,d:.55,h:.85});renderLib();for(const it of items)if(it.type==='sink'&&!it.w)rebuild(it);}
  // 이미 서로 살짝 겹쳐 있던 가구끼리는 문제 삼지 않음 (실측과 무관)
  const allIds=items.map(i=>i.id),pre=new Map();
  for(const it of items){if(isStoreX(it.x))continue;const B=boxOf(it);if(!blockedB(B,new Set([it.id])))continue;const ps=new Set();
    for(const j of items){if(j===it)continue;const ex=new Set(allIds);ex.delete(j.id);if(blockedB(B,ex))ps.add(j.id);}pre.set(it.id,ps);}
  const sk=items.find(i=>K(i)==='sink'&&!isStoreX(i.x));
  const skAll=items.find(i=>K(i)==='sink');
  if(sk&&g0<2){const d=dimsOf(sk).d;if(Math.abs(sk.x-d/2)>.005||Math.abs(sk.z-(SINK_Z-.2))>.005||((sk.rot%360)+360)%360!==90){sk.x=d/2;sk.z=SINK_Z-.2;sk.rot=90;sk.y=0;sync(sk);nudged.push(sk);}}
  else if(skAll&&!sinkOK(skAll)){lockSink(skAll);nudged.push(skAll);}
  if(g0<5&&!items.some(i=>i.type==='onyx8')){const it={id:0,type:'onyx8',x:W-.2,z:4.55,rot:-90,y:0},dm=dimsOf(it);const t=topUnder(it.x,it.z,new Set(),H-dm.h,cornersD(dm,it.x,it.z,it.rot));it.y=t.y;
    if(blockedB(mkBox(dm,it.x,it.z,it.rot,it.y,'speaker'),new Set())){const p=freeSpot(dm,it.rot,W-.3,4.55,'speaker');if(p){it.x=p[0];it.z=p[1];it.y=0;}}
    it.id=nextId++;items.push(it);addObj(it);added.push(it);}
  if(g0<26&&!items.some(i=>i.type==='namestamp')){const sp=items.find(i=>i.uid===152&&!isStoreX(i.x));if(sp){const it={id:nextId++,type:'namestamp',x:Math.round((sp.x-.05)*1000)/1000,z:Math.round((sp.z+.27)*1000)/1000,rot:-90,y:sp.y||0};items.push(it);addObj(it);added.push(it);}}
  if(g0<11){let k=0;for(const ty of['pbPoster','pbBayon','pbBagan','pbTerrace','pbYaksha'])if(!items.some(i=>i.type===ty)){const it={id:0,type:ty,x:0,z:0,rot:90,y:0,mh:0},p=freeSpot(dimsOf(it),90,ST.x1-.3,ST.z0+8.6+k*.25,'photoboard');k++;if(p){it.x=p[0];it.z=p[1];it.id=nextId++;items.push(it);addObj(it);added.push(it);}}}
  if(g0<32){for(const i of items)if(i.type==='pbTerrace'){i.type='pbMap';try{rebuild(i);}catch(_){}}}
  if(g0<31){for(const it of items)if(types[it.type]&&types[it.type].kind==='totebag'&&Math.abs(it.x-2.427)<.05){it.y=(it.y||0)+.2;if(it.mh!=null)it.mh+=.2;sync(it);}}
  if(g0<30){const add=(o)=>{const it={id:nextId++,...o};items.push(it);addObj(it);added.push(it);};const X0=2.392;
    if(!items.some(i=>types[i.type]&&types[i.type].kind==='totebag')){add({type:'toteBlue',x:X0+.035,z:10.35,rot:90,y:1.25,mh:1.25});add({type:'toteRed',x:X0+.035,z:9.55,rot:90,y:1.25,mh:1.25});add({type:'toteYellow',x:X0+.035,z:10.35,rot:90,y:.4,mh:.4});add({type:'toteKhaki',x:X0+.035,z:9.55,rot:90,y:.4,mh:.4}); /* g0<31에서 20cm 올라감 */}
    if(!items.some(i=>i.type==='pbSAO')){add({type:'pegV',x:X0+.009,z:8.85,rot:90,y:1,mh:1});add({type:'pbSAO',x:X0+.0205,z:8.85,rot:90,y:1.62,mh:1.62});add({type:'pbX',x:X0+.0205,z:8.85,rot:90,y:1.535,mh:1.535});add({type:'pbS2B',x:X0+.0205,z:8.85,rot:90,y:1.31,mh:1.31});}}
  if(g0<29){const add=(o)=>{const it={id:nextId++,...o};items.push(it);addObj(it);added.push(it);};
    if(!items.some(i=>i.type==='coffeemug')){add({type:'coffeemug',x:1.06,z:2.71,rot:-90,y:.76});add({type:'coffeemug',x:2.06,z:2.2,rot:90,y:.75});}
    if(!items.some(i=>i.type==='phonestand'))add({type:'phonestand',x:1.09,z:2.85,rot:-90,y:.76});
    if(!items.some(i=>i.type==='pbLogo'))add({type:'pbLogo',x:.0205,z:4.06,rot:90,y:1.6,mh:1.6});}
  if(g0<28){for(const i of items)if(i.type==='pstA21'&&i.x<.25&&i.z>4.1&&i.z<4.9){i.type='pbApply';try{rebuild(i);}catch(_){}}}
  if(g0<27&&!items.some(i=>i.type==='mw')){const it={id:0,type:'mw',x:0,z:0,rot:90,y:0},dm=dimsOf(it),fr=items.find(i=>i.type==='fridge'&&!isStoreX(i.x));let ok=false;
    if(fr){const fd=dimsOf(fr),rk=items.find(r=>types[r.type].kind==='rack'&&inPoly(fr.x,fr.z,boxOf(r).C));if(rk){it.x=rk.x;it.z=rk.z;const t=topUnder(it.x,it.z,new Set(),(fr.y||0)+fd.h+.6,cornersD(dm,it.x,it.z,it.rot));
        if(t.sup===rk&&t.y>(fr.y||0)+fd.h-.01){it.y=t.y;ok=!blockedB(mkBox(dm,it.x,it.z,it.rot,it.y,'microwave'),new Set());}}
      if(!ok){it.x=fr.x;it.z=fr.z;it.y=(fr.y||0)+fd.h;ok=!blockedB(mkBox(dm,it.x,it.z,it.rot,it.y,'microwave'),new Set());}}
    if(!ok){const p=freeSpot(dm,90,ST.x1-.4,ST.z0+5.5,'microwave');if(p){it.x=p[0];it.z=p[1];it.y=0;ok=true;}}
    if(ok){it.id=nextId++;items.push(it);addObj(it);added.push(it);}}
  if(g0<9)for(const[ty,cnt,per,nz]of[['crateB',8,4,6.2],['crateY',6,3,7.0]])if(!items.some(i=>i.type===ty)){const T=types[ty];let left=cnt,k=0;
      while(left>0&&k<4){const base={id:0,type:ty,x:0,z:0,rot:90,y:0},p=freeSpot(dimsOf(base),90,ST.x1-.4,nz+k*.5,'crate');if(!p)break;const m=Math.min(per,left);
        for(let j=0;j<m;j++){const it={id:nextId++,type:ty,x:p[0],z:p[1],rot:90,y:+(j*T.h).toFixed(3)};items.push(it);addObj(it);if(j===0)added.push(it);}left-=m;k++;}}
  if(g0<8)for(const[ty,dz]of[['peak20',0],['peak26',.5],['rango66',1.05]])if(!items.some(i=>i.type===ty)){const it={id:0,type:ty,x:0,z:0,rot:90,y:0},p=freeSpot(dimsOf(it),90,ST.x1-.4,ST.z0+3.4+dz,'suitcase');if(p){it.x=p[0];it.z=p[1];it.id=nextId++;items.push(it);addObj(it);added.push(it);}}
  if(g0<7&&!items.some(i=>i.type==='arch5')){const it={id:0,type:'arch5',x:0,z:0,rot:90,y:0},p=freeSpot(dimsOf(it),90,ST.x1-.6,ST.z0+2.2,'archfold');if(p){it.x=p[0];it.z=p[1];it.id=nextId++;items.push(it);addObj(it);added.push(it);}}
  if(g0<6&&!items.some(i=>i.type==='drawer13')){const it={id:0,type:'drawer13',x:0,z:0,rot:90,y:0},p=freeSpot(dimsOf(it),90,ST.x1-.3,ST.z0+1,'drawercab');if(p){it.x=p[0];it.z=p[1];it.id=nextId++;items.push(it);addObj(it);added.push(it);}}
  const bad=new Set(),flag=it=>{bad.add(it.id);for(const j of stackOf(it))bad.add(j.id);};
  const supOK=(it,ex)=>Math.abs(supTop(it,it.x,it.z,ex,it.y||0).y-(it.y||0))<.01;
  const before=new Map();for(const it of items){const k=K(it);if(isStoreX(it.x)||(it.y||0)<.005||CEIL.has(k)||FLOATK.has(k)||k==='person'||k==='dog')continue;before.set(it.id,supOK(it,new Set([it.id,...stackOf(it).map(j=>j.id)])));}
  const OFF=[];for(let dx=-5;dx<=5;dx++)for(let dz=-5;dz<=5;dz++)if(dx||dz)OFF.push([dx/100,dz/100]);OFF.sort((a,b)=>Math.hypot(...a)-Math.hypot(...b));
  for(const it of items.filter(i=>!isStoreX(i.x)).sort((a,b)=>(a.y||0)-(b.y||0))){if(it===sk||bad.has(it.id))continue;const k=K(it);
    if(!blockedB(boxOf(it),new Set([...bad,it.id,...(pre.get(it.id)||[])])))continue;
    const root=(it.y||0)<.005||CEIL.has(k)||FLOATK.has(k);
    if(root){const x0=it.x,z0=it.z;let ok=false;for(const[dx,dz]of OFF)if(moveGroup(it,x0+dx,z0+dz,it.y||0,0)){ok=true;break;}if(ok){nudged.push(it);continue;}}
    if(k==='dog'||CEIL.has(k)){const p=freeSpot(dimsOf(it),it.rot,W/2,TL/2,k);if(p){it.x=p[0];it.z=p[1];sync(it);continue;}}
    flag(it);}
  for(let ch=true;ch;){ch=false;for(const it of items){if(bad.has(it.id)||!before.get(it.id))continue;const ex=new Set([...bad,it.id,...stackOf(it).map(j=>j.id)]);let lost=!supOK(it,ex);
      if(!lost&&K(it)==='board'){const C=boxOf(it).C;for(const j of items)if(bad.has(j.id)){const J=boxOf(j);if(Math.abs(J.y1-it.y)<.01&&overlap(C,J.C)){lost=true;break;}}}
      if(lost){flag(it);ch=true;}}}
  const list=items.filter(i=>bad.has(i.id));if(!list.length)return{moved,nudged,added};
  const grpAll=g=>items.filter(i=>i.grp===g).every(i=>bad.has(i.id));for(const it of list)if(it.grp&&!grpAll(it.grp))delete it.grp;
  const placed=[];for(const it of items)if(!bad.has(it.id)&&inNeedX(it.x)&&isStoreX(it.x)){const b=aabb(boxOf(it).C);placed.push(b);}
  list.sort((a,b)=>{const A=dimsOf(a),B=dimsOf(b);return B.w*B.d-A.w*A.d||a.id-b.id;});
  for(const it of list){const dm=dimsOf(it),r0=((Math.round(it.rot/90)*90)%360+360)%360;let done=false;
    for(let z=NEED.z0+.05;z<NEED.z1&&!done;z+=.05)for(let x=NEED.x0+.05;x<NEED.x1&&!done;x+=.05)for(const r of[r0,(r0+90)%360]){const C=cornersD(dm,0,0,r),a=aabb(C),hw=(a.x1-a.x0)/2,hd=(a.z1-a.z0)/2,cx=x+hw,cz=z+hd,b={x0:cx-hw,x1:cx+hw,z0:cz-hd,z1:cz+hd};
      if(b.x1>NEED.x1||b.z1>NEED.z1)continue;if(placed.some(p=>b.x0<p.x1+.04&&p.x0<b.x1+.04&&b.z0<p.z1+.04&&p.z0<b.z1+.04))continue;
      it.x=+cx.toFixed(3);it.z=+cz.toFixed(3);it.rot=r;it.y=0;if(it.pose&&it.pose!=='stand')it.pose='stand';placed.push(b);sync(it);done=true;break;}
    if(!done){const p=freeSpot(dm,r0,ST.x0+1,ST.z0+1,K(it));if(p){it.x=p[0];it.z=p[1];it.rot=r0;it.y=0;sync(it);}}
    moved.push(it);}
  return{moved,nudged,added};}
function showGeoReport(){const R=geoReport;if(!R)return;geoReport=null;const nm=it=>`#${it.uid||'?'} ${types[it.type].name.split(' (')[0]}`;
  const box=el('div','dlg-n');box.style.cssText='max-height:46vh;overflow:auto;line-height:1.55';
  if(R.moved.length||R.nudged.length)box.append(el('div',null,`새 실측 치수(폭 3.94m, 내실 10.95m, 베란다 1.28m, 내창 샤시 15cm, 기둥 60×20과 위치, 수도 라인, 새 배전반·싱크대 자리)를 반영했어요.`));
  if(R.moved.length){box.append(el('b',null,`보관 공간 왼쪽 '배치 필요' 구역으로 옮긴 가구 ${R.moved.length}개`));const u=el('div');u.style.cssText='font-size:12px;color:var(--sub);margin:2px 0 8px';u.textContent=R.moved.map(nm).join(' · ');box.append(u);}
  if(R.nudged.length){box.append(el('b',null,`5cm 안에서 살짝 밀어 맞춘 가구 ${R.nudged.length}개`));const u=el('div');u.style.cssText='font-size:12px;color:var(--sub);margin:2px 0 8px';u.textContent=R.nudged.map(nm).join(' · ');box.append(u);}
  if(R.added&&R.added.length){box.append(el('b',null,`새로 놓은 가구 ${R.added.length}개`));const u=el('div');u.style.cssText='font-size:12px;color:var(--sub);margin:2px 0 8px';u.textContent=R.added.map(it=>nm(it)+(it.type==='mw'?(isStoreX(it.x)?' (보관 공간)':' (냉장고 윗칸 선반)'):'')+(it.type==='crateB'?' 외 — 4개씩 2줄로 쌓음':it.type==='crateY'?' 외 — 3개씩 2줄로 쌓음':'')+(it.type==='onyx8'?' (스크린 아래 수납장 위)':isStoreX(it.x)?' (보관 공간)':'')).join(' · ');box.append(u);}
  if(!R.moved.length&&!R.nudged.length&&!(R.added&&R.added.length))box.append(el('div',null,'자리를 옮겨야 할 가구는 없었어요.'));
  dialog('실측 치수 반영',[box],[{label:'확인',value:1,primary:true}]);}
const LS={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}}};
function autosave(){LS.set('sj1315-auto',snap());}
// 옛 형식(사각형 [x0,z0,x1,z1])도 다각형으로 바꿔 읽음
function staffNorm(a){const out=[];for(const P of a||[]){if(Array.isArray(P)&&P.length===4&&P.every(v=>isFinite(v)))out.push([[P[0],P[1]],[P[2],P[1]],[P[2],P[3]],[P[0],P[3]]]);else if(Array.isArray(P)&&P.length>=3&&P.every(p=>Array.isArray(p)&&p.length===2&&isFinite(p[0])&&isFinite(p[1])))out.push(P.map(p=>[+p[0],+p[1]]));}return out;}
var SNAPC=null;const staffPolys=()=>{if(!SNAPC||SNAPC.k!==STAFF){const R=(STAFF||[]).map(P=>P.map(p=>[p[0],Math.min(p[1],TL)]));let S=R;try{S=staffSnap(R);}catch(e){S=R;}SNAPC={k:STAFF,v:S};}return SNAPC.v;};
/* v230: 경계를 45°·90° 선에 맞추고, 그 선 위에 파티션이 있으면 파티션 자리(방 쪽 면)에 벽을 둠 */
function staffSnap(R){return R.map(P=>{const n=P.length;if(n<3)return P;const nL=p=>p[0]<.16,nR=p=>p[0]>W-.16,nT=p=>p[1]>TL-.16,nB=p=>p[1]<.16,lines=[];
  for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],L_=Math.hypot(dx,dz)||1;
    if(nL(a)&&nL(b)){lines.push({p:[0,a[1]],d:[0,1]});continue;}if(nR(a)&&nR(b)){lines.push({p:[W,a[1]],d:[0,1]});continue;}if(nT(a)&&nT(b)){lines.push({p:[a[0],TL],d:[1,0]});continue;}if(nB(a)&&nB(b)){lines.push({p:[a[0],0],d:[1,0]});continue;}
    const ang=Math.round(Math.atan2(dz,dx)/(Math.PI/4))*(Math.PI/4),d=[Math.cos(ang),Math.sin(ang)];let p=[(a[0]+b[0])/2,(a[1]+b[1])/2];const nx=-d[1],nz=d[0];
    for(const it of items){const T=types[it.type];if(!T||(T.kind!=='polepart'&&T.kind!=='fabricscreen')||isStoreX(it.x))continue;const r=it.rot*Math.PI/180;if(Math.abs(Math.cos(r)*d[1]-(-Math.sin(r))*d[0])>.08)continue;
      const off=(it.x-p[0])*nx+(it.z-p[1])*nz,t=(it.x-p[0])*d[0]+(it.z-p[1])*d[1];if(Math.abs(off)>.4||Math.abs(t)>L_/2+.1)continue;const side=inPolyS(P,p[0]+nx*.25,p[1]+nz*.25)?1:-1,sh=Math.max(0,(.15-dimsOf(it).d)/2);p=[it.x+nx*side*sh,it.z+nz*side*sh];break;}
    lines.push({p,d});}
  const X=(l1,l2,f)=>{const c=l1.d[0]*l2.d[1]-l1.d[1]*l2.d[0];if(Math.abs(c)<1e-6)return f;const t=((l2.p[0]-l1.p[0])*l2.d[1]-(l2.p[1]-l1.p[1])*l2.d[0])/c,q=[+(l1.p[0]+l1.d[0]*t).toFixed(4),+(l1.p[1]+l1.d[1]*t).toFixed(4)];return(isFinite(q[0])&&isFinite(q[1])&&Math.hypot(q[0]-f[0],q[1]-f[1])<.8)?q:f;};
  return P.map((q,i)=>X(lines[(i-1+n)%n],lines[i],q));});}
function inPolyS(P,x,z){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,zi]=P[i],[xj,zj]=P[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c;}return c;}
function dPolyEdge(P,x,z){let d=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++){const[ax,az]=P[j],[bx_,bz]=P[i],vx=bx_-ax,vz=bz-az,L2=vx*vx+vz*vz||1e-9,t=Math.max(0,Math.min(1,((x-ax)*vx+(z-az)*vz)/L2));d=Math.min(d,Math.hypot(x-ax-t*vx,z-az-t*vz));}return d;}
const STAFF_KEEP=new Set(['polepart','fabricscreen']);
const inStaff=(x,z,m)=>!!STAFF&&staffPolys().some(P=>inPolyS(P,x,z)||(m&&dPolyEdge(P,x,z)<m));
function stripStaff(str){return str;try{const o=JSON.parse(str);if(!Array.isArray(o.staff)||!o.staff.length)return str;const S0=STAFF;STAFF=staffNorm(o.staff);const T=o.types||{};o.items=o.items.filter(i=>{const k=(T[i.type]||types[i.type]||{}).kind;return!(inStaff(i.x,i.z)&&!STAFF_KEEP.has(k));});STAFF=S0;return JSON.stringify(o);}catch(e){return str;}}
let VISITOR=true,PREVIEW=false,ADMIN=false; // 처음엔 방문자 화면. 소유자·편집자가 확인되면 관리자 화면으로
function setStore(on){STOREON=!!on;storeG.visible=STOREON&&!VISITOR;for(const it of items)if(isStoreX(it.x)){const g=objs.get(it.id);if(!g||(!!g.userData.lazy)===!STOREON)continue;rebuild(it);}try{staffBuild();}catch(_){}const b=document.getElementById('bStore');if(b){b.classList.toggle('on',STOREON);b.textContent=STOREON?'📦 보관 공간 접기':'📦 보관 공간';}}
function setVisitor(v){VISITOR=v;document.body.classList.toggle('visitor',v);storeG.visible=STOREON&&!v;try{staffBuild();}catch(e){}if(v){setLock(true);if(selId!=null)select(null);}}
function changed(){if(VISITOR)return;autosave();window.__cloudDirty&&window.__cloudDirty();}

