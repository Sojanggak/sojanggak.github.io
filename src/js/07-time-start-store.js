/* ---------- v226 낮 · 밤 · 지금 시간 ---------- */
const TOD={m:(()=>{try{return LS.get('sj-tod')||'day';}catch(_){return'day';}})(),night:null,dayMap:null,nightMap:null,busy:false};
function todNight(){if(TOD.m==='night')return true;if(TOD.m==='day')return false;const m=kstNow().m;return m<6*60+30||m>=18*60+30;}
function todNightTex(img){const sc=Math.min(1,(MOBV?1600:2600)/img.width),c=document.createElement('canvas'),w=c.width=Math.round(img.width*sc),h=c.height=Math.round(img.height*sc),x=c.getContext('2d');x.drawImage(img,0,0,w,h);const D=x.getImageData(0,0,w,h),p=D.data,o=new Uint8ClampedArray(p);
  for(let j=0;j<h;j++){const v=j/h;for(let i=0;i<w;i++){const k=(j*w+i)*4,r=o[k],g=o[k+1],b=o[k+2],l=r*.3+g*.59+b*.11;const sky=v<.43&&(b>r+8||l>165)&&!(v>.33&&l<125);
    if(sky){const t=Math.min(1,v/.42),cl=Math.max(0,l-150)*.1;p[k]=14+t*34+cl;p[k+1]=20+t*44+cl;p[k+2]=44+t*62+cl*1.25;}else{p[k]=r*.24+8;p[k+1]=g*.26+10;p[k+2]=b*.34+20;}}}
  x.putImageData(D,0,0);let s=97531;const R=()=>(s=(s*16807)%2147483647)/2147483647;
  x.fillStyle='#fff';for(let n=0;n<420;n++){const i=R()*w,j=R()*h*.3;x.globalAlpha=.25+R()*.6;x.fillRect(i,j,R()<.15?2:1,1);}
  const cols=['#ffd58a','#ffe6b0','#fff4da','#ffbf6a','#fff0c8'];const sz=Math.max(2,Math.round(w/1300));
  for(let j=Math.round(h*.36);j<h*.86;j+=sz){const v=j/h;for(let i=0;i<w;i+=sz){const k=(j*w+i)*4,r=o[k],g=o[k+1],b=o[k+2],l=r*.3+g*.59+b*.11,mx=Math.max(r,g,b),sat=mx?(mx-Math.min(r,g,b))/mx:0;
    const apt=i<w*.36&&v<.5,pr=!apt?0:(l>165&&sat<.2)?.09:.012;if(R()<pr){x.globalAlpha=.65+R()*.35;x.fillStyle=cols[(R()*cols.length)|0];x.fillRect(i,j,sz,sz);}}}
  x.globalCompositeOperation='lighter';for(let n=0;n<40;n++){const i=R()*w*.34,j=h*(.37+R()*.11),rr=w/300*(.6+R());const gr=x.createRadialGradient(i,j,0,i,j,rr);gr.addColorStop(0,'rgba(255,200,120,.55)');gr.addColorStop(1,'rgba(255,200,120,0)');x.globalAlpha=1;x.fillStyle=gr;x.fillRect(i-rr,j-rr,rr*2,rr*2);}
  x.globalCompositeOperation='source-over';x.globalAlpha=1;const t=new THREE.CanvasTexture(c);if(THREE.sRGBEncoding)t.encoding=THREE.sRGBEncoding;t.anisotropy=8;t.wrapS=THREE.MirroredRepeatWrapping;return t;}
