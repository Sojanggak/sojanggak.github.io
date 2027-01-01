/* ---------- v214 링크창: 분홍 둥근 버튼(가구 위에 둥둥) · 관리자는 끌어 옮기기 ---------- */
var LINKHOST=new Set(['photoboard','blurposter','pegboard','alframe']),LMESH=[],lnDown=null,lnDrag=null,LNT=0;
function linkAnchor(l){if(typeof l.a==='number'){const it=items.find(i=>i.uid===l.a);return it&&!isStoreX(it.x)?it:null;}return items.find(i=>i.type===l.a&&!isStoreX(i.x))||null;}
function linkTex(txt){const F='800 62px sans-serif',mc=document.createElement('canvas').getContext('2d');mc.font=F;const mm=mc.measureText(txt),tw=Math.ceil(mm.width),asc=Math.ceil(mm.actualBoundingBoxAscent||46),dsc=Math.ceil(mm.actualBoundingBoxDescent||10),P=34,SH=8,BW=tw+P*2,BH=asc+dsc+P*2,W_=BW+SH,H_=BH+SH;
  const t=cvTex(W_,H_,(x,w,h)=>{const rr=(X,Y,Wd,Ht,r)=>{x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+Wd,Y,X+Wd,Y+Ht,r);x.arcTo(X+Wd,Y+Ht,X,Y+Ht,r);x.arcTo(X,Y+Ht,X,Y,r);x.arcTo(X,Y,X+Wd,Y,r);x.closePath();};const r=Math.min(BH/2,BH*.34);
    x.clearRect(0,0,w,h);x.fillStyle='rgba(120,20,60,.22)';rr(SH,SH,BW,BH,r);x.fill();x.fillStyle='#ff5fa2';rr(0,0,BW,BH,r);x.fill();
    x.fillStyle='#fff';x.textAlign='left';x.textBaseline='alphabetic';x.font=F;x.fillText(txt,P,P+asc);});return{t,ar:W_/H_,hs:H_/184};}
function linkTick(dt){LNT+=dt;for(let i=LINKW.length;i<LMESH.length;i++)LMESH[i].visible=false;
  LINKW.forEach((l,i)=>{let m=LMESH[i];if(!m){m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=5;scene.add(m);LMESH[i]=m;}
    const it=linkAnchor(l);if(!it){m.visible=false;return;}const k=l.t+'|'+l.s+'|'+LANG;if(m.userData.k!==k){m.userData.k=k;if(m.material.map)m.material.map.dispose();const T_=linkTex(tr(l.t||'링크'));m.material.map=T_.t;m.material.needsUpdate=true;m.userData.ar=T_.ar;m.userData.hs=T_.hs;}
    const hh=.092*(l.s||1)*(m.userData.hs||1);m.scale.set(hh*m.userData.ar,hh,1);
    const d=dimsOf(it),a=(it.rot||0)*Math.PI/180,c=Math.cos(a),s_=Math.sin(a),lz=d.d/2+.07,lx=l.x||0,bob=lnDrag&&lnDrag.i===i?0:Math.sin(LNT*2.2+i*1.7)*.012;
    m.position.set(it.x+lx*c+lz*s_,(it.y||0)+d.h+(l.y!=null?l.y:.06)+bob,it.z-lx*s_+lz*c);m.rotation.set(0,a,Math.sin(LNT*1.3+i)*.02);m.visible=true;m.userData.i=i;});}
function linkHit(e){rcAt(e);let best=null;for(const m of LMESH){if(!m.visible)continue;const h=sgRc.intersectObject(m,false)[0];if(h&&(!best||h.distance<best.d))best={i:m.userData.i,d:h.distance};}return best;}
const lnPl=new THREE.Plane(),lnP=new THREE.Vector3();
function linkLocal(e,l,it){const d=dimsOf(it),a=(it.rot||0)*Math.PI/180,c=Math.cos(a),s_=Math.sin(a),m=LMESH[LINKW.indexOf(l)];lnPl.setFromNormalAndCoplanarPoint(new THREE.Vector3(s_,0,c),m.position);rcAt(e);if(!sgRc.ray.intersectPlane(lnPl,lnP))return null;const dx=lnP.x-it.x,dz=lnP.z-it.z;return{x:dx*c-dz*s_,y:lnP.y-((it.y||0)+d.h)};}
addEventListener('pointerdown',e=>{if(e.target!==cv||e.button!==0)return;const h=linkHit(e);if(!h)return;e.stopPropagation();lnDown={x:e.clientX,y:e.clientY,i:h.i};if(!VISITOR){const l=LINKW[h.i],it=linkAnchor(l),p=it&&linkLocal(e,l,it);if(p)lnDown.off={x:p.x-(l.x||0),y:p.y-(l.y!=null?l.y:.06)};}},true);
addEventListener('pointermove',e=>{if(!lnDown||!lnDown.off)return;e.stopPropagation();if(!lnDrag&&Math.hypot(e.clientX-lnDown.x,e.clientY-lnDown.y)<5)return;const l=LINKW[lnDown.i],it=l&&linkAnchor(l),p=it&&linkLocal(e,l,it);if(!p)return;if(!lnDrag){lnDrag={i:lnDown.i};pushUndo();}
  LINKW[lnDown.i]={...l,x:+Math.max(-1.5,Math.min(1.5,p.x-lnDown.off.x)).toFixed(3),y:+Math.max(-1,Math.min(1.5,p.y-lnDown.off.y)).toFixed(3)};cv.style.cursor='grabbing';},true);
