// ---------------- 선택 표시 ----------------
const NEON=0x39ff14,selBox=new THREE.Box3(),selHelper=new THREE.Box3Helper(selBox,NEON);selHelper.visible=false;selHelper.material.depthTest=false;selHelper.material.transparent=true;selHelper.renderOrder=10;scene.add(selHelper);
// 선택한 가구를 형광 연두로 칠해서 또렷하게 보이게
let hiG=null,hiList=[],selMore=new Set(); // selMore: Shift+클릭으로 함께 선택한 가구
const hiOff=g=>g.traverse(o=>{if(o.isMesh&&o.userData.m0){o.material.dispose&&o.material.dispose();o.material=o.userData.m0;delete o.userData.m0;}});
const hiOn=g=>g.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)&&o.material.emissive&&!o.userData.m0){o.userData.m0=o.material;const m=o.material.clone();m.color=m.color.clone().lerp(new THREE.Color(NEON),.55);if(m.map)m.map=null,m.needsUpdate=true;m.emissive=new THREE.Color(NEON);m.emissiveIntensity=.6;o.material=m;}});
function setHi(gs){gs=(Array.isArray(gs)?gs:[gs]).filter(Boolean);for(const g of hiList)if(!gs.includes(g))hiOff(g);for(const g of gs)if(!hiList.includes(g))hiOn(g);hiList=gs;hiG=gs[0]||null;}
const allSel=()=>[selId,...selMore].filter(id=>id!=null&&items.some(i=>i.id===id));
function multiRoots(){const L=allSel().map(id=>items.find(i=>i.id===id));const inStack=new Set();for(const it of L)for(const s of stackOf(it))inStack.add(s.id);return L.filter(it=>!inStack.has(it.id));}
function groupIds(id){const it=items.find(i=>i.id===id);if(!it||!it.grp)return[id];return items.filter(j=>j.grp===it.grp).map(j=>j.id);}
function selectGroup(id){select(id);const g=groupIds(id);if(g.length>1){for(const x of g)if(x!==id)selMore.add(x);updateSel();}}
function toggleSel(id){const g=groupIds(id);if(selId==null){selectGroup(id);return;}const cur=new Set(allSel());
  if(g.every(x=>cur.has(x))){for(const x of g){cur.delete(x);}const rest=[...cur];if(!rest.length){select(null);return;}selId=rest.includes(selId)?selId:rest[0];selMore=new Set(rest.filter(x=>x!==selId));updateSel();return;}
  for(const x of g)if(x!==selId)selMore.add(x);updateSel();}
function makeGroup(){const L=allSel().map(id=>items.find(i=>i.id===id));if(L.length<2)return;pushUndo();const gid=Math.max(0,...items.map(i=>i.grp||0))+1;for(const j of L)j.grp=gid;changed();updateSel();toast(`${L.length}개를 그룹으로 묶었어요 · 하나만 클릭해도 함께 선택돼요`);}
function breakGroup(){const L=allSel().map(id=>items.find(i=>i.id===id));pushUndo();for(const j of L)delete j.grp;changed();updateSel();toast('그룹을 풀었어요');}
// 여러 가구를 한 덩어리로 이동/회전(위에 얹힌 것 포함). 막히면 아무것도 안 움직임
function moveMulti(roots,dx,dz,deg,pv){const all=[];for(const r of roots)for(const j of[r,...stackOf(r)])if(!all.includes(j))all.push(j);const ex=new Set(all.map(j=>j.id)),a=(deg||0)*Math.PI/180,c=Math.cos(a),sn=Math.sin(a);
  const plan=all.map(j=>{let x=j.x,z=j.z;if(deg){const rx=x-pv[0],rz=z-pv[1];x=pv[0]+rx*c+rz*sn;z=pv[1]-rx*sn+rz*c;}return{j,x:x+dx,z:z+dz,rot:j.rot+(deg||0)};});
  for(const q of plan){const k=types[q.j.type].kind,dm=dimsOf(q.j);if(CEIL.has(k)&&isStoreX(q.x))return false;if(blockedB(mkBox(dm,q.x,q.z,q.rot,q.j.y||0,k,clrOf(q.j.type,dm)),ex))return false;}
  for(const r of roots){const y=r.y||0;if(y<.005||CEIL.has(types[r.type].kind)||FLOATK.has(types[r.type].kind))continue;const q=plan.find(o=>o.j===r),t=supTop(r,q.x,q.z,ex,y,q.rot);if(Math.abs(t.y-y)>.01)return false;}
  for(const q of plan){q.j.x=q.x;q.j.z=q.z;q.j.rot=q.rot;}for(const q of plan)sync(q.j);return true;}
// 두 가구 사이 간격: 서로 떨어진 방향(가로 x / 세로 z)을 찾아 바닥 테두리끼리의 거리
function gapInfo(a,b){const A=footOf(a).b,B=footOf(b).b,gx=Math.max(B.x0-A.x1,A.x0-B.x1),gz=Math.max(B.z0-A.z1,A.z0-B.z1);
  let ax;if(gx>=0||gz>=0)ax=gx>=gz?'x':'z';else{const cx=Math.abs((A.x0+A.x1)-(B.x0+B.x1))/((A.x1-A.x0)+(B.x1-B.x0)),cz=Math.abs((A.z0+A.z1)-(B.z0+B.z1))/((A.z1-A.z0)+(B.z1-B.z0));ax=cx>=cz?'x':'z';}
  return{ax,gap:ax==='x'?gx:gz,A,B};}
function setGap(rts,g){const base=rts.find(r=>r.id===selId)||rts[0],mov=rts.find(r=>r!==base),G=gapInfo(base,mov),A=G.A,B=G.B,ax=G.ax;
  const sideB=ax==='x'?((B.x0+B.x1)>(A.x0+A.x1)?1:-1):((B.z0+B.z1)>(A.z0+A.z1)?1:-1);
  const d=ax==='x'?(sideB>0?(A.x1+g)-B.x0:(A.x0-g)-B.x1):(sideB>0?(A.z1+g)-B.z0:(A.z0-g)-B.z1);
  if(Math.abs(d)<.0005){toast('이미 그 간격이에요');return;}const before=snap();
  const tryMv=(it,dd)=>moveGroup(it,it.x+(ax==='x'?dd:0),it.z+(ax==='z'?dd:0),it.y||0,0);
  if(tryMv(mov,d)){pushUndo(before);changed();updateSel();toast(`#${base.uid}와 #${mov.uid} 사이를 ${Math.round(g*100)}cm로 맞췄어요`);return;}
  if(tryMv(base,-d)){pushUndo(before);changed();updateSel();toast(`#${mov.uid} 쪽이 막혀서 기준 가구 #${base.uid}를 움직여 ${Math.round(g*100)}cm로 맞췄어요`);return;}
  toast('그 간격으로 띄우면 벽이나 다른 가구에 부딪혀요');}
// ---- 정렬 스냅: 끌고 있는 가구의 왼쪽·가운데·오른쪽(앞·가운데·뒤) 선을 주변 가구의 선에 맞춤 ----
// 커서 위치에서 매번 새로 계산하므로, 4cm 이상 벗어나면 자연스럽게 풀려 다른 방향으로 움직일 수 있어요
const ALN=.04;
function alignSnap(it,x,z,ex){const dm=dimsOf(it),b0=aabb(cornersD(dm,0,0,it.rot)),zone=isStoreX(x);let bx=null,bz=null;
  const mine=[b0.x0,(b0.x0+b0.x1)/2,b0.x1],mineZ=[b0.z0,(b0.z0+b0.z1)/2,b0.z1];
  for(const o of items){if(ex.has(o.id))continue;const k=types[o.type].kind;if(['books','person','dog'].includes(k)||CEIL.has(k)||isStoreX(o.x)!==zone)continue;if((o.y||0)>.005&&baseOf(o)!==o)continue;
    if(Math.hypot(o.x-x,o.z-z)>3)continue;const ob=footOf(o).b,ox=[ob.x0,(ob.x0+ob.x1)/2,ob.x1],oz=[ob.z0,(ob.z0+ob.z1)/2,ob.z1];
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){const dx=ox[j]-(x+mine[i]);if(Math.abs(dx)<ALN&&(!bx||Math.abs(dx)<Math.abs(bx.d)-1e-4||(Math.abs(Math.abs(dx)-Math.abs(bx.d))<1e-4&&i===1&&j===1)))bx={d:dx,v:ox[j],o:ob,mid:i===1&&j===1};
      const dz=oz[j]-(z+mineZ[i]);if(Math.abs(dz)<ALN&&(!bz||Math.abs(dz)<Math.abs(bz.d)-1e-4||(Math.abs(Math.abs(dz)-Math.abs(bz.d))<1e-4&&i===1&&j===1)))bz={d:dz,v:oz[j],o:ob,mid:i===1&&j===1};}}
  return{sx:bx?x+bx.d:null,sz:bz?z+bz.d:null,gx:bx,gz:bz};}
const guideG=new THREE.Group();scene.add(guideG);const guideM=new THREE.LineDashedMaterial({color:0x00b3d6,dashSize:.06,gapSize:.04,depthTest:false,transparent:true});const guideMm=new THREE.LineDashedMaterial({color:0xff3d8b,dashSize:.06,gapSize:.04,depthTest:false,transparent:true});
function hideGuides(){if(guideG.children.length)guideG.remove(...guideG.children);}
function showGuides(it,a){hideGuides();const me=footOf(it).b;
  const line=(p0,p1,mid)=>{const g=new THREE.BufferGeometry().setFromPoints([p0,p1]);const l=new THREE.Line(g,mid?guideMm:guideM);l.computeLineDistances();l.renderOrder=20;guideG.add(l);};
  if(a.gx&&Math.abs(a.sx-it.x)<.001){const v=a.gx.v,z0=Math.min(me.z0,a.gx.o.z0)-.15,z1=Math.max(me.z1,a.gx.o.z1)+.15;line(new THREE.Vector3(v,.02,z0),new THREE.Vector3(v,.02,z1),a.gx.mid);}
  if(a.gz&&Math.abs(a.sz-it.z)<.001){const v=a.gz.v,x0=Math.min(me.x0,a.gz.o.x0)-.15,x1=Math.max(me.x1,a.gz.o.x1)+.15;line(new THREE.Vector3(x0,.02,v),new THREE.Vector3(x1,.02,v),a.gz.mid);}}
// ---- 렉·연결판 윗면을 우체국 박스로 꽉 채우기 (천장 아래 남는 높이 안에서, 큰 박스부터 빈틈에 작은 박스) ----
function fillTops(list,quiet){const ovF=(a,b)=>a.x0<b.x1-.003&&b.x0<a.x1-.003&&a.z0<b.z1-.003&&b.z0<a.z1-.003;const BT=['box6','box5','box4','box3'].filter(t=>types[t]);let n=0;const made=[];
  const plats=list.filter(p=>['rack','board'].includes(types[p.type].kind)).map(p=>({p,top:boxOf(p).y1,r:footOf(p).b})).sort((a,b)=>b.top-a.top);
  for(const P of plats){const room=H-P.top-.01;if(room<.15)continue;const R=P.r,E={x0:R.x0-.6,x1:R.x1+.6,z0:R.z0-.6,z1:R.z1+.6};
    const obs=[];for(const j of items){const k=types[j.type].kind;if(CEIL.has(k)||k==='person'||k==='dog')continue;const J=boxOf(j);if(J.y1<=P.top+.002||J.y0>=P.top+room)continue;const a=aabb(J.C);if(ovF(a,E))obs.push(a);}
    for(const t of BT){const T=types[t];if(T.h>room)continue;
      for(const rot of[0,90]){const w=rot?T.d:T.w,d=rot?T.w:T.d;if(w>R.x1-R.x0+.005||d>R.z1-R.z0+.005)continue;
        for(let z=R.z0+d/2;z<=R.z1-d/2+.003;z+=.01)for(let x=R.x0+w/2;x<=R.x1-w/2+.003;x+=.01){
          const q={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2};let hit=false;for(const o of obs)if(ovF(q,o)){hit=true;break;}if(hit)continue;
          const it={id:-1,type:t,x,z,rot,y:P.top},B=mkBox({w:T.w,d:T.d,h:T.h},x,z,rot,P.top,'carton');
          if(blockedB(B,new Set([-1])))continue;const S=supTop(it,x,z,new Set([-1]),P.top+.005,rot);if(Math.abs(S.y-P.top)>.006)continue;
          const nb={id:nextId++,type:t,x,z,rot,y:P.top};items.push(nb);addObj(nb);made.push(nb);n++;obs.push(q);}}}}
  if(!quiet)toast(n?`우체국 박스 ${n}개로 윗면을 채웠어요 · 실행 취소로 되돌릴 수 있어요`:'채울 빈 윗면이 없어요');return made;}
function rotateMulti(deg){const roots=multiRoots();if(!roots.length)return;const pv=[roots.reduce((a,r)=>a+r.x,0)/roots.length,roots.reduce((a,r)=>a+r.z,0)/roots.length];const before=snap();
  if(!moveMulti(roots,0,0,deg,pv)){toast('주변이 막혀서 함께 회전할 수 없어요');return;}pushUndo(before);changed();updateSel();}
function delMulti(){const L=allSel().map(id=>items.find(i=>i.id===id));pushUndo();const rest=[];for(const it of L){const st=stackOf(it);const i=items.indexOf(it);if(i<0)continue;furnRoot.remove(objs.get(it.id));objs.delete(it.id);items.splice(i,1);rest.push(...st);}
  settle(rest.filter(j=>items.includes(j)));selMore.clear();select(null);changed();toast(`${L.length}개를 지웠어요`);}
const distGeo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]);
const distLine=new THREE.Line(distGeo,new THREE.LineBasicMaterial({color:0xd9822b,depthTest:false}));distLine.renderOrder=9;distLine.visible=false;scene.add(distLine);
let distMid=null;
function select(id){const prev=selId;selMore.clear();selId=id;updateSel();
  if(id==null){if(selMode==='float')dockSel();}
  else if(id!==prev&&selMode==='float')requestAnimationFrame(()=>placeSelNear());}
// ---- '선택한 가구' 창: 오른쪽 클릭으로 가구 옆에 띄우기, 머리를 끌어 옮기기 ----
// dock: 오른쪽 아래 제자리 · float: 선택한 가구를 따라다님 · pinned: 사용자가 옮겨 둔 자리에 고정
let selMode='dock',hd=null;
function setFold(shut){const p=$('sel');p.classList.toggle('shut',shut);$('selFold').textContent=shut?'펼치기':'접기';}
function dockSel(){selMode='dock';const p=$('sel');Object.assign(p.style,{left:'',top:'',right:'',bottom:''});p.classList.remove('float');$('selDock').hidden=true;}
function putSel(x,y){const p=$('sel'),r=p.getBoundingClientRect();x=Math.max(8,Math.min(innerWidth-r.width-8,x));y=Math.max(8,Math.min(innerHeight-r.height-8,y));Object.assign(p.style,{left:x+'px',top:y+'px',right:'auto',bottom:'auto'});p.classList.add('float');$('selDock').hidden=false;}
function placeSelNear(){const it=items.find(i=>i.id===selId);if(!it)return;selMode='float';setFold(false);const p=$('sel');
  // 가구의 화면상 영역을 구해 그 옆(오른쪽 → 왼쪽 → 아래 → 위 순)에 창을 띄움
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const v=new THREE.Vector3(),cr=cv.getBoundingClientRect();
  for(let i=0;i<8;i++){v.set(i&1?selBox.max.x:selBox.min.x,i&2?selBox.max.y:selBox.min.y,i&4?selBox.max.z:selBox.min.z).project(camera);const sx=cr.left+(v.x+1)/2*cr.width,sy=cr.top+(1-v.y)/2*cr.height;x0=Math.min(x0,sx);x1=Math.max(x1,sx);y0=Math.min(y0,sy);y1=Math.max(y1,sy);}
  Object.assign(p.style,{right:'auto',bottom:'auto'});const r=p.getBoundingClientRect(),pw=r.width,ph=r.height,m=16;let x,y;
  if(x1+m+pw<=innerWidth-8){x=x1+m;y=(y0+y1)/2-ph/2;}else if(x0-m-pw>=8){x=x0-m-pw;y=(y0+y1)/2-ph/2;}
  else if(y1+m+ph<=innerHeight-8){y=y1+m;x=(x0+x1)/2-pw/2;}else{y=y0-m-ph;x=(x0+x1)/2-pw/2;}
  putSel(x,y);}
$('selHead').addEventListener('pointerdown',e=>{if(e.button!==0||e.target.tagName==='I')return;const r=$('sel').getBoundingClientRect();hd={sx:e.clientX,sy:e.clientY,x:r.left,y:r.top,moved:false};$('selHead').setPointerCapture(e.pointerId);});
$('selHead').addEventListener('pointermove',e=>{if(!hd)return;const dx=e.clientX-hd.sx,dy=e.clientY-hd.sy;if(!hd.moved&&Math.hypot(dx,dy)<4)return;hd.moved=true;selMode='pinned';putSel(hd.x+dx,hd.y+dy);});
$('selHead').addEventListener('pointerup',e=>{if(!hd)return;const m=hd.moved;hd=null;if(!m&&e.target.tagName!=='I')setFold(!$('sel').classList.contains('shut'));});
$('selFold').onclick=()=>setFold(!$('sel').classList.contains('shut'));$('selDock').onclick=()=>dockSel();
window.addEventListener('resize',()=>{if(selMode!=='dock'){const r=$('sel').getBoundingClientRect();putSel(r.left,r.top);}});
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
let SYSSEC='f0',SYSSHF=null;
function alBtns(it,tag,edit){const w=el('div');w.style.cssText='display:flex;gap:4px;align-items:center;margin-top:3px;flex-wrap:wrap';const l=el('span',null,'앞줄 정렬');l.style.cssText='font-size:11px;color:var(--sub)';w.append(l);const cur=(it.rowAl&&it.rowAl[tag])||'c';
  for(const[v,t]of[['l','왼쪽'],['c','가운데'],['r','오른쪽']]){const b=el('button','b'+(cur===v?' on':''),t);b.style.cssText='font-size:11.5px;padding:2px 8px';b.onclick=()=>edit(()=>{if(!it.rowAl)it.rowAl={};if(v==='c')delete it.rowAl[tag];else it.rowAl[tag]=v;if(!Object.keys(it.rowAl).length)delete it.rowAl;});w.append(b);}return w;}