function todApply(force){const n=todNight();const mp=sky.material.map;if(mp&&mp!==TOD.nightMap)TOD.dayMap=mp;
  if(n&&!TOD.nightMap&&!TOD.nightFail&&TOD.dayMap&&TOD.dayMap.image&&TOD.dayMap.image.width&&!TOD.busy){TOD.busy=true;setTimeout(()=>{try{TOD.nightMap=todNightTex(TOD.dayMap.image);}catch(e){TOD.nightFail=true;}TOD.busy=false;todApply(true);},30);}
  const want=n?(TOD.nightMap||TOD.dayMap||null):TOD.dayMap;if(n&&!TOD.nightMap&&sky.material.map)sky.material.color.setHex(0x55607e);else if(sky.material.map===TOD.nightMap)sky.material.color.setHex(0xffffff);if(want&&sky.material.map!==want){sky.material.map=want;sky.material.needsUpdate=true;}
  if(n===TOD.night&&!force)return;TOD.night=n;
  CEILL.night=n;hemi.intensity=n?.17*Math.max(.7,.5+.5*CEILL.k):.3;try{winL.intensity=n?0:1.25;}catch(_){}hemi.color.setHex(n?0x9aa8d0:0xffffff);hemi.groundColor.setHex(n?0x3a3a44:0xb8b2a6);sun.intensity=n?.05:.55;sun.color.setHex(n?0x9fb0dd:0xfff6ea);
  if(!TOD.nightMap||!n)sky.material.color.setHex(n?0x55607e:0xffffff);else sky.material.color.setHex(0xffffff);
  TODPL=n?1.9:1;for(const k of['f','b','v'])if(LIGHTS[k])setLight(k,LIGHTS[k].on!==false);
  try{document.body.classList.toggle('tod-night',n);}catch(_){}try{beamUpdate();envLevel(n?.35:1);}catch(_){}}
{const st=document.createElement('style');st.textContent='#ceilC{display:block}#ceilC .cr{display:flex;align-items:center;gap:8px;font-size:12px;margin:4px 0 6px}#ceilC .cr input{flex:1}#ceilC .cr b{min-width:40px;text-align:right}';document.head.append(st);}
function ceilUI(){const k=$('ceilK');if(!k)return;k.value=Math.round(CEILL.k*100);$('ceilV').textContent=k.value+'%';$('ceilH').textContent=L('천장 조명','Ceiling lights');$('ceilL').textContent=L('밝기','Brightness');const lb=[L('흰색','Cool'),L('중간','Neutral'),L('노란색','Warm')];for(const b of $('ceilT').querySelectorAll('[data-ct]')){b.textContent=lb[+b.dataset.ct];b.classList.toggle('pri',+b.dataset.ct===CEILL.ct);}}
{const k=$('ceilK');if(k){const ap=()=>{for(const q of['f','b','v'])if(LIGHTS[q])setLight(q,LIGHTS[q].on!==false);try{todApply(true);}catch(_){}};k.addEventListener('input',()=>{CEILL.k=+k.value/100;$('ceilV').textContent=k.value+'%';try{localStorage.setItem('sj-ceilk',k.value);}catch(_){}ap();});for(const ev of['pointerdown','mousedown','click','wheel'])k.addEventListener(ev,e=>e.stopPropagation());$('ceilT').addEventListener('click',e=>{const b=e.target.closest('[data-ct]');if(!b)return;CEILL.ct=+b.dataset.ct;try{localStorage.setItem('sj-ceilt',String(CEILL.ct));}catch(_){}ceilUI();ap();});}}
function todUI(){try{ceilUI();}catch(_){}const g=$('todG');if(!g)return;$('todH').textContent=L('시간','Time');const lb={day:L('☀ 낮','☀ Day'),night:L('🌙 밤','🌙 Night'),now:L('🕒 지금','🕒 Now')};for(const b of g.querySelectorAll('[data-tod]')){b.textContent=lb[b.dataset.tod];b.classList.toggle('pri',b.dataset.tod===TOD.m);b.title=b.dataset.tod==='now'?L('한국 시간에 맞춰 낮과 밤이 바뀌어요','Follows the time in Korea'):'';}}
{const g=$('todG');if(g)g.addEventListener('click',e=>{const b=e.target.closest('[data-tod]');if(!b)return;TOD.m=b.dataset.tod;try{LS.set('sj-tod',TOD.m);}catch(_){}todUI();todApply(true);toast(TOD.m==='now'?L('지금 한국 시간에 맞췄어요','Following the time in Korea'):TOD.m==='night'?L('밤이 되었어요','Night has fallen'):L('낮이 되었어요','It’s daytime'));});}
setInterval(()=>{if(window.CGKFZ)return;try{todApply(false);todUI();}catch(_){}},1500);setTimeout(()=>{try{todUI();todApply(true);}catch(_){}},400);
/* v223: 방문자가 현관 앞에 있는 동안 가구를 몇 개씩 나눠 그려(셰이더 준비) 첫 화면을 빨리 띄움 */
const WARM={on:false,q:[],tot:0,prev:[],after:[]};
function warmStart(){if(!VISITOR||mainOpen||camera.position.z<TL)return;const g=[...furnRoot.children];if(!g.length)return;for(const k of g)k.traverse(o=>{if(o.isMesh||o.isLine||o.isPoints||o.isSprite)o.layers.set(1);});WARM.q=g;WARM.tot=g.length;WARM.on=true;warmUI();}
function warmStep(){for(const o of WARM.prev)o.frustumCulled=true;WARM.prev.length=0;if(!WARM.on)return;
  const b=WARM.q.splice(0,WARM.after.length?36:(MOBV?8:14));
  for(const k of b)k.traverse(o=>{if(o.layers.mask===2){o.layers.set(0);if(o.frustumCulled){o.frustumCulled=false;WARM.prev.push(o);}}});
  if(!WARM.q.length){WARM.on=false;setTimeout(()=>{warmUI();for(const f of WARM.after.splice(0))try{f();}catch(_){}},30);}else warmUI();}
