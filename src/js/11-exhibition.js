/* ---------- v231 전시장: 벽·바닥 색, 유리문 투명도, 레일 조명 개수·각도 ---------- */
const EXDH=2.12,EXCOL=[['밝은 주황','#ff9a3c'],['흰색','#fefefc'],['연한 회색','#d9d9d6'],['짙은 회색','#5b5d60'],['검은색','#1c1c1c'],['노란색','#ffd400'],['연노란색','#fff3b0']];
var EXWMAT=null,EXFMAT=null,EXBMAT=null;
function EXWM(){if(!EXWMAT)EXWMAT=new THREE.MeshStandardMaterial({color:0xfefefc,roughness:.93,side:THREE.DoubleSide});EXWMAT.color.set(EXH.wc||'#fefefc');return EXWMAT;}
function EXBM(){if(!EXBMAT)EXBMAT=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.6,side:THREE.DoubleSide});/* v267: 걸레받이·문틀도 벽 색을 따라감 */EXBMAT.color.set(EXH.wc||'#fefefc');return EXBMAT;}
function EXFM(){if(!EXFMAT)EXFMAT=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.78});EXFMAT.color.set(EXH.fc||'#ffffff');return EXFMAT;}
function exAim(h,pt){const dir=pt.clone().sub(h.hp);if(dir.lengthSq()<1e-6)return;dir.normalize();h.can.position.copy(h.hp).addScaledVector(dir,.05);h.can.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),dir);h.lens.position.copy(h.hp).addScaledVector(dir,.106);h.lens.lookAt(h.hp.clone().addScaledVector(dir,3));h.to.position.copy(pt);h.to.updateMatrixWorld();h.pt=pt.clone();}
function exhParse(e){e=e&&typeof e==='object'?e:{};EXH.o=!!e.o;EXH.cur=e.cur&&typeof e.cur==='object'&&Array.isArray(e.cur.items)?e.cur:null;EXH.arc=Array.isArray(e.arc)?e.arc.filter(q=>q&&q.id).slice(0,60).map(q=>({id:String(q.id).slice(0,40),t:String(q.t||'').slice(0,80),st:String(q.st||'').slice(0,120),v:+q.v||1,at:+q.at||0})):[];const hx=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():null;EXH.wc=hx(e.wc);EXH.fc=hx(e.fc);EXH.pal=Array.isArray(e.pal)?e.pal.map(hx).filter(Boolean).slice(0,16):[];
  EXH.op2=isFinite(+e.op2)?Math.max(0,Math.min(100,Math.round(+e.op2))):50;EXH.op=isFinite(+e.op)?Math.max(0,Math.min(100,Math.round(+e.op))):35;EXH.rl=Array.isArray(e.rl)&&e.rl.length===2?e.rl.map(v=>Math.max(1,Math.min(8,Math.round(+v)||3))):[3,3];
  EXH.li=isFinite(+e.li)&&+e.li>=.1&&+e.li<=4?+e.li:1;EXH.la={};if(e.la&&typeof e.la==='object')for(const k in e.la){const v=e.la[k];if(/^[01]_\d$/.test(k)&&Array.isArray(v)&&v.length===3&&v.every(q=>isFinite(+q)))EXH.la[k]=v.map(q=>+q);}EXH.lp={};if(e.lp&&typeof e.lp==='object')for(const k in e.lp){const v=+e.lp[k];if(/^[01]_\d$/.test(k)&&isFinite(v)&&Math.abs(v)<=.5)EXH.lp[k]=v;}}
function exhSnapO(){const o={o:EXH.o?1:0};if(EXH.wc)o.wc=EXH.wc;if(EXH.fc)o.fc=EXH.fc;if(EXH.pal&&EXH.pal.length)o.pal=EXH.pal.slice();if(EXH.op2!=null&&EXH.op2!==50)o.op2=EXH.op2;if(EXH.op!=null&&EXH.op!==35)o.op=EXH.op;if(EXH.rl&&(EXH.rl[0]!==3||EXH.rl[1]!==3))o.rl=EXH.rl.slice();if(EXH.la&&Object.keys(EXH.la).length)o.la=JSON.parse(JSON.stringify(EXH.la));if(EXH.li&&EXH.li!==1)o.li=EXH.li;if(EXH.lp&&Object.keys(EXH.lp).length)o.lp=JSON.parse(JSON.stringify(EXH.lp));if(EXH.cur)o.cur=EXH.cur;if(EXH.arc&&EXH.arc.length)o.arc=EXH.arc.map(q=>({...q}));return o;}
/* 색 고르기: 기본 7색 + 내가 저장한 색 + 컬러 피커 */
function exColorUI(which){const box=el('div','excol'),cur=()=>which==='f'?EXH.fc:EXH.wc,set=v=>{pushUndo();if(which==='f')EXH.fc=v;else EXH.wc=v;changed();staffBuild();draw();};
  function draw(){box.innerHTML='';const row=el('div','exsw');row.style.cssText='display:flex;flex-direction:row;flex-wrap:wrap;gap:6px;align-items:center;margin:2px 0 6px';
    if(which==='f'){const b=el('button','swb none');b.style.cssText='height:28px;padding:0 8px;margin:0;border-radius:7px;border:1px solid rgba(0,0,0,.2);cursor:pointer;background:repeating-linear-gradient(45deg,#eee 0 5px,#fff 5px 10px);font-size:11px;flex:0 0 auto';b.title='기본 바닥 그대로';b.textContent='기본';if(!EXH.fc)b.classList.add('on');b.onclick=()=>set(null);row.append(b);}
    const all=EXCOL.concat((EXH.pal||[]).map(c=>['저장한 색',c]));for(const[nm,c]of all){const b=el('button','swb');b.style.cssText='width:28px;height:28px;min-width:28px;min-height:28px;flex:0 0 28px;padding:0;margin:0;border-radius:7px;border:1px solid rgba(0,0,0,.2);cursor:pointer;box-sizing:border-box';b.style.background=c;b.title=nm+' '+c;if((cur()||(which==='f'?'':'#fefefc'))===c)b.classList.add('on');b.onclick=()=>set(c);
      if(nm==='저장한 색'){b.oncontextmenu=ev=>{ev.preventDefault();ev.stopPropagation();pushUndo();EXH.pal=EXH.pal.filter(x=>x!==c);changed();draw();};b.title+=' · 오른쪽 클릭하면 목록에서 지워요';}row.append(b);}
    const pk=el('div','pk'),inp=el('input');inp.type='color';inp.value=cur()||(which==='f'?'#d8d4cb':'#fefefc');inp.oninput=()=>{if(which==='f')EXH.fc=inp.value;else EXH.wc=inp.value;if(which==='f'&&!staffG.children.some(o=>o.userData&&o.userData.exf))staffBuild();else{EXWM();EXFM();EXBM();}};inp.onchange=()=>{changed();staffBuild();draw();};
    const sv=el('button','b','＋ 이 색 저장');sv.onclick=()=>{const c=inp.value.toLowerCase();if(!EXH.pal)EXH.pal=[];if(EXCOL.some(q=>q[1]===c)||EXH.pal.includes(c)){toast('이미 목록에 있는 색이에요');return;}pushUndo();EXH.pal.push(c);if(EXH.pal.length>16)EXH.pal.shift();if(which==='f')EXH.fc=c;else EXH.wc=c;changed();staffBuild();draw();toast('색을 목록에 저장했어요');};
    pk.append(inp,el('span',null,'직접 고르기'),sv);box.append(row,pk);}
  draw();return box;}
function exOpUI(two){const K=two?'op2':'op',r=el('div','r'),rg=el('input'),lb=el('span');rg.type='range';rg.min=0;rg.max=100;rg.step=5;rg.value=EXH[K]!=null?EXH[K]:(two?50:35);lb.textContent=rg.value+'%';let u=false;
  rg.oninput=()=>{if(!u){pushUndo();u=true;}EXH[K]=+rg.value;lb.textContent=rg.value+'%';const GL=two?(EXHM.strips&&EXHM.strips[0]?{material:EXHM.stripMat}:null):EXHM.glass;if(GL){const m=GL.material;const n=exhGlassMat(EXH[K]);m.color.copy(n.color);m.opacity=n.opacity;m.roughness=n.roughness;m.depthWrite=n.depthWrite;m.needsUpdate=true;n.dispose();}};rg.onchange=()=>{u=false;changed();};
  r.append(el('span',null,'유리'),rg,el('span',null,'흰 벽'),lb);return r;}
function exLiUI(){const r=el('div','r'),rg=el('input'),lb=el('span');rg.type='range';rg.min=10;rg.max=300;rg.step=5;rg.value=Math.round((EXH.li||1)*100);lb.textContent=rg.value+'%';let u=false;
  rg.oninput=()=>{if(!u){pushUndo();u=true;}EXH.li=+rg.value/100;lb.textContent=rg.value+'%';for(const k in EXHM.heads){const h=EXHM.heads[k];if(h.sl)h.sl.intensity=1.4*EXH.li;}};rg.onchange=()=>{u=false;changed();};r.append(el('span',null,'광량'),rg,lb);return r;}
function exRailUI(){const box=el('div');for(let r=0;r<2;r++){const row=el('div','r'),m=el('button','b','−'),p=el('button','b','＋'),v=el('b',null,String(EXH.rl[r]));
    const ch=d=>{const nv=Math.max(1,Math.min(8,EXH.rl[r]+d));if(nv===EXH.rl[r])return;pushUndo();EXH.rl=EXH.rl.slice();EXH.rl[r]=nv;for(const k of Object.keys(EXH.la||{}))if(k.startsWith(r+'_')&&+k.split('_')[1]>=nv)delete EXH.la[k];v.textContent=nv;changed();staffBuild();};m.onclick=()=>ch(-1);p.onclick=()=>ch(1);
    row.append(el('span',null,`레일 ${r+1} 조명`),m,v,p);box.append(row);}return box;}
function exhCtl(){const w=el('div');w.style.cssText='margin-top:10px;display:flex;flex-direction:column;gap:6px;font-size:12px';
  const h=t=>{const b=el('div',null,t);b.style.cssText='font-weight:700;margin-top:4px';return b;};
  w.append(h('🎨 전시장 벽 색'),exColorUI('w'),h('🎨 전시장 바닥 색'),exColorUI('f'),h('🚪 입구 유리문 투명도'),exOpUI(),h('🚪 출구 유리문 투명도 (현관 쪽)'),exOpUI(1),h('💡 레일 조명 개수·광량'),exRailUI(),exLiUI(),el('div','nt','조명 하나의 각도는 그 조명을 오른쪽 클릭 → "각도 조절하기"로 바꿔요. 벽·바닥·유리문을 오른쪽 클릭해도 바로 바꿀 수 있어요. 📢 게시해야 방문자에게 보여요.'));return w;}
/* 오른쪽 클릭 메뉴 */
const exEd=el('div');exEd.id='exEd';exEd.hidden=true;document.body.append(exEd);exEd.addEventListener('pointerdown',e=>e.stopPropagation());exEd.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
{const st=document.createElement('style');st.textContent='#exEd{position:fixed;z-index:80;width:340px;background:#fff;color:#222;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.3);padding:10px 12px 12px;font-size:12px;display:flex;flex-direction:column;gap:7px}#exEd[hidden]{display:none}#exEd b{font-size:13px}#exEd .r,#staffP .r{display:flex;gap:7px;align-items:center}#exEd .r input[type=range],#staffP .r input[type=range]{flex:1}.excol{display:block}.excol .sw{display:flex!important;flex-wrap:wrap;gap:6px;align-items:center}.excol .sw .swb{flex:0 0 28px!important;width:28px!important;height:28px!important;min-width:0!important;min-height:0!important;max-width:28px;border-radius:7px!important;border:1px solid rgba(0,0,0,.2)!important;cursor:pointer;padding:0!important;margin:0!important;font-size:11px;line-height:1;display:inline-block!important;box-sizing:border-box}.excol .swb.on{outline:2.5px solid #2f6fe4;outline-offset:2px}.excol .sw .swb.none{flex:0 0 auto!important;width:auto!important;max-width:none;padding:0 8px!important;background:repeating-linear-gradient(45deg,#eee 0 5px,#fff 5px 10px)!important;white-space:nowrap}@media (min-width:900px){body:not(.visitor) #ctl{width:320px}}.excol .pk{display:flex;align-items:center;gap:6px;margin-top:6px}.excol .pk input{width:34px;height:26px;border:0;padding:0;background:none;cursor:pointer}.excol .pk span{flex:1;color:#666}';document.head.append(st);}
addEventListener('pointerdown',e=>{if(!exEd.hidden&&!exEd.contains(e.target))exEd.hidden=true;},true);
const exRc=new THREE.Raycaster();
function exPick(e){const r=cv.getBoundingClientRect(),v=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);exRc.setFromCamera(v,camera);
  const vis=o=>{for(let q=o;q;q=q.parent)if(!q.visible)return false;return true;};const sh=exRc.intersectObjects(staffG.children,true).filter(h=>vis(h.object)&&!h.object.isLine&&!h.object.isSprite);const fh=exRc.intersectObjects(furnRoot.children,true).filter(h=>vis(h.object));
  const s0=sh[0],f0=fh[0];if(s0&&(!f0||s0.distance<f0.distance)){const u=s0.object.userData;if(u.exl)return{t:'light',k:u.exl};for(let q=s0.object;q&&q!==staffG;q=q.parent)if(q.userData.door==='exh'||q===EXHM.piv)return{t:'glass'};else if(q.userData.door==='exh2'||q===EXHM.piv2)return{t:'glass2'};if(u.exf)return{t:'floor'};if(u.exw)return{t:'wall'};}
  if(!f0||!s0){const pl=new THREE.Plane(new THREE.Vector3(0,1,0),0),p=new THREE.Vector3();if(exRc.ray.intersectPlane(pl,p)&&(!f0||exRc.ray.origin.distanceTo(p)<f0.distance)&&staffPolys().some(P=>inPolyS(P,p.x,p.z)))return{t:'floor'};}
  return null;}
function exMenu(hit,x,y){exEd.innerHTML='';const bt=el('div','r');const ok=el('button','b pri','닫기');ok.onclick=()=>{exEd.hidden=true;};
  if(hit.t==='light'){const h=EXHM.heads[hit.k];exEd.append(el('b',null,`💡 레일 ${(+hit.k.split('_')[0])+1} · 조명 ${(+hit.k.split('_')[1])+1}`));const a=el('button','b pri','🎯 각도 조절하기');a.style.width='100%';a.onclick=()=>{exEd.hidden=true;exAimStart(hit.k);};
    const d=el('button','b','기본 각도로');d.style.width='100%';d.onclick=()=>{pushUndo();if(EXH.la)delete EXH.la[hit.k];changed();staffBuild();exEd.hidden=true;};const d2=el('button','b','기본 위치로 (레일 위 고르게)');d2.style.width='100%';d2.onclick=()=>{pushUndo();if(EXH.lp)delete EXH.lp[hit.k];changed();staffBuild();exEd.hidden=true;};exEd.append(a,d,d2,el('div','nt','각도 조절 중에 키보드 ← → 로 조명을 레일 따라 옮길 수 있어요 (Shift = 1cm씩)'),el('div',null,'레일 조명 개수·광량'),exRailUI(),exLiUI());if(!h)a.disabled=true;}
  else if(hit.t==='glass'||hit.t==='glass2'){const two=hit.t==='glass2';exEd.append(el('b',null,two?'🚪 출구 유리문 투명도':'🚪 입구 유리문 투명도'),exOpUI(two),el('div','nt','0% = 투명한 유리 · 100% = 흰 벽. 전시 준비중·전시중 모두 같은 투명도예요.'));}
  else if(hit.t==='wall'){exEd.append(el('b',null,'🎨 전시장 벽 색'),exColorUI('w'));}
  else if(hit.t==='floor'){exEd.append(el('b',null,'🎨 전시장 바닥 색'),exColorUI('f'));}
  bt.style.justifyContent='flex-end';bt.append(ok);exEd.append(bt);exEd.hidden=false;const w=340,hh=exEd.offsetHeight;exEd.style.left=Math.max(8,Math.min(innerWidth-w-8,x+10))+'px';exEd.style.top=Math.max(8,Math.min(innerHeight-hh-8,y+10))+'px';}
addEventListener('contextmenu',e=>{if(VISITOR||e.target!==cv||EXA.k)return;let hit=null;try{hit=exPick(e);}catch(_){}if(!hit)return;e.preventDefault();e.stopPropagation();exMenu(hit,e.clientX,e.clientY);EXCTX=performance.now();},true);
var EXCTX=0;
/* 각도 조절: 마우스를 따라 조명이 향하고, 다시 클릭하면 그 각도로 고정 (Esc 취소) */
const EXA={k:null,old:null};const exTip=el('div');exTip.id='exTip';exTip.hidden=true;exTip.textContent='🎯 마우스로 방향 · ← → 레일 따라 이동 (Shift 1cm) · 클릭하면 고정 · Esc 취소';document.body.append(exTip);
{const st=document.createElement('style');st.textContent='#exTip{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:81;background:#1f2a36;color:#fff;font-size:12.5px;padding:8px 14px;border-radius:999px;box-shadow:0 6px 18px rgba(0,0,0,.25);pointer-events:none}#exTip[hidden]{display:none}';document.head.append(st);}
function exAimStart(k){const h=EXHM.heads[k];if(!h)return;EXA.k=k;EXA.t0=null;EXA.old=h.pt?h.pt.clone():null;exTip.hidden=false;cv.style.cursor='crosshair';}
function exAimEnd(ok){const h=EXHM.heads[EXA.k];if(h){if(ok&&h.pt){pushUndo();if(!EXH.la)EXH.la={};EXH.la[EXA.k]=[+h.pt.x.toFixed(3),+h.pt.y.toFixed(3),+h.pt.z.toFixed(3)];changed();if(EXA.t0!=null&&h.t!=null){if(!EXH.lp)EXH.lp={};EXH.lp[EXA.k]=+h.t.toFixed(4);}toast('조명 위치·각도를 고정했어요');}else if(!ok){if(EXA.t0!=null){h.t=EXA.t0;exMove(h);}if(EXA.old)exAim(h,EXA.old);}}EXA.k=null;EXA.t0=null;exTip.hidden=true;cv.style.cursor='';}
addEventListener('pointermove',e=>{if(!EXA.k)return;const h=EXHM.heads[EXA.k];if(!h)return;const r=cv.getBoundingClientRect(),v=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);exRc.setFromCamera(v,camera);
  const vis=o=>{for(let q=o;q;q=q.parent)if(!q.visible)return false;return true;};const tg=[...staffG.children.filter(o=>o.userData&&(o.userData.exw||o.userData.exf)),...furnRoot.children,leftG,rightG,backG];let hp=exRc.intersectObjects(tg,true).find(q=>vis(q.object)&&!q.object.isSprite&&!q.object.isLine&&!(q.object.userData&&q.object.userData.exl));
  let p=hp?hp.point.clone():null;if(!p){const pl=new THREE.Plane(new THREE.Vector3(0,1,0),0),q=new THREE.Vector3();if(exRc.ray.intersectPlane(pl,q))p=q;}if(p&&p.y<H-.12)exAim(h,p);},true);
addEventListener('pointerdown',e=>{if(!EXA.k)return;e.preventDefault();e.stopPropagation();exAimEnd(e.button===0);},true);
addEventListener('keydown',e=>{if(EXA.k&&e.key==='Escape'){e.stopImmediatePropagation();exAimEnd(false);}},true);
/* v235: 각도 조절 중 ← → : 조명을 레일 따라 좌우로 이동 (화면 기준 왼쪽·오른쪽) */
function exMove(h){const hx=h.alZ?h.cx:h.cx+h.t*h.Lr,hz=h.alZ?h.cz+h.t*h.Lr:h.cz;h.hp.set(hx,H-.07,hz);if(h.stem)h.stem.position.set(hx,H-.045,hz);if(h.sl)h.sl.position.copy(h.hp);if(h.pt)exAim(h,h.pt.clone());}
addEventListener('keydown',e=>{if(!EXA.k||(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'))return;const h=EXHM.heads[EXA.k];e.preventDefault();e.stopImmediatePropagation();if(!h||h.Lr==null)return;const ax=new THREE.Vector3(h.alZ?0:1,0,h.alZ?1:0),p0=h.hp.clone().project(camera),p1=h.hp.clone().add(ax).project(camera),s=(p1.x-p0.x)>=0?1:-1,dir=e.key==='ArrowRight'?1:-1;if(EXA.t0==null)EXA.t0=h.t;h.t=Math.max(-.5+h.lpm,Math.min(.5-h.lpm,h.t+dir*s*(e.shiftKey?.01:.05)/h.Lr));exMove(h);},true);

function exWallM(){return EXWM();}
function exhEdge(R){let best=null;const pr=items.find(i=>i.type==='hp435'&&!isStoreX(i.x)),px=pr?pr.x:3.7,pz=pr?pr.z:6.65;
  for(const P of R)for(let e=0;e<P.length;e++){const[ax,az]=P[e],[bx_,bz]=P[(e+1)%P.length],L_=Math.hypot(bx_-ax,bz-az);if(L_<.5||L_>1.6)continue;const ang=(Math.abs(Math.atan2(bz-az,bx_-ax))*180/Math.PI)%90;if(ang<25||ang>65)continue;
    const d=Math.hypot((ax+bx_)/2-px,(az+bz)/2-pz);if(!best||d<best.d)best={P,e,d,ax,az,bx:bx_,bz,L:L_};}return best;}
/* v261: 출구 — 현관 쪽 45° 벽. 입구(EXD)와 다른 45° 벽 중 현관문에 가장 가까운 것 */
var EXD2=null;function exhEdge2(R,ex){let best=null;const px=W/2,pz=TL;for(const P of R)for(let e=0;e<P.length;e++){if(ex&&ex.P===P&&ex.e===e)continue;const[ax,az]=P[e],[bx_,bz]=P[(e+1)%P.length],L_=Math.hypot(bx_-ax,bz-az);if(L_<.5||L_>1.6)continue;const ang=(Math.abs(Math.atan2(bz-az,bx_-ax))*180/Math.PI)%90;if(ang<25||ang>65)continue;
    const d=Math.hypot((ax+bx_)/2-px,(az+bz)/2-pz);if(d>2.2)continue;if(!best||d<best.d)best={P,e,d,ax,az,bx:bx_,bz,L:L_};}return best;}
const EXHM={g:null,piv:null,glass:null,sg:null,outS:1,fr:null,bk:null,key:''};
function exhTex(open,back){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),r=46,col=open?'#1f7a3a':'#c0392b';
  x.fillStyle='#fffdf6';x.beginPath();x.moveTo(r,0);x.arcTo(512,0,512,512,r);x.arcTo(512,512,0,512,r);x.arcTo(0,512,0,0,r);x.arcTo(0,0,512,0,r);x.closePath();x.fill();
  x.lineWidth=14;x.strokeStyle=col;x.beginPath();x.moveTo(r+18,18);x.arcTo(494,18,494,494,r-14);x.arcTo(494,494,18,494,r-14);x.arcTo(18,494,18,18,r-14);x.arcTo(18,18,494,18,r-14);x.closePath();x.stroke();
  x.fillStyle='#9c958a';for(const hx of[86,426]){x.beginPath();x.arc(hx,62,9,0,7);x.fill();}
  x.textAlign='center';x.textBaseline='middle';const F=(s,w)=>`${w} ${s}px "Pretendard","Apple SD Gothic Neo","Noto Sans KR",sans-serif`;
  if(open){x.fillStyle=col;x.font=F(64,800);x.fillText('전시 중',256,170);x.font=F(132,900);x.fillText('OPEN',256,290);x.fillStyle='#3a3a36';x.font=F(34,600);x.fillText('어서 들어오세요 · COME IN',256,400);}
  else{x.fillStyle=col;x.font=F(84,900);x.fillText('전시 준비중',256,205);x.fillStyle='#2b2b28';x.font=F(52,800);x.fillText('COMING SOON',256,300);x.fillStyle='#6a655c';x.font=F(32,600);x.fillText('EXHIBITION · 소장각',256,392);}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;}
function exhGlassMat(op){const p=(op!=null?op:EXH.op!=null?EXH.op:35)/100,c=new THREE.Color(0xdcecef).lerp(new THREE.Color(0xfefefc),p);return new THREE.MeshStandardMaterial({color:c,transparent:p<.99,opacity:.12+.88*p,roughness:.08+.8*p,metalness:0,depthWrite:p>.95});}
function exhBuild(){for(let i=doorMeshes.length-1;i>=0;i--)if(doorMeshes[i].userData.door==='exh')doorMeshes.splice(i,1);EXHM.g=EXHM.piv=EXHM.glass=EXHM.sg=null;
  const D=EXD;if(!D)return;const ux=(D.bx-D.ax)/D.L,uz=(D.bz-D.az)/D.L,nx=-uz,nz=ux,mx=(D.ax+D.bx)/2,mz=(D.az+D.bz)/2,R=staffPolys();
  const outS=R.some(P=>inPolyS(P,mx+nx*.15,mz+nz*.15))?-1:1;EXHM.outS=outS;
  const g=new THREE.Group();g.position.set(D.ax,0,D.az);g.rotation.y=-Math.atan2(uz,ux);staffG.add(g);EXHM.g=g;
  const DH2=2.12,metal=EXBM();
  const B=(w,h,d,m,x,y,z,p)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;(p||g).add(o);return o;};
  const WMm=EXWM(),wz=outS*.05;
  B(.03,DH2,.05,WMm,.015,DH2/2,wz);B(.03,DH2,.05,WMm,D.L-.015,DH2/2,wz);
  const piv=new THREE.Group();piv.position.set(.035,0,wz);g.add(piv);EXHM.piv=piv;const Wd=D.L-.07;EXHM.Wd=Wd;
  B(Wd,.035,.035,metal,Wd/2,.0175,0,piv);B(Wd,.035,.035,metal,Wd/2,DH2-.02,0,piv);B(.035,DH2,.035,metal,.0175,DH2/2,0,piv);B(.035,DH2,.035,metal,Wd-.0175,DH2/2,0,piv);
  const gl=new THREE.Mesh(new THREE.BoxGeometry(Wd-.05,DH2-.06,.01),exhGlassMat());gl.position.set(Wd/2,DH2/2,0);gl.renderOrder=2;gl.userData.door='exh';piv.add(gl);EXHM.glass=gl;doorMeshes.push(gl);
  /* v231: 손잡이 없음. 전시 준비중일 때만 흡착판에 매단 팻말 — 전시가 열리면 팻말을 떼고 안이 잘 보이게 */
  if(!EXH.o){const S_=.22,TOP=S_/2+.1;const sg=new THREE.Group();sg.position.set(Wd/2,1.36+TOP,outS*.03);piv.add(sg);EXHM.sg=sg;const bd=new THREE.Group();bd.position.y=-TOP;sg.add(bd);
  const fr=new THREE.Mesh(new THREE.PlaneGeometry(S_,S_),new THREE.MeshBasicMaterial({map:exhTex(EXH.o),transparent:true}));fr.rotation.y=outS>0?0:Math.PI;fr.userData.door='exh';bd.add(fr);doorMeshes.push(fr);
  const bk=new THREE.Mesh(new THREE.PlaneGeometry(S_,S_),new THREE.MeshBasicMaterial({map:exhTex(EXH.o,1),transparent:true}));bk.rotation.y=outS>0?Math.PI:0;bk.position.z=-outS*.002;bk.userData.door='exh';bd.add(bk);doorMeshes.push(bk);EXHM.fr=fr;EXHM.bk=bk;
  const cupM=new THREE.MeshStandardMaterial({color:0xeaf4f7,transparent:true,opacity:.75,roughness:.2});const cup=new THREE.Mesh(new THREE.CylinderGeometry(.013,.021,.012,20),cupM);cup.rotation.x=Math.PI/2*outS;cup.position.set(0,0,-outS*.022);sg.add(cup);
  const kn=new THREE.Mesh(new THREE.SphereGeometry(.007,10,8),cupM);kn.position.set(0,0,-outS*.012);sg.add(kn);
  const st=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-S_*.33,S_/2-.025,-outS*.001),new THREE.Vector3(0,S_/2+.1,-outS*.012),new THREE.Vector3(S_*.33,S_/2-.025,-outS*.001)]),new THREE.LineBasicMaterial({color:0x3e3226}));bd.add(st);
  sg.userData.top=S_/2+.1;}
  /* v231: 레일 조명 — 흰색 레일 두 줄, 줄마다 조명 개수 조절, 조명마다 각도 조절(관리자: 조명 오른쪽 클릭 → 각도 조절하기) */
  {EXHM.heads={};const P=(EXHM.inner&&EXHM.inner[0])||R[0]||[];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[a,b]of P){x0=Math.min(x0,a);x1=Math.max(x1,a);z0=Math.min(z0,b);z1=Math.max(z1,b);}
    x0=Math.max(x0,0);x1=Math.min(x1,W);z0=Math.max(z0,BL);z1=Math.min(z1,TL);const alZ=(z1-z0)>(x1-x0),Sw=alZ?x1-x0:z1-z0,P0=R[0]||P;
    if(Sw>.5&&P.length>2){const wm=new THREE.MeshStandardMaterial({color:0xf3f3f1,roughness:.45,metalness:.15});const RL=EXH.rl||[3,3];let nSl=0;
      for(let r=0;r<2;r++){const off=(r?1:-1)*Math.max(.08,Sw/4-.1),ox=alZ?(x0+x1)/2+off:0,oz=alZ?0:(z0+z1)/2+off;
        /* 레일은 전시장 안쪽 구간만 (모서리를 깎은 곳에서는 짧아짐) */let best=null,st=null;const N=120;for(let i=0;i<=N;i++){const t=i/N,px=alZ?ox:x0+(x1-x0)*t,pz=alZ?z0+(z1-z0)*t:oz,ok=inPolyS(P0,px,pz)&&dPolyEdge(P0,px,pz)>.3;if(ok&&st==null)st=t;if((!ok||i===N)&&st!=null){const t1=ok?t:(i-1)/N;if(!best||t1-st>best[1]-best[0])best=[st,t1];st=null;}}
        if(!best)continue;const A0=alZ?z0+(z1-z0)*best[0]:x0+(x1-x0)*best[0],A1=alZ?z0+(z1-z0)*best[1]:x0+(x1-x0)*best[1],Lr=A1-A0;if(Lr<.3)continue;const cx=alZ?ox:(A0+A1)/2,cz=alZ?(A0+A1)/2:oz;
        const rail=new THREE.Mesh(new THREE.BoxGeometry(alZ?.035:Lr,.03,alZ?Lr:.035),wm);rail.position.set(cx,H-.03,cz);staffG.add(rail);
        const n=Math.max(1,Math.min(8,RL[r]|0)),side=r?1:-1,dx=alZ?side:0,dz=alZ?0:side;
        for(let i=0;i<n;i++){const key=r+'_'+i,lpm=.06/Lr,t=Math.max(-.5+lpm,Math.min(.5-lpm,(EXH.lp&&EXH.lp[key]!=null)?EXH.lp[key]:(i+.5)/n-.5)),hx=alZ?cx:cx+t*Lr,hz=alZ?cz+t*Lr:cz,sv=EXH.la&&EXH.la[key];let tg;
          if(sv)tg=new THREE.Vector3(sv[0],sv[1],sv[2]);else{let tx=hx,tz=hz;for(let s=0;s<80;s++){const nx=tx+dx*.05,nz=tz+dz*.05;if(!inPolyS(P0,nx,nz)||nx<.05||nx>W-.05||nz<BL+.05||nz>TL-.05)break;tx=nx;tz=nz;}tg=new THREE.Vector3(tx,1.45,tz);}
          const hp=new THREE.Vector3(hx,H-.07,hz),stem=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.05,8),wm);stem.position.set(hx,H-.045,hz);staffG.add(stem);
          const can=new THREE.Mesh(new THREE.CylinderGeometry(.03,.024,.11,14),wm);can.userData.exl=key;staffG.add(can);
          const lens=new THREE.Mesh(new THREE.CircleGeometry(.022,14),new THREE.MeshBasicMaterial({color:0xfff3d6}));lens.userData.exl=key;staffG.add(lens);
          const to=new THREE.Object3D();staffG.add(to);let sl=null;if(!MOBV&&nSl<(LITE?4:16)){sl=new THREE.SpotLight(0xfff1dc,1.4*(EXH.li||1),3.2,.5,.6,1.3);sl.position.copy(hp);sl.visible=!!exhTick.on;sl.target=to;staffG.add(sl);nSl++;}
          const h={key,hp,can,lens,sl,to,r,i,stem,t,Lr,cx,cz,alZ,lpm};EXHM.heads[key]=h;exAim(h,tg);}}
      const pl=new THREE.PointLight(0xfff6ea,MOBV?.6:.35,2.8,1.4);pl.position.set((x0+x1)/2,H-.45,(z0+z1)/2);staffG.add(pl);}}}