function sysCfg(it,key){const T=types[it.type],P=sysP(T,dimsOf(it),it),s=key[0]==='f'?1:-1,j=+key.slice(1);if(!it.cfg)it.cfg={};if(!it.cfg[key]){const L=secShelves(T,P,s,j,it).filter(e=>e.k>0);it.cfg[key]={L:L.map(e=>[Math.round(e.y*1000)/10,e.t==='mag'?'d':'f',(e.bk||[]).slice()].concat(e.rows?[e.rows.map(r=>(r||[]).slice())]:[]))};}return it.cfg[key];}
/* 책 위치 → 목록: {key,t:'m'|'f'|'c',k,r} */
function bkList(it,L,make){if(L.t==='c'){if(!it.cb)it.cb={};if(!it.cb[L.key]){if(!make)return null;it.cb[L.key]=[[],[]];}const c=it.cb[L.key];while(c.length<2)c.push([]);c[L.r]=c[L.r]||[];return c[L.r];}
  const cf=sysCfg(it,L.key),e=cf.L[L.k-1];if(!e)return null;if(L.t==='m'){e[2]=e[2]||[];return e[2];}if(!e[3])e[3]=[[],[]];e[3][L.r]=e[3][L.r]||[];return e[3][L.r];}
function bkTidy(it){if(it.cb)for(const k in it.cb){const c=it.cb[k];if(!(c[0]||[]).length&&!(c[1]||[]).length)delete it.cb[k];}}
function bookDrop(it,src,n,hit){const T=types[it.type],P=sysP(T,dimsOf(it),it),avail=P.bw-.02+1e-6,ud=hit.object.userData;let dst=null,at=null;
  const rowAt=(key,dz)=>{const s=key[0]==='f'?1:-1,o=objs.get(it.id),lp=o.worldToLocal(hit.point.clone()),z0=P.pz+s*.02;return Math.abs(lp.z-z0)<dz/2?0:1;};
  if(ud.bloc){const[key,t,k,r,i]=ud.bloc.split('|');dst={key,t,k:+k,r:+r};at=+i;}
  else if(ud.shf){const[key,k]=ud.shf.split(':'),s=key[0]==='f'?1:-1,j=+key.slice(1),e=secShelves(T,P,s,j,it).find(q=>q.k===+k);if(!e)return'';dst=e.t==='mag'?{key,t:'m',k:+k,r:0}:{key,t:'f',k:+k,r:rowAt(key,P.sh)};}
  else if(ud.drw){dst={key:ud.drw,t:'c',k:0,r:rowAt(ud.drw,P.sd)};}
  if(!dst)return'';const before=snap(),A=bkList(it,src,false),B=bkList(it,dst,true);if(!A||!B){return'여기에는 놓을 수 없어요';}
  const ia=A.indexOf(n);if(ia<0)return'';
  if(A===B){A.splice(ia,1);let j=at==null?A.length:Math.min(at,A.length);A.splice(j,0,n);}
  else{const B2=B.slice();if(at==null)B2.push(n);else B2.splice(at,0,n);
    if(bkW(B2,it)<=avail){A.splice(ia,1);B.length=0;B.push(...B2);}
    else if(at!=null){const m=B[at],A2=A.slice();A2[ia]=m;const B3=B.slice();B3[at]=n;if(bkW(A2,it)<=avail&&bkW(B3,it)<=avail){A[ia]=m;B[at]=n;}else{return'자리가 부족해요';}}
    else return'자리가 부족해요';}
  bkTidy(it);pushUndo(before);rebuild(it);changed();updateSel();return'ok';}
const snapH=v=>Math.round(v/2.5)*2.5;
function sysShelfStep(it,dir){if(SYSSHF==null||SYSSHF<1)return false;const T=types[it.type],P=sysP(T,dimsOf(it),it),s=SYSSEC[0]==='f'?1:-1,j=+SYSSEC.slice(1);const L=secShelves(T,P,s,j,it).filter(e=>e.k>0),i=SYSSHF-1;if(!L[i])return false;
  pushUndo();if(!it.cfg)it.cfg={};if(!it.cfg[SYSSEC])it.cfg[SYSSEC]={L:L.map(e=>[Math.round(e.y*1000)/10,e.t==='mag'?'d':'f',(e.bk||[]).slice()])};const c=it.cfg[SYSSEC].L[i],H=dimsOf(it).h*100,lo=ndr(it,s,j)?15:67.5;
  c[0]=Math.max(lo,Math.min(H-8,snapH(c[0]+dir*2.5)));rebuild(it);reseatBooks(it);changed();updateSel();toast(`${i+1}단 선반 ${c[0]}cm`);return true;}