function warmDone(){if(!WARM.on)return;for(const k of WARM.q)k.traverse(o=>{if(o.layers.mask===2)o.layers.set(0);});WARM.q=[];WARM.on=false;warmUI();for(const f of WARM.after.splice(0))try{f();}catch(_){}}
const wpill=el('div');wpill.id='wpill';wpill.hidden=true;document.body.append(wpill);
{const st=document.createElement('style');st.textContent='#wpill{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:61;background:rgba(255,255,255,.92);color:#036eb7;font:700 12.5px/1.2 -apple-system,BlinkMacSystemFont,sans-serif;padding:8px 14px;border-radius:18px;box-shadow:0 4px 14px rgba(0,0,0,.18);white-space:nowrap;pointer-events:none}#wpill[hidden]{display:none}#wpill i{display:inline-block;width:70px;height:5px;border-radius:3px;background:#d7e6f5;margin-left:8px;vertical-align:middle;overflow:hidden;font-style:normal}#wpill i b{display:block;height:100%;background:#036eb7;border-radius:3px}';document.head.append(st);}
function warmUI(){/* v242: 준비 중 막대·글은 보이지 않게 (불러오기는 그대로) */wpill.hidden=true;if(true)return;const pc=Math.round(100*(1-WARM.q.length/Math.max(1,WARM.tot)));wpill.innerHTML='';wpill.append(document.createTextNode(WARM.after.length?L('문을 여는 중이에요','Opening the door'):L('작은 책들의 집을 준비하는 중','Getting the house ready')));const bar=el('i'),f=el('b');f.style.width=pc+'%';bar.append(f);wpill.append(bar);wpill.hidden=false;}
// ---------------- 시작 ----------------
const PUBFAST=/github\.io$/.test(location.hostname),_LSG=LS.get;if(PUBFAST)LS.get=k=>/^sj1315-(v\d+|sys000|boxes)$/.test(k)?'1':_LSG(k);
renderLib();
const saved=PUBFAST?null:LS.get('sj1315-auto');let ok=false;if(saved){try{load(saved);ok=items.length>0;}catch(e){}}
if(!ok){types=JSON.parse(JSON.stringify(BASE));renderLib();setItems(PUBFAST?[]:defaultItems());}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
if(!items.some(i=>i.type==='sys000')&&!LS.get('sj1315-sys000')){
  for(const z of[8.95,10.85]){const it={id:nextId++,type:'sys000',x:W/2,z,rot:90,y:0};if(blockedB(boxOf(it),new Set([it.id]))){const p=freeSpot(dimsOf(it),90,W/2,z);if(!p)continue;it.x=p[0];it.z=p[1];}items.push(it);addObj(it);}
  LS.set('sj1315-sys000','1');autosave();}