addEventListener('pointerup',e=>{if(!lnDown)return;const D=lnDown;lnDown=null;e.stopPropagation();if(lnDrag){lnDrag=null;cv.style.cursor='';changed();toast('링크창 위치를 옮겼어요 · 📢 게시해야 방문자에게 보여요');return;}if(Math.hypot(e.clientX-D.x,e.clientY-D.y)<8){const u=(LINKW[D.i]||{}).u;if(u&&/^https?:\/\//.test(u))openUrl(u);else toast(L('아직 링크가 없어요','No link yet'));}},true);
addEventListener('pointermove',e=>{if(e.target===cv&&!e.buttons&&linkHit(e))cv.style.cursor='pointer';},false);
/* v230: 태국 약 패키지 아카이브 — 인스타그램 프로필 임베드(6개 제한) 대신 게시물 149개를 내려가며 볼 수 있는 격자 */
const thg=el('div');thg.id='thg';thg.hidden=true;document.body.append(thg);thg.addEventListener('pointerdown',e=>e.stopPropagation());thg.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
{const st=document.createElement('style');st.textContent=`#thg{position:fixed;z-index:66;left:50%;top:50%;transform:translate(-50%,-50%);width:min(984px,96vw);height:min(88vh,1040px);background:#fffdf6;border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,.35);display:flex;flex-direction:column;overflow:hidden}#thg[hidden]{display:none}
#thg .hd{display:flex;align-items:center;gap:10px;padding:10px 12px;background:#1f2a36;color:#fff}#thg .hd b{flex:1;font-size:14px}#thg .hd a{color:#ffd1e6;font-size:12px;text-decoration:none}#thg .hd button{background:none;border:0;color:#fff;font-size:18px;cursor:pointer}
#thg .gr{flex:1;overflow:auto;display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:max-content;align-content:start;gap:4px;padding:4px;-webkit-overflow-scrolling:touch}#thg .c{position:relative;aspect-ratio:1;overflow:hidden;background:#eee;border-radius:4px;cursor:pointer}#thg .c .w{position:absolute;left:0;top:0;width:320px;height:320px;transform-origin:0 0;overflow:hidden}#thg .c iframe{position:absolute;left:0;top:-54px;width:320px;height:720px;border:0;pointer-events:none}
#thg .ft{font-size:11.5px;color:#666;text-align:center;padding:6px}#thg .more{grid-column:1/-1;text-align:center;color:#888;font-size:12px;padding:16px}`;document.head.append(st);}
window.__thg=t=>openThGrid(t);function openThGrid(title){thg.innerHTML='';const hd=el('div','hd'),x=el('button',null,'✕'),a=document.createElement('a');a.href='https://www.instagram.com/thainy.pharmacy/';a.target='_blank';a.rel='noopener';a.textContent=L('인스타그램에서 보기 ↗','Open Instagram ↗');x.onclick=()=>{thg.hidden=true;thg.innerHTML='';setTimeout(()=>{try{resumeWalk();}catch(_){}},50);};hd.append(el('b',null,title||L('태국 약 패키지 아카이브','Thai Pharmacy Archive')),a,x);
  /* v231: 인스타그램 격자처럼 게시물 크기(정사각) 3열 — 처음엔 몇 줄만, 아래로 내리면 이어서 불러옴 */
  const gr=el('div','gr'),codes=THPH.slice(),sent=el('div','more',L('불러오는 중…','Loading…'));let idx=0;thg.append(hd,gr,el('div','ft',L(`게시물 ${codes.length}개 · 누르면 인스타그램에서 크게 봐요`,`${codes.length} posts · tap to open on Instagram`)));thg.hidden=false;
  const io=new IntersectionObserver(es=>{for(const en of es){if(!en.isIntersecting)continue;const c=en.target;io.unobserve(c);const f=document.createElement('iframe');f.src='https://www.instagram.com/p/'+c.dataset.k+'/embed/';f.setAttribute('scrolling','no');c.querySelector('.w').append(f);}},{root:gr,rootMargin:'120px'});
  const fit=()=>{const c=gr.querySelector('.c');if(!c)return;const k=c.clientWidth/320;gr.querySelectorAll('.w').forEach(w=>w.style.transform=`scale(${k})`);};
  const more=()=>{const n=idx===0?9:6;for(let q=0;q<n&&idx<codes.length;q++,idx++){const k=codes[idx],c=el('div','c'),w=el('div','w');c.dataset.k=k;c.append(w);c.onclick=()=>openUrl('https://www.instagram.com/p/'+k+'/');gr.insertBefore(c,sent);io.observe(c);}requestAnimationFrame(fit);if(idx>=codes.length)sent.remove();else requestAnimationFrame(()=>{if(sent.isConnected&&sent.getBoundingClientRect().top<gr.getBoundingClientRect().bottom+40)more();});};
  gr.append(sent);more();const so=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)&&idx<codes.length)setTimeout(more,60);},{root:gr,rootMargin:'40px'});so.observe(sent);addEventListener('resize',fit);}

addEventListener('keydown',e=>{if(e.key==='Escape'&&!thg.hidden){thg.hidden=true;thg.innerHTML='';e.stopImmediatePropagation();setTimeout(()=>{try{resumeWalk();}catch(_){}},50);}},true);

/* v229: 링크창 — 관리자 화면에서 오른쪽 클릭하면 글자·링크·크기를 고치는 창, 휠로 크기 조절 */
const lnEd=el('div');lnEd.id='lnEd';lnEd.hidden=true;document.body.append(lnEd);lnEd.addEventListener('pointerdown',e=>e.stopPropagation());lnEd.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
{const st=document.createElement('style');st.textContent='#lnEd{position:fixed;z-index:80;width:280px;background:#fff;color:#222;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.3);padding:10px 12px 12px;font-size:12px;display:flex;flex-direction:column;gap:6px}#lnEd[hidden]{display:none}#lnEd b{font-size:13px}#lnEd input[type=text]{font:13px inherit;border:1px solid #ddd;border-radius:7px;padding:6px 8px;width:100%;box-sizing:border-box}#lnEd .r{display:flex;gap:8px;align-items:center}#lnEd .r input{flex:1}#lnEd .bt{display:flex;gap:6px;justify-content:flex-end;margin-top:2px}';document.head.append(st);}
let lnEdU=false;function lnTouch(){if(!lnEdU){pushUndo();lnEdU=true;}}
function lnEdit(i,x,y){const l=LINKW[i];if(!l)return;lnEdU=false;lnEd.innerHTML='';lnEd.append(el('b',null,'링크창 고치기'));
  const mk=(k,ph,max)=>{const t=el('input');t.type='text';t.placeholder=ph;t.maxLength=max;t.value=l[k]||'';t.oninput=()=>{lnTouch();LINKW[i]={...LINKW[i],[k]:t.value};clearTimeout(t._tm);t._tm=setTimeout(()=>changed(),500);};t.onchange=()=>{clearTimeout(t._tm);changed();};return t;};
  const r=el('div','r'),rg=el('input'),lb=el('span');rg.type='range';rg.min=40;rg.max=250;rg.step=5;rg.value=Math.round((l.s||1)*100);lb.textContent=rg.value+'%';rg.oninput=()=>{lnTouch();lb.textContent=rg.value+'%';LINKW[i]={...LINKW[i],s:+rg.value/100};};rg.onchange=()=>changed();r.append(el('span',null,'크기'),rg,lb);
  const bt=el('div','bt'),del=el('button','b','삭제'),ok=el('button','b pri','닫기');del.onclick=()=>{pushUndo();LINKW.splice(i,1);changed();lnEd.hidden=true;};ok.onclick=()=>{lnEd.hidden=true;};bt.append(del,ok);
  lnEd.append(el('div',null,'버튼 글자'),mk('t','예: 구매하기 | Buy',60),el('div',null,'링크 (https://…)'),mk('u','https://',500),r,el('div','nt','링크창 위에서 마우스 휠을 굴려도 크기가 바뀌어요. 📢 게시해야 방문자에게 보여요.'),bt);
  lnEd.hidden=false;const w=280,h=lnEd.offsetHeight;lnEd.style.left=Math.max(8,Math.min(innerWidth-w-8,x+10))+'px';lnEd.style.top=Math.max(8,Math.min(innerHeight-h-8,y+10))+'px';setTimeout(()=>{const f=lnEd.querySelector('input');if(f)f.focus();},30);}