function sysPanel(it,T,body){const P=sysP(T,dimsOf(it),it),secs=[];
  for(const s of P.sides)for(let j=0;j<P.nb;j++){const vj=s>0?j:P.nb-1-j;secs.push([secKey(s,j),(s>0?'앞면 ':'뒷면 ')+(P.nb===2?(vj?'오른쪽':'왼쪽'):(vj+1)+'번째')+' 칸',s,j,vj]);}
  secs.sort((a,b)=>b[2]-a[2]||a[4]-b[4]);if(!secs.some(q=>q[0]===SYSSEC))SYSSEC=secs[0][0];
  const sm='font-size:11px;color:var(--sub)',box=el('div');box.style.cssText='margin-top:8px;padding-top:6px;border-top:1px solid rgba(128,128,128,.3)';body.append(box);
  const hd=el('div',null,'칸별 선반 구성 (기둥 기준)');hd.style.cssText='font-size:12px;font-weight:600;margin-bottom:4px';box.append(hd);
  const sg=el('div','grid');sg.style.gridTemplateColumns='1fr 1fr';for(const q of secs){const b=el('button','b'+(q[0]===SYSSEC?' on':''),q[1]);b.onclick=()=>{SYSSEC=q[0];updateSel();};sg.append(b);}box.append(sg);
  const[key,,s,j]=secs.find(q=>q[0]===SYSSEC);
  {const off=ndr(it,s,j),door=drDoorAt(it,s,j),dw=el('div');dw.style.cssText='display:flex;gap:4px;align-items:center;margin-top:6px;flex-wrap:wrap';const lb=el('span',null,'맨 아래 서랍');lb.style.cssText='font-size:11px;color:var(--sub);min-width:52px';dw.append(lb);
    const mk=(t,on,fn)=>{const b=el('button','b'+(on?' on':''),t);b.style.fontSize='11.5px';b.onclick=fn;dw.append(b);return b;};
    const go=(o,msg)=>{pushUndo();sysDrSet(it,s,j,o);rebuild(it);changed();updateSel();toast(msg);};
    mk('통짜',!off&&!door,()=>go({off:false,door:false},'통짜 서랍으로 바꿨어요'));mk('좌우 여닫이',!off&&door,()=>go({off:false,door:true},'좌우 여닫이로 바꿨어요'));
    mk('없음',off,()=>{if(off)return;go({off:true},'서랍을 뺐어요 · 아래는 비어 있어요');});
    const ht=el('div',null,'3D 화면에서 서랍을 누르면 그 칸이 선택돼요');ht.style.cssText='font-size:10.5px;color:var(--sub);width:100%';dw.append(ht);box.append(dw);}
  const L=secShelves(T,P,s,j,it).filter(e=>e.k>0),H=Math.round(dimsOf(it).h*100);
  const cfgOf=()=>{if(!it.cfg)it.cfg={};if(!it.cfg[key])it.cfg[key]={L:L.map(e=>[Math.round(e.y*100),e.t==='mag'?'d':'f',(e.bk||[]).slice()])};return it.cfg[key];};
  const edit=(fn,re)=>{pushUndo();fn();rebuild(it);if(re)reseatBooks(it);changed();updateSel();};
  const row=(lab,...ch)=>{const r=el('div');r.style.cssText='display:flex;gap:4px;align-items:center;margin-top:4px;flex-wrap:wrap';const l=el('span',null,lab);l.style.cssText=sm+';min-width:52px';r.append(l,...ch);box.append(r);return r;};
  const sel=(opts,v,fn)=>{const e=el('select');e.style.cssText='font-size:12px;max-width:100%';for(const[a,b]of opts){const o=el('option',null,b);o.value=a;if(String(a)===String(v))o.selected=true;e.append(o);}e.onchange=()=>fn(e.value);return e;};
  const num=(v,mn,mx,fn,w)=>{const e=el('input');e.type='number';e.min=mn;e.max=mx;e.value=v;e.style.cssText='width:'+(w||58)+'px;font-size:12px';e.onchange=()=>{const x=Math.round(+e.value);if(!isFinite(x)){e.value=v;return;}fn(Math.max(mn,Math.min(mx,x)));};return e;};
  const lo=ndr(it,s,j)?15:67.5,avail=P.bw-.02;
  // 책 고르기: 선반 폭(약 80cm) 안에 들어가는 만큼 추가, 이미 어딘가 놓인 책은 ✓ 표시하고 고를 수 없음
  const bkPick=(cur,set,_a,pad)=>{const AV=typeof _a==='number'?_a:avail;const w=el('div');w.style.cssText='width:100%;'+(pad?'':'padding-left:56px')+';display:flex;flex-direction:column;gap:3px;margin-top:3px';const used=placedBooks();
    const opt=(n,base)=>{const b=BKM[n],mine=base.includes(n),fits=bkW(base.filter(x=>x!==n).concat([n]),it)<=AV+1e-6;const dis=(used.has(n)&&!mine)||!fits;return[n,(used.has(n)?'✓ ':'')+b.t+` (${b.w}mm)`+(!fits&&!used.has(n)?' · 자리 부족':''),dis];};
    const mk=(v,base,onv,first)=>{const e=el('select');e.style.cssText='font-size:12px;max-width:100%';const o0=el('option',null,first);o0.value='';e.append(o0);for(const b of BOOKS){const[n,l,dis]=opt(b.n,base);const o=el('option',null,l);o.value=n;if(dis&&n!==v)o.disabled=true;if(n===v)o.selected=true;e.append(o);}e.onchange=()=>onv(e.value?+e.value:0);return e;};
    cur.forEach((n,q)=>w.append(mk(n,cur.filter((_,k)=>k!==q),v=>{const c=cur.slice();if(v)c[q]=v;else c.splice(q,1);set(c);},'— 빼기 —')));
    const left=AV-bkW(cur,it)-(cur.length?.008:0),can=BOOKS.some(b=>!used.has(b.n)&&bkD(it,b.n).w<=left+1e-6);
    if(can)w.append(mk(0,cur,v=>{if(v)set(cur.concat([v]));},'+ 책 추가'));
    const n_=el('div',null,`${cur.length}권 · 남은 폭 ${Math.max(0,Math.round(left*1000))}mm`);n_.style.cssText=sm;w.append(n_);return w;};
  row('선반 수',sel([1,2,3,4,5].map(n=>[n,n+'단']),L.length,v=>edit(()=>{const c=cfgOf();v=+v;while(c.L.length>v)c.L.pop();while(c.L.length<v){const t=c.L.length?c.L[c.L.length-1][0]:lo-45;c.L.push([Math.min(H-8,t+45),'f',[]]);}},1)));
  const nt=el('div',null,'높이는 바닥에서 선반 윗면까지 cm · 기둥 구멍 2.5cm 단위 · 3D에서 선반을 누르고 ↑↓로도 조절');nt.style.cssText=sm+';margin-top:2px';box.append(nt);
  L.forEach((e,i)=>{const cur=Math.round(e.y*1000)/10,setH=v=>edit(()=>{cfgOf().L[i][0]=Math.max(lo,Math.min(H-8,snapH(v)));},1);
    const hin=el('input');hin.type='number';hin.step='2.5';hin.min=lo;hin.max=H-8;hin.value=cur;hin.style.cssText='width:58px;font-size:12px';hin.onchange=()=>{const x=+hin.value;if(!isFinite(x)){hin.value=cur;return;}setH(x);};
    const up=el('button','b','▲'),dn=el('button','b','▼');for(const b of[up,dn])b.style.cssText='font-size:10px;padding:1px 5px';up.onclick=()=>setH(cur+2.5);dn.onclick=()=>setH(cur-2.5);
    const r=row((i+1)+'단',dn,hin,up,el('span',null,'cm'),
      sel([['f','평선반'],['d','디스플레이 선반']],e.t==='mag'?'d':'f',v=>edit(()=>{const q=cfgOf().L[i];q[1]=v;if(!q[2])q[2]=[];if(v==='d'&&q.length>3)q.length=3;if(v==='f')q[2]=[];},1)));
    if(SYSSHF===i+1){r.style.background='rgba(255,200,60,.18)';r.style.borderRadius='6px';}
    if(e.t==='mag'&&e.cust){const w=bkPick(e.bk||[],v=>edit(()=>{cfgOf().L[i][2]=v;}),P.bw-.02-(shTag(it,key,i+1)?TAGW+.022:0));r.after(w);
      {const tr=el('div');tr.style.cssText='width:100%;padding-left:56px;display:flex;gap:4px;align-items:center;margin-top:3px';const lb=el('span',null,'카테고리 태그');lb.style.cssText=sm;const ti=el('input');ti.placeholder='영문 (예: SCRIPTS)';ti.maxLength=32;ti.value=shTag(it,key,i+1);ti.style.cssText='font-size:12px;width:150px;text-transform:uppercase';ti.oninput=()=>{ti.value=ti.value.replace(/[^A-Za-z0-9 &\-\/'.]/g,'');};ti.onchange=()=>edit(()=>{const c=cfgOf(),v=ti.value.trim().toUpperCase();if(v){c.T=c.T||{};c.T[i+1]=v;}else if(c.T){delete c.T[i+1];if(!Object.keys(c.T).length)delete c.T;}},1);const hn=el('span',null,'노란 카드가 선반 맨 왼쪽에 붙어요');hn.style.cssText=sm;tr.append(lb,ti,hn);w.before(tr);}}
    else if(e.t==='flat'&&e.cust){const w=el('div');w.style.cssText='width:100%;padding-left:56px';const R=e.rows||[[],[]];['뒷줄','앞줄'].forEach((lab,q)=>{const l=el('div',null,lab+' (눕혀 놓기)');l.style.cssText=sm+';margin-top:3px';w.append(l,bkPick(R[q]||[],v=>edit(()=>{const c=cfgOf().L[i];const rr=(c[3]||[[],[]]).map(x=>(x||[]).slice());rr[q]=v;c[3]=rr;if(!rr[0].length&&!rr[1].length)c.length=3;},1),null,1));if(q===1)w.append(alBtns(it,key+'|f|'+(i+1),edit));if(q===0){const tk=key+':'+(i+1),on=Array.isArray(it.cbTilt)&&it.cbTilt.includes(tk),tb=el('button','b'+(on?' on':''),on?'뒷줄 45° 세움 ✓':'뒷줄 45°로 세우기');tb.style.cssText='font-size:11.5px;margin-top:3px';tb.onclick=()=>edit(()=>{let T_=(it.cbTilt||[]).filter(x=>x!==tk);if(!on)T_.push(tk);if(T_.length)it.cbTilt=T_;else delete it.cbTilt;});w.append(tb);}});r.after(w);}
    else if(e.t==='mag'){const w=el('div',null,'책을 고르려면 선반 높이나 종류를 한 번 바꾸거나 아래 버튼을 눌러 주세요');w.style.cssText=sm+';padding-left:56px';r.after(w);const b=el('button','b','이 디스플레이 선반에 책 놓기');b.style.cssText='margin-left:56px;margin-top:3px';b.onclick=()=>edit(()=>{cfgOf();});w.after(b);}});
  // DOM 순서 맞추기: row()가 box 끝에 붙으므로 책 선택칸은 after()로 각 단 바로 밑에 놓임
  if(!ndr(it,s,j)){const t2=el('div',null,'아래 캐비닛 윗면 책 (2행, 폭이 허락하는 만큼)');t2.style.cssText='font-size:12px;font-weight:600;margin-top:8px';box.append(t2);
    const cb=(it.cb&&it.cb[key])||[[],[]];['뒷줄','앞줄'].forEach((lab,r)=>{const l=el('div',null,lab);l.style.cssText=sm+';margin-top:3px';box.append(l,bkPick(cb[r]||[],v=>edit(()=>{if(!it.cb)it.cb={};const c=it.cb[key]=(it.cb[key]||[[],[]]).map(x=>(x||[]).slice());c[r]=v;if(!c[0].length&&!c[1].length)delete it.cb[key];}),null,1));
      if(r===1)box.append(alBtns(it,key+'|c|0',edit));if(r===0){const on=Array.isArray(it.cbTilt)&&it.cbTilt.includes(key),tb=el('button','b'+(on?' on':''),on?'뒷줄 45° 세움 ✓':'뒷줄 45°로 세우기');tb.style.cssText='font-size:11.5px;margin-top:3px';tb.onclick=()=>edit(()=>{let T_=(it.cbTilt||[]).filter(x=>x!==key);if(!on)T_.push(key);if(T_.length)it.cbTilt=T_;else delete it.cbTilt;});box.append(tb);}});
    const hn=el('div',null,'3D 화면에서 책을 끌어 다른 책 자리·디스플레이 선반·캐비닛 윗면으로 옮길 수 있어요');hn.style.cssText=sm+';margin-top:4px';box.append(hn);}
  const used=new Set();for(const k in(it.cfg||{}))for(const e of(it.cfg[k].L||[]))for(const n of[...(e[2]||[]),...((e[3]||[]).flat())])if(BKM[n])used.add(n);for(const k in(it.cb||{}))for(const r of it.cb[k])for(const n of(r||[]))if(BKM[n])used.add(n);
  if(used.size){const t3=el('div',null,'책 두께 (mm, 처음 값 10)');t3.style.cssText='font-size:12px;font-weight:600;margin-top:8px';box.append(t3);
    for(const n of[...used].sort((a,b)=>a-b)){const r=row(BKM[n].t.length>14?BKM[n].t.slice(0,13)+'…':BKM[n].t,num(Math.round(bkTh(it,n)*1000),1,80,v=>edit(()=>{if(!it.bth)it.bth={};if(v===10)delete it.bth[n];else it.bth[n]=v;}),52),el('span',null,'mm'));r.firstChild.style.minWidth='120px';}}
  if(it.cfg&&it.cfg[key]){const b=el('button','b','이 칸 처음 구성으로 되돌리기');b.style.cssText='width:100%;margin-top:6px';b.onclick=()=>edit(()=>{delete it.cfg[key];if(!Object.keys(it.cfg).length)delete it.cfg;},1);box.append(b);}}
function updateSel(){updateSel0();try{levelPanel();}catch(e){}}
function updateSel0(){
  const it=items.find(i=>i.id===selId),body=$('selBody');$('sel').style.display=(it||selMore.size)?'':'none';body.innerHTML='';
  setHi(allSel().map(id=>objs.get(id)));
  if(it&&selMore.size){const L=allSel().map(id=>items.find(i=>i.id===id));selBox.makeEmpty();for(const j of L){const g=objs.get(j.id);g.updateMatrixWorld(true);selBox.expandByObject(g);}selBox.expandByScalar(.01);selHelper.visible=true;distLine.visible=false;distMid=null;
    const g0=L[0].grp,isGrp=!!g0&&L.every(j=>j.grp===g0)&&items.filter(j=>j.grp===g0).length===L.length;
    const h=el('div',null,isGrp?`그룹 · ${L.length}개`:`${L.length}개 함께 선택됨`);h.style.cssText='font-weight:600;margin-bottom:6px';body.append(h);
    const ul=el('div','msel');for(const j of L){const r=el('div',null,'· '+types[j.type].name+(j.id===selId?' (기준)':''));ul.append(r);}body.append(ul);
    const tip=el('div',null,'Shift+클릭으로 더하거나 빼기 · 아무 가구나 끌면 함께 이동 · ←→ 함께 회전 · 그룹으로 묶으면 하나만 클릭해도 함께 선택돼요');tip.style.cssText='font-size:11px;color:var(--sub);margin:6px 0';body.append(tip);
    {const rts=multiRoots();if(rts.length===2){const G=gapInfo(rts[0],rts[1]),gw=el('div','gapw');gw.style.cssText='margin:6px 0;padding:7px;border:1px solid var(--line);border-radius:7px';
      const gl=el('div',null,`지금 간격: ${G.gap<0?'겹침 ':''}${Math.round(Math.abs(G.gap)*100)} cm (${G.ax==='x'?'왼쪽↔오른쪽':'창↔현관'} 방향)`);gl.style.cssText='font-size:12px;color:var(--sub);margin-bottom:5px';
      const row=el('div',null);row.style.cssText='display:flex;gap:5px;align-items:center';const inp=el('input','t');inp.type='number';inp.min=0;inp.step=1;inp.value=Math.max(0,Math.round(G.gap*100));inp.style.cssText='width:70px';
      const ub=el('span',null,'cm');const gb2=el('button','b pri','이 간격으로 띄우기');gb2.style.flex='1';gb2.onclick=()=>setGap(rts,(+inp.value||0)/100);inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();gb2.click();}};
      row.append(inp,ub,gb2);const gn=el('div',null,`기준(#${items.find(i=>i.id===selId).uid}) 가구는 그대로 두고 다른 하나를 움직여요.`);gn.style.cssText='font-size:11px;color:var(--sub);margin-top:4px';gw.append(gl,row,gn);body.append(gw);}}
    const gr=el('div','grid');for(const[l,f]of[['↺ 45° 함께',()=>rotateMulti(45)],['↻ 45° 함께',()=>rotateMulti(-45)],['보관 공간으로',()=>{const roots=multiRoots().filter(r=>!isStoreX(r.x)&&!NO_STORE.has(types[r.type].kind)&&!CEIL.has(types[r.type].kind));if(!roots.length){toast('보낼 가구가 없어요');return;}pushUndo();let ok=0;for(const r of roots)if(storeFree(r))ok++;changed();updateSel();toast(`${ok}개를 보관 공간으로 보냈어요`);}],['모두 삭제',delMulti],['윗면 박스 채우기',()=>{const L=allSel().map(id=>items.find(i=>i.id===id));pushUndo();const m=fillTops(L);if(!m.length){undo.pop();updUR();}else changed();updateSel();}]]){const b=el('button','b',l);b.onclick=f;gr.append(b);}
    const gb=el('button','b',isGrp?'그룹 풀기':'그룹으로 묶기');gb.style.cssText='width:100%;margin-top:5px';gb.onclick=isGrp?breakGroup:makeGroup;
    const cl=el('button','b','선택 해제');cl.style.cssText='width:100%;margin-top:5px';cl.onclick=()=>select(null);body.append(gr,gb,cl);return;}
  if(!it){selHelper.visible=false;distLine.visible=false;distMid=null;const s=el('span',null,'가구를 클릭하면 여기에 정보가 나와요.');s.style.color='var(--sub)';body.append(s);return;}
  const g=objs.get(it.id);g.updateMatrixWorld(true);selBox.setFromObject(g).expandByScalar(.01);selHelper.visible=true;
  const T=types[it.type],dm=dimsOf(it),b=aabb(cornersD(dm,it.x,it.z,it.rot)),y=(it.y||0)+.03;
  const ds=[['왼쪽 벽',b.x0,[b.x0,(b.z0+b.z1)/2],[0,(b.z0+b.z1)/2]],['오른쪽 벽',W-b.x1,[b.x1,(b.z0+b.z1)/2],[W,(b.z0+b.z1)/2]],...((b.z0+b.z1)/2<BL?[['창',b.z0-ZMIN,[(b.x0+b.x1)/2,b.z0],[(b.x0+b.x1)/2,ZMIN]],['칸막이',(BL-PT)-b.z1,[(b.x0+b.x1)/2,b.z1],[(b.x0+b.x1)/2,BL-PT]]]:[['칸막이',b.z0-(BL+PT),[(b.x0+b.x1)/2,b.z0],[(b.x0+b.x1)/2,BL+PT]]]),['현관 벽',TL-b.z1,[(b.x0+b.x1)/2,b.z1],[(b.x0+b.x1)/2,TL]]];
  const inSt=isStoreX(it.x);if(inSt)ds.length=0,ds.push(['보관 공간 가장자리',Math.min(b.x0-ST.x0,ST.x1-b.x1,b.z0-ST.z0,ST.z1-b.z1),[b.x0,(b.z0+b.z1)/2],[ST.x0,(b.z0+b.z1)/2]]);
  const near=ds.reduce((a,c)=>c[1]<a[1]?c:a);
  distGeo.setFromPoints([new THREE.Vector3(near[2][0],y,near[2][1]),new THREE.Vector3(near[3][0],y,near[3][1])]);distLine.visible=near[1]>.005;
  distMid=new THREE.Vector3((near[2][0]+near[3][0])/2,y,(near[2][1]+near[3][1])/2);$('dist').textContent=`${Math.round(near[1]*100)} cm`;
  const h=el('div',null,`#${it.uid} · `+T.name+(T.kind==='polepart'?(it.perf?' · 타공':' · 무타공'):''));h.style.cssText='font-weight:600;margin-bottom:6px';body.append(h);
  const kv=el('div','kv');const add=(k,v,cls)=>{kv.append(el('span',null,k),el('span',cls||null,v));};
  add('위치',inSt?'보관 공간 (벽 바깥)':'방 안');add('회전',`${Math.round(((it.rot%360)+360)%360)}°`);
  const sup=supportOf(it);add('바닥에서',CEIL.has(T.kind)?'천장에 설치':(it.y||0)>.005?`${Math.round(it.y*100)} cm${sup?' ('+types[sup.type].name+' 위)':''}`:'바닥');
  for(const d of ds)add(d[0],`${Math.round(d[1]*100)} cm`,d===near?'near':'');body.append(kv);
  // 크기 수정
  body.append(el('h4',null,'크기 (mm)'));const row=el('div','szrow'),inp={};
  for(const[k,l]of[['w','폭'],['d','깊이'],['h','높이']]){const lb=el('label','sz');lb.append(el('span',null,l));const i=el('input','t');i.type='number';i.min=k==='h'?20:50;i.max=k==='h'?2700:4000;i.value=Math.round((k==='h'&&(STKK[T.kind]||T.kind==='person')?(it.h||T.h):k==='d'&&T.kind==='person'?.32*((it.h||T.h)/1.72):k==='w'&&T.kind==='motiondesk'?(it.w||T.w):k==='d'&&(T.kind==='motiondesk'||T.kind==='folddesk')?(it.d||T.d):dm[k])*1000);i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();selFocus={k};applySize(it,read(),false,true);}else if(e.key==='Tab'){e.preventDefault();const ks=['w','d','h'];selFocus={k:ks[(ks.indexOf(k)+(e.shiftKey?2:1))%3]};applySize(it,read(),false,true);}};i.onchange=()=>applySize(it,read(),false,true);inp[k]=i;lb.append(i);row.append(lb);}
  const read=()=>({w:inp.w.value,d:inp.d.value,h:inp.h.value});body.append(row);
  const sg=el('div','grid');const b1=el('button','b','이 가구만'),b2=el('button','b','같은 종류 모두');b1.onclick=()=>applySize(it,read(),false);b2.onclick=()=>applySize(it,read(),true);sg.append(b1,b2);body.append(sg);
  if(T.kind==='fabricscreen'){const wr=el('div','grid');wr.style.marginTop='5px';const cur=it.fold||1;for(const[v,l]of[[1,'펼치기'],[4,'1/4로 접기'],[3,'1/3로 접기'],[2,'절반으로 접기']]){const b=el('button','b'+(cur===v?' on':''),l);b.onclick=()=>{if((it.fold||1)===v)return;pushUndo();if(v===1)delete it.fold;else it.fold=v;rebuild(it);changed();updateSel();toast(v===1?'천을 펼쳤어요':`천을 커튼처럼 ${l.replace('로 접기','')} 폭으로 모아 접었어요`);};wr.append(b);}body.append(wr);}
  if(T.kind==='system000'){
    const wr=el('div','grid');wr.style.marginTop='5px';const cur=it.shD||.25;for(const v of[.2,.3]){const b=el('button','b'+(Math.abs(cur-v)<.001?' on':''),`선반 깊이 ${Math.round(v*100)}cm`);b.onclick=()=>{if(Math.abs((it.shD||.25)-v)<.001)return;pushUndo();it.shD=v;rebuild(it);changed();updateSel();toast(`선반 깊이를 ${Math.round(v*100)}cm로 바꿨어요`);};wr.append(b);}body.append(wr);
    if(!it.shD){const n=el('div',null,'지금 선반 깊이 25cm (처음 값)');n.style.cssText='font-size:11px;color:var(--sub);margin-top:2px';body.append(n);}
    sysPanel(it,T,body);}
  if(T.kind==='archfold'){const wr=el('div','grid');wr.style.marginTop='6px';for(const[k,l]of[[0,'지그재그로 펼치기'],[3,'일자로 펼치기'],[2,'ㄱ자 (3칸+2칸)'],[4,'ㄱ자 (4칸+1칸)'],[1,'접기']]){const b=el('button','b'+((it.fs|0)===k?' on':''),l);b.onclick=()=>setArch(it,k);wr.append(b);}body.append(wr);}
  if(T.kind==='speaker'){const ob=el('button','b',MUS.audio.paused?'▶ 스피커로 음악 틀기':'⏸ 음악 멈추기');ob.style.cssText='width:100%;margin-top:5px';ob.onclick=()=>{if(!MUS.list.length){$('mus').hidden=false;toast('음악 창에서 음악 파일을 먼저 넣어 주세요');return;}$('musPlay').onclick();setTimeout(()=>{ob.textContent=MUS.audio.paused?'▶ 스피커로 음악 틀기':'⏸ 음악 멈추기';},300);};body.append(ob);}
  if(T.kind==='cabinet'||T.kind==='cabopen'){const ob=el('button','b',it.open?'수납장 문 닫기':'수납장 문 열기');ob.style.cssText='width:100%;margin-top:5px';ob.onclick=()=>{pushUndo();it.open=!it.open;rebuild(it);changed();updateSel&&updateSel();};body.append(ob);}
  if(T.kind==='housecab'||T.kind==='curtaincab'){const ob=el('button','b',T.kind==='housecab'?(it.open?'유리문 닫기':'유리문 열기'):(it.open?'커튼 닫기':'커튼 열기'));ob.style.cssText='width:100%;margin-top:5px';ob.onclick=()=>{pushUndo();it.open=!it.open;rebuild(it);changed();};body.append(ob);}
  if(!NO_STORE.has(T.kind)&&!CEIL.has(T.kind)&&!isStoreX(it.x)){const sg3=el('div','grid'),f=famOf(T.kind),s1=el('button','b','이것만 보관 공간으로'),s2=el('button','b',(f==='etc'||f==='books')?'같은 종류 모두 보관':'이 시리즈 모두 보관');s1.onclick=()=>sendSeries(null,it);s2.onclick=()=>(f==='etc'||f==='books')?sendSeries(null,null,it.type):sendSeries(f);sg3.style.marginTop='5px';sg3.append(s1,s2);body.append(sg3);}
  if(T.kind==='system000'){const rb=el('button','b','책 다시 꽂기 (칸마다 가지런히)');rb.style.cssText='width:100%;margin-top:6px';rb.onclick=()=>{pushUndo();const r=reseatBooks(it);changed();updateSel();toast(`책 묶음 ${r.removed}개를 치우고 ${r.added}개를 가지런히 꽂았어요`);};body.append(rb);}
  if(T.kind==='board'){const cg=el('div','grid');cg.style.cssText='grid-template-columns:repeat(3,1fr);margin-top:6px';
    for(const[k,l]of[['white','흰색'],['ivory','아이보리'],['black','검정']]){const b=el('button','b'+((it.col||'ivory')===k?' on':''),l);b.onclick=()=>{pushUndo();it.col=k;rebuild(it);changed();updateSel();};cg.append(b);}
    const ab=el('button','b','모든 연결판을 이 색으로');ab.style.cssText='width:100%;margin-top:5px';ab.onclick=()=>{pushUndo();for(const j of items)if(j.type===it.type){j.col=it.col||'ivory';rebuild(j);}changed();updateSel();toast('모든 연결판 색을 바꿨어요');};body.append(cg,ab);}
  if(T.kind==='dog'){const dg=el('div','grid');dg.style.marginTop='6px';for(const[k,l]of[['vpet','🤚 손으로 쓰다듬기'],['pet','🤚 사람이 쓰다듬기'],['sit','앉아'],['lie','엎드려'],['run','달리기'],['lean','가구에 앞발 기대기'],['play','장난치기'],['house','집에 들어가기'],['eat','밥 먹기']]){const bb=el('button','b',l);bb.onclick=()=>dogDo(it,k,false);dg.append(bb);}body.append(dg);
    const b=el('button','b',it.roam===false?'다시 돌아다니게 하기':'그 자리에 멈추기');b.style.cssText='width:100%;margin-top:5px';b.onclick=()=>{pushUndo();if(it.roam===false)delete it.roam;else it.roam=false;changed();updateSel();};body.append(b);
    const nt=el('div',null,'끄는 동안에는 멈춰 있어요. 선택 중에도 버튼 행동은 해요. 가끔 스스로 앉고, 눕고, 뛰고, 놀아요. 쓰다듬기는 가까운 사람 모형 앞으로 가서 받아요.');nt.style.cssText='font-size:11px;color:var(--sub);margin-top:3px';body.append(nt);}
  if(T.kind==='person'){const pose=it.pose||'stand',pw=el('div','grid');pw.style.marginTop='6px';
    for(const[k,l]of[['stand','서 있기'],['read','서서 책 보기'],['sit','앉기'],['sitread','앉아서 책 보기'],['sittype','앉아서 타이핑']]){const b=el('button','b'+(pose===k?' on':''),l);b.onclick=()=>setPose(it,k);pw.append(b);}
    body.append(pw);
    if(SITP.has(pose)){const shv=it.sh!=null?it.sh:.45,lab=el('div',null,`앉은 높이(좌면): ${Math.round(shv*100)} cm`);lab.style.cssText='margin-top:6px;color:var(--sub)';const rg=el('input');rg.type='range';rg.min=30;rg.max=85;rg.step=1;rg.value=Math.round(shv*100);let pre=null;
      rg.oninput=()=>{if(pre==null)pre=snap();it.sh=+rg.value/100;rebuild(it);lab.textContent=`앉은 높이(좌면): ${rg.value} cm`;};rg.onchange=()=>{if(pre!=null){pushUndo(pre);pre=null;changed();updateSel();}};body.append(lab,rg);}
    const g2=el('div','grid');g2.style.marginTop='5px';const sb=el('button','b','가까운 의자에 앉히기');sb.onclick=()=>sitNearest(it);const vb=el('button','b','👁 이 사람 눈으로 보기');vb.onclick=()=>startPov(it);g2.append(sb,vb);body.append(g2);
    const nt=el('div',null,'사람 모형은 가구와 겹쳐도 돼요. 의자 위로 끌어다 놓고 앉히세요.');nt.style.cssText='font-size:11px;color:var(--sub);margin-top:3px';body.append(nt);}
  if(FLOATK.has(T.kind)){const mh=it.y||0,wsK=T.kind==='wallshelf',lt=v=>wsK?`설치 높이: 레일 아래 끝 ${Math.round(v*100)} cm · 위 끝 ${Math.round((v+dm.h)*100)} cm`:`바닥에서 높이: 아래 끝 ${Math.round(v*100)} cm · 위 끝 ${Math.round((v+dm.h)*100)} cm`,lab=el('div',null,lt(mh));lab.style.cssText='margin-top:6px;color:var(--sub)';
    const rg=el('input');rg.type='range';rg.min=0;rg.max=Math.round((H-dm.h)*100);rg.step=1;rg.value=Math.round(mh*100);let pre=null,last=mh;
    rg.oninput=()=>{if(pre==null)pre=snap();const v=+rg.value/100;if(setMountH(it,v))last=v;else{rg.value=Math.round(last*100);toast('아래나 위에 다른 가구가 있어 더 옮길 수 없어요');}lab.textContent=lt(last);};
    rg.onchange=()=>{if(pre!=null){pushUndo(pre);pre=null;changed();updateSel();}};
    const nt=el('div',null,'벽에 붙여 두고 슬라이더로 위아래 높이를 맞추세요. 선반 위에는 Ctrl을 누른 채 끌거나, 선택 후 ↑↓ 키로 선반 칸을 옮길 수 있어요.');nt.style.cssText='font-size:11px;color:var(--sub);margin-top:3px';body.append(lab,rg,nt);}
  if(T.kind==='exframe'){const sec=t=>{const d_=el('div',null,t);d_.style.cssText='font-size:12px;font-weight:600;margin-top:8px';body.append(d_);};let u=false;const tch=()=>{if(!u){pushUndo();u=true;}};
    const inp=(k,ph,max,rb)=>{const t=el('input');t.type='text';t.placeholder=ph;t.maxLength=max;t.value=it[k]||'';t.style.cssText='width:100%;box-sizing:border-box;margin-top:4px;font:inherit;font-size:12px;padding:6px 8px;border:1px solid var(--line);border-radius:7px';t.oninput=()=>{tch();const v=t.value.trim();if(v)it[k]=v;else delete it[k];};t.onchange=()=>{u=false;if(rb)rebuild(it);changed();};return t;};
    sec('🖼 전시 액자');body.append(inp('src','이미지 주소 (https://… 또는 photos/파일.webp)',500,true),inp('ttl','작품 제목 (영어는 「한글 | English」)',80),inp('cap','설명 한 줄 (영어는 「한글 | English」)',160),inp('url','링크 (선택 · https://…)',500));
    sec('액자 색');const gg=el('div','grid');gg.style.gridTemplateColumns='1fr 1fr 1fr';[['#1d1d1b','검정'],['#f4f3ef','흰색'],['#9b7650','나무']].forEach(([c,nm])=>{const b=el('button','b'+(((it.fc||'#1d1d1b')===c)?' pri':''),nm);b.onclick=()=>{pushUndo();if(c==='#1d1d1b')delete it.fc;else it.fc=c;rebuild(it);changed();updateSel();};gg.append(b);});body.append(gg);
    const g2=el('div','grid');g2.style.cssText='grid-template-columns:1fr 1fr;margin-top:6px';const a1=el('button','b','💡 레일 조명 이 액자로'),a2=el('button','b','📷 지금 시점 저장');a1.onclick=()=>frAim(it);
    a2.onclick=()=>{pushUndo();const p_=camera.position,d_=new THREE.Vector3();camera.getWorldDirection(d_);const t_=walk?p_.clone().addScaledVector(d_,.8):controls.target.clone();it.cam={p:[p_.x,p_.y,p_.z].map(v=>+v.toFixed(3)),t:[t_.x,t_.y,t_.z].map(v=>+v.toFixed(3))};changed();toast('이 액자의 시점을 저장했어요');};g2.append(a1,a2);body.append(g2);
    const nt=el('div',null,'방문자가 액자 앞 점을 누르면 시점이 옮겨 가고 제목·설명이 흰 상자로 떠요. 상자를 누르면 링크가 열리고, 링크가 없으면 이미지를 크게 보여 줘요.');nt.style.cssText='font-size:11px;color:var(--sub);margin-top:4px';body.append(nt);}
  if(T.kind==='clothesrack'){const ob=el('button','b',it.open?'외투 내리기':'외투 3벌 걸기');ob.style.cssText='width:100%;margin-top:6px';ob.onclick=()=>{const before=snap();if(it.open)delete it.open;else it.open=true;pushUndo(before);rebuild(it);changed();updateSel();toast(it.open?'외투 3벌을 걸었어요':'외투를 내렸어요');};body.append(ob);}
  {let hasL=false;const g0=objs.get(it.id);if(g0)g0.traverse(o=>{if(o.isLight||(o.userData&&o.userData.glow))hasL=true;});if(hasL){const tl=el('div',null,'💡 광량');tl.style.cssText='font-size:12px;font-weight:600;margin-top:8px';const r=el('div');r.style.cssText='display:flex;gap:8px;align-items:center';const rg=el('input'),lb=el('span');rg.type='range';rg.min=10;rg.max=300;rg.step=5;rg.value=Math.round((it.lum||1)*100);rg.style.flex='1';lb.textContent=rg.value+'%';let u=false,tm=0;
    rg.oninput=()=>{if(!u){pushUndo();u=true;}lb.textContent=rg.value+'%';const v=+rg.value/100;if(Math.abs(v-1)<.001)delete it.lum;else it.lum=v;clearTimeout(tm);tm=setTimeout(()=>{rebuild(it);},60);};rg.onchange=()=>{u=false;rebuild(it);changed();};for(const ev of['pointerdown','mousedown','wheel'])rg.addEventListener(ev,e=>e.stopPropagation());r.append(rg,lb);body.append(tl,r);}}
  if(T.kind==='ledbar'){const tl=el('div',null,'💡 색온도');tl.style.cssText='font-size:12px;font-weight:600;margin-top:8px';const gg=el('div','grid');gg.style.gridTemplateColumns='1fr 1fr 1fr';['흰색','중간','노란색'].forEach((nm,i)=>{const b=el('button','b'+(((it.ct||0)===i)?' pri':''),nm);b.onclick=()=>{pushUndo();if(i)it.ct=i;else delete it.ct;rebuild(it);changed();updateSel();};gg.append(b);});body.append(tl,gg);}
  if(T.kind==='steelrack'){const tl=el('div',null,'🗂 프린터 위 칸 채우기');tl.style.cssText='font-size:12px;font-weight:600;margin-top:8px';body.append(tl);for(const[k,nm]of[['fillL','왼쪽 칸: 종이 수납함'],['fillR','오른쪽 칸: 큰 책 쌓기']]){const lb=el('label','mshow'),cb=el('input');cb.type='checkbox';cb.checked=!!it[k];cb.onchange=()=>{pushUndo();if(cb.checked)it[k]=true;else delete it[k];rebuild(it);changed();};lb.style.cssText='display:block;margin-top:4px;font-size:12px';lb.append(cb,document.createTextNode(' '+nm));body.append(lb);}}
  if(T.kind==='sink'){const lb=el('label','mshow'),cb=el('input');cb.type='checkbox';cb.checked=!!it.pipe;cb.onchange=()=>{pushUndo();if(cb.checked)it.pipe=true;else delete it.pipe;PIPEK='x';pipeBuild();changed();toast(cb.checked?'수도 파이프를 연결했어요 (벽에서 나오는 곳 → 싱크대 아래)':'수도 파이프를 뗐어요');};lb.style.cssText='display:block;margin-top:8px;font-size:12px';lb.append(cb,document.createTextNode(' 수도 파이프 연결 (벽에서 나오는 곳 → 싱크대 아래)'));body.append(lb);}
  if(T.kind==='plant'){const tl=el('div',null,'잎 펼침 '+Math.round((it.spread||1)*100)+'%');tl.style.cssText='font-size:12px;color:var(--sub);margin-top:8px';const sl=el('input');sl.type='range';sl.min=30;sl.max=150;sl.step=10;sl.value=Math.round((it.spread||1)*100);sl.style.cssText='width:100%';let first=true;
    sl.oninput=()=>{tl.textContent='잎 펼침 '+sl.value+'%';if(first){pushUndo();first=false;}const v=+sl.value/100;if(v===1)delete it.spread;else it.spread=v;rebuild(it);};sl.onchange=()=>changed();body.append(tl,sl);const hn=el('div',null,'작을수록 우산을 접듯 잎이 위로 모이고, 클수록 넓게 퍼져요');hn.style.cssText='font-size:11px;color:var(--sub)';body.append(hn);}
  if(it.uid===254){const tl=el('div',null,'📝 방명록 벽 (방문자가 남긴 글이 실시간으로 붙어요 · 최대 30개)');tl.style.cssText='font-size:12px;font-weight:600;margin-top:8px';const box=el('div');box.style.cssText='display:flex;flex-direction:column;gap:6px;font-size:11.5px';body.append(tl,box);
    const renderG=()=>{box.innerHTML='';const md=el('div');md.style.cssText='display:flex;gap:6px';const b1=el('button','b','최신 글 자동'),b2=el('button','b','내가 고른 글만');b1.classList.toggle('on',!GBCFG.pick);b2.classList.toggle('on',!!GBCFG.pick);
      b1.onclick=()=>{pushUndo();GBCFG={...GBCFG,pick:null};changed();renderG();};b2.onclick=()=>{pushUndo();GBCFG={...GBCFG,pick:gbShown().map(m=>m._id)};changed();renderG();};md.append(b1,b2);box.append(md);
      if(!GBCFG.pick){const rw=el('div');rw.style.cssText='display:flex;gap:6px;align-items:center';const rg=el('input');rg.type='range';rg.min=1;rg.max=30;rg.step=1;rg.value=GBCFG.n;const lb=el('span',null,'최신 '+GBCFG.n+'개');rg.oninput=()=>{lb.textContent='최신 '+rg.value+'개';GBCFG={...GBCFG,n:+rg.value};};rg.onchange=()=>{pushUndo();GBCFG={...GBCFG,n:+rg.value};changed();};rw.append(rg,lb);box.append(rw);}
      const cnt=el('div',null,`남긴 글 ${GBM.length}개 · 붙어 있는 글 ${gbShown().length}개`+(GBCFG.pick?' (체크한 글만, 최대 30개)':''));cnt.style.cssText='color:var(--sub)';box.append(cnt);
      if(!GBM.length){box.append(el('div',null,'아직 남긴 글이 없어요. 방문자가 방명록에 글을 쓰면 여기에 나와요.'));return;}
      const ls=el('div');ls.style.cssText='max-height:260px;overflow:auto;display:flex;flex-direction:column;gap:3px';const S=new Set(GBCFG.pick||gbShown().map(m=>m._id));
      for(const m of GBM){const lab=el('label');lab.style.cssText='display:flex;gap:6px;align-items:flex-start;border:1px solid var(--line);border-radius:6px;padding:4px 6px';const cb=el('input');cb.type='checkbox';cb.checked=S.has(m._id);cb.disabled=!GBCFG.pick;
        cb.onchange=()=>{const P_=(GBCFG.pick||[]).filter(x=>x!==m._id);if(cb.checked){if(P_.length>=30){cb.checked=false;toast('최대 30개까지 붙일 수 있어요');return;}P_.push(m._id);}pushUndo();GBCFG={...GBCFG,pick:P_};changed();cnt.textContent=`남긴 글 ${GBM.length}개 · 붙어 있는 글 ${gbShown().length}개 (체크한 글만, 최대 30개)`;};
        const tx=el('div');tx.append(el('b',null,String(m.n||'방문자').slice(0,20)+' '),document.createTextNode(String(m.m).slice(0,80)+' · '+new Date(m.t||0).toLocaleDateString('ko-KR')));lab.append(cb,tx);ls.append(lab);}box.append(ls);
      if(!GBCFG.pick){const h=el('div',null,'고르려면 "내가 고른 글만"을 누르세요.');h.style.cssText='color:var(--sub)';box.append(h);}};renderG();}
  if(T.kind==='phonestand'){const tl=el('div',null,'📱 소장각 소장의 추천 웹툰 (아이폰 화면 · 네이버는 초록, 카카오는 노랑) · 최대 30개');tl.style.cssText='font-size:12px;font-weight:600;margin-top:8px';const box=el('div');box.style.cssText='display:flex;flex-direction:column;gap:6px';body.append(tl,box);
    const renderW=()=>{box.innerHTML='';WEBTOON.forEach((w,i)=>{const r=el('div');r.style.cssText='border:1px solid var(--line);border-radius:7px;padding:5px;display:flex;flex-direction:column;gap:3px';
        const mk=(k,ph,max)=>{const x=el('input');x.className='t';x.placeholder=ph;x.value=w[k]||'';x.maxLength=max;x.style.cssText='width:100%;box-sizing:border-box;font-size:11.5px';x.onchange=()=>{pushUndo();WEBTOON[i]={...WEBTOON[i],[k]:x.value.trim().slice(0,max)};changed();};return x;};
        const rw=el('div');rw.style.cssText='display:flex;gap:4px;align-items:center;font-size:11px';const sl=el('select');for(let v=0;v<=5;v+=.5){const op=el('option',null,'★ '+v);op.value=v;if(Math.abs((w.r||0)-v)<.01)op.selected=true;sl.append(op);}sl.onchange=()=>{pushUndo();WEBTOON[i]={...WEBTOON[i],r:+sl.value};changed();};
        const up=el('button','b','↑');up.disabled=!i;up.onclick=()=>{pushUndo();const t=WEBTOON[i-1];WEBTOON[i-1]=WEBTOON[i];WEBTOON[i]=t;changed();renderW();};const del=el('button','b','삭제');del.onclick=()=>{pushUndo();WEBTOON.splice(i,1);changed();renderW();};
        const gs=el('select');for(const gv of['',...WT_GENRES]){const op=el('option',null,gv||'장르 고르기');op.value=gv;if((w.g||'')===gv)op.selected=true;gs.append(op);}gs.onchange=()=>{pushUndo();WEBTOON[i]={...WEBTOON[i],g:gs.value};changed();};
        const ps=el('select');for(const[pv,pl]of[['','플랫폼 자동(링크로)'],['nv','네이버 (초록)'],['kk','카카오 (노랑)'],['etc','기타']]){const op=el('option',null,pl);op.value=pv;if((w.p||'')===pv)op.selected=true;ps.append(op);}ps.onchange=()=>{pushUndo();WEBTOON[i]={...WEBTOON[i],p:ps.value};changed();};
        const r2=el('div');r2.style.cssText='display:flex;gap:4px;flex-wrap:wrap';r2.append(gs,ps);const cm=el('textarea');cm.rows=2;cm.maxLength=120;cm.placeholder='한 줄 코멘트 (예: 첫 화부터 그림체에 빠져요)';cm.value=w.c||'';cm.style.cssText='width:100%;box-sizing:border-box;font-size:11.5px';cm.onchange=()=>{pushUndo();WEBTOON[i]={...WEBTOON[i],c:cm.value.trim().slice(0,120)};changed();};
        rw.append(el('span',null,(i+1)+'.'),sl,up,del);r.append(rw,mk('t','제목',60),mk('u','링크 (https://…)',500),r2,cm);box.append(r);});
      const add=el('button','b','＋ 웹툰 추가');add.disabled=WEBTOON.length>=30;add.onclick=()=>{pushUndo();WEBTOON.push({t:'새 웹툰',u:'',r:4,g:'',c:'',p:''});changed();renderW();};box.append(add);};renderW();}
  if(LINKHOST.has(T.kind)){const tl=el('div',null,'🔗 링크창 (분홍 버튼 · 화면에서 끌어 옮기기 · 크기는 10%씩)');tl.style.cssText='font-size:12px;font-weight:600;margin-top:8px';const box=el('div');box.style.cssText='display:flex;flex-direction:column;gap:6px';body.append(tl,box);
    const mine=()=>LINKW.map((l,i)=>[l,i]).filter(([l])=>linkAnchor(l)===it);
    const renderL=()=>{box.innerHTML='';for(const[l,i]of mine()){const r=el('div');r.style.cssText='border:1px solid var(--line);border-radius:7px;padding:5px;display:flex;flex-direction:column;gap:3px';
        const mk=(k,ph,max)=>{const x=el('input');x.className='t';x.placeholder=ph;x.value=l[k]||'';x.maxLength=max;x.style.cssText='width:100%;box-sizing:border-box;font-size:11.5px';let u_=false;x.oninput=()=>{if(!u_){pushUndo();u_=true;}LINKW[i]={...LINKW[i],[k]:x.value.slice(0,max)};clearTimeout(x._tm);x._tm=setTimeout(()=>changed(),500);};x.onchange=()=>{clearTimeout(x._tm);if(!u_)pushUndo();u_=false;LINKW[i]={...LINKW[i],[k]:x.value.trim().slice(0,max)};changed();};return x;};
        const rw=el('div');rw.style.cssText='display:flex;gap:6px;align-items:center;font-size:11px';const rg=el('input');rg.type='range';rg.min=50;rg.max=200;rg.step=10;rg.value=Math.round((l.s||1)*100);const lb=el('span',null,rg.value+'%');rg.oninput=()=>{lb.textContent=rg.value+'%';LINKW[i]={...LINKW[i],s:+rg.value/100};};rg.onchange=()=>{pushUndo();LINKW[i]={...LINKW[i],s:+rg.value/100};changed();};
        const del=el('button','b','삭제');del.onclick=()=>{pushUndo();LINKW.splice(i,1);changed();renderL();};rw.append(el('span',null,'크기'),rg,lb,del);r.append(mk('t','버튼 글자 (영어: 한글 | English)',60),mk('u','링크 (https://…)',500),rw);box.append(r);}
      const add=el('button','b','＋ 링크창 추가');add.onclick=()=>{pushUndo();LINKW.push({a:it.uid||it.type,t:'새 링크',u:'https://',x:0,y:.06,s:1});changed();renderL();toast('링크창을 붙였어요 · 글자와 링크를 고쳐 주세요');};box.append(add);};renderL();}
  if(T.kind==='imac'){const tl=el('div',null,'Coming Soon · 다음 책 예고 (방문자에게 아이맥 화면으로 보여요)');tl.style.cssText='font-size:12px;font-weight:600;margin-top:8px';body.append(tl);
    const mk=(lab,key,ta,max)=>{const l=el('div',null,lab);l.style.cssText='font-size:11px;color:var(--sub);margin-top:4px';const e=el(ta?'textarea':'input');if(ta)e.rows=3;e.maxLength=max;e.value=NEXTB[key]||'';e.style.cssText='width:100%;font-size:12px;box-sizing:border-box';e.onchange=()=>{pushUndo();NEXTB={...NEXTB,[key]:e.value.trim().slice(0,max)};changed();toast('다음 책 예고를 고쳤어요');};body.append(l,e);};
    {/* v246: 항목을 하나씩 등록 — 이름·작가·상태(NEW/SOON/WIP)·보이는 방식(폴더/메모장)·상세 설명 */
      const hd=el('div',null,'📁 Coming Soon 항목 (하나씩 등록 · 최대 24개)');hd.style.cssText='font-size:11.5px;font-weight:700;margin-top:6px';const box=el('div');box.style.cssText='display:flex;flex-direction:column;gap:6px;margin-top:4px';body.append(hd,box);
      const setF=(fs,msg)=>{NEXTB={...NEXTB,f:fs};changed();if(msg)toast(msg);};
      const render=()=>{box.innerHTML='';const F=(NEXTB.f||[]).map(x=>({...x}));
        F.forEach((x,i)=>{const c=el('div');c.style.cssText='border:1px solid var(--line);border-radius:8px;padding:6px;display:flex;flex-direction:column;gap:4px;background:rgba(255,255,255,.5)';
          const inS='width:100%;box-sizing:border-box;font-size:12px;padding:5px 7px;border:1px solid var(--line);border-radius:6px;font-family:inherit';
          const top=el('div');top.style.cssText='display:flex;gap:4px;align-items:center';const no=el('b',null,(i+1)+'.');no.style.cssText='font-size:11px;min-width:18px';
          const nm=el('input');nm.placeholder='이름 (예: 히마판 아트북)';nm.maxLength=60;nm.value=x.n||'';nm.style.cssText=inS;
          const up=el('button','b','↑'),dn=el('button','b','↓'),del=el('button','b','삭제');for(const b of[up,dn,del])b.style.cssText='padding:3px 7px;font-size:11px';up.disabled=i===0;dn.disabled=i===F.length-1;top.append(no,nm,up,dn,del);
          const row=el('div');row.style.cssText='display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px';
          const st=el('select');st.style.cssText=inS;for(const[v,l]of[['','상태 표시 없음'],['new','NEW'],['soon','SOON'],['wip','WIP']]){const o=el('option',null,l);o.value=v;if((x.s||'')===v)o.selected=true;st.append(o);}
          const kd=el('select');kd.style.cssText=inS;for(const[v,l]of[['folder','📁 폴더로 보이기'],['memo','📝 메모장으로 보이기']]){const o=el('option',null,l);o.value=v;if((x.k||'folder')===v)o.selected=true;kd.append(o);}const fz=el('select');fz.style.cssText=inS;for(const[v,l]of[['','Book / Zine —'],['book','Book'],['zine','Zine']]){const o=el('option',null,l);o.value=v;if((x.bz||'')===v)o.selected=true;fz.append(o);}row.append(st,kd,fz);
          const au=el('input');au.placeholder='작가 · 만든 사람 (선택)';au.maxLength=80;au.value=x.a||'';au.style.cssText=inS;
          const dd=el('textarea');dd.rows=4;dd.placeholder='상세 설명 (줄바꿈 그대로 보여요 · 1200자)';dd.maxLength=1200;dd.value=x.d||'';dd.style.cssText=inS+';resize:vertical';
          const put=(k,v,msg)=>{pushUndo();const G=(NEXTB.f||[]).map(y=>({...y}));if(!G[i])return;if(v)G[i][k]=v;else delete G[i][k];setF(G,msg);};
          nm.onchange=()=>put('n',nm.value.trim()||'새 항목');au.onchange=()=>put('a',au.value.trim());dd.onchange=()=>put('d',dd.value.replace(/\s+$/,''));st.onchange=()=>put('s',st.value);kd.onchange=()=>put('k',kd.value==='memo'?'memo':'');fz.onchange=()=>put('bz',fz.value);
          up.onclick=()=>{pushUndo();const G=(NEXTB.f||[]).slice();[G[i-1],G[i]]=[G[i],G[i-1]];setF(G);render();};dn.onclick=()=>{pushUndo();const G=(NEXTB.f||[]).slice();[G[i+1],G[i]]=[G[i],G[i+1]];setF(G);render();};
          del.onclick=()=>{pushUndo();const G=(NEXTB.f||[]).slice();G.splice(i,1);setF(G,'항목을 지웠어요');render();};
          c.append(top,row,au,dd);box.append(c);});
        const add=el('button','b','＋ 항목 하나 추가');add.style.cssText='width:100%';add.disabled=F.length>=24;add.onclick=()=>{pushUndo();setF([...(NEXTB.f||[]),{n:'새 항목',s:'soon'}],'항목을 추가했어요 · 이름과 설명을 적어 주세요');render();};box.append(add);};
      render();
      const hn=el('div',null,'항목이 없으면 아래 \'책 제목\'이 폴더 하나로 보여요. 아래 소개 글은 \'읽어 보세요.txt\' 메모장, 표지 이미지는 \'표지.jpg\' 파일로 함께 보여요.');hn.style.cssText='font-size:11px;color:var(--sub)';body.append(hn);}
    mk('책 제목','t',false,80);mk('소개 (한국어)','ko',true,1200);mk('소개 (영어, 비우면 한국어)','en',true,1200);mk('표지 이미지 주소 (선택, https:// 또는 photos/…)','img',false,500);
    const pv=el('button','b','▶ 화면에서 미리 보기');pv.style.cssText='width:100%;margin-top:6px';pv.onclick=()=>openNext(it);body.append(pv);}
  if(T.kind==='drawercab'){const tl=el('div',null,'서랍 쪽지 (한 줄에 하나, 위 서랍부터 13줄 · 방문자가 서랍을 열면 보여요)');tl.style.cssText='font-size:12px;font-weight:600;margin-top:8px';const ta=el('textarea');ta.rows=8;ta.value=DRW.join('\n');ta.style.cssText='width:100%;font-size:11.5px;box-sizing:border-box';ta.onchange=()=>{pushUndo();DRW=Array.from({length:13},(_,i)=>(ta.value.split('\n')[i]||'').trim().slice(0,160));changed();rebuild(it);toast('서랍 쪽지를 고쳤어요');};body.append(tl,ta);}
  if(it.uid===253){const tl=el('div',null,'게시판 메모 (최대 8개 · 화면에서 메모를 끌어 옮기거나 화살표로 2cm씩 · 링크가 있으면 방문자 창에 "자세히" 버튼)');tl.style.cssText='font-size:12px;font-weight:600;margin-top:8px';const box=el('div');box.style.cssText='display:flex;flex-direction:column;gap:6px';body.append(tl,box);
    const curPos=i=>{const A=ATT.find(q=>q.uid===253),c=A&&A.g.children[i];return c?[+c.position.x.toFixed(3),+(c.position.y-(A.g.userData.yc||0)).toFixed(3)]:[0,0];};
    const lim=()=>{const A=ATT.find(q=>q.uid===253),u=(A&&A.g.userData)||{};return[Math.max(.05,(u.bw||1.2)/2-.1),Math.max(.03,(u.bh||.5)/2-.07)];};
    const renderN=()=>{box.innerHTML='';NOTICE.forEach((n,i)=>{const r=el('div');r.style.cssText='border:1px solid var(--line);border-radius:7px;padding:5px;display:flex;flex-direction:column;gap:3px';
        const mk=(k,ph,max)=>{const x=el('input');x.className='t';x.placeholder=ph;x.value=n[k]||'';x.maxLength=max;x.style.cssText='width:100%;box-sizing:border-box;font-size:11.5px';x.onchange=()=>{pushUndo();NOTICE[i]={...NOTICE[i],[k]:x.value.trim().slice(0,max)};changed();};return x;};
        const rw=el('div');rw.style.cssText='display:flex;gap:3px;align-items:center;font-size:11px';rw.append(el('span',null,(i+1)+'.'));
        for(const[lab,dx,dy]of[['◀',-.02,0],['▶',.02,0],['▲',0,.02],['▼',0,-.02]]){const bt=el('button','b',lab);bt.title='위치 옮기기';bt.onclick=()=>{pushUndo();const[px,py]=NOTICE[i].px!=null?[NOTICE[i].px,NOTICE[i].py]:curPos(i),[lx,ly]=lim();NOTICE[i]={...NOTICE[i],px:+Math.max(-lx,Math.min(lx,px+dx)).toFixed(3),py:+Math.max(-ly,Math.min(ly,py+dy)).toFixed(3)};changed();};rw.append(bt);}
        const up=el('button','b','↑');up.title='순서 앞으로';up.disabled=!i;up.onclick=()=>{pushUndo();const t=NOTICE[i-1];NOTICE[i-1]=NOTICE[i];NOTICE[i]=t;changed();renderN();};
        const del=el('button','b','삭제');del.onclick=()=>{pushUndo();NOTICE.splice(i,1);changed();renderN();};rw.append(up,del);
        const fs=el('div');fs.style.cssText='display:flex;gap:4px;align-items:center;font-size:11px;flex-wrap:wrap';fs.append(el('span',null,'글자 크기'));
        for(const[k,lab]of[['ts','제목'],['ds','본문'],['us','링크']]){const sl=el('select');sl.title=lab+' 글자 크기';for(const v of[.7,.85,1,1.2,1.4,1.7,2,2.5]){const op=el('option',null,lab+' '+Math.round(v*100)+'%');op.value=v;if(Math.abs((n[k]||1)-v)<.01)op.selected=true;sl.append(op);}sl.style.cssText='font-size:11px';sl.onchange=()=>{pushUndo();const v=+sl.value;NOTICE[i]={...NOTICE[i]};if(v===1)delete NOTICE[i][k];else NOTICE[i][k]=v;changed();};fs.append(sl);}
        r.append(rw,mk('t','제목',80),mk('d','설명',300),mk('u','링크 (선택)',500),fs);box.append(r);});
      const add=el('button','b','＋ 메모 추가');add.disabled=NOTICE.length>=8;add.onclick=()=>{pushUndo();NOTICE.push({t:'새 메모',d:'',u:'',px:0,py:0});changed();renderN();toast('게시판 가운데에 새 메모를 붙였어요');};box.append(add);};
    renderN();
    const hl=el('div',null,'운영 시간 (한국 시간) · 방문자 화면 오른쪽 아래에 표시되고, 시간 안에는 책상 조명이 켜져요');hl.style.cssText='font-size:12px;font-weight:600;margin-top:8px';const rw=el('div');rw.style.cssText='display:flex;gap:4px;align-items:center;flex-wrap:wrap;font-size:12px';const on=el('input');on.type='checkbox';on.checked=!!HOURS.on;const dy=el('input');dy.value=HOURS.d.slice().sort().map(d=>'일월화수목금토'[d]).join('');dy.style.width='70px';dy.title='요일 (예: 월화수목금)';const o_=el('input');o_.value=HOURS.o;o_.style.width='50px';const c_=el('input');c_.value=HOURS.c;c_.style.width='50px';
    const sv=()=>{pushUndo();const ds=[...new Set([...dy.value].map(ch=>'일월화수목금토'.indexOf(ch)).filter(x=>x>=0))];HOURS={on:on.checked?1:0,d:ds,o:/^\d{1,2}:\d{2}$/.test(o_.value.trim())?o_.value.trim():HOURS.o,c:/^\d{1,2}:\d{2}$/.test(c_.value.trim())?c_.value.trim():HOURS.c};changed();toast('운영 시간을 바꿨어요');};for(const x of[on,dy,o_,c_])x.onchange=sv;rw.append(on,document.createTextNode('켜기 '),dy,o_,document.createTextNode('–'),c_);body.append(hl,rw);}
  if(T.kind==='laserprinter'||T.kind==='inkjet'){const tl=el('div',null,'방문자용 PDF 주소');tl.style.cssText='font-size:12px;color:var(--sub);margin-top:8px';const inp=el('input');inp.value=PDF_URL;inp.style.cssText='width:100%;font-size:12px';inp.onchange=()=>{pushUndo();PDF_URL=inp.value.trim()||PDF_DEF;inp.value=PDF_URL;changed();toast('프린터 PDF 주소를 바꿨어요');};const hn=el('div',null,'기본: '+PDF_DEF+' (이 사이트에 올린 파일) · 다른 주소도 넣을 수 있어요. 방문자는 프린터 위 점을 눌러 인쇄·내려받기');hn.style.cssText='font-size:11px;color:var(--sub)';body.append(tl,inp,hn);}
  if(T.kind==='potplant'){const row=el('div','grid');row.style.marginTop='6px';const tl=el('div',null,'크기 비율');tl.style.cssText='font-size:12px;color:var(--sub);margin-top:6px';body.append(tl);for(const v of[1,.85,.7,.55,.4]){const b=el('button','b',Math.round(v*100)+'%');if(Math.abs((it.sc||1)-v)<.01)b.style.outline='2px solid var(--acc,#2a7)';b.onclick=()=>{const before=snap(),o=it.sc;if(v===1)delete it.sc;else it.sc=v;if(blockedB(boxOf(it),new Set([it.id]))){if(o)it.sc=o;else delete it.sc;toast('그 크기로 키울 자리가 없어요');return;}pushUndo(before);rebuild(it);changed();updateSel();};row.append(b);}body.append(row);}
  if(T.kind==='barchair'){const row=el('div','grid');row.style.marginTop='6px';const tl=el('div',null,'앉는 높이');tl.style.cssText='font-size:12px;color:var(--sub);margin-top:6px';body.append(tl);BAR_S.forEach((v,i)=>{const b=el('button','b',Math.round(v*100)+'cm');if((it.lv==null?1:it.lv)===i)b.style.outline='2px solid var(--acc,#2a7)';b.onclick=()=>{const before=snap(),o=it.lv;it.lv=i;if(blockedB(boxOf(it),new Set([it.id]))){if(o==null)delete it.lv;else it.lv=o;toast('위가 막혀 올릴 수 없어요');return;}pushUndo(before);rebuild(it);changed();updateSel();};row.append(b);});body.append(row);}
  if(T.kind==='rattanlamp'){const fb=el('button','b',it.open?'조명 끄기':'조명 켜기 (노란 빛)');fb.style.cssText='width:100%;margin-top:6px';fb.onclick=()=>{pushUndo();if(it.open)delete it.open;else it.open=true;rebuild(it);changed();updateSel();};body.append(fb);}
  if(T.kind==='desklamp'){const mk=(lab,arr,cur,set)=>{const row=el('div','grid');row.style.marginTop='6px';const t=el('div',null,lab);t.style.cssText='font-size:12px;color:var(--sub);margin-top:6px';body.append(t);arr.forEach((v,i)=>{const b=el('button','b'+(i===cur?' on':''),v);if(i===cur)b.style.outline='2px solid var(--acc,#2a7)';b.onclick=()=>{pushUndo();set(i);rebuild(it);changed();updateSel();};row.append(b);});body.append(row);};
    mk('높이',['40cm','60cm','80cm'],it.lv==null?2:it.lv,i=>it.lv=i);mk('색온도',LAMP_K.map(k=>k[0]+'K'),it.ct==null?1:it.ct,i=>it.ct=i);}
  if(T.kind==='laptop'){const fb=el('button','b',it.open?'노트북 닫기':'노트북 펼치기');fb.style.cssText='width:100%;margin-top:6px';fb.onclick=()=>toggleLaptop(it);body.append(fb);}
  if(T.kind==='thaicush'){const fb=el('button','b',it.folded?'방석 펼치기':'방석 접기');fb.style.cssText='width:100%;margin-top:6px';fb.onclick=()=>toggleCush(it);body.append(fb);}
  if(T.kind==='folddesk'){if(!it.stand){const fb=el('button','b',it.folded?'펼치기':'접기');fb.style.cssText='width:100%;margin-top:6px';fb.onclick=()=>toggleFold(it);body.append(fb);}
    const sb=el('button','b',it.stand?'바로 세우기 (접은 상태)':'접어서 90° 옆으로 세우기');sb.style.cssText='width:100%;margin-top:5px';sb.onclick=()=>toggleStand(it);body.append(sb);}
  if(T.kind==='motiondesk'){const dh=it.h||T.h,wrap=el('div','mdh');const lab=el('div',null,`높이 조절: ${Math.round(dh*100)} cm`);lab.style.cssText='margin-top:6px;color:var(--sub)';
    const rg=el('input');rg.type='range';rg.min=62;rg.max=127;rg.step=1;rg.value=Math.round(dh*100);let pre=null;
    rg.oninput=()=>{if(pre==null)pre=snap();setDeskH(it,+rg.value/100);lab.textContent=`높이 조절: ${rg.value} cm`;};rg.onchange=()=>{if(pre!=null){pushUndo(pre);pre=null;changed();updateSel();}};
    const pg=el('div','grid');pg.style.marginTop='4px';for(const[l,v]of[['앉기 75',.75],['서기 110',1.1]]){const b=el('button','b',l);b.onclick=()=>{pushUndo();setDeskH(it,v);changed();updateSel();};pg.append(b);}
    const tg=el('div','grid');tg.style.marginTop='5px';
    for(const[side,nm]of[['noL','왼쪽'],['noR','오른쪽']]){const b=el('button','b',it[side]?`${nm} 파티션 붙이기`:`${nm} 파티션 떼기`);b.onclick=()=>{pushUndo();const was=!!it[side];if(was)delete it[side];else it[side]=true;
      if(was&&blockedB(mkBox(dimsOf(it),it.x,it.z,it.rot,it.y||0,'motiondesk'),new Set([it.id,...stackOf(it).map(s=>s.id)]))){it[side]=true;undo.pop();updUR();toast(`옆에 자리가 없어 ${nm} 파티션을 붙일 수 없어요`);return;}rebuild(it);changed();updateSel();};tg.append(b);}
    if(!(it.noL&&it.noR)){const cur=it.pd!=null?it.pd:MPART.drop,top=Math.round((MPART.h-cur)*100),row=el('div');row.style.cssText='display:flex;align-items:center;gap:6px;margin-top:6px;font-size:12px';const lb=el('span',null,`파티션 높이: 상판 위 ${top}cm`);
      const mv=dz=>{const nv=Math.round(((it.pd!=null?it.pd:MPART.drop)+dz)*20)/20;if(nv<-.1||nv>.55)return;pushUndo();it.pd=nv;rebuild(it);changed();updateSel();};const up=el('button','b','▲ 5cm'),dn=el('button','b','▼ 5cm');up.onclick=()=>mv(-.05);dn.onclick=()=>mv(.05);row.append(lb,up,dn);var pdRow=row;}
    const sn=el('div',null,'왼쪽·오른쪽은 책상 앞(오목한 쪽)에 앉은 사람 기준이에요.');sn.style.cssText='font-size:11px;color:var(--sub);margin-top:3px';
    wrap.append(lab,rg,pg,tg);if(typeof pdRow!=='undefined'&&pdRow)wrap.append(pdRow);wrap.append(sn);body.append(wrap);}
  if(STKK[T.kind]){const nm=stkName(T.kind),n=it.n||1,info=el('div',null,`지금 ${n}개 쌓임 · 전체 높이 ${Math.round(dm.h*100)} cm`);info.style.cssText='margin-top:6px;color:var(--sub)';body.append(info);
    const sg2=el('div','grid');const bs=el('button','b',`다른 ${nm} 모두 쌓기`),b1s=el('button','b','하나 꺼내기'),bas=el('button','b','모두 풀기');
    bs.onclick=()=>stoolGather(it);b1s.onclick=()=>stoolSplit(it,1);bas.onclick=()=>stoolSplit(it,n-1);b1s.disabled=bas.disabled=n<2;sg2.style.marginTop='5px';sg2.append(bs,b1s);bas.style.cssText='width:100%;margin-top:5px';body.append(sg2,bas);}
  if(T.kind==='rack'||T.kind==='board'){const fb=el('button','b','윗면을 우체국 박스로 채우기');fb.style.cssText='width:100%;margin-top:6px';fb.onclick=()=>{pushUndo();const m=fillTops([it]);if(!m.length){undo.pop();updUR();}else changed();updateSel();};body.append(fb);}
  if(T.kind==='rack'){const rr=el('div','grid');rr.style.marginTop='5px';
    const b1=el('button','b',it.full?'박스 비우기':'박스 가득 채우기');b1.onclick=()=>{setFull([it],!it.full);};
    const same=items.filter(j=>j.type===it.type),allF=same.every(j=>j.full),b2=el('button','b',allF?`${T.name.split(' (')[0]} 모두 비우기`:`${T.name.split(' (')[0]} 모두 채우기`);b2.onclick=()=>setFull(same,!allF);
    rr.append(b1,b2);body.append(rr);}
  if(T.kind==='polepart'){const pb=el('button','b',it.perf?'무타공으로 바꾸기':'타공으로 바꾸기');pb.style.cssText='width:100%;margin-top:5px';pb.onclick=()=>{pushUndo();it.perf=!it.perf;rebuild(it);changed();};body.append(pb);}
  if(selFocus&&inp[selFocus.k]){const f=inp[selFocus.k];selFocus=null;setTimeout(()=>{f.focus();f.select();},0);}
  body.append(el('h4',null,'편집'));const gr=el('div','grid');
  for(const[l,f]of[['↺ 45°',()=>rotateSel(45)],['↻ 45°',()=>rotateSel(-45)],['복제',dupSel],['삭제',delSel]]){const bt=el('button','b',l);bt.onclick=f;gr.append(bt);}
  body.append(gr);
}
let selFocus=null;
function applySize(it,v,all,quiet){
  const before=snap(),nv={w:clampN(v.w/1000,.05,4),d:clampN(v.d/1000,.05,4),h:clampN(v.h/1000,.02,2.7)};
  if(!all){const cur=dimsOf(it);if(['w','d','h'].every(k=>Math.abs(cur[k]-nv[k])<.0005)){updateSel();return;}}
  const targets=all?items.filter(j=>j.type===it.type):[it];
  const savedItems=items.map(j=>({...j})),savedT={...types[it.type]};
  const pre=targets.map(j=>({j,st:stackOf(j),oh:dimsOf(j).h}));
  if(all){Object.assign(types[it.type],nv);for(const j of targets){delete j.w;delete j.d;delete j.h;}}else Object.assign(it,nv);
  for(const{j}of pre)if(CEIL.has(types[j.type].kind))j.y=H-dimsOf(j).h;
  for(const{j,st,oh}of pre){const[cx,cz]=clampBox(dimsOf(j),j.x,j.z,j.rot),dx=cx-j.x,dz=cz-j.z,dh=dimsOf(j).h-oh;j.x=cx;j.z=cz;for(const s of st){s.x+=dx;s.z+=dz;s.y=(s.y||0)+dh;}}
  // 크기를 바꾼 가구(와 그 위에 얹힌 것)만 검사: 방 안 다른 곳에 원래 있던 겹침 때문에 막히지 않게
  let bad=false;for(const{j,st}of pre){const ex=new Set([j.id,...st.map(q=>q.id)]);if(blockedB(boxOf(j),ex)){bad=true;break;}for(const q of st){if(blockedB(boxOf(q),ex)){bad=true;break;}}if(bad)break;}
  if(bad){types[it.type]=savedT;items.forEach((j,i)=>{for(const k of Object.keys(j))delete j[k];Object.assign(j,savedItems[i]);});updateSel();toast('그 크기로는 벽·천장이나 다른 가구와 겹쳐요');return;}
  pushUndo(before);for(const j of items)rebuild(j);renderLib();updateSel();changed();if(!quiet)toast(all?`${types[it.type].name} 전체 크기를 바꿨어요`:'크기를 바꿨어요');
}
function rotateSel(deg){const it=items.find(i=>i.id===selId);if(!it)return;const before=snap();const dm=dimsOf(it);let[x,z]=clampBox(dm,it.x,it.z,it.rot+deg);
  if((it.y||0)>.005&&!CEIL.has(types[it.type].kind)&&!FLOATK.has(types[it.type].kind)){const t=supTop(it,x,z,new Set([it.id,...stackOf(it).map(s=>s.id)]),it.y);if(Math.abs(t.y-it.y)>.01){x=it.x;z=it.z;}}
  if(!moveGroup(it,x,z,it.y||0,deg)){toast('주변이 막혀서 회전할 수 없어요');return;}pushUndo(before);changed();}
function delSel(){const i=items.findIndex(i=>i.id===selId);if(i<0)return;pushUndo();const it=items[i],st=stackOf(it);furnRoot.remove(objs.get(it.id));objs.delete(it.id);items.splice(i,1);settle(st);select(null);changed();}
// 벽 선반 단 높이(레일 아래 끝 기준): 5단
function wsLv(h){const n=5,a=.06,b=h-.08,out=[];for(let i=0;i<n;i++)out.push(a+(b-a)*i/(n-1));return out;}
function setMountH(it,mh){mh=Math.max(0,Math.min(H-dimsOf(it).h,mh));const st=stackOf(it),dy=mh-(it.y||0),ex=new Set([it.id,...st.map(s=>s.id)]);
  if(blockedB(mkBox(dimsOf(it),it.x,it.z,it.rot,mh,'wallshelf'),ex))return false;it.mh=mh;it.y=mh;sync(it);for(const s of st){s.y=(s.y||0)+dy;sync(s);}return true;}
// 접기/펼치기: 뒤쪽(6cm 고정판 쪽) 모서리는 그대로 두고 앞쪽만 접히거나 펼쳐짐
function setArch(it,k){if((it.fs|0)===k)return;const old=it.fs|0;if(stackOf(it).length){toast('위에 놓인 물건을 먼저 치워 주세요');return;}const before=snap();it.fs=k||undefined;
  if(blockedB(boxOf(it),new Set([it.id]))){const p=isStoreX(it.x)?null:null;it.fs=old||undefined;toast('그렇게 펼칠 자리가 없어요 · 주변을 비우거나 돌려 보세요');return;}
  pushUndo(before);rebuild(it);changed();updateSel();toast(['지그재그로 펼쳤어요','접었어요','ㄱ자(3칸+2칸)로 접었어요','일자로 펼쳤어요','ㄱ자(4칸+1칸)로 접었어요'][k]);}
const BAR_S=[.6,.7,.8],LAMP_H=[.4,.6,.8],LAMP_K=[[2700,0xffbd7a],[4000,0xffe2bf],[5700,0xf3f5ff]],CUSH_FD=.37,MB_A=110*Math.PI/180,MB_BH=.0115,MB_BK=.248*Math.cos(Math.PI-MB_A)+.006;
function toggleLaptop(it){const a=it.rot*Math.PI/180,sx=Math.sin(a),sz=Math.cos(a),dz=MB_BK/2,ex=new Set([it.id]),before=snap(),was=!!it.open;
  if(was){delete it.open;it.x+=sx*dz;it.z+=sz*dz;}else{it.open=true;it.x-=sx*dz;it.z-=sz*dz;}
  if(blockedB(boxOf(it),ex)){if(was){it.open=true;it.x-=sx*dz;it.z-=sz*dz;}else{delete it.open;it.x+=sx*dz;it.z+=sz*dz;}toast(was?'닫을 수 없어요':'화면을 펼 자리가 없어요 · 뒤쪽을 비워 주세요');return;}
  pushUndo(before);rebuild(it);changed();updateSel();toast(was?'노트북을 닫았어요':'노트북을 펼쳤어요');}
function toggleCush(it){const T=types[it.type],dz=(T.d-CUSH_FD)/2,a=it.rot*Math.PI/180,sx=Math.sin(a),sz=Math.cos(a),ex=new Set([it.id]);
  if(stackOf(it).length){toast('위에 놓인 물건을 먼저 치워 주세요');return;}
  const before=snap();if(!it.folded){it.folded=true;it.x-=sx*dz;it.z-=sz*dz;if(blockedB(boxOf(it),ex)){delete it.folded;it.x+=sx*dz;it.z+=sz*dz;toast('접을 자리가 없어요');return;}pushUndo(before);rebuild(it);changed();updateSel();toast(L('방석을 세워 접었어요','Cushion folded'));return;}
  const nx=it.x+sx*dz,nz=it.z+sz*dz;delete it.folded;if(blockedB(mkBox(dimsOf(it),nx,nz,it.rot,it.y||0,'thaicush'),ex)){it.folded=true;toast('앞쪽에 자리가 없어 펼칠 수 없어요');return;}
  pushUndo(before);it.x=nx;it.z=nz;rebuild(it);changed();updateSel();toast(L('방석을 펼쳤어요','Cushion unfolded'));}
function toggleStand(it){if(stackOf(it).length){toast('위에 놓인 물건을 먼저 치워 주세요');return;}const before=snap(),was=!!it.stand,wasF=it.folded;
  if(was){delete it.stand;it.folded=true;}else{it.stand=true;it.folded=true;}
  if(blockedB(boxOf(it),new Set([it.id]))){if(was)it.stand=true;else{delete it.stand;if(wasF)it.folded=wasF;else delete it.folded;}toast(was?'눕힐 자리가 없어요 · 주변을 비우거나 돌려 보세요':'세울 자리가 없어요 · 주변을 비우거나 돌려 보세요');return;}
  pushUndo(before);rebuild(it);changed();updateSel();toast(was?'접은 상태로 바로 세웠어요':'접어서 90° 옆으로 세웠어요');}
function toggleFold(it){const T=types[it.type],open=it.d||T.d,dz=(open-FOLDD)/2,a=it.rot*Math.PI/180,sx=Math.sin(a),sz=Math.cos(a);
  if(!it.folded){if(stackOf(it).length){toast('위에 놓인 물건을 먼저 치워 주세요');return;}pushUndo();it.folded=true;it.x-=sx*dz;it.z-=sz*dz;rebuild(it);changed();updateSel();toast('접었어요');return;}
  const nx=it.x+sx*dz,nz=it.z+sz*dz,ex=new Set([it.id]);delete it.folded;
  if(blockedB(mkBox(dimsOf(it),nx,nz,it.rot,it.y||0,'folddesk'),ex)){it.folded=true;toast('앞쪽에 자리가 없어 펼칠 수 없어요');return;}
  it.folded=true;pushUndo();delete it.folded;it.x=nx;it.z=nz;rebuild(it);changed();updateSel();toast('펼쳤어요');}
// 렉 박스 가득: 맨 위 칸을 뺀 모든 칸을 골판지 상자로 채움(그 칸에 올려 둔 물건이 있으면 건너뜀)
function setFull(list,on){pushUndo();let skip=0,n=0;for(const it of list){if(on){const L=rackS(types[it.type],dimsOf(it).h),topY=(it.y||0)+L[L.length-1];
      if(stackOf(it).some(j=>(j.y||0)<topY-.01)){skip++;continue;}it.full=true;}else delete it.full;n++;rebuild(it);}
  changed();updateSel();toast((on?`렉 ${n}개를 박스로 채웠어요`:`렉 ${n}개를 비웠어요`)+(skip?` · ${skip}개는 칸에 물건이 있어 건너뛰었어요`:''));}
// ---- 사람 모형: 자세·의자에 앉히기·시선 보기 ----
const SEATH={shellchair:()=>.47,taskchair:()=>.5,chair:j=>Math.min(.46,dimsOf(j).h*.52)+.03,armchair:()=>.42,rocker:()=>.43,stool:j=>dimsOf(j).h};
function setPose(it,k){pushUndo();const wasSit=SITP.has(it.pose),nowSit=SITP.has(k);it.pose=k==='stand'?undefined:k;if(!it.pose)delete it.pose;
  if(nowSit&&!wasSit){const ch=chairUnder(it);it.sh=ch?SEATH[types[ch.type].kind](ch):(it.sh!=null?it.sh:.45);}
  rebuild(it);changed();updateSel();}
function chairUnder(it){let best=null,bd=1e9;for(const j of items){const k=types[j.type].kind;if(!SEATH[k]||isStoreX(j.x)!==isStoreX(it.x))continue;const d=Math.hypot(j.x-it.x,j.z-it.z);if(d<bd){bd=d;best=j;}}return bd<.6?best:null;}
function sitNearest(it){let best=null,bd=1e9;for(const j of items){const k=types[j.type].kind;if(!SEATH[k]||isStoreX(j.x))continue;const d=Math.hypot(j.x-it.x,j.z-it.z);if(d<bd){bd=d;best=j;}}
  if(!best||bd>3){toast('3m 안에 앉을 의자가 없어요');return;}pushUndo();if(!SITP.has(it.pose))it.pose='sit';it.sh=SEATH[types[best.type].kind](best);
  const a=best.rot*Math.PI/180,fx=Math.sin(a),fz=Math.cos(a),hz=personGeo(it).hz,sx=best.x+fx*.03,sz=best.z+fz*.03;
  it.rot=best.rot;it.x=sx-fx*hz;it.z=sz-fz*hz;it.y=0;rebuild(it);changed();updateSel();toast(`${types[best.type].name}에 앉혔어요`);}
let pov=null;
function startPov(it){const P=personGeo(it),pose=it.pose||'stand',a=it.rot*Math.PI/180,fx=Math.sin(a),fz=Math.cos(a),shY=P.hipY+(.818-.53)*P.H,look=(pose==='read'||pose==='sitread')?.05*P.H:pose==='sittype'?.025*P.H:0;
  const eyeY=shY+.11*P.H,fwd=P.hz+look+.07*P.s,ex=it.x+fx*fwd,ez=it.z+fz*fwd;select(null);if(walk)setWalk(false);
  setWalk(true);pov={id:it.id,y:eyeY};const g=objs.get(it.id);if(g)g.visible=false;camera.position.set(ex,eyeY,ez);yaw=a+Math.PI;pitch={read:-.6,sitread:-.65,sittype:-.32,sit:-.08,stand:-.05}[pose]||0;camera.rotation.set(pitch,yaw,0,'YXZ');
  $('bWalk').textContent='시선 보기 끝내기';toast(`${types[it.type].name} 눈높이 ${Math.round(eyeY*100)}cm · 드래그로 둘러보기, Esc로 끝내기`);}
// ---- 강아지 행동: 산책·앉기·엎드리기·달리기·앞발 기대기·장난치기·쓰다듬기 ----
const dogSt=new Map();
// 자세 목표값: rx 몸 기울기(앞이 위로 -), dy 몸 낮추기, fl/rl 앞·뒷다리 각도, fs 앞다리 길이, hx 고개(+ 숙임), tw 꼬리 속도
const DPOSE={stand:{rx:0,dy:0,fl:0,rl:0,fs:1,hx:0,tw:1},sit:{rx:-.55,dy:.035,fl:.55,rl:-.55,fs:1.3,hx:-.15,tw:.7},lie:{rx:0,dy:.1,fl:-1.45,rl:1.3,fs:1,hx:.25,tw:.3},
  lean:{rx:-1.05,dy:-.01,fl:.6,rl:1.05,fs:1,hx:.15,tw:1.6},bow:{rx:.38,dy:.02,fl:-1.15,rl:-.38,fs:1.1,hx:-.2,tw:2.4},pet:{rx:-.55,dy:.035,fl:.55,rl:-.55,fs:1.3,hx:-.45,tw:2.2},eat:{rx:.22,dy:.01,fl:-.22,rl:-.22,fs:1,hx:.75,tw:1.8}};
let dogHand=null,hearts=[];
function heartTex(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#ff5b8a';x.font='52px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('♥',32,36);return new THREE.CanvasTexture(c);}
let HEARTT=null;function spawnHeart(p){HEARTT=HEARTT||heartTex();const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:HEARTT,transparent:true,depthTest:false}));sp.scale.set(.09,.09,.09);sp.position.copy(p);sp.renderOrder=12;scene.add(sp);hearts.push({sp,t:0,vx:(Math.random()-.5)*.08});}
function getHand(){if(dogHand)return dogHand;const h=new THREE.Group(),sk=M({color:0xe0bb9c,roughness:.62}),A=.027;
  /* v261: 팔꿈치 아래 팔뚝 + 손목 관절 + 손(손바닥·엄지·네 손가락). 손가락은 +z, 손바닥은 아래 */
  const hd=mkHand(sk,A,{side:-1,curl:.25,thumb:.3});hd.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(1,0,0),new THREE.Vector3(0,0,1),new THREE.Vector3(0,-1,0)));
  const wj=new THREE.Group();wj.position.set(0,0,-.045);wj.add(hd);h.add(wj);
  const seg=(a,b,r1,r2,m)=>{const v=new THREE.Vector3().subVectors(b,a),me=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,v.length(),16,1),m);me.position.copy(a).add(b).multiplyScalar(.5);me.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());me.castShadow=true;h.add(me);return me;};
  const w0=new THREE.Vector3(0,.006,-.05),e0=new THREE.Vector3(0,.3,-.22),mid=w0.clone().lerp(e0,.45);seg(w0,mid,A*.72,A*.88,sk);
  const sl=M({color:0x8e97a3,roughness:.85});seg(mid,e0.clone().add(new THREE.Vector3(0,.1,-.06)),A*.98,A*1.1,sl);{const cf=new THREE.Mesh(new THREE.TorusGeometry(A*.95,A*.14,8,18),sl);cf.position.copy(mid);cf.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),e0.clone().sub(w0).normalize());h.add(cf);}
  h.userData.wj=wj;h.userData.hd=hd;h.visible=false;scene.add(h);return dogHand=h;}