if(!LS.get('sj1315-boxes')&&!items.some(i=>/^box[345]$/.test(i.type))){
  for(const[t,z]of[['box3',11.0],['box4',11.5],['box5',12.1]]){const it={id:nextId++,type:t,x:W-.3,z,rot:0,y:0};if(blockedB(boxOf(it),new Set([it.id]))){const p=freeSpot(dimsOf(it),0,W-.3,z);if(!p)continue;it.x=p[0];it.z=p[1];}items.push(it);addObj(it);}
  LS.set('sj1315-boxes','1');autosave();}
function fillBooks(hs){const T=types[hs.type],P=sysP(T,dimsOf(hs),hs),a=hs.rot*Math.PI/180,c=Math.cos(a),sn=Math.sin(a),B=types.books40,n=Math.max(1,Math.floor(P.bw/B.w+1e-6));
  for(const s of P.sides)for(let j=0;j<P.nb;j++)secShelves(T,P,s,j,hs).forEach(({y:sy,t,rows})=>{if(t!=='flat'||(rows&&(rows[0]||[]).concat(rows[1]||[]).length))return;
    for(let q=0;q<n;q++){const lx=P.cx(j)-n*B.w/2+B.w*(q+.5),lz=P.pz+s*(.02+P.sh/2);
      const it={id:nextId++,type:'books40',x:hs.x+lx*c+lz*sn,z:hs.z-lx*sn+lz*c,y:(hs.y||0)+sy,rot:hs.rot+(s>0?0:180)};items.push(it);addObj(it);}});}
// 시스템000 책 다시 꽂기: 이 선반에 속한 책(선반 위 + 주변에 흩어진 책)을 치우고 처음처럼 칸마다 가지런히 채움
function reseatBooks(hs){const hosts=items.filter(i=>types[i.type].kind==='system000'),mine=new Set(stackOf(hs).filter(b=>types[b.type].kind==='books').map(b=>b.id));
  for(const b of items){if(types[b.type].kind!=='books'||mine.has(b.id))continue;const sp=supportOf(b);if(sp&&types[sp.type].kind==='system000')continue;
    let best=null,bd=1e9;for(const h of hosts){const d=Math.hypot(b.x-h.x,b.z-h.z);if(d<bd){bd=d;best=h;}}if(best===hs&&bd<2)mine.add(b.id);}
  const before=mine.size;for(const id of mine){const i=items.findIndex(x=>x.id===id);if(i<0)continue;furnRoot.remove(objs.get(id));objs.delete(id);items.splice(i,1);}
  const n0=items.length;fillBooks(hs);return{removed:before,added:items.length-n0};}
function ensureV6(){
  if(!items.some(i=>i.type==='sys000m')){const h0=items.filter(i=>i.type==='sys000').sort((a,b)=>a.z-b.z)[0];if(h0){h0.type='sys000m';rebuild(h0);}}
  if(!items.some(i=>i.type==='books40'))for(const hs of items.filter(i=>types[i.type].kind==='system000'))fillBooks(hs);
  for(const[t,nx,nz]of[['armchair',2.9,2.4],['lacquer',1.0,2.2],['rocker',2.9,5.6],['curtaincab',3.4,7.8],['steelrack',2.9,12.1],['plant',3.72,2.95]]){if(items.some(i=>i.type===t))continue;
    const it={id:0,type:t,x:0,z:0,rot:0,y:0},p=freeSpot(dimsOf(it),0,nx,nz,types[t].kind);if(!p)continue;it.id=nextId++;it.x=p[0];it.z=p[1];items.push(it);addObj(it);}}