addEventListener('contextmenu',e=>{if(VISITOR||e.target!==cv)return;const h=linkHit(e);if(!h)return;e.preventDefault();e.stopPropagation();lnEdit(h.i,e.clientX,e.clientY);},true);
addEventListener('pointerdown',e=>{if(!lnEd.hidden&&!lnEd.contains(e.target))lnEd.hidden=true;},true);
{let wt=0;addEventListener('wheel',e=>{if(VISITOR||e.target!==cv)return;const h=linkHit(e);if(!h)return;e.preventDefault();e.stopPropagation();const l=LINKW[h.i];if(!wt)pushUndo();const s=Math.max(.4,Math.min(2.5,(l.s||1)*(e.deltaY<0?1.05:1/1.05)));LINKW[h.i]={...l,s:+s.toFixed(3)};clearTimeout(wt);wt=setTimeout(()=>{wt=0;changed();},400);},{capture:true,passive:false});}
/* v235: 휠 줌 — 목표점에 가까워져도 느려지지 않게. 최소 속도를 두고, 아주 가까워지면 목표점도 함께 앞으로 밀어 계속 나아감 */
addEventListener('wheel',e=>{if(walk||e.target!==cv||e.defaultPrevented||e.ctrlKey||!controls||camTw)return;e.preventDefault();e.stopImmediatePropagation();
  const cam=camera.position,tg=controls.target,v=cam.clone().sub(tg),d=v.length()||1e-3;v.divideScalar(d);
  const dy=e.deltaMode===1?e.deltaY*33:e.deltaMode===2?e.deltaY*400:e.deltaY,k=Math.max(-1.5,Math.min(1.5,dy/100)),step=Math.max(.16,d*.14)*Math.abs(k);
  if(k<0){const nd=d-step;cam.addScaledVector(v,-step);if(nd<.45){tg.addScaledVector(v,-(.45-nd));if(tg.y<.02){tg.y=.02;}}if(cam.y<.08)cam.y=.08;if(cam.distanceTo(tg)<.2){cam.copy(tg).addScaledVector(v,.2);}}
  else{const nd=Math.min(controls.maxDistance,d+step);cam.copy(tg).addScaledVector(v,nd);}
  controls.update();},{capture:true,passive:false});


/* ---------- v214 타공판 문구류 (선반·트레이·바구니·펜꽂이·봉에 올리기) ---------- */
function statModel(k){const g=new THREE.Group(),ST_=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:.45,...(o||{})});let w=.04,stand=false;
  if(k==='scissors'){const sv=ST_(0xc9ccd0,{metalness:.8,roughness:.25}),hd=ST_(0xf08a24);for(const s of[-1,1]){const b=new THREE.Mesh(new THREE.BoxGeometry(.085,.003,.007),sv);b.position.set(.03,.002+(s>0?.003:0),0);b.rotation.y=s*.09;g.add(b);const t=new THREE.Mesh(new THREE.TorusGeometry(.011,.0032,8,16),hd);t.rotation.x=Math.PI/2;t.position.set(-.025,.003,s*.012);g.add(t);}w=.1;}
  else if(k==='glue'){const b=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.07,16),ST_(0xf4f2ea));b.position.y=.035;g.add(b);const lb=new THREE.Mesh(new THREE.CylinderGeometry(.0122,.0122,.03,16),ST_(0x2f7de1));lb.position.y=.035;g.add(lb);const c=new THREE.Mesh(new THREE.CylinderGeometry(.0128,.0128,.022,16),ST_(0xd8392b));c.position.y=.081;g.add(c);w=.032;stand=true;}
  else if(k==='ruler'){const r=new THREE.Mesh(new THREE.BoxGeometry(.15,.003,.03),new THREE.MeshStandardMaterial({color:0xdff3ff,transparent:true,opacity:.6,roughness:.1}));r.position.y=.0015;g.add(r);for(let i=0;i<=15;i++){const t=new THREE.Mesh(new THREE.BoxGeometry(.0006,.0005,i%5?.005:.009),ST_(0x223344));t.position.set(-.075+i*.01,.0033,-.015+(i%5?.0025:.0045));g.add(t);}w=.155;}
  else if(k==='mtape'||k==='stape'){const R_=k==='mtape'?.024:.019,tb=k==='mtape'?.008:.006,m=k==='mtape'?ST_(0xe9d8ae,{roughness:.8}):new THREE.MeshStandardMaterial({color:0xcfe6ff,transparent:true,opacity:.7,roughness:.15});const t=new THREE.Mesh(new THREE.TorusGeometry(R_,tb,10,24),m);t.scale.z=k==='mtape'?1.4:1.6;t.position.y=R_+tb;g.add(t);w=(R_+tb)*2+.006;stand=true;}
  else if(k==='clip'){const b=new THREE.Mesh(new THREE.BoxGeometry(.032,.018,.014),ST_(0x1d1e21,{roughness:.3}));b.position.y=.009;g.add(b);const wv=new THREE.Mesh(new THREE.TorusGeometry(.013,.0012,6,14,Math.PI),ST_(0xd7dade,{metalness:.8,roughness:.2}));wv.position.set(0,.018,0);g.add(wv);w=.036;}
  else if(k==='pen'){const b=new THREE.Mesh(new THREE.CylinderGeometry(.0045,.0045,.13,12),ST_(0xf3f3f1));b.rotation.z=Math.PI/2;b.position.y=.0045;g.add(b);const c=new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,.035,12),ST_(0x1f4fc4));c.rotation.z=Math.PI/2;c.position.set(.05,.0045,0);g.add(c);w=.135;}
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.raycast=()=>{};}});return{g,w,stand};}
function statPut(par,list,st,w,d,h){const base=st==='slant'?.035:.0035;
  if(st==='cup'){list.forEach((k,i)=>{const m=statModel(k),a=i*2.4;if(!m.stand){m.g.rotation.z=Math.PI/2;m.g.position.set(Math.cos(a)*w*.14,.06,.005+Math.sin(a)*w*.14);}else m.g.position.set(Math.cos(a)*w*.16,.003,.005+Math.sin(a)*w*.16);par.add(m.g);});return;}
  if(st!=='flat'&&st!=='tray'&&st!=='slant'&&st!=='box'){list.forEach((k,i)=>{const m=statModel(k);if(k==='mtape'||k==='stape'){m.g.position.set(-w/2+.05+i*.06,.055-.03,d/2-.02);m.g.rotation.y=Math.PI/2;}else{m.g.position.set(-w/2+.06+i*.06,.06,d/2-.02);m.g.rotation.z=-Math.PI/2.3;}par.add(m.g);});return;}
  let x=-w/2+.012,z=0,row=0;const lim=w/2-.008;for(const k of list){const m=statModel(k);if(x+m.w>lim){row++;x=-w/2+.012;}const zz=row===0?.012*(d>.11?1:0):-d*.28;m.g.position.set(x+m.w/2,base,Math.min(d/2-.02,zz));if(m.stand&&(k==='mtape'||k==='stape'))m.g.rotation.y=0;if(st==='slant')m.g.rotation.x=Math.atan2(.045,d);par.add(m.g);x+=m.w+.008;}}