function dogHeadFree(it,x,z,rot){const dm=dimsOf(it),a=rot*Math.PI/180,L=dm.d*.5,hx=x+Math.sin(a)*L,hz=z+Math.cos(a)*L;if(inStaff(hx,hz,.03))return false;if(hx<.04||hx>W-.04||hz<BL+.04||hz>TL-.04)return false;return!blockedB(mkBox({w:.09,d:.09,h:dm.h},hx,hz,0,0,'dog'),new Set([it.id]));}
function dogFree(it,x,z,r,nh){if(inStaff(x,z,.25))return false;const dm=dimsOf(it),S=Math.max(dm.w,dm.d)*.62;if(blockedB(mkBox({w:S,d:S,h:dm.h},x,z,0,0,'dog'),new Set([it.id])))return false;return nh?true:dogHeadFree(it,x,z,r!=null?r:it.rot);} // 회전과 무관한 정사각 몸 판정(가구 옆에서 돌다 끼어 떨리는 것 방지)
function dogPick(it,far){const dm=dimsOf(it);let best=null;for(let k=0;k<25;k++){const x=.2+Math.random()*(W-.4),z=BL+.3+Math.random()*(TL-BL-.6);if(!dogFree(it,x,z,null,true))continue;if(!far)return[x,z];const d=Math.hypot(x-it.x,z-it.z);if(!best||d>best[2])best=[x,z,d];}return best&&[best[0],best[1]];}
// 한 걸음: 목표로 돌고, 막히면 옆으로 비켜 감. 도착하면 true
// 길찾기: 10cm 격자에서 막힌 칸을 피해 목적지까지 경로를 구함(가구 사이에서 헤매며 떨지 않도록)
function dogPath(it,tx,tz){const G=.1,x0=.1,z0=BL+.1,nx=Math.floor((W-.2)/G)+1,nz=Math.floor((TL-BL-.2)/G)+1,ci=(x,z)=>[Math.max(0,Math.min(nx-1,Math.round((x-x0)/G))),Math.max(0,Math.min(nz-1,Math.round((z-z0)/G)))];
  const free=new Int8Array(nx*nz).fill(-1),ok=(i,j)=>{const k=j*nx+i;if(free[k]<0)free[k]=dogFree(it,x0+i*G,z0+j*G,null,true)?1:0;return free[k]===1;};
  let[si,sj]=ci(it.x,it.z);const[gi,gj]=ci(tx,tz);if(!ok(gi,gj))return null;if(!ok(si,sj)){let b=null;for(let r=1;r<=4&&!b;r++)for(let di=-r;di<=r;di++)for(let dj=-r;dj<=r;dj++){if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;const a=si+di,c=sj+dj;if(a<0||c<0||a>=nx||c>=nz||!ok(a,c))continue;const d=Math.hypot(di,dj);if(!b||d<b[2])b=[a,c,d];}if(b){si=b[0];sj=b[1];}}const prev=new Int32Array(nx*nz).fill(-1),q=[sj*nx+si];prev[sj*nx+si]=sj*nx+si;let found=false,n=0;
  while(q.length&&n<9000){const k=q.shift();n++;if(k===gj*nx+gi){found=true;break;}const i=k%nx,j=(k-i)/nx;for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const a=i+di,b=j+dj;if(a<0||b<0||a>=nx||b>=nz)continue;const kk=b*nx+a;if(prev[kk]>=0||!ok(a,b))continue;if(di&&dj&&(!ok(i+di,j)||!ok(i,j+dj)))continue;prev[kk]=k;q.push(kk);}}
  if(!found)return null;const pts=[];for(let k=gj*nx+gi;k!==prev[k];k=prev[k]){const i=k%nx;pts.push([x0+i*G,z0+((k-i)/nx)*G]);}pts.push([x0+si*G,z0+sj*G]);pts.reverse();
  const los=(ax,az,bx_,bz)=>{const L=Math.hypot(bx_-ax,bz-az),n2=Math.ceil(L/.05);for(let t=1;t<=n2;t++){const u=t/n2;if(!dogFree(it,ax+(bx_-ax)*u,az+(bz-az)*u,null,true))return false;}return true;};
  const out=[];let cx=it.x,cz=it.z,i=0;while(i<pts.length){let j=pts.length-1;while(j>i&&!los(cx,cz,pts[j][0],pts[j][1]))j--;out.push(pts[j]);cx=pts[j][0];cz=pts[j][1];i=j+1;}out[out.length-1]=[tx,tz];return out;}
