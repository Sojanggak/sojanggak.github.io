// ================= 메모 영역: 평면도에 영역을 그리고, 가구 이름이나 공간 용도를 적어 자동 배치 =================
(async()=>{try{if(window.claude&&window.claude.use)sampleFn=await window.claude.use('sample');}catch(e){sampleFn=null;}})();
const snapG=v=>Math.round(v/.05)*.05;
function memoVis(){memoG.visible=memoShow||memoMode||!!memoFlash||!!preview;}
function memoLabelTex(txt){const c=document.createElement('canvas');c.width=1024;c.height=256;const g=c.getContext('2d');g.fillStyle='rgba(120,88,0,.92)';g.font='bold 92px sans-serif';g.textAlign='center';g.textBaseline='middle';
  let t=String(txt||'').split('\n')[0].trim()||'메모';if(t.length>16)t=t.slice(0,15)+'…';g.fillText(t,512,128);return new THREE.CanvasTexture(c);}
function rectMesh(x0,z0,x1,z1,col,op,label){const grp=new THREE.Group(),w=x1-x0,d=z1-z0;
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false}));pl.rotation.x=-Math.PI/2;pl.position.set((x0+x1)/2,.012,(z0+z1)/2);pl.renderOrder=3;grp.add(pl);
  const pts=[[x0,z0],[x1,z0],[x1,z1],[x0,z1],[x0,z0]].map(([x,z])=>new THREE.Vector3(x,.016,z));grp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0xb88a00})));
  if(label!=null){const lw=Math.min(d*.9,1.8),lh=lw/4;if(lh<w*.9){const lm=new THREE.Mesh(new THREE.PlaneGeometry(lw,lh),new THREE.MeshBasicMaterial({map:memoLabelTex(label),transparent:true,depthWrite:false}));lm.rotation.set(-Math.PI/2,0,-Math.PI/2);lm.position.set((x0+x1)/2,.02,(z0+z1)/2);lm.renderOrder=4;grp.add(lm);}}
  return grp;}
function drawMemos(){if(memoG.children.length)memoG.remove(...memoG.children);for(const m of memos)memoG.add(rectMesh(m.x0,m.z0,m.x1,m.z1,memoFlash===m.id?0xffb300:0xffd84d,memoFlash===m.id?.42:.22,m.text));memoVis();}
function renderMemoList(){const L=$('memoList');if(!L)return;L.innerHTML='';
  if(!memos.length){const e=el('div',null,'위쪽 ✎ 메모 버튼을 누르고 평면도에서 영역을 드래그하세요.');e.style.color='var(--sub)';L.append(e);return;}
  for(const m of memos){const card=el('div','memo');card.append(el('div','memo-t',m.text||'(빈 메모)'),el('div','memo-m',`${Math.round((m.x1-m.x0)*100)}×${Math.round((m.z1-m.z0)*100)} cm · ${m.src==='all'?'방 가구도 사용':'보관 공간 가구만'}`));
    if(m.last)card.append(el('div','memo-r','지난 배치: '+m.last));
    const row=el('div','memo-b');for(const[l,f]of[['▶ 실행',()=>runMemo(m)],['수정',()=>editMemo(m,false)],['보기',()=>flashMemo(m)],['삭제',()=>delMemo(m)]]){const b=el('button','b',l);b.onclick=f;row.append(b);}card.append(row);L.append(card);}}
let flashT=0;function flashMemo(m){memoFlash=m.id;drawMemos();clearTimeout(flashT);flashT=setTimeout(()=>{memoFlash=null;drawMemos();},2600);}
function delMemo(m){pushUndo();memos=memos.filter(x=>x!==m);drawMemos();renderMemoList();changed();toast('메모를 지웠어요');}
// ---- 대화상자 ----
function dialog(title,nodes,buttons){return new Promise(res=>{const ov=$('dlg'),bx_=ov.querySelector('.box');bx_.innerHTML='';const h=el('div','dlg-h',title);bx_.append(h,...nodes);
  const row=el('div','dlg-b');const done=v=>{ov.hidden=true;ov.onkeydown=null;res(v);};for(const b of buttons){const bt=el('button','b'+(b.primary?' pri':''),b.label);bt.onclick=()=>done(b.value);row.append(bt);}
  bx_.append(row);ov.hidden=false;ov.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();done(null);}};setTimeout(()=>{const f=bx_.querySelector('textarea')||row.querySelector('.pri')||row.firstChild;f&&f.focus();},0);});}
async function editMemo(m,isNew){const before=snap();
  const ta=el('textarea');ta.value=m.text||'';ta.placeholder='예) 콰트로 60 2개, 파티션\n예) 4명 회의 공간, 노트북 사용\n예) 북페어 재고 포장 작업대, 콰트로 40 꼭 포함';
  const srcW=el('div','dlg-src');const mk=(v,l)=>{const lb=el('label');const r=el('input');r.type='radio';r.name='msrc';r.value=v;r.checked=(m.src||'store')===v;lb.append(r,document.createTextNode(' '+l));return lb;};
  srcW.append(mk('store','보관 공간에 있는 가구만 쓰기'),mk('all','방에 놓인 가구도 가져와 쓰기'));
  const note=el('div','dlg-n',sampleFn?'가구 이름(수량·방향)만 적으면 바로 맞춰 넣고, 공간 용도를 적으면 AI가 배치를 제안해요.':'가구 이름(수량·방향)을 적으면 맞춰 넣어요. (이 화면에서는 AI 제안을 쓸 수 없어요)');
  const v=await dialog(isNew?'새 메모 영역':'메모 수정',[ta,srcW,note],[{label:'배치 실행',value:'run',primary:true},{label:'저장만',value:'save'},...(isNew?[]:[{label:'삭제',value:'del'}]),{label:'취소',value:null}]);
  if(!v){if(isNew){drawMemos();}return;}
  if(v==='del'){delMemo(m);return;}
  m.text=ta.value.trim().slice(0,500);m.src=(srcW.querySelector('input:checked')||{}).value==='all'?'all':'store';
  if(isNew)memos.push(m);pushUndo(before);drawMemos();renderMemoList();changed();if(v==='run')runMemo(m);}
// ---- 그리기 모드 ----
function setMemoMode(on){memoMode=on;$('bMemo').classList.toggle('on',on);cv.style.cursor=on?'crosshair':'';
  if(on){const d=new THREE.Vector3();camera.getWorldDirection(d);setView('roomw');toast('평면도에서 드래그해 메모 영역을 그리세요 · Esc 취소');}
  if(!on&&tmpRect){scene.remove(tmpRect);tmpRect=null;}memoVis();}
function drawTmp(a,b){if(tmpRect)scene.remove(tmpRect);const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),z0=Math.min(a[1],b[1]),z1=Math.max(a[1],b[1]);if(x1-x0<.01||z1-z0<.01){tmpRect=null;return;}
  tmpRect=rectMesh(x0,z0,x1,z1,0x39c12a,.25,`${Math.round((x1-x0)*100)} × ${Math.round((z1-z0)*100)}`);scene.add(tmpRect);}
function finishDraw(p){const a=p.m0,b=p.m1||p.m0;setMemoMode(false);
  let x0=Math.max(0,Math.min(a[0],b[0])),x1=Math.min(W,Math.max(a[0],b[0])),z0=Math.max(ZMIN,Math.min(a[1],b[1])),z1=Math.min(TL,Math.max(a[1],b[1]));
  if(x1-x0<.2||z1-z0<.2){toast('영역이 너무 작아요. 방 안에서 20cm 이상 드래그해 주세요');return;}
  editMemo({id:memoSeq++,x0,z0,x1,z1,text:'',src:'store'},true);}
// ---- 문장 해석: 가구 이름·수량·방향 / 나머지는 공간 용도 ----
const FAMKW=[[/연결판|합판|판재/,['board']],[/가림막|패브릭|천\s*가림/,['fabricscreen']],[/벽\s*선반|벽면\s*선반|벽\s*설치|월\s*선반/,['wallshelf']],[/접이식|접는\s*책상/,['folddesk']],[/데스크용?\s*의자|사무용\s*의자|회전\s*의자|바퀴\s*의자/,['taskchair']],[/시스템\s*0*0?0?|레어로우/,['system000']],[/모션\s*데스크|모션|높낮이/,['motiondesk']],[/콰트로|에어\s*데스크|데스크|책상|테이블/,['quattro','motiondesk','folddesk','desk']],[/파티션|칸막이벽/,['polepart']],[/수납장/,['cabinet','cabopen']],
  [/쉘\s*의자|의자/,['shellchair','taskchair','chair']],[/스툴/,['stool']],[/렉|랙|선반/,['rack','steelrack']],[/우체국|박스|상자|골판지/,['carton']],[/암체어/,['armchair']],[/흔들의자/,['rocker']],
  [/화분|극락조/,['plant']],[/칠기/,['lacquer']],[/장식장/,['housecab']],[/커튼/,['curtaincab']],[/쓰레기통/,['trashbin']],[/프린터/,['laserprinter','inkjet']],[/책\s*묶음/,['books']],[/소화기/,['extinguisher']]];