/* ================= v261: 온라인 전시 엔진 · 전시 보관소 =================
   EXH.cur : 지금 전시장에 펼친 전시 (게시 데이터에 함께 실림)
   EXH.arc : 보관소 목록(제목·부제·판본·날짜만). 본문은 db 'site/exa_<id>' 에 판본별로 따로 — 눌렀을 때만 불러옴 */
const EXB={g:null,anim:[],pick:[],inT:0,was:false,tour:null,data:null};
const EXB_FONT=(s,w)=>`${w||600} ${s}px "Pretendard","Apple SD Gothic Neo","Noto Sans KR",sans-serif`;
function exbMat(c,o){o=o||{};return new THREE.MeshStandardMaterial(Object.assign({color:new THREE.Color(c),roughness:.78,metalness:0},o));}
function exbWrap(x,t,maxW){const out=[];for(const para of String(t||'').split('\n')){let line='';for(const ch of para.split(/(\s+)/)){const tr=line+ch;if(x.measureText(tr).width>maxW&&line.trim()){out.push(line.trim());line=ch.trimStart();}else line=tr;}
    /* 한국어 긴 어절: 글자 단위로 다시 나눔 */
    while(x.measureText(line).width>maxW){let k=line.length;while(k>1&&x.measureText(line.slice(0,k)).width>maxW)k--;out.push(line.slice(0,k));line=line.slice(k);}out.push(line.trim());}return out;}
/* ---- 패널 그리기 ---- */
function exbCanvas(P){P._dots=[];P._ar=P.w/P.h;const R=P.w/P.h,W=2048,H=Math.round(W/R),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),bg=P.bg||'#fbf8f1',fg=P.fg||'#1d1c1a',ac=P.ac||'#c8641e',pad=W*.055,en=LANG==='en';
  x.fillStyle=bg;x.fillRect(0,0,W,H);const T=(ko,e)=>en&&e?e:ko;
  const D=P.d||'text',cs=EXB.data&&EXB.data.cases||[];
  const head=(y)=>{if(P.k2){x.fillStyle=ac;x.font=EXB_FONT(W*.022,700);x.fillText(T(P.k2,P.k2e),pad,y);y+=W*.045;}if(P.t){x.fillStyle=fg;x.font=EXB_FONT(W*(P.ts||.056),800);for(const l of exbWrap(x,T(P.t,P.te),W-pad*2)){x.fillText(l,pad,y+W*.05);y+=W*(P.ts||.056)*1.2;}y+=W*.012;}
    if(P.st){x.fillStyle=ac;x.font=EXB_FONT(W*.028,600);for(const l of exbWrap(x,T(P.st,P.se),W-pad*2)){x.fillText(l,pad,y+W*.03);y+=W*.04;}y+=W*.02;}return y;};
  x.textBaseline='alphabetic';let y=head(pad);
  if(D==='text'){x.fillStyle=fg;x.font=EXB_FONT(W*(P.bs||.027),500);for(const l of exbWrap(x,T(P.b,P.be),W-pad*2)){x.fillText(l,pad,y+W*.03);y+=W*(P.bs||.027)*1.62;}}
  else if(D==='map'){const B=[59,-10.2,138,42.15],mx=pad,my=y,mw=W-pad*2,mh=H-y-pad,Pj=(lo,la)=>[mx+(lo-B[0])/(B[2]-B[0])*mw,my+(B[3]-la)/(B[3]-B[1])*mh];x.fillStyle='#dfe8ec';x.fillRect(mx,my,mw,mh);
    const Dd=typeof SMAP!=='undefined'&&SMAP.data;if(Dd){x.save();x.beginPath();x.rect(mx,my,mw,mh);x.clip();const sx=mw/((B[2]-B[0])*100),sy=mh/((B[3]-B[1])*100);x.setTransform(sx,0,0,-sy,mx-B[0]*100*sx,my+B[3]*100*sy);x.fillStyle='#f4efe3';x.fill(Dd.land);x.restore();}else{try{smEnsure();}catch(_){}EXB.mapWait=1;}
    for(const a of cs){if(a[7]==null||a[8]==null)continue;const[px,py]=Pj(a[8],a[7]);if(px<mx||px>mx+mw||py<my||py>my+mh)continue;const k=a[9]==null?0:a[9];(P._dots=P._dots||[]).push([px/W,py/H,a]);x.beginPath();x.arc(px,py,W*(.0035+.0017*k),0,7);x.fillStyle=a[2]?`rgba(${[178,80,30].join(',')},${.35+.16*k})`:'rgba(120,120,120,.45)';x.fill();if(!a[2]){x.strokeStyle='#888';x.lineWidth=2;x.stroke();}}
    x.fillStyle=fg;x.font=EXB_FONT(W*.017,500);x.fillText(T('점이 클수록·짙을수록 한 중심에 권력이 더 모인 사례'+(cs.some(c=>!c[2])?' · 회색 점은 비교 사례':''),'Bigger, darker dots: power gathered more at one centre'+(cs.some(c=>!c[2])?' · grey: comparison':'')),mx,H-pad*.35);}
  else if(D==='time'){const y0=y+W*.02,x0=pad,x1=W-pad,yb=H-pad*1.6,years=[-600,0,500,1000,1500,1900,2025],X=v=>{let i=0;while(i<years.length-2&&v>years[i+1])i++;const t=(v-years[i])/(years[i+1]-years[i]);return x0+(i+Math.max(0,Math.min(1,t)))/(years.length-1)*(x1-x0);};
    x.strokeStyle='#bbb';x.lineWidth=3;x.beginPath();x.moveTo(x0,yb);x.lineTo(x1,yb);x.stroke();x.fillStyle='#777';x.font=EXB_FONT(W*.016,600);for(const v of years){const px=X(v);x.fillRect(px-1.5,yb,3,14);x.fillText(v<0?(en?(-v)+' BCE':'기원전 '+(-v)):String(v),px-W*.02,yb+W*.03);}
    for(let k=0;k<=4;k++){const py=yb-(yb-y0)*k/4.4;x.fillStyle='rgba(0,0,0,.05)';x.fillRect(x0,py,x1-x0,2);x.fillStyle='#999';x.fillText(String(k),x0-W*.02,py+8);}
    for(const a of cs){if(a[6]==null)continue;const k=a[9]==null?0:a[9],px=X(a[6]),py=yb-(yb-y0)*k/4.4;(P._dots=P._dots||[]).push([px/W,py/H,a]);x.beginPath();x.arc(px,py,W*.0065,0,7);x.fillStyle=a[2]?'rgba(178,80,30,.75)':'rgba(140,140,140,.55)';x.fill();}
    x.fillStyle=fg;x.font=EXB_FONT(W*.016,500);x.fillText(T('세로: 중앙집권 지수(0 무국가·다중심 → 4 고도 집권) · 가로: 대표 연도','Up: centralisation index (0 stateless → 4 highly centralised) · across: representative year'),x0,H-pad*.35);}
  else if(D==='scatter'){const gx=pad,gy=y,gs=Math.min(H-y-pad*1.6,W*.42),X=v=>gx+gs*(v+.5)/4,Y=v=>gy+gs-gs*(v+.5)/5;x.fillStyle='rgba(0,0,0,.04)';x.fillRect(gx,gy,gs,gs);
    const jit={};for(const a of cs){if(a[9]==null)continue;const key=a[10]+'_'+a[9],n=jit[key]=(jit[key]||0)+1,ang=n*2.4,rr=n>1?W*.007*Math.sqrt(n):0;const px=X(a[10])+Math.cos(ang)*rr,py=Y(a[9])+Math.sin(ang)*rr;(P._dots=P._dots||[]).push([px/W,py/H,a]);x.beginPath();x.arc(px,py,W*.0062,0,7);const modern=a[4]==='근대'||a[4]==='현대';x.fillStyle=a[2]?(modern?'rgba(40,90,160,.75)':'rgba(178,80,30,.75)'):'rgba(140,140,140,.5)';x.fill();}
    x.fillStyle='#666';x.font=EXB_FONT(W*.015,600);x.fillText(T('성속 결합 →','Sacred rule →'),gx+gs-W*.12,gy+gs+W*.025);x.save();x.translate(gx-W*.012,gy+W*.13);x.rotate(-Math.PI/2);x.fillText(T('중앙집권 →','Centralisation →'),0,0);x.restore();
    x.fillStyle='rgba(178,80,30,.9)';x.fillText(T('● 전근대','● Premodern'),gx,gy+gs+W*.05);x.fillStyle='rgba(40,90,160,.9)';x.fillText(T('● 근현대','● Modern'),gx+W*.11,gy+gs+W*.05);
    let ty=gy;const tx=gx+gs+W*.045,tw=W-pad-tx;for(const[h,b]of(en?(P.le||P.l||[]):(P.l||[]))){x.fillStyle=ac;x.font=EXB_FONT(W*.021,800);for(const l of exbWrap(x,h,tw)){x.fillText(l,tx,ty+W*.02);ty+=W*.028;}x.fillStyle=fg;x.font=EXB_FONT(W*.0165,500);for(const l of exbWrap(x,b,tw)){x.fillText(l,tx,ty+W*.02);ty+=W*.024;}ty+=W*.018;}}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;}
/* ---- 입체 모형 (중심의 형태들) ---- */
/* v263: 리서치 원문(sea/axis.html)의 모형을 그대로 옮김 — 면을 한 덩어리로 합쳐 모형 하나 = 그리기 2~3번 */
const AXM=(function(){
const hex=c=>{const n=parseInt(c.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
function faceN(p,c){let n=[0,0,0];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1]);}
 let f=[0,0,0];for(const q of p){f[0]+=q[0];f[1]+=q[1];f[2]+=q[2]}f=f.map(x=>x/p.length);
 if(n[0]*(f[0]-c[0])+n[1]*(f[1]-c[1])+n[2]*(f[2]-c[2])<0)n=n.map(x=>-x);return nrm(n);}
function prim(m,faces,layer=2,flat=false){let s=[0,0,0],k=0;for(const f of faces)for(const q of f.p){s[0]+=q[0];s[1]+=q[1];s[2]+=q[2];k++}
 const c=s.map(x=>x/k);for(const f of faces){f.rgb=hex(f.c);f.n=flat?[0,1,0]:faceN(f.p,c);}m.push({faces,layer,c,ord:m.length});}
function fr(m,x,y,z,rb,rt,h,seg,col,o={}){const a0=o.rot||0,sx=o.sx||1,sz=o.sz||1,B=[],T=[],f=[];
 for(let i=0;i<seg;i++){const a=a0+i*2*Math.PI/seg,c=Math.cos(a),s=Math.sin(a);B.push([x+rb*c*sx,y,z+rb*s*sz]);T.push([x+rt*c*sx,y+h,z+rt*s*sz]);}
 for(let i=0;i<seg;i++){const j=(i+1)%seg;f.push(rt>1e-4?{p:[B[i],B[j],T[j],T[i]],c:col,e:o.e}:{p:[B[i],B[j],[x,y+h,z]],c:col,e:o.e});}
 if(rt>1e-4)f.push({p:T,c:o.top||col,e:o.e});prim(m,f,o.layer??2);}
function bx(m,x,y,z,w,h,d,col,o={}){const r=o.ry||0,c=Math.cos(r),s=Math.sin(r),P=(a,b)=>[x+a*c-b*s,y,z+a*s+b*c];
 const b=[P(-w/2,-d/2),P(w/2,-d/2),P(w/2,d/2),P(-w/2,d/2)],t=b.map(q=>[q[0],y+h,q[2]]),f=[{p:t,c:o.top||col}];
 for(let i=0;i<4;i++){const j=(i+1)%4;f.push({p:[b[i],b[j],t[j],t[i]],c:col})}prim(m,f,o.layer??2);}
function sp(m,x,y,z,r,col,o={}){const seg=o.seg||10,rg=o.rings||6,sx=o.sx||1,sy=o.sy||1,sz=o.sz||1,l0=o.hemi?0:-Math.PI/2,f=[];
 const P=(i,j)=>{const la=l0+(Math.PI/2-l0)*j/rg,lo=i*2*Math.PI/seg;return[x+r*sx*Math.cos(la)*Math.cos(lo),y+r*sy*Math.sin(la),z+r*sz*Math.cos(la)*Math.sin(lo)]};
 for(let j=0;j<rg;j++)for(let i=0;i<seg;i++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);
  f.push({p:j===rg-1?[a,b,c]:(!o.hemi&&j===0)?[a,c,d]:[a,b,c,d],c:col,e:o.e})}prim(m,f,o.layer??2);}
function bm(m,a,b,r,col,o={}){const d=nrm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),u=nrm(cross(d,Math.abs(d[1])<.9?[0,1,0]:[1,0,0])),v=cross(d,u),A=[],B=[],f=[],seg=o.seg||4;
 for(let i=0;i<seg;i++){const an=i*2*Math.PI/seg+.785,cc=Math.cos(an)*r,ss=Math.sin(an)*r,off=[0,1,2].map(k=>u[k]*cc+v[k]*ss);A.push(a.map((q,k)=>q+off[k]));B.push(b.map((q,k)=>q+off[k]));}
 for(let i=0;i<seg;i++){const j=(i+1)%seg;f.push({p:[A[i],A[j],B[j],B[i]],c:col,e:o.e})}f.push({p:B,c:col,e:o.e},{p:A,c:col,e:o.e});prim(m,f,o.layer??2);}
const poly=(m,pts,y,col,o={})=>prim(m,[{p:pts.map(q=>[q[0],y,q[1]]),c:col,e:o.e}],o.layer??1,true);
const disc=(m,x,z,r,y,col,o={})=>{const s=o.seg||40,p=[];for(let i=0;i<s;i++){const a=i*2*Math.PI/s;p.push([x+r*Math.cos(a)*(o.sx||1),z+r*Math.sin(a)*(o.sz||1)])}poly(m,p,y,col,o)};
const rib=(m,pts,w,y,col,o={})=>{const f=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l*w/2,nz=dx/l*w/2;
 f.push({p:[[a[0]+nx,y,a[1]+nz],[b[0]+nx,y,b[1]+nz],[b[0]-nx,y,b[1]-nz],[a[0]-nx,y,a[1]-nz]],c:col})}prim(m,f,o.layer??1,true)};
const ln=(m,a,b,col,w)=>m.push({line:1,a,b,rgb:hex(col),w,layer:2,c:a.map((q,k)=>(q+b[k])/2),ord:m.length});
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const curve=(pts,n)=>{const out=[];for(let i=0;i<pts.length-1;i++){const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)];
 for(let t=0;t<n;t++){const s=t/n,s2=s*s,s3=s2*s;out.push([0,1].map(k=>.5*((2*p1[k])+(-p0[k]+p2[k])*s+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*s2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*s3)))}}out.push(pts[pts.length-1]);return out};

/* ---------- palette ---------- */
const C={water:"#6c9bb1",waterT:"#86b2c4",gold:"#cf9b36",goldL:"#e7bd5f",green:"#7f9e55",greenD:"#4e7845",earth:"#7a5a3c",bark:"#6b4a2f",stone:"#8b877f",stoneL:"#a8a49a",
 sand:"#c3a778",sandL:"#d6bd90",marble:"#e9e6de",marbleT:"#f7f5f0",red:"#9e3b2e",tile:"#33507a",roof:"#45464b",plaster:"#d9d0bd",lawn:"#8ea66a",path:"#ece6d6",dark:"#2c2a27",
 candle:"#ffb43c",acc:"#c96f05",ochre:"#c66b40",rock:"#a54d2a",cream:"#f4e7cc",ped:"#c9c3b6",pedT:"#e6e1d6",slab:"#3a3936",slabT:"#484641",node:"#e08a1e",edge:"#7c9cb0",cable:"#2d6f8f"};
function pedestal(m){disc(m,0,0,2.46,.001,C.acc,{layer:0,seg:40});disc(m,0,0,2.38,.002,C.pedT,{layer:0,seg:40});}
const wallRect=(m,x0,z0,x1,z1,h,t,col,top,gapS)=>{const seg=(ax,az,bx_,bz)=>{const n=Math.max(1,Math.round(Math.hypot(bx_-ax,bz-az)/.45));for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,cx=ax+(bx_-ax)*(a+b)/2,cz=az+(bz-az)*(a+b)/2;
 if(gapS&&Math.abs(cx-(x0+x1)/2)<gapS&&Math.abs(cz-z1)<.01)continue;const len=Math.hypot(bx_-ax,bz-az)/n;bx(m,cx,0,cz,bx_!==ax?len+t:t,h,bz!==az?len+t:t,col,{top})}};
 seg(x0,z0,x1,z0);seg(x1,z0,x1,z1);seg(x1,z1,x0,z1);seg(x0,z1,x0,z0);};

/* ---------- models ---------- */
const B={
meru(m){pedestal(m);disc(m,0,0,2.3,.003,C.water);disc(m,0,0,2.3,.004,C.dark,{seg:56});disc(m,0,0,2.2,.005,C.water,{seg:56});
 [[0,1.98,"tri"],[1.98,0,"half"],[-1.98,0,"round"],[0,-1.98,"sq"]].forEach(([x,z,k])=>{const g=k==="tri"?[3,-Math.PI/2,1,1]:k==="half"?[8,0,.55,1]:k==="round"?[10,0,1,1]:[4,Math.PI/4,1,1];
  fr(m,x,0,z,.2,.18,.05,g[0],C.green,{rot:g[1],sx:g[2],sz:g[3]})});
 for(let i=0;i<7;i++)fr(m,0,i?.06+(i-1)*.065:0,0,1.82-i*.17,1.8-i*.17,i?.065:.06,48,C.gold,{top:C.waterT});
 const y0=.06+6*.065;[.98,.84,.7,.58].forEach((s,i)=>bx(m,0,y0+i*.11,0,s,.11,s,C.goldL));
 bx(m,0,y0+.44,0,.42,.95,.42,C.gold);bx(m,0,y0+1.39,0,.76,.13,.76,C.goldL);bx(m,0,y0+1.52,0,.3,.2,.3,C.marble);fr(m,0,y0+1.72,0,.27,0,.2,4,C.red,{rot:Math.PI/4});
 sp(m,1.3,1.75,-.5,.12,"#f2c14e",{e:1,seg:8,rings:5});sp(m,-1.35,1.55,-.35,.1,"#ecebe4",{seg:8,rings:5});},
tree(m){pedestal(m);disc(m,0,0,1.6,.003,C.dark);disc(m,0,0,1.1,.004,"#4a4239");
 [[.8,.55],[-.85,.5],[.2,-.9],[-.4,.85],[.9,-.6]].forEach(([x,z])=>bm(m,[x*.25,.55,z*.25],[x,.02,z],.045,C.bark));
 fr(m,0,.5,0,.95,1.6,.45,9,C.earth,{top:C.green});
 fr(m,0,.95,0,.19,.11,1.9,7,C.bark);
 [[1.55,1.02,.7,C.greenD],[2.05,.8,.65,"#5a874c"],[2.52,.54,.62,"#679552"]].forEach(([y,r,h,c])=>fr(m,0,y,0,r,0,h,9,c));
 bm(m,[0,3.12,0],[0,3.62,0],.014,C.gold);sp(m,0,3.72,0,.15,"#f0c24a",{seg:4,rings:2,e:1});
 fr(m,.98,.95,.42,.3,.3,.22,10,"#ece4d2");fr(m,.98,1.17,.42,.34,.06,.18,10,"#d3c7b0");bm(m,[.98,1.17,.42],[.98,1.42,.42],.012,C.bark);
 bm(m,[-.88,.95,.55],[-.88,1.78,.55],.022,C.bark);bx(m,-.88,1.78,.55,.2,.05,.06,C.bark);fr(m,-.78,1.79,.55,.03,0,.07,4,C.bark);
 fr(m,-.55,.95,-.75,.22,.06,.26,6,C.stone);bm(m,[-.55,1.21,-.75],[-.55,1.42,-.75],.012,C.bark);},
altar(m){pedestal(m);poly(m,[[-1.65,-1.65],[1.65,-1.65],[1.65,1.65],[-1.65,1.65]],.003,"#b6b39a");
 wallRect(m,-1.62,-1.62,1.62,1.62,.2,.08,C.red,C.tile,.22);
 for(let i=0;i<20;i++){if(i%5===0)continue;const a=(i+.5)*Math.PI/10;bx(m,1.32*Math.cos(a),0,1.32*Math.sin(a),.4,.15,.06,C.red,{ry:a+Math.PI/2,top:C.tile})}
 [[1.05,0],[.8,.16],[.55,.32]].forEach(([r,y])=>fr(m,0,y,0,r+.02,r,.16,36,C.marble,{top:C.marbleT}));
 for(let d=0;d<4;d++){const a=d*Math.PI/2,c=Math.cos(a),s=Math.sin(a);[[1.12,.16],[.88,.32],[.63,.48]].forEach(([r,h])=>bx(m,c*r,0,s*r,d%2?.24:.16,h,d%2?.16:.24,"#dcd8cd",{top:"#efece5"}))}
 fr(m,0,.48,0,.085,.085,.012,12,"#5b5751");bm(m,[0,.5,0],[0,2.35,0],.01,C.gold,{e:1});fr(m,0,2.35,0,.46,.46,.035,24,"#6f93c4",{top:"#88a9d6"});},
borobudur(m){pedestal(m);const S=[3.3,2.92,2.58,2.26,1.98,1.72],h=.17;
 S.forEach((s,i)=>{bx(m,0,i*h,0,s,h,s,C.stone,{top:C.stoneL});if(i>=1){const e=s/2-.05;for(let k=-3;k<=3;k++){const q=k*e/3.4;[[q,e],[q,-e],[e,q],[-e,q]].forEach(([x,z])=>fr(m,x,(i+1)*h,z,.045,0,.11,4,C.stone,{rot:Math.PI/4}))}}});
 S.forEach((s,i)=>{for(let d=0;d<4;d++){const a=d*Math.PI/2;bx(m,Math.cos(a)*(s/2-.06),i*h,Math.sin(a)*(s/2-.06),d%2?.28:.14,h+.01,d%2?.14:.28,"#b7b2a7")}});
 const y0=6*h;[[.82,16],[.64,12],[.46,8]].forEach(([r,n],i)=>{fr(m,0,y0+i*.1,0,r+.03,r+.03,.1,28,"#99958d",{top:"#aeaaa1"});
  for(let k=0;k<n;k++){const a=k*2*Math.PI/n+.2,x=Math.cos(a)*(r-.07),z=Math.sin(a)*(r-.07),y=y0+(i+1)*.1;fr(m,x,y,z,.065,.05,.06,8,C.stone);fr(m,x,y+.06,z,.05,.02,.07,8,C.stoneL);fr(m,x,y+.13,z,.018,0,.06,4,C.stone)}});
 const yt=y0+.3;fr(m,0,yt,0,.3,.3,.05,16,C.stone);fr(m,0,yt+.05,0,.3,.14,.3,16,C.stoneL);fr(m,0,yt+.35,0,.12,.05,.1,8,C.stone);fr(m,0,yt+.45,0,.05,0,.24,6,C.stoneL);},
angkor(m){pedestal(m);poly(m,[[-1.75,-1.75],[1.75,-1.75],[1.75,1.75],[-1.75,1.75]],.003,C.water);poly(m,[[-1.42,-1.42],[1.42,-1.42],[1.42,1.42],[-1.42,1.42]],.004,"#9fae7c");
 rib(m,[[0,2.1],[0,1.3]],.24,.005,C.sandL);rib(m,[[0,1.3],[0,.85]],.14,.006,"#cdb98f");
 wallRect(m,-1.3,-1.3,1.3,1.3,.12,.06,"#b49a70","#c5ab80",.25);bx(m,0,0,1.3,.5,.26,.16,C.sand,{top:C.sandL});fr(m,0,.26,1.3,.1,0,.24,8,C.sand);
 [[1.75,.22],[1.25,.28],[.84,.32]].reduce((y,[s,h])=>{bx(m,0,y,0,s,h,s,C.sand,{top:C.sandL});const e=s/2-.04;[[0,e,s,.06],[0,-e,s,.06],[e,0,.06,s],[-e,0,.06,s]].forEach(([x,z,w,d])=>bx(m,x,y+h,z,w,.06,d,"#8e7a57"));return y+h},0);
 const tower=(x,z,y,k)=>{[[.16,.15,.14],[.17,.13,.22],[.13,.08,.22],[.08,0,.2]].reduce((yy,[a,b,h])=>{fr(m,x,yy,z,a*k,b*k,h*k,8,"#b5996a",{top:"#c4a97a"});return yy+h*k},y)};
 const yt=.82;tower(0,0,yt,1.45);[[.36,.36],[-.36,.36],[.36,-.36],[-.36,-.36]].forEach(([x,z])=>tower(x,z,yt-.32,.95));},
capital(m){pedestal(m);poly(m,[[-1.7,-1.7],[1.7,-1.7],[1.7,1.7],[-1.7,1.7]],.003,"#bcab88");
 rib(m,curve([[-1.75,1.32],[-.8,1.55],[0,1.4],[.9,1.6],[1.75,1.42]],6),.17,.004,C.water);rib(m,[[0,1.15],[0,-.6]],.13,.005,"#e7dcc2");
 fr(m,0,0,-1.3,.95,.07,1.3,7,"#6f8a5a");fr(m,-1.38,0,-.55,.62,.08,.5,6,"#7d9763",{sx:.6,sz:1});fr(m,1.38,0,-.55,.62,.08,.5,6,"#7d9763",{sx:.6,sz:1});
 wallRect(m,-1.2,-.78,1.2,1.15,.12,.06,"#8b7f6d","#a1957f",.2);bx(m,0,0,1.15,.36,.2,.14,C.plaster);fr(m,0,.2,1.15,.27,.06,.12,4,C.roof,{rot:Math.PI/4,sx:1.15,sz:.6});
 wallRect(m,-.38,-.72,.38,.08,.08,.04,C.red,"#b65040",.1);
 [[-.05,.26,.12,.12],[-.32,.42,.16,.22],[-.56,.3,.12,.14]].forEach(([z,w,h,d])=>{bx(m,0,0,z,w,h,d,C.plaster);fr(m,0,h,z,w*.75,w*.18,.12,4,C.roof,{rot:Math.PI/4,sx:1,sz:d/w})});
 const r=rnd(7);for(let x=-1.02;x<=1.03;x+=.26)for(let z=-.58;z<=1.0;z+=.23){if(Math.abs(x)<.5&&z<.2)continue;if(Math.abs(x)<.14)continue;const h=.05+r()*.06;bx(m,x,0,z,.17,h,.15,C.plaster,{top:"#5d5e63"})}},
monument(m){pedestal(m);poly(m,[[-1.7,-1.7],[1.7,-1.7],[1.7,1.7],[-1.7,1.7]],.003,C.lawn);
 rib(m,[[-1.7,-1.7],[1.7,1.7]],.12,.004,C.path);rib(m,[[1.7,-1.7],[-1.7,1.7]],.12,.004,C.path);rib(m,[[0,-1.7],[0,1.7]],.12,.004,C.path);rib(m,[[-1.7,0],[1.7,0]],.12,.004,C.path);
 const r=rnd(3);for(let i=0;i<34;i++){const x=(r()-.5)*3.2,z=(r()-.5)*3.2;if(Math.hypot(x,z)<.95||Math.abs(x)<.12||Math.abs(z)<.12||Math.abs(Math.abs(x)-Math.abs(z))<.12)continue;fr(m,x,0,z,.09,0,.22,6,"#56794a")}
 bx(m,0,0,0,1.35,.06,1.35,"#d7d2c6");fr(m,0,.06,0,.5,.76,.3,4,"#eeebe3",{rot:Math.PI/4,top:"#e2ded3"});
 fr(m,0,.36,0,.15,.085,2.1,4,"#f2f0ea",{rot:Math.PI/4});bx(m,0,2.46,0,.24,.05,.24,"#d7d2c6");
 fr(m,0,2.51,0,.07,.07,.05,8,"#b88a2a");fr(m,0,2.56,0,.1,.03,.2,7,"#e2a634",{e:1});fr(m,0,2.76,0,.045,0,.14,6,"#f6c44e",{e:1});
 bx(m,0,0,-1.42,1.0,.22,.34,C.marble,{top:"#d8d3c8"});bx(m,1.42,0,.2,.32,.18,.9,C.marble,{top:"#d8d3c8"});bx(m,-1.42,0,-.3,.32,.16,.7,C.marble,{top:"#d8d3c8"});},
square(m){pedestal(m);poly(m,[[-1.55,-1.6],[1.55,-1.6],[1.55,1.6],[-1.55,1.6]],.003,"#d7d1c4");rib(m,[[0,1.6],[0,2.3]],.5,.004,"#bdb6a8");
 for(let k=-3;k<=3;k++){rib(m,[[k*.45,-1.6],[k*.45,1.6]],.012,.005,"#c8c1b3")}
 bx(m,0,0,-1.25,1.3,.32,.5,C.marble,{top:"#d6d2c8"});for(let k=-4;k<=4;k++)bx(m,k*.13,0,-.98,.04,.26,.04,"#f4f2ec");bx(m,0,.32,-1.25,.5,.06,.3,"#d6d2c8");sp(m,0,.38,-1.25,.2,"#bfc6c2",{hemi:1,seg:12,rings:4});
 bx(m,-1.38,0,.3,.3,.24,1.4,C.plaster,{top:"#bdb4a3"});bx(m,1.38,0,.3,.3,.2,1.4,C.plaster,{top:"#bdb4a3"});
 disc(m,0,.25,.47,.006,C.acc,{seg:40});disc(m,0,.25,.43,.007,"#d7d1c4",{seg:40});
 const r=rnd(11);let n=0;while(n<250){const x=(r()*2-1)*1.15,z=.25+(r()*2-1)*1.05;const d=Math.hypot(x/1.15,(z-.25)/1.05),dd=Math.hypot(x,z-.25);if(d>1||dd<.52)continue;n++;
  bx(m,x,0,z,.05,.1,.05,"#34312d");if(r()<.45)fr(m,x,.1,z,.022,.012,.035,4,C.candle,{e:1})}},
network(m){pedestal(m);bx(m,0,0,0,3.4,.07,3.4,C.slab,{top:C.slabT,layer:0});poly(m,[[.95,1.7],[1.7,.95],[1.7,1.7]],.072,C.water,{layer:0});
 const hub=[0,.62,0],r=rnd(5),N=[];for(let i=0;i<22;i++){const a=i/22*Math.PI*2+r()*.2,rr=.95+r()*.65,deg=i%7===0?6:i%5===0?4:1+Math.floor(r()*2.2);N.push({x:Math.cos(a)*rr,z:Math.sin(a)*rr,deg,h:.18+deg*.1})}
 N.forEach((p,i)=>{ln(m,[p.x,p.h,p.z],hub,C.edge,.012);if(p.deg<4){const j=N.reduce((b,q,k)=>q.deg>=4&&k!==i&&(b<0||Math.hypot(q.x-p.x,q.z-p.z)<Math.hypot(N[b].x-p.x,N[b].z-p.z))?k:b,-1);if(j>=0)ln(m,[p.x,p.h,p.z],[N[j].x,N[j].h,N[j].z],C.edge,.008)}});
 N.forEach(p=>{bm(m,[p.x,.07,p.z],[p.x,p.h,p.z],.012,"#8c8880");sp(m,p.x,p.h,p.z,.045+p.deg*.012,C.node,{seg:8,rings:4,e:p.deg>=4?1:0})});
 bm(m,[.3,.09,.3],[1.4,.09,1.4],.035,C.cable);
 bx(m,0,.07,0,1.0,.45,.62,"#e4e1da",{top:"#cbc6bc"});for(let k=-1;k<=1;k++)bx(m,k*.3,.52,0,.2,.05,.44,"#5c5a55");for(let k=0;k<5;k++)bx(m,-.4+k*.2,.12,.312,.12,.3,.01,"#9aa5ad");bm(m,[.38,.52,-.2],[.38,.9,-.2],.01,"#5c5a55");}
};