function dogStep(it,g,st,dt,speed){if(st.pathFor!==st.t){st.pathFor=st.t;st.path=dogPath(it,st.t[0],st.t[1]);st.stuck=st.re?st.stuck:0;if(!st.path){st.re=0;return true;}}
  let wp=st.path&&st.path.length?st.path[0]:st.t;let dx=wp[0]-it.x,dz=wp[1]-it.z,dist=Math.hypot(dx,dz);
  if(dist<.06){if(st.path&&st.path.length>1){st.path.shift();wp=st.path[0];dx=wp[0]-it.x;dz=wp[1]-it.z;dist=Math.hypot(dx,dz);}else return true;}
  const wrap=v=>((v%360)+540)%360-180;let want=Math.atan2(dx,dz)*180/Math.PI;
  if(st.det&&st.det.t>0){st.det.t-=dt;want+=st.det.off;} // 정한 우회 방향은 잠깐 유지(매 프레임 좌우로 바꾸지 않음)
  const turn=220*dt,dr=wrap(want-it.rot),nr=it.rot+Math.max(-turn,Math.min(turn,dr)),sp=Math.abs(dr)>60?speed*.35:speed,step=Math.min(dist,sp*dt);
  const go=h=>{const a=h*Math.PI/180,x2=it.x+Math.sin(a)*step,z2=it.z+Math.cos(a)*step;if(!dogFree(it,x2,z2)&&dogFree(it,it.x,it.z))return false;if(!dogHeadFree(it,x2,z2,h)&&dogHeadFree(it,it.x,it.z,it.rot))return false;it.x=x2;it.z=z2;g.position.set(x2,0,z2);return true;};
  if(dogHeadFree(it,it.x,it.z,nr)||!dogHeadFree(it,it.x,it.z,it.rot)){it.rot=nr;g.rotation.y=nr*Math.PI/180;}
  if(go(it.rot)){st.moving=true;st.stuck=Math.max(0,(st.stuck||0)-dt);return false;}
  st.stuck=(st.stuck||0)+dt;if(st.stuck>.5&&!st.re){st.re=1;st.pathFor=null;return false;}if(st.stuck>1.1){st.re=0;st.pathFor=null;st.pause=2+Math.random()*2;return true;}return false;}