if(!LS.get('sj1315-v6')){ensureV6();LS.set('sj1315-v6','1');autosave();}
if(!LS.get('sj1315-v7')){
  for(const hs of items.filter(i=>types[i.type].kind==='system000'&&types[i.type].mag)){const P=sysP(types[hs.type],dimsOf(hs)),a=hs.rot*Math.PI/180,c=Math.cos(a),sn=Math.sin(a),y0=hs.y||0;
    for(const b of stackOf(hs)){if(types[b.type].kind!=='books')continue;const dx=b.x-hs.x,dz=b.z-hs.z,lx=dx*c-dz*sn,lz=dx*sn+dz*c;
      if(lz>0&&Math.abs(lx-P.cx(0))<P.bw/2&&Math.abs((b.y||0)-(y0+P.S[1]))<.01&&P.S[3]!=null){b.y=y0+P.S[3];sync(b);}}
    rebuild(hs);}
  if(!items.some(i=>i.type==='plant')){const it={id:0,type:'plant',x:0,z:0,rot:0,y:0},p=freeSpot(dimsOf(it),0,3.72,2.95,'plant');if(p){it.id=nextId++;it.x=p[0];it.z=p[1];items.push(it);addObj(it);}}
  LS.set('sj1315-v7','1');autosave();}
for(const it of items){if((it.y||0)>.005)continue;const b=aabb(cornersD(dimsOf(it),it.x,it.z,it.rot));if(b.z0<BL+PT&&b.z1>BL-PT&&!(b.x0>=PX2+.05&&b.x1<=PXR-.04)){const dz=(it.z>=BL)?(BL+PT)-b.z0:(BL-PT)-b.z1;moveGroup(it,it.x,it.z+dz,0,0)||(it.z+=dz,sync(it));}}
function ensureV10(){
  if(!items.some(i=>i.type==='screen')){const it={id:nextId++,type:'screen',x:W-.06,z:BL+.12+1.43,rot:-90,y:H-types.screen.h};items.push(it);addObj(it);}
  if(!items.some(i=>i.type==='projector')){const it={id:nextId++,type:'projector',x:.2,z:BL+.12+1.43,rot:90,y:H-types.projector.h};items.push(it);addObj(it);}}
if(!LS.get('sj1315-v10')){ensureV10();LS.set('sj1315-v10','1');autosave();}
if(!LS.get('sj1315-v12')){
  if(Math.abs(types.steelrack.w-1.25)<1e-6)types.steelrack.w=1.32;
  for(const it of items)if(types[it.type].kind==='steelrack'){if(it.w&&Math.abs(it.w-1.25)<1e-6)it.w=1.32;const[cx,cz]=clampBox(dimsOf(it),it.x,it.z,it.rot);it.x=cx;it.z=cz;rebuild(it);}
  placePrinters();renderLib();LS.set('sj1315-v12','1');autosave();}
if(!LS.get('sj1315-v13')){placeParts();renderLib();LS.set('sj1315-v13','1');autosave();}
if(!LS.get('sj1315-v15')){placeRacks();renderLib();LS.set('sj1315-v15','1');autosave();}
if(!LS.get('sj1315-v18')){placeHouse();renderLib();LS.set('sj1315-v18','1');autosave();}
if(!LS.get('sj1315-v22')){if(!types.cab800o)types.cab800o=clone(BASE.cab800o);placeTallCab();renderLib();LS.set('sj1315-v22','1');autosave();}
if(!LS.get('sj1315-v20')){for(const k of['quattro40','quattro60','shellchair','stool'])if(!types[k])types[k]=clone(BASE[k]);placeDesks();renderLib();LS.set('sj1315-v20','1');autosave();}
if(!LS.get('sj1315-v17')){for(const k of['cab800','cab1200'])if(types[k])types[k].color='#ffef8a';for(const it of items)if(/^cab(800|1200)$/.test(it.type))rebuild(it);renderLib();LS.set('sj1315-v17','1');autosave();}
if(!LS.get('sj1315-v16')){for(const k of['cab800','cab1200'])if(types[k])types[k].color='#ffef8a';
  for(const k of['rack153','rack213'])if(types[k]){types[k].color='#efe7d2';types[k].name=BASE[k].name;}
  for(const it of items)if(/^(cab800|cab1200|rack153|rack213)$/.test(it.type))rebuild(it);renderLib();LS.set('sj1315-v16','1');autosave();}