function dirOf(s){if(/창.{0,4}(쪽|향|가|을)/.test(s))return 180;if(/(현관|입구|문).{0,4}(쪽|향|을)/.test(s))return 0;if(/오른쪽\s*벽.{0,3}(쪽|향|을)/.test(s))return 90;if(/왼쪽\s*벽.{0,3}(쪽|향|을)/.test(s))return -90;return null;}
function parseMemo(text){const must=[],purpose=[];let rot=null;
  for(const raw of String(text||'').split(/[,\n·\/;]+|\s그리고\s|\s및\s/)){const s=raw.trim();if(!s)continue;
    const um=[...s.matchAll(/#\s*(\d+)/g)].map(x=>+x[1]);if(um.length){must.push({uids:um,types:[],qty:null,label:s});const d=dirOf(s);if(d!=null)rot=d;const rest=s.replace(/#\s*\d+/g,'').replace(/(꼭|반드시)?\s*(포함|넣어|두기|배치|놓기|옮기기|옮겨|쪽|향하게|향해|벽에\s*붙여|붙여서?|번|가구|과|와|랑|하고)\s*/g,'').replace(/(창|현관|입구|문|왼쪽|오른쪽|벽)/g,'').trim();if(rest.length>=4)purpose.push(rest);continue;}
    let kinds=null,hit='';for(const[re,ks]of FAMKW){const mm=s.match(re);if(mm){kinds=ks;hit=mm[0];break;}}
    if(!kinds){const d0=dirOf(s),left=s.replace(/(창|현관|입구|문|왼쪽|오른쪽|벽|가구|모두|전부)/g,'').replace(/(쪽|을|를|으로|로|에|향하게|향해|향|붙여서?|두기|놓기|배치|하게|해\s*줘|주세요)/g,'').replace(/\s+/g,'');if((d0!=null||/벽에\s*붙/.test(s))&&left.length<3){if(d0!=null)rot=d0;continue;}purpose.push(s);continue;}
    const q=s.match(/(\d+)\s*(개|대|장|세트|ea)|[x×]\s*(\d+)/i),qty=q?+(q[1]||q[3]):null;
    const nums=(s.replace(q?q[0]:'','').match(/\d{2,4}/g)||[]);
    let tps=Object.keys(types).filter(k=>kinds.includes(types[k].kind));const nar=tps.filter(k=>nums.some(n=>k.includes(n)||types[k].name.includes(n)));if(nar.length)tps=nar;
    const d=dirOf(s);if(d!=null)rot=d;
    const rest=s.replace(hit,'').replace(q?q[0]:'','').replace(/\d{2,4}/g,'').replace(/(꼭|반드시)?\s*(포함|넣어|두기|배치|놓기|쪽|향하게|향해|벽에\s*붙여|붙여서?|개|대)\s*/g,'').replace(/(창|현관|입구|문|왼쪽|오른쪽|벽)/g,'').trim();
    must.push({types:tps,qty,label:s});if(rest.length>=4)purpose.push(s);}
  return{must,purpose:purpose.join(', '),rot};}
// ---- 배치 계산 도우미 ----
const savePos=()=>items.map(j=>({j,x:j.x,z:j.z,y:j.y||0,rot:j.rot}));
function restorePos(S){for(const s of S){s.j.x=s.x;s.j.z=s.z;s.j.y=s.y;s.j.rot=s.rot;}for(const s of S)if(items.includes(s.j))sync(s.j);}
const nrot=r=>((Math.round(r)%360)+540)%360-180;
function keepZones(){const Z=[{x0:DL,x1:DR,z0:TL-.6,z1:TL,why:'현관 드나드는 자리'},{x0:PX2,x1:PXR,z0:BL-PT-.92,z1:BL-PT,why:'내창 문이 (베란다 쪽으로) 열리는 자리'},{x0:PX2,x1:PXR,z0:BL+PT,z1:BL+PT+.5,why:'내창 문 드나드는 자리'},{x0:W-.6,x1:W,z0:TL-1.06,z1:TL-.46,why:'배전반 앞'}];
  const sk=items.find(i=>types[i.type].kind==='sink');if(sk&&!isStoreX(sk.x)){const dm=dimsOf(sk),a=sk.rot*Math.PI/180,fx=Math.sin(a),fz=Math.cos(a),cx=sk.x+fx*(dm.d/2+.3),cz=sk.z+fz*(dm.d/2+.3),b=aabb(cornersD({w:dm.w,d:.6,h:1},cx,cz,sk.rot));Z.push({...b,why:'싱크대 앞'});}return Z;}
function inR(b,R){return b.x0>=R.x0-.002&&b.x1<=R.x1+.002&&b.z0>=R.z0-.002&&b.z1<=R.z1+.002;}
const ovl=(a,b)=>a.x0<b.x1-.005&&b.x0<a.x1-.005&&a.z0<b.z1-.005&&b.z0<a.z1-.005;
function tryPlace(it,x,z,rot,R,KZ){const dm=dimsOf(it),b=aabb(cornersD(dm,x,z,rot));if(R?!inR(b,R):(isStoreX(x)||b.x0<-.001||b.x1>W+.001))return false;for(const k of KZ)if(ovl(b,k))return false;
  return moveGroup(it,x,z,0,rot-it.rot);}
let SPIRAL=null;function spiral(){if(SPIRAL)return SPIRAL;const a=[];for(let i=-60;i<=60;i++)for(let j=-60;j<=60;j++)a.push([i*.05,j*.05,Math.hypot(i,j)]);a.sort((p,q)=>p[2]-q[2]);return SPIRAL=a;}
function placeNear(it,x,z,rot,R,KZ,maxR){const ex=new Set([it.id,...stackOf(it).map(s=>s.id)]),E={x0:x-maxR-2,x1:x+maxR+2,z0:z-maxR-2,z1:z+maxR+2},obs=rootsAll().filter(j=>!ex.has(j.id)&&!isStoreX(j.x)).map(j=>footOf(j).b).filter(b=>ovl(b,E));
  for(const r of[rot,nrot(rot+180),nrot(rot+90),nrot(rot-90)]){const b0=aabb(cornersD(dimsOf(it),0,0,r));for(const[dx,dz,dd]of spiral()){if(dd*.05>maxR)break;const cx=snapG(x)+dx,cz=snapG(z)+dz,b={x0:cx+b0.x0,x1:cx+b0.x1,z0:cz+b0.z0,z1:cz+b0.z1};if(R&&!inR(b,R))continue;let hit=false;for(const o of obs)if(ovl(b,o)){hit=true;break;}if(hit)continue;if(tryPlace(it,cx,cz,r,R,KZ))return true;}if(R==null)break;}return false;}
function makeObs(R,ex){const E={x0:R.x0-.05,x1:R.x1+.05,z0:R.z0-.05,z1:R.z1+.05};return rootsAll().filter(j=>!ex.has(j.id)&&!isStoreX(j.x)).map(j=>footOf(j).b).filter(b=>ovl(b,E));}
function rasterPlace(it,R,rot,c,ax,KZ,obs){const b0=aabb(cornersD(dimsOf(it),0,0,rot)),fw=b0.x1-b0.x0,fd=b0.z1-b0.z0,st=.05,nx=Math.floor((R.x1-R.x0-fw)/st+1e-6),nz=Math.floor((R.z1-R.z0-fd)/st+1e-6);if(nx<0||nz<0)return false;
  const P=(jx,jz)=>[c[0]>0?R.x0+fw/2+jx*st:R.x1-fw/2-jx*st,c[1]>0?R.z0+fd/2+jz*st:R.z1-fd/2-jz*st];
  const T=(x,z)=>{if(obs){const b={x0:x-fw/2,x1:x+fw/2,z0:z-fd/2,z1:z+fd/2};for(const o of obs)if(ovl(b,o))return false;}if(!tryPlace(it,x,z,rot,R,KZ))return false;if(obs)obs.push(footOf(it).b);return true;};
  if(ax==='x'){for(let jz=0;jz<=nz;jz++)for(let jx=0;jx<=nx;jx++){const[x,z]=P(jx,jz);if(T(x,z))return true;}}
  else{for(let jx=0;jx<=nx;jx++)for(let jz=0;jz<=nz;jz++){const[x,z]=P(jx,jz);if(T(x,z))return true;}}return false;}
function rootsAll(){return items.filter(it=>{const k=types[it.type].kind;if(CEIL.has(k))return false;return !((it.y||0)>.005&&baseOf(it)!==it);});}
// ---- 미리보기 ----
function tintIds(ids,col,op){for(const id of ids){const g=objs.get(id);if(!g)continue;g.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)){const m=o.material.clone();m.transparent=true;m.opacity=op;m.depthWrite=op>.9;if(m.emissive){m.emissive=new THREE.Color(col);m.emissiveIntensity=.35;}o.material=m;}});}}
function clearBubbles(){for(const b of bubbles)b.el.remove();bubbles=[];}
function addBubble(it,text,cls){const e=el('div','bub '+(cls||''),text);document.body.append(e);bubbles.push({el:e,it});}
function showPv(){const p=preview,pl=p.plans[p.idx];$('pvT').textContent=`${p.memo.text.split('\n')[0].slice(0,40)} · ${pl.title}`;$('pvR').textContent=pl.reason||'';
  $('pvOutL').hidden=!pl.hasOut;$('pvNext').textContent=p.plans.length>1?`다른 안 (${p.idx+1}/${p.plans.length})`:'다른 안 없음';$('pvNext').disabled=p.plans.length<2;$('pv').hidden=false;}
function applyPlan(){const p=preview,pl=p.plans[p.idx];for(const id of p.tinted){const it=items.find(i=>i.id===id);if(it)rebuild(it);}restorePos(p.S1);clearBubbles();
  const r=pl.run($('pvOut').checked);p.tinted=new Set();for(const it of r.moved)for(const j of [it,...stackOf(it)])p.tinted.add(j.id);
  tintIds([...p.tinted].filter(id=>!r.out.some(o=>o.it.id===id)),0x2ab3ff,.62);for(const o of r.out){tintIds([o.it.id,...stackOf(o.it).map(s=>s.id)],0xff8a1f,.62);if(o.comment)addBubble(o.it,o.comment,'out');}
  p.result=r;showPv();memoVis();}
function endPreview(ok){const p=preview;if(!p)return;for(const id of p.tinted){const it=items.find(i=>i.id===id);if(it)rebuild(it);}clearBubbles();$('pv').hidden=true;
  if(ok){const pl=p.plans[p.idx];p.memo.last=`${pl.title} — ${p.result.placed}개 배치`+(p.result.outN?` · 바깥 ${p.result.outN}개 조정`:'');pushUndo(p.before);changed();renderMemoList();toast('배치를 적용했어요 · 실행 취소로 한 번에 되돌릴 수 있어요');}
  else{restorePos(p.S0);toast('배치를 취소했어요');}preview=null;memoVis();}