addEventListener('contextmenu',e=>{if(VISITOR||e.target!==cv||sgCtx)return;setRay(e);const hs=ray.intersectObjects(furnRoot.children,true);let it=null;for(const h of hs){let o=h.object;while(o&&o.userData.fid==null)o=o.parent;if(o){it=items.find(i=>i.id===o.userData.fid);if(it)break;}}
  if(!it||types[it.type].kind!=='pegshelf')return;e.preventDefault();e.stopPropagation();ctxClose();const m=sgCtx=el('div','sgCtx');m.append(el('div','h','✏️ 문구류 넣기 · '+(types[it.type].name||'')));
  for(const k of STATK){const lb=el('label');lb.style.cssText='display:flex;gap:6px;align-items:center;font-size:12.5px;padding:2px 0;cursor:pointer';const cb=el('input');cb.type='checkbox';cb.checked=(it.stat||[]).includes(k);cb.onchange=()=>{pushUndo();const L_=(it.stat||[]).filter(v=>v!==k);if(cb.checked)L_.push(k);if(L_.length)it.stat=L_;else delete it.stat;rebuild(it);changed();};lb.append(cb,document.createTextNode(STATN[k]));m.append(lb);}
  document.body.append(m);m.style.left=Math.min(innerWidth-m.offsetWidth-8,e.clientX)+'px';m.style.top=Math.min(innerHeight-m.offsetHeight-8,e.clientY)+'px';},true);

/* ---------- v214 커피 마시기 · 아이폰 집어 보기 (자리에 앉은 사람의 오른팔) ---------- */
var PACT=null,PHT=null;
function phoneTex(){if(PHT)return PHT;PHT=cvTex(256,548,(x,w,h)=>{const g2=x.createLinearGradient(0,0,0,h);g2.addColorStop(0,'#fff3b0');g2.addColorStop(1,'#ffc9de');x.fillStyle=g2;x.fillRect(0,0,w,h);x.fillStyle='#111';x.fillRect(w/2-40,10,80,18);
  x.fillStyle='#fff100';x.beginPath();x.arc(w/2,92,34,0,7);x.fill();x.fillStyle='#231815';x.font='bold 30px sans-serif';x.textAlign='center';x.fillText('今',w/2,103);x.font='bold 20px sans-serif';x.fillText('소장의 추천 웹툰',w/2,160);
  for(let i=0;i<5;i++){x.fillStyle='rgba(255,255,255,.92)';const y=190+i*64;x.beginPath();x.roundRect?x.roundRect(22,y,w-44,48,24):x.rect(22,y,w-44,48);x.fill();x.fillStyle='#ccc';x.fillRect(46,y+16,90+((i*37)%60),8);x.fillStyle='#f5b400';x.fillRect(46,y+30,46,6);}});return PHT;}
function personFor(o){let best=null,bd=1.3;for(const p of items){if(types[p.type].kind!=='person'||isStoreX(p.x))continue;const d=Math.hypot(p.x-o.x,p.z-o.z);if(d<bd){bd=d;best=p;}}return best;}
function armSet(ag,P,el_,wr,hm){for(const c of ag.children.slice()){ag.remove(c);if(c.geometry&&!c.userData.hd)c.geometry.dispose();}const V=(a,b,c)=>new THREE.Vector3(a,b,c),lerp=(a,b,t)=>a.clone().lerp(b,t),A=P.A;
  const seg=(a,b,r1,r2,m)=>{const v=new THREE.Vector3().subVectors(b,a),mm=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,v.length(),20,1),m);mm.position.copy(a).add(b).multiplyScalar(.5);mm.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());mm.castShadow=true;ag.add(mm);},
    ball=(p,r,m,sc)=>{const mm=new THREE.Mesh(new THREE.SphereGeometry(r,18,12),m);mm.position.copy(p);if(sc)mm.scale.set(sc[0],sc[1],sc[2]);mm.castShadow=true;ag.add(mm);};
  const sh=P.sh;ball(sh,A*1.45,P.mTop,[1,.9,1]);if(P.ST)seg(sh,lerp(sh,el_,.45),A*1.42,A*1.3,P.mTop);seg(P.ST?lerp(sh,el_,.4):sh,el_,A*1.12,A*.88,P.mSk);ball(el_,A*.88,P.mSk);seg(el_,lerp(el_,wr,.4),A*.88,A*.92,P.mSk);seg(lerp(el_,wr,.4),wr,A*.92,A*.7,P.mSk);handAt(ag,el_,wr,A,P.mSk,P.sx,hm||(el_===P.el&&wr===P.wr?P.hm:'hold'));}
function ik(P,W){const S=P.sh,l1=P.sh.distanceTo(P.el),l2=P.el.distanceTo(P.wr),D=new THREE.Vector3().subVectors(W,S);let d=D.length();d=Math.min(d,l1+l2-1e-4);D.normalize();const a=(l1*l1-l2*l2+d*d)/(2*d),hh=Math.sqrt(Math.max(0,l1*l1-a*a));
  const pole=new THREE.Vector3(P.sx*.6,-1,-.25);pole.addScaledVector(D,-pole.dot(D)).normalize();const el_=S.clone().addScaledVector(D,a).addScaledVector(pole,hh),wr=S.clone().addScaledVector(D,d);return[el_,wr];}
const easeIO=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
function personAct(o,kind){if(PACT)return;const p=personFor(o),pg=p&&objs.get(p.id),og=objs.get(o.id);if(!og)return;
  if(!pg||!pg.userData.parm){if(kind==='phone')wtShow(null);else toast(L('따뜻한 커피 한 잔 ☕','A warm cup of coffee ☕'));return;}
  const P=pg.userData.parm,ag=pg.children.find(c=>c.userData.arm);if(!ag)return;pg.updateMatrixWorld();og.updateMatrixWorld();const toL=v=>pg.worldToLocal(v.clone());
  const A={kind,p,pg,P,ag,o,og,t:0,stage:0};
  if(kind==='drink'){const d=dimsOf(o);A.grab=toL(og.localToWorld(new THREE.Vector3(.055,d.h*.5,0)));A.orig=toL(og.getWorldPosition(new THREE.Vector3()));A.hOff=A.orig.clone().sub(A.grab);A.mouth=new THREE.Vector3(P.sx*.02*P.Hh,P.hp.y-.07*P.Hh,P.hp.z+P.hr*1.05+.05);A.q0=og.quaternion.clone();A.T=[.8,.8,1.1,.8,.7];}
  else{const ph=og.userData.ph;if(!ph){wtShow(null);return;}A.grab=toL(ph.getWorldPosition(new THREE.Vector3()));A.view=new THREE.Vector3(P.sx*.01*P.Hh,P.hp.y-.1*P.Hh,P.hp.z+.17*P.Hh);A.T=[.8,.9];
    ph.visible=false;A.phm=ph.clone();A.phm.visible=true;scene.add(A.phm);ph.getWorldPosition(A.phm.position);ph.getWorldQuaternion(A.phm.quaternion);A.q0=A.phm.quaternion.clone();A.ph=ph;A.wasWalk=walk;A.camP=camera.position.clone();A.camT=controls.target.clone();}
  PACT=A;}