if(!LS.get('sj1315-v25')){for(const k of['sink','extinguisher'])if(!types[k])types[k]=clone(BASE[k]);ensureSink();renderLib();LS.set('sj1315-v25','1');autosave();}
if(!LS.get('sj1315-v31')){if(!types.motion)types.motion=clone(BASE.motion);placeMotion();renderLib();LS.set('sj1315-v31','1');autosave();}
if(!LS.get('sj1315-v33')){if(!types.taskchair)types.taskchair=clone(BASE.taskchair);placeTaskChair();renderLib();LS.set('sj1315-v33','1');autosave();}
if(!LS.get('sj1315-v34')){for(const k of['fold120','fold80'])if(!types[k])types[k]=clone(BASE[k]);placeFold();renderLib();LS.set('sj1315-v34','1');autosave();}
if(!LS.get('sj1315-v35')){ensureRack213();LS.set('sj1315-v35','1');autosave();}
if(!LS.get('sj1315-v39')){if(!types.wallshelf)types.wallshelf=clone(BASE.wallshelf);placeWallShelf();renderLib();LS.set('sj1315-v39','1');autosave();}
if(!LS.get('sj1315-v41')){if(!types.fabric)types.fabric=clone(BASE.fabric);const before=snap();const r=placeFabric();renderLib();LS.set('sj1315-v41','1');autosave();if(r==='swap'){pushUndo(before);setTimeout(()=>toast('현관 앞 대각선 파티션 598 자리에 패브릭 가림막을 세우고, 파티션은 보관 공간으로 옮겼어요 · 실행 취소로 되돌릴 수 있어요'),1200);}}
if(!LS.get('sj1315-v43')){for(const k of['person150','person172'])if(!types[k])types[k]=clone(BASE[k]);placePeople();renderLib();LS.set('sj1315-v43','1');autosave();}
if(!LS.get('sj1315-v44')){if(!types.westie)types.westie=clone(BASE.westie);placeDog();renderLib();LS.set('sj1315-v44','1');autosave();}
if(!LS.get('sj1315-v46')){if(!types.board)types.board=clone(BASE.board);placeBoards();renderLib();LS.set('sj1315-v46','1');autosave();}
if(!LS.get('sj1315-v47')){types.board=Object.assign(types.board||{},clone(BASE.board));if(!types.box6)types.box6=clone(BASE.box6);for(const it of items)if(it.type==='board'){delete it.w;rebuild(it);}for(const it of items)if(/^box\d$/.test(it.type))rebuild(it);placeBox6();renderLib();LS.set('sj1315-v47','1');autosave();}
if(!LS.get('sj1315-v52')){const L=items.filter(p=>['rack','board'].includes(types[p.type].kind)&&boxOf(p).y1>1.4);const before=snap();const m=fillTops(L,true);LS.set('sj1315-v52','1');if(m.length){autosave();pushUndo(before);setTimeout(()=>toast(`렉·연결판 윗면에 우체국 박스 ${m.length}개를 채웠어요 · 실행 취소로 되돌릴 수 있어요`),1500);}}
LS.get=_LSG;
function placePrinters(){const rk=items.find(i=>types[i.type].kind==='steelrack');
  [['hp435',0],['hp7612',1]].forEach(([t,bay])=>{if(items.some(i=>i.type===t))return;const it={id:0,type:t,x:0,z:0,rot:0,y:0};
    if(rk){const S=hostSlots(rk)[bay*3],a=rk.rot*Math.PI/180,c=Math.cos(a),sn=Math.sin(a),lx=(S.x0+S.x1)/2,lz=0;it.x=rk.x+lx*c+lz*sn;it.z=rk.z-lx*sn+lz*c;it.y=(rk.y||0)+S.y;it.rot=rk.rot;}
    else{const p=freeSpot(dimsOf(it),0,W/2,TL/2,types[t].kind);if(!p)return;it.x=p[0];it.z=p[1];}
    it.id=nextId++;items.push(it);addObj(it);});}