$('pvOk').onclick=()=>endPreview(true);$('pvNo').onclick=()=>endPreview(false);$('pvNext').onclick=()=>{if(!preview)return;preview.idx=(preview.idx+1)%preview.plans.length;applyPlan();};$('pvOut').onchange=()=>{if(preview)applyPlan();};
// ---- 실행 ----
async function runMemo(m){if(preview){toast('지금 미리보기를 먼저 적용하거나 취소해 주세요');return;}if(walk)setWalk(false);
  const R={x0:Math.max(0,m.x0),x1:Math.min(W,m.x1),z0:Math.max(ZMIN,m.z0),z1:Math.min(TL,m.z1)};if(R.x1-R.x0<.2||R.z1-R.z0<.2){toast('영역이 방 밖에 있어요');return;}
  const P=parseMemo(m.text);if(!P.must.length&&!P.purpose){editMemo(m,false);toast('가구 이름이나 공간 용도를 적어 주세요');return;}
  let useAI=!!P.purpose;
  if(useAI&&!sampleFn){if(!P.must.length){await dialog('AI 제안을 쓸 수 없어요',[el('div','dlg-n','이 화면에서는 AI에게 물어볼 수 없어요. 메모에 가구 이름과 수량을 적으면 자동으로 맞춰 넣을 수 있어요.')],[{label:'확인',value:1,primary:true}]);return;}useAI=false;}
  select(null);const before=snap(),S0=savePos(),KZ=keepZones();
  // 1) 영역 안에 이미 있는 가구: 매번 물어보기
  const inside=rootsAll().filter(it=>!isStoreX(it.x)&&ovl(footOf(it).b,R));const fixed=new Set();
  if(inside.length){const list=el('div','dlg-list');const cbs=[];
    for(const it of inside){const lock=NO_STORE.has(types[it.type].kind);const lb=el('label');const cb=el('input');cb.type='checkbox';cb.checked=lock;cb.disabled=lock;lb.append(cb,document.createTextNode(` ${types[it.type].name}`+(lock?' (움직일 수 없음)':'')));list.append(lb);cbs.push([cb,it]);}
    const v=await dialog(`영역 안에 가구가 ${inside.length}개 있어요`,[el('div','dlg-n','그대로 둘 가구에 체크하세요(고정). 나머지를 어떻게 할까요?'),list],
      [{label:'나머지는 보관 공간으로 치우기',value:'clear',primary:true},{label:'모두 그대로 두고 피해서 배치',value:'avoid'},{label:'취소',value:null}]);
    if(!v)return;for(const[cb,it]of cbs)if(cb.checked||v==='avoid')fixed.add(it.id);
    if(v==='clear'){let nf=0;for(const[cb,it]of cbs)if(!fixed.has(it.id)&&!storeFree(it))nf++;if(nf)toast(`${nf}개는 보관 공간에 자리가 없어 그대로 뒀어요`);}}
  const S1=savePos();
  // 2) 쓸 수 있는 가구
  const ctr=[(R.x0+R.x1)/2,(R.z0+R.z1)/2];
  const pool=rootsAll().filter(it=>{const k=types[it.type].kind;if(NO_STORE.has(k)||fixed.has(it.id))return false;if(isStoreX(it.x))return true;return m.src==='all'&&!ovl(footOf(it).b,R);})
    .sort((a,b)=>(isStoreX(b.x)-isStoreX(a.x))||Math.hypot(a.x-ctr[0],a.z-ctr[1])-Math.hypot(b.x-ctr[0],b.z-ctr[1]));
  let want=[],short=[];for(const mu of P.must){if(mu.uids){const av=rootsAll().filter(it=>mu.uids.includes(it.uid)&&!fixed.has(it.id)&&!NO_STORE.has(types[it.type].kind)&&!want.includes(it));const miss=mu.uids.filter(u=>!av.some(it=>it.uid===u));if(miss.length)short.push(`${miss.map(u=>'#'+u).join(', ')}: 찾을 수 없거나 움직일 수 없는 가구예요`);want.push(...av);for(const it of av)if(!pool.includes(it))pool.push(it);continue;}const av=pool.filter(it=>mu.types.includes(it.type)&&!want.includes(it));const n=mu.qty==null?av.length:Math.min(mu.qty,av.length);
    if(mu.qty!=null&&av.length<mu.qty)short.push(`${mu.label}: 쓸 수 있는 가구가 ${av.length}개뿐이에요`);if(!av.length&&mu.qty==null)short.push(`${mu.label}: 쓸 수 있는 가구가 없어요`);want.push(...av.slice(0,n));}
  let plans=[];
  if(!useAI){if(!want.length){restorePos(S0);await dialog('배치할 가구가 없어요',[el('div','dlg-n',short.join('\n')||'메모의 가구를 찾지 못했어요.')],[{label:'확인',value:1,primary:true}]);return;}
    // 정렬: 큰 가구 먼저, 같은 종류끼리
    want.sort((a,b)=>{const A=dimsOf(a),B=dimsOf(b);return(B.w*B.d)-(A.w*A.d)||a.type.localeCompare(b.type);});
    const rots=P.rot!=null?[P.rot]:[0,90],wd=(x,z)=>Math.min(x,W-x,Math.abs(z-BL),TL-z);
    const corners=[[1,1],[-1,1],[1,-1],[-1,-1]].map(c=>({c,d:wd(c[0]>0?R.x0:R.x1,c[1]>0?R.z0:R.z1)})).sort((a,b)=>a.d-b.d).map(o=>o.c);
    const axes=(R.x1-R.x0)>=(R.z1-R.z0)?['x','z']:['z','x'],res=[],seen=new Set();
    const wantS=new Set(want.map(i=>i.id));for(const rot of rots)for(const c of corners)for(const ax of axes){restorePos(S1);const obs=makeObs(R,wantS);let n=0;const pos=[];for(const it of want){if(rasterPlace(it,R,rot,c,ax,KZ,obs)||rasterPlace(it,R,nrot(rot+90),c,ax,KZ,obs)){n++;pos.push(`${it.id}:${it.x.toFixed(2)},${it.z.toFixed(2)},${it.rot}`);}}
      const sig=pos.sort().join('|');if(seen.has(sig))continue;seen.add(sig);res.push({rot,c,ax,n,sig});}
    restorePos(S1);res.sort((a,b)=>b.n-a.n);
    const cname=c=>`${c[1]>0?(R.z0<BL+.1?'창':'안'):'현관'} 쪽 ${c[0]>0?'왼쪽':'오른쪽'} 구석부터`;
    plans=res.slice(0,6).map((v,i)=>({title:`안 ${i+1}`,reason:`${v.rot===0||v.rot===180?'가로':'세로'} 방향으로 ${cname(v.c)} ${v.ax==='x'?'가로줄':'세로줄'}로 채웠어요 (${v.n}/${want.length}개).`,hasOut:false,
      run:()=>{const moved=[],obs=makeObs(R,wantS);for(const it of want)if(rasterPlace(it,R,v.rot,v.c,v.ax,KZ,obs)||rasterPlace(it,R,nrot(v.rot+90),v.c,v.ax,KZ,obs))moved.push(it);return{moved,placed:moved.length,out:[],outN:0};}}));
    const best=res[0]?res[0].n:0;if(best<want.length)short.unshift(`${want.length}개 중 ${best}개만 영역에 들어가요.`);}
  else{const near=rootsAll().filter(it=>!isStoreX(it.x)&&!fixed.has(it.id)&&!NO_STORE.has(types[it.type].kind)&&!ovl(footOf(it).b,R)&&(()=>{const b=footOf(it).b;return b.x1>R.x0-1.5&&b.x0<R.x1+1.5&&b.z1>R.z0-1.5&&b.z0<R.z1+1.5;})());
    const ac=new AbortController();const wait=el('div','dlg-n','AI가 배치를 고민하고 있어요… (보통 10~40초)');const waitP=dialog('AI에게 묻는 중',[wait],[{label:'그만두기',value:'stop'}]).then(v=>{if(v==='stop'||v==null)ac.abort();});
    let opts=null,err=null;try{opts=await askAI(m,R,P,pool,inside.filter(i=>fixed.has(i.id)),near,want,KZ,ac.signal);}catch(e){err=e;}
    if($('dlg').hidden===false){$('dlg').hidden=true;}
    if(ac.signal.aborted){restorePos(S0);toast('AI 요청을 그만뒀어요');return;}
    if(err||!opts||!opts.length){restorePos(S0);await dialog('AI 제안을 받지 못했어요',[el('div','dlg-n',err&&err.code==='rate_limited'?'잠시 뒤에 다시 시도해 주세요.':'다시 실행해 보거나, 메모에 가구 이름과 수량을 적어 주세요.'+(err&&err.message?`\n(${err.message})`:''))],[{label:'확인',value:1,primary:true}]);return;}
    const byId=id=>items.find(i=>i.id===+id),poolS=new Set(pool.map(i=>i.id)),nearS=new Set(near.map(i=>i.id));
    plans=opts.slice(0,3).map((o,i)=>({title:String(o.title||`AI 안 ${i+1}`).slice(0,30),reason:String(o.reason||'').slice(0,300),hasOut:Array.isArray(o.outside)&&o.outside.some(x=>nearS.has(+x.id)),
      run:withOut=>{const moved=[],out=[];let miss=0;const used=new Set();
        if(withOut)for(const q of(o.outside||[])){const it=byId(q.id);if(!it||!nearS.has(it.id)||used.has(it.id))continue;used.add(it.id);if(placeNear(it,+q.x,+q.z,nrot(+q.rot||0),null,KZ,1.2)){out.push({it,comment:String(q.comment||'').slice(0,120)});moved.push(it);}}
        for(const q of(o.place||[])){const it=byId(q.id);if(!it||!poolS.has(it.id)||used.has(it.id)){miss++;continue;}used.add(it.id);if(placeNear(it,+q.x,+q.z,nrot(+q.rot||0),R,KZ,2.5))moved.push(it);else miss++;}
        return{moved,placed:moved.length-out.length,out,outN:out.length,miss};}}));
    // 먼저 1안을 시험해 보고 모자라면 알리기
    restorePos(S1);const t=plans[0].run(true);restorePos(S1);
    const wantN=want.length,got=t.moved.filter(it=>want.includes(it)).length;if(wantN&&got<wantN)short.unshift(`꼭 넣을 가구 ${wantN}개 중 ${got}개만 들어가요.`);if(t.miss)short.push(`AI 제안 중 ${t.miss}개는 자리가 맞지 않아 빠졌어요.`);}
  if(!plans.length){restorePos(S0);toast('배치할 방법을 찾지 못했어요');return;}
  if(short.length){const v=await dialog('먼저 알려 드려요',[el('div','dlg-n',short.join('\n'))],[{label:'들어가는 만큼 배치해 보기',value:1,primary:true},{label:'취소',value:null}]);if(!v){restorePos(S0);return;}}
  preview={memo:m,before,S0,S1,plans,idx:0,tinted:new Set(),result:null};$('pvOut').checked=true;applyPlan();}