function dogFace(it,g,x,z,dt,free){const want=Math.atan2(x-it.x,z-it.z)*180/Math.PI,dr=((want-it.rot)%360+540)%360-180,nr=it.rot+Math.max(-300*dt,Math.min(300*dt,dr));if(!free&&!dogHeadFree(it,it.x,it.z,nr)&&dogHeadFree(it,it.x,it.z,it.rot))return true;it.rot=nr;g.rotation.y=it.rot*Math.PI/180;return Math.abs(dr)<4;}
function nearestPerson(it){let b=null,bd=4;for(const j of items)if(types[j.type].kind==='person'&&!isStoreX(j.x)){const d=Math.hypot(j.x-it.x,j.z-it.z);if(d<bd){bd=d;b=j;}}return b;}
function leanSpot(it){let best=null;for(const j of items){const k=types[j.type].kind;if(['dog','person','books'].includes(k)||CEIL.has(k)||isStoreX(j.x)||(j.y||0)>.05)continue;const top=boxOf(j).y1;if(top<.35||top>1.15)continue;
    const b=aabb(cornersD(dimsOf(j),j.x,j.z,j.rot)),cx=Math.max(b.x0,Math.min(b.x1,it.x)),cz=Math.max(b.z0,Math.min(b.z1,it.z)),d=Math.hypot(cx-it.x,cz-it.z);if(d>3.5)continue;
    let ox=it.x-cx,oz=it.z-cz,L=Math.hypot(ox,oz);if(L<.01){ox=0;oz=1;L=1;}const px=cx+ox/L*.3,pz=cz+oz/L*.3;if(!dogFree(it,px,pz,it.rot))continue;if(!best||d<best.d)best={d,px,pz,fx:cx,fz:cz,name:types[j.type].name};}return best;}