function toMesh(m,S){const P=[],N=[],Cc=[],PE=[],NE=[],CE=[],LP=[],LC=[];let fl=0;
 for(const p of m){if(p.line){LP.push(p.a[0]*S,p.a[1]*S,p.a[2]*S,p.b[0]*S,p.b[1]*S,p.b[2]*S);const c=p.rgb.map(v=>v/255);LC.push(...c,...c);continue;}
  const flat=p.layer<2;const lift=flat?(++fl)*.012:0;
  for(const f of p.faces){const E=!!f.e,pp=E?PE:P,nn=E?NE:N,cc=E?CE:Cc,c=f.rgb.map(v=>v/255),q=f.p,n=f.n;
   for(let i=1;i<q.length-1;i++){const t=[q[0],q[i],q[i+1]];const u=[t[1][0]-t[0][0],t[1][1]-t[0][1],t[1][2]-t[0][2]],v=[t[2][0]-t[0][0],t[2][1]-t[0][1],t[2][2]-t[0][2]],cr=cross(u,v);if(cr[0]*n[0]+cr[1]*n[1]+cr[2]*n[2]<0){const s=t[1];t[1]=t[2];t[2]=s;}
    for(const a of t){pp.push(a[0]*S,(a[1]+lift)*S,a[2]*S);nn.push(n[0],n[1],n[2]);cc.push(c[0],c[1],c[2]);}}}}
 const g=new THREE.Group();const mk=(p,n,c,mat)=>{if(!p.length)return null;const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));bg.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));bg.setAttribute('color',new THREE.Float32BufferAttribute(c,3));const me=new THREE.Mesh(bg,mat);g.add(me);return me;};
 const a=mk(P,N,Cc,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:.04}));if(a){a.castShadow=a.receiveShadow=true;}
 const e=mk(PE,NE,CE,new THREE.MeshBasicMaterial({vertexColors:true}));
 if(LP.length){const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(LP,3));bg.setAttribute('color',new THREE.Float32BufferAttribute(LC,3));g.add(new THREE.LineSegments(bg,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.85})));}
 g.userData.em=e;return g;}
const cache={};
function build(f,S){if(!B[f])return null;const key=f+'@'+S;if(!cache[key]){const m=[];B[f](m);cache[key]=toMesh(m,S);}const g=cache[key].clone();return g;}
return {build,has:f=>!!B[f]};})();
function exbModel(f,g,S){const gold=exbMat('#d8b04a',{metalness:.35,roughness:.4}),st=exbMat('#cdbfa6'),st2=exbMat('#b9a98c'),dk=exbMat('#6d6458'),gr=exbMat('#6f8f5a'),wt=exbMat('#e9e5dc'),A=(o)=>{o.castShadow=o.receiveShadow=true;g.add(o);return o;},
  box=(w,h,d,m,x,y,z)=>{const o=A(new THREE.Mesh(new THREE.BoxGeometry(w*S,h*S,d*S),m));o.position.set(x*S,y*S,z*S);return o;},cyl=(r1,r2,h,m,x,y,z,n)=>{const o=A(new THREE.Mesh(new THREE.CylinderGeometry(r1*S,r2*S,h*S,n||24),m));o.position.set(x*S,y*S,z*S);return o;};
  if(f==='tree'){cyl(.03,.05,.9,dk,0,.45,0,10);const c=A(new THREE.Mesh(new THREE.SphereGeometry(.32*S,16,12),gr));c.position.y=1.0*S;c.scale.y=.8;for(const a of[0,2.1,4.2]){const r=A(new THREE.Mesh(new THREE.SphereGeometry(.05*S,8,6),dk));r.position.set(Math.cos(a)*.12*S,.03*S,Math.sin(a)*.12*S);r.scale.set(2.2,.4,1);}const star=A(new THREE.Mesh(new THREE.OctahedronGeometry(.045*S),gold));star.position.y=1.42*S;return{spin:star};}
  if(f==='altar'){box(.9,.06,.9,wt,0,.03,0);cyl(.38,.4,.08,st,0,.1,0);cyl(.29,.31,.08,st,0,.18,0);cyl(.2,.22,.08,st,0,.26,0);cyl(.04,.04,.02,gold,0,.31,0);return{};}
  if(f==='borobudur'){for(let i=0;i<6;i++)box(.9-i*.11,.07,.9-i*.11,i%2?st:st2,0,.035+i*.07,0);for(let i=0;i<3;i++){const r=.24-i*.055,y=.45+i*.06;cyl(r,r,.06,st,0,y,0);const n=[16,12,8][i];for(let k=0;k<n;k++){const a=k/n*Math.PI*2,b=A(new THREE.Mesh(new THREE.SphereGeometry(.025*S,8,6),st2));b.position.set(Math.cos(a)*(r-.03)*S,(y+.05)*S,Math.sin(a)*(r-.03)*S);b.scale.y=1.3;}}const top=A(new THREE.Mesh(new THREE.SphereGeometry(.09*S,14,10),st));top.position.y=.68*S;top.scale.y=1.25;cyl(.01,.02,.12,st2,0,.82,0,8);return{};}
  if(f==='angkor'){const moat=A(new THREE.Mesh(new THREE.BoxGeometry(1.0*S,.02*S,1.0*S),exbMat('#7aa6b8',{roughness:.2})));moat.position.y=.01*S;box(.82,.05,.82,wt,0,.045,0);box(.7,.08,.7,st,0,.1,0);box(.52,.1,.52,st2,0,.19,0);box(.36,.1,.36,st,0,.29,0);
    const tw=(x,z,h)=>{for(let i=0;i<5;i++){const r=.055-i*.009;cyl(r*.75,r,.06,i%2?st:st2,x,.34+i*.055*h,z,8);}const cp=A(new THREE.Mesh(new THREE.ConeGeometry(.02*S,.1*S,8),st2));cp.position.set(x*S,(.34+.3*h)*S,z*S);};tw(0,0,1.5);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])tw(a*.13,b*.13,1);return{};}
  if(f==='capital'){box(.5,.03,1.0,wt,0,.015,0);const ax=A(new THREE.Mesh(new THREE.BoxGeometry(.03*S,.005*S,.92*S),exbMat('#c8641e')));ax.position.y=.033*S;for(const z of[.42,.2,-.05])box(.18,.08,.07,exbMat('#a44a32'),0,.07,z);box(.3,.12,.16,exbMat('#a44a32'),0,.09,-.3);const rf=box(.34,.03,.2,dk,0,.165,-.3);const m=A(new THREE.Mesh(new THREE.ConeGeometry(.22*S,.22*S,4),gr));m.position.set(0,.11*S,-.62*S);m.rotation.y=Math.PI/4;return{};}
  if(f==='monument'){box(.8,.03,.8,wt,0,.015,0);box(.36,.1,.36,st,0,.08,0);cyl(.03,.06,1.05,wt,0,.65,0,12);const fl=A(new THREE.Mesh(new THREE.ConeGeometry(.045*S,.14*S,10),gold));fl.position.y=1.24*S;return{glow:fl};}
  if(f==='square'){cyl(.48,.48,.02,wt,0,.01,0,32);const saf=exbMat('#e8a33c'),dots=[];for(let k=0;k<40;k++){const a=k/40*Math.PI*2,r=.3+(k%3)*.045,p=A(new THREE.Mesh(new THREE.CylinderGeometry(.013*S,.013*S,.05*S,6),saf));p.position.set(Math.cos(a)*r*S,.045*S,Math.sin(a)*r*S);dots.push(p);}box(.3,.12,.1,wt,0,.06,-.58);const cd=A(new THREE.Mesh(new THREE.SphereGeometry(.012*S,8,6),exbMat('#fff1b8',{emissive:'#ffcc55',emissiveIntensity:1.2})));cd.position.set(0,.03*S,0);return{flick:dots};}
  if(f==='network'){const rk=box(.34,1.0,.3,exbMat('#2a2d31',{roughness:.5}),0,.5,0);const leds=[];for(let i=0;i<10;i++)for(let j=0;j<3;j++){const l=A(new THREE.Mesh(new THREE.BoxGeometry(.018*S,.012*S,.004*S),exbMat('#3cff7a',{emissive:'#3cff7a',emissiveIntensity:1.4})));l.position.set((-.09+j*.09)*S,(.1+i*.085)*S,.152*S);leds.push(l);}return{leds};}
  return{};}
/* ==== v266: 입체 전시 조형물(k:'kx') — 크메르 문자 기행 전시용. 액자 없이 공간·빛·움직임으로 보여줌 ==== */
const EXB_F='"Pretendard","Apple SD Gothic Neo","Noto Sans KR",sans-serif';const KXT={},KXC={};function kxTex(u,cb){if(KXT[u]){const t=KXT[u];if(t.image&&t.image.width){cb&&cb(t);}else if(cb)(KXC[u]=KXC[u]||[]).push(cb);return t;}if(cb)(KXC[u]=KXC[u]||[]).push(cb);const t=new THREE.TextureLoader().load(u,tx=>{tx.encoding=THREE.sRGBEncoding;tx.anisotropy=4;tx.needsUpdate=true;(KXC[u]||[]).splice(0).forEach(f=>{try{f(tx);}catch(_){}});});t.encoding=THREE.sRGBEncoding;KXT[u]=t;return t;}
function kxCut(u,w,h,o){o=o||{};const m=new THREE.MeshBasicMaterial({map:kxTex(u),transparent:true,alphaTest:.03,side:THREE.DoubleSide,toneMapped:false,opacity:o.op==null?1:o.op,depthWrite:o.dw!==false,color:o.c||0xffffff});const me=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);me.renderOrder=o.ro||3;return me;}
function kxCv(w,h,px){const c=document.createElement('canvas');c.width=px;c.height=Math.round(px*h/w);const x=c.getContext('2d');const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;const m=new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide,toneMapped:false,depthWrite:false});const me=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);me.renderOrder=4;return{c,x,t,me,W:c.width,H:c.height};}
const KXF={};function kxFont(fam,txt){const k=fam;KXF[k]=KXF[k]||{txt:new Set(),p:null};const s=KXF[k];let add=false;for(const ch of txt)if(!s.txt.has(ch)){s.txt.add(ch);add=true;}if(!add&&s.p)return s.p;
  s.p=new Promise(res=>{try{const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+encodeURIComponent(fam).replace(/%20/g,'+')+'&text='+encodeURIComponent([...s.txt].join(''))+'&display=block';l.onload=()=>{document.fonts.load('40px "'+fam+'"',[...s.txt].join('')).then(()=>res(true)).catch(()=>res(false));};l.onerror=()=>res(false);document.head.appendChild(l);}catch(_){res(false);}setTimeout(()=>res(false),8000);});return s.p;}
const KXMAT={};function kxM(c,o){const k=c+JSON.stringify(o||{});return KXMAT[k]||(KXMAT[k]=exbMat(c,o));}
function kxEvery(ms,f){let last=-1e9;return t=>{const n=t*1000;if(n-last<ms)return;last=n;f(t);};}
const KXB={
/* 1. 언캐니 게이트: 앙코르 톰 남문 고푸라 + 선신·악신 줄다리기(소실점이 문에 모임) */
gate(it,G,info){const g=new THREE.Group();g.position.set(it.x,0,it.z);g.rotation.y=(it.rot||0)*Math.PI/180;G.add(g);const st=kxM('#b3a185',{roughness:.95}),st2=kxM('#9d8c72',{roughness:.95}),dk=kxM('#6f6252',{roughness:.95});
  const B=(w,h,d,m,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;g.add(b);return b;};
  const GW=it.w||.96;for(const s of[-1,1]){B(.17,1.9,.26,st,s*GW/2,.95,0);for(let k=0;k<6;k++)B(.19,.025,.28,st2,s*GW/2,.2+k*.3,0);}
  B(GW+.2,.16,.3,st,0,1.98,0);B(GW+.1,.06,.32,st2,0,2.09,0);
  /* 탑: 층층이 좁아지는 고푸라 + 사면의 얼굴 */
  [[.7,.14],[.56,.12],[.42,.11],[.28,.1]].forEach(([w,h],k)=>{B(w,h,w*.3+.06,k%2?st2:st,0,2.12+k*.12+h/2,0);});
  const face=kxCv(.34,.3,256);{const x=face.x,W=face.W,H=face.H;x.clearRect(0,0,W,H);x.strokeStyle='rgba(70,55,40,.9)';x.lineWidth=7;x.lineCap='round';
    x.beginPath();x.moveTo(W*.18,H*.42);x.quadraticCurveTo(W*.3,H*.5,W*.42,H*.42);x.moveTo(W*.58,H*.42);x.quadraticCurveTo(W*.7,H*.5,W*.82,H*.42);x.stroke();
    x.beginPath();x.moveTo(W*.5,H*.42);x.lineTo(W*.46,H*.66);x.lineTo(W*.54,H*.66);x.stroke();x.beginPath();x.moveTo(W*.32,H*.78);x.quadraticCurveTo(W*.5,H*.92,W*.68,H*.78);x.stroke();
    x.beginPath();x.moveTo(W*.12,H*.24);x.quadraticCurveTo(W*.5,H*.02,W*.88,H*.24);x.stroke();face.t.needsUpdate=true;}
  for(const s of[1,-1]){const f=face.me.clone();f.material=face.me.material;f.position.set(0,2.36,s*(.135));f.rotation.y=s>0?0:Math.PI;g.add(f);}
  /* 문 안에 떠 있는 ខ្មែរ 글자 */
  const kh=kxCut('photos/kx/khmer.webp',.5,.65);kh.position.set(0,1.38,0);g.add(kh);info(kh,it.i);
  /* 문틀 명판 */
  const pl=kxCv(.9,.13,1024);{const x=pl.x;x.clearRect(0,0,pl.W,pl.H);x.fillStyle='#3b3128';x.font='800 64px '+EXB_F;x.textAlign='center';x.textBaseline='middle';x.fillText(L('크메르 문자 기행','A Journey through Khmer Script'),pl.W/2,pl.H*.5);pl.t.needsUpdate=true;}
  for(const s of[1,-1]){const p=pl.me.clone();p.material=pl.me.material;p.position.set(0,1.985,s*.152);p.rotation.y=s>0?0:Math.PI;g.add(p);}
  /* 줄다리기: 문에서 멀어질수록 벌어지는 두 줄 — 왼쪽 선신(데바), 오른쪽 악신(아수라) */
  const N=it.n||6,ropes=[];for(const side of[-1,1]){const deva=side<0,body=deva?kxM('#c9b89a'):kxM('#5b4f45'),pts=[],figs=new THREE.Group();g.add(figs);
    for(let k=0;k<N;k++){const t=.32+k*.19,lx=side*(.2+.2*t),f=new THREE.Group();f.position.set(lx,0,t);figs.add(f);const sc=.92-k*.02;
      const leg=new THREE.Mesh(new THREE.CylinderGeometry(.03,.04,.3,8),body);leg.position.y=.15;f.add(leg);const tor=new THREE.Mesh(new THREE.CylinderGeometry(.045,.035,.24,8),body);tor.position.set(0,.4,.03);tor.rotation.x=.35;f.add(tor);
      const hd=new THREE.Mesh(new THREE.SphereGeometry(.045,10,8),body);hd.position.set(0,.56,.08);f.add(hd);const cr=new THREE.Mesh(deva?new THREE.ConeGeometry(.032,.09,8):new THREE.CylinderGeometry(.05,.03,.05,7),deva?kxM('#d8b65a'):kxM('#3a322c'));cr.position.set(0,deva?.63:.6,.08);f.add(cr);
      const arm=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,.2,6),body);arm.position.set(0,.43,-.05);arm.rotation.x=1.2;f.add(arm);f.scale.setScalar(sc);f.traverse(o=>{if(o.isMesh)o.castShadow=true;});pts.push(new THREE.Vector3(lx,.42*sc,t-.1));}
    /* 나가(바수키) 몸통 + 문 쪽 머리(부채꼴 일곱 머리) */
    const p0=pts[0].clone();p0.z-=.2;p0.y=.5;const c=new THREE.CatmullRomCurve3([p0,...pts,pts[pts.length-1].clone().add(new THREE.Vector3(side*.04,-.2,.25))]);const rope=new THREE.Mesh(new THREE.TubeGeometry(c,48,.022,8,false),kxM(deva?'#4f7f4a':'#3d5f59',{roughness:.6}));rope.castShadow=true;g.add(rope);
    const hood=new THREE.Group();hood.position.copy(p0);hood.position.y=.62;hood.position.z-=.02;g.add(hood);for(let h=0;h<7;h++){const a=(h-3)*.28,hh=new THREE.Mesh(new THREE.SphereGeometry(.03,8,6),rope.material);hh.scale.set(1,1.3,.7);hh.position.set(Math.sin(a)*.09,Math.cos(a)*.09,0);hood.add(hh);}
    ropes.push({figs,side});}
  info(g.children[0],it.i);EXB.anim.push(t=>{for(const r of ropes){const s=Math.sin(t*1.1+(r.side>0?Math.PI:0));r.figs.position.z=s*.025;r.figs.children.forEach((f,k)=>{f.rotation.x=-.12+s*.05;});}kh.rotation.y=Math.sin(t*.35)*.5;kh.position.y=1.38+Math.sin(t*.9)*.03;});},