// ---- AI 요청 ----
async function askAI(m,R,P,pool,fixedIn,near,want,KZ,signal){const f=v=>Math.round(v*100)/100,cm=v=>Math.round(v*100);
  const D=it=>{const T=types[it.type],dm=dimsOf(it),o={id:it.id,no:'#'+it.uid,name:T.name,w_cm:cm(dm.w),d_cm:cm(dm.d),h_cm:cm(dm.h)};if(isStoreX(it.x))o.where='보관 공간';else{o.x=f(it.x);o.z=f(it.z);o.rot=it.rot;}if(it.n>1)o.stacked=it.n;return o;};
  const data={region:{x0:f(R.x0),x1:f(R.x1),z0:f(R.z0),z1:f(R.z1),width_x_cm:cm(R.x1-R.x0),depth_z_cm:cm(R.z1-R.z0)},memo:m.text,must_include:P.must.map(x=>({label:x.label,count:x.qty,ids:want.filter(i=>x.types.includes(i.type)).map(i=>i.id)})),
    candidates:pool.slice(0,70).map(D),fixed_in_region:fixedIn.map(D),nearby_outside:near.slice(0,25).map(D),keep_clear:KZ.map(k=>({x0:f(k.x0),x1:f(k.x1),z0:f(k.z0),z1:f(k.z1),why:k.why})),preferred_rot:P.rot};
  const prompt=`너는 1인 출판사 '소장각'의 작은 사무실(한일윈스타 1315호) 가구 배치를 돕는 실내 배치 도우미야. 사용자가 평면도에 사각형 영역을 그리고 메모를 남겼어. 메모의 뜻에 맞게 영역 안에 가구를 배치하는 안을 2~3개 제안해.

[좌표계] 단위 m. x: 왼쪽 벽 0 → 오른쪽 벽 ${W}. z: 창 0 → 현관 ${TL}. z<${f(BL-PT)}은 베란다(바닥 깊이 1.28, 천장 ${HB}). 내창(유리, 샤시 두께 0.15)은 z ${f(BL-PT)}~${f(BL+PT)}, 내창 문은 x ${f(PX2)}~${f(PXR)} (베란다 쪽으로 열림), 문 오른쪽 x ${f(PXR)}~${W}는 벽. 현관 이중문 x ${f(DL)}~${f(DR)} (z=${f(TL)}, 바깥으로 열림). 내실 천장 ${H}. 기둥: 오른쪽 벽 z ${f(PZ-PW/2)}~${f(PZ+PW/2)} (x ${f(W-PD)}~${W}). 수도 라인(두께 3cm): 현관 벽에서 왼쪽 벽 밑을 따라 수도 구멍(z ${f(SINK_Z)})까지만 — 그 구간 바닥 가구는 x 0.03부터. 싱크대는 왼쪽 벽에 붙고 수도 구멍 위에서만 앞뒤로 움직일 수 있음(옮기지 말 것). 싱크대 연결 구멍: 왼쪽 벽 z ${f(SINK_Z)}. 오른쪽 벽 현관 쪽: 배전반 z ${f(TL-1.06)}~${f(TL-.46)}, 높이 118~193cm, 그 옆 스위치·컨트롤러 높이 99~128cm.
[rot] 가구 중심(x,z)과 회전 rot(도). rot 0: 폭(w)이 x방향, 깊이(d)가 z방향, 앞면이 +z(현관 쪽). rot 90: 폭이 z방향, 앞면이 +x(오른쪽 벽 쪽). rot 180: 앞면이 -z(창 쪽). rot -90: 앞면이 -x(왼쪽 벽 쪽). 책상·의자는 앉는 사람이 앞면 쪽에 있다고 생각해.
[규칙]
- place에는 candidates의 id만 써. 가구 전체가 region 안에 들어가야 하고, fixed_in_region 가구와 서로 겹치면 안 돼. 벽에 붙일 땐 벽까지 딱 붙여도 돼.
- keep_clear 사각형은 비워 둬. 사람이 지나갈 통로는 80cm 이상 남겨.
- must_include의 가구는 공간이 허락하는 한 꼭 넣어. 그 밖의 가구는 용도에 필요한 만큼만 골라.
- 영역 밖 가구를 옮기면 훨씬 좋아질 때만 outside에 nearby_outside의 id로 새 위치를 적고, comment에 이유를 한 문장으로 적어. 없으면 빈 배열.
- 각 안은 접근이 서로 달라야 하고, reason에 왜 그렇게 놓았는지 한두 문장(한국어)으로 적어. 동선, 채광(창은 z=0), 콘센트, 벽 활용을 고려해.
[데이터]
${JSON.stringify(data)}

[출력] 다른 말 없이 JSON 하나만:
{"options":[{"title":"짧은 이름","reason":"이유","place":[{"id":0,"x":0,"z":0,"rot":0}],"outside":[{"id":0,"x":0,"z":0,"rot":0,"comment":"이유"}]}]}`;
  let v=null;
  if(typeof sampleFn.json==='function'){try{v=await sampleFn.json(prompt,{signal,modelTier:'default'});}catch(e){if(signal.aborted||e&&(e.code==='rate_limited'||e.code==='not_granted'))throw e;v=null;}}
  if(!v||typeof v!=='object'){const r=await sampleFn(prompt,{signal,modelTier:'default'});const t=String(r&&r.text||''),a=t.indexOf('{'),b=t.lastIndexOf('}');if(a<0||b<a)throw{message:'AI 답에서 배치 정보를 찾지 못했어요'};v=JSON.parse(t.slice(a,b+1));}
  const o=Array.isArray(v)?v:(v.options||[]);return o.filter(x=>x&&Array.isArray(x.place));}
$('bMemo').onclick=()=>{if(preview){toast('지금 미리보기를 먼저 적용하거나 취소해 주세요');return;}setMemoMode(!memoMode);};
$('memoShow').onchange=e=>{memoShow=e.target.checked;memoVis();};
drawMemos();renderMemoList();

// 아이보리 렉 213(5단) 기본 7개: 모자라는 만큼 기존 렉 옆(방이 차면 보관 공간)에 추가
function ensureRack213(){const have=items.filter(i=>i.type==='rack213');let need=7-have.length;const ref=have[0];
  while(need-->0){const it={id:0,type:'rack213',x:0,z:0,rot:ref?ref.rot:90,y:0},dm=dimsOf(it);let p=freeSpot(dm,it.rot,ref?ref.x:.3,ref?ref.z:9.85,'rack');if(!p)p=freeSpot(dm,it.rot,(ST.x0+ST.x1)/2,ST.z0+1,'rack');if(!p)break;it.id=nextId++;it.x=p[0];it.z=p[1];items.push(it);addObj(it);}}
function placeWallShelf(){if(items.some(i=>i.type==='wallshelf'))return;const it={id:0,type:'wallshelf',x:0,z:0,rot:90,y:.8,mh:.8},dm=dimsOf(it);let best=null,bd=1e9;
  for(const[rot,xc]of[[90,dm.d/2],[-90,W-dm.d/2]])for(let z=BL+.5;z<TL-.4;z+=.05){if(blockedB(mkBox(dm,xc,z,rot,.8,'wallshelf'),new Set()))continue;const d=Math.abs(z-8.5)+(rot===90?0:.3);if(d<bd){bd=d;best=[xc,z,rot];}}
  if(!best)return;it.x=best[0];it.z=best[1];it.rot=best[2];it.id=nextId++;items.push(it);addObj(it);}
function placeFabric(){if(items.some(i=>i.type==='fabric'))return null;const cand=items.filter(i=>i.type==='part598'&&!isStoreX(i.x)&&((Math.round(i.rot)%90)+90)%90!==0).sort((a,b)=>b.z-a.z)[0];
  const it={id:nextId++,type:'fabric',x:0,z:0,rot:0,y:0};
  if(cand&&cand.z>TL-4){const x=cand.x,z=cand.z,rot=cand.rot;const moved=storeFree(cand);if(moved){it.x=x;it.z=z;it.rot=rot;items.push(it);addObj(it);return 'swap';}}
  const p=freeSpot(dimsOf(it),45,W/2,TL-1.6,'fabricscreen');if(!p){nextId--;return null;}it.rot=45;it.x=p[0];it.z=p[1];items.push(it);addObj(it);return 'new';}
function placePeople(){for(const[t,nx]of[['person150',1.2],['person172',2.6]]){if(items.some(i=>i.type===t))continue;const it={id:0,type:t,x:0,z:0,rot:180,y:0},p=freeSpot(dimsOf(it),180,nx,TL-2.2,'person');if(!p)continue;it.id=nextId++;it.x=p[0];it.z=p[1];items.push(it);addObj(it);}}
function placeBoards(){if(items.some(i=>i.type==='board'))return;const b0={id:nextId++,type:'board',x:ST.x0+.6,z:ST.z0+.4,rot:0,y:0};items.push(b0);addObj(b0);
  if(!storeFree(b0)){const p=freeSpot(dimsOf(b0),0,(ST.x0+ST.x1)/2,ST.z0+1,'board');if(p){b0.x=p[0];b0.z=p[1];sync(b0);}}
  for(let k=1;k<6;k++){const b={id:nextId++,type:'board',x:b0.x,z:b0.z,rot:b0.rot,y:(b0.y||0)+k*.02};items.push(b);addObj(b);}}
// ---- 가구 고유 번호: 화면 표시·목록 복사 ----
const uidEls=new Map();
function drawUids(){const L=$('uidL'),seen=new Set(),v=new THREE.Vector3(),cr=cv.getBoundingClientRect();
  for(const it of items){const k=types[it.type].kind;if(k==='books')continue;seen.add(it.id);let e=uidEls.get(it.id);if(!e){e=el('div','uidt');L.append(e);uidEls.set(it.id,e);}
    e.textContent='#'+it.uid;v.set(it.x,(it.y||0)+dimsOf(it).h+.05,it.z).project(camera);if(v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05){e.style.display='';e.style.left=(cr.left+(v.x+1)/2*cr.width)+'px';e.style.top=(cr.top+(1-v.y)/2*cr.height)+'px';}else e.style.display='none';}
  for(const[id,e]of uidEls)if(!seen.has(id)){e.remove();uidEls.delete(id);}}
$('uidShow').onchange=e=>{$('uidL').hidden=!e.target.checked;if(!e.target.checked){for(const e2 of uidEls.values())e2.remove();uidEls.clear();}};
$('bUidCopy').onclick=async()=>{const where=it=>isStoreX(it.x)?'보관 공간':(it.z<BL?'베란다':'방');const L=items.filter(it=>types[it.type].kind!=='books').sort((a,b)=>a.uid-b.uid).map(it=>`#${it.uid}\t${types[it.type].name}\t${where(it)}\tx=${it.x.toFixed(2)} z=${it.z.toFixed(2)} 회전 ${Math.round(((it.rot%360)+360)%360)}°`);
  const nb=items.filter(it=>types[it.type].kind==='books').length,txt=`1315호 가구 번호 목록 (x: 왼쪽 벽→오른쪽, z: 창→현관, m)\n`+L.join('\n')+(nb?`\n(책 묶음 ${nb}개는 목록에서 뺐어요)`:'');
  try{await navigator.clipboard.writeText(txt);toast(`가구 ${L.length}개의 번호 목록을 복사했어요`);}catch(e){const ta=el('textarea');ta.value=txt;await dialog('번호 목록',[ta,el('div','dlg-n','복사가 막혀 있어요. 위 내용을 직접 선택해 복사해 주세요.')],[{label:'닫기',value:1,primary:true}]);}};