// 말풍선: 너무 자주 뜨지 않게 강아지마다 30~60초 쉬었다가 뜸 (버튼 명령은 바로)
let dBubs=[],BONG_FULL=0;const BUBT={}; /* BONG_FULL: 밥을 먹고 배부른 시각까지(10분) */
function bubTex(tx){if(BUBT[tx])return BUBT[tx];const c=document.createElement('canvas');c.width=256;c.height=140;const x=c.getContext('2d');x.font='bold 40px sans-serif';const tw=Math.min(236,x.measureText(tx).width+44),x0=(256-tw)/2;
  x.fillStyle='#ffffff';x.strokeStyle='#2a2a2a';x.lineWidth=5;x.beginPath();if(x.roundRect)x.roundRect(x0,6,tw,92,36);else x.rect(x0,6,tw,92);x.moveTo(118,96);x.lineTo(128,128);x.lineTo(142,96);x.fill();x.stroke();
  x.fillStyle='#ffffff';x.fillRect(116,90,28,8);x.textAlign='center';x.textBaseline='middle';if(tx==='♥'){x.fillStyle='#e8283b';x.font='bold 64px sans-serif';x.fillText('♥',128,56);}else{x.fillStyle='#222';x.fillText(tx,128,54);}const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return BUBT[tx]=t;}
function dogSay(it,list,p,force){const st=dogSt.get(it.id),now=performance.now()/1000;if(!st)return;if(!force&&((st.nextSay||0)>now||Math.random()>p))return;
  st.nextSay=now+30+Math.random()*30;for(const b of dBubs)if(b.it===it)b.t=Math.max(b.t,2.4);const tx0=Array.isArray(list)?list[Math.floor(Math.random()*list.length)]:list,tx=LANG==='en'?({'배고파':'Hungry!','나는 봉식':"I'm Bongsik",'심심해':'Bored…','나를 만져라':'Pet me!','졸려':'Sleepy…','뛰뛰!':'Zoom!','우다다다':'Zoomies!'}[tx0]||tx0):tx0;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:bubTex(tx),transparent:true,opacity:0}));sp.scale.set(.46,.25,1);sp.renderOrder=13;scene.add(sp);dBubs.push({it,sp,t:0});}
function bubTick(dt){for(const b of dBubs){b.t+=dt;const g=objs.get(b.it.id),sc=dimsOf(b.it).d/.56;if(g)b.sp.position.set(g.position.x,(b.it.y||0)+.62*sc+Math.sin(b.t*3)*.01+Math.min(b.t,.3)*.1,g.position.z);b.sp.material.opacity=Math.min(1,b.t/.25,Math.max(0,(3.2-b.t)/.5));b.sp.visible=corrSees(b.sp.position.x,b.sp.position.y,b.sp.position.z);}
  dBubs=dBubs.filter(b=>{if(b.t>3.2||!objs.get(b.it.id)){scene.remove(b.sp);b.sp.material.dispose();return false;}return true;});}
const nearOf=(it,kind)=>{let b=null,bd=1e9;for(const j of items){if(types[j.type].kind!==kind||isStoreX(j.x))continue;const d=Math.hypot(j.x-it.x,j.z-it.z);if(d<bd){bd=d;b=j;}}return b;};
const fwd=(j,off)=>{const a=j.rot*Math.PI/180;return[j.x+Math.sin(a)*off,j.z+Math.cos(a)*off];};
// 벽·가구 판정 없이 곧장 걸어감(집 안으로 드나들 때). 도착하면 true
function dogStraight(it,g,st,tx,tz,dt,sp){const dx=tx-it.x,dz=tz-it.z,L=Math.hypot(dx,dz);if(L<.02)return true;
  /* v268: 옆걸음·대각선 걸음 없이 — 먼저 그쪽으로 몸을 돌리고, 머리가 향한 방향으로만 걸음 */if(L<.05){const k=Math.min(L,sp*dt)/L;it.x+=dx*k;it.z+=dz*k;g.position.set(it.x,0,it.z);return false;}
  const want=Math.atan2(dx,dz)*180/Math.PI,dr=((want-it.rot)%360+540)%360-180;it.rot+=Math.max(-260*dt,Math.min(260*dt,dr));g.rotation.y=it.rot*Math.PI/180;st.moving=true;if(Math.abs(dr)>30)return false;
  const a=it.rot*Math.PI/180,step=Math.min(L,sp*dt*(Math.abs(dr)>12?.5:1));it.x+=Math.sin(a)*step;it.z+=Math.cos(a)*step;g.position.set(it.x,0,it.z);return false;}
// 명령(버튼) 또는 스스로 고른 행동 시작
/* 집 안에서 도는 동안: 집 옆벽·뒷벽 밖으로 나온 부분을 잘라서 보이지 않게 (재질은 복제해서 다른 물건에 영향 없음) */
function dogClip(it,g,Hs){const on=!!Hs;if(on===!!g.userData.clipOn&&(!on||g.userData.clipH===Hs))return;g.userData.clipOn=on;g.userData.clipH=Hs;renderer.localClippingEnabled=true;let planes=null;
  if(on){const dm=dimsOf(Hs),a=Hs.rot*Math.PI/180,c=Math.cos(a),sn=Math.sin(a),t=.016,W2=(c2,x,z)=>new THREE.Vector3(Hs.x+x*c+z*sn,0,Hs.z-x*sn+z*c),N=(x,z)=>new THREE.Vector3(x*c+z*sn,0,-x*sn+z*c);
    planes=[new THREE.Plane().setFromNormalAndCoplanarPoint(N(1,0),W2(0,-dm.w/2+t,0)),new THREE.Plane().setFromNormalAndCoplanarPoint(N(-1,0),W2(0,dm.w/2-t,0)),new THREE.Plane().setFromNormalAndCoplanarPoint(N(0,1),W2(0,0,-dm.d/2+t))];}
  g.traverse(o=>{if(!o.isMesh&&!o.isLine)return;const mats=Array.isArray(o.material)?o.material:[o.material];if(on){if(!o.userData.m0c){o.userData.m0c=o.material;o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();}(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{m.clippingPlanes=planes;m.needsUpdate=true;});}else if(o.userData.m0c){o.material=o.userData.m0c;delete o.userData.m0c;}});}