/* 2. 바닥 지도: 계절풍이 번갈아 불고, 배가 마하발리푸람 → 말라카 → 옥에오로 가며 닿는 곳마다 'ka'가 떠오름 */
floormap(it,G,info){const w=it.w,h=it.h,g=new THREE.Group();g.position.set(it.x,0,it.z);G.add(g);
  const mm=new THREE.MeshStandardMaterial({map:kxTex('photos/kx/map.webp'),roughness:.85});const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mm);m.rotation.x=-Math.PI/2;m.position.y=.004;m.receiveShadow=true;g.add(m);info(m,it.i);
  const ov=kxCv(w,h,1024);ov.me.rotation.x=-Math.PI/2;ov.me.position.y=.009;g.add(ov.me);
  const P=(px,py)=>[px/1083,py/780];const route=[[200,312],[300,300],[425,306],[458,345],[492,402],[560,436],[597,441],[640,428],[686,392],[712,374]].map(p=>P(...p));
  const ports=[{i:0,t:L('마하발리푸람 · 팔라바','Mahabalipuram · Pallava'),f:'Noto Sans Grantha',g:'\u{11315}'},{i:6,t:L('말라카 해협 · 카위 계열','Strait of Malacca · Kawi family'),f:'Noto Sans Javanese',g:'\uA98F'},{i:9,t:L('옥에오 · 크메르','Oc Eo · Khmer'),f:'Noto Sans Khmer',g:'\u1780'}];
  ports.forEach(p=>kxFont(p.f,p.g));const seg=[];let tot=0;for(let i=1;i<route.length;i++){const d=Math.hypot((route[i][0]-route[i-1][0])*w,(route[i][1]-route[i-1][1])*h);seg.push(d);tot+=d;}
  const at=u=>{let d=u*tot;for(let i=0;i<seg.length;i++){if(d<=seg[i]){const f=d/seg[i];return[route[i][0]+(route[i+1][0]-route[i][0])*f,route[i][1]+(route[i+1][1]-route[i][1])*f];}d-=seg[i];}return route[route.length-1];};
  const portU=ports.map(p=>{let d=0;for(let i=0;i<p.i;i++)d+=seg[i];return d/tot;});
  /* 'ka' 떠오르는 글자판 */
  const pops=ports.map(p=>{const c=kxCv(.22,.2,256);c.me.position.set((route[p.i][0]-.5)*w,.05,(route[p.i][1]-.5)*h);g.add(c.me);c.me.visible=false;const dr=()=>{const x=c.x;x.clearRect(0,0,c.W,c.H);x.fillStyle='rgba(255,250,240,.9)';x.beginPath();x.arc(c.W/2,c.H*.42,c.W*.36,0,7);x.fill();x.fillStyle='#e0561e';x.font='150px "'+p.f+'",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(p.g,c.W/2,c.H*.44);x.fillStyle='#333';x.font='700 24px '+EXB_F;x.fillText(p.t,c.W/2,c.H*.9);c.t.needsUpdate=true;};dr();kxFont(p.f,p.g).then(dr);return c;});
  const arrows=[];for(let k=0;k<26;k++)arrows.push([Math.random(),Math.random(),Math.random()]);
  const T=14;EXB.anim.push(kxEvery(45,t=>{const x=ov.x,W=ov.W,H=ov.H;x.clearRect(0,0,W,H);const ph=(t%12)/12,win=ph<.5,fade=Math.min(1,Math.sin(Math.PI*((ph%.5)/.5))*1.6);
    /* 계절풍: 겨울(북동→남서, 파랑), 여름(남서→북동, 주황) */
    const col=win?'72,181,232':'240,138,90',dx=win?-1:1,dy=win?1:-1;x.lineWidth=5;x.lineCap='round';
    for(const a of arrows){const u=(a[0]+t*.05*(1+a[2]))%1,px=((a[1]+u*dx*.35)%1+1)%1*W,py=((a[0]*.9+u*dy*.35)%1+1)%1*H,L_=36+a[2]*26,al=fade*Math.sin(Math.PI*u)*.85;x.strokeStyle=`rgba(${col},${al})`;x.beginPath();x.moveTo(px,py);x.lineTo(px+dx*L_,py+dy*L_*.8);x.stroke();x.beginPath();x.moveTo(px+dx*L_,py+dy*L_*.8);x.lineTo(px+dx*L_-dx*14,py+dy*L_*.8-4);x.moveTo(px+dx*L_,py+dy*L_*.8);x.lineTo(px+dx*L_-4,py+dy*L_*.8-dy*14);x.stroke();}
    x.fillStyle=`rgba(${col},${.9*fade})`;x.font='800 30px '+EXB_F;x.textAlign='left';x.fillText(win?L('● 겨울 계절풍 (북동풍)','● Winter monsoon (from the northeast)'):L('● 여름 계절풍 (남서풍)','● Summer monsoon (from the southwest)'),W*.03,H*.06);
    /* 배와 항로 */
    const u=(t%T)/T;x.strokeStyle='rgba(224,86,30,.9)';x.lineWidth=6;x.setLineDash([2,14]);x.beginPath();for(let k=0;k<=60;k++){const p=at(Math.min(u,k/60));k?x.lineTo(p[0]*W,p[1]*H):x.moveTo(p[0]*W,p[1]*H);if(k/60>u)break;}x.stroke();x.setLineDash([]);
    const s=at(u),s2=at(Math.min(1,u+.01)),an=Math.atan2((s2[1]-s[1])*H,(s2[0]-s[0])*W);x.save();x.translate(s[0]*W,s[1]*H);x.rotate(an);x.fillStyle='#e0561e';x.beginPath();x.moveTo(22,0);x.lineTo(-16,-10);x.lineTo(-10,0);x.lineTo(-16,10);x.closePath();x.fill();x.restore();
    ov.t.needsUpdate=true;
    pops.forEach((c,k)=>{const d=u-portU[k];const on=d>=0&&d<.33;c.me.visible=on;if(on){const e=d/.33;c.me.position.y=.05+e*.3;c.me.material.opacity=e<.12?e/.12:e>.8?(1-e)/.2:1;c.me.rotation.y=Math.atan2(camera.position.x-(g.position.x+c.me.position.x),camera.position.z-(g.position.z+c.me.position.z));}});}));},
/* 3. 남인도 브라흐미 계보 나무: 아소카 기둥(뿌리, 지도 위 인도) → 팔라바 → 가지 끝 잎에 첫 다섯 글자, 차례로 빛남 */
tree(it,G,info){const M=it.map,g=new THREE.Group();G.add(g);const mp=(px,py)=>new THREE.Vector3(M.x-M.w/2+px/1083*M.w,0,M.z-M.h/2+py/780*M.h);
  const root=mp(150,185);const sand=kxM('#d9c9a8',{roughness:.7}),bark=kxM('#8a6b4c',{roughness:.8}),gold=kxM('#e6b54a',{emissive:'#a86b00',emissiveIntensity:.0});
  const pil=new THREE.Mesh(new THREE.CylinderGeometry(.03,.038,.95,12),sand);pil.position.copy(root).setY(.475);pil.castShadow=true;g.add(pil);const bell=new THREE.Mesh(new THREE.CylinderGeometry(.055,.035,.07,14),sand);bell.position.copy(root).setY(.985);g.add(bell);
  const cap=new THREE.Group();cap.position.copy(root).setY(1.03);g.add(cap);for(let k=0;k<4;k++){const a=k*Math.PI/2,l=new THREE.Mesh(new THREE.SphereGeometry(.026,8,6),gold);l.position.set(Math.cos(a)*.03,.02,Math.sin(a)*.03);cap.add(l);}const wh=new THREE.Mesh(new THREE.TorusGeometry(.03,.006,6,16),gold);wh.position.y=.075;cap.add(wh);
  info(pil,it.i);
  const S=[{k:'brahmi',n:L('브라흐미 (아소카)','Brahmi (Ashoka)'),f:'Noto Sans Brahmi',g:'\u{11013}\u{11014}\u{11015}\u{11016}\u{11017}',p:[150,185],y:1.2,r:1},
    {k:'grantha',n:L('팔라바 · 그란타','Pallava · Grantha'),f:'Noto Sans Grantha',g:'\u{11315}\u{11316}\u{11317}\u{11318}\u{11319}',p:[190,250],y:1.42,r:2},
    {k:'tamil',n:L('타밀','Tamil'),f:'Noto Sans Tamil',g:'கஙசஞட',p:[200,300],y:1.98},{k:'kannada',n:L('칸나다','Kannada'),f:'Noto Sans Kannada',g:'ಕಖಗಘಙ',p:[85,200],y:2.06},{k:'telugu',n:L('텔루구','Telugu'),f:'Noto Sans Telugu',g:'కఖగఘఙ',p:[230,195],y:2.14},{k:'malayalam',n:L('말라얄람','Malayalam'),f:'Noto Sans Malayalam',g:'കഖഗഘങ',p:[95,285],y:1.92},{k:'sinhala',n:L('싱할라','Sinhala'),f:'Noto Sans Sinhala',g:'කඛගඝඞ',p:[230,400],y:1.9},
    {k:'khmer',n:L('크메르','Khmer'),f:'Noto Sans Khmer',g:'កខគឃង',p:[690,300],y:2.2,r:3},{k:'thai',n:L('타이','Thai'),f:'Noto Sans Thai',g:'กขคฆง',p:[600,250],y:2.4},{k:'lao',n:L('라오','Lao'),f:'Noto Sans Lao',g:'ກຂຄງຈ',p:[665,195],y:2.5},{k:'myanmar',n:L('미얀마','Myanmar'),f:'Noto Sans Myanmar',g:'ကခဂဃင',p:[525,140],y:2.3},{k:'cham',n:L('참','Cham'),f:'Noto Sans Cham',g:'ꨆꨇꨈꨉꨊ',p:[765,265],y:2.1},{k:'java',n:L('자와','Javanese'),f:'Noto Sans Javanese',g:'ꦏꦑꦒꦓꦔ',p:[800,665],y:2.06},{k:'bali',n:L('발리','Balinese'),f:'Noto Sans Balinese',g:'ᬓᬔᬕᬖᬗ',p:[880,720],y:2.0}];
  const trunkTop=root.clone().setY(1.1),pall=mp(190,250).setY(1.32),lv=[];const bm=kxM('#8a6b4c',{roughness:.8});
  const branch=(a,b,r)=>{const mid=a.clone().lerp(b,.5);mid.y=Math.max(a.y,b.y)+.18;const c=new THREE.QuadraticBezierCurve3(a,mid,b);const tb=new THREE.Mesh(new THREE.TubeGeometry(c,20,r,6,false),bm.clone());g.add(tb);return tb;};
  const tb0=branch(trunkTop,pall,.014);const card=(s)=>{const c=kxCv(.24,.104,512);const dr=(on)=>{const x=c.x,W=c.W,H=c.H;x.clearRect(0,0,W,H);x.fillStyle=on?'rgba(224,86,30,.95)':'rgba(255,252,244,.92)';x.beginPath();x.moveTo(W*.5,0);x.quadraticCurveTo(W,0,W*.98,H*.5);x.quadraticCurveTo(W,H,W*.5,H);x.quadraticCurveTo(0,H,W*.02,H*.5);x.quadraticCurveTo(0,0,W*.5,0);x.fill();x.fillStyle=on?'#fff':'#2a2622';x.textAlign='center';x.textBaseline='middle';x.font='78px "'+s.f+'",sans-serif';x.fillText([...s.g].join(' '),W/2,H*.44);x.font='700 26px '+EXB_F;x.fillStyle=on?'#fff':'#8a5a3c';x.fillText(s.n,W/2,H*.86);c.t.needsUpdate=true;};dr(false);kxFont(s.f,s.g).then(()=>dr(s.on));c.dr=dr;return c;};
  for(const s of S){const p=mp(...s.p).setY(s.y),c=card(s);c.me.position.copy(p);g.add(c.me);info(c.me,Object.assign({},it.i,{t:s.n,s:[...s.g].join(' '),b:L('첫 다섯 글자예요. 아래 바닥 지도에서 이 문자를 쓰는 곳 위에 매달려 있어요.','The first five letters, hanging above where the script is used on the floor map.')}));
    let tb=null;if(s.k==='brahmi'){c.me.position.copy(root).setY(1.22);}else if(s.k==='grantha'){c.me.position.copy(pall).setY(1.45);}else{const from=(s.p[0]>400)?pall:trunkTop.clone().setY(1.15);tb=branch(from,p.clone().setY(p.y-.07),s.p[0]>400?.009:.007);}
    lv.push({s,c,tb});}
  let st=-1;EXB.anim.push(t=>{const k=Math.floor(t/2.4)%5;for(const L_ of lv){const b=L_.c.me;b.rotation.y=Math.atan2(camera.position.x-b.position.x,camera.position.z-b.position.z);}
    if(k===st)return;st=k;const on=s=>k===0?s.r===1:k===1?s.r===2:k===2?s.r===3:k===3?(s.p[0]>400):true;gold.emissiveIntensity=k===0||k===4?.9:.1;
    for(const L_ of lv){const o=on(L_.s);L_.s.on=o;L_.c.dr(o);L_.c.me.scale.setScalar(o?1.12:1);if(L_.tb){L_.tb.material.emissive=new THREE.Color(o?'#e0561e':'#000');L_.tb.material.emissiveIntensity=o?.6:0;}}tb0.material.emissive=new THREE.Color(k===1||k===2?'#e0561e':'#000');tb0.material.emissiveIntensity=.6;});},
/* 4. 바닥 손동작 표식(압사라 손: 파종→잎→꽃→열매) */
hand(it,G,info){const w=it.w||.26,m=kxCut('photos/kx/hand'+it.n+'.webp',w,w*(it.r||1),{ro:2});m.rotation.x=-Math.PI/2;m.rotation.z=-(it.rot||0)*Math.PI/180;m.position.set(it.x,.006,it.z);G.add(m);info(m,it.i);
  const halo=new THREE.Mesh(new THREE.CircleGeometry(w*.62,32),new THREE.MeshBasicMaterial({color:0xf08a4a,transparent:true,opacity:.0,depthWrite:false}));halo.rotation.x=-Math.PI/2;halo.position.set(it.x,.004,it.z);G.add(halo);
  EXB.anim.push(t=>{halo.material.opacity=.08+.1*(.5+.5*Math.sin(t*1.6+it.n));});},
/* 5. 롤레이의 둥근 글자: 나선이 그려지며 일정한 굵기의 둥근 글자가 자라남(벽에 직접) */
rolei(it,G,info){const c=kxCv(it.w,it.h,1024);c.me.position.set(it.x,it.y,it.z);c.me.rotation.y=(it.rot||0)*Math.PI/180;G.add(c.me);info(c.me,it.i);const gl=['ក','ខ','គ','ង','ច','ឆ'];kxFont('Noto Serif Khmer',gl.join(''));
  EXB.anim.push(kxEvery(40,t=>{const x=c.x,W=c.W,H=c.H,T=6,k=Math.floor(t/T)%gl.length,u=(t%T)/T;x.clearRect(0,0,W,H);
    const cx=W*.5,cy=H*.44,R=W*.3;x.lineCap='round';x.strokeStyle='rgba(176,56,28,.85)';x.lineWidth=18;x.beginPath();const n=Math.min(1,u/.55)*3.2*Math.PI*2;for(let a=0;a<=n;a+=.08){const r=R*(1-a/(3.4*Math.PI*2));const px=cx+Math.cos(a-Math.PI/2)*r,py=cy+Math.sin(a-Math.PI/2)*r;a?x.lineTo(px,py):x.moveTo(px,py);}x.stroke();
    const e=Math.max(0,Math.min(1,(u-.45)/.25))*(u>.92?(1-u)/.08:1);x.globalAlpha=e;x.fillStyle='#2a2622';x.font='420px "Noto Serif Khmer",serif';x.textAlign='center';x.textBaseline='middle';x.fillText(gl[k],cx,cy+20);x.globalAlpha=1;
    x.fillStyle='#b0381c';x.font='800 44px '+EXB_F;x.fillText(L('둥근 글자','Round letters'),cx,H*.86);x.fillStyle='#555';x.font='30px '+EXB_F;x.fillText(L('일정한 굵기 · 둥근 획 — 롤레이, 9세기','Even weight, round strokes — Lolei, 9th c.'),cx,H*.93);c.t.needsUpdate=true;}));},
/* 6. 카운디냐와 소마: 캄보디아 그림자극(스바엑) 막 위의 실루엣 이야기 */
puppet(it,G,info){const g=new THREE.Group();g.position.set(it.x,0,it.z);g.rotation.y=(it.rot||0)*Math.PI/180;G.add(g);const w=it.w||.9,h=it.h||.6,y0=it.y||1.3;
  for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.018,.02,y0+h/2+.1,8),kxM('#6b4a2f'));p.position.set(s*(w/2+.03),(y0+h/2+.1)/2,0);p.castShadow=true;g.add(p);}
  const c=kxCv(w,h,1024);c.me.material.transparent=false;c.me.position.y=y0;g.add(c.me);info(c.me,it.i);const glow=new THREE.PointLight(0xffb060,.0,1.4,2);glow.position.set(0,y0,-.3);
  const sc=[[L('꿈속에서 브라흐마가 활과 화살을 주며 동쪽으로 가라 한다','In a dream, Brahma gives him a bow and tells him to sail east'),0],[L('카운디냐가 배를 타고 동쪽 바다로 떠난다','Kaundinya sails across the eastern sea'),1],[L('소마 공주의 배를 신비한 화살로 꿰뚫는다','His arrow pierces Princess Soma’s boat'),2],[L('겉옷을 덮어 주고, 두 사람은 혼인한다','He covers her with his cloak; they marry'),3],[L('나가라자가 바닷물을 들이켜 땅이 솟고, 캄부자가 세워진다','The naga king drinks the sea; land rises — Kambuja is born'),4]];
  const fig=(x,X,Y,s,dir)=>{x.save();x.translate(X,Y);x.scale(s*(dir||1),s);x.beginPath();x.arc(0,-92,16,0,7);x.fill();x.beginPath();x.moveTo(-6,-78);x.lineTo(6,-78);x.lineTo(14,-30);x.lineTo(8,0);x.lineTo(-8,0);x.lineTo(-14,-30);x.closePath();x.fill();x.beginPath();x.moveTo(-4,-104);x.lineTo(0,-130);x.lineTo(4,-104);x.fill();x.restore();};
  const boat=(x,X,Y,s)=>{x.save();x.translate(X,Y);x.scale(s,s);x.beginPath();x.moveTo(-90,0);x.quadraticCurveTo(0,40,90,0);x.lineTo(110,-30);x.lineTo(80,-6);x.lineTo(-80,-6);x.lineTo(-110,-30);x.closePath();x.fill();x.fillRect(-3,-110,6,104);x.beginPath();x.moveTo(3,-106);x.lineTo(60,-40);x.lineTo(3,-40);x.fill();x.restore();};
  EXB.anim.push(kxEvery(45,t=>{const x=c.x,W=c.W,H=c.H,T=5.5,k=Math.floor(t/T)%sc.length,u=(t%T)/T;const g_=x.createRadialGradient(W/2,H*.45,20,W/2,H*.45,W*.65);g_.addColorStop(0,'#fff3d6');g_.addColorStop(1,'#e9a35a');x.fillStyle=g_;x.fillRect(0,0,W,H);
    x.fillStyle='rgba(30,18,10,.92)';const Y=H*.78,wav=(o)=>{x.beginPath();x.moveTo(0,H);for(let i=0;i<=40;i++)x.lineTo(i/40*W,Y+14+Math.sin(i*.7+t*2+o)*8);x.lineTo(W,H);x.fill();};
    if(k===0){fig(x,W*.32,Y,2.1);x.beginPath();x.arc(W*.66,H*.32,70,0,7);x.globalAlpha=.25+.2*Math.sin(t*3);x.fill();x.globalAlpha=1;fig(x,W*.66,Y,2.4,-1);x.lineWidth=7;x.strokeStyle='rgba(30,18,10,.92)';x.beginPath();x.arc(W*.5,H*.45,60,-1.2,1.2);x.stroke();}
    if(k===1){wav(0);boat(x,W*(.15+u*.7),Y,1.1);fig(x,W*(.15+u*.7),Y-10,1.1);}
    if(k===2){wav(1);boat(x,W*.25,Y,1);fig(x,W*.25,Y-10,1);boat(x,W*.75,Y,1);fig(x,W*.75,Y-10,1,-1);const ax=W*(.3+Math.min(1,u*1.6)*.42);x.fillRect(ax-40,Y-150,70,5);x.beginPath();x.moveTo(ax+30,Y-158);x.lineTo(ax+46,Y-148);x.lineTo(ax+30,Y-138);x.fill();}
    if(k===3){fig(x,W*.42,Y,2.2);fig(x,W*.58,Y,2.1,-1);x.beginPath();x.moveTo(W*.45,Y-180);x.quadraticCurveTo(W*.56,Y-220,W*.6,Y-110);x.lineTo(W*.52,Y-120);x.closePath();x.fill();}
    if(k===4){const r=Math.min(1,u*1.4);x.beginPath();x.moveTo(W*.15,Y+30);x.quadraticCurveTo(W*.5,Y-120*r,W*.85,Y+30);x.fill();for(let h=0;h<5;h++){const a=(h-2)*.32;x.beginPath();x.arc(W*.86+Math.sin(a)*60,Y-160+Math.cos(a)*-30,20,0,7);x.fill();}x.fillRect(W*.84,Y-150,26,170);x.beginPath();x.moveTo(W*.5-40,Y-120*r);x.lineTo(W*.5,Y-120*r-90);x.lineTo(W*.5+40,Y-120*r);x.fill();}
    x.fillStyle='rgba(255,246,230,.92)';x.fillRect(0,H*.88,W,H*.12);x.fillStyle='#3b2516';x.font='700 30px '+EXB_F;x.textAlign='center';x.textBaseline='middle';x.fillText((k+1)+' / 5 · '+sc[k][0],W/2,H*.94);c.t.needsUpdate=true;}));},
/* 7. 프놈 쿨렌: 링가·요니가 새겨진 바닥 위로 물이 흐름 */
kulen(it,G,info){const w=it.w,h=it.h,g=new THREE.Group();g.position.set(it.x,0,it.z);G.add(g);const bed=new THREE.Mesh(new THREE.BoxGeometry(w,.02,h),kxM('#6e6a5c',{roughness:.95}));bed.position.y=.01;bed.receiveShadow=true;g.add(bed);info(bed,it.i);
  const ym=kxM('#8d8775',{roughness:.9}),lm=kxM('#a39d88',{roughness:.8});const nx=Math.max(2,Math.round(w/.11)),nz=Math.max(3,Math.round(h/.11));for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const px=-w/2+(i+.5)*w/nx,pz=-h/2+(j+.5)*h/nz;const y=new THREE.Mesh(new THREE.BoxGeometry(.06,.012,.06),ym);y.position.set(px,.026,pz);g.add(y);const l=new THREE.Mesh(new THREE.CylinderGeometry(.013,.016,.03,10),lm);l.position.set(px,.045,pz);g.add(l);}
  const c=kxCv(w,h,256);c.me.rotation.x=-Math.PI/2;c.me.position.y=.064;c.me.material.opacity=.75;g.add(c.me);
  EXB.anim.push(kxEvery(50,t=>{const x=c.x,W=c.W,H=c.H;x.clearRect(0,0,W,H);x.fillStyle='rgba(120,190,215,.32)';x.fillRect(0,0,W,H);x.strokeStyle='rgba(235,250,255,.55)';x.lineWidth=2;for(let k=0;k<26;k++){const yy=((k*37+t*60)%(H+40))-20,xx=(k*53)%W;x.beginPath();x.moveTo(xx,yy);x.quadraticCurveTo(xx+10,yy+14,xx+2,yy+30);x.stroke();}c.t.needsUpdate=true;}));},
/* 8. 팜잎책 만들기: 11단계 그림이 차례로 벽 위에 그려지고, 아래 줄에서 현재 단계가 빛남 */
palm(it,G,info){const g=new THREE.Group();g.position.set(it.x,0,it.z);g.rotation.y=(it.rot||0)*Math.PI/180;G.add(g);const N=11,big=[],sm=[];const bw=it.w||.9,bh=it.h||.62;
  for(let i=1;i<=N;i++){const u='photos/kx/step'+String(i).padStart(2,'0')+'.webp';const m=kxCut(u,bw,bh,{op:0,dw:false});m.position.set(0,it.y||1.62,0);m.material.transparent=true;m.visible=false;g.add(m);kxTex(u,tx=>{const a=tx.image.width/tx.image.height;let w_=bw,h_=bw/a;if(h_>bh){h_=bh;w_=bh*a;}m.scale.set(w_/bw,h_/bh,1);});big.push(m);info(m,Object.assign({},it.i,{img:u}));
    const s=kxCut(u,.1,.08,{op:.45});const cols=N,sx=-bw/2+(i-.5)*bw/cols;s.position.set(sx,(it.y||1.62)-bh/2-.1,0);g.add(s);kxTex(u,tx=>{const a=tx.image.width/tx.image.height;s.scale.set(Math.min(1,.8*a),Math.min(1,1/a*1.25)*1,1);});sm.push(s);info(s,Object.assign({},it.i,{img:u}));}
  const num=kxCv(.2,.1,256);num.me.position.set(-bw/2+.08,(it.y||1.62)+bh/2-.02,0);g.add(num.me);
  let cur=-1;EXB.anim.push(t=>{const T=3.2,k=Math.floor(t/T)%N,u=(t%T)/T;for(let i=0;i<N;i++){const m=big[i],on=i===k,pv=i===(k+N-1)%N;m.visible=on||(pv&&u<.18);m.material.opacity=on?Math.min(1,u/.18):pv?1-u/.18:0;m.position.z=on?.002:0;sm[i].material.opacity=on?1:.35;sm[i].position.y=(it.y||1.62)-bh/2-.1+(on?.015:0);}
    if(k!==cur){cur=k;const x=num.x;x.clearRect(0,0,num.W,num.H);x.fillStyle='#e0561e';x.font='800 70px '+EXB_F;x.textBaseline='middle';x.fillText((k+1)+' / '+N,8,num.H/2);num.t.needsUpdate=true;}});},
/* 9. 팜잎책 실물: 잎 묶음이 부채처럼 펼쳐졌다 접힘 */
palmbook(it,G,info){const g=new THREE.Group();g.position.set(it.x,0,it.z);g.rotation.y=(it.rot||0)*Math.PI/180;G.add(g);const stand=new THREE.Mesh(new THREE.CylinderGeometry(.14,.17,.62,20),kxM('#8a5a3a',{roughness:.6}));stand.position.y=.31;stand.castShadow=true;g.add(stand);
  const lm=kxM('#d9b77a',{roughness:.8}),lines=kxM('#3a2c22'),leaves=[],N=14;const piv=new THREE.Group();piv.position.set(-.15,.66,0);g.add(piv);for(let k=0;k<N;k++){const p=new THREE.Group();piv.add(p);const l=new THREE.Mesh(new THREE.BoxGeometry(.34,.003,.045),lm);l.position.x=.15;p.add(l);const ln=new THREE.Mesh(new THREE.BoxGeometry(.28,.0035,.003),lines);ln.position.set(.16,.0002,.008);p.add(ln);const ln2=ln.clone();ln2.position.z=-.01;p.add(ln2);p.position.y=k*.0036;leaves.push(p);}
  const cover=new THREE.Mesh(new THREE.BoxGeometry(.35,.012,.05),kxM('#4a2e1c'));cover.position.set(0,.655,0);g.add(cover);const cord=new THREE.Mesh(new THREE.TorusGeometry(.03,.004,6,16),kxM('#b0381c'));cord.rotation.x=Math.PI/2;cord.position.set(-.13,.7,0);g.add(cord);
  info(stand,it.i);leaves.forEach(p=>info(p,it.i));EXB.anim.push(t=>{const e=.5-.5*Math.cos(t*.6);leaves.forEach((p,k)=>{p.rotation.y=-(k/(N-1))*1.6*e;p.position.y=k*.0036+e*k*.0006;});});},
/* 10. 모니터: 팜잎책 제작 다큐멘터리 영상 */
monitor(it,G,info){const g=new THREE.Group();g.position.set(it.x,0,it.z);g.rotation.y=(it.rot||0)*Math.PI/180;G.add(g);const bk=kxM('#1d1d1f',{roughness:.4});const leg=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,1.02,10),bk);leg.position.y=.51;g.add(leg);const ft=new THREE.Mesh(new THREE.CylinderGeometry(.16,.18,.02,20),bk);ft.position.y=.01;g.add(ft);
  const bz=new THREE.Mesh(new THREE.BoxGeometry(.56,.34,.03),bk);bz.position.y=1.2;bz.castShadow=true;g.add(bz);const c=kxCv(.52,.3,512);c.me.material.transparent=false;c.me.position.set(0,1.2,.016);g.add(c.me);
  const im=new Image();im.crossOrigin='anonymous';let ok=false;im.onload=()=>{ok=true;};im.src='https://i.ytimg.com/vi/'+it.yt+'/hqdefault.jpg';
  EXB.anim.push(kxEvery(80,t=>{const x=c.x,W=c.W,H=c.H;x.fillStyle='#111';x.fillRect(0,0,W,H);if(ok){try{const r=Math.max(W/im.width,H/im.height),w=im.width*r,h=im.height*r;x.drawImage(im,(W-w)/2,(H-h)/2,w,h);}catch(_){}}x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,0,W,H);const p=1+.08*Math.sin(t*3);x.fillStyle='rgba(224,86,30,.95)';x.beginPath();x.arc(W/2,H/2,42*p,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.moveTo(W/2-12,H/2-20);x.lineTo(W/2+22,H/2);x.lineTo(W/2-12,H/2+20);x.fill();x.font='700 22px '+EXB_F;x.textAlign='center';x.fillText(L('팜잎책 제작 다큐멘터리 · Sleok Rith, My Life','Palm-leaf book documentary · Sleok Rith, My Life'),W/2,H-22);c.t.needsUpdate=true;}));
  info(bz,it.i);info(c.me,it.i);},
/* 11. 두 필기법: 붓(북인도식, 가로 빨랫줄) vs 철필(남인도식, 둥근 획) — 같은 'ka'가 나란히 새겨짐 */
write(it,G,info){const g=new THREE.Group();g.position.set(it.x,0,it.z);g.rotation.y=(it.rot||0)*Math.PI/180;G.add(g);const rows=[{f:'Noto Serif Devanagari',t:'क ख ग घ',n:L('붓과 잉크 · 북인도식(네팔)','Brush & ink · North Indian (Nepal)'),tool:'brush'},{f:'Noto Serif Khmer',t:'ក ខ គ ឃ',n:L('철필로 새기고 기름을 채움 · 남인도식(캄보디아)','Stylus & oil · South Indian (Cambodia)'),tool:'stylus'}];
  const W_=it.w||.8;rows.forEach((r,k)=>{kxFont(r.f,r.t);const y=(it.y||1.6)-k*.27;const c=kxCv(W_,.2,1024);c.me.position.set(0,y,0);g.add(c.me);info(c.me,it.i);
    const tool=new THREE.Group();g.add(tool);if(r.tool==='brush'){const h=new THREE.Mesh(new THREE.CylinderGeometry(.007,.007,.16,8),kxM('#8a5a3a'));h.position.y=.09;tool.add(h);const tip=new THREE.Mesh(new THREE.ConeGeometry(.01,.03,8),kxM('#222'));tip.rotation.x=Math.PI;tip.position.y=.0;tool.add(tip);}else{const h=new THREE.Mesh(new THREE.CylinderGeometry(.005,.002,.18,8),kxM('#9aa0a6',{metalness:.7,roughness:.3}));h.position.y=.09;tool.add(h);}
    tool.rotation.z=-.5;EXB.anim.push(kxEvery(40,t=>{const x=c.x,Wc=c.W,H=c.H,T=5,u=(t%T)/T;x.clearRect(0,0,Wc,H);const lg=x.createLinearGradient(0,0,0,H);lg.addColorStop(0,'#e7cf98');lg.addColorStop(1,'#cfae6c');x.fillStyle=lg;x.beginPath();x.roundRect?x.roundRect(0,H*.08,Wc,H*.84,30):x.rect(0,H*.08,Wc,H*.84);x.fill();x.strokeStyle='rgba(120,90,50,.25)';x.lineWidth=2;for(let i=1;i<6;i++){x.beginPath();x.moveTo(0,H*.08+i*H*.14);x.lineTo(Wc,H*.08+i*H*.14);x.stroke();}
      x.save();x.beginPath();x.rect(0,0,Wc*Math.min(1,u/.75),H);x.clip();x.fillStyle=r.tool==='brush'?'#1a1a1a':'#2a1e14';x.font='110px "'+r.f+'",serif';x.textAlign='left';x.textBaseline='middle';x.fillText(r.t,Wc*.05,H*.5);x.restore();x.fillStyle='rgba(60,40,20,.85)';x.font='700 26px '+EXB_F;x.textAlign='right';x.fillText(r.n,Wc*.97,H*.18);c.t.needsUpdate=true;
      const e=Math.min(1,u/.75);tool.position.set(-W_/2+.04+e*(W_*.62),y+.02+Math.sin(t*20)*.004,.03);tool.visible=u<.8;}));});},
/* 12. 몸을 닮은 자음: 투명 행잉 배너 세 장(몸·자음·자음)이 겹쳤다 벌어지며 글자가 몸의 자리에 맞춰짐 */
body(it,G,info){const g=new THREE.Group();g.position.set(it.x,0,it.z);g.rotation.y=(it.rot||0)*Math.PI/180;G.add(g);const w=it.w||.5,h=w*6519.69/2834.65,y0=it.y||.32;const layers=[1,2,4];
  const sheets=layers.map((n,k)=>{const sg=new THREE.Group();g.add(sg);const film=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.12,roughness:.08,metalness:0,side:THREE.DoubleSide,depthWrite:false}));film.position.y=y0+h/2;sg.add(film);
    const art=kxCut('photos/kx/body'+n+'.webp',w,h,{ro:5,dw:false});art.material.transparent=true;art.position.y=y0+h/2;art.position.z=.001;sg.add(art);info(art,it.i);info(film,it.i);
    const rod=new THREE.Mesh(new THREE.BoxGeometry(w+.01,.008,.008),kxM('#d8dde2',{metalness:.3}));rod.position.y=y0+h+.005;sg.add(rod);for(const s of[-1,1]){const wire=new THREE.Mesh(new THREE.CylinderGeometry(.0012,.0012,2.7-(y0+h),4),kxM('#aaa'));wire.position.set(s*w*.45,y0+h+(2.7-(y0+h))/2,0);sg.add(wire);}
    const tab=kxCv(.06,.1,128);{const x=tab.x;x.clearRect(0,0,tab.W,tab.H);x.fillStyle='#e0561e';x.beginPath();x.moveTo(0,tab.H);x.lineTo(0,tab.W/2);x.arc(tab.W/2,tab.W/2,tab.W/2,Math.PI,0);x.lineTo(tab.W,tab.H);x.fill();x.fillStyle='#fff';x.textAlign='center';x.font='700 30px '+EXB_F;x.fillText(String(k+1),tab.W/2,tab.W*.62);x.font='64px "Noto Sans Khmer",sans-serif';x.fillText(['១','២','៣'][k],tab.W/2,tab.H*.78);tab.t.needsUpdate=true;}tab.me.position.set(w*.36,y0+h-.08,.002);sg.add(tab.me);return sg;});
  kxFont('Noto Sans Khmer','១២៣');const sp=kxM('#f2f2f2',{roughness:.4});for(const s of[-1,1]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.06,12),sp);l.rotation.x=Math.PI/2.6;l.position.set(s*.25,.06,.6);g.add(l);}
  EXB.anim.push(t=>{const e=.5-.5*Math.cos(t*.5);sheets.forEach((s,k)=>{s.position.z=-(k)*(.03+e*.22);s.position.x=(k-1)*e*.06;s.rotation.z=Math.sin(t*.7+k)*.006;});});},
/* 13. 갈림길 표지: 로마자(베트남) / 참 문자 / 크메르 문자 */
sign(it,G,info){const g=new THREE.Group();g.position.set(it.x,0,it.z);g.rotation.y=(it.rot||0)*Math.PI/180;G.add(g);const post=new THREE.Mesh(new THREE.CylinderGeometry(.022,.026,1.75,10),kxM('#7a5a3c'));post.position.y=.875;post.castShadow=true;g.add(post);info(post,it.i);
  const arms=[{t:'A',n:L('로마자 · 베트남 국어','Latin · Vietnamese Quốc ngữ'),g:'Ka',f:EXB_F,a:-.9,c:'#8a8f96'},{t:'B',n:L('참 문자','Cham script'),g:'ꨆ',f:'Noto Sans Cham',a:.35,c:'#8a8f96'},{t:'C',n:L('크메르 문자','Khmer script'),g:'ក',f:'Noto Sans Khmer',a:2.2,c:'#e0561e'}];const bs=[];
  arms.forEach((A,k)=>{kxFont(A.f,A.g);const c=kxCv(.5,.11,512);const dr=(on)=>{const x=c.x,W=c.W,H=c.H;x.clearRect(0,0,W,H);x.fillStyle=on?A.c:'#f4efe4';x.beginPath();x.moveTo(0,0);x.lineTo(W*.9,0);x.lineTo(W,H/2);x.lineTo(W*.9,H);x.lineTo(0,H);x.fill();x.fillStyle=on?'#fff':'#333';x.font='800 48px '+EXB_F;x.textBaseline='middle';x.fillText(A.t,14,H/2);x.font='60px "'+A.f+'",sans-serif';x.fillText(A.g,70,H/2+4);x.font='700 30px '+EXB_F;x.fillText(A.n,140,H/2);c.t.needsUpdate=true;};dr(false);kxFont(A.f,A.g).then(()=>dr(false));c.dr=dr;const arm=new THREE.Group();arm.position.y=1.55-k*.15;arm.rotation.y=A.a;g.add(arm);c.me.material.side=THREE.FrontSide;c.me.position.set(.27,0,.002);arm.add(c.me);const bk=new THREE.Mesh(c.me.geometry,c.me.material);bk.rotation.y=Math.PI;bk.scale.x=-1;bk.position.set(.27,0,-.002);arm.add(bk);info(c.me,it.i);info(bk,it.i);bs.push(c);});
  let s=-1;EXB.anim.push(t=>{const k=Math.floor(t/2)%4;if(k===s)return;s=k;bs.forEach((c,i)=>c.dr(k===3?i===2:i===k));});},