function placeBox6(){if(items.some(i=>i.type==='box6'))return;const it={id:nextId++,type:'box6',x:ST.x0+.5,z:ST.z0+.5,rot:0,y:0};items.push(it);addObj(it);if(!storeFree(it)){const i=items.indexOf(it);furnRoot.remove(objs.get(it.id));objs.delete(it.id);items.splice(i,1);}}
// ================= 배경음악: 내 음원 파일 재생목록 (이 브라우저의 IndexedDB에 기억) =================
// 동남아 분위기 음악 5곡을 브라우저 안에서 합성(파일 없음). 결과: WAV Blob
function synthSEA(k){const SR=22050,T=72,N=SR*T,L=new Float32Array(N),R=new Float32Array(N);let seed=k*977+13;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  const cache=new Map(),TAU=Math.PI*2;
  const tone=(ty,f)=>{const key=ty+'|'+f.toFixed(2);let b=cache.get(key);if(b)return b;let dur,fn;
    if(ty==='metal'){dur=2.4;fn=t=>(Math.sin(TAU*f*t)+.5*Math.sin(TAU*f*1.004*t)+.28*Math.sin(TAU*f*2.76*t)*Math.exp(-t*4)+.12*Math.sin(TAU*f*5.4*t)*Math.exp(-t*8))*Math.exp(-t*2.2)*(1-Math.exp(-t*400));}
    else if(ty==='gong'){dur=7;fn=t=>(Math.sin(TAU*f*t)+.35*Math.sin(TAU*f*2.01*t)+.15*Math.sin(TAU*f*2.98*t))*(.75+.25*Math.cos(TAU*1.6*t))*Math.exp(-t*.45)*(1-Math.exp(-t*60));}
    else if(ty==='kempul'){dur=3.5;fn=t=>(Math.sin(TAU*f*t)+.3*Math.sin(TAU*f*2.02*t))*(.8+.2*Math.cos(TAU*3*t))*Math.exp(-t*1.1)*(1-Math.exp(-t*80));}
    else if(ty==='wood'){dur=.7;fn=t=>(Math.sin(TAU*f*t)+.4*Math.sin(TAU*f*3.93*t)*Math.exp(-t*20))*Math.exp(-t*8)*(1-Math.exp(-t*800));}
    else if(ty==='bamboo'){dur=1.1;fn=t=>{const ph=(t%.065)/.065,shake=Math.exp(-ph*6);return(Math.sin(TAU*f*t)+.35*Math.sin(TAU*f*2*t)+.15*Math.sin(TAU*f*3.01*t))*shake*Math.exp(-t*2.2)*(t<.75?1:Math.exp(-(t-.75)*12));};}
    else if(ty==='drum'){dur=.4;let ns=0;fn=t=>{ns=ns*.6+(rnd()*2-1)*.4;const fq=f*(1+.8*Math.exp(-t*30));return Math.sin(TAU*fq*t)*Math.exp(-t*12)+ns*.35*Math.exp(-t*45);};}
    else if(ty==='ching'){dur=f>1?1.1:.18;fn=t=>(Math.sin(TAU*3180*t)+.7*Math.sin(TAU*4310*t)+.5*Math.sin(TAU*5230*t))*.33*Math.exp(-t*(f>1?4:30));}
    else if(ty==='pad'){dur=8;fn=t=>(Math.sin(TAU*f*t)+.45*Math.sin(TAU*f*2.003*t)+.2*Math.sin(TAU*f*3*t))*Math.min(1,t/1.8)*(t>6?Math.max(0,1-(t-6)/2):1);}
    else if(ty==='pluck'){dur=2.6;const n=Math.round(dur*SR),p=Math.max(2,Math.round(SR/f)),bb=new Float32Array(n);for(let i=0;i<p;i++)bb[i]=rnd()*2-1;for(let i=p;i<n;i++)bb[i]=.497*(bb[i-p]+bb[i-p+1]);for(let i=0;i<n;i++)bb[i]*=.6*Math.min(1,i/40);cache.set(key,bb);return bb;}
    else if(ty==='bug'){dur=.5;fn=t=>Math.sin(TAU*f*t)*(Math.sin(TAU*28*t)>0?1:0)*Math.sin(Math.PI*t/.5);}
    const n=Math.round(dur*SR);b=new Float32Array(n);for(let i=0;i<n;i++)b[i]=fn(i/SR);cache.set(key,b);return b;};
  const add=(ty,f,t,amp,pan)=>{if(t>=T)return;const b=tone(ty,f),i0=Math.round(t*SR),a=((pan||0)+1)*Math.PI/4,gl=Math.cos(a)*amp,gr=Math.sin(a)*amp,n=Math.min(b.length,N-i0);for(let i=0;i<n;i++){L[i0+i]+=b[i]*gl;R[i0+i]+=b[i]*gr;}};
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const walk=(n,len,lo,hi)=>{const o=[];let v=Math.floor((lo+hi)/2);for(let i=0;i<len;i++){v+=pick([-2,-1,-1,0,1,1,2]);v=Math.max(lo,Math.min(hi,v));o.push(v);}return o;};
  if(k===0){// 자바 가믈란: 슬렌드로, 느긋한 발룽안 + 보낭 장식 + 공·끔뿔·끈당
    const f0=262,sc=d=>f0*Math.pow(2,d*240/1200),b=.62;let beat=0,cyc=null;
    for(let t=1;t<T-4;t+=b,beat++){if(beat%16===0)cyc=(beat%32===0||!cyc)?walk(0,16,0,6):cyc;const d=cyc[beat%16];
      add('metal',sc(d),t,.42,-.2);add('metal',sc(d+5),t+b/2,.16,.35);add('metal',sc(cyc[(beat+1)%16]+5),t+b*.75,.11,.4);
      if(beat%4===2)add('kempul',sc(d-5)/2,t,.32,.1);if(beat%16===15)add('gong',sc(0)/4,t,.7,0);if(beat%2===0)add('drum',beat%8===0?95:140,t+b*.5,.25,-.1);}
  }else if(k===1){// 발리: 펠로그, 빠른 맞물림(꼬테깐) + 쳉쳉
    const P=[0,120,270,670,785],f0=330,sc=d=>f0*Math.pow(2,(Math.floor(d/5)*1200+P[((d%5)+5)%5])/1200),b=.34;for(let i=0;i<4;i++)add('pad',sc(0)/2,i*7,.18,0);let mel=walk(0,8,0,7),beat=0;
    for(let t=2;t<T-4;t+=b,beat++){if(beat%8===0&&rnd()<.6)mel=walk(0,8,0,7);const d=mel[beat%8];add('metal',sc(d),t,.3,-.35);add('metal',sc(d+1),t+b/2,.24,.35);add('metal',sc(d+2),t+b/4,.12,-.1);add('metal',sc(d+1),t+b*.75,.12,.1);
      if(beat%2===1)add('ching',.5,t,.25,.2);if(beat%32===31)add('gong',sc(0)/4,t,.65,0);if(beat%8===4)add('kempul',sc(d)/2,t,.25,-.1);if(beat%4===0)add('drum',120,t,.22,0);}
  }else if(k===2){// 태국 라낫: 7평균율, 옥타브 겹친 나무 실로폰 + 칭·찹 + 타폰 + 낮은 드론
    const f0=294,sc=d=>f0*Math.pow(2,d/7),b=.46;for(let i=0;i<10;i++)add('pad',sc(0)/2,i*7,.14,0);let mel=walk(0,16,-2,9),beat=0;
    for(let t=1.5;t<T-4;t+=b,beat++){if(beat%16===0&&beat)mel=rnd()<.5?mel:walk(0,16,-2,9);const d=mel[beat%16],e=mel[(beat+1)%16];
      add('wood',sc(d),t,.36,-.25);add('wood',sc(d)*2,t,.18,.25);add('wood',sc((d+e)>>1),t+b/2,.3,-.15);add('wood',sc((d+e)>>1)*2,t+b/2,.15,.15);
      add('ching',beat%2?.5:2,t,beat%2?.22:.3,.3);if(beat%4===0)add('drum',110,t,.3,-.2);if(beat%4===3)add('drum',170,t+b/2,.2,.1);}
  }else if(k===3){// 앙끌룽: 대나무 흔들림 화음 + 선율, 부드러운 패드
    const M=[0,2,4,7,9],f0=294,sc=d=>f0*Math.pow(2,(Math.floor(d/5)*12+M[((d%5)+5)%5])/12),b=.58,prog=[[0,2,4],[3,5,7],[1,3,5],[4,6,8]];for(let i=0;i<10;i++)add('pad',sc(prog[i%4][0])/2,i*7,.16,0);let mel=walk(0,8,3,10),beat=0;
    for(let t=1;t<T-4;t+=b,beat++){const ch=prog[Math.floor(beat/8)%4];if(beat%2===0)ch.forEach((d,j)=>add('bamboo',sc(d),t+j*.02,.17,-.5+j*.5));if(beat%8===0&&beat)mel=walk(0,8,3,10);add('bamboo',sc(mel[beat%8]),t+b/2,.24,.1);if(beat%8===7)add('kempul',sc(ch[0])/2,t,.22,0);}
  }else{// 메콩 밤의 킴: 뜯는 현 아르페지오 + 5도 드론 + 먼 공 + 풀벌레
    const M=[0,2,5,7,9],f0=220,sc=d=>f0*Math.pow(2,(Math.floor(d/5)*12+M[((d%5)+5)%5])/12),b=.36;for(let i=0;i<10;i++){add('pad',f0/2,i*7,.16,-.2);add('pad',f0*.75,i*7+.5,.1,.2);}let beat=0,arp=[0,2,4,5,7,5,4,2];
    for(let t=1.2;t<T-4;t+=b,beat++){if(beat%16===0&&beat)arp=arp.map(v=>v+pick([-1,0,0,1]));add('pluck',sc(arp[beat%8]+(beat%32>=16?2:0)),t,.55,Math.sin(beat*.7)*.5);if(beat%32===0)add('gong',f0/4,t,.35,0);if(rnd()<.18)add('bug',4200+rnd()*900,t+rnd()*b,.035,rnd()*2-1);}
  }
  let pk=0;for(let i=0;i<N;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));const g=.85/(pk||1),fd=2*SR;
  const buf=new ArrayBuffer(44+N*4),v=new DataView(buf),ws=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));};ws(0,'RIFF');v.setUint32(4,36+N*4,true);ws(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,SR,true);v.setUint32(28,SR*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);ws(36,'data');v.setUint32(40,N*4,true);
  for(let i=0;i<N;i++){const e=Math.min(1,i/fd,(N-i)/fd)*g;v.setInt16(44+i*4,Math.max(-1,Math.min(1,L[i]*e))*32767,true);v.setInt16(46+i*4,Math.max(-1,Math.min(1,R[i]*e))*32767,true);}
  return new Blob([buf],{type:'audio/wav'});}

const SEA_T=['자바 가믈란 저녁','발리 사원의 아침','태국 라낫 강가','앙끌룽 대나무 숲','메콩 밤의 킴'];
const MUS={list:SEA_T.map((n,k)=>({id:'sea'+k,name:'🌴 '+n,gen:k})),i:-1,audio:new Audio(),shuf:false,rep:true,db:null};MUS.audio.volume=.6;
function musDB(){return new Promise(res=>{try{const rq=indexedDB.open('sj1315-music',1);rq.onupgradeneeded=()=>rq.result.createObjectStore('tracks',{keyPath:'id'});rq.onsuccess=()=>res(rq.result);rq.onerror=()=>res(null);}catch(e){res(null);}});}
async function musStore(op,v){try{if(!MUS.db)MUS.db=await musDB();if(!MUS.db)return null;return await new Promise(res=>{const tx=MUS.db.transaction('tracks',op==='all'?'readonly':'readwrite'),st=tx.objectStore('tracks');let rq;
  if(op==='all')rq=st.getAll();else if(op==='put')rq=st.put(v);else rq=st.delete(v);rq.onsuccess=()=>res(rq.result);rq.onerror=()=>res(null);});}catch(e){return null;}}