function pactTick(dt){const A=PACT;if(!A)return;if(!objs.get(A.p.id)||objs.get(A.p.id)!==A.pg||objs.get(A.o.id)!==A.og){pactEnd();return;}if(A.hold)return;A.t+=dt;let tt=A.t,st=0;while(st<A.T.length&&tt>A.T[st]){tt-=A.T[st];st++;}const u=st<A.T.length?easeIO(Math.min(1,tt/A.T[st])):1,P=A.P,toW=v=>A.pg.localToWorld(v.clone());let W;
  if(A.kind==='drink'){const up=A.mouth.clone().add(new THREE.Vector3(0,.01,0));W=st===0?P.wr.clone().lerp(A.grab,u):st===1?A.grab.clone().lerp(A.mouth,u):st===2?A.mouth.clone().lerp(up,Math.sin(u*Math.PI)):st===3?A.mouth.clone().lerp(A.grab,u):st===4?A.grab.clone().lerp(P.wr,u):P.wr.clone();
    if(st>=1&&st<=3){const O=toW(W.clone().add(A.hOff));A.og.position.copy(furnRoot.worldToLocal(O));const tilt=st===2?-.85*Math.sin(u*Math.PI):0,ax=new THREE.Vector3(1,0,0).transformDirection(A.pg.matrixWorld);A.og.quaternion.copy(new THREE.Quaternion().setFromAxisAngle(ax,tilt)).multiply(A.q0);}
    else if(st===4&&A.og.position){sync(A.o);A.og.quaternion.copy(A.q0);}
    if(st>=A.T.length){armSet(A.ag,P,P.el,P.wr);sync(A.o);A.og.quaternion.copy(A.q0);PACT=null;return;}}
  else{const back=!!A.back;if(!back){W=st===0?P.wr.clone().lerp(A.grab,u):A.grab.clone().lerp(A.view,u);}else{W=st===0?A.view.clone().lerp(A.grab,u):A.grab.clone().lerp(P.wr,u);}
    if((!back&&st>=1)||(back&&st===0)){const pw=toW(W.clone().add(new THREE.Vector3(0,.075,.025)));/* v219: 손 위에 폰 */A.phm.position.copy(pw);const eye=toW(new THREE.Vector3(0,P.hp.y+.005*P.Hh,P.hp.z+P.hr*.6));/* 화면(+z)이 눈을 향하게 */const tq=new THREE.Quaternion();const m4=new THREE.Matrix4().lookAt(eye,pw,new THREE.Vector3(0,1,0));tq.setFromRotationMatrix(m4);const w_=back?1-u:u;A.phm.quaternion.copy(A.q0).slerp(tq,w_);}
    if(!back&&st>=A.T.length){A.hold=true;const pw=A.phm.position.clone(),eye=toW(new THREE.Vector3(0,P.hp.y+.01*P.Hh,P.hp.z+P.hr*1.35));camTo(eye.x,eye.y,eye.z,pw.x,pw.y,pw.z,1.0,()=>wtShow(A));}
    if(back&&st>=A.T.length){armSet(A.ag,P,P.el,P.wr);pactEnd();return;}}
  const[el_,wr]=ik(P,W);armSet(A.ag,P,el_,wr);}
// v219: 머리 위 점을 누르면 방문객 쪽으로 돌아보며 오른손 흔들기 + 인삿말
const GREET_F=['안녕','Hi','안녕하세요','Hello'],GREET_M=[...GREET_F,'สวัสดี','ສະບາຍດີ','សួស្តី','မင်္ဂလာပါ','Xin chào','Halo','Hai','Kumusta','Bondia','Apa khabar'];
const WAVES=[];{const st=document.createElement('style');st.textContent=`.wvb{position:fixed;left:0;top:0;z-index:30;pointer-events:none;background:#fff;color:#222;font:700 17px/1.25 -apple-system,BlinkMacSystemFont,"Pretendard","Apple SD Gothic Neo","Noto Sans KR",SJThai,SJKhmer,SJMyanmar,"Leelawadee UI","Lao UI","Khmer OS","Myanmar Text","Noto Sans Lao",sans-serif;padding:8px 14px;border-radius:16px;box-shadow:0 6px 18px rgba(0,0,0,.22);white-space:nowrap;transition:opacity .25s}.wvb::after{content:'';position:absolute;left:50%;bottom:-7px;margin-left:-7px;border:7px solid transparent;border-bottom:0;border-top-color:#fff}`;document.head.append(st);}
function personWave(it){const pg=objs.get(it.id),P=pg&&pg.userData.parm;if(!P)return;if(PACT&&PACT.p&&PACT.p.id===it.id)return;const ag=pg.children.find(c=>c.userData.arm);if(!ag)return;
  try{FONTS_P();}catch(_){}const male=it.type==='person172',pool=male?GREET_M:GREET_F;let A=WAVES.find(w=>w.it===it);
  if(!A){A={it,pg,P,ag,t:0,y0:pg.rotation.y,b:el('div','wvb')};A.b.style.opacity=0;document.body.append(A.b);WAVES.push(A);}else A.t=Math.min(A.t,.5);
  let g;do{g=pool[Math.floor(Math.random()*pool.length)];}while(pool.length>1&&g===A.g);A.g=g;A.b.textContent=g;
  const cp=pg.parent.worldToLocal(camera.position.clone());let d=Math.atan2(cp.x-pg.position.x,cp.z-pg.position.z)-A.y0;d=Math.atan2(Math.sin(d),Math.cos(d));A.dy=Math.max(-1.35,Math.min(1.35,d));}
function waveTick(dt){for(let k=WAVES.length-1;k>=0;k--){const A=WAVES[k],pg=objs.get(A.it.id);if(pg!==A.pg||!items.includes(A.it)){A.b.remove();WAVES.splice(k,1);continue;}A.t+=dt;const t=A.t,P=A.P,T1=.39,T2=2.1,T3=2.6;
    const tw=t<T1?easeIO(t/T1):t<T2?1:t<T3?1-easeIO((t-T2)/(T3-T2)):0;pg.rotation.y=A.y0+A.dy*tw;
    const L_=P.sh.distanceTo(P.el)+P.el.distanceTo(P.wr),dir=new THREE.Vector3(P.sx*(.42+.2*Math.sin((t-T1)*9)),.88,.2).normalize(),up=P.sh.clone().addScaledVector(dir,L_*.9);
    const ar=t<T1?easeIO(t/T1):t<T2-.15?1:t<T3-.1?1-easeIO((t-T2+.15)/(T3-.1-T2+.15)):0;const W=P.wr.clone().lerp(up,ar);
    if(!(PACT&&PACT.pg===pg)){const[e_,w_]=ik(P,W);armSet(A.ag,P,ar>0?e_:P.el,ar>0?w_:P.wr,ar>0?'wave':P.hm);}
    const hv=pg.localToWorld(new THREE.Vector3(0,P.hp.y+P.hr*1.6+.1,P.hp.z)).project(camera),vis=t>.25&&t<T2+.2&&hv.z<1;A.b.style.opacity=vis?1:0;
    A.b.style.transform=`translate(${(hv.x+1)/2*innerWidth}px,${(1-hv.y)/2*innerHeight}px) translate(-50%,-100%)`;
    if(t>=T3){pg.rotation.y=A.y0;armSet(A.ag,P,P.el,P.wr);A.b.remove();WAVES.splice(k,1);}}}