function placeParts(){[['part310',1.2,6.0],['part406',1.7,6.0],['part598',2.3,6.0]].forEach(([t,nx,nz])=>{if(items.some(i=>i.type===t))return;
  const it={id:0,type:t,x:0,z:0,rot:0,y:0},p=freeSpot(dimsOf(it),0,nx,nz,types[t].kind);if(!p)return;it.id=nextId++;it.x=p[0];it.z=p[1];items.push(it);addObj(it);});}
function placeDesks(){const pf=(t,rot,nx,nz,ex)=>{const it=Object.assign({id:0,type:t,x:0,z:0,rot,y:0},ex||{}),p=freeSpot(dimsOf(it),rot,nx,nz,types[t].kind);if(!p)return;it.id=nextId++;it.x=p[0];it.z=p[1];items.push(it);addObj(it);};
  if(!items.some(i=>i.type==='quattro40')){pf('quattro40',0,2.0,4.0);pf('quattro40',0,2.0,4.6);}
  if(!items.some(i=>i.type==='quattro60')){pf('quattro60',0,2.0,5.4);pf('quattro60',0,2.0,6.2);}
  if(!items.some(i=>i.type==='shellchair'))for(let q=0;q<10;q++)pf('shellchair',0,2.0+(q%2?.5:-.5),6.9+Math.floor(q/2)*.55);
  if(!items.some(i=>i.type==='stool'))pf('stool',0,W-.3,7.2,{n:12});}
// ---------------- 보관 공간으로 한꺼번에 보내기 ----------------
const NO_STORE=new Set(['projector','screen','fridge','person','dog']);
const FAM=[['sys',['system000']],['desk',['quattro','motiondesk','folddesk','desk']],['cab',['cabinet','cabopen']],['part',['polepart','fabricscreen']],['rack',['rack','steelrack','wallshelf','board']],['chair',['shellchair','taskchair','stool','chair','armchair','rocker']],['books',['books']],['etc',null]];
function famOf(k){for(const[f,ks]of FAM)if(ks&&ks.includes(k))return f;return 'etc';}
const famRank=f=>FAM.findIndex(x=>x[0]===f);
function baseOf(it){let b=it,guard=0;while((b.y||0)>.005&&guard++<10){const s=supportOf(b);if(!s)break;b=s;}return b;}
// 바닥에 놓인 맨 아래 가구(위에 얹힌 것은 함께 이동)
function storeRoots(pred){return items.filter(it=>{const k=types[it.type].kind;if(NO_STORE.has(k)||CEIL.has(k))return false;if((it.y||0)>.005&&baseOf(it)!==it)return false;return pred(it);});}
function footOf(it){const grp=[it,...stackOf(it)];let b=null;for(const j of grp){const a=aabb(cornersD(dimsOf(j),j.x,j.z,j.rot));b=b?{x0:Math.min(b.x0,a.x0),x1:Math.max(b.x1,a.x1),z0:Math.min(b.z0,a.z0),z1:Math.max(b.z1,a.z1)}:a;}return{grp,b};}
function shiftGroup(grp,dx,dz){for(const j of grp){j.x+=dx;j.z+=dz;sync(j);}}
function sortStore(list){return list.sort((a,b)=>{const ka=types[a.type].kind,kb=types[b.type].kind;return famRank(famOf(ka))-famRank(famOf(kb))||a.type.localeCompare(b.type)||a.id-b.id;});}
// 빈 자리 찾기(가구+위에 얹힌 것 통째로)
function storeFree(it){const dm=dimsOf(it),k=types[it.type].kind,ex=new Set([it.id,...stackOf(it).map(s=>s.id)]);for(let z=ST.z0+.05;z<ST.z1;z+=.1)for(let x=ST.x0+.05;x<ST.x1;x+=.1){const[cx,cz]=clampBox(dm,x,z,it.rot,'store');if(blockedB(mkBox(dm,cx,cz,it.rot,0,k,clrOf(it.type,dm)),ex))continue;if(moveGroup(it,cx,cz,0,0))return true;}return false;}
function sendAllToStore(){const roots=sortStore(storeRoots(()=>true));if(!roots.length){toast('보낼 가구가 없어요');return;}pushUndo();
  // 줄 단위로 채우기: 종류가 바뀌면 줄 간격을 넓혀서 묶음이 구분되게
  const G=.08,GF=.3;let cx=ST.x0+.05,cz=ST.z0+.05,rowD=0,prevT=null,prevF=null;const late=[];const placed=[];
  for(const it of roots){const{grp,b}=footOf(it),fw=b.x1-b.x0,fd=b.z1-b.z0,f=famOf(types[it.type].kind);
    if(prevF!==null&&f!==prevF){cz+=rowD+GF;rowD=0;cx=ST.x0+.05;}
    else if(prevT!==null&&it.type!==prevT&&cx>ST.x0+.05){cx+=.2;}
    if(cx+fw>ST.x1-.02){cz+=rowD+G;rowD=0;cx=ST.x0+.05;}
    if(cz+fd>ST.z1-.02){late.push(it);prevT=it.type;prevF=f;continue;}
    shiftGroup(grp,cx-b.x0,cz-b.z0);placed.push(it);cx+=fw+G;rowD=Math.max(rowD,fd);prevT=it.type;prevF=f;}
  let fail=0;for(const it of late)if(!storeFree(it))fail++;
  select(null);changed();toast(fail?`보관 공간이 모자라 ${fail}개는 방에 남았어요`:`${roots.length-fail}묶음을 종류별로 보관 공간에 정리했어요`);}