const fmtT=t=>!isFinite(t)?'0:00':`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
const cleanName=n=>String(n).replace(/\.[a-z0-9]{2,5}$/i,'').replace(/^\d+[\s._-]+/,'').replace(/_/g,' ').slice(0,80);
function musRender(){const L=$('musList');L.innerHTML='';MUS.list.forEach((t,i)=>{const r=el('div','mrow'+(i===MUS.i?' cur':''));const sp=el('span',null,`${i+1}. ${t.name}`);const del=el('button',null,'빼기');if(t.gen!=null)del.style.visibility='hidden';
    del.onclick=async e=>{e.stopPropagation();if(i===MUS.i){MUS.audio.pause();MUS.audio.removeAttribute('src');MUS.i=-1;}else if(i<MUS.i)MUS.i--;URL.revokeObjectURL(t.url);MUS.list.splice(i,1);await musStore('del',t.id);musRender();};
    r.onclick=()=>musPlay(i);r.append(sp,del);L.append(r);});
  $('musNow').textContent=MUS.i>=0?`♪ ${MUS.list[MUS.i].name}`:(MUS.list.length?`${MUS.list.length}곡 · 재생을 눌러 주세요`:'재생 목록이 비어 있어요');
  $('musPlay').textContent=MUS.audio.paused?'▶':'⏸';$('musShuf').classList.toggle('on',MUS.shuf);$('musRep').classList.toggle('on',MUS.rep);$('bMusic').classList.toggle('on',!MUS.audio.paused);}
async function musPlay(i){if(!MUS.list.length){toast('먼저 음악 파일을 넣어 주세요');return;}spkInit();MUS.i=(i+MUS.list.length)%MUS.list.length;const tr=MUS.list[MUS.i];if(tr.gen!=null&&!tr.url)tr.url='music/sea'+tr.gen+'.mp3';MUS.audio.src=tr.url;
  try{await MUS.audio.play();}catch(e){}musRender();}
function musNext(step){if(!MUS.list.length)return;if(MUS.shuf&&MUS.list.length>1){let j;do{j=Math.floor(Math.random()*MUS.list.length);}while(j===MUS.i);musPlay(j);return;}
  const j=MUS.i+step;if(j>=MUS.list.length&&!MUS.rep){MUS.audio.pause();musRender();return;}musPlay(j);}
async function musAdd(files){let n=0;for(const f of files){if(!/^audio\//.test(f.type)&&!/\.(mp3|m4a|aac|flac|wav|ogg|opus)$/i.test(f.name))continue;const t={id:Date.now()+'-'+Math.random().toString(36).slice(2,7),name:cleanName(f.name),order:Date.now()+n};
    t.url=URL.createObjectURL(f);MUS.list.push(t);n++;await musStore('put',{id:t.id,name:t.name,order:t.order,blob:f});}
  musRender();toast(n?`${n}곡을 재생 목록에 넣었어요`:'음악 파일이 아니에요');}
// 스피커 공간 음향: 소리가 오닉스 스튜디오 8에서 나와, 다가가면 크게·멀어지면 작게, 좌우로 퍼짐
const SPK={ctx:null,gain:null,pan:null,on:true};
function spkInit(){if(SPK.ctx||!window.AudioContext&&!window.webkitAudioContext)return;try{const C=window.AudioContext||window.webkitAudioContext;SPK.ctx=new C();const src=SPK.ctx.createMediaElementSource(MUS.audio);SPK.gain=SPK.ctx.createGain();SPK.pan=SPK.ctx.createStereoPanner?SPK.ctx.createStereoPanner():null;
  src.connect(SPK.gain);(SPK.pan?SPK.gain.connect(SPK.pan):null);(SPK.pan||SPK.gain).connect(SPK.ctx.destination);}catch(e){SPK.ctx=null;}}
const _sv=new THREE.Vector3(),_sr=new THREE.Vector3();
function spkTick(){const sp=items.find(i=>i.type==='onyx8'&&!isStoreX(i.x)),playing=!MUS.audio.paused;
  if(sp){const g=objs.get(sp.id);if(g)g.traverse(o=>{if(o.userData&&o.userData.spkLed)o.material.emissiveIntensity=playing?1.2:0;});}
  if(!SPK.ctx||!SPK.gain)return;if(SPK.ctx.state==='suspended'&&playing)SPK.ctx.resume().catch(()=>{});
  let gv=1,pv=0;if(SPK.on&&sp){const dm=dimsOf(sp);_sv.set(sp.x,(sp.y||0)+dm.h/2,sp.z);const lp=camera.position,d=lp.distanceTo(_sv);gv=Math.max(.03,Math.min(1,Math.pow(1/Math.max(d,.9),1.35)));
    _sr.set(1,0,0).applyQuaternion(camera.quaternion);_sv.sub(lp).normalize();pv=Math.max(-.85,Math.min(.85,_sv.dot(_sr)))*Math.min(1,d/1.5);}
  const t=SPK.ctx.currentTime;SPK.gain.gain.setTargetAtTime(gv,t,.08);if(SPK.pan)SPK.pan.pan.setTargetAtTime(pv,t,.08);
  const sd=$('spkD');if(sd)sd.textContent=SPK.on&&sp?`스피커까지 ${camera.position.distanceTo(new THREE.Vector3(sp.x,(sp.y||0)+.14,sp.z)).toFixed(1)}m · 크기 ${Math.round(gv*100)}%`:'';}
MUS.audio.onended=()=>musNext(1);MUS.audio.addEventListener('error',()=>{const tr=MUS.list[MUS.i];if(tr&&tr.gen!=null&&/\.mp3$/.test(tr.url||'')){try{tr.url=URL.createObjectURL(synthSEA(tr.gen));MUS.audio.src=tr.url;MUS.audio.play().catch(()=>{});}catch(_){}}});MUS.audio.onplay=MUS.audio.onpause=musRender;
MUS.audio.ontimeupdate=()=>{const a=MUS.audio;$('musCur').textContent=fmtT(a.currentTime);$('musDur').textContent=fmtT(a.duration);if(isFinite(a.duration)&&a.duration>0)$('musSeek').value=Math.round(a.currentTime/a.duration*1000);};
$('musSeek').oninput=e=>{const a=MUS.audio;if(isFinite(a.duration))a.currentTime=(+e.target.value/1000)*a.duration;};
$('musVol').oninput=e=>{MUS.audio.volume=+e.target.value;LS.set('sj1315-vol',e.target.value);};{const v=LS.get('sj1315-vol');if(v!=null){$('musVol').value=v;MUS.audio.volume=+v;}}
$('musPlay').onclick=()=>{spkInit();if(SPK.ctx&&SPK.ctx.state==='suspended')SPK.ctx.resume().catch(()=>{});if(MUS.i<0)musPlay(0);else if(MUS.audio.paused)MUS.audio.play().catch(()=>{});else MUS.audio.pause();};
$('musPrev').onclick=()=>{if(MUS.audio.currentTime>3)MUS.audio.currentTime=0;else musNext(-1);};$('musNext').onclick=()=>musNext(1);
$('spkOn').onchange=e=>{SPK.on=e.target.checked;};
$('musShuf').onclick=()=>{MUS.shuf=!MUS.shuf;musRender();};$('musRep').onclick=()=>{MUS.rep=!MUS.rep;musRender();};
$('bMusic').onclick=()=>{$('mus').hidden=!$('mus').hidden;};$('musX').onclick=()=>{$('mus').hidden=true;};
$('musFile').onchange=e=>{musAdd([...e.target.files]);e.target.value='';};
{const d=$('musDrop'),m=$('mus');m.addEventListener('dragover',e=>{e.preventDefault();d.classList.add('over');});m.addEventListener('dragleave',()=>d.classList.remove('over'));m.addEventListener('drop',e=>{e.preventDefault();d.classList.remove('over');musAdd([...e.dataTransfer.files]);});}
(async()=>{const all=await musStore('all');if(Array.isArray(all)&&all.length){all.sort((a,b)=>a.order-b.order);for(const r of all)if(r.blob)MUS.list.push({id:r.id,name:r.name,order:r.order,url:URL.createObjectURL(r.blob)});}musRender();})();
function placeDog(){if(items.some(i=>i.type==='westie'))return;const it={id:0,type:'westie',x:0,z:0,rot:180,y:0},p=freeSpot(dimsOf(it),180,W/2,TL-3,'dog');if(!p)return;it.id=nextId++;it.x=p[0];it.z=p[1];items.push(it);addObj(it);}
function placeFold(){for(const[t,nz]of[['fold120',6.0],['fold80',6.8]]){if(items.some(i=>i.type===t))continue;const it={id:0,type:t,x:0,z:0,rot:0,y:0},p=freeSpot(dimsOf(it),0,W/2,nz,'folddesk');if(!p)continue;it.id=nextId++;it.x=p[0];it.z=p[1];items.push(it);addObj(it);}}
function placeTaskChair(){if(items.some(i=>i.type==='taskchair'))return;const it={id:0,type:'taskchair',x:0,z:0,rot:180,y:0},p=freeSpot(dimsOf(it),180,W/2,4.4,'taskchair');if(!p)return;it.id=nextId++;it.x=p[0];it.z=p[1];items.push(it);addObj(it);}
function placeMotion(){if(items.some(i=>i.type==='motion'))return;for(let q=0;q<2;q++){const it={id:0,type:'motion',x:0,z:0,rot:0,y:0},p=freeSpot(dimsOf(it),0,W/2,4.5+q*1.0,'motiondesk');if(!p)continue;it.id=nextId++;it.x=p[0];it.z=p[1];items.push(it);addObj(it);}}
// ================= 배치 버전 저장·비교 =================
const VKEY='sj1315-versions';
function getVers(){try{const v=JSON.parse(LS.get(VKEY)||'[]');return Array.isArray(v)?v:[];}catch(e){return[];}}
function setVers(v){if(!LS.set(VKEY,JSON.stringify(v))){toast('저장 공간이 모자라요. 오래된 버전을 지워 주세요');return false;}window.__cloudDirty&&window.__cloudDirty(1);return true;}
const fmtD=t=>{const d=new Date(t);return`${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;};
function renderVers(){const L=$('verList');L.innerHTML='';const V=getVers();if(!V.length){const e=el('div',null,'저장한 버전이 없어요.');e.style.cssText='color:var(--sub);font-size:12px';L.append(e);return;}
  for(const v of V.slice().reverse()){const c=el('div','ver');c.append(el('b',null,v.name),el('small',null,`${fmtD(v.t)} · 가구 ${v.n}개`));const r=el('div','vb');
    for(const[l,f]of[['불러오기',()=>{pushUndo();load(v.snap);autosave();toast(`'${v.name}' 배치를 불러왔어요 · 실행 취소로 되돌릴 수 있어요`);}],['비교',()=>openCmp(v.id,'cur')],['삭제',async()=>{const ok=await dialog('버전 삭제',[el('div','dlg-n',`'${v.name}'을(를) 지울까요? 되돌릴 수 없어요.`)],[{label:'삭제',value:1,primary:true},{label:'취소',value:null}]);if(!ok)return;setVers(getVers().filter(x=>x.id!==v.id));renderVers();}]]){const b=el('button','b',l);b.onclick=f;r.append(b);}
    c.append(r);L.append(c);}}