function pactEnd(){const A=PACT;PACT=null;if(!A)return;try{armSet(A.ag,A.P,A.P.el,A.P.wr);}catch(_){}if(A.phm){scene.remove(A.phm);}if(A.ph)A.ph.visible=true;try{sync(A.o);if(A.q0&&A.kind==='drink')A.og.quaternion.copy(A.q0);}catch(_){}}
function phoneBack(){const A=PACT;wtv.hidden=true;if(!A||A.kind!=='phone')return;if(A.phm)A.phm.visible=true;camTo(A.camP.x,A.camP.y,A.camP.z,A.camT.x,A.camT.y,A.camT.z,1.0,()=>{A.back=true;A.hold=false;A.t=0;A.q0=A.ph.getWorldQuaternion(new THREE.Quaternion());if(A.wasWalk)try{setWalk(true,true);}catch(_){}});}
/* 아이폰 화면: 소장의 추천 웹툰 (링크트리 모양) */
const wtv=document.createElement('div');wtv.id='wtv';wtv.hidden=true;document.body.append(wtv);
{const st=document.createElement('style');st.textContent=`#wtv{position:fixed;inset:0;z-index:66;display:flex;align-items:center;justify-content:center;background:rgba(10,12,16,.28);font-family:-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif}#wtv[hidden]{display:none}
#wtv .ph{width:min(330px,86vw);height:min(690px,88vh);border-radius:46px;background:#16171a;padding:11px;box-shadow:0 30px 80px rgba(0,0,0,.45),inset 0 0 0 2px #3a3c41;position:relative;animation:wtIn .35s cubic-bezier(.2,1.2,.4,1)}
@keyframes wtIn{0%{transform:translateY(40px) scale(.92);opacity:0}100%{transform:none;opacity:1}}
#wtv .sc{width:100%;height:100%;border-radius:36px;overflow:auto;background:linear-gradient(180deg,#fff3b0 0%,#ffd9e8 100%);padding:44px 18px 26px;box-sizing:border-box;text-align:center;color:#231815}
#wtv .isl{position:absolute;left:50%;top:20px;transform:translateX(-50%);width:92px;height:26px;border-radius:14px;background:#000}
#wtv .av{width:84px;height:84px;border-radius:50%;margin:6px auto 10px;background:#fff100 url(photos/sjlogo.webp) center/cover;box-shadow:0 4px 14px rgba(0,0,0,.12)}
#wtv h2{font-size:20px;margin:0 0 2px;font-weight:800}#wtv .sub{font-size:12px;opacity:.65;margin-bottom:18px}
#wtv a.lk{display:block;text-decoration:none;color:#231815;background:#fff;border-radius:18px;padding:12px 14px;margin:0 0 10px;box-shadow:0 2px 0 rgba(0,0,0,.08);transition:transform .15s}#wtv a.lk:hover{transform:translateY(-2px)}
#wtv .t{font-weight:800;font-size:15px}#wtv .m{display:flex;gap:6px;justify-content:center;align-items:center;margin-top:4px;font-size:12px}#wtv .st{color:#f0a400;letter-spacing:1px}#wtv .gn{background:#ff5fa2;color:#fff;border-radius:10px;padding:1px 8px;font-size:11px;font-weight:700}
#wtv a.lk.nv{background:#03c75a;color:#fff}#wtv a.lk.kk{background:#ffe100;color:#1d1d1b}#wtv .pt{font-size:9.5px;font-weight:800;letter-spacing:.12em;opacity:.75;margin-bottom:2px}#wtv a.lk.nv .gn{background:#fff;color:#03a14a}#wtv a.lk.kk .gn{background:#1d1d1b;color:#ffe100}#wtv a.lk.nv .st{color:#fff}#wtv .cm{font-size:12px;line-height:1.45;margin-top:6px;opacity:.9}
#wtv .x{position:fixed;top:16px;right:16px;width:44px;height:44px;border-radius:50%;border:0;background:#fff;color:#222;font-size:22px;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.25)}#wtv .em{font-size:13px;opacity:.7;margin-top:30px;line-height:1.6}`;document.head.append(st);}
const WT_GENRES=['판타지','로맨스','로맨스판타지','액션','학원','일상','드라마','스릴러','개그','무협','SF','스포츠','감성','공포'];
function wtPlat(w){if(w.p==='nv'||w.p==='kk'||w.p==='etc')return w.p;const u=String(w.u||'');return/naver\.com/.test(u)?'nv':/kakao\.com/.test(u)?'kk':'etc';}
function stars(r){r=+r||0;return '★'+(Number.isInteger(r)?r:r.toFixed(1));}
function wtShow(A){if(A&&A.phm)A.phm.visible=false;wtv.innerHTML='';const x=el('button','x','✕');x.title=L('닫기','Close');x.onclick=()=>phoneBack();const ph=el('div','ph'),sc=el('div','sc');ph.append(el('div','isl'),sc);sc.append(el('div','av'),el('h2',null,L('소장각 소장의 추천 웹툰','Sojanggak · webtoon picks')),el('div','sub',L('잠깐 쉬어볼까?','Time for a little break?')));
  if(!WEBTOON.length)sc.append(el('div','em',L('곧 추천 웹툰이 올라와요 📚','Picks coming soon 📚')));
  for(const w of WEBTOON){const a=el('a','lk'),pf=wtPlat(w);a.classList.add(pf);if(/^https?:\/\//.test(w.u)){a.href=w.u;a.target='_blank';a.rel='noopener';}a.title=pf==='nv'?'NAVER WEBTOON':pf==='kk'?'KAKAO WEBTOON':'';a.append(el('div','t',tr(w.t)));const m=el('div','m');if(w.r)m.append(el('span','st',stars(w.r)));if(w.g)m.append(el('span','gn',tr(w.g)));if(m.children.length)a.append(m);if(w.c)a.append(el('div','cm','“'+tr(w.c)+'”'));sc.append(a);}
  wtv.append(ph,x);wtv.hidden=false;wtv.onclick=e=>{if(e.target===wtv)phoneBack();};}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!wtv.hidden)phoneBack();});

/* ---------- v218 관리자: 방명록 메모 끌어 옮기기 ---------- */
let gbDrag=null;const gbP=new THREE.Vector3(),gbPl=new THREE.Plane();
function gbPick(e){const A=ATT.find(q=>q.uid===254);if(!A||!A.g.visible||!A.g.children.length)return null;const g=A.g;g.updateMatrixWorld();const n=new THREE.Vector3(0,0,1).transformDirection(g.matrixWorld),p0=g.children[0].getWorldPosition(new THREE.Vector3());gbPl.setFromNormalAndCoplanarPoint(n,p0);rcAt(e);if(!sgRc.ray.intersectPlane(gbPl,gbP))return null;const lp=g.worldToLocal(gbP.clone());
  for(let i=g.children.length-1;i>=0;i--){const c=g.children[i],sc=c.scale.x||1;if(Math.abs(lp.x-c.position.x)<(c.userData.hw||.055)*sc&&Math.abs(lp.y-c.position.y)<(c.userData.hh||.046)*sc)return{g,c,lp};}return null;}