function sendSeries(f,onlyIt,onlyType){const roots=onlyIt?[onlyIt]:sortStore(storeRoots(it=>!isStoreX(it.x)&&(onlyType?it.type===onlyType:famOf(types[it.type].kind)===f)));
  if(!roots.length){toast('방에 있는 해당 가구가 없어요');return;}pushUndo();let ok=0;for(const it of roots)if(storeFree(it))ok++;
  if(!ok){undo.pop();updUR();toast('보관 공간에 빈자리가 없어요');return;}updateSel();changed();toast(ok<roots.length?`${ok}개 보냈고 ${roots.length-ok}개는 자리가 없어요`:`${ok}개를 보관 공간으로 보냈어요`);}
$('bStAll').onclick=sendAllToStore;document.querySelectorAll('[data-ser]').forEach(b=>b.onclick=()=>sendSeries(b.dataset.ser));
// 싱크대 자리 정리: 구멍 위 구역에서 다른 가구를 비키게 하고 싱크대를 올려둠
function relocRoom(it){const cand=[];for(let z=BL+.3;z<TL-.1;z+=.1)for(let x=.1;x<W;x+=.1)cand.push([x,z,Math.hypot(x-it.x,z-it.z)]);cand.sort((a,b)=>a[2]-b[2]);
  for(const[x,z]of cand){const[cx,cz]=clampBox(dimsOf(it),x,z,it.rot,'room');if(moveGroup(it,cx,cz,0,0))return true;}return false;}
function ensureSink(){
  if(!items.some(i=>i.type==='sink')){const sk={id:0,type:'sink',x:.25,z:SINK_Z,rot:90,y:0},SB=mkBox(dimsOf(sk),sk.x,sk.z,sk.rot,0,'sink');
    for(const it of items.slice()){const k=types[it.type].kind;if(CEIL.has(k)||isStoreX(it.x)||(it.y||0)>.005)continue;const B=boxOf(it);if(overlap(B.C,SB.C)||overlap(B.C,SINKZ))relocRoom(it);}
    sk.id=nextId++;items.push(sk);addObj(sk);}
  else for(const it of items.slice()){const k=types[it.type].kind;if(k==='sink'||CEIL.has(k)||isStoreX(it.x)||(it.y||0)>.005)continue;if(overlap(boxOf(it).C,SINKZ))relocRoom(it);}
  if(!items.some(i=>i.type==='extinguisher')){const it={id:0,type:'extinguisher',x:0,z:0,rot:0,y:0},p=freeSpot(dimsOf(it),0,W-.22,TL-.2,'extinguisher');if(p){it.id=nextId++;it.x=p[0];it.z=p[1];items.push(it);addObj(it);}}}