$('bVerSave').onclick=async()=>{const inp=el('input','t');inp.value=`배치 ${getVers().length+1} (${fmtD(Date.now())})`;inp.style.fontSize='14px';
  const go=await dialog('지금 배치를 버전으로 저장',[inp,el('div','dlg-n','claude.ai에 로그인해 있으면 다른 기기와도 자동으로 맞춰져요.')],[{label:'저장',value:1,primary:true},{label:'취소',value:null}]);if(!go)return;
  const V=getVers();V.push({id:Date.now(),name:(inp.value.trim()||'이름 없는 배치').slice(0,40),t:Date.now(),n:items.length,snap:snap()});if(setVers(V)){renderVers();toast('버전을 저장했어요');}};
$('bVerCmp').onclick=()=>{const V=getVers();if(!V.length){toast('먼저 버전을 하나 이상 저장해 주세요');return;}openCmp(V.length>1?V[V.length-2].id:V[0].id,V.length>1?V[V.length-1].id:'cur');};
// 스냅숏 → 평면 그리기용 목록
function flatOf(str){const o=typeof str==='string'?JSON.parse(str):str,T=Object.assign(clone(BASE),o.types||{}),out=[];
  for(const r of o.items||[]){const t=T[r.type];if(!t)continue;let w=+r.w||t.w,d=+r.d||t.d;if(t.kind==='folddesk'&&r.folded)d=FOLDD;out.push({type:r.type,name:t.name,kind:t.kind,color:t.color||'#cccccc',x:+r.x,z:+r.z,rot:+r.rot||0,y:+r.y||0,w,d,n:r.n||1});}return out;}
function diffFlat(A,B){const usedA=new Set(),res=new Map(),pair=new Map();
  for(const b of B){let best=-1,bd=1e9;A.forEach((a,i)=>{if(usedA.has(i)||a.type!==b.type)return;const dd=Math.hypot(a.x-b.x,a.z-b.z)+Math.abs((((a.rot-b.rot)%360)+360)%360>180?360-(((a.rot-b.rot)%360)+360)%360:(((a.rot-b.rot)%360)+360)%360)/900+Math.abs(a.y-b.y);if(dd<bd){bd=dd;best=i;}});
    if(best<0){res.set(b,'ad');continue;}usedA.add(best);const a=A[best];pair.set(b,a);const same=Math.hypot(a.x-b.x,a.z-b.z)<.01&&Math.abs(a.y-b.y)<.01&&((a.rot-b.rot)%360+360)%360===0;res.set(b,same?'same':'mv');res.set(a,same?'same':'mv');}
  A.forEach((a,i)=>{if(!usedA.has(i))res.set(a,'rm');});return{res,pair};}
let cmpState=null;
function openCmp(a,b){const V=getVers(),opt=sel=>{sel.innerHTML='';const o0=el('option',null,'지금 배치');o0.value='cur';sel.append(o0);for(const v of V){const o=el('option',null,`${v.name} · ${fmtD(v.t)}`);o.value=String(v.id);sel.append(o);}};
  opt($('cmpA'));opt($('cmpB'));$('cmpA').value=String(a);$('cmpB').value=String(b);$('cmp').hidden=false;drawCmp();}
function snapById(id){if(id==='cur')return{name:'지금 배치',snap:snap()};const v=getVers().find(x=>String(x.id)===String(id));return v?{name:v.name,snap:v.snap}:{name:'지금 배치',snap:snap()};}
function drawCmp(){const A0=snapById($('cmpA').value),B0=snapById($('cmpB').value),A=flatOf(A0.snap),B=flatOf(B0.snap),D=diffFlat(A,B),ov=$('cmpOv').checked,st=$('cmpSt').checked;
  $('cpB').hidden=ov;document.querySelector('#cmp .cbody').classList.toggle('ov',ov);$('cmpTA').textContent=ov?`겹쳐 보기 · 회색 테두리 = ${A0.name}, 색 = ${B0.name}`:A0.name;$('cmpTB').textContent=B0.name;
  const X0=st?ST.x0-.2:-.2,X1=W+.2,Z0=-.2,Z1=TL+.2;
  const paint=(cv_,list,other,mode)=>{const dpr=Math.min(2,window.devicePixelRatio||1),cw=cv_.clientWidth||600,sc=cw/(Z1-Z0),ch=(X1-X0)*sc;cv_.width=cw*dpr;cv_.height=ch*dpr;cv_.style.height=ch+'px';const g=cv_.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,cw,ch);
    const P=(x,z)=>[(z-Z0)*sc,(X1-x)*sc];
    const rect=(x0,x1,z0,z1,fill,stroke,dash)=>{const a=P(x1,z0),b=P(x0,z1);g.beginPath();g.rect(a[0],a[1],b[0]-a[0],b[1]-a[1]);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.setLineDash(dash||[]);g.strokeStyle=stroke;g.lineWidth=1.5;g.stroke();g.setLineDash([]);}};
    if(st)rect(ST.x0,ST.x1,ST.z0,ST.z1,'#e3ece6','#9fbcae');rect(0,W,0,TL,'#f4f1ea','#555');
    g.beginPath();let q=P(0,BL);g.moveTo(...q);q=P(W,BL);g.lineTo(...q);g.setLineDash([6,4]);g.strokeStyle='#8a8a8a';g.stroke();g.setLineDash([]);
    rect(W-PD,W,PZ-PW/2,PZ+PW/2,'#999');rect(DL,DR,TL-.03,TL+.03,'#fff','#555');
    g.font='11px sans-serif';g.fillStyle='#888';q=P(W/2,.25);g.fillText('창',q[0]-6,q[1]);q=P(W/2,TL-.2);g.fillText('현관',q[0]-24,q[1]);
    const poly=(f,fill,stroke,lw,dash)=>{const C=cornersD({w:f.w,d:f.d},f.x,f.z,f.rot).map(([x,z])=>P(x,z));g.beginPath();g.moveTo(...C[0]);for(const c of C.slice(1))g.lineTo(...c);g.closePath();if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.setLineDash(dash||[]);g.lineWidth=lw||1;g.strokeStyle=stroke;g.stroke();g.setLineDash([]);}};
    const vis=f=>(st||!isStoreX(f.x))&&f.kind!=='books';
    if(mode==='ov'){for(const f of other)if(vis(f))poly(f,null,'rgba(90,90,90,.75)',1.2,[4,3]);}
    const sorted=list.filter(vis).sort((a,b)=>a.y-b.y);
    for(const f of sorted){const s_=D.res.get(f)||'same',hexA=f.color+'cc';
      if(s_==='same')poly(f,hexA,'rgba(0,0,0,.35)',1);
      else if(s_==='mv')poly(f,'#ffd8b0','#e8740c',2.2);
      else if(s_==='ad')poly(f,'#c8f0d6','#1f9d55',2.2);
      else if(s_==='rm')poly(f,'rgba(255,255,255,.4)','#d43c3c',2,[5,3]);
      if(Math.min(f.w,f.d)*sc>16&&Math.max(f.w,f.d)*sc>46){const[cx,cy]=P(f.x,f.z);g.fillStyle='#333';g.font='10px sans-serif';let t=f.name.replace(/\s*\(.*\)/,'').replace(/\s*\d{3,4}(×\d{3,4})?$/,'');const mw=Math.max(f.w,f.d)*sc-4;while(t.length>1&&g.measureText(t).width>mw)t=t.slice(0,-1);if(t.length>=2)g.fillText(t,cx-g.measureText(t).width/2,cy+3);}}
    if(mode==='ov'){g.strokeStyle='#e8740c';g.lineWidth=1.5;for(const[b,a]of D.pair){if(D.res.get(b)!=='mv'||!vis(b))continue;const p0=P(a.x,a.z),p1=P(b.x,b.z);g.beginPath();g.moveTo(...p0);g.lineTo(...p1);g.stroke();g.beginPath();g.arc(p1[0],p1[1],3,0,7);g.fillStyle='#e8740c';g.fill();}}};
  if(ov)paint($('cvA'),B,A,'ov');else{paint($('cvA'),A,B,'a');paint($('cvB'),B,A,'b');}
  // 요약
  const cnt=k=>[...D.res.entries()].filter(([f,v])=>v===k&&f.kind!=='books'&&f.kind!=='dog');const mv=cnt('mv').filter(([f])=>B.includes(f)),ad=cnt('ad'),rm=cnt('rm'),lines=[];
  const where=f=>isStoreX(f.x)?'보관 공간':(f.z<BL?'베란다':`방 (창에서 ${f.z.toFixed(1)}m)`);
  for(const[f]of mv){const a=D.pair.get(f),dist=Math.hypot(a.x-f.x,a.z-f.z);lines.push(`· ${f.name}: ${dist>.01?`${Math.round(dist*100)}cm 이동 (${where(a)} → ${where(f)})`:''}${((a.rot-f.rot)%360+360)%360?` 회전 ${a.rot}°→${f.rot}°`:''}${Math.abs(a.y-f.y)>.01?` 높이 ${Math.round(a.y*100)}→${Math.round(f.y*100)}cm`:''}`);}
  for(const[f]of ad)lines.push(`+ ${f.name}: 오른쪽에만 있음 (${where(f)})`);for(const[f]of rm)lines.push(`− ${f.name}: 왼쪽에만 있음 (${where(f)})`);
  const nb=[...D.res.entries()].filter(([f,v])=>v!=='same'&&f.kind==='books'&&B.includes(f)).length;
  $('cmpSum').textContent=(lines.length?`달라진 가구 ${lines.length}개\n`+lines.join('\n'):'두 배치가 같아요.')+(nb?`\n(책 묶음 ${nb}개도 위치가 달라요)`:'');}