addEventListener('pointerdown',e=>{if(VISITOR||e.target!==cv||e.button!==0)return;const m=gbPick(e);if(!m)return;e.stopPropagation();gbDrag={...m,ox:m.lp.x-m.c.position.x,oy:m.lp.y-m.c.position.y,sx:e.clientX,sy:e.clientY,moved:false};},true);
addEventListener('pointermove',e=>{if(!gbDrag)return;e.stopPropagation();const D=gbDrag;if(!D.moved&&Math.hypot(e.clientX-D.sx,e.clientY-D.sy)<4)return;D.moved=true;cv.style.cursor='grabbing';rcAt(e);if(!sgRc.ray.intersectPlane(gbPl,gbP))return;const lp=D.g.worldToLocal(gbP.clone()),u=D.g.userData,lx=Math.max(.05,(u.bw||.83)/2-.05),ly=Math.max(.03,(u.bh||.59)/2-.04);
  GBLIVE={id:D.c.userData.gid,x:Math.max(-lx,Math.min(lx,lp.x-D.ox)),y:Math.max(-ly,Math.min(ly,lp.y-D.oy-(u.yc||0)))};},true);
addEventListener('pointerup',e=>{if(!gbDrag)return;const D=gbDrag;gbDrag=null;e.stopPropagation();cv.style.cursor='';const LV=GBLIVE;GBLIVE=null;if(!D.moved||!LV)return;pushUndo();GBPOS={...GBPOS,[LV.id]:{x:+LV.x.toFixed(3),y:+LV.y.toFixed(3)}};changed();toast('방명록 메모를 옮겼어요 · 📢 게시해야 방문자에게 보여요');},true);
addEventListener('pointermove',e=>{if(VISITOR||gbDrag||e.buttons||e.target!==cv)return;if(gbPick(e))cv.style.cursor='grab';},false);

/* ---------- v213 관리자: 게시판 메모를 화면에서 끌어 옮기기 ---------- */
let mmDrag=null;const mmP=new THREE.Vector3(),mmPl=new THREE.Plane();
function memoPick(e){const A=ATT.find(q=>q.uid===253);if(!A||!A.g.visible||!A.g.children.length)return null;const g=A.g;g.updateMatrixWorld();const n=new THREE.Vector3(0,0,1).transformDirection(g.matrixWorld),p0=g.children[0].getWorldPosition(new THREE.Vector3());mmPl.setFromNormalAndCoplanarPoint(n,p0);rcAt(e);if(!sgRc.ray.intersectPlane(mmPl,mmP))return null;const lp=g.worldToLocal(mmP.clone());
  for(let i=g.children.length-1;i>=0;i--){const c=g.children[i],hh=c.userData.hh||.075;if(Math.abs(lp.x-c.position.x)<.1&&Math.abs(lp.y-c.position.y)<hh)return{A,g,i,c,lp};}return null;}
addEventListener('pointerdown',e=>{if(VISITOR||e.target!==cv||e.button!==0)return;const m=memoPick(e);if(!m)return;e.stopPropagation();mmDrag={...m,ox:m.lp.x-m.c.position.x,oy:m.lp.y-m.c.position.y,sx:e.clientX,sy:e.clientY,moved:false};},true);
addEventListener('pointermove',e=>{if(!mmDrag)return;e.stopPropagation();const D=mmDrag;if(!D.moved&&Math.hypot(e.clientX-D.sx,e.clientY-D.sy)<4)return;D.moved=true;cv.style.cursor='grabbing';rcAt(e);if(!sgRc.ray.intersectPlane(mmPl,mmP))return;const lp=D.g.worldToLocal(mmP.clone()),u=D.g.userData,lx=Math.max(.05,(u.bw||1.2)/2-.1),ly=Math.max(.03,(u.bh||.5)/2-.04);
  MMLIVE={i:D.i,px:Math.max(-lx,Math.min(lx,lp.x-D.ox)),py:Math.max(-ly,Math.min(ly,lp.y-D.oy-(u.yc||0)))};},true);
addEventListener('pointerup',e=>{if(!mmDrag)return;const D=mmDrag;mmDrag=null;e.stopPropagation();cv.style.cursor='';const LV=MMLIVE;MMLIVE=null;if(!D.moved||!LV)return;pushUndo();NOTICE[D.i]={...NOTICE[D.i],px:+LV.px.toFixed(3),py:+LV.py.toFixed(3)};changed();toast('메모를 옮겼어요 · 📢 게시해야 방문자에게 보여요');},true);
addEventListener('pointermove',e=>{if(VISITOR||mmDrag||e.buttons||e.target!==cv)return;if(memoPick(e))cv.style.cursor='grab';},false);