/* 14. 단절: 어두운 모퉁이에서 글자가 흩어져 사라짐 */
rupture(it,G,info){const g=new THREE.Group();g.position.set(it.x,0,it.z);G.add(g);const dark=kxM('#121212',{roughness:1});const fl=new THREE.Mesh(new THREE.CircleGeometry(it.r||.6,40),dark);fl.rotation.x=-Math.PI/2;fl.position.y=.005;g.add(fl);info(fl,it.i);
  for(const w of it.walls||[]){const p=new THREE.Mesh(new THREE.PlaneGeometry(w.w,2.2),dark);p.position.set(w.x-it.x,1.1,w.z-it.z);p.rotation.y=(w.rot||0)*Math.PI/180;g.add(p);info(p,it.i);}
  const gl='កខគឃងចឆជឈញដឋឌឍណតថទធនបផពភមយរលវសហឡអ';kxFont('Noto Sans Khmer',gl);const N=22,ps=[];const lm=new THREE.PointLight(0xff5530,.5,1.2,2);lm.position.set(0,.5,0);g.add(lm);
  for(let k=0;k<N;k++){const c=kxCv(.1,.1,128),ch=gl[k%gl.length];const dr=()=>{const x=c.x;x.clearRect(0,0,c.W,c.H);x.fillStyle='#f2e6d8';x.font='96px "Noto Sans Khmer",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ch,c.W/2,c.H/2);c.t.needsUpdate=true;};dr();kxFont('Noto Sans Khmer',gl).then(dr);c.me.material=c.me.material.clone();g.add(c.me);ps.push({c,a:Math.random()*7,r:.1+Math.random()*(it.r||.6)*.8,s:.2+Math.random()*.5,o:Math.random()});}
  EXB.anim.push(t=>{for(const p of ps){const u=((t*.12*p.s)+p.o)%1;p.c.me.position.set(Math.cos(p.a+u*1.5)*p.r*(1+u*.6),1.9-u*1.75+Math.sin(t+p.a)*.03,Math.sin(p.a+u*1.5)*p.r*(1+u*.6));p.c.me.rotation.set(u*2,p.a+u*3,u);p.c.me.material.opacity=u<.15?u/.15:(1-u)*(1-u)*1.1;p.c.me.scale.setScalar(1-u*.6);}lm.intensity=.35+.15*Math.sin(t*5)*Math.sin(t*1.3);});},
/* 15. 폰트로 다시 태어나는 글자: 같은 인사말이 여러 크메르 글꼴로 바뀌어 감 */
fonts(it,G,info){const c=kxCv(it.w,it.h,1024);c.me.position.set(it.x,it.y,it.z);c.me.rotation.y=(it.rot||0)*Math.PI/180;G.add(c.me);info(c.me,it.i);const word='សុខសប្បាយទេ';const F=['Moul','Koulen','Angkor','Bokor','Preahvihear','Siemreap','Battambang','Taprom','Fasthand','Moulpali','Dangrek','Hanuman','Kantumruy Pro','Noto Serif Khmer'];F.forEach(f=>kxFont(f,word));
  EXB.anim.push(kxEvery(40,t=>{const x=c.x,W=c.W,H=c.H,T=2.2,k=Math.floor(t/T)%F.length,u=(t%T)/T;x.clearRect(0,0,W,H);const dr=(f,al,dy)=>{x.globalAlpha=al;x.fillStyle='#1d1d1b';x.font='150px "'+f+'",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(word,W/2,H*.44+dy);};
    const e=Math.min(1,u/.25);if(e<1)dr(F[(k+F.length-1)%F.length],1-e,-30*e);dr(F[k],e,30*(1-e));x.globalAlpha=1;x.fillStyle='#e0561e';x.font='800 40px '+EXB_F;x.fillText(F[k],W/2,H*.8);x.fillStyle='#555';x.font='28px '+EXB_F;x.fillText(L('“안녕하세요” — 잿더미를 지나 폰트로 다시 태어난 글자들','“Hello” — letters reborn as fonts after the ashes'),W/2,H*.9);c.t.needsUpdate=true;}));},
/* 16. 크메르 문자 보기집: 공중에 도는 글자 카드 고리 */
ring(it,G,info){const g=new THREE.Group();g.position.set(it.x,it.y||1.55,it.z);G.add(g);const L_=it.src||[],N=L_.length,R=it.r||.32,cw=it.cw||.17,ch=cw*510/708;
  L_.forEach((u,k)=>{const a=k/N*Math.PI*2;const m=new THREE.Mesh(new THREE.PlaneGeometry(cw,ch),new THREE.MeshBasicMaterial({map:kxTex(u),side:THREE.DoubleSide,toneMapped:false}));m.position.set(Math.sin(a)*R,Math.sin(a*3)*.03,Math.cos(a)*R);m.rotation.y=a;g.add(m);info(m,Object.assign({},it.i,{img:u}));});
  const ax=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,2.7-(it.y||1.55),4),kxM('#aaa'));ax.position.y=(2.7-(it.y||1.55))/2+.05;g.add(ax);EXB.anim.push(t=>{g.rotation.y=t*.18;});},
/* 벽에 직접 붙인 그래픽(배경 투명, 액자 없음) */
cutw(it,G,info){const w=it.w||.6,m=kxCut(it.src,w,w*.7);m.position.set(it.x,it.y||1.5,it.z);m.rotation.y=(it.rot||0)*Math.PI/180;G.add(m);kxTex(it.src,tx=>{m.scale.y=(tx.image.height/tx.image.width)/.7;});info(m,it.i);},
/* 17. 출구 책 선반 */
shelf(it,G,info){const g=new THREE.Group();g.position.set(it.x,0,it.z);g.rotation.y=(it.rot||0)*Math.PI/180;G.add(g);const wd=kxM('#c9a77c',{roughness:.7});const sh=new THREE.Mesh(new THREE.BoxGeometry(it.w||.5,.025,.2),wd);sh.position.y=it.y||.95;sh.castShadow=true;g.add(sh);for(const s of[-1,1]){const b=new THREE.Mesh(new THREE.BoxGeometry(.02,.12,.18),wd);b.position.set(s*((it.w||.5)/2-.01),(it.y||.95)-.07,0);g.add(b);}
  const bw=.13,bh=.19,bd=.02;const cov=new THREE.MeshStandardMaterial({map:kxTex('photos/bk/1.webp'),roughness:.6});const side=kxM('#f4efe4');for(let k=0;k<3;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bd),[side,side,side,side,cov,side]);b.position.set(-.13+k*.13,(it.y||.95)+.0125+bh/2,.02-k*.01);b.rotation.x=-.18;b.castShadow=true;g.add(b);info(b,it.i);}
  const tx=kxCv(.5,.16,512);{const x=tx.x;x.clearRect(0,0,tx.W,tx.H);x.fillStyle='#1d1d1b';x.font='800 40px '+EXB_F;x.textAlign='center';x.fillText(L('『크메르 문자 기행』','A Journey through Khmer Script'),tx.W/2,tx.H*.42);x.font='26px '+EXB_F;x.fillStyle='#e0561e';x.fillText(L('책을 누르면 책 정보와 구매 링크','Tap a book for details and where to buy'),tx.W/2,tx.H*.78);tx.t.needsUpdate=true;}tx.me.position.set(0,(it.y||.95)+.36,-.08);g.add(tx.me);info(tx.me,it.i);}
};

/* ---- 전시 짓기 ---- */
function exbBuild(){EXB.g=null;EXB.anim=[];EXB.pick=[];const B=EXH.cur;if(!B||!Array.isArray(B.items))return;EXB.data=B;const G=new THREE.Group();G.userData.exb=1;staffG.add(G);EXB.g=G;
  const info=(o,i)=>{if(!i)return;o.traverse(m=>{if(m.isMesh)m.userData.exi=i;});EXB.pick.push(o);};
  for(const it of B.items){const k=it.k;
    if(k==='panel'){const P=it,m=new THREE.Mesh(new THREE.PlaneGeometry(P.w,P.h),new THREE.MeshStandardMaterial({map:exbCanvas(P),roughness:.88}));m.position.set(P.x,P.y||1.45,P.z);m.rotation.y=(P.rot||0)*Math.PI/180;m.receiveShadow=true;m.userData.exP=P;G.add(m);if(P.d==='map')EXB.mapPanel={m,P};info(m,P.i);
      const fr=new THREE.Mesh(new THREE.BoxGeometry(P.w+.02,P.h+.02,.012),exbMat('#e7e1d4'));fr.position.copy(m.position);fr.rotation.copy(m.rotation);fr.translateZ(-.008);G.add(fr);}
    else if(k==='rings'){const mats=[];it.r.forEach((r,i)=>{const w=it.w||.02,m=new THREE.Mesh(new THREE.RingGeometry(r-w/2,r+w/2,96),new THREE.MeshBasicMaterial({color:new THREE.Color(it.c[i]||'#c8641e'),transparent:true,opacity:.35,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(it.x,.006+i*.0004,it.z);G.add(m);mats.push(m.material);
        if(it.lab&&it.lab[i]){const c=document.createElement('canvas');c.width=512;c.height=96;const x=c.getContext('2d');x.fillStyle=it.c[i]||'#c8641e';x.font=EXB_FONT(52,800);x.textAlign='center';x.textBaseline='middle';x.fillText(LANG==='en'&&it.labe?it.labe[i]:it.lab[i],256,50);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const lb=new THREE.Mesh(new THREE.PlaneGeometry(.26,.049),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));lb.rotation.x=-Math.PI/2;const a=(it.la||-90)*Math.PI/180;lb.rotation.z=-a-Math.PI/2;lb.position.set(it.x+Math.cos(a)*(r+.045),.008,it.z+Math.sin(a)*(r+.045));G.add(lb);}});
      EXB.anim.push(t=>{const e=Math.min(1,EXB.inT/2.2);mats.forEach((m,i)=>{const on=Math.max(0,Math.min(1,(e*mats.length-i)*1.2));m.opacity=.18+.3*on+.08*on*Math.sin(t*1.6-i*.9);});});}
    else if(k==='meru'&&it.ax&&typeof AXM!=='undefined'){/* v263: 원문 모형 그대로의 메루 */const g=new THREE.Group();g.position.set(it.x,0,it.z);g.rotation.y=(it.rot||0)*Math.PI/180;G.add(g);const S=it.s||.18,Hm=2.37*S;g.add(AXM.build('meru',S));
      const star=new THREE.Mesh(new THREE.SphereGeometry(.03,10,8),new THREE.MeshBasicMaterial({color:'#fff6d8'}));star.position.y=2.55;g.add(star);
      const bm=new THREE.MeshBasicMaterial({color:'#ffe9a8',transparent:true,opacity:.12,blending:THREE.AdditiveBlending,depthWrite:false}),beam=new THREE.Mesh(new THREE.CylinderGeometry(.015,.09,2.55-Hm,16,1,true),bm);beam.position.y=(2.55+Hm)/2;g.add(beam);
      info(g,it.i);EXB.anim.push(t=>{bm.opacity=.06+.06*(.5+.5*Math.sin(t*1.3));star.scale.setScalar(1+.25*Math.sin(t*3.1));});}
    else if(k==='meru'){const g=new THREE.Group();g.position.set(it.x,0,it.z);G.add(g);const R=it.r||.42,Hm=it.h||1.2;
      const water=new THREE.Mesh(new THREE.CircleGeometry(R*1.45,72),new THREE.MeshStandardMaterial({color:'#8fb9c9',roughness:.15,transparent:true,opacity:.82}));water.rotation.x=-Math.PI/2;water.position.y=.004;g.add(water);
      for(let i=0;i<7;i++){const rr=R*1.02+i*R*.06,ri=new THREE.Mesh(new THREE.TorusGeometry(rr,.008+.002*(7-i),6,96),exbMat(i%2?'#b7a98f':'#a1937a'));ri.rotation.x=-Math.PI/2;ri.position.y=.012;ri.scale.z=1.6;g.add(ri);}
      const tiers=7;for(let i=0;i<tiers;i++){const t=i/tiers,r0=R*(1-t*.82),r1=R*(1-(i+1)/tiers*.82),h=Hm/tiers,m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,h,8),exbMat(i===tiers-1?'#d8b04a':['#cdbfa6','#c2b396','#cdbfa6','#b9a98c','#cdbfa6','#c2b396'][i]||'#cdbfa6',i===tiers-1?{metalness:.35,roughness:.4}:{}));m.position.y=h/2+i*h;m.rotation.y=Math.PI/8;m.castShadow=m.receiveShadow=true;g.add(m);}
      const sum=new THREE.Mesh(new THREE.OctahedronGeometry(.05),exbMat('#f2d173',{emissive:'#f2c14a',emissiveIntensity:.6,metalness:.4}));sum.position.y=Hm+.07;g.add(sum);
      const star=new THREE.Mesh(new THREE.SphereGeometry(.03,12,8),new THREE.MeshBasicMaterial({color:'#fff6d8'}));star.position.y=2.55;g.add(star);
      const bm=new THREE.MeshBasicMaterial({color:'#ffe9a8',transparent:true,opacity:.12,blending:THREE.AdditiveBlending,depthWrite:false}),beam=new THREE.Mesh(new THREE.CylinderGeometry(.02,.16,2.55-Hm-.07,24,1,true),bm);beam.position.y=(2.55+Hm+.07)/2;g.add(beam);
      info(g,it.i);EXB.anim.push(t=>{sum.rotation.y=t*.6;bm.opacity=.07+.06*(.5+.5*Math.sin(t*1.3));star.scale.setScalar(1+.25*Math.sin(t*3.1));});}
    else if(k==='model'){const g=new THREE.Group();g.position.set(it.x,0,it.z);g.rotation.y=(it.rot||0)*Math.PI/180;G.add(g);const ph=it.ph!=null?it.ph:.8,pw=it.pw||.3;if(ph>0){const pl=new THREE.Mesh(new THREE.BoxGeometry(pw,ph,pw),exbMat('#f4f1ea'));pl.position.y=ph/2;pl.castShadow=pl.receiveShadow=true;g.add(pl);}else if(it.ax){}else{/* v262: 진열대 없이 바닥(동심원 위)에 바로 — 발치에 얇은 받침판 */const bs=new THREE.Mesh(new THREE.CylinderGeometry(pw*.62,pw*.62,.008,28),exbMat('#efe9dc'));bs.position.y=.004;bs.receiveShadow=true;g.add(bs);}
      const mg=new THREE.Group();mg.position.y=ph;g.add(mg);const AX=typeof AXM!=='undefined'&&AXM.has(it.f)&&it.ax;if(AX){mg.add(AXM.build(it.f,it.s||.055));}const A_=AX?{}:exbModel(it.f,mg,(it.s||.26));
      if(it.n){const c=document.createElement('canvas');c.width=512;c.height=200;const x=c.getContext('2d');x.fillStyle='#fbf8f1';x.fillRect(0,0,512,200);x.fillStyle='#c8641e';x.font=EXB_FONT(30,700);x.fillText(LANG==='en'&&it.e2?it.e2:(it.e||''),28,52);x.fillStyle='#1d1c1a';x.font=EXB_FONT(58,800);x.fillText(LANG==='en'&&it.ne?it.ne:it.n,28,118);x.fillStyle='#6a655c';x.font=EXB_FONT(30,600);x.fillText(LANG==='en'&&it.se?it.se:(it.sb||''),28,166);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
        const lb=new THREE.Mesh(new THREE.PlaneGeometry(pw*.92,pw*.92*200/512),new THREE.MeshBasicMaterial({map:t,side:ph>0?THREE.FrontSide:THREE.DoubleSide}));if(ph>0)lb.position.set(0,ph*.72,pw/2+.002);else if(AX){/* v263: 명패는 모형 앞(바깥쪽) 바닥에 비스듬히 */lb.position.set(0,.035,pw*.5+.075);lb.rotation.x=-1.0;lb.scale.setScalar(.82);}else{/* 바닥 명패: 모형 옆(시계 반대 방향)에 비스듬히 세움 */lb.position.set(pw*.78,.055,pw*.18);lb.rotation.x=-.5;lb.scale.setScalar(.78);}g.add(lb);}
      info(g,it.i);const t0=Math.random()*6;if(A_.spin)EXB.anim.push(t=>{A_.spin.rotation.y=t*1.2;});if(A_.glow)EXB.anim.push(t=>{A_.glow.scale.setScalar(1+.12*Math.sin(t*4+t0));});
      if(A_.leds)EXB.anim.push(t=>{A_.leds.forEach((l,i)=>{l.material.emissiveIntensity=((Math.sin(t*7+i*1.7)+Math.sin(t*3.3+i))>.6)?1.6:.15;});});
      if(A_.flick)EXB.anim.push(t=>{A_.flick.forEach((p,i)=>{p.position.y=(.045+.006*Math.max(0,Math.sin(t*2+i*.6)))*(it.s||.26);});});}
    else if(k==='compass'){for(const[ko,en,ang]of[['북','N',90],['동','E',0],['남','S',-90],['서','W',180]]){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='rgba(120,100,70,.85)';x.font=EXB_FONT(64,800);x.textAlign='center';x.textBaseline='middle';x.fillText(LANG==='en'?en:ko+' '+en,128,66);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const m=new THREE.Mesh(new THREE.PlaneGeometry(.12,.06),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));const a=ang*Math.PI/180;m.rotation.x=-Math.PI/2;m.rotation.z=a-Math.PI/2;m.position.set(it.x+Math.cos(a)*it.r,.009,it.z-Math.sin(a)*it.r);G.add(m);}}
    else if(k==='kx'){try{if(KXB[it.f])KXB[it.f](it,G,info);}catch(e){console.warn('kx',it.f,e);}}
    else if(k==='img'){/* v264: 이미지 작품 — 벽 액자 / 천장에 매단 양면 배너(hang) / 여러 장이 닦아내듯 넘어가는 판(fl) */
      const g=new THREE.Group();g.position.set(it.x,it.y||1.45,it.z);g.rotation.y=(it.rot||0)*Math.PI/180;G.add(g);const w=it.w||.5,h=it.h||.72;
      const mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,emissive:0x5a5a5a,side:it.two?THREE.DoubleSide:THREE.FrontSide});const pl=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);pl.userData.exP=it;g.add(pl);info(pl,it.i);
      if(it.fl&&it.fl.length){const cw=512,ch=Math.round(cw*h/w),c=document.createElement('canvas');c.width=cw;c.height=ch;const x=c.getContext('2d');x.fillStyle=it.bg||'#fdfbe8';x.fillRect(0,0,cw,ch);const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;mat.map=tx;mat.emissiveMap=tx;mat.needsUpdate=true;
        const ims=it.fl.map(u=>{const im=new Image();im.src=u;return im;}),iv=it.iv||1.8,dr=(im,a0,a1)=>{if(!im.complete||!im.naturalWidth)return;x.save();x.beginPath();x.rect(a0*cw,0,(a1-a0)*cw,ch);x.clip();const r=Math.min(cw/im.naturalWidth,ch/im.naturalHeight),dw=im.naturalWidth*r,dh=im.naturalHeight*r;x.fillStyle=it.bg||'#fdfbe8';x.fillRect(0,0,cw,ch);x.drawImage(im,(cw-dw)/2,(ch-dh)/2,dw,dh);x.restore();};let last=-1,done=-1;
        EXB.anim.push(t=>{const n=ims.length,k_=Math.floor(t/iv),f=(t/iv)-k_,cur=k_%n,prv=(cur+n-1)%n;if(f<.35){const e=f/.35;dr(ims[prv],e,1);dr(ims[cur],0,e);x.fillStyle='rgba(200,80,30,.9)';x.fillRect(e*cw-2,0,4,ch);tx.needsUpdate=true;last=cur;}else if(done!==k_){dr(ims[cur],0,1);tx.needsUpdate=true;done=k_;}});}
      else if(it.src){new THREE.TextureLoader().load(it.src,tx=>{tx.encoding=THREE.sRGBEncoding;tx.anisotropy=4;mat.map=tx;mat.emissiveMap=tx;mat.needsUpdate=true;});}
      if(!it.two&&it.fr!==0){const fr=new THREE.Mesh(new THREE.BoxGeometry(w+.02,h+.02,.012),exbMat(it.frc||'#e7e1d4'));fr.position.z=-.008;g.add(fr);}
      if(it.two){const bk=new THREE.Mesh(new THREE.BoxGeometry(w+.012,.018,.018),exbMat('#2b2a27'));bk.position.y=h/2+.006;g.add(bk);const b2=bk.clone();b2.position.y=-h/2-.006;g.add(b2);}
      if(it.hang){const top=2.52-(it.y||1.45),cm=exbMat('#3a3a38');for(const sx of[-1,1]){const cb=new THREE.Mesh(new THREE.CylinderGeometry(.0015,.0015,top-h/2,4),cm);cb.position.set(sx*w*.42,h/2+(top-h/2)/2,0);g.add(cb);}}
      if(it.stand){const sm=exbMat('#e9e4d8'),sb=new THREE.Mesh(new THREE.BoxGeometry(w*.5,(it.y||1.45)-h/2,.06),sm);sb.position.y=-((it.y||1.45)-h/2)/2-h/2;sb.castShadow=sb.receiveShadow=true;g.add(sb);const ft=new THREE.Mesh(new THREE.BoxGeometry(w*.8,.03,.34),sm);ft.position.y=-(it.y||1.45)+.015;ft.receiveShadow=true;g.add(ft);}
      if(it.sway){const ph=it.x*3.1+it.z*1.7,r0=g.rotation.y;EXB.anim.push(t=>{g.rotation.y=r0+Math.sin(t*.55+ph)*.06;g.rotation.z=Math.sin(t*.8+ph)*.012;});}}
    else if(k==='line'){const pts=it.p.map(q=>new THREE.Vector3(q[0],.007,q[1])),c=new THREE.CatmullRomCurve3(pts,false,'catmullrom',.2),tub=new THREE.Mesh(new THREE.TubeGeometry(c,Math.max(8,pts.length*16),(it.w||.006),6,false),new THREE.MeshBasicMaterial({color:new THREE.Color(it.c||'#c8641e'),transparent:true,opacity:it.o!=null?it.o:.55,depthWrite:false}));G.add(tub);
      if(it.flow){const n=it.flow,dots=[];for(let i=0;i<n;i++){const d=new THREE.Mesh(new THREE.SphereGeometry((it.w||.006)*1.8,8,6),new THREE.MeshBasicMaterial({color:new THREE.Color(it.fc||'#7dffb0')}));G.add(d);dots.push(d);}const sp=it.sp||.18,len=c.getLength();EXB.anim.push(t=>{dots.forEach((d,i)=>{const u=((t*sp/len+i/n)%1+1)%1;d.position.copy(c.getPointAt(it.rev?1-u:u));});});}}
  }
  EXB.was=false;}
function exbTick(dt){if(!EXB.g)return;const t=performance.now()/1000;const inside=staffPolys&&STAFF&&staffPolys().some(P=>inPolyS(P,camera.position.x,camera.position.z));EXB.inT=inside?EXB.inT+dt:Math.max(0,EXB.inT-dt*2);/* v262: 문이 열리거나 안에 들어오기 전에는 움직이지 않음(연산 절약) */const act=inside||(EXH.t||0)>.02||(EXH.t2||0)>.02;if(act)for(const f of EXB.anim)try{f(t);}catch(_){}
  if(EXB.mapWait&&typeof SMAP!=='undefined'&&SMAP.data&&EXB.mapPanel){EXB.mapWait=0;const M_=EXB.mapPanel.m;M_.material.map.dispose();M_.material.map=exbCanvas(EXB.mapPanel.P);M_.material.needsUpdate=true;}
  exbTourBtn(inside);}
/* ---- 작품 누르기 → 설명 카드 ---- */
const exInfo=el('div');exInfo.id='exInfo';exInfo.hidden=true;document.body.append(exInfo);
{const st=document.createElement('style');st.textContent='#exInfo{position:fixed;left:16px;bottom:64px;z-index:60;width:min(360px,calc(100vw - 32px));background:#fbf8f1;color:#1d1c1a;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.28);padding:14px 16px 14px;font:14px/1.6 "Pretendard","Apple SD Gothic Neo","Noto Sans KR",sans-serif}#exInfo[hidden]{display:none}#exInfo .k{color:#c8641e;font-size:12px;font-weight:700}#exInfo h3{margin:2px 0 2px;font-size:19px}#exInfo .s{color:#8a7f70;font-size:12.5px;margin-bottom:6px}#exInfo .x{position:absolute;right:10px;top:8px;border:0;background:none;font-size:18px;cursor:pointer;color:#555}#exInfo .a{display:inline-block;margin-top:8px;font-size:12.5px;color:#c8641e;font-weight:700;cursor:pointer;text-decoration:underline;background:none;border:0;padding:0}#exTour{position:fixed;left:50%;bottom:64px;transform:translateX(-50%);z-index:59;display:flex;gap:6px;align-items:center}#exTour[hidden]{display:none}#exTour button{border:0;border-radius:999px;padding:9px 16px;font:700 13.5px "Pretendard","Apple SD Gothic Neo",sans-serif;background:#1d1c1a;color:#fff;cursor:pointer;box-shadow:0 6px 16px rgba(0,0,0,.25)}#exTour button.l{background:#fbf8f1;color:#1d1c1a}#exCap{position:fixed;left:50%;bottom:112px;transform:translateX(-50%);z-index:59;width:min(520px,calc(100vw - 32px));background:rgba(251,248,241,.96);border-radius:14px;padding:12px 16px;font:14px/1.6 "Pretendard","Apple SD Gothic Neo",sans-serif;color:#1d1c1a;box-shadow:0 8px 24px rgba(0,0,0,.22)}#exCap[hidden]{display:none}#exCap b{display:block;font-size:16px;margin-bottom:2px}#exCap .n{color:#c8641e;font-size:12px;font-weight:700}';document.head.append(st);}
/* v266: 안내 카드를 닫으면 영상도 멈춤 */try{new MutationObserver(()=>{if(exInfo.hidden)exInfo.querySelectorAll('iframe').forEach(f=>f.remove());}).observe(exInfo,{attributes:true,attributeFilter:['hidden']});}catch(_){}
function exbShow(i){if(!i)return;const en=LANG==='en';exInfo.innerHTML='';const x=el('button','x','✕');x.onclick=()=>exInfo.hidden=true;exInfo.append(x);if(i.k)exInfo.append(el('div','k',en&&i.ke?i.ke:i.k));exInfo.append(el('h3',null,en&&i.te?i.te:i.t));if(i.s)exInfo.append(el('div','s',en&&i.se?i.se:i.s));if(i.yt){const fr=document.createElement('iframe');fr.src='https://www.youtube-nocookie.com/embed/'+i.yt+'?autoplay=1&rel=0&playsinline=1';fr.allow='autoplay; encrypted-media; picture-in-picture';fr.allowFullscreen=true;fr.style.cssText='display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:6px;margin:6px 0 10px;background:#000';exInfo.append(fr);}if(i.img){const im=el('img');im.src=i.img;im.alt='';im.style.cssText='display:block;max-width:100%;max-height:46vh;margin:6px auto 10px;border-radius:4px;box-shadow:0 2px 10px rgba(0,0,0,.18)';exInfo.append(im);}const b=el('div',null,en&&i.be?i.be:(i.b||''));exInfo.append(b);if(i.bk){const a=el('button','a',en?'See the book →':'책 정보 보기 →');a.onclick=()=>{exInfo.hidden=true;try{openInfo(i.bk,null,null);}catch(_){}};exInfo.append(a);}
  if(i.u){const a=el('button','a',en?'Open the research page →':'리서치 원문 보기 →');a.onclick=()=>{try{openPip(i.u,en?'Research':'리서치');}catch(_){open(i.u,'_blank');}};exInfo.append(a);}exInfo.hidden=false;}
{const rc=new THREE.Raycaster();let dn=null;cv.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY];},true);cv.addEventListener('pointerup',e=>{if(!dn||!EXB.g)return;const mv=Math.hypot(e.clientX-dn[0],e.clientY-dn[1]);dn=null;if(mv>6)return;const r=cv.getBoundingClientRect();rc.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);
  const hs=rc.intersectObjects(staffG.children,true).filter(h=>h.object.visible&&!h.object.userData.door);exDotT.hidden=true;if(!hs.length)return;const H0=hs[0],P0=H0.object.userData.exP;
  if(P0&&P0._dots&&P0._dots.length&&H0.uv&&H0.distance<6){const u=H0.uv.x,v=1-H0.uv.y,ar=P0.w/P0.h;let best=null,bd=1e9;for(const d of P0._dots){const dd=Math.hypot((d[0]-u)*ar,d[1]-v);if(dd<bd){bd=dd;best=d;}}if(best&&bd<.045){exbTip(best[2],e.clientX,e.clientY);return;}}
  const i=H0.object.userData.exi;if(i&&H0.distance<6)exbShow(i);},true);}
/* v262: 벽 표의 점 설명 — 점 위쪽에 (휴대폰은 화면 아래쪽에) */
const exDotT=el('div');exDotT.id='exDotT';exDotT.hidden=true;document.body.append(exDotT);{const st=document.createElement('style');st.textContent='#exDotT{position:fixed;z-index:61;max-width:260px;background:#1d1c1a;color:#fbf8f1;border-radius:10px;padding:8px 11px;font:12.5px/1.5 "Pretendard","Apple SD Gothic Neo",sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.3);pointer-events:none;transform:translate(-50%,calc(-100% - 14px))}#exDotT[hidden]{display:none}#exDotT b{display:block;font-size:13.5px}#exDotT .m{opacity:.75;font-size:11.5px}#exDotT.mob{left:50%!important;top:auto!important;bottom:calc(150px + env(safe-area-inset-bottom));transform:translateX(-50%);max-width:calc(100vw - 40px)}#exDotT:not(.mob)::after{content:"";position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-bottom:0;border-top-color:#1d1c1a}';document.head.append(st);}
function exbTip(a,x,y){const en=LANG==='en',yr=a[6]==null?'':(a[6]<0?(en?(-a[6])+' BCE':'기원전 '+(-a[6])):String(a[6]));exDotT.innerHTML='';exDotT.append(el('b',null,a[1]));exDotT.append(el('div','m',[a[3],a[4],yr].filter(Boolean).join(' · ')+(a[2]?'':en?' · comparison':' · 비교 사례')));
  if(a[9]!=null)exDotT.append(el('div',null,(en?'Centralisation ':'중앙집권 ')+a[9]+' / 4'+(a[10]!=null?(en?' · sacred rule ':' · 성속 결합 ')+a[10]+' / 3':'')));
  exDotT.classList.toggle('mob',!!MOBV);if(!MOBV){exDotT.style.left=x+'px';exDotT.style.top=y+'px';}exDotT.hidden=false;clearTimeout(exbTip.t);exbTip.t=setTimeout(()=>exDotT.hidden=true,6000);}