$('cmpA').onchange=drawCmp;$('cmpB').onchange=drawCmp;$('cmpOv').onchange=drawCmp;$('cmpSt').onchange=drawCmp;$('cmpX').onclick=()=>{$('cmp').hidden=true;};
$('cmp').addEventListener('keydown',e=>{if(e.key==='Escape')$('cmp').hidden=true;});window.addEventListener('resize',()=>{if(!$('cmp').hidden)drawCmp();});
renderVers();
function placeTallCab(){if(items.some(i=>i.type==='cab800o'))return;const it={id:0,type:'cab800o',x:0,z:0,rot:90,y:0},p=freeSpot(dimsOf(it),90,.2,8.0,'cabopen');if(!p)return;it.id=nextId++;it.x=p[0];it.z=p[1];items.push(it);addObj(it);}
function placeHouse(){if(items.some(i=>i.type==='housecab'))return;const it={id:0,type:'housecab',x:0,z:0,rot:-90,y:0},p=freeSpot(dimsOf(it),-90,W-.1,8.5,'housecab');if(!p)return;it.id=nextId++;it.x=p[0];it.z=p[1];items.push(it);addObj(it);}
function placeRacks(){const pf=(t,rot,nx,nz)=>{if(items.some(i=>i.type===t))return null;const it={id:0,type:t,x:0,z:0,rot,y:0},p=freeSpot(dimsOf(it),rot,nx,nz,types[t].kind);if(!p)return null;it.id=nextId++;it.x=p[0];it.z=p[1];items.push(it);addObj(it);return it;};
  const lo=pf('rack153',90,.205,9.0);pf('rack213',90,.205,9.85);
  if(lo&&!items.some(i=>i.type==='fridge')){const dm=dimsOf(lo),fd=types.fridge.d,a=lo.rot*Math.PI/180,off=(fd-dm.d)/2,it={id:nextId++,type:'fridge',x:lo.x+Math.sin(a)*off,z:lo.z+Math.cos(a)*off,rot:lo.rot,y:0};items.push(it);addObj(it);}
  if(!items.some(i=>i.type==='trash'))for(const z of[10.5,10.75]){const it={id:0,type:'trash',x:0,z:0,rot:90,y:0},p=freeSpot(dimsOf(it),90,.18,z,'trashbin');if(!p)continue;it.id=nextId++;it.x=p[0];it.z=p[1];items.push(it);addObj(it);}}
if(!LS.get('sj1315-v11')){
  for(const hs of items.filter(i=>types[i.type].kind==='system000')){const P=sysP(types[hs.type],dimsOf(hs)),a=hs.rot*Math.PI/180,c=Math.cos(a),sn=Math.sin(a),y0=hs.y||0;
    for(const b of stackOf(hs)){if(types[b.type].kind!=='books')continue;
      if(Math.abs((b.y||0)-(y0+P.S[0]))<.01){furnRoot.remove(objs.get(b.id));objs.delete(b.id);items.splice(items.indexOf(b),1);continue;}
      const dx=b.x-hs.x,dz=b.z-hs.z,lx=dx*c-dz*sn,lz=dx*sn+dz*c,nl=Math.sign(lz||1)*(Math.abs(P.pz)+.02+P.sh/2)+P.pz*0;
      b.x=hs.x+lx*c+nl*sn;b.z=hs.z-lx*sn+nl*c;sync(b);}
    rebuild(hs);}
  LS.set('sj1315-v11','1');autosave();}
{const v=+(LS.get('sj1315-screen')??160);$('scr').value=isFinite(v)?v:160;setDrop(+$('scr').value);}
window.addEventListener('resize',resize);addEventListener('resize',()=>{try{tick.fz=0;}catch(_){}});resize();setView('corr'); // 방문자는 복도에서 현관문을 마주 보며 시작 (컴퓨터는 걷기 모드로)
const FINE_PTR=!(matchMedia('(pointer:coarse)').matches&&!matchMedia('(pointer:fine)').matches);function visitorStart(){setView('corr');if(FINE_PTR)setWalk(true,true);try{openStartCam();}catch(_){}}visitorStart();

const ease=t=>t*t*(3-2*t);let last=performance.now();const tmp=new THREE.Vector3();
function tick0(now){
  const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now; /* v231: 첫 프레임 시각이 스크립트 시각보다 이르면 dt가 음수가 되어 현관문이 저절로 열렸다 닫히던 것 */try{mobIdle(dt);}catch(_){}try{beamTick(dt);}catch(_){}
  mainT=Math.min(1,Math.max(0,mainT+(mainOpen?1:-1)*dt*1.4));partT=Math.min(1,Math.max(0,partT+(partOpen?1:-1)*dt*1.4));
  leafL.rotation.y=0;leafR.rotation.y=ease(mainT)*1.55;partLeaf.rotation.y=-ease(partT)*1.5;
  if(walk){try{mobWalkTick(dt);}catch(_){}const sp=pov?0:(keys.shift?3.6:2)*dt,f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),r=(keys.d?1:0)-(keys.a?1:0)+((keys.arrowright?1:0)-(keys.arrowleft?1:0))*0;
    yaw+=((keys.arrowleft?1:0)-(keys.arrowright?1:0))*dt*1.8;
    if(sp&&(f||r)){const L=Math.hypot(f,r),dx=(-Math.sin(yaw)*f+Math.cos(yaw)*r)/L*sp,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*r)/L*sp,p0=camera.position;walkTry(p0.x+dx,p0.z+dz)||walkTry(p0.x+dx,p0.z)||walkTry(p0.x,p0.z+dz);walkBob+=dt*(keys.shift?13:9);}
    camera.position.y=pov?pov.y:(CAMHOLD?camera.position.y:Math.abs(camera.position.y-1.6)>.04?camera.position.y+(1.6-camera.position.y)*Math.min(1,dt*5):1.6+Math.sin(walkBob)*.012);camera.rotation.set(pitch,yaw,0,'YXZ');}
  else{controls.update();if(controls.target.y<0){/* v268: 시선 방향을 바꾸지 않고 바닥 위로 */const d_=controls.target.clone().sub(camera.position);if(d_.y<-1e-4){const k=(camera.position.y-.001)/(-d_.y);if(k>0&&k<1)controls.target.copy(camera.position).addScaledVector(d_,k);else controls.target.y=0;}else controls.target.y=0;}if(camera.position.y<.05)camera.position.y=.05;}
  const p=camera.position;sky.visible=p.x>-1.5&&p.x<W+1.5&&p.z>-2&&p.z<TL+4&&p.y<H+.3; // 창밖 풍경은 건물 안(또는 바로 앞)에서 볼 때만
  leftG.visible=p.x>-.02;rightG.visible=p.x<W+.02;backG.visible=corrMode||p.z<TL+.02;corrHide.visible=corrMode||(p.z<TL+.02&&p.y<H+.01)||(p.z>CZ0&&p.z<CZ1&&p.y<CH&&p.x>CX0&&p.x<CX1&&corrMode);
  if(hiList.length){const k=.5+.25*Math.sin(now/260);for(const hg of hiList)hg.traverse(o=>{if(o.isMesh&&o.userData.m0)o.material.emissiveIntensity=k;});selHelper.material.opacity=.6+.4*Math.sin(now/260);}
  const above=p.y>H-.01;ceilMat.opacity=1;ceilMat.visible=!above;for(const o of ceilFix.children)if(!o.isLight)o.visible=!above;storeG.visible=STOREON&&!VISITOR;if(SINKLN)SINKLN.visible=!VISITOR&&SINKIN;if(SINKCAP)SINKCAP.visible=PIPEON;
  if(CORRSH.length&&(mainT>.3||p.z<TL-.05)){for(const m of CORRSH){m.receiveShadow=true;if(m.material)m.material.needsUpdate=true;}CORRSH.length=0;}
  const dl=$('dist');if(distMid&&distLine.visible){tmp.copy(distMid).project(camera);if(tmp.z<1&&Math.abs(tmp.x)<1.1&&Math.abs(tmp.y)<1.1){dl.hidden=false;dl.style.left=((tmp.x+1)/2*innerWidth)+'px';dl.style.top=((1-tmp.y)/2*innerHeight)+'px';}else dl.hidden=true;}else dl.hidden=true;
  try{exhTick(dt);}catch(_){}/* v263: 전시장 안·창가에 앉아 있을 땐 바깥 안내판·말풍선 움직임을 쉬게 함 */const qz=window.QZ,qk=(tick.qk=(tick.qk||0)+1);if(!qz||!EXIN())dogTick(dt,now);if(!qz)spkTick();if(!qz||qk%10===0)signTick();camTwTick(dt);
  if(!$('uidL').hidden)drawUids();
  for(const b of bubbles){const it=b.it;tmp.set(it.x,(it.y||0)+dimsOf(it).h+.08,it.z).project(camera);if(tmp.z<1&&Math.abs(tmp.x)<1.1&&Math.abs(tmp.y)<1.1){b.el.hidden=false;b.el.style.left=((tmp.x+1)/2*innerWidth)+'px';b.el.style.top=((1-tmp.y)/2*innerHeight)+'px';}else b.el.hidden=true;}
  try{warmStep();}catch(_){WARM.on=false;}/* v263: 그림자는 3프레임에 한 번만 다시 계산(움직이는 물체가 적어 눈에 띄지 않음) */if(renderer.shadowMap.enabled){renderer.shadowMap.autoUpdate=false;tick.sh=(tick.sh||0)+1;if(tick.sh%3===0||!VISITOR)renderer.shadowMap.needsUpdate=true;}renderer.render(scene,camera);
}
// 한 프레임에서 오류가 나도 화면이 멈추지 않게: 오류는 기록하고 다음 프레임을 계속 그림
let tickErr=0;function tick(now){/* v263: 미리보기·영상 창이 떠 있을 때도 3D 공간을 멈춤(카메라 이동이 끝난 뒤) */let FZ=!!window.CGKFZ;if(!FZ&&!camTw){try{const ov=(typeof flp!=='undefined'&&!flp.hidden)||(SCR.on&&!scrOv.hidden);if(ov){tick.ovT=tick.ovT||now;FZ=now-tick.ovT>1500;}else tick.ovT=0;}catch(_){}}window.QZ=false;try{window.QZ=!FZ&&(SEAT.on||EXIN());}catch(_){}/* v237: 콩깍 게임창이 열려 있는 동안에는 3D 공간을 멈춤(한 번만 그려 둠) — 게임이 끊기지 않게 */if(FZ){last=now;if(!tick.fz){tick.fz=1;try{renderer.render(scene,camera);}catch(_){}}requestAnimationFrame(tick);return;}tick.fz=0;try{tick0(now);}catch(e){tickErr++;if(tickErr<4){console.error(e);const d=document.getElementById('errBox')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'errBox'}));d.style.cssText='position:fixed;left:10px;bottom:46px;z-index:30;max-width:60vw;background:#b3261e;color:#fff;font:11px/1.4 monospace;padding:6px 9px;border-radius:8px;white-space:pre-wrap';d.textContent='화면 오류: '+(e&&e.message)+'\n'+String(e&&e.stack||'').split('\n').slice(1,4).join('\n');}try{renderer.render(scene,camera);}catch(_){}}requestAnimationFrame(tick);}
if(!ok&&!PUBFAST){fixGeom();autosave();}