/* ---------- v270 황동 망원경: 접안렌즈 점을 누르면 망원경 속 시야(배율 12×) · 끌어서 방향 · 휠/슬라이더로 초점 · 바깥이나 ✕·Esc로 나가기 ---------- */
const SCP={on:false,it:null,s0:null,mag:12,d:5,bl:0,fr:0,dn:null};
const scp=el('div');scp.id='scp';scp.hidden=true;document.body.append(scp);
scp.innerHTML='<div class="ring"></div><div class="ui"><b class="tt"></b><label class="fc"><span class="fl"></span><input type="range" min="0" max="1000" step="1"></label><button class="af b"></button><button class="x">✕</button></div><div class="hint"></div>';
{const st=document.createElement('style');st.textContent='#scp{position:fixed;inset:0;z-index:80;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}#scp.dr{cursor:grabbing}#scp .ring{position:absolute;left:50%;top:50%;border-radius:50%;pointer-events:none}#scp .ui{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);display:flex;gap:10px;align-items:center;background:rgba(30,24,14,.82);color:#f3e6c4;border:1px solid #8a7440;border-radius:12px;padding:8px 12px;font:13px/1.3 sans-serif;white-space:nowrap;max-width:94vw;flex-wrap:wrap;justify-content:center}#scp .fc{display:flex;gap:6px;align-items:center}#scp input{width:150px;accent-color:#c9a653}#scp button{background:#4a3c20;color:#f3e6c4;border:1px solid #8a7440;border-radius:8px;padding:4px 9px;font:inherit;cursor:pointer}#scp .hint{position:absolute;left:50%;top:14px;transform:translateX(-50%);color:#e9dcc0;font:12px/1.4 sans-serif;background:rgba(0,0,0,.45);padding:5px 10px;border-radius:8px;white-space:nowrap;max-width:94vw;overflow:hidden;text-overflow:ellipsis}';document.head.append(st);}
const scpIn=scp.querySelector('input');
function scpR(){return Math.min(innerWidth,innerHeight)*.44;}
function scpLay(){const R=scpR(),rg=scp.querySelector('.ring');scp.style.background=`radial-gradient(circle at 50% 50%, rgba(0,0,0,0) ${R-1}px, rgba(8,6,3,.96) ${R+1}px, #000 ${R+40}px)`;Object.assign(rg.style,{width:2*R+'px',height:2*R+'px',marginLeft:-R+'px',marginTop:-R+'px',boxShadow:`inset 0 0 ${R*.16}px ${R*.07}px rgba(0,0,0,.9), 0 0 0 4px #5a4724, 0 0 0 6px #1c150b`});}
addEventListener('resize',()=>{if(SCP.on)scpLay();});
const scpG=()=>SCP.it&&objs.get(SCP.it.id);
const SCPV=new THREE.Vector3(),SCPD=new THREE.Vector3();
function scpRay(){const g=scpG(),T=g&&g.userData.tel;if(!T)return false;T.tilt.updateWorldMatrix(true,false);T.tilt.localToWorld(SCPV.set(.2,0,0));T.tilt.localToWorld(SCPD.set(1.2,0,0)).sub(SCPV).normalize();return true;}
function scpCam(){if(!scpRay())return;camera.position.copy(SCPV).addScaledVector(SCPD,.006);camera.up.set(0,1,0);const t=SCPV.clone().addScaledVector(SCPD,3);camera.lookAt(t);controls.target.copy(t);
  /* 초점: 가운데 물체까지 거리(d)와 맞춘 거리(1/df)가 다를수록 흐림 */if(++SCP.fr%6===0){const rc=new THREE.Raycaster(camera.position.clone(),SCPD.clone(),.02,80);const h=rc.intersectObjects(scene.children,true).find(q=>{const o=q.object;if(o.isSprite||o.isLine||o.isPoints)return false;for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;});SCP.d=h?h.distance:80;}
  const want=Math.min(9,Math.abs(1/SCP.d-(SCP.it._df||0))*16*(scpR()/400));SCP.bl+=(want-SCP.bl)*.25;cv.style.filter=SCP.bl>.15?`blur(${SCP.bl.toFixed(2)}px)`:'';}
{const _r0=renderer.render.bind(renderer);renderer.render=function(s,c){if(SCP.on&&c===camera)try{scpCam();}catch(_){}return _r0(s,c);};}
const scpDf=v=>2.5*Math.pow(1-v/1000,2),scpV=df=>Math.round(1000*(1-Math.sqrt(Math.max(0,Math.min(2.5,df))/2.5)));
function scpLab(){const df=SCP.it._df||0,m=df<.02?'∞':(1/df).toFixed(1)+' m';scp.querySelector('.fl').textContent=L('초점 ','Focus ')+m;}
function scpSetDf(df){const it=SCP.it;it._df=Math.max(0,Math.min(2.5,df));scpIn.value=scpV(it._df);scpLab();telAim(scpG(),it);}
scpIn.oninput=()=>scpSetDf(scpDf(+scpIn.value));
scp.querySelector('.af').onclick=e=>{e.stopPropagation();scpSetDf(1/Math.max(.4,SCP.d));};
scp.querySelector('.x').onclick=e=>{e.stopPropagation();scopeClose();};
scp.querySelector('.ui').addEventListener('pointerdown',e=>e.stopPropagation());
function scpTurn(dx,dy){const it=SCP.it,k=camera.fov*Math.PI/180/innerHeight;it._ay=(it._ay||0)+dx*k;it._ae=Math.max(-.5,Math.min(.7,(it._ae==null?.05:it._ae)+dy*k));telAim(scpG(),it);}
scp.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();SCP.dn={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,id:e.pointerId,m:false};try{scp.setPointerCapture(e.pointerId);}catch(_){}scp.classList.add('dr');});
scp.addEventListener('pointermove',e=>{const D=SCP.dn;if(!D||e.pointerId!==D.id)return;const dx=e.clientX-D.lx,dy=e.clientY-D.ly;D.lx=e.clientX;D.ly=e.clientY;if(Math.hypot(e.clientX-D.x,e.clientY-D.y)>5)D.m=true;if(D.m)scpTurn(dx,dy);});
scp.addEventListener('pointerup',e=>{const D=SCP.dn;SCP.dn=null;scp.classList.remove('dr');if(!D||D.m)return;if(Math.hypot(e.clientX-innerWidth/2,e.clientY-innerHeight/2)>scpR())scopeClose();});
scp.addEventListener('pointercancel',()=>{SCP.dn=null;scp.classList.remove('dr');});
scp.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();scpSetDf((SCP.it._df||0)+(e.deltaY>0?-1:1)*.06);},{passive:false});
addEventListener('keydown',e=>{if(!SCP.on)return;const K={ArrowLeft:[-14,0],KeyA:[-14,0],ArrowRight:[14,0],KeyD:[14,0],ArrowUp:[0,-14],KeyW:[0,-14],ArrowDown:[0,14],KeyS:[0,14]}[e.code];if(e.key==='Escape')scopeClose();else if(K)scpTurn(-K[0],-K[1]);else if(e.key==='+'||e.key==='=')scpSetDf((SCP.it._df||0)+.06);else if(e.key==='-')scpSetDf((SCP.it._df||0)-.06);else return;e.preventDefault();e.stopImmediatePropagation();},true);
function scopeOpen(it){if(SCP.on||SCP.it&&SCP.busy)return;const g=objs.get(it.id),T=g&&g.userData.tel;if(!T)return;
  SCP.it=it;SCP.busy=1;SCP.s0={p:camera.position.clone(),t:controls.target.clone(),fov:camera.fov,walk:!!walk,yaw:typeof yaw!=='undefined'?yaw:0,pitch:typeof pitch!=='undefined'?pitch:0};
  T.tilt.updateWorldMatrix(true,false);const e=T.tilt.localToWorld(new THREE.Vector3(-.5,.06,0)),o=T.tilt.localToWorld(new THREE.Vector3(.2,0,0));
  camTo(e.x,e.y,e.z,o.x,o.y,o.z,.9,()=>{SCP.on=true;SCP.busy=0;SCP.fr=5;SCP.bl=0;const g2=objs.get(it.id);if(g2)g2.visible=false;dotG.visible=false;camera.fov=SCP.s0.fov/SCP.mag;camera.updateProjectionMatrix();
    scp.querySelector('.tt').textContent=L('황동 망원경 · 배율 ','Brass telescope · ')+SCP.mag+'×';scp.querySelector('.af').textContent=L('자동 초점','Autofocus');
    scp.querySelector('.hint').textContent=L('끌어서 방향 바꾸기 · 휠이나 슬라이더로 초점 · 바깥을 누르면 나가기','Drag to aim · wheel or slider to focus · tap outside to exit');
    scpLay();scp.hidden=false;if(it._df==null){try{scpCam();}catch(_){}const rc=new THREE.Raycaster(camera.position.clone(),SCPD.clone(),.02,80),h=rc.intersectObjects(furnRoot.children.filter(c=>c.visible),true)[0];SCP.d=h?h.distance:8;it._df=1/Math.max(.4,SCP.d);}scpSetDf(it._df);});}
function scopeClose(){if(!SCP.on)return;SCP.on=false;scp.hidden=true;cv.style.filter='';const it=SCP.it,s0=SCP.s0,g=it&&objs.get(it.id);if(g)g.visible=true;dotG.visible=true;camera.fov=s0.fov;camera.updateProjectionMatrix();
  camera.position.copy(s0.p);controls.target.copy(s0.t);camera.lookAt(s0.t);try{controls.update();}catch(_){}
  if(s0.walk){try{setWalk(true,true);yaw=s0.yaw;pitch=s0.pitch;}catch(_){}}RESUME=false;}