/* ---- 따라 걷기 ---- */
const exTour=el('div');exTour.id='exTour';exTour.hidden=true;document.body.append(exTour);const exCap=el('div');exCap.id='exCap';exCap.hidden=true;document.body.append(exCap);
function exbTourBtn(inside){const B=EXH.cur,can=!!(B&&B.tour&&B.tour.length)&&(EXH.o||!VISITOR);if(EXB.tour){exTour.hidden=false;return;}const show=can&&inside&&!SCR.on;if(show===!exTour.hidden)return;exTour.hidden=!show;if(show){exTour.innerHTML='';const b=el('button',null,LANG==='en'?'▶ Guided walk':'▶ 따라 걷기');b.onclick=()=>exbTourGo(0);exTour.append(b);}}
function exbTourGo(i){const B=EXH.cur;if(!B||!B.tour)return;if(i<0)i=0;if(i>=B.tour.length){exbTourEnd();return;}EXB.tour={i};const s=B.tour[i],en=LANG==='en';exInfo.hidden=true;camTo(s.p[0],s.p[1],s.p[2],s.t[0],s.t[1],s.t[2],1.6);
  exCap.innerHTML='';exCap.append(el('div','n',`${i+1} / ${B.tour.length}`),el('b',null,en&&s.te?s.te:s.tt),el('div',null,en&&s.xe?s.xe:s.x));exCap.hidden=false;
  exTour.innerHTML='';const pv=el('button','l','◀'),nx=el('button',null,i===B.tour.length-1?(en?'Finish':'마치기'):(en?'Next ▶':'다음 ▶')),sp=el('button','l',en?'Stop':'그만');pv.disabled=i===0;pv.onclick=()=>exbTourGo(i-1);nx.onclick=()=>exbTourGo(i+1);sp.onclick=exbTourEnd;exTour.append(pv,nx,sp);exTour.hidden=false;}
function exbTourEnd(){EXB.tour=null;exCap.hidden=true;exTour.hidden=true;}
/* ---- 전시 보관소 ---- */
async function exaDb(){try{return window.claude&&window.claude.use?await window.claude.use('db'):null;}catch(_){return null;}}
function exaMeta(B){return{id:B.id,t:B.t||'',st:B.st||'',v:B.v||1,at:Date.now()};}
async function exaSave(B,note){const db=await exaDb();if(!db){toast('보관소에 저장하려면 온라인 소장각(claude.ai) 관리자 화면에서 해 주세요');return false;}const d=db.doc('site/exa_'+B.id);let doc={id:B.id,vers:[]};try{const g=await d.get();if(g.exists)doc=g.data();}catch(_){}
  const v=(doc.vers&&doc.vers.length?Math.max(...doc.vers.map(q=>q.v||0)):0)+1;B.v=v;doc.vers=(doc.vers||[]).concat([{v,at:Date.now(),note:note||'',pin:false,body:JSON.stringify(B)}]);
  /* 고정하지 않은 예전 판본은 최근 8개만 */const keep=doc.vers.filter(q=>q.pin),rest=doc.vers.filter(q=>!q.pin).slice(-8);doc.vers=keep.concat(rest).sort((a,b)=>a.v-b.v);doc.meta=exaMeta(B);await d.set(doc);
  EXH.arc=(EXH.arc||[]).filter(q=>q.id!==B.id);EXH.arc.unshift(exaMeta(B));return true;}
async function exaLoad(id){const db=await exaDb();if(!db){toast('보관소는 온라인 소장각(claude.ai) 관리자 화면에서 열 수 있어요');return null;}const g=await db.doc('site/exa_'+id).get();return g.exists?g.data():null;}
function exhSetCur(B){pushUndo();EXH.cur=B;changed();staffBuild();staffPanel();}
function exaPanel(box){const h=t=>{const b=el('div',null,t);b.style.cssText='font-weight:700;margin-top:10px;font-size:12.5px';return b;};const B=EXH.cur;
  box.append(h('🖼 지금 전시장에 펼친 전시'));
  if(B){const d=el('div',null,`${B.t||'(제목 없음)'}${B.st?' — '+B.st:''} · v${B.v||1}`);d.style.cssText='font-size:12px;margin:3px 0 5px';box.append(d);
    const r=el('div','grid');const sv=el('button','b','판본 저장'),em=el('button','b','🧹 전시장 비우기');em.title='지금 전시는 보관소에 그대로 남고, 전시장만 비워요';sv.onclick=async()=>{const n=prompt('이번 판본 메모 (선택)','')||'';if(await exaSave(B,n)){changed();staffPanel();toast(`보관소에 v${B.v} 판본을 저장했어요`);}};
    em.onclick=async()=>{const inArc=(EXH.arc||[]).some(q=>q.id===B.id);const c=await dialog('전시장을 비울까요?',[el('div','dlg-n','지금 전시를 보관소에 새 판본으로 한 번 더 저장한 뒤 전시장만 비워요. 보관소에 저장된 전시와 예전 판본은 그대로 남아서 「이전 전시 불러오기」로 언제든 다시 펼칠 수 있어요. 전시는 닫힘(준비중)으로 바뀌어요.')],[{label:'보관하고 비우기',value:1,primary:true},{label:'취소',value:0}]);if(!c)return;let ok=false;try{ok=await exaSave(B,'전시장 비우기 직전');}catch(_){ok=false;}if(!ok){const c2=await dialog(inArc?'새 판본 저장은 못 했어요':'보관소에 저장하지 못했어요',[el('div','dlg-n',inArc?'이 전시는 이미 보관소에 있어요. 마지막으로 저장한 판본 뒤에 바꾼 내용만 사라져요. 그래도 비울까요?':'보관소에 저장하지 않고 비우면 이 전시는 되돌리기(Ctrl+Z)로만 살릴 수 있어요. 그래도 비울까요?')],[{label:'그래도 비우기',value:1},{label:'취소',value:0,primary:true}]);if(!c2)return;}pushUndo();EXH.cur=null;EXH.o=false;EXH.door=EXH.door2=false;changed();staffBuild();staffPanel();toast(ok?'보관소에 저장하고 전시장을 비웠어요':'전시장을 비웠어요');};r.append(sv,em);box.append(r);}
  else{const d=el('div','nt','전시장이 비어 있어요. 아래 「이전 전시 불러오기」나 템플릿으로 펼칠 수 있어요.');box.append(d);}
  const r2=el('div','grid');r2.style.marginTop='5px';const ld=el('button','b','이전 전시 불러오기'),tp=el('button','b','템플릿: 악시스 문디');ld.onclick=()=>exaPick();tp.onclick=async()=>{if(EXH.cur){const c=await dialog('지금 전시를 바꿀까요?',[el('div','dlg-n','지금 펼친 전시는 판본으로 저장되지 않았다면 사라져요. 먼저 「판본 저장」을 권해요.')],[{label:'바꾸기',value:1,primary:true},{label:'취소',value:0}]);if(!c)return;}exhSetCur(exbAxis());toast('악시스 문디 전시를 펼쳤어요 · 전시 열기 전에는 관리자만 보여요');};r2.append(ld,tp);box.append(r2);
  const A=EXH.arc||[];box.append(h(`🗄 전시 보관소 (${A.length})`));if(!A.length)box.append(el('div','nt','아직 보관된 전시가 없어요. 「판본 저장」이나 「전시장 비우기」를 하면 여기 쌓여요.'));
  for(const m of A.slice(0,12)){const rw=el('div','r');rw.style.cssText='display:flex;gap:6px;align-items:center;font-size:12px;margin-top:3px';const n=el('span',null,`${m.t||m.id} · v${m.v} · ${new Date(m.at||0).toLocaleDateString('ko-KR')}`);n.style.flex='1';const b=el('button','b','열기');b.style.cssText='font-size:11px;padding:2px 8px';b.onclick=()=>exaOpen(m.id);rw.append(n,b);box.append(rw);}}
async function exaPick(){const A=EXH.arc||[];if(!A.length){toast('보관된 전시가 없어요');return;}const id=await dialog('어느 전시를 불러올까요?',[el('div','dlg-n','보관소에 있는 전시예요. 고른 전시만 그때 불러와요.')],A.slice(0,12).map((m,i)=>({label:`${m.t||m.id} (v${m.v})`,value:m.id,primary:i===0})).concat([{label:'취소',value:0}]));if(id)exaOpen(id);}
async function exaOpen(id){const doc=await exaLoad(id);if(!doc||!doc.vers||!doc.vers.length){toast('그 전시를 찾지 못했어요');return;}const V=doc.vers.slice().sort((a,b)=>b.v-a.v);
  const v=await dialog(`${(doc.meta&&doc.meta.t)||id} · 어느 판본을 펼칠까요?`,[el('div','dlg-n','가장 최근 판본이 맨 위예요. 📌는 지워지지 않게 고정한 판본이에요.')],V.slice(0,9).map((q,i)=>({label:`${q.pin?'📌 ':''}v${q.v} · ${new Date(q.at).toLocaleString('ko-KR')}${q.note?' · '+q.note:''}`,value:String(q.v),primary:i===0})).concat([{label:'취소',value:0}]));if(!v)return;
  const q=V.find(x=>String(x.v)===v);try{const B=JSON.parse(q.body);exhSetCur(B);toast(`v${q.v} 판본을 전시장에 펼쳤어요`);}catch(e){toast('판본을 읽지 못했어요');}}
/* 관리자 전용: 보관소를 보관 공간 옆 선반 위 상자들로 */
function exaBoxes(){if(VISITOR)return;const A=EXH.arc||[];if(!A.length)return;const G=new THREE.Group();G.userData.exa=1;staffG.add(G);const x0=-4.75,z0=8.2;
  const sh=new THREE.Mesh(new THREE.BoxGeometry(.5,.04,Math.max(1,A.length*.42+.2)),exbMat('#d9cdb4'));sh.position.set(x0,.75,z0+A.length*.21);G.add(sh);
  A.forEach((m,i)=>{const c=document.createElement('canvas');c.width=512;c.height=384;const x=c.getContext('2d');x.fillStyle='#c9a876';x.fillRect(0,0,512,384);x.fillStyle='#fbf8f1';x.fillRect(36,60,440,260);x.fillStyle='#1d1c1a';x.font=EXB_FONT(54,800);x.fillText(String(m.t||m.id).slice(0,12),60,160);x.fillStyle='#6a655c';x.font=EXB_FONT(32,600);x.fillText(`v${m.v} · ${new Date(m.at||0).toLocaleDateString('ko-KR')}`,60,230);x.fillStyle='#c8641e';x.font=EXB_FONT(28,700);x.fillText('전시 보관소',60,286);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
    const mats=[exbMat('#c9a876'),exbMat('#c9a876'),exbMat('#d4b585'),exbMat('#c9a876'),exbMat('#c9a876'),exbMat('#c9a876')];mats[0]=new THREE.MeshStandardMaterial({map:t,roughness:.9});const bx_=new THREE.Mesh(new THREE.BoxGeometry(.34,.26,.36),mats);bx_.position.set(x0,.9,z0+.2+i*.42);bx_.castShadow=true;bx_.userData.exi={k:'전시 보관소',t:m.t||m.id,s:`판본 v${m.v}`,b:'관리자 메뉴 「온라인 전시장」의 전시 보관소에서 이 전시를 불러오거나 예전 판본을 고를 수 있어요.'};G.add(bx_);});}
function exbAxis(){return JSON.parse(JSON.stringify(/*@inc data/exb-axis.json*/))}
function exbKhmer(){return JSON.parse(JSON.stringify(/*@inc data/exb-khmer.json*/))}
/* v261: 출구 유리문 — 손잡이 없음, 밖(사무실)에서 봤을 때 오른쪽이 열리는 쪽(경첩은 왼쪽), 전시장 안쪽으로 열림. 투명도는 따로 조절 */
function exhBuild2(){for(let i=doorMeshes.length-1;i>=0;i--)if(doorMeshes[i].userData.door==='exh2')doorMeshes.splice(i,1);EXHM.g2=EXHM.piv2=EXHM.glass2=null;EXHM.strips=[];
  /* v263: 출구는 여닫이 대신 반투명 발(세로 띠) — 다가가면 띠가 양옆으로 갈라지고, 지나가도 몸이 끼지 않음. 투명도 옵션 그대로 */
  const D=EXD2;if(!D)return;const ux=(D.bx-D.ax)/D.L,uz=(D.bz-D.az)/D.L,mx=(D.ax+D.bx)/2,mz=(D.az+D.bz)/2,R=staffPolys(),nx=-uz,nz=ux;
  const outS=R.some(P=>inPolyS(P,mx+nx*.15,mz+nz*.15))?-1:1;EXHM.outS2=outS;
  const g=new THREE.Group();g.position.set(D.ax,0,D.az);g.rotation.y=-Math.atan2(uz,ux);staffG.add(g);EXHM.g2=g;
  const DH2=2.12,WMm=EXWM(),wz=outS*.05,B=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
  B(.03,DH2,.05,WMm,.015,DH2/2,wz);B(.03,DH2,.05,WMm,D.L-.015,DH2/2,wz);B(D.L,.04,.05,WMm,D.L/2,DH2+.02,wz);
  const Wd=D.L-.06,n=9,sw=Wd/n,mat=exhGlassMat(EXH.op2);mat.side=THREE.DoubleSide;EXHM.glass2=null;EXHM.stripMat=mat;
  /* v264: 띠 하나를 6마디로 나눠 아래로 갈수록 더 꺾이고 조금 늦게 따라와서 자연스럽게 휘어짐 */const NS=6,sh=(DH2-.06)/NS,sg=new THREE.PlaneGeometry(sw*.94,sh+.004);sg.translate(0,-sh/2,0);
  for(let k=0;k<n;k++){const pv=new THREE.Group();pv.position.set(.03+sw*(k+.5),DH2-.01,wz);g.add(pv);let par=pv;const segs=[];for(let j=0;j<NS;j++){const jp=new THREE.Group();if(j>0)jp.position.y=-sh;par.add(jp);const st=new THREE.Mesh(sg,mat);st.renderOrder=2;st.userData.door='exh2';jp.add(st);doorMeshes.push(st);segs.push({p:jp,a:0});par=jp;}EXHM.strips.push({pv,k,u:(k+.5)/n,a:0,segs});}
  const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle='rgba(40,40,38,.82)';x.font='800 54px "Pretendard","Apple SD Gothic Neo","Noto Sans KR",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('갤러리 출구',256,66);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
  for(const f of[1,-1]){const lb=new THREE.Mesh(new THREE.PlaneGeometry(.3,.075),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide}));lb.position.set(D.L/2,DH2+.09,wz+f*.03);if(f<0)lb.rotation.y=Math.PI;g.add(lb);}}
function exhStrips(){if(!EXHM.g2||!EXHM.strips||!EXHM.strips.length)return;const g=EXHM.g2,cp=g.worldToLocal(camera.position.clone()),open=EXH.o||!VISITOR;let mv=false;
  for(const S of EXHM.strips){const dx=cp.x-S.pv.position.x,dz=cp.z-S.pv.position.z,d=Math.hypot(dx,dz);let tg=0;if(open&&d<.75&&cp.y<2.4){const k=1-d/.75;tg=Math.sign(dz||1)*-1*k*1.15;}/* 사람 반대쪽으로 젖혀짐 */S.a+=(tg-S.a)*.18;if(Math.abs(S.a)>.001||Math.abs(tg)>.001)mv=true;
    if(S.segs){const W=[.34,.12,.14,.15,.13,.12],tw=(S.u<.5?-1:1)*.06;S.segs.forEach((q,j)=>{const t=S.a*W[j],sp=.22-j*.025;q.a+=(t-q.a)*sp;if(Math.abs(q.a-t)>.001)mv=true;q.p.rotation.x=q.a;q.p.rotation.z=(j?q.a*tw*2:S.a*.22*(S.u<.5?-1:1));});}else{S.pv.rotation.x=S.a;S.pv.rotation.z=S.a*.25*(S.u<.5?-1:1);}}return mv;}
function exhClick2(){if(!EXH.o&&VISITOR){toast(L('지금은 전시를 준비하고 있어요','An exhibition is being prepared'));return;}toast(L('출구예요 · 그대로 지나가면 돼요','This is the exit — just walk through'));}
function exhTick(dt){try{exbTick(dt);}catch(_){}
  /* v262: 전시장 레일 조명(스포트라이트)은 문이 열렸거나 전시장 안에 있을 때만 켬 — 켜진 조명 수만큼 모든 재질의 연산이 늘어나서 */
  try{const inE=!!(STAFF&&staffPolys().some(P=>inPolyS(P,camera.position.x,camera.position.z))),on=inE||(EXH.t||0)>.01||(EXH.t2||0)>.01||!VISITOR;if(on!==exhTick.on){exhTick.on=on;for(const k in EXHM.heads){const h=EXHM.heads[k];if(h.sl)h.sl.visible=on;}}}catch(_){}{const mv=exhStrips();EXH.t2=mv?1:0;}const tg=(EXH.o||!VISITOR)&&EXH.door?1:0;EXH.t=Math.max(0,Math.min(1,EXH.t+(tg?1:-1)*dt*1.2));if(EXHM.piv){const t=EXH.t,e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;EXHM.piv.rotation.y=-EXHM.outS*2.5*e;/* v251: 전시장 문은 바깥(사무실 쪽)으로 열림 */}
  if(EXHM.sg){EXH.w=Math.max(0,(EXH.w||0)-dt);const sw=Math.sin(performance.now()/120)*.2*EXH.w+Math.sin(performance.now()/900)*.012;EXHM.sg.rotation.z=sw;}}
function exhClick(){if(!EXH.o&&VISITOR){EXH.w=1.4;toast(L('지금은 전시를 준비하고 있어요 · 곧 열릴 거예요','An exhibition is being prepared — coming soon'));return;}EXH.door=!EXH.door;if(EXH.door)toast(EXH.o?L('전시장 문을 열었어요 · 들어가 보세요','The exhibition door is open — step inside'):'관리자 미리보기 · 전시장 문을 열었어요 (방문자는 전시를 열어야 들어갈 수 있어요)');}
/* 걷기: 전시장 벽은 막고, 전시가 열려 문이 열렸을 때만 문 자리로 드나듦 */
function exhBlock(x,z){if(!STAFF)return false;const R=staffPolys();if(!R.some(P=>inPolyS(P,x,z)||dPolyEdge(P,x,z)<.2))return false;
  const op1=(EXH.o||!VISITOR)&&EXH.door&&EXH.t>.6&&EXD,op2=(EXH.o||!VISITOR)&&EXD2;if(!op1&&!op2)return true;
  /* v263: 열린 문틀 안쪽(문 폭의 가운데 부분)을 지날 때는 옆 벽 판정으로 끼지 않게 */for(const D_ of[op1?EXD:null,op2?EXD2:null]){if(!D_)continue;const vx=D_.bx-D_.ax,vz=D_.bz-D_.az,L2=vx*vx+vz*vz,t=((x-D_.ax)*vx+(z-D_.az)*vz)/L2,d=Math.abs((x-D_.ax)*vz-(z-D_.az)*vx)/Math.sqrt(L2);if(t>.12&&t<.88&&d<.45)return false;}const same=(D_,ax,az,bx_,bz)=>D_&&Math.abs(ax-D_.ax)<1e-6&&Math.abs(az-D_.az)<1e-6&&Math.abs(bx_-D_.bx)<1e-6&&Math.abs(bz-D_.bz)<1e-6;
  for(const P of R)for(let i=0;i<P.length;i++){const[ax,az]=P[i],[bx_,bz]=P[(i+1)%P.length];if((op1&&same(EXD,ax,az,bx_,bz))||(op2&&same(EXD2,ax,az,bx_,bz)))continue;const vx=bx_-ax,vz=bz-az,L2=vx*vx+vz*vz||1e-9,t=Math.max(0,Math.min(1,((x-ax)*vx+(z-az)*vz)/L2));if(Math.hypot(x-ax-t*vx,z-az-t*vz)<.17)return true;}
  return false;}
function exhWay(){if(!EXD)return null;const ux=(EXD.bx-EXD.ax)/EXD.L,uz=(EXD.bz-EXD.az)/EXD.L,nx=-uz,nz=ux,mx=(EXD.ax+EXD.bx)/2,mz=(EXD.az+EXD.bz)/2,s=staffPolys().some(P=>inPolyS(P,mx+nx*.15,mz+nz*.15))?-1:1;return{out:[mx+nx*s*.5,mz+nz*s*.5],inn:[mx-nx*s*.5,mz-nz*s*.5]};}

function staffPanel(){const box=$('staffP');if(!box)return;box.innerHTML='';const R=STAFF||[];
  const upd=f=>{pushUndo();f();changed();staffBuild();staffPanel();};
  box.append(el('div','nt','온라인 전시장이에요. 프린터 앞 45° 벽이 입구 유리문, 현관 쪽 45° 벽이 출구 유리문이에요. 전시를 열기 전에는 방문자에게 안의 가구가 보이지 않아요.'));{const ex=el('div');ex.style.cssText='margin-top:8px;padding:8px 10px;border-radius:9px;background:'+(EXH.o?'#e6f5ea':'#fbeeee');const t=el('div',null,EXH.o?'🖼 온라인 전시 · 열림 (OPEN 팻말)':'🖼 온라인 전시 · 준비중 (닫힘)');t.style.cssText='font-weight:700;font-size:12.5px;margin-bottom:4px';const nt=el('div','nt',EXH.o?'방문자가 유리문을 눌러 열고 안으로 들어갈 수 있어요. 게시해야 방문자 화면에 반영돼요.':'유리문은 반투명이고 "전시 준비중" 팻말이 걸려 있어요. 전시 준비를 마치면 열어 주세요. 게시해야 반영돼요.');const b=el('button','b'+(EXH.o?'':' pri'),EXH.o?'전시 닫기':'전시 열기');b.style.cssText='width:100%;margin-top:6px';b.onclick=()=>upd(()=>{EXH.o=!EXH.o;EXH.door=false;EXH.door2=false;});ex.append(t,nt,b);box.append(ex);}
try{box.append(exhCtl());}catch(e){console.warn(e);}try{const ab=el('div');ab.style.cssText='margin-top:8px;border-top:1px solid rgba(0,0,0,.1);padding-top:6px;font-size:12px';exaPanel(ab);box.append(ab);}catch(e){console.warn(e);}}
// 일러스트레이터 펜처럼: 평면도에서 클릭으로 꼭짓점 찍기 → 첫 점을 누르거나 Enter로 닫기
const SD={on:false,pts:[],hover:null,g:new THREE.Group()};scene.add(SD.g);
const sdBar=el('div');sdBar.id='sdBar';sdBar.hidden=true;sdBar.innerHTML='<b>✏️ 방문자에게 숨길 영역 그리기</b><span>클릭으로 점 찍기 · 첫 점을 누르거나 Enter로 완성 · Space+끌기·오른쪽 끌기 화면 이동 · 휠 확대 · Shift 수평/수직 · Backspace 한 점 취소 · Esc 그만</span><button class="b pri" id="sdOk">완성</button><button class="b" id="sdNo">취소</button>';document.body.append(sdBar);
sdBar.addEventListener('pointerdown',e=>e.stopPropagation());
function staffDraw(on){if(on===SD.on)return;SD.on=on;SD.pts=[];SD.hover=null;sdBar.hidden=!on;if(on){SD.lock0=locked;if(walk)setWalk(false);setLock(true);if(selId!=null)select(null);setView('topw');document.body.classList.add('sdraw');toast('평면도에서 클릭해 꼭짓점을 찍어 주세요');}else{document.body.classList.remove('sdraw');setLock(SD.lock0!==undefined?SD.lock0:locked);}sdDraw();}
function sdSnap(x,z,e){x=Math.round(x/.05)*.05;z=Math.round(z/.05)*.05;const L=SD.pts[SD.pts.length-1];if(L&&e&&e.shiftKey){if(Math.abs(x-L[0])>Math.abs(z-L[1]))z=L[1];else x=L[0];}
  for(const P of[...(STAFF||[]),SD.pts])for(const p of P)if(Math.hypot(p[0]-x,Math.min(p[1],TL)-z)<.08){x=p[0];z=Math.min(p[1],TL);}return[Math.max(0,Math.min(W,x)),Math.max(0,Math.min(TL,z))];}
function sdFloor(e){rcAt(e);const p=new THREE.Vector3();return sgRc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),p)?p:null;}
function sdNearFirst(e){if(SD.pts.length<3)return false;const v=new THREE.Vector3(SD.pts[0][0],0,SD.pts[0][1]).project(camera),r=cv.getBoundingClientRect();return Math.hypot((v.x+1)/2*r.width+r.left-e.clientX,(1-v.y)/2*r.height+r.top-e.clientY)<14;}
function sdDraw(){for(const o of SD.g.children.slice()){SD.g.remove(o);o.geometry.dispose();o.material.dispose();}if(!SD.on)return;const P=SD.pts.concat(SD.hover?[SD.hover]:[]);
  if(P.length>1){const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints(P.map(p=>new THREE.Vector3(p[0],.02,p[1]))),new THREE.LineBasicMaterial({color:0xe03a2f,depthTest:false}));ln.renderOrder=20;SD.g.add(ln);}
  SD.pts.forEach((p,i)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(i?.035:.055,16),new THREE.MeshBasicMaterial({color:i?0xe03a2f:0xffffff,depthTest:false}));m.rotation.x=-Math.PI/2;m.position.set(p[0],.021,p[1]);m.renderOrder=21;SD.g.add(m);
    if(!i){const o=new THREE.Mesh(new THREE.RingGeometry(.055,.075,20),new THREE.MeshBasicMaterial({color:0xe03a2f,depthTest:false}));o.rotation.x=-Math.PI/2;o.position.set(p[0],.022,p[1]);o.renderOrder=22;SD.g.add(o);}});}
function sdFinish(){if(SD.pts.length<3){toast('점을 3개 이상 찍어 주세요');return;}const P=SD.pts.map(p=>[Math.round(p[0]*1000)/1000,Math.round(p[1]*1000)/1000]);pushUndo();STAFF=(STAFF||[]).concat([P]);changed();staffDraw(false);staffBuild();staffPanel();toast('영역을 만들었어요 · 게시하면 방문자 화면에 반영돼요');}
let sdDown=null;
addEventListener('pointerdown',e=>{if(!SD.on||e.target!==cv)return;if(e.button!==0||spaceDown)return;e.stopPropagation();sdDown={x:e.clientX,y:e.clientY};},true);
addEventListener('pointermove',e=>{if(!SD.on||e.target!==cv)return;if(sdDown){e.stopPropagation();return;}if(spaceDown||e.buttons)return;const p=sdFloor(e);if(p){SD.hover=sdSnap(p.x,p.z,e);cv.style.cursor=sdNearFirst(e)?'pointer':'crosshair';sdDraw();}},true);
addEventListener('pointerup',e=>{if(!SD.on||!sdDown)return;const d=sdDown;sdDown=null;e.stopPropagation();if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>6)return;if(sdNearFirst(e)){sdFinish();return;}const p=sdFloor(e);if(!p)return;SD.pts.push(sdSnap(p.x,p.z,e));sdDraw();},true);
addEventListener('dblclick',e=>{if(SD.on&&e.target===cv&&SD.pts.length>=3){e.stopPropagation();sdFinish();}},true);
addEventListener('keydown',e=>{if(!SD.on)return;if(e.key==='Escape'){staffDraw(false);e.stopImmediatePropagation();}else if(e.key==='Enter'){sdFinish();e.preventDefault();e.stopImmediatePropagation();}else if(e.key==='Backspace'||e.key==='Delete'){SD.pts.pop();sdDraw();e.preventDefault();e.stopImmediatePropagation();}},true);
$('sdOk').onclick=()=>sdFinish();$('sdNo').onclick=()=>staffDraw(false);
// 관리자: 안내판 오른쪽 클릭 메뉴 (위치 옮기기 · 설정 · 실행해 보기)
let sgCtx=null,SMV=null;const ctxClose=()=>{if(sgCtx){sgCtx.remove();sgCtx=null;}};
addEventListener('pointerdown',e=>{if(sgCtx&&!sgCtx.contains(e.target))ctxClose();if(VISITOR||e.target!==cv||e.button!==2)return;if(pickSign(e)||pickFeed(e)||pickMus(e))e.stopPropagation();},true);
const SIZES=[[1,'100%'],[.85,'85%'],[.7,'70%'],[.55,'55%']];
function ctxSize(m,cur,set){const v0=Math.round((cur||1)*10)*10,hd=el('div','h','크기 '+v0+'%');m.append(hd);const r=el('div');r.style.cssText='display:flex;gap:6px;align-items:center;padding:4px 8px 8px';
  const lo=el('span',null,'10');lo.style.cssText='font-size:10px;opacity:.7';const hi=el('span',null,'100');hi.style.cssText='font-size:10px;opacity:.7';
  const sl=el('input');sl.type='range';sl.min=10;sl.max=100;sl.step=10;sl.value=v0;sl.style.cssText='flex:1;min-width:140px;accent-color:#ffc83c';let first=true;
  sl.oninput=()=>{hd.textContent='크기 '+sl.value+'%';if(first){pushUndo();first=false;}set(+sl.value/100);};sl.onchange=()=>{changed();};
  for(const ev of['pointerdown','mousedown','click','wheel'])sl.addEventListener(ev,e=>e.stopPropagation());r.append(lo,sl,hi);m.append(r);}
addEventListener('contextmenu',e=>{if(VISITOR||e.target!==cv)return;const bub=pickFeed(e)?'feed':pickMus(e)?'mus':null;if(bub){e.preventDefault();e.stopPropagation();ctxClose();const m=sgCtx=el('div','sgCtx');m.append(el('div','h',bub==='feed'?'봉식이 밥주기 말풍선':'음악 말풍선'));ctxSize(m,BUBSC[bub],v=>{BUBSC={...BUBSC,[bub]:v};});document.body.append(m);m.style.left=Math.min(innerWidth-m.offsetWidth-8,e.clientX)+'px';m.style.top=Math.min(innerHeight-m.offsetHeight-8,e.clientY)+'px';return;}
  const S=pickSign(e);if(!S||S.fixed===2)return;e.preventDefault();e.stopPropagation();ctxClose();const C=sgCfg(S);
  const m=sgCtx=el('div','sgCtx');m.append(el('div','h',(C.k||'안내판')+' 안내판'));const it=(t,f)=>{const b=el('button',null,t);b.onclick=()=>{ctxClose();f();};m.append(b);};
  it('✥ 위치 옮기기',()=>sgMove(S));it('⚙ 설정 (이름·높이·회전·시점)',()=>openSignEd(S,e.clientX,e.clientY));it('↻ 45° 돌리기',()=>{pushUndo();if(S.fixed===1){const O=OPENP||{x:W/2,z:TL+.42,y:S.y,r:0};OPENP={...O,r:((O.r||0)+45)%360};}else sgSet(S,{r:((C.r||0)+45)%360||null});changed();});it('▶ 실행해 보기',()=>signGo(S));ctxSize(m,C.sc,v=>{if(S.fixed===1){const O=OPENP||{x:W/2,z:TL+.42,y:S.y,r:0};OPENP={...O,sc:v===1?undefined:v};}else sgSet(S,{sc:v===1?null:v});});
  document.body.append(m);m.style.left=Math.min(innerWidth-m.offsetWidth-8,e.clientX)+'px';m.style.top=Math.min(innerHeight-m.offsetHeight-8,e.clientY)+'px';},true);