function dogDo(it,mode,auto){{const g0=objs.get(it.id);if(g0&&g0.userData.clipOn&&mode!=='house')dogClip(it,g0,null);}dogDo0(it,mode,auto);if(dogSt.get(it.id)?.mode===mode)dogSayFor(it,mode,auto);}
function dogDo0(it,mode,auto){let st=dogSt.get(it.id);if(!st){st={mode:'wander',cur:{...DPOSE.stand},walk:0};dogSt.set(it.id,st);}st.stuck=0;st.mode=mode;st.time=0;st.t=null;st.auto=!!auto;
  if(mode==='sit')st.dur=auto?3+Math.random()*5:7;else if(mode==='lie')st.dur=auto?6+Math.random()*8:10;else if(mode==='run'){st.legs=auto?2:4;st.t=dogPick(it,true);}
  else if(mode==='play')st.dur=4.2;else if(mode==='lean'){const L=leanSpot(it);if(!L){if(!auto)toast('강아지 가까이에 기댈 만한 가구(높이 35~115cm)가 없어요');st.mode='wander';return;}st.L=L;st.t=[L.px,L.pz];st.phase='go';if(!auto)toast(`${L.name}에 앞발을 올려 기대요`);}
  else if(mode==='house'){const Hs=nearOf(it,'doghouse');if(!Hs){if(!auto)toast('방 안에 봉식이 집이 없어요');st.mode='wander';return;}const dh=dimsOf(Hs),p=fwd(Hs,dh.d/2+.3);st.H=Hs;st.hp=[Hs.x,Hs.z];st.door=p;st.t=p;st.phase='go';st.dur=auto?9+Math.random()*12:12;dogSay(it,['졸려','졸려'],.5,!auto);}
  else if(mode==='eat'){const Bw=nearOf(it,'dogbowl');if(!Bw){if(!auto)toast('방 안에 밥그릇이 없어요');st.mode='wander';return;}const bd=dimsOf(Bw);let p=fwd(Bw,bd.d/2+.3);if(!dogFree(it,p[0],p[1]))p=fwd(Bw,-(bd.d/2+.3));st.B=Bw;st.t=p;st.phase='go';st.dur=auto?5+Math.random()*4:6;st.tmax=auto?0:16;dogSay(it,'배고파',.8,!auto);}
  else if(mode==='vpet'){st.phase='face';st.dur=6;}
  else if(mode==='pet'){const P=nearestPerson(it);st.P=P;st.phase='go';if(P){const a=P.rot*Math.PI/180;st.t=[P.x+Math.sin(a)*.45,P.z+Math.cos(a)*.45];if(!dogFree(it,st.t[0],st.t[1],it.rot))st.t=[P.x+Math.sin(a)*.6,P.z+Math.cos(a)*.6];}else st.phase='pet';st.dur=5;}}
function dogNext(it){const r=Math.random();if(r<.42){dogDo(it,'wander',true);const st=dogSt.get(it.id);st.pause=1+Math.random()*3;dogSay(it,['나는 봉식','심심해'],.08);}else if(r<.55)dogDo(it,'sit',true);else if(r<.63)dogDo(it,'lie',true);else if(r<.71)dogDo(it,'run',true);else if(r<.78)dogDo(it,'play',true);else if(r<.83)dogDo(it,'lean',true);else if(r<.92||performance.now()<BONG_FULL)dogDo(it,'house',true);else dogDo(it,'eat',true);}
function dogSayFor(it,mode,auto){const f=!auto,S={sit:[['심심해','나는 봉식'],.35],lie:[['졸려','zzz'],.4],run:[['우다다다','뛰뛰!'],.6],play:[['뛰뛰!','우다다다'],.5],pet:['나를 만져라',.7],vpet:[['나를 만져라','헥헥'],.8],lean:['나를 만져라',.3]}[mode];if(S)dogSay(it,S[0],S[1],f);}
function dogTick(dt,now){bubTick(dt);
  for(const h of hearts){h.t+=dt;h.sp.position.y+=dt*.25;h.sp.position.x+=h.vx*dt;h.sp.material.opacity=Math.max(0,1-h.t/1.6);}hearts=hearts.filter(h=>{if(h.t>1.6){scene.remove(h.sp);h.sp.material.dispose();return false;}return true;});
  let handUsed=false;
  for(const it of items){if(types[it.type].kind!=='dog')continue;const g=objs.get(it.id);if(!g)continue;const D=g.userData.dog;let st=dogSt.get(it.id);if(!st){st={mode:'wander',cur:{...DPOSE.stand},walk:0,pause:1+Math.random()*2};dogSt.set(it.id,st);}
    st.moving=false;st.time=(st.time||0)+dt;const held=(ptr&&ptr.it===it)||preview||isStoreX(it.x);let pose='stand',spin=0,hop=0,legAmp=.6,legSpd=11;
    if(held){st.mode='wander';st.t=null;st.pause=1;}
    else if(st.mode==='wander'){const idle=it.roam===false||allSel().includes(it.id);
      if(!idle){if(st.pause>0)st.pause-=dt;else{if(!st.t)st.t=dogPick(it);if(st.t&&dogStep(it,g,st,dt,.42)){st.t=null;st.stuck=0;dogNext(it);}}}}
    else if(st.mode==='sit'||st.mode==='lie'){pose=st.mode;if(st.time>st.dur)dogDo(it,'wander',true);}
    else if(st.mode==='run'){legAmp=.95;legSpd=22;hop=Math.abs(Math.sin(st.walk*.5))*.025;if(!st.t||dogStep(it,g,st,dt,1.35)){st.legs--;st.t=st.legs>0?dogPick(it,true):null;if(!st.t){dogDo(it,'sit',true);st.dur=2.5;}}}
    else if(st.mode==='play'){const t=st.time;if(t<1.3)pose='bow';else if(t<3){spin=(t-1.3)/1.7*Math.PI*2;hop=Math.abs(Math.sin((t-1.3)*9))*.06;st.moving=true;legSpd=18;}else if(t<3.6)pose='bow';else if(t>st.dur){it.rot=((it.rot%360)+360)%360;dogDo(it,'wander',true);}}
    else if(st.mode==='lean'){if(st.phase==='go'){if(dogStep(it,g,st,dt,.5)){st.phase='turn';}}else if(st.phase==='turn'){if(dogFace(it,g,st.L.fx,st.L.fz,dt)){st.phase='up';st.time=0;}}
      else{pose='lean';if(st.time>4)dogDo(it,'wander',true);}}
    else if(st.mode==='house'){const Hs=st.H,a=Hs.rot*Math.PI/180,gone=!items.includes(Hs)||Math.hypot(Hs.x-st.hp[0],Hs.z-st.hp[1])>.02;
      if(gone&&st.phase!=='go'){st.phase='out';}
      if(st.phase==='go'){if(gone){dogDo(it,'wander',true);}else if(dogStep(it,g,st,dt,.45)){if(Math.hypot(it.x-st.door[0],it.z-st.door[1])>.15)dogDo(it,'wander',true);else st.phase='face';}}
      else if(st.phase==='face'){if(dogFace(it,g,Hs.x,Hs.z,dt,true))st.phase='in';} /* v222: 머리부터 들어가서 */
      else if(st.phase==='in'){if(dogStraight(it,g,st,Hs.x-Math.sin(a)*.02,Hs.z-Math.cos(a)*.02,dt,.3)){st.phase='turn';dogClip(it,g,Hs);}}
      else if(st.phase==='turn'){dogClip(it,g,Hs);const[ox,oz]=fwd(Hs,2);if(dogFace(it,g,ox,oz,dt*.55,true)){st.phase='rest';st.time=0;}} /* 안에서 돌아 머리가 문 쪽으로(집 벽 밖으로 나온 부분은 잘라 냄) */
      else if(st.phase==='rest'){pose='lie';if(st.time>3&&!st.zz){st.zz=1;dogSay(it,'zzz',.6);}if(st.time>st.dur){st.phase='out';st.zz=0;}}
      else if(st.phase==='out'){if(dogStraight(it,g,st,st.door[0],st.door[1],dt,.32)){dogClip(it,g,null);dogDo(it,'wander',true);if(Math.random()<.5){dogDo(it,'run',true);}}}}
    else if(st.mode==='eat'){const Bw=st.B;if(!items.includes(Bw)){dogDo(it,'wander',true);}
      else if(st.phase==='go'){if(dogStep(it,g,st,dt,.5)){if(Math.hypot(it.x-st.t[0],it.z-st.t[1])>.15)st.phase='str';else st.phase='face';}}
       else if(st.phase==='str'){/* v263: 멀리 있어도 밥그릇까지 곧장 달려옴 */if(dogStraight(it,g,st,st.t[0],st.t[1],dt,.6))st.phase='face';}
      else if(st.phase==='face'){if(dogFace(it,g,Bw.x,Bw.z,dt)){st.phase='eat';st.time=0;}}
      else{pose='eat';if(st.time<.05&&!Bw.fed){st.dur=2.2;}if(D&&D.head)st.bob=Math.sin(now/(Bw.fed?120:260))*.18;if(st.time>st.dur){st.bob=0;if(Bw.fed){Bw.fed=false;rebuild(Bw);BONG_FULL=performance.now()+600000;dogSay(it,'♥',1,true);}else dogSay(it,'배고파',.9);dogDo(it,'wander',true);}}}
    else if(st.mode==='vpet'){/* v261: 방문객 손 — 봉식이가 화면 쪽을 보고 앉으면, 화면 앞에서 손이 나와 머리에서 등으로 쓰다듬음 */
      const cp=camera.position;if(st.phase==='face'){pose='sit';if(dogFace(it,g,cp.x,cp.z,dt,true)||st.time>1.2){st.phase='pet';st.time=0;}}
      else{pose='sit';handUsed=true;const H=getHand(),dm_=dimsOf(it),fa=it.rot*Math.PI/180;let hp=new THREE.Vector3(it.x+Math.sin(fa)*dm_.d*.26,dm_.h*1.02,it.z+Math.cos(fa)*dm_.d*.26);if(D&&D.head){const bb=new THREE.Box3().setFromObject(D.head),c_=bb.getCenter(new THREE.Vector3());hp=new THREE.Vector3(c_.x,bb.max.y-(bb.max.y-bb.min.y)*.12,c_.z);}let dx=it.x-cp.x,dz=it.z-cp.z;const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;
        const ph=st.time*2.6,u=(1-Math.cos(ph))/2,back=Math.sin(ph)<0,ap=Math.min(1,st.time/.45),ds=st.dur-st.time,out=ds<.45?ds/.45:1,vis=Math.min(ap,out),s_=D?D.sc:1;
        const x0=hp.x-dx*.05,z0=hp.z-dz*.05,L=.09,lift=back?.03*s_*Math.abs(Math.sin(ph)):0;
        const ya=Math.atan2(dx,dz)+.8,fx_=Math.sin(ya),fz_=Math.cos(ya),x1=hp.x-fx_*.05,z1=hp.z-fz_*.05;/* v263: 팔이 화면 한쪽(옆)에서 비스듬히 들어옴 */H.visible=true;H.position.set(x1+fx_*L*u-fx_*(1-vis)*.35,hp.y+.012+lift+(1-vis)*.15,z1+fz_*L*u-fz_*(1-vis)*.35);H.rotation.set(0,ya,0);
        H.userData.wj.rotation.x=-.18+.16*u;handCurl(H.userData.hd,.12+.22*u,.3);
        if(Math.random()<dt*2.4)spawnHeart(hp.clone().add(new THREE.Vector3(0,.08,0)));if(st.time>st.dur)dogDo(it,'sit',true);}}
    else if(st.mode==='pet'){if(st.phase==='go'){if(!st.t||dogStep(it,g,st,dt,.55)){st.phase='face';}}else if(st.phase==='face'){const P=st.P;if(!P||dogFace(it,g,P.x,P.z,dt)){st.phase='pet';st.time=0;}}
      else{pose='pet';handUsed=true;const H=getHand(),a=it.rot*Math.PI/180,fx=Math.sin(a),fz=Math.cos(a),k=Math.sin(st.time*5),hy=(.42+.045*(1-Math.abs(k)))*D.sc;
        H.visible=true;H.position.set(it.x+fx*(.06+k*.07)*D.sc,hy,it.z+fz*(.06+k*.07)*D.sc);H.rotation.set(0,a+Math.PI,0);H.userData.wj.rotation.x=-.1+.1*k;handCurl(H.userData.hd,.2+.15*(1-Math.abs(k)),.3);
        if(Math.random()<dt*2.2)spawnHeart(new THREE.Vector3(it.x+fx*.12,.5*D.sc,it.z+fz*.12));if(st.time>st.dur)dogDo(it,'wander',true);}}
    // 자세 부드럽게 바꾸기
    const T=DPOSE[pose],c=st.cur,k=Math.min(1,dt*6);for(const key in T)c[key]+=(T[key]-c[key])*k;
    st.walk=st.moving?st.walk+dt*legSpd:st.walk*.85;const sw=st.moving?Math.sin(st.walk)*legAmp:0;
    if(D&&D.rig){D.rig.rotation.x=c.rx;D.rig.position.y=.14*D.sc-c.dy*D.sc+hop;D.legs.forEach((l,i)=>{const front=i<2;l.rotation.x=(front?c.fl:c.rl)+(i===0||i===3?sw:-sw);l.scale.y=front?c.fs:1;});
      /* v268: 무릎은 다리를 앞으로 들 때 접히고(앞다리는 뒤로, 뒷다리는 앞으로), 허리는 걸음에 맞춰 살짝 좌우로 */if(D.knees){const mv=st.moving?1:0;D.knees.forEach((k_,i)=>{const front=i<2,ph=st.walk+((i===0||i===3)?0:Math.PI),lift=Math.max(0,Math.cos(ph))*mv*Math.min(1,legAmp/.6);k_.rotation.x=front?lift*.75:-lift*.6;});}
      if(D.hip){const mv=st.moving?Math.min(1,legAmp/.6):0;D.hip.rotation.y+=((Math.sin(st.walk)*.09*mv)-D.hip.rotation.y)*Math.min(1,dt*10);D.hip.rotation.z+=((Math.cos(st.walk)*.035*mv)-D.hip.rotation.z)*Math.min(1,dt*10);}
      D.tail.rotation.z=Math.sin(now/(90/c.tw))*.45;D.head.rotation.x=c.hx+(pose==='eat'?(st.bob||0):0);D.head.rotation.y=(!st.moving&&pose==='stand')?Math.sin(now/900)*.4:pose==='pet'?Math.sin(now/300)*.15:0;
      g.rotation.y=it.rot*Math.PI/180+spin;}}
  if(dogHand&&!handUsed)dogHand.visible=false;}
function setDeskH(it,h){h=Math.max(.62,Math.min(1.27,h));const st=stackOf(it),oh=dimsOf(it).h;it.h=h;const d=dimsOf(it).h-oh;for(const s of st){s.y=(s.y||0)+d;sync(s);}rebuild(it);}
function stoolSetN(it,n){const st=stackOf(it),oh=dimsOf(it).h;it.n=n>1?n:undefined;if(!it.n)delete it.n;const dh=dimsOf(it).h-oh;for(const s of st){s.y=(s.y||0)+dh;sync(s);}rebuild(it);}
function stoolGather(it){const K=types[it.type].kind,nm=stkName(K);if(K==='crate'){let b=it,sp;while((b.y||0)>.005&&(sp=supportOf(b))&&sp.type===it.type)b=sp;it=b;}const mine=new Set(stackOf(it).map(j=>j.id));if(K==='crate'&&[...mine].some(id=>items.find(q=>q.id===id).type!==it.type)){toast('위에 다른 물건이 있으면 먼저 치워 주세요');return;}
  const others=items.filter(j=>j!==it&&j.type===it.type&&(K==='crate'?stackOf(j).every(q=>q.type===it.type):((j.y||0)<.005&&!stackOf(j).length))).sort((a,b)=>Math.hypot(a.x-it.x,a.z-it.z)-Math.hypot(b.x-it.x,b.z-it.z));
  if(!others.length){toast(`함께 쌓을 ${nm}가 없어요`);return;}let n=it.n||1;const take=[];for(const j of others){if(n+(j.n||1)>20)continue;n+=j.n||1;take.push(j);}
  if(!take.length){toast('최대 20개까지 쌓을 수 있어요');return;}
  if(K==='crate'){const T=types[it.type],hb=it.h||T.h,maxN=Math.floor((H-(it.y||0)+1e-6)/hb);while(n>maxN&&take.length){n-=take.pop().n||1;}if(!take.length){toast('천장까지 더 쌓을 수 없어요');return;}}
  pushUndo();
  for(const j of take){furnRoot.remove(objs.get(j.id));objs.delete(j.id);items.splice(items.indexOf(j),1);}
  stoolSetN(it,n);updateSel();changed();toast(`${nm} ${n}개를 쌓았어요`);}
function stoolSplit(it,k){const n=it.n||1,K=types[it.type].kind,nm=stkName(K);if(n<2)return;pushUndo();let placed=0;
  for(let q=0;q<k;q++){const nt={id:0,type:it.type,x:0,z:0,rot:it.rot,y:0};if(it.w)nt.w=it.w;if(it.d)nt.d=it.d;if(it.h)nt.h=it.h;
    stoolSetN(it,n-placed-1);const p=freeSpot(dimsOf(nt),it.rot,it.x,it.z,K);if(!p){stoolSetN(it,n-placed);break;}nt.id=nextId++;nt.x=p[0];nt.z=p[1];items.push(nt);addObj(nt);placed++;}
  if(!placed){undo.pop();updUR();toast('꺼내 놓을 자리가 없어요');return;}updateSel();changed();toast(placed===1?`${nm} 하나를 꺼냈어요`:`${nm} ${placed}개를 풀어 놓았어요`);}
function dupSel(){const it=items.find(i=>i.id===selId);if(!it)return;placeNew(it.type,it.rot,it.x+.3,it.z+.3,{w:it.w,d:it.d,h:it.h,perf:it.perf,open:it.open,n:it.n,noL:it.noL,noR:it.noR,folded:it.folded,mh:it.mh});}
function placeNew(type,rot,nx,nz,ov){ov=ov||{};const it={id:0,type,x:0,z:0,rot,y:0};for(const k of['w','d','h'])if(ov[k])it[k]=ov[k];if(ov.perf)it.perf=true;if(ov.open)it.open=true;if(ov.n>1)it.n=ov.n;if(ov.noL)it.noL=true;if(ov.folded)it.folded=true;if(ov.mh!=null){it.mh=ov.mh;it.y=ov.mh;}if(ov.noR)it.noR=true;if(CEIL.has(types[type].kind))it.y=H-dimsOf(it).h;
  const p=freeSpot(dimsOf(it),rot,nx,nz,types[type].kind);if(!p){toast('놓을 자리가 없어요');return;}pushUndo();it.id=nextId++;it.x=p[0];it.z=p[1];items.push(it);addObj(it);if(FLOATK.has(types[type].kind)&&it.mh==null)setMountH(it,.8);select(it.id);changed();}