function sgMove(S){const P=signAt(S);if(!P){toast('지금 화면에 보이는 안내판만 옮길 수 있어요');return;}const it0=items.find(i=>i.uid===S.uid);SMV={S,s0:snap(),y:P.y,O:OPENP?{...OPENP}:null,sg0:it0&&it0.sgs?JSON.stringify(it0.sgs):null,it0};toast('옮길 자리로 마우스를 움직여 클릭하세요 · Esc 취소');cv.style.cursor='move';}
addEventListener('pointermove',e=>{if(!SMV||e.target!==cv)return;e.stopPropagation();rcAt(e);const p=new THREE.Vector3();if(!sgRc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-SMV.y),p))return;const S=SMV.S;
  if(S.fixed===1){const O=OPENP||{x:W/2,z:TL+.42,y:S.y,r:0};OPENP={...O,x:Math.max(CX0+.3,Math.min(CX1-.3,p.x)),z:Math.max(TL+.15,Math.min(CZ1-.15,p.z))};}
  else{const it=items.find(i=>i.uid===S.uid);if(!it)return;const a=it.rot*Math.PI/180,c=Math.cos(a),sn=Math.sin(a),dx=p.x-it.x,dz=p.z-it.z,R=v=>Math.round(v*1000)/1000;it.sgs=Object.assign({},it.sgs||{});it.sgs[S.id]=Object.assign({},it.sgs[S.id]||{},{lx:R(c*dx-sn*dz),lz:R(sn*dx+c*dz)});}},true);
addEventListener('pointerdown',e=>{if(!SMV||e.target!==cv)return;e.stopPropagation();if(e.button!==0)return;const d=SMV;SMV=null;cv.style.cursor='';pushUndo(d.s0);changed();toast('안내판을 옮겼어요');},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&SMV){if(SMV.S.fixed===1)OPENP=SMV.O;else if(SMV.it0){if(SMV.sg0)SMV.it0.sgs=JSON.parse(SMV.sg0);else delete SMV.it0.sgs;}SMV=null;cv.style.cursor='';toast('옮기기를 취소했어요');e.stopImmediatePropagation();}},true);
// 방문자 이용 안내: 현관문을 처음 열 때 한 번 (❔ 버튼으로 다시 보기)
let guideSeen=false;const isTouch=()=>matchMedia('(pointer:coarse)').matches||('ontouchstart' in window&&!matchMedia('(pointer:fine)').matches);
function showGuide(){guideSeen=true;const gb=$('guide').querySelector('.gb'),T=isTouch();gb.innerHTML='';const row=(a,b)=>{const d=el('div','gr');const h=el('b',null,a),v=el('span','gv');d.append(h,v);for(const p of b){if(typeof p==='string')v.append(document.createTextNode(p));else{const k=el('span','k',p.k);v.append(k);}}gb.append(d);};
  const sec=t=>gb.append(el('div','sec',t));$('guide').querySelector('.gt').textContent=L("어서오세요, 작은 책들의 집 '소장각' 입니다.","Welcome to Sojanggak, House of Small Books.");
  $('gOk').textContent=L('들어가기','Enter');
  if(T){sec(L('터치로 둘러보기','Touch controls'));row(L('걷기','Walk'),[L('왼쪽 아래 동그라미를 위로 밀면 앞으로, 아래로 밀면 뒤로 가요. 옆으로 밀면 몸을 돌려요','Push the circle at the bottom left up to walk, down to step back, sideways to turn')]);row(L('그곳으로 가기','Go to a spot'),[L('가고 싶은 곳을 톡 누르면 걸어가요 · 문도 알아서 지나가요','Tap where you want to go · doors open on the way')]);row(L('둘러보기','Look around'),[L('한 손가락으로 화면을 끌어요','Drag the screen with one finger')]);row(L('보기','Explore'),[L('안내판과 책을 톡 눌러요','Tap the signs and books')]);}
  else{sec(L('마우스로 둘러보기','Mouse controls'));row(L('다가가기·물러나기','Move closer / back'),[L('마우스 휠','Mouse wheel')]);row(L('둘러보기','Look around'),[L('왼쪽 버튼으로 끌기','Drag with the left button')]);row(L('옆으로 이동','Move sideways'),[L('오른쪽 버튼으로 끌기 · ','Right-drag · '),{k:'Space'},L('+끌기','+drag')]);row(L('보기','Explore'),[L('파란 안내판과 책을 눌러요','Click the blue signs and the books')]);
    sec(L('걷기 모드 (게임처럼 걸어 다니기)','Walk mode (move like in a game)'));row(L('걷기','Walk'),[{k:'W'},{k:'A'},{k:'S'},{k:'D'},L(' 또는 ',' or '),{k:'↑'},{k:'↓'}]);row(L('달리기 · 돌기','Run · Turn'),[{k:'Shift'},' · ',{k:'←'},{k:'→'},L(' · 마우스로 끌어 둘러보기',' · drag to look around')]);row(L('걷기 끝내기','Stop walking'),[{k:'Esc'}]);}
  setTimeout(()=>{sec(L('출처 · 저작권','Credits'));for(const[a,b]of[[L('공간·책·사진','Space, books, photos'),L('© 소장각 (태국 약 패키지 아카이브 포함). 무단 복제와 재배포를 금지해요.','© Sojanggak (incl. the Thai pharmacy archive). Please do not copy or redistribute.')],[L('사진 보드·창밖 풍경','Photo boards, window view'),L('Unsplash (Unsplash License)','Unsplash (Unsplash License)')],[L('배경 음악','Music'),L('소장각을 위해 코드로 만든 오리지널 음원','Original music generated in code for Sojanggak')],[L('지도·지형 음영','Map, shaded relief'),L('Natural Earth (퍼블릭 도메인)','Natural Earth (public domain)')],[L('도시 위치 찾기','City search'),L('© OpenStreetMap 기여자 · Nominatim','© OpenStreetMap contributors · Nominatim')],[L('3D','3D'),'three.js (MIT License)'],[L('동남아 문자 글꼴','SEA script fonts'),'Noto Sans Khmer · Thai · Myanmar (SIL OFL 1.1)'],[L('인스타그램 게시물','Instagram posts'),L('각 게시물의 저작권은 게시자에게 있어요 · 인스타그램 공식 임베드','© each poster · shown via Instagram’s official embed')],[L('협업 로고','Partner logos'),L('Studio2B · Southeast Asian Originals 각 사의 상표','Trademarks of Studio2B and Southeast Asian Originals')]])row(a,[b]);},0);
  $('gWalk').hidden=true;$('guide').hidden=false;}
/* v238: 처음 들어오면 긴 안내 대신 짧은 말풍선 4개를 차례로 (❔ 이용 안내는 그대로) */
const tipEl=el('div');tipEl.id='tipP';tipEl.hidden=true;document.body.append(tipEl);let TIPT=null;
{const st=document.createElement('style');st.textContent='#tipP{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:45;width:min(300px,calc(100% - 32px));box-sizing:border-box;background:rgba(31,42,54,.94);color:#fff;border-radius:20px;box-shadow:0 16px 44px rgba(0,0,0,.32);padding:20px 22px 14px;text-align:center;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}#tipP[hidden]{display:none}#tipP .ti{font-size:34px;line-height:1;margin-bottom:10px}#tipP .tx{font-size:15.5px;line-height:1.55;font-weight:600;min-height:4.65em;display:flex;align-items:center;justify-content:center;word-break:keep-all;overflow-wrap:break-word;text-wrap:balance}#tipP .nv{display:flex;align-items:center;justify-content:space-between;margin-top:14px;gap:8px}#tipP .ar{background:rgba(255,255,255,.14);border:0;color:#fff;width:38px;height:38px;border-radius:50%;font-size:18px;cursor:pointer}#tipP .ar:hover{background:rgba(255,255,255,.28)}#tipP .ar:disabled{opacity:.3;cursor:default}#tipP .dt{display:flex;gap:6px}#tipP .dt i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.3)}#tipP .dt i.on{background:#fff}#tipP .sk{background:none;border:0;color:rgba(255,255,255,.75);font-size:12.5px;margin-top:10px;cursor:pointer;text-decoration:underline;text-underline-offset:3px}#tipP .sk:hover{color:#fff}#tipP .bar{height:3px;border-radius:2px;background:rgba(255,255,255,.15);margin-top:12px;overflow:hidden}#tipP .bar b{display:block;height:100%;width:0;background:#7fb2ff}';document.head.append(st);}
for(const ev of['pointerdown','wheel'])tipEl.addEventListener(ev,e=>e.stopPropagation());
const TIPS={i:0,list:[],on:false};
function tipsEnd(){clearTimeout(TIPT);TIPS.on=false;tipEl.hidden=true;}
function tipsShow(i){clearTimeout(TIPT);const L_=TIPS.list;if(i<0)i=0;if(i>=L_.length||window.CGKFZ){tipsEnd();return;}TIPS.i=i;const[ic,tx]=L_[i];tipEl.innerHTML='';
  const ti=el('div','ti',ic),t=el('div','tx',tx),nv=el('div','nv'),pv=el('button','ar','‹'),nx=el('button','ar','›'),dt=el('div','dt');pv.title=L('이전','Previous');nx.title=L('다음','Next');pv.disabled=i===0;
  L_.forEach((_,k)=>{const d=el('i');if(k===i)d.className='on';dt.append(d);});pv.onclick=()=>tipsShow(TIPS.i-1);nx.onclick=()=>tipsShow(TIPS.i+1);nv.append(pv,dt,nx);
  const sk=el('button','sk',i===L_.length-1?L('시작하기','Start exploring'):L('건너뛰기','Skip'));sk.onclick=()=>tipsEnd();
  tipEl.append(ti,t,nv,sk);tipEl.hidden=false;TIPS.on=true;TIPT=setTimeout(()=>tipsShow(TIPS.i+1),5000);}
addEventListener('keydown',e=>{if(!TIPS.on||tipEl.hidden)return;if(e.target&&e.target.matches&&e.target.matches('input,textarea,select'))return;
  if(e.key==='ArrowRight'){e.preventDefault();e.stopImmediatePropagation();tipsShow(TIPS.i+1);}else if(e.key==='ArrowLeft'){e.preventDefault();e.stopImmediatePropagation();tipsShow(TIPS.i-1);}else if(e.key==='Escape'){e.stopImmediatePropagation();tipsEnd();}},true);
function tipsStart(){guideSeen=true;const T=isTouch();if(!window.DEEPL&&!walk&&!T)setWalk(true,true);
  /* v240: 이 브라우저에서 세 번째 방문부터는 안내 카드를 띄우지 않음 (방문 횟수만 브라우저에 저장) */let nv=0;try{nv=(+localStorage.getItem('sj-visits')||0)+1;localStorage.setItem('sj-visits',String(nv));}catch(_){}if(nv>=3)return;
  TIPS.list=T?[['🕹',L('왼쪽 아래 동그라미로 걷고, 화면을 끌어 둘러봐요','Walk with the circle at the bottom left, drag to look around')],['👆',L('형광 점을 톡 누르면 열고, 켜고, 볼 수 있어요','Tap the glowing dots to open, switch on and look')],['🔷',L('파란 안내판을 누르면 그곳으로 가요','Tap a blue sign to go there')],['❔',L('더 자세한 방법은 「이용 안내」에 있어요','More tips under “How to explore”')]]
    :[['🚶',L('W A S D로 걷고, 마우스로 끌어 둘러봐요 · Esc로 걷기 끝내기','Walk with W A S D, drag to look around · Esc to stop walking')],['👆',L('형광 점을 누르면 열고, 켜고, 볼 수 있어요','Click the glowing dots to open, switch on and look')],['🔷',L('파란 안내판을 누르면 그곳으로 가요','Click a blue sign to go there')],['❔',L('더 자세한 방법은 왼쪽 아래 「이용 안내」에 있어요','More tips under “How to explore” at the bottom left')]];
  tipsShow(0);}
/* v238: 가볍게 보기 — 그림자·고해상도·레일 조명 수를 줄임. 느린 기기에서는 자동으로 켜짐 */
function liteApply(on,save){LITE=!!on;if(save)try{localStorage.setItem('sj-lite',on?'1':'0');}catch(_){}renderer.setPixelRatio(Math.min(devicePixelRatio,LITE?1.25:1.5));/* v256: 가볍게 보기에서도 너무 흐리지 않게 1→1.25 */renderer.shadowMap.enabled=!LITE&&!MOBV;try{if(BEAM.dust){BEAM.dust.visible=!LITE&&BEAM.k>0;}else dustInit();}catch(_){}scene.traverse(o=>{const m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(x=>{x.needsUpdate=true;});});resize();try{staffBuild();}catch(_){}perfUI();}
function perfUI(){const h=$('perfH'),b=$('bLite'),s_=$('bShare');if(h)h.textContent=L('화면','Display');if(b){b.textContent=LITE?L('⚡ 가볍게 보기 켜짐','⚡ Light mode on'):L('⚡ 가볍게 보기','⚡ Light mode');b.classList.toggle('pri',!!LITE);}if(s_)s_.textContent=L('🔗 이 시점 링크','🔗 Link to this view');}
/* v257: 컬러 그레이딩 비교 — 필름 톤(ACES: 밝은 곳을 부드럽게 눌러 줌) + 아주 약한 따뜻함·대비. 기기에 저장, 기본은 꺼짐 */
let GRADE=false;const GRD={ex:.85,def:true};
function gradeLoad(){try{const v=JSON.parse(LS.get('sj1315-grade')||'null');if(v&&typeof v==='object'){if(isFinite(+v.ex))GRD.ex=Math.max(.5,Math.min(1.3,+v.ex));GRD.def=v.def!==false;}}catch(_){}const r=$('grEx'),c=$('grDef'),t=$('grV');if(r)r.value=Math.round(GRD.ex*100);if(c)c.checked=GRD.def;if(t)t.textContent=Math.round(GRD.ex*100)+'%';}
function gradeSave(){LS.set('sj1315-grade',JSON.stringify({ex:GRD.ex,def:GRD.def}));try{window.__cloudDirty&&window.__cloudDirty();}catch(_){}}
function gradePref(){let g0=null;try{g0=localStorage.getItem('sj-grade');}catch(_){}return g0==null?GRD.def:g0==='1';}
/* v258: 필름 톤은 자기 밝기(GRD.ex)를 따로 가짐 — 조명은 원래 색 기준 그대로, 밝은 곳이 날아가지 않게 대비 보정은 뺌 */
function gradeApply(on,save){GRADE=!!on;if(save)try{localStorage.setItem('sj-grade',on?'1':'0');}catch(_){}renderer.toneMapping=on?THREE.ACESFilmicToneMapping:THREE.NoToneMapping;renderer.toneMappingExposure=on?GRD.ex:1;renderer.domElement.style.filter=''/* v263: 필름 톤은 톤 매핑만(화면 전체 CSS 필터는 매 프레임 비용이 커서 뺌) */;scene.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms)m.needsUpdate=true;});const b=$('bGrade');if(b){b.textContent=on?L('🎞 필름 톤 켜짐','🎞 Film tone on'):L('🎞 필름 톤 (비교)','🎞 Film tone (compare)');b.classList.toggle('pri',on);}}
{const b=$('bGrade');if(b)b.onclick=()=>{gradeApply(!GRADE,true);toast(GRADE?L('필름 톤을 켰어요 · 다시 누르면 원래 색으로','Film tone on — tap again for original'):L('원래 색으로 돌아왔어요','Back to original colors'));};
  gradeLoad();setTimeout(()=>gradeApply(gradePref(),false),50);
  const r=$('grEx'),c=$('grDef');if(r)r.oninput=()=>{GRD.ex=+r.value/100;$('grV').textContent=r.value+'%';if(!GRADE)gradeApply(true,false);else renderer.toneMappingExposure=GRD.ex;};if(r)r.onchange=gradeSave;
  if(c)c.onchange=()=>{GRD.def=c.checked;gradeSave();toast(c.checked?'방문객은 필름 톤으로 시작해요 · 게시해야 반영돼요':'방문객은 원래 색으로 시작해요 · 게시해야 반영돼요');};}
{const b=$('bLite');if(b)b.onclick=()=>{liteApply(!LITE,true);toast(LITE?L('가볍게 보기를 켰어요 · 그림자와 일부 조명을 줄였어요','Light mode on — fewer shadows and lights'):L('가볍게 보기를 껐어요','Light mode off'));};const s_=$('bShare');if(s_)s_.onclick=()=>shareView();perfUI();}
(function fpsWatch(){const acc=[];let t0=0,skip=120,slow=0;/* v256: 처음 120프레임(셰이더·텍스처 준비)은 버리고, 150프레임 묶음 두 번 연속 느릴 때만 전환 */const f=now=>{if(LITE||window.CGKFZ||document.hidden||!mainOpen||(typeof WARM!=='undefined'&&WARM.on)){t0=0;requestAnimationFrame(f);return;}if(skip>0){skip--;t0=now;requestAnimationFrame(f);return;}if(t0)acc.push(now-t0);t0=now;
  if(acc.length>=150){const s_=acc.slice().sort((a,b)=>a-b),med=s_[75];let pref=null;try{pref=localStorage.getItem('sj-lite');}catch(_){}if(med>40&&pref==null&&++slow<2){acc.length=0;requestAnimationFrame(f);return;}if(med>40&&pref==null){liteApply(true,false);toast(L('화면이 느려서 가볍게 보기로 바꿨어요 · 보기 옵션에서 되돌릴 수 있어요','Switched to light mode for smoother viewing — change it in View options'));}return;}requestAnimationFrame(f);};setTimeout(()=>requestAnimationFrame(f),5000);})();
/* v238: 지금 보는 곳 링크 — 받은 사람은 그 시점에서 시작 (#v=…, #award, #congkak) */
function shareView(){const p=camera.position,d=new THREE.Vector3();camera.getWorldDirection(d);const t=walk?p.clone().addScaledVector(d,1):controls.target.clone();const f=v=>+v.toFixed(2);const base=/github\.io$/.test(location.hostname)?location.origin+location.pathname:'https://sojanggak.github.io/';
  const u=base+'#v='+[p.x,p.y,p.z,t.x,t.y,t.z].map(f).join(',')+(LANG==='en'?'&en':'');(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast(L('지금 보는 곳의 링크를 복사했어요 · 받은 사람은 이 시점에서 시작해요','Link to this view copied')),()=>{prompt(L('이 링크를 복사해 주세요','Copy this link'),u);});}
function deepLink(){let h='';try{h=decodeURIComponent(location.hash||'').replace(/^#/,'');}catch(_){}if(!h)return;const m=/(?:^|&)v=([-\d.,]+)/.exec(h),aw=/(?:^|&)award(?:&|$)/.test(h),cg=/(?:^|&)congkak(?:&|$)/.test(h);if(!m&&!aw&&!cg)return;window.DEEPL=true;
  try{setLang(/(?:^|&)en(?:&|$)/.test(h)?'en':(/^ko/i.test(navigator.language||'ko')?'ko':'en'));}catch(_){}
  let tries=0;const go=()=>{if((!LAYOK||(typeof WARM!=='undefined'&&WARM.on)||performance.now()<3500)&&tries++<80){setTimeout(go,300);return;}if(!mainOpen)toggleMain();
    let k=0;const keep=()=>{if(!mainOpen&&!(typeof WARM!=='undefined'&&WARM.on))toggleMain();if(++k<8)setTimeout(keep,700);};setTimeout(keep,700);
    setTimeout(()=>{if(walk)setWalk(false);if(m){const v=m[1].split(',').map(Number);if(v.length===6&&v.every(isFinite))camTo(v[0],v[1],v[2],v[3],v[4],v[5],1.6);}else if(aw){const it=items.find(i=>types[i.type]&&types[i.type].kind==='awardbk'&&!isStoreX(i.x))||awItems()[0];if(it){const q=dotsFor(it)[0];awardGo(it,q?q.n:1);}}else if(cg){try{openCgkPanel();}catch(_){}}},1500);};setTimeout(go,700);}
setTimeout(()=>{if(VISITOR)deepLink();},400);
// 언어 고르기: 방문자가 OPEN을 누르면 KR/EN을 고르고, 고르면 문이 열림
const lp=el('div');lp.id='langP';lp.hidden=true;lp.innerHTML='<div class="gi"><div class="gt">언어를 선택해 주세요 · Choose your language</div><div class="lb"><button class="b" data-l="ko"><b>KR</b><span>한국어</span></button><button class="b" data-l="en"><b>EN</b><span>English</span></button></div></div>';document.body.append(lp);
lp.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target===lp)lp.hidden=true;});
lp.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{setLang(b.dataset.l);lp.hidden=true;if(!mainOpen)toggleMain();toast(L('어서 오세요, 소장각입니다','Welcome to Sojanggak'));});
function langPick(){lp.hidden=false;}

/* v271: 방문자 '보기 옵션' 창(page.html에 한글로 박힌 글과 코드가 바꾸는 값 표시)을 영어 화면에서 영어로 — 원래 한글은 기억해 두었다가 KR로 돌아오면 되돌림 */
const UI_EN={'보기 옵션':'View options','화면 · 조명 · 시점':'Display · Lights · View','문 · 창 · 햇빛':'Door · Window · Sunlight','접기':'Close','펼치기':'Open','시간':'Time','☀ 낮':'☀ Day','🌙 밤':'🌙 Night','🕒 지금':'🕒 Now','천장 조명':'Ceiling lights','밝기':'Brightness','흰색':'White','중간':'Neutral','노란색':'Warm','화면':'Display','⚡ 가볍게 보기':'⚡ Light mode','🔗 이 시점 링크':'🔗 Link to this view','🎞 필름 톤 (비교)':'🎞 Film tone (compare)','🎞 필름 톤 켜짐':'🎞 Film tone on','시점':'View','기본 시점':'Default view','평면도 (세로)':'Floor plan (portrait)','평면도 (가로)':'Floor plan (landscape)','창→현관':'Window → entrance','복도에서 보기':'From the hallway','걷기 모드':'Walk mode','걷기 끝내기':'Stop walking','시선 보기 끝내기':'Exit close-up','조명':'Lights','내실 앞 (창 쪽)':'Inner room front (window side)','내실 뒤 (현관 쪽)':'Inner room back (entrance side)','베란다':'Veranda','필름 톤 밝기':'Film tone brightness','방문객 기본으로 필름 톤 켜기':'Film tone on by default for visitors','배경 밝기':'Background brightness','사무실 벽 색':'Office wall color','기본':'Default','전시장 벽과 따로예요 · 배치와 함께 저장돼요':'Separate from the gallery walls · saved with the layout','문':'Door','현관문 열기':'Open front door','현관문 닫기':'Close front door','칸막이 문 열기':'Open partition door','칸막이 문 닫기':'Close partition door','스크린 내림':'Screen drop','블라인드 내림':'Blind drop','블라인드 각도':'Blind angle','햇빛 시간':'Sunlight time','지금(11월 말)':'Now (late Nov)','겨울(동지)':'Winter (solstice)','봄·가을':'Spring · Autumn','여름(하지)':'Summer (solstice)','창: 남향':'Window: south','창: 남동향':'Window: southeast','창: 남서향':'Window: southwest','창: 동향':'Window: east','창: 서향':'Window: west','창: 북향':'Window: north','📌 시작 시점 보기':'📌 Go to start view','📌 지금 시점을 시작 시점으로':'📌 Set this as start view','올림':'Up','수평(열림)':'Level (open)','계절':'Season','블라인드 날개 각도':'Blind slat angle','블라인드 내림 길이':'Blind drop length','스크린 내림 길이':'Screen drop length','창 방향':'Window direction','저장한 시작 시점으로 이동':'Go to the saved start view','이용 안내':'How to explore','배경음악':'Background music','눌러서 음악과 소리를 켜고 꺼요':'Tap to turn music and sound on or off'};
const UI_RX=[[/아래 끝 바닥에서 (\d+) cm/g,'bottom edge $1 cm above floor'],[/^아래로 (\d+)°$/,'$1° down'],[/^위로 (\d+)°$/,'$1° up'],[/ · 해가 진 시간/,' · after sunset'],[/ · 창으로 햇빛이 들어와요/,' · sun shines in the window'],[/ · 해가 건물 반대편이에요/,' · sun is behind the building']];
function uiEn(t){const k=t.trim();if(UI_EN[k])return t.replace(k,UI_EN[k]);let r=t;for(const[a,b]of UI_RX)r=r.replace(a,b);return r;}
const UI_ROOTS=()=>['ctl','ctl2','hintV','bGuide','vtb'].map(id=>document.getElementById(id)).filter(Boolean).concat([...document.querySelectorAll('#bMusic,[title="배경음악"]')]);
let uiBusy=false;function uiTrNode(n){if(n.nodeType===3){const t=n.nodeValue;if(LANG==='en'){if(n.__en===t||!/[가-힣]/.test(t))return;const e=uiEn(t);if(e!==t){n.__ko=t;n.__en=e;n.nodeValue=e;}}else if(n.__ko&&n.nodeValue===n.__en){n.nodeValue=n.__ko;n.__en=null;}return;}
  if(n.nodeType!==1)return;for(const at of['title','aria-label','placeholder']){const v=n.getAttribute(at);if(!v)continue;const K='__ko_'+at;if(LANG==='en'){if(/[가-힣]/.test(v)){const e=uiEn(v);if(e!==v){n[K]=v;n.setAttribute(at,e);}}}else if(n[K]){n.setAttribute(at,n[K]);n[K]=null;}}for(const c of n.childNodes)uiTrNode(c);}
function uiTr(){uiBusy=true;try{for(const r of UI_ROOTS())uiTrNode(r);}finally{uiBusy=false;}}
try{const mo=new MutationObserver(ms=>{if(uiBusy||LANG!=='en')return;uiBusy=true;try{for(const m of ms){if(m.type==='characterData')uiTrNode(m.target);else if(m.type==='attributes')uiTrNode(m.target);else for(const n of m.addedNodes)uiTrNode(n);}}finally{uiBusy=false;}});for(const r of UI_ROOTS())mo.observe(r,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['title','aria-label','placeholder']});}catch(_){}
function setLang(l){LANG=l==='en'?'en':'ko';document.documentElement.lang=LANG;try{uiTr();}catch(_){}try{vtbRender();}catch(_){}$('hintV').textContent=L('드래그로 둘러보기 · 휠 확대 · 안내판과 책을 눌러 보세요 · 걷기 모드에서는 W A S D','Drag to look around · wheel to zoom · click the signs and books · W A S D in walk mode');
  $('bGuide').textContent=L('❔ 이용 안내','❔ How to explore');try{perfUI();}catch(_){}feedTx();if(!bki.hidden&&BKV.list.length)openInfo(BKV.list[BKV.i]);if(BKV.on){if(BKV.hint)bkHint();else showBook(true);}}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!lp.hidden){lp.hidden=true;e.stopImmediatePropagation();}},true);
$('gOk').onclick=()=>{$('guide').hidden=true;if(!walk&&!isTouch())setWalk(true,true);};$('gWalk').onclick=()=>{$('guide').hidden=true;if(!walk)setWalk(true);};$('bGuide').onclick=()=>showGuide();
$('guide').addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target.id==='guide')$('guide').hidden=true;});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('guide').hidden){$('guide').hidden=true;e.stopImmediatePropagation();}},true);
// 고른 책 살짝 밝게
let hiN=null;function hiBook(n){if(hiN&&BKMAT[hiN]){BKMAT[hiN].emissive.setHex(BK_EM);}hiN=n;if(n&&BKMAT[n])BKMAT[n].emissive.setHex(0x5c5c5c);}
// 잠금 상태: 빈 밥그릇 위에 '봉식이 밥주기' 말풍선 → 누르면 사료가 채워지고 봉식이가 먹으러 옴
// '봉식이 밥주기' 말풍선: 밥그릇 위 공간에 떠 있는 3D 말풍선(벽·가구에 가려지면 안 보임, 멀면 작아짐)
const feedB={hidden:true};let feedSp=null,feedBw=null,feedKey='';
function feedTex(tx){const c=document.createElement('canvas'),x=c.getContext('2d');x.font='bold 44px sans-serif';const w=Math.ceil(x.measureText(tx).width)+60;c.width=w;c.height=120;
  x.fillStyle='#fff';x.strokeStyle='#2a2a2a';x.lineWidth=5;x.beginPath();if(x.roundRect)x.roundRect(4,4,w-8,80,36);else x.rect(4,4,w-8,80);x.moveTo(w/2-14,82);x.lineTo(w/2,112);x.lineTo(w/2+14,82);x.fill();x.stroke();x.fillStyle='#fff';x.fillRect(w/2-13,76,26,8);
  x.fillStyle='#222';x.font='bold 44px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(tx,w/2,46);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return{t,ar:w/120};}
const feedTx=()=>{const tx=L('🍚 봉식이 밥주기','🍚 Feed Bongsik');if(feedKey===tx&&feedSp)return;feedKey=tx;const{t,ar}=feedTex(tx);if(!feedSp){feedSp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false}));feedSp.renderOrder=12;feedSp.visible=false;scene.add(feedSp);}else{feedSp.material.map.dispose();feedSp.material.map=t;feedSp.material.needsUpdate=true;}feedSp.userData.ar=ar;};
function doFeed(){const bw=feedBw;if(!bw)return;bw.fed=true;rebuild(bw);toast(L('사료를 채웠어요','Food is served!'));const dg=items.find(i=>types[i.type].kind==='dog'&&!isStoreX(i.x));if(dg)setTimeout(()=>{if(!bw.fed)return;try{dogClip(dg,objs.get(dg.id),null);}catch(_){}dogDo(dg,'eat',false);},600);}
// 스피커 위 음악 말풍선 (봉식이 말풍선처럼 공간 속에, 가려지면 안 보임) — 누르면 재생/멈춤
let musSp=null,musKey='';
// 말풍선 가림: 스크린·개집(그리고 자기 가구·봉식이)은 무시하고, 다른 가구에 가려지면 숨김. 0.15초마다 계산
const BUB_IGN=new Set(['screen','doghouse','dog','dogbowl','speaker']),bubRc=new THREE.Raycaster();
function bubHidden(sp,host){if(camera.position.z>TL+.05&&!corrSees(sp.position.x,sp.position.y,sp.position.z))return true;const now=performance.now(),u=sp.userData;if(u.t&&now-u.t<150&&u.host===host)return u.hid;u.t=now;u.host=host;
  const to=sp.position.clone(),from=camera.position,d=to.distanceTo(from);bubRc.set(from,to.sub(from).normalize());bubRc.far=d-.05;let hid=false;
  for(const h of bubRc.intersectObjects(furnRoot.children,true)){let vis=true;for(let p=h.object;p;p=p.parent)if(!p.visible){vis=false;break;}if(!vis)continue;const it=hostOf(h.object),k=it&&types[it.type]&&types[it.type].kind;if(it&&!BUB_IGN.has(k)){hid=true;break;}}
  return u.hid=hid;}
function musSpTick(){const sp=items.find(i=>types[i.type].kind==='speaker'&&!isStoreX(i.x)),on=!!sp&&locked&&!BKV.on&&!(camera.position.z>TL+.05&&mainT<.5);
  const playing=!MUS.audio.paused,tx=playing?L('⏸ 음악 멈추기','⏸ Pause music'):L('♪ 음악 듣기','♪ Play music');
  if(musKey!==tx){musKey=tx;const{t,ar}=feedTex(tx);if(!musSp){musSp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false}));musSp.renderOrder=12;scene.add(musSp);}else{musSp.material.map.dispose();musSp.material.map=t;musSp.material.needsUpdate=true;}musSp.userData.ar=ar;}
  const k=BUBSC.mus||1;musSp.scale.set(.17*k*musSp.userData.ar,.17*k,1);musSp.visible=on&&!bubHidden(musSp,sp);if(on)musSp.position.set(sp.x,(sp.y||0)+dimsOf(sp).h+.08+.09*k+Math.sin(performance.now()/560+1)*.01,sp.z);}
function pickMus(e){if(!musSp||!musSp.visible)return false;rcAt(e);return sgRc.intersectObject(musSp,false).length>0;}
function musToggle(){if(VISITOR){audSet(!AUD.on);return;}if(MUS.i<0)musPlay(0);else if(MUS.audio.paused)MUS.audio.play().catch(()=>{});else MUS.audio.pause();setTimeout(()=>{try{musRender();}catch(_){}},60);}
function pickFeed(e){if(!feedSp||!feedSp.visible)return false;rcAt(e);return sgRc.intersectObject(feedSp,false).length>0;}
function feedTick(){feedTx();musSpTick();try{idotTick();}catch(err){console.error(err);}let bw=null;if(locked&&!BKV.on&&!(camera.position.z>TL+.05&&mainT<.5))bw=performance.now()<BONG_FULL?null:items.find(i=>types[i.type].kind==='dogbowl'&&!isStoreX(i.x)&&!i.fed);
  feedBw=bw;feedSp.visible=!!bw&&!bubHidden(feedSp,bw);const k=BUBSC.feed||1;feedSp.scale.set(.2*k*feedSp.userData.ar,.2*k,1);if(bw)feedSp.position.set(bw.x,(bw.y||0)+dimsOf(bw).h+.1+.1*k+Math.sin(performance.now()/500)*.01,bw.z);}
let BKI=null;const bki=el('div');bki.id='bki';bki.className='fp';bki.hidden=true;bki.innerHTML='<div class="hd"><span class="tt"></span><button class="x" title="닫기 (Esc)">✕</button></div><div class="bd"></div>';document.body.append(bki);
bki.addEventListener('pointerdown',e=>e.stopPropagation());bki.querySelector('.x').onclick=()=>closeInfo();
{const hd=bki.querySelector('.hd');let dr=null;hd.addEventListener('pointerdown',e=>{if(e.target.classList.contains('x'))return;dr={x:e.clientX-bki.offsetLeft,y:e.clientY-bki.offsetTop};hd.setPointerCapture(e.pointerId);});
  hd.addEventListener('pointermove',e=>{if(!dr)return;bki.style.left=Math.max(-bki.offsetWidth+60,Math.min(innerWidth-60,e.clientX-dr.x))+'px';bki.style.top=Math.max(0,Math.min(innerHeight-40,e.clientY-dr.y))+'px';});
  hd.addEventListener('pointerup',()=>{dr=null;});}
function loadInfo(){if(!BKI)BKI=fetch('photos/bk/info.json').then(r=>r.json()).catch(()=>({}));return BKI;}
function openInfo(n,sx,sy){const b=BKM[n];if(!b)return;try{VST.books.add(String(n));}catch(_){}hiBook(n);bki.querySelector('.tt').textContent=bT(b);const bd=bki.querySelector('.bd');bd.innerHTML='';
  const top=el('div','tp'),im=el('img');im.src='photos/bk/'+n+'.webp';im.alt=bT(b);const mt=el('div','mt'),lc=el('div','lc'),buy=el('button','buy'),bu=buyUrl(n);
  buy.textContent=bu?L('구매하기','Buy'):L('구매하기','Buy');if(!bu)buy.classList.add('off');buy.title=bu?L('소장각 스마트스토어에서 보기','View in the Sojanggak store'):L('스마트스토어 준비 중','Store coming soon');
  buy.onclick=()=>{if(!bu){toast(L('소장각 스마트스토어를 준비하고 있어요','The Sojanggak online store is coming soon'));return;}openUrl(bu);};
  lc.append(im,buy);if(PV[n]){const pv=el('button','buy',L('📖 미리보기','📖 Preview'));pv.style.marginTop='6px';pv.onclick=()=>openFlipFx(n);lc.append(pv);}top.append(lc,mt);bd.append(top);{const f=bkFmt(n);if(f)mt.append(el('div','fmt',f==='zine'?'Zine':'Book'));}mt.append(el('div','sz',`${b.w} × ${b.h} mm`));
  const was=!bki.hidden;bki.hidden=false;const W=bki.offsetWidth;
  if(!was||sx!=null){let L,T;if(innerWidth<760){L=(innerWidth-W)/2;T=sy!=null&&sy<innerHeight/2?innerHeight-Math.min(innerHeight*.55,420)-12:60;}
    else{L=sx==null?innerWidth-W-16:(sx<innerWidth/2?Math.min(innerWidth-W-12,sx+110):Math.max(12,sx-110-W));T=sy==null?70:Math.max(56,Math.min(innerHeight-440,sy-180));}
    bki.style.left=L+'px';bki.style.top=T+'px';}
  loadInfo().then(I=>{const d0=I[n]||I[String(n)];if(!d0||bki.querySelector('.tt').textContent!==bT(b))return;const d=LANG==='en'&&d0.en&&(d0.en.body||[]).length?d0.en:LANG==='en'&&d0.en?Object.assign({},d0,Object.fromEntries(Object.entries(d0.en).filter(([k,v])=>v&&(!Array.isArray(v)||v.length)))):d0;
    if(d.a)mt.append(el('div','au',d.a));if(d.co)mt.append(el('div','co',d.co));for(const x of(d.sp||[]))mt.append(el('div','sp',x));
    if(d.tl)bd.append(el('div','tl',d.tl));for(const x of(d.aw||[]))bd.append(el('div','aw','🏅 '+x));for(const p of(d.body||[]))bd.append(el('p',null,p));});}
// v219: 책 미리보기 — 펼침면을 한 장씩 넘겨 보기 (PDF 1–20쪽), 끝까지 넘기면 '구매해서 더보기'
const PV={1:{n:20,ar:1.388},8:{n:11,ar:2,s:1},10:{n:11,ar:1.3333,s:1},15:{n:11,ar:3,s:1},19:{n:11,ar:1,s:1},20:{n:11,ar:1.6178,s:1},30:{n:11,ar:1.42,s:1}}; /* s:1 = 낱쪽 PDF를 펼침면으로 묶은 것 */
const flp=el('div');flp.id='flp';flp.hidden=true;document.body.append(flp);
{const st=document.createElement('style');st.textContent=`#flp{position:fixed;inset:0;z-index:70;background:rgba(20,20,22,.86);display:flex;flex-direction:column;align-items:center;justify-content:center;user-select:none;-webkit-user-select:none}
#flp[hidden]{display:none}
body.visitor #ctl .vh{display:none!important}
#ctl .vis-t{display:none}body.visitor #ctl .vis-t{display:inline}body.visitor #ctl .adm-t{display:none}
#flp .bk{position:relative;width:min(94vw,calc((100vh - 150px)*1.388));aspect-ratio:966/696;perspective:2600px}
#flp .pg{position:absolute;top:0;width:50%;height:100%;background-color:#fff;background-repeat:no-repeat;background-size:200% 100%;box-shadow:0 10px 40px rgba(0,0,0,.45)}
#flp .L{left:0;background-position:0 0}#flp .R{right:0;background-position:100% 0}
#flp .lf{position:absolute;top:0;left:50%;width:50%;height:100%;transform-origin:0 50%;transform-style:preserve-3d;transition:transform .75s cubic-bezier(.4,.1,.25,1)}
#flp .lf>div{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;background-color:#fff;background-repeat:no-repeat;background-size:200% 100%}
#flp .lf .f{background-position:100% 0}#flp .lf .b{background-position:0 0;transform:rotateY(180deg)}
#flp .lf .sh{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(0,0,0,.25),rgba(0,0,0,0) 30%);opacity:0;transition:opacity .75s}
#flp .gut{position:absolute;left:50%;top:0;bottom:0;width:30px;margin-left:-15px;pointer-events:none;background:linear-gradient(90deg,rgba(0,0,0,0),rgba(0,0,0,.13) 50%,rgba(0,0,0,0))}
#flp .hz{position:absolute;top:0;bottom:0;width:50%;cursor:pointer}#flp .hz.l{left:0;cursor:w-resize}#flp .hz.r{right:0;cursor:e-resize}
#flp .bar{margin-top:14px;display:flex;gap:10px;align-items:center;color:#eee;font-size:13px}#flp .bar button{border:0;border-radius:999px;padding:8px 16px;font-size:14px;cursor:pointer;background:#fff;color:#222}#flp .bar button:disabled{opacity:.35;cursor:default}
#flp .tt{color:#fff;font-size:15px;font-weight:700;margin-bottom:10px;letter-spacing:.02em}
#flp .x{position:fixed;top:16px;right:16px;width:44px;height:44px;border-radius:50%;border:0;background:#fff;color:#222;font-size:22px;cursor:pointer}
#flp .end{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(255,255,255,.93);color:#222;font-size:15px;text-align:center;line-height:1.6}
#flp .end a{display:inline-block;background:#ff5fa2;color:#fff;font-weight:800;text-decoration:none;border-radius:16px;padding:14px 26px;font-size:18px;box-shadow:0 6px 18px rgba(255,95,162,.45);animation:flpb 2.4s ease-in-out infinite}@keyframes flpb{50%{transform:translateY(-5px)}}`;document.head.append(st);}
const FL={n:0,i:0,N:0,busy:false};
function flUrl(k){return 'photos/pv/'+FL.n+'/'+String(k).padStart(2,'0')+'.webp';}
function openFlip(n){if(!PV[n])return;const b=BKM[n];FL.n=n;FL.N=PV[n].n;FL.i=1;FL.busy=false;flp.innerHTML='';
  const x=el('button','x','✕');x.title=L('닫기 (Esc)','Close (Esc)');x.onclick=closeFlip;
  const bk=el('div','bk'),L_=el('div','pg L'),R_=el('div','pg R'),gut=el('div','gut'),hl=el('div','hz l'),hr=el('div','hz r');hl.onclick=()=>flipGo(-1);hr.onclick=()=>flipGo(1);bk.append(L_,R_,gut,hl,hr);{const ar=PV[n].ar||1.388;bk.style.width=`min(94vw,calc((100vh - 150px)*${ar}))`;bk.style.aspectRatio=String(ar);}
  const bar=el('div','bar'),pv=el('button',null,L('◀ 이전','◀ Prev')),nx=el('button',null,L('다음 ▶','Next ▶')),pg=el('span');pv.onclick=()=>flipGo(-1);nx.onclick=()=>flipGo(1);bar.append(pv,pg,nx);
  flp.append(x,el('div','tt',(b?bT(b):'')+L(' · 미리보기',' · preview')),bk,bar);FL.el={bk,L_,R_,pv,nx,pg};
  for(let k=1;k<=FL.N;k++){const im=new Image();im.src=flUrl(k);}
  flipDraw();flp.hidden=false;}
function flipDraw(){const E=FL.el;if(!E)return;const end=FL.i>FL.N;E.bk.querySelectorAll('.end').forEach(e=>e.remove());
  E.L_.style.backgroundPosition='';if(!end){E.L_.style.backgroundImage=E.R_.style.backgroundImage=`url(${flUrl(FL.i)})`;E.L_.style.visibility=FL.i===1?'hidden':'';}
  else{E.L_.style.backgroundImage=`url(${flUrl(FL.N)})`;E.L_.style.backgroundPosition=PV[FL.n]&&PV[FL.n].s?'0 0':'100% 0';E.R_.style.backgroundImage='none';E.L_.style.visibility='';const en=el('div','end'),bu=buyUrl(FL.n);en.append(el('div',null,L('미리보기는 여기까지예요.','That’s the end of the preview.')));
    const a=document.createElement('a');a.textContent=L('구매해서 더보기','Buy to read more');if(bu){a.href=bu;a.target='_blank';a.rel='noopener';}else a.onclick=e=>{e.preventDefault();toast(L('소장각 스마트스토어를 준비하고 있어요','The Sojanggak online store is coming soon'));};en.append(a);en.style.left='50%';en.style.width='50%';en.style.right='auto';E.bk.append(en);}
  E.pv.disabled=FL.i<=1;E.nx.disabled=end;E.pg.textContent=end?L('끝','End'):FL.i===1?L('표지','Cover'):`${FL.i} / ${FL.N}`;}
function flipGo(d){if(FL.busy)return;const E=FL.el;if(!E)return;const to=FL.i+d;if(to<1||to>FL.N+1)return;
  if(to>FL.N){FL.i=to;flipDraw();return;}if(FL.i>FL.N){FL.i=to;flipDraw();return;}
  FL.busy=true;const lf=el('div','lf'),f=el('div','f'),b=el('div','b'),sh=el('div','sh');lf.append(f,b,sh);
  if(d>0){f.style.backgroundImage=`url(${flUrl(FL.i)})`;b.style.backgroundImage=`url(${flUrl(to)})`;E.R_.style.backgroundImage=`url(${flUrl(to)})`;lf.style.transform='rotateY(0deg)';}
  else{/* 뒤로: 왼쪽 장이 오른쪽으로 넘어옴 */f.style.backgroundImage=`url(${flUrl(to)})`;b.style.backgroundImage=`url(${flUrl(FL.i)})`;E.L_.style.backgroundImage=`url(${flUrl(to)})`;E.L_.style.visibility=to===1?'hidden':'';lf.style.transform='rotateY(-180deg)';}
  E.bk.insertBefore(lf,E.bk.querySelector('.gut'));void lf.offsetWidth;requestAnimationFrame(()=>{lf.style.transform=d>0?'rotateY(-180deg)':'rotateY(0deg)';sh.style.opacity=1;});
  sndTick&&(()=>{try{sndTick();}catch(_){}})();
  setTimeout(()=>{FL.i=to;lf.remove();FL.busy=false;flipDraw();},780);}
/* v221: 책장 책(또는 화면 가운데)에서 표지가 눈앞으로 다가온 뒤, 표지를 넘기듯 열리며 미리보기 */
let LIFT=null;
function liftBook(n,done,R){const it=BKV.on&&BKV.it,g0=it&&objs.get(it.id);let m=null;if(g0)g0.traverse(o=>{if(!m&&o.userData&&o.userData.bk===n&&o.isMesh)m=o;});if(!m){done(null);return;}
  m.updateMatrixWorld();const p0=new THREE.Vector3(),q0=new THREE.Quaternion(),s0=new THREE.Vector3();m.matrixWorld.decompose(p0,q0,s0);if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();const bb=m.geometry.boundingBox,sz=bb.getSize(new THREE.Vector3()).multiply(s0),ctr=bb.getCenter(new THREE.Vector3());
  const c=new THREE.Mesh(m.geometry,m.material);scene.add(c);c.scale.copy(s0);m.visible=false;
  /* 표지 = 가장 얇은 축, 위 = 가장 긴 축 */const axes=[new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1)],ord=[0,1,2].sort((a,b)=>sz.getComponent(a)-sz.getComponent(b));
  const camF=new THREE.Vector3(0,0,1).applyQuaternion(camera.quaternion),camU=new THREE.Vector3(0,1,0).applyQuaternion(camera.quaternion),wUp=new THREE.Vector3(0,1,0);
  const fl=axes[ord[0]].clone();if(fl.clone().applyQuaternion(q0).dot(camF)<0)fl.negate();const LS_=BKM[n]&&BKM[n].w>BKM[n].h*1.05,upI=LS_?ord[1]:ord[2];/* v242: 가로형 책은 세로로 돌리지 않음 */const ul=axes[upI].clone();if(ul.clone().applyQuaternion(q0).dot(wUp)<0)ul.negate();const rl=new THREE.Vector3().crossVectors(ul,fl);
  const M1=new THREE.Matrix4().makeBasis(rl,ul,fl),M2=new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(camU,camF),camU,camF),q1=new THREE.Quaternion().setFromRotationMatrix(M2.multiply(M1.invert()));
  const hb=LS_?Math.max(sz.getComponent(ord[1]),sz.getComponent(ord[2])*innerHeight/innerWidth*1.1):sz.getComponent(ord[2]),look=camF.clone().negate();let p1;if(R&&R.height>10){const d2=hb/((R.height/innerHeight)*2*Math.tan(camera.fov*Math.PI/360)),nd=new THREE.Vector3((R.left+R.width/2)/innerWidth*2-1,-((R.top+R.height/2)/innerHeight)*2+1,.5).unproject(camera).sub(camera.position).normalize();p1=camera.position.clone().addScaledVector(nd,d2/Math.max(.2,nd.dot(look)));}else{const dist=(hb/.6)/(2*Math.tan(camera.fov*Math.PI/360));p1=camera.position.clone().addScaledVector(look,dist).addScaledVector(camU,-hb*.03);}const ARC=R?.05:.25,TILT=R?.14:.35;
  const ctrW0=ctr.clone().multiply(s0).applyQuaternion(q0),T0=performance.now(),D=950,tilt=new THREE.Quaternion();LIFT={c,m};
  const step=()=>{const u=Math.min(1,(performance.now()-T0)/D),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,q=q0.clone().slerp(q1,e);tilt.setFromAxisAngle(camU,Math.sin(u*Math.PI)*TILT);q.premultiply(tilt); /* 꺼낼 때 살짝 기울였다가 바로 듦 */
    const cw=ctr.clone().multiply(s0).applyQuaternion(q),pc=p0.clone().add(ctrW0).lerp(p1,e).addScaledVector(camU,Math.sin(u*Math.PI)*hb*ARC);c.quaternion.copy(q);c.position.copy(pc).sub(cw);
    if(u<1){requestAnimationFrame(step);return;}c.updateMatrixWorld();const B=new THREE.Box3().setFromObject(c);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const X of[B.min.x,B.max.x])for(const Y of[B.min.y,B.max.y])for(const Z of[B.min.z,B.max.z]){const v=new THREE.Vector3(X,Y,Z).project(camera),sx=(v.x+1)/2*innerWidth,sy=(1-v.y)/2*innerHeight;x0=Math.min(x0,sx);x1=Math.max(x1,sx);y0=Math.min(y0,sy);y1=Math.max(y1,sy);}
    done({x:(x0+x1)/2,y:(y0+y1)/2,w:x1-x0,h:y1-y0});setTimeout(liftEnd,120);};requestAnimationFrame(step);}
function liftEnd(){const L_=LIFT;LIFT=null;if(!L_)return;scene.remove(L_.c);L_.m.visible=true;}
function openFlipFx(n,from){if(!PV[n])return;const b=BKM[n];if(from===undefined){from=null;if(BKV.on&&BKV.on0&&BKV.on0.includes(n)&&!LIFT){closeInfo();bkv.hidden=true;openFlip(n);flp.style.transition='none';flp.style.opacity='0';const Rr=flp.querySelector('.R').getBoundingClientRect();liftBook(n,r=>openFlipFx(n,r||null),Rr);return;}}
  openFlip(n);flp.style.transition='none';flp.style.opacity='0';const R_=flp.querySelector('.R').getBoundingClientRect();
  const fx=el('div');fx.style.cssText=`position:fixed;left:${R_.left}px;top:${R_.top}px;width:${R_.width}px;height:${R_.height}px;z-index:72;perspective:2200px;pointer-events:none`;
  const cd=el('div');cd.style.cssText=`position:absolute;inset:0;transform-origin:0 50%;background:#fff url(photos/bk/${n}.webp) center/cover;box-shadow:0 18px 50px rgba(0,0,0,.45);backface-visibility:hidden;-webkit-backface-visibility:hidden`;fx.append(cd);document.body.append(fx);
  const cx=R_.left+R_.width/2,cy=R_.top+R_.height/2;let t0;if(from){const s0=Math.max(.04,(from.h||46)/R_.height);t0=`translate(${from.x-cx}px,${from.y-cy}px) scale(${s0})`;}else t0='scale(.35)';
  cd.style.transform=t0;cd.style.opacity=from?'1':'0';void cd.offsetWidth;cd.style.transition='transform .7s cubic-bezier(.2,.8,.25,1),opacity .35s';cd.style.transform='none';cd.style.opacity='1';
  setTimeout(()=>{flp.style.transition='opacity .25s';flp.style.opacity='1';cd.style.transition='transform .65s cubic-bezier(.45,.05,.3,1)';cd.style.transform='rotateY(-178deg)';setTimeout(()=>{fx.remove();flp.style.transition='';},700);},760);}
function closeFlip(){flp.hidden=true;liftEnd();if(BKV.on)bkv.hidden=false;flp.style.opacity='';flp.innerHTML='';FL.el=null;try{cv.focus({preventScroll:true});}catch(_){}}
flp.addEventListener('pointerdown',e=>e.stopPropagation());flp.addEventListener('wheel',e=>{e.stopPropagation();},{passive:true});
addEventListener('keydown',e=>{if(flp.hidden)return;if(e.key==='Escape')closeFlip();else if(e.key==='ArrowRight')flipGo(1);else if(e.key==='ArrowLeft')flipGo(-1);else return;e.stopImmediatePropagation();e.preventDefault();},true);
{let sx0=null;flp.addEventListener('touchstart',e=>{sx0=e.touches[0].clientX;},{passive:true});flp.addEventListener('touchend',e=>{if(sx0==null)return;const dx=e.changedTouches[0].clientX-sx0;sx0=null;if(Math.abs(dx)>40)flipGo(dx<0?1:-1);},{passive:true});}
function closeInfo(){bki.hidden=true;try{cv.focus({preventScroll:true});}catch(_){}if(!BKV.on)setTimeout(()=>{try{resumeWalk();}catch(_){}},50);if(bke.hidden)hiBook(null);}
addEventListener('keydown',e=>{if(e.key!=='Escape')return;const p=[pip,bki,bke,sge].find(x=>!x.hidden);if(p){if(p===pip)closePip();else if(p===bki)closeInfo();else{p.hidden=true;if(p===bke)hiBook(null);}e.stopImmediatePropagation();e.preventDefault();}},true);
// 소장각 책 보기: 디스플레이 선반 전체 + 아래 캐비닛이 한 화면에 들어오는 시점 + 책 하나씩 넘겨 보기
const BKV={on:false,i:0,list:[],S:null,back:null};
/* v227: 책장 보기 중에 화면을 끌면 그 자리에서 고개만 돌림(위치는 그대로) */
function bkLock(){CAMHOLD=true;if(!walk)setWalk(true,true);}
function bkUnlock(){CAMHOLD=false;}
const bkv=el('div');bkv.id='bkv';bkv.hidden=true;bkv.innerHTML='<div class="fr" style="--cp:polygon(0 50%,4% 18%,7% 0,93% 0,96% 18%,100% 50%,96% 82%,93% 100%,7% 100%,4% 82%);clip-path:var(--cp);-webkit-clip-path:var(--cp);background:rgba(58,62,68,.78)"><div class="in" style="clip-path:var(--cp);-webkit-clip-path:var(--cp);background:linear-gradient(180deg,rgba(40,98,214,.72),rgba(24,70,180,.72));backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)"><img alt=""><div style="min-width:0;flex:1"><div class="tt"></div><div class="mt"></div><div class="nv"><button data-a="-1" data-ko="◀ 이전" data-en="◀ Prev">◀ 이전</button><button data-a="1" data-ko="다음 ▶" data-en="Next ▶">다음 ▶</button><button data-a="p" data-ko="📖 미리보기" data-en="📖 Preview">📖 미리보기</button><button data-a="i" data-ko="설명 보기" data-en="Details">설명 보기</button><button data-a="x" data-ko="돌아가기" data-en="Back">돌아가기</button></div></div></div></div>';
document.body.append(bkv);bkv.addEventListener('pointerdown',e=>e.stopPropagation());
bkv.querySelectorAll('button').forEach(b=>b.onclick=()=>{const a=b.dataset.a;if(a==='x')closeBooks();else if(a==='p')openFlipFx(BKV.list[BKV.i]);else if(a==='i')infoNear(BKV.list[BKV.i]);else bkStep(+a);});
function bkStep(d){const n=BKV.list.length;BKV.i=BKV.hint?(d>0?0:n-1):(BKV.i+d+n)%n;showBook();}
function unitBooks(it){const out=[];if(!it)return out;const add=n=>{if(BKM[n]&&!out.includes(n))out.push(n);};
  for(const k of['f0','f1','b0','b1'])for(const e of((it.cfg&&it.cfg[k]&&it.cfg[k].L)||[])){for(const n of(e[2]||[]))add(n);for(const r of(e[3]||[]))for(const n of(r||[]))add(n);}for(const k in(it.cb||{}))for(const r of it.cb[k])for(const n of(r||[]))add(n);return out;}
function bookWorld(it,n){const g=it&&objs.get(it.id);let m=null;if(g)g.traverse(o=>{if(!m&&o.userData&&o.userData.bk===n)m=o;});if(!m)return null;const v=new THREE.Vector3();m.getWorldPosition(v);return v;}
function infoNear(n){const v=BKV.on0&&BKV.on0.includes(n)&&bookWorld(BKV.it,n);if(v){const p=v.clone().project(camera);openInfo(n,(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight);}else openInfo(n,null,null);}
function openBooks(S){const P=signAt(S);if(!P)return;if(selId!=null)select(null);const it=P.it,T=types[it.type],Pp=sysP(T,dimsOf(it),it),on=unitBooks(it);
  BKV.S=S;BKV.it=it;BKV.on=true;BKV.on0=on;BKV.list=[...on,...BOOKS.map(b=>b.n).filter(n=>!on.includes(n))];BKV.i=0;BKV.wasWalk=walk;{const d=new THREE.Vector3();camera.getWorldDirection(d);BKV.back={p:camera.position.clone(),t:walk?camera.position.clone().addScaledVector(d,2):controls.target.clone()};}
  const s_=S.lz>=0?1:-1,j=S.lx<0===(s_>0)?0:Pp.nb-1,sh=secShelves(T,Pp,s_,j,it);let lo=ndr(it,s_,j)?.25:.55,hi=lo+.5;for(const e of sh){if(e.t==='mag')hi=Math.max(hi,e.y+.45);else if(e.k>0&&e.rows)hi=Math.max(hi,e.y+.1);}
  const a=P.a,c=Math.cos(a),sn=Math.sin(a),lx=Pp.cx(j),lz=Pp.pz+s_*.22,wx=it.x+lx*c+lz*sn,wz=it.z-lx*sn+lz*c,fx=Math.sin(a)*s_,fz=Math.cos(a)*s_,y0=it.y||0;
  const vf=camera.fov*Math.PI/360,hf=Math.atan(Math.tan(vf)*camera.aspect),span=hi-lo,dist=Math.max(span/2/Math.tan(vf),(Pp.bw/2+.08)/Math.tan(hf))*1.12+.1,el_=.2,cyy=y0+(lo+hi)/2;
  BKV.home=[wx+fx*dist*Math.cos(el_),cyy+dist*Math.sin(el_),wz+fz*dist*Math.cos(el_),wx,cyy,wz];{const C=sgCfg(S);if(okCam(C.cam))BKV.home=[...C.cam.p,...C.cam.t];}camTo(...BKV.home);bkv.hidden=false;bkHint();}
function bkHint(){BKV.hint=true;const img=bkv.querySelector('img');img.hidden=true;bkv.querySelector('.tt').textContent=L('📚 책을 눌러 보세요','📚 Tap a book');bkv.querySelector('.mt').textContent=L('책장의 책을 누르면 설명과 미리보기가 떠요 · ◀ ▶로 한 권씩 넘겨 볼 수도 있어요','Tap a book on the shelf for details and a preview · or use ◀ ▶');bkv.querySelectorAll('[data-ko]').forEach(x=>x.textContent=L(x.dataset.ko,x.dataset.en));for(const a of['p','i']){const b=bkv.querySelector(`[data-a="${a}"]`);if(b)b.hidden=true;}}
function showBook(noCam){BKV.hint=false;const n=BKV.list[BKV.i],b=BKM[n],img=bkv.querySelector('img');img.hidden=false;{const ib=bkv.querySelector('[data-a="i"]');if(ib)ib.hidden=false;}img.src='photos/bk/'+n+'.webp';img.alt=bT(b);bkv.querySelector('.tt').textContent=bT(b);bkv.querySelectorAll('[data-ko]').forEach(x=>x.textContent=L(x.dataset.ko,x.dataset.en));
  {const pb=bkv.querySelector('[data-a="p"]');if(pb)pb.hidden=!PV[n];}
  const here=BKV.on0.includes(n);bkv.querySelector('.mt').textContent=`${b.w} × ${b.h} mm · ${BKV.i+1} / ${BKV.list.length}`+(here?L(' · 이 책장에 진열 중',' · on this shelf'):'');
  if(!bki.hidden){const f=()=>infoNear(n);if(camTw)camTw.after=f;else f();}}
function closeBooks(){bkUnlock();BKV.on=false;bkv.hidden=true;closeInfo();if(BKV.back)camTo(BKV.back.p.x,BKV.back.p.y,BKV.back.p.z,BKV.back.t.x,BKV.back.t.y,BKV.back.t.z,1,(BKV.wasWalk||RESUME)?()=>{RESUME=false;setWalk(true,true);try{cv.focus({preventScroll:true});}catch(_){}}:null);}
addEventListener('keydown',e=>{if(!BKV.on)return;if(e.key==='Escape')closeBooks();else if(e.key==='ArrowRight')bkStep(1);else if(e.key==='ArrowLeft')bkStep(-1);});

