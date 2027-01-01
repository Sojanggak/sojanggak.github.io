/* ---------- v269: Saudagar 게임 (콰트로 위 노트북 화면 + 그 위 안내판) — PC는 바로 플레이, 휴대폰은 장면 사진 넘겨 보기 ---------- */
var SDG={m:null,i:0,n:8};var SDG_CAP=[['자바섬 디엥 고원에서 시작해요','Start on the Dieng Plateau, Java'],['출발 · 디엥 사원 길','Setting off · Dieng temple road'],['길에서 만난 사람들과 이야기해요','Chat with people on the road'],['지도 · 디엥에서 브로모까지','Map · from Dieng to Bromo'],['사진을 찍으면 가방에 쌓여요','Photos pile up in your bag'],['찍은 사진으로 작은 진을 만들어요','Make a little zine from your photos'],['출발지와 함께 갈 강아지 고르기','Pick a start and a dog companion'],['자동 주행으로 마을을 지나요','Auto-drive through the villages']];
/* v269: Saudagar 화면을 콰트로 에어데스크 위 노트북(펼친 맥북) 화면에 붙임 — 안내판은 노트북 위에 뜸 */
function sdgLap(){const T_=i=>types[i.type]||{};const L_=items.filter(i=>T_(i).kind==='laptop'&&i.open&&!isStoreX(i.x));if(!L_.length)return null;
  const Q=items.filter(i=>T_(i).kind==='quattro'&&!isStoreX(i.x));const onQ=l=>Q.some(q=>{const d=dimsOf(q),a=-q.rot*Math.PI/180,dx=l.x-q.x,dz=l.z-q.z,lx=dx*Math.cos(a)-dz*Math.sin(a),lz=dx*Math.sin(a)+dz*Math.cos(a);return Math.abs(lx)<=d.w/2+.02&&Math.abs(lz)<=d.d/2+.02&&Math.abs((l.y||0)-((q.y||0)+d.h))<.06;});
  const c=L_.filter(onQ);if(!c.length)return null;const u=c.find(l=>l.uid===550);if(u)return u;const nl=c.filter(l=>!l.link&&!LAPLINK[l.uid]);return(nl.length?nl:c).sort((a,b)=>(a.uid||0)-(b.uid||0))[0];}
function sdgScreen(){const T=BASE.mbp16,sw=T.w-.02,sh=sw*649/1280,g=new THREE.Group();g.matrixAutoUpdate=false;
  const mat=new THREE.MeshBasicMaterial({map:photoTex('sdg/'+(SDG.i%5+1)),toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});const m=new THREE.Mesh(new THREE.PlaneGeometry(sw,sh),mat);m.position.y=.013;m.renderOrder=29;g.add(m);
  const c=document.createElement('canvas');c.width=512;c.height=56;const x=c.getContext('2d');x.fillStyle='#e8a33a';x.fillRect(0,0,512,56);x.fillStyle='#1c1d20';x.font='700 26px "Pretendard","Noto Sans KR",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(MOBV?L('▶ 게임 장면 보기','▶ See the game'):L('▶ 눌러서 플레이','▶ Click to play'),256,29);const tt=new THREE.CanvasTexture(c);if(THREE.sRGBEncoding)tt.encoding=THREE.sRGBEncoding;
  const bw=sw*.56,bar=new THREE.Mesh(new THREE.PlaneGeometry(bw,bw*56/512),new THREE.MeshBasicMaterial({map:tt,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));bar.position.y=.013-sh/2-.016;bar.renderOrder=29;bar.raycast=()=>{};g.add(bar);
  g.visible=false;scene.add(g);SDG.g=g;return m;}
/* 노트북 뚜껑(경첩에서 110° 펴짐) 안쪽 화면 자리: 가구 묶음 기준 → 경첩 → 뚜껑 안쪽 면 */
const SDG_LOC=new THREE.Matrix4(),_sdgA=new THREE.Matrix4(),_sdgB=new THREE.Matrix4();
function sdgLapTick(){const g=SDG.g;if(!g)return;const it=SDG.it=sdgLap(),o=it&&objs.get(it.id);if(!it||!o||o.userData.lazy||window.CGKON){g.visible=false;return;}
  const T=types[it.type],BD=T.d,hz=(BD+MB_BK)/2-BD;SDG_LOC.makeTranslation(0,MB_BH,hz).multiply(_sdgA.makeRotationX(-MB_A)).multiply(_sdgB.makeTranslation(0,-.0012,BD/2+.004)).multiply(_sdgA.makeRotationX(Math.PI/2));
  o.updateMatrixWorld();g.matrix.multiplyMatrices(o.matrixWorld,SDG_LOC);g.matrixWorldNeedsUpdate=true;g.visible=true;}
setInterval(()=>{const m=SDG.m;if(!m||!SDG.g||!SDG.g.visible||window.CGKFZ)return;SDG.i=(SDG.i+1)%5;m.material.map=photoTex('sdg/'+(SDG.i+1));m.material.needsUpdate=true;},3600);
function openSdg(){if(MOBV||innerWidth<760){openSdgSlides();return;}openPip('games/saudagar/index.html','Saudagar: Borderless Pasar');setTimeout(()=>{try{const f=pip.querySelector('iframe');f.focus();f.addEventListener('load',()=>{try{f.focus();}catch(_){}},{once:true});}catch(_){}},300);}
window.__sdg={open:()=>openSdg(),slides:()=>openSdgSlides()};function openSdgSlides(){let o=document.getElementById('sdgM');if(o)o.remove();o=document.createElement('div');o.id='sdgM';
  if(!document.getElementById('sdgCss')){const st=document.createElement('style');st.id='sdgCss';st.textContent=`#sdgM{position:fixed;inset:0;z-index:40;background:rgba(14,15,18,.72);display:flex;align-items:center;justify-content:center;padding:14px;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}#sdgM .bx{width:min(560px,100%);max-height:100%;overflow:auto;background:#faf6ec;border-radius:16px;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(0,0,0,.4)}#sdgM .hd{display:flex;align-items:center;gap:8px;padding:10px 12px 8px 16px}#sdgM .hd b{flex:1;font-size:15px}#sdgM .hd button{border:0;background:#ece5d4;border-radius:8px;padding:4px 10px;font-size:15px;cursor:pointer}#sdgM .sc{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none;flex:0 0 auto}#sdgM .sc::-webkit-scrollbar{display:none}#sdgM figure{flex:0 0 100%;margin:0;scroll-snap-align:center}#sdgM img{display:block;width:100%;aspect-ratio:1280/649;object-fit:cover;background:#ddd}#sdgM figcaption{font-size:12.5px;padding:8px 14px 0;color:#444}#sdgM .dt{display:flex;gap:6px;justify-content:center;padding:8px 0 4px}#sdgM .dt i{width:7px;height:7px;border-radius:50%;background:#cfc6b2}#sdgM .dt i.on{background:#e8a33a}#sdgM .pc{margin:6px 14px 14px;padding:10px 12px;border-radius:10px;background:#1c1d20;color:#fff;font-size:13px;line-height:1.5}#sdgM .pc small{display:block;color:#bbb;font-size:11.5px;margin-top:2px}#sdgM .sdgW{position:relative}#sdgM .nv{position:absolute;top:calc(50% - 30px);width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.85);font-size:18px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.2)}#sdgM .nv.p{left:8px}#sdgM .nv.n{right:8px}`;document.head.append(st);}
  const bx=document.createElement('div');bx.className='bx';const hd=document.createElement('div');hd.className='hd';const b=document.createElement('b');b.textContent='Saudagar: Borderless Pasar';const x=document.createElement('button');x.textContent='✕';const close=()=>{o.remove();setTimeout(()=>{try{resumeWalk();}catch(_){}},50);};x.onclick=close;o.onclick=e=>{if(e.target===o)close();};hd.append(b,x);
  const sc=document.createElement('div');sc.className='sc';const dt=document.createElement('div');dt.className='dt';
  for(let i=0;i<SDG.n;i++){const f=document.createElement('figure'),im=document.createElement('img');im.src='photos/sdg/'+(i+1)+'.webp';im.alt=L(SDG_CAP[i][0],SDG_CAP[i][1]);if(i>1)im.loading='lazy';const cp=document.createElement('figcaption');cp.textContent=(i+1)+' / '+SDG.n+' · '+L(SDG_CAP[i][0],SDG_CAP[i][1]);f.append(im,cp);sc.append(f);dt.append(document.createElement('i'));}
  const upd=()=>{const k=Math.round(sc.scrollLeft/Math.max(1,sc.clientWidth));[...dt.children].forEach((d,j)=>d.classList.toggle('on',j===k));};sc.addEventListener('scroll',upd,{passive:true});
  const pc=document.createElement('div');pc.className='pc';pc.innerHTML=L('💻 PC에서 접속하면 직접 플레이할 수 있어요<small>소장각이 만든 자바섬 드라이빙 · 진 만들기 게임이에요. 키보드와 마우스로 움직여요.</small>','💻 Visit on a computer to play it yourself<small>A Java road-trip and zine-making game by Sojanggak. Played with keyboard and mouse.</small>');
  const sw=document.createElement('div');sw.className='sdgW';sw.append(sc);for(const[c,t,d]of[['p','‹',-1],['n','›',1]]){const nb=document.createElement('button');nb.className='nv '+c;nb.textContent=t;nb.onclick=()=>sc.scrollBy({left:d*sc.clientWidth,behavior:'smooth'});sw.append(nb);}bx.append(hd,sw,dt,pc);o.append(bx);document.body.append(o);upd();}
/* ---------- Congkak 놀이판: 가운데에 붙어 있는 콰트로 데스크 두 개 위 (게임은 games/congkak.html, 판 모양은 games/congkak-model.js) ---------- */
const CGK={m:null,key:'',side:1,c:null,sp:null,spKey:'',d0:null};
function cgkObj(){return CGK.item?objs.get(CGK.item.id):null;}
function cgkFind(){const Q=items.filter(i=>types[i.type]&&types[i.type].kind==='quattro'&&!isStoreX(i.x));let best=null;
  for(let a=0;a<Q.length;a++)for(let b=a+1;b<Q.length;b++){const A=Q[a],B=Q[b],dr=(((A.rot-B.rot)%180)+180)%180;if(dr>2&&dr<178)continue;
    const da=dimsOf(A),db=dimsOf(B),ang=A.rot*Math.PI/180,ux=Math.cos(ang),uz=-Math.sin(ang),vx=Math.sin(ang),vz=Math.cos(ang),dx=B.x-A.x,dz=B.z-A.z,du=dx*ux+dz*uz,dv=dx*vx+dz*vz;
    if(Math.abs(du)>.06||Math.abs(Math.abs(dv)-(da.d+db.d)/2)>.04||Math.abs((A.y||0)-(B.y||0))>.01)continue;
    const x=(A.x+B.x)/2,z=(A.z+B.z)/2,s=Math.hypot(x-W/2,z-(BL+TL)/2);if(!best||s<best.s)best={s,x,z,ang,top:(A.y||0)+Math.max(da.h,db.h),vx,vz};}
  return best;}
function cgkPlace(){try{{const ci=items.find(i=>types[i.type]&&types[i.type].kind==='congkak'&&!isStoreX(i.x));if(CGK.m)CGK.m.group.visible=false;CGK.item=ci||null;if(!ci){CGK.c=null;return;}const a=ci.rot*Math.PI/180;CGK.c={x:ci.x,z:ci.z,top:(ci.y||0),ang:a,vx:Math.sin(a),vz:Math.cos(a)};CGK.side=1;{const SC=SIGNS.find(q=>q.id==='cgk');if(SC){SC.uid=ci.uid;SC.lx=0;SC.lz=0;SC.y=(ci.y||0)+.48;}}return;}
  if(!CGK.m){CGK.m=makeCongkak(THREE,{renderer});CGK.m.staticSeeds([4,4,4,4,4,4,4,0,4,4,4,4,4,4,4,0]);CGK.m.group.traverse(o=>{if(o.isMesh)o.userData.cgk=1;});scene.add(CGK.m.group);}
  const P=cgkFind(),g=CGK.m.group;if(!P){g.visible=false;CGK.c=null;return;}
  const k=[P.x,P.z,P.ang,P.top].map(v=>v.toFixed(3)).join();if(k===CGK.key){g.visible=true;return;}CGK.key=k;
  const free=s=>{const x=P.x+P.vx*s*.85,z=P.z+P.vz*s*.85;try{return x>.2&&x<W-.2&&z>BL+.2&&z<TL-.2&&walkFree(x,z);}catch(_){return true;}};
  CGK.side=free(1)||!free(-1)?1:-1;CGK.c=P;g.position.set(P.x,P.top,P.z);g.rotation.y=P.ang+(CGK.side<0?Math.PI:0);g.visible=true;}catch(e){console.error(e);}}
function cgkSprite(){const key=LANG;if(CGK.sp&&CGK.spKey===key)return CGK.sp;if(CGK.sp)scene.remove(CGK.sp);CGK.spKey=key;
  const t=L('Congkak 한 판 할까요?','Play Congkak?'),c=document.createElement('canvas'),x=c.getContext('2d');x.font='700 44px sans-serif';const w=Math.ceil(x.measureText(t).width)+64;c.width=w;c.height=110;
  x.font='700 44px sans-serif';x.fillStyle='#fff';x.strokeStyle='#2a2a2a';x.lineWidth=5;x.beginPath();x.roundRect?x.roundRect(4,4,w-8,78,36):x.rect(4,4,w-8,78);x.fill();x.stroke();
  x.beginPath();x.moveTo(w/2-14,80);x.lineTo(w/2,104);x.lineTo(w/2+14,80);x.fillStyle='#fff';x.fill();x.stroke();x.fillStyle='#fff';x.fillRect(w/2-12,76,24,6);
  x.fillStyle='#222';x.textAlign='center';x.textBaseline='middle';x.fillText(t,w/2,44);
  const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false}));sp.renderOrder=20;sp.userData.cgk=1;sp.userData.ar=w/110;sp.visible=false;scene.add(sp);CGK.sp=sp;return sp;}
function cgkTick(){requestAnimationFrame(cgkTick);if(!CGK.c||window.CGKFZ)return;const sp=cgkSprite(),P=CGK.c,d=Math.hypot(camera.position.x-P.x,camera.position.z-P.z);
  const on=(VISITOR||walk)&&pip.hidden&&!camTw&&d<3.2&&!(VISITOR&&!mainOpen&&camera.position.z>TL+.05);sp.visible=false&&on;
  if(on){const s=.1;sp.scale.set(s*sp.userData.ar,s,1);sp.position.set(P.x,P.top+.32+Math.sin(performance.now()/500)*.01,P.z);}}
function cgkOpen(){const P=CGK.c;if(!P)return;RESUME=RESUME||walk;const s=CGK.side,px=P.x+P.vx*s*.42,pz=P.z+P.vz*s*.42;
  camTo(px,P.top+.38,pz,P.x,P.top+.03,P.z,1.2,()=>openPip('games/congkak.html?embed=1&lang='+(LANG==='en'?'en':'ko'),'Congkak'));}
cv.addEventListener('pointerdown',e=>{CGK.d0={x:e.clientX,y:e.clientY};},true);
cv.addEventListener('pointerup',e=>{const d=CGK.d0;CGK.d0=null;if(!d||!CGK.c||Math.hypot(e.clientX-d.x,e.clientY-d.y)>7)return;if(!(VISITOR||walk)||camTw||!pip.hidden)return;if(VISITOR&&!mainOpen&&camera.position.z>TL+.05)return;
  rcAt(e);const objs=[cgkObj()].filter(Boolean);if(!objs.length)return;if(CGK.sp&&CGK.sp.visible)objs.push(CGK.sp);const h=sgRc.intersectObjects(objs,true)[0];if(!h||h.distance>6)return;
  const f=sgRc.intersectObjects(furnRoot.children,true).filter(q=>{for(let o=q.object;o;o=o.parent)if(!o.visible)return false;return true;})[0];if(f&&f.distance<h.distance-.02&&!h.object.isSprite)return;
  e.stopImmediatePropagation();openCgkPanel();},true);
addEventListener('message',e=>{const m=e.data;if(!m||m.sj!=='congkak')return;if(m.act==='close')closePip();else if(m.act==='end'){try{cgkResult(m);}catch(_){}}else if(m.act==='book'){closePip();try{openInfo(16,innerWidth/2,innerHeight/2);}catch(_){}}});
setInterval(()=>{if(!window.CGKFZ)cgkPlace();},1000);setTimeout(cgkPlace,300);requestAnimationFrame(cgkTick);
/* v234: Congkak 게임 — 판 위 안내판 → 게임하기 → 내가 의자에 앉고, 소장각 소장이 걸어와 맞은편에 앉은 뒤 게임 시작 */
const cgkp=mkPanel('cgkp',()=>{cgkp.hidden=true;resumeWalk();});cgkp.style.width='320px';
function openCgkPanel(){RESUME=RESUME||walk;const bd=cgkp.querySelector('.bd');cgkp.querySelector('.tt').textContent=L('Congkak 게임','Congkak');bd.innerHTML='';bd.style.cssText='padding:12px 16px 16px;display:flex;flex-direction:column;gap:10px;font-size:13px;line-height:1.6';
  bd.append(el('div',null,L('말레이시아의 전통 구멍판 놀이예요. 구멍에 든 씨앗을 한 알씩 돌려 담아 내 집에 더 많이 모으면 이겨요. 소장각 소장과 한 판 겨뤄 보세요!','A traditional Malaysian mancala game. Sow the seeds one by one and collect more in your store than your opponent. Challenge the Sojanggak director!')));
  const b=el('button','b pri',L('🎲 게임하기','🎲 Play'));b.style.cssText='width:100%;font-size:14px;padding:9px;text-align:center';b.onclick=()=>{cgkp.hidden=true;cgkStart();};bd.append(b);
  {const wl=el('div');wl.style.cssText='display:flex;flex-direction:column;gap:4px;font-size:12.5px;color:#fff;border-top:1px solid rgba(255,255,255,.4);padding-top:9px;max-height:150px;overflow:auto;line-height:1.5';cgkWinList(wl);bd.append(wl);}
  cgkp.hidden=false;placeNear(cgkp,innerWidth/2,innerHeight/2);cgkp.style.left=Math.max(12,(innerWidth-cgkp.offsetWidth)/2)+'px';}
/* v238: 게임 결과 카드 — 이기면 이름을 남겨 방명록·'이긴 사람들'에 올림 */
const cgkWinners=()=>(typeof GBM!=='undefined'&&GBM?GBM:[]).filter(v=>typeof v.m==='string'&&v.m.startsWith('🏆 Congkak'));
const cgkRes=el('div');cgkRes.id='cgkRes';cgkRes.hidden=true;document.body.append(cgkRes);cgkRes.addEventListener('pointerdown',e=>e.stopPropagation());
{const st=document.createElement('style');st.textContent='#cgkRes{position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:30;width:min(420px,calc(100% - 24px));box-sizing:border-box;background:#fff;color:#1d1d1b;border-radius:16px;box-shadow:0 14px 40px rgba(0,0,0,.3);padding:14px 16px;font-size:13px;display:flex;flex-direction:column;gap:8px}#cgkRes[hidden]{display:none}#cgkRes h3{margin:0;font-size:17px;padding-right:30px}#cgkRes .x{position:absolute;right:10px;top:10px;padding:2px 8px}#cgkRes .rw{display:flex;gap:6px}#cgkRes input{flex:1;font:inherit;border:1px solid #ddd;border-radius:8px;padding:7px 9px;min-width:0}#cgkRes .wl{max-height:150px;overflow:auto;font-size:12px;color:#444;display:flex;flex-direction:column;gap:3px;border-top:1px solid #eee;padding-top:6px}';document.head.append(st);}
function cgkWinList(box){box.innerHTML='';const W=cgkWinners();box.append(el('b',null,L('🏆 이긴 사람들','🏆 Winners')+' ('+W.length+')'));if(!W.length)box.append(el('div',null,L('아직 아무도 소장을 이기지 못했어요. 첫 번째가 되어 보세요!','No one has beaten the Director yet — be the first!')));for(const v of W.slice(0,12))box.append(el('div',null,String(v.n||L('익명','Anonymous')).slice(0,20)+' · '+new Date(v.t||0).toLocaleDateString(LANG==='en'?'en-US':'ko-KR')));}
function cgkResult(m){const w=+m.w,a=+m.a||0,b=+m.b||0,win=w===0;cgkRes.innerHTML='';const x=el('button','b x','✕');x.onclick=()=>{cgkRes.hidden=true;};
  cgkRes.append(x,el('h3',null,win?L('🏆 소장각 소장을 이겼어요!','🏆 You beat the Director!'):w<0?L('🤝 비겼어요','🤝 It’s a draw'):L('😅 이번엔 소장각 소장이 이겼어요','😅 The Director won this time')));
  cgkRes.append(el('div',null,(LANG==='en'?`${Math.max(a,b)} to ${Math.min(a,b)}`:`${Math.max(a,b)} 대 ${Math.min(a,b)}`)+(win?L(' · 이름을 남기면 방명록과 「이긴 사람들」에 올라가요',' · Leave your name for the guestbook and the winners list'):L(' · 다시 도전해 보세요!',' · Try again!'))));
  const wl=el('div','wl');
  if(win){const rw=el('div','rw'),ni=el('input'),sb=el('button','b pri',L('이름 남기기','Sign'));ni.maxLength=20;ni.placeholder=L('이름 또는 별명','Name or nickname');rw.append(ni,sb);cgkRes.append(rw);
    sb.onclick=async()=>{sb.disabled=true;const nm=ni.value.trim()||L('익명의 도전자','Anonymous challenger');const j=await gbPost(nm,`🏆 Congkak에서 소장각 소장을 이겼어요! (${Math.max(a,b)} 대 ${Math.min(a,b)})`);if(j&&j.ok){toast(L('이긴 사람들에 이름을 올렸어요','Your name is on the winners list'));try{await gbLoad();}catch(_){}cgkWinList(wl);rw.remove();}else{sb.disabled=false;toast(L('지금은 남기지 못했어요 · 잠시 뒤 다시 해 주세요','Could not save right now — please try again'));}};}
  cgkWinList(wl);cgkRes.append(wl);cgkRes.hidden=false;}
const CGKR={on:false,npc:null,orig:null,path:null,seat:null,cheer:null,t:0,camOk:false,npcOk:false,opened:false};
function cgkCheer(){if(CGKR.cheer)return CGKR.cheer;const c=document.createElement('canvas');c.width=1024;c.height=300;const x=c.getContext('2d');
  const stick=(cx,rot,col)=>{x.save();x.translate(cx,190);x.rotate(rot);const g=x.createLinearGradient(0,-150,0,0);g.addColorStop(0,'#fff');g.addColorStop(.25,col);g.addColorStop(1,col);x.shadowColor=col;x.shadowBlur=36;x.fillStyle=g;x.beginPath();x.roundRect?x.roundRect(-20,-160,40,150,20):x.rect(-20,-160,40,150);x.fill();x.shadowBlur=0;x.fillStyle='#2a2a2e';x.beginPath();x.roundRect?x.roundRect(-15,-12,30,90,8):x.rect(-15,-12,30,90);x.fill();x.restore();};
  stick(80,-.35,'#ff4fa3');stick(944,.35,'#3fb6ff');
  x.font='900 92px "Pretendard","Apple SD Gothic Neo","Noto Sans KR",sans-serif';x.textAlign='center';x.textBaseline='middle';const t=L('소장각 소장을 이겨라!','Beat the Director!');
  x.lineWidth=18;x.strokeStyle='#1f2a36';x.strokeText(t,512,150);x.fillStyle='#fff100';x.fillText(t,512,150);
  const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false}));sp.renderOrder=22;sp.visible=false;scene.add(sp);CGKR.cheer=sp;return sp;}
function cgkSeats(){const P=CGK.c;if(!P)return null;
  /* v235: 콰트로 테이블 아래 의자 중 창문(앞쪽)에 가장 가까운 두 의자 — 하나는 내 자리(게시판 쪽을 보는 의자), 하나는 소장 자리 */
  const tb=items.filter(i=>/^quattro/.test(i.type)&&!isStoreX(i.x)&&Math.hypot(i.x-P.x,i.z-P.z)<1.3);const cs=[];
  for(const j of items){const k=types[j.type]&&types[j.type].kind;if(!SEATH[k]||isStoreX(j.x))continue;const d=tb.length?Math.min(...tb.map(t=>Math.hypot(j.x-t.x,j.z-t.z))):Math.hypot(j.x-P.x,j.z-P.z);if(d<(tb.length?.95:1.3))cs.push(j);}
  if(cs.length<2)return null;cs.sort((a,b)=>a.z-b.z);const two=cs.slice(0,2);
  const bb=items.find(i=>i.type==='pbApply'&&!isStoreX(i.x))||items.find(i=>types[i.type]&&types[i.type].kind==='photoboard'&&!isStoreX(i.x)),bx_=bb?bb.x:0,bz=bb?bb.z:P.z;
  const sc=j=>{const a=j.rot*Math.PI/180,fx=Math.sin(a),fz=Math.cos(a),dx=bx_-j.x,dz=bz-j.z,l=Math.hypot(dx,dz)||1;return(fx*dx+fz*dz)/l;};
  const me=sc(two[0])>=sc(two[1])?two[0]:two[1],op=me===two[0]?two[1]:two[0];return{me,op};}
function cgkNpc(){const ps=items.filter(i=>types[i.type]&&types[i.type].kind==='person'&&!isStoreX(i.x));return ps.find(i=>i.type==='person172')||ps.sort((a,b)=>(dimsOf(b).h)-(dimsOf(a).h))[0]||null;}
function cgkStart(){const P=CGK.c;if(!P||CGKR.on)return;window.CGKON=true;const S=cgkSeats();if(!S){cgkOpenGame();return;}CGKR.on=true;CGKR.camOk=false;CGKR.npcOk=false;CGKR.opened=false;CGKR.t=0;CGKR.seat=S;
  RESUME=RESUME||walk;try{bkQuiet();}catch(_){}try{seatQuiet();}catch(_){}
  /* 나: 게시판 쪽을 바라보는 의자에 앉은 눈높이 */
  {const a=S.me.rot*Math.PI/180,fx=Math.sin(a),fz=Math.cos(a),ex=S.me.x+fx*.06,ez=S.me.z+fz*.06,ey=1.12;camTo(ex,ey,ez,P.x+(S.op.x-S.me.x)*.25,P.top+.08,P.z+(S.op.z-S.me.z)*.25,1.6,()=>{CGKR.camOk=true;cgkGo();});}
  /* v235: 소장각 소장은 걸어오지 않고 바로 맞은편 의자에 앉아 있음 */
  const N=cgkNpc();CGKR.npc=N;CGKR.path=null;if(N){CGKR.orig={x:N.x,z:N.z,rot:N.rot,y:N.y||0,pose:N.pose,sh:N.sh};const o=S.op,oa=o.rot*Math.PI/180,ofx=Math.sin(oa),ofz=Math.cos(oa),hz=personGeo(N).hz;
    /* v236: 몸이 테이블에 끼지 않게 의자를 뒤로 22cm 뺀 뒤 그 위에 앉음 (게임이 끝나면 의자 제자리) */CGKR.ch={it:o,x:o.x,z:o.z};o.x-=ofx*.22;o.z-=ofz*.22;rebuild(o);
    N.x=o.x+ofx*.03-ofx*hz;N.z=o.z+ofz*.03-ofz*hz;N.rot=o.rot;N.pose='sit';N.sh=SEATH[types[o.type].kind](o);N.y=0;rebuild(N);}CGKR.npcOk=true;
  cgkCheer().visible=true;}
function cgkGo(){if(!CGKR.on||!CGKR.camOk||!CGKR.npcOk||CGKR.opened)return;CGKR.opened=true;setTimeout(()=>{if(CGKR.cheer)CGKR.cheer.visible=false;cgkOpenGame();},500);}
function cgkOpenGame(){window.CGKON=true;openPip('games/congkak.html?embed=1&lang='+(LANG==='en'?'en':'ko'),'Congkak');}
function cgkEnd(){if(!CGKR.on)return;CGKR.on=false;{const C=CGKR.ch;CGKR.ch=null;if(C&&items.includes(C.it)){C.it.x=C.x;C.it.z=C.z;rebuild(C.it);}}if(CGKR.cheer)CGKR.cheer.visible=false;const N=CGKR.npc,O=CGKR.orig;if(N&&O&&items.includes(N)){N.x=O.x;N.z=O.z;N.rot=O.rot;N.y=O.y;if(O.pose)N.pose=O.pose;else delete N.pose;if(O.sh!=null)N.sh=O.sh;rebuild(N);}CGKR.npc=null;CGKR.path=null;}
(function cgkRun(){requestAnimationFrame(cgkRun);if(!CGKR.on||window.CGKFZ)return;const dt=1/60;CGKR.t+=dt;const P=CGK.c;
  if(CGKR.cheer&&CGKR.cheer.visible&&P){const s=.09;CGKR.cheer.scale.set(s*1024/300,s,1);CGKR.cheer.position.set(P.x,P.top+.3+Math.sin(CGKR.t*4)*.012,P.z);CGKR.cheer.material.rotation=Math.sin(CGKR.t*3)*.04;}
  const N=CGKR.npc;if(!N||CGKR.npcOk)return;const g=objs.get(N.id);if(!g)return;
  if(CGKR.t<.6)return; /* 일어나는 잠깐의 틈 */
  if(CGKR.path&&CGKR.path.length){const[tx,tz]=CGKR.path[0],dx=tx-N.x,dz=tz-N.z,l=Math.hypot(dx,dz),sp=.75*dt;
    if(l<.03){CGKR.path.shift();}else{const k=Math.min(1,sp/l);N.x+=dx*k;N.z+=dz*k;const want=Math.atan2(dx,dz)*180/Math.PI,dr=((want-N.rot)%360+540)%360-180;N.rot+=Math.max(-8,Math.min(8,dr));
      g.position.set(N.x,Math.abs(Math.sin(CGKR.t*9))*.018,N.z);g.rotation.y=N.rot*Math.PI/180;g.rotation.z=Math.sin(CGKR.t*9)*.025;}return;}
  const S=CGKR.sit;N.x=S.x;N.z=S.z;N.rot=S.rot;N.pose='sit';N.sh=S.sh;N.y=0;rebuild(N);CGKR.npcOk=true;cgkGo();})();

/* v234: 상장·상패 — 우클릭으로 시점 저장·상 이름·링크, 누르면 저장한 시점으로 옮겨 가 흰 둥근 상자(링크창)로 이름을 띄움 */
const AWK=new Set(['awardbk','awardins','awardkst']);
const AWDEF={awardbk:['2022 한국에서 가장 아름다운 책 · 미얀마 8요일력','Most Beautiful Books in Korea 2022 · Myanmar 8 Days'],awardins:['제3회 인스퍼어워드 골든페이퍼상 · 크메르 문자 기행','3rd Insper Awards Golden Paper · Khmer Character Travels'],awardkst:['한국타이포그라피학회 정기회원전 최우수작품상','Korean Society of Typography · Best Work Award']};
const biL=s=>{s=String(s||'');const i=s.indexOf(' | ');return i<0?s:(LANG==='en'?s.slice(i+3):s.slice(0,i));};
const awLbl=it=>{const k=types[it.type].kind;if(k==='exframe')return biL(it.ttl)||L('작품','Artwork');return it.lbl?biL(it.lbl):L(...(AWDEF[k]||['상','Award']));};
function itY(it){const g=objs.get(it.id);return g?g.position.y:(it.y||0);}
function frSrc(it){const s=String(it.src||'').trim();if(!s)return'';return /^https?:\/\//.test(s)||/^photos\//.test(s)?s:'photos/'+s;}
function frPh(bad){const c=document.createElement('canvas');c.width=400;c.height=300;const x=c.getContext('2d');x.fillStyle='#e9e7e1';x.fillRect(0,0,400,300);x.strokeStyle='#c9c6bd';x.lineWidth=4;x.strokeRect(12,12,376,276);x.fillStyle='#8a867c';x.font='600 30px sans-serif';x.textAlign='center';x.fillText(bad?'이미지를 불러오지 못했어요':'작품 이미지',200,160);const t=new THREE.CanvasTexture(c);if(THREE.sRGBEncoding)t.encoding=THREE.sRGBEncoding;return t;}
function frAim(it){const hs=Object.values(EXHM.heads||{});if(!hs.length){toast('전시장 레일 조명이 없어요');return;}const dm=dimsOf(it),a=it.rot*Math.PI/180,fx=Math.sin(a),fz=Math.cos(a),P=new THREE.Vector3(it.x+fx*dm.d/2,itY(it)+dm.h/2,it.z+fz*dm.d/2);
  hs.sort((p_,q_)=>Math.hypot(p_.hp.x-P.x,p_.hp.z-P.z)-Math.hypot(q_.hp.x-P.x,q_.hp.z-P.z));const n=dm.w>.6?2:1;pushUndo();if(!EXH.la)EXH.la={};for(const h of hs.slice(0,n)){EXH.la[h.key]=[+P.x.toFixed(3),+P.y.toFixed(3),+P.z.toFixed(3)];exAim(h,P.clone());}changed();toast(`가까운 레일 조명 ${n}개가 이 액자를 비춰요 · 게시해야 방문자에게 보여요`);}
function awCamDef(it){const a=it.rot*Math.PI/180,fx=Math.sin(a),fz=Math.cos(a),dm=dimsOf(it),h=dm.h,fr=types[it.type].kind==='exframe',cy=itY(it)+h*(fr?.5:.55),D=fr?Math.max(.8,Math.max(dm.w,h)*1.45):.55;return{p:[it.x+fx*D,cy+(fr?0:.08),it.z+fz*D],t:[it.x,cy,it.z]};}
const awLb=el('div');awLb.id='awLb';awLb.hidden=true;document.body.append(awLb);
{const st=document.createElement('style');st.textContent='#awLb{position:fixed;z-index:40;transform:translate(-50%,-100%);background:#fff;color:#1d1d1b;border-radius:14px;padding:9px 16px;font-size:14px;font-weight:700;box-shadow:0 6px 18px rgba(0,0,0,.22);cursor:pointer;white-space:nowrap;max-width:80vw;overflow:hidden;text-overflow:ellipsis}#awLb[hidden]{display:none}#awLb:hover{background:#f4f4f2}#awLb:after{content:none}#awLb.two{white-space:normal;text-overflow:clip;max-width:min(340px,86vw);text-align:center;line-height:1.35;font-size:11px;padding:7px 14px}#awLb.two b{display:block;font-size:11px}#awLb.two span{display:block;font-weight:600;font-size:11px;color:#555;margin-top:1px}#awLb.fr{white-space:normal;max-width:min(380px,80vw);text-align:left;line-height:1.4}#awLb.fr span{display:block;font-weight:500;font-size:12.5px;color:#555;margin-top:2px}#awLb.fr:after{content:none}#awAll{position:fixed;z-index:40;transform:translate(-50%,8px);background:rgba(31,42,54,.92);color:#fff;border-radius:999px;padding:5px 12px;font-size:12px;cursor:pointer;white-space:nowrap}#awAll[hidden]{display:none}#awAll:hover{background:#1f2a36}#awp .awr{display:flex;flex-direction:column;gap:4px;padding:8px 0;border-bottom:1px solid var(--line,#eee)}#awp .awr b{font-size:13px}#awp .awr .bt{display:flex;gap:6px}';document.head.append(st);}
const AWS={it:null,n:0,cam:null,t0:0};
/* v238: 상장·상패 아래 '모든 수상 보기' → 수상 목록 창 */
const awAll=el('div');awAll.id='awAll';awAll.hidden=true;document.body.append(awAll);awAll.addEventListener('pointerdown',e=>e.stopPropagation());
const awItems=()=>items.filter(i=>types[i.type]&&AWK.has(types[i.type].kind)&&!isStoreX(i.x));
const awp=mkPanel('awp',()=>{awp.hidden=true;resumeWalk();});awp.style.width='360px';
function openAwList(){RESUME=RESUME||walk;awp.querySelector('.tt').textContent=L('🏆 소장각의 수상','🏆 Sojanggak awards');const bd=awp.querySelector('.bd');bd.innerHTML='';bd.style.cssText='padding:6px 16px 14px;font-size:13px';
  for(const it of awItems()){const q=dotsFor(it)[0],n=q?q.n:1,r=el('div','awr');r.append(el('b',null,awLbl(it)));const bt=el('div','bt'),g1=el('button','b',L('보러 가기','Go see it')),g2=el('button','b pri',it.url?L('링크 열기','Open link'):L('책 소개','About the book'));
    g1.onclick=()=>{awp.hidden=true;awardGo(it,n);};g2.onclick=()=>{if(it.url){openUrl(it.url);}else{try{openInfo(n,innerWidth/2,innerHeight/2);}catch(_){}}};bt.append(g1,g2);r.append(bt);bd.append(r);}
  if(!awItems().length)bd.append(el('div',null,L('아직 놓인 상이 없어요','No awards on display yet')));awp.hidden=false;placeNear(awp,innerWidth/2,innerHeight/2);awp.style.left=Math.max(12,(innerWidth-awp.offsetWidth)/2)+'px';}
awAll.onclick=()=>{AWS.it=null;awLb.hidden=true;awAll.hidden=true;openAwList();};
awLb.addEventListener('pointerdown',e=>e.stopPropagation());
awLb.onclick=()=>{const it=AWS.it;if(!it)return;if(!it.url&&types[it.type].kind==='exframe'){const s_=frSrc(it);if(s_)openPip(s_,awLbl(it));return;}if(it.url){openUrl(it.url);}else{try{openInfo(AWS.n,innerWidth/2,innerHeight/2);}catch(_){}}};
function awardGo(it,n){const c=it.cam||awCamDef(it);AWS.it=null;awLb.hidden=true;RESUME=RESUME||walk;camTo(c.p[0],c.p[1],c.p[2],c.t[0],c.t[1],c.t[2],1.1,()=>{AWS.it=it;AWS.n=n;AWS.cam=new THREE.Vector3(...c.p);AWS.t0=performance.now();const fr=types[it.type].kind==='exframe';awLb.classList.toggle('fr',fr);if(fr){awLb.innerHTML='<b>'+escH(awLbl(it))+'</b>'+(it.cap?'<span>'+escH(biL(it.cap))+'</span>':'');}else{const[bk,aw]=awSplit(awLbl(it));awLb.classList.toggle('two',!!aw);awLb.innerHTML=aw?'<b>'+escH(bk)+'</b><span>'+escH(aw)+'</span>':escH(bk);}awLb.hidden=false;});}
/* v252: 상 이름을 '책 이름 / 상 이름' 두 줄로 */function awSplit(s){const P=String(s||'').split(' · ').map(x=>x.trim()).filter(Boolean);if(P.length<2)return[P[0]||'',''];const T=new Set();try{for(const b of Object.values(BKM)){if(b.t)T.add(b.t);if(b.en)T.add(b.en);}}catch(_){}const i=P.findIndex(x=>T.has(x)||[...T].some(t=>t&&x.includes(t)));if(i<0)return[P[0],P.slice(1).join(' · ')];return[P[i],P.filter((_,j)=>j!==i).join(' · ')];}
(function awTick(){requestAnimationFrame(awTick);if(window.CGKFZ||window.QZ)return;const it=AWS.it;if(!it){return;}if(!items.includes(it)||camera.position.distanceTo(AWS.cam)>.6){AWS.it=null;awLb.hidden=true;awAll.hidden=true;return;}
  const h=dimsOf(it).h,v=new THREE.Vector3(it.x,itY(it)+h+.04,it.z).project(camera);if(v.z>1){awLb.hidden=true;awAll.hidden=true;return;}awLb.hidden=false;const lx=((v.x+1)/2*innerWidth),ly=((1-v.y)/2*innerHeight);awLb.style.left=lx+'px';awLb.style.top=ly+'px';
  const isA=AWK.has(types[it.type].kind);awAll.hidden=!isA;if(isA){awAll.textContent=L('🏆 모든 수상 보기','🏆 All awards')+' ('+awItems().length+')';awAll.style.left=lx+'px';awAll.style.top=ly+'px';}})();
addEventListener('pointerdown',e=>{if(AWS.it&&e.target===cv&&performance.now()-AWS.t0>400){/* 다른 곳을 누르면 닫힘 */setTimeout(()=>{if(performance.now()-AWS.t0>400){AWS.it=null;awLb.hidden=true;awAll.hidden=true;}},0);}},true);
const awEd=el('div');awEd.id='awEd';awEd.hidden=true;document.body.append(awEd);awEd.addEventListener('pointerdown',e=>e.stopPropagation());awEd.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
{const st=document.createElement('style');st.textContent='#awEd{position:fixed;z-index:80;width:320px;background:#fff;color:#222;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.3);padding:10px 12px 12px;font-size:12px;display:flex;flex-direction:column;gap:6px}#awEd[hidden]{display:none}#awEd b{font-size:13px}#awEd input{font:13px inherit;border:1px solid #ddd;border-radius:7px;padding:6px 8px;width:100%;box-sizing:border-box}#awEd .g{display:grid;grid-template-columns:1fr 1fr;gap:6px}';document.head.append(st);}
addEventListener('pointerdown',e=>{if(!awEd.hidden&&!awEd.contains(e.target))awEd.hidden=true;},true);
function awEdit(it,x,y){awEd.innerHTML='';let u=false;const tch=()=>{if(!u){pushUndo();u=true;}};awEd.append(el('b',null,'🏅 '+types[it.type].name));
  const mk=(k,ph,max)=>{const t=el('input');t.type='text';t.placeholder=ph;t.maxLength=max;t.value=it[k]||'';t.oninput=()=>{tch();const v=t.value.trim();if(v)it[k]=v;else delete it[k];};t.onchange=()=>changed();return t;};
  const g=el('div','g'),sv=el('button','b pri','📷 지금 시점 저장'),pv=el('button','b','시점 미리보기'),rs=el('button','b','저장 시점 지우기'),ok=el('button','b','닫기');
  sv.onclick=()=>{pushUndo();const p=camera.position,d=new THREE.Vector3();camera.getWorldDirection(d);const t=walk?p.clone().addScaledVector(d,.6):controls.target.clone();it.cam={p:[p.x,p.y,p.z].map(v=>+v.toFixed(3)),t:[t.x,t.y,t.z].map(v=>+v.toFixed(3))};changed();toast('이 상의 시점을 저장했어요');awEd.hidden=true;};
  pv.onclick=()=>{awEd.hidden=true;const q=dotsFor(it)[0];awardGo(it,q?q.n:1);};rs.onclick=()=>{if(!it.cam)return;pushUndo();delete it.cam;changed();toast('저장한 시점을 지웠어요 (기본 시점으로 가요)');};ok.onclick=()=>{awEd.hidden=true;};
  g.append(sv,pv,rs,ok);awEd.append(el('div',null,'상 이름 (흰 상자에 보여요 · 영어는 「한글 | English」처럼)'),mk('lbl',awLbl({...it,lbl:''}),80),el('div',null,'링크 (비우면 책 소개가 열려요)'),mk('url','https://',500),g,el('div','nt',it.cam?'저장한 시점이 있어요.':'저장한 시점이 없어 기본 정면 시점으로 가요.'));
  awEd.hidden=false;const w=320,h=awEd.offsetHeight;awEd.style.left=Math.max(8,Math.min(innerWidth-w-8,x+10))+'px';awEd.style.top=Math.max(8,Math.min(innerHeight-h-8,y+10))+'px';}
addEventListener('contextmenu',e=>{if(VISITOR||e.target!==cv)return;const r=cv.getBoundingClientRect(),v=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),rc=new THREE.Raycaster();rc.setFromCamera(v,camera);
  const h=rc.intersectObjects(furnRoot.children,true).find(q=>{for(let o=q.object;o;o=o.parent)if(!o.visible)return false;return true;});if(!h)return;const it=items.find(i=>i.id===h.object.userData.fid);if(!it||!AWK.has(types[it.type].kind))return;
  e.preventDefault();e.stopPropagation();AWEDT=performance.now();awEdit(it,e.clientX,e.clientY);},true);
var AWEDT=0;

// Staff only: 방문자 화면에서는 트인 가장자리에 커튼을 치고 위를 덮음, 관리자 화면에서는 빨간 점선으로 구역 표시
const staffG=new THREE.Group();scene.add(staffG);let STAFF_SG=null;
const curtTex=(()=>{const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');for(let i=0;i<256;i++){const v=Math.sin(i/256*Math.PI*16);x.fillStyle=`rgb(${Math.round(232+v*12)},${Math.round(224+v*12)},${Math.round(206+v*12)})`;x.fillRect(i,0,1,64);}const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;return t;})();
function staffBuild(){SNAPC=null;for(const it of items){const k=types[it.type]&&types[it.type].kind;if(STAFF_KEEP.has(k)||isStoreX(it.x)){const g0=objs.get(it.id);if(g0)g0.visible=!(VISITOR&&isStoreX(it.x));}else if(inStaff(it.x,it.z)){const g0=objs.get(it.id);if(g0)g0.visible=!(VISITOR&&!EXH.o);}}EXD=null;
  for(const o of staffG.children.slice()){staffG.remove(o);o.traverse(m=>{if(m.isMesh||m.isLine){m.geometry.dispose();if(m.material.map&&m.material.map!==curtTex)m.material.map.dispose();m.material.dispose();}});}STAFF_SG=null;
  const R=staffPolys();if(!R.length)return;
  const shapeOf=P=>{const sh=new THREE.Shape();P.forEach((p,i)=>i?sh.lineTo(p[0],-p[1]):sh.moveTo(p[0],-p[1]));sh.closePath();return sh;};
  
  /* v218: 방문자에게는 창고 영역을 아예 도려냄 — 경계를 따라 바닥부터 천장까지 벽을 세우고, 경계 위 파티션·가림막은 숨김 */
  {EXD=exhEdge(R);EXD2=exhEdge2(R,EXD);EXHM.inner=[];const WMm=EXWM(),BMm=EXBM(),onW=(x,z)=>x<.08||x>W-.08||z<.08||z>TL-.08;
    /* v231: 전시장 벽 두께 5cm — 바깥면은 그대로 두고 안쪽을 깎아 전시장이 넓어지게. 모서리는 비스듬히 맞물려(마이터) 튀어나온 모서리 없음 */
    const prism=(q,y0,y1,mat,cast)=>{{let a=0;for(let i=0;i<q.length;i++){const p0=q[i],p1=q[(i+1)%q.length];a+=p0[0]*(-p1[1])-p1[0]*(-p0[1]);}if(a<0)q=q.slice().reverse();}const sh=new THREE.Shape();q.forEach((p,i)=>i?sh.lineTo(p[0],-p[1]):sh.moveTo(p[0],-p[1]));sh.closePath();const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:Math.max(.001,y1-y0),bevelEnabled:false}),mat);m.rotation.x=-Math.PI/2;m.position.y=y0;m.castShadow=!!cast;m.receiveShadow=true;m.userData.exw=1;staffG.add(m);return m;};
    for(const P of R){const n=P.length;if(n<3)continue;const E=[];
      for(let e=0;e<n;e++){const[ax,az]=P[e],[bx_,bz]=P[(e+1)%n],L_=Math.hypot(bx_-ax,bz-az)||1e-9,ux=(bx_-ax)/L_,uz=(bz-az)/L_,mx=(ax+bx_)/2,mz=(az+bz)/2;let nx=uz,nz=-ux;if(inPolyS(P,mx+nx*.05,mz+nz*.05)){nx=-nx;nz=-nz;}
        const room=onW(ax,az)&&onW(bx_,bz)&&onW(mx,mz),door=!!((EXD&&EXD.P===P&&EXD.e===e)||(EXD2&&EXD2.P===P&&EXD2.e===e));E.push({ax,az,bx:bx_,bz,ux,uz,nx,nz,L:L_,room,door,inn:room?-.014:.025,out:room?0:.075});}
      /* v232: 벽 바깥에 걸린 타공판·가방이 있으면 벽 바깥면을 그 뒷면에 딱 붙임(두께 5cm 유지) */
      for(const A of E){if(A.room||A.door)continue;let best=null;for(const it of items){const k=types[it.type]&&types[it.type].kind;if(!(FLOATK.has(k)||k==='totebag')||isStoreX(it.x))continue;const dm=dimsOf(it),a=it.rot*Math.PI/180;if(Math.abs(Math.sin(a)*A.nx+Math.cos(a)*A.nz)<.95)continue;
        const t=(it.x-A.ax)*A.ux+(it.z-A.az)*A.uz;if(t<-.1||t>A.L+.1)continue;const back=(it.x-A.ax)*A.nx+(it.z-A.az)*A.nz-dm.d/2;if(back>A.out-.005&&back<A.out+.2&&(best==null||back<best))best=back;}
        if(best!=null){A.out=best;A.inn=best-.05;}}
      const X=(a,b,ka,kb,fx,fz)=>{const pax=a.ax+a.nx*ka,paz=a.az+a.nz*ka,pbx=b.ax+b.nx*kb,pbz=b.az+b.nz*kb,c=a.ux*b.uz-a.uz*b.ux;if(Math.abs(c)<1e-6)return[fx,fz];const t=((pbx-pax)*b.uz-(pbz-paz)*b.ux)/c,q=[pax+a.ux*t,paz+a.uz*t];return Math.hypot(q[0]-fx,q[1]-fz)<.6?q:[fx,fz];};
      for(let e=0;e<n;e++){const A=E[e],Pv=E[(e-1+n)%n],Nx=E[(e+1)%n];
        A.q=[X(Pv,A,Pv.inn,A.inn,A.ax+A.nx*A.inn,A.az+A.nz*A.inn),X(A,Nx,A.inn,Nx.inn,A.bx+A.nx*A.inn,A.bz+A.nz*A.inn),X(A,Nx,A.out,Nx.out,A.bx+A.nx*A.out,A.bz+A.nz*A.out),X(Pv,A,Pv.out,A.out,A.ax+A.nx*A.out,A.az+A.nz*A.out)];}
      EXHM.inner.push(E.map(A=>A.q[0]));
      for(const A of E){const[is,ie]=A.q;
        if(A.door){prism(A.q,EXDH,H-.004,WMm,true);/* v235: 문틀 양옆 — 옆 벽 끝(비스듬한 이음)과 문틀 사이 빈틈을 벽으로 메움 */const J=.03,pt=(t,k)=>[A.ax+A.ux*t+A.nx*k,A.az+A.uz*t+A.nz*k],tq=p=>(p[0]-A.ax)*A.ux+(p[1]-A.az)*A.uz;{const t=Math.max(J,tq(A.q[0])+.004,tq(A.q[3])+.004);prism([A.q[0],pt(t,A.inn),pt(t,A.out),A.q[3]],0,EXDH,WMm,true);prism([A.q[0],pt(t,A.inn),[pt(t,A.inn)[0]-A.nx*.012,pt(t,A.inn)[1]-A.nz*.012],[A.q[0][0]-A.nx*.012,A.q[0][1]-A.nz*.012]],0,.1,BMm,false);}{const t=Math.min(A.L-J,tq(A.q[1])-.004,tq(A.q[2])-.004);prism([pt(t,A.inn),A.q[1],A.q[2],pt(t,A.out)],0,EXDH,WMm,true);prism([pt(t,A.inn),A.q[1],[A.q[1][0]-A.nx*.012,A.q[1][1]-A.nz*.012],[pt(t,A.inn)[0]-A.nx*.012,pt(t,A.inn)[1]-A.nz*.012]],0,.1,BMm,false);}continue;}
        prism(A.q,0,A.room?H-.002:H-.004,WMm,!A.room);
        /* 걸레받이(흰색) */prism([is,ie,[ie[0]-A.nx*.012,ie[1]-A.nz*.012],[is[0]-A.nx*.012,is[1]-A.nz*.012]],0,.1,BMm,false);}
      if(EXH.fc){const sh=new THREE.Shape();EXHM.inner[EXHM.inner.length-1].forEach((p,i)=>i?sh.lineTo(p[0],-p[1]):sh.moveTo(p[0],-p[1]));sh.closePath();const f=new THREE.Mesh(new THREE.ShapeGeometry(sh),EXFM());f.rotation.x=-Math.PI/2;f.position.y=.0025;f.receiveShadow=true;f.userData.exf=1;staffG.add(f);}}
    for(const it of items){const k=types[it.type]&&types[it.type].kind;if(!STAFF_KEEP.has(k))continue;const g0=objs.get(it.id);if(!g0)continue;if(R.some(P=>inPolyS(P,it.x,it.z)||dPolyEdge(P,it.x,it.z)<.4)){g0.visible=false;}}
    if(VISITOR)for(const it of items)if(isStoreX(it.x)){const g0=objs.get(it.id);if(g0)g0.visible=false;}
    try{exhBuild();}catch(e){console.warn(e);}
    try{exhBuild2();}catch(e){console.warn(e);}
    try{exbBuild();}catch(e){console.warn(e);}
    try{exaBoxes();}catch(e){console.warn(e);}
    try{pipeBuild();}catch(e){}
    return;}

  // 가려 주는 것: 방 벽(현관 고정문 포함), 파티션, 패브릭 가림막
  const segs=[];for(const it of items){const k=types[it.type]&&types[it.type].kind;if(!STAFF_KEEP.has(k))continue;const a=it.rot*Math.PI/180,hw=dimsOf(it).w/2,c=Math.cos(a),sn=Math.sin(a);segs.push([it.x-hw*c,it.z+hw*sn,it.x+hw*c,it.z-hw*sn]);}
  const dSeg=(px,pz,[ax,az,bx_,bz])=>{const vx=bx_-ax,vz=bz-az,L2=vx*vx+vz*vz||1e-9,t=Math.max(0,Math.min(1,((px-ax)*vx+(pz-az)*vz)/L2));return Math.hypot(px-ax-t*vx,pz-az-t*vz);};
  const wall=(x,z)=>x<.08||x>W-.08||z<.08||(z>TL-.08&&(x<DL+DW/2-.02||x>DR+.02));
  const covered=(x,z)=>wall(x,z)||segs.some(sg=>dSeg(x,z,sg)<.3);
  const inner=(x,z,me)=>R.some((P,k)=>k!==me&&(inPolyS(P,x,z)||dPolyEdge(P,x,z)<.01));
  const runs=[];R.forEach((P,me)=>{const cx=P.reduce((a,p)=>a+p[0],0)/P.length,cz=P.reduce((a,p)=>a+p[1],0)/P.length;
    for(let e=0;e<P.length;e++){const[ax,az]=P[e],[bx_,bz]=P[(e+1)%P.length],L=Math.hypot(bx_-ax,bz-az),n=Math.max(1,Math.round(L/.05));let st=null;
      for(let i=0;i<=n;i++){const t=i/n,x=ax+(bx_-ax)*t,z=az+(bz-az)*t,gap=!covered(x,z)&&!inner(x,z,me);if(gap&&st==null)st=t;if((!gap||i===n)&&st!=null){const t1=gap?t:(i-1)/n;if((t1-st)*L>.25)runs.push({r:[ax+(bx_-ax)*st,az+(bz-az)*st,ax+(bx_-ax)*t1,az+(bz-az)*t1],P});st=null;}}}});
  const cm=new THREE.MeshStandardMaterial({map:curtTex,roughness:.95,side:THREE.DoubleSide});let best=null;
  for(const{r:[ax,az,bx_,bz],P}of runs){const L=Math.hypot(bx_-ax,bz-az),t=curtTex.clone();t.needsUpdate=true;t.repeat.set(Math.max(1,L/.6),1);const m=new THREE.Mesh(new THREE.PlaneGeometry(L,H-.04),cm.clone());m.material.map=t;
    m.position.set((ax+bx_)/2,(H-.04)/2+.02,(az+bz)/2);m.rotation.y=-Math.atan2(bz-az,bx_-ax);m.castShadow=m.receiveShadow=true;staffG.add(m);
    const rod=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,L,8),new THREE.MeshStandardMaterial({color:0x9a9c9f,metalness:.6,roughness:.35}));rod.rotation.set(0,m.rotation.y,Math.PI/2,'YXZ');rod.position.set(m.position.x,H-.03,m.position.z);staffG.add(rod);
    const mid=[(ax+bx_)/2,(az+bz)/2];let a=m.rotation.y;const tx=mid[0]+Math.sin(a)*.05,tz=mid[1]+Math.cos(a)*.05;if(inPolyS(P,tx,tz))a+=Math.PI;
    const ox=mid[0]+Math.sin(a)*.25,oz=mid[1]+Math.cos(a)*.25,hid=blockedB(mkBox({w:.3,d:.1,h:.5},ox,oz,0,1.3,'sign'),new Set());if(!hid&&(!best||L>best.L))best={L,x:mid[0],z:mid[1],a};}
  // 위에서 볼 때 덮개 (위쪽 면만 보임) + 글씨
  for(const P of R){const f=new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(P)),new THREE.MeshBasicMaterial({color:0xe9e2d2}));f.rotation.x=-Math.PI/2;f.position.y=H-.005;staffG.add(f);
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1]);}
    const cx=(x0+x1)/2,cz=(z0+z1)/2;if(inPolyS(P,cx,cz)&&Math.min(x1-x0,z1-z0)>.6){const c=document.createElement('canvas');c.width=512;c.height=160;const x=c.getContext('2d');x.fillStyle='#1f4fbf';x.font='bold 70px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('STAFF ONLY',256,58);x.font='600 36px sans-serif';x.fillStyle='#3a3e44';x.fillText('소장각 창고',256,122);
      const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const w=Math.min(1.6,Math.min(x1-x0,z1-z0)*.9),lb=new THREE.Mesh(new THREE.PlaneGeometry(w,w*160/512),new THREE.MeshBasicMaterial({map:t,transparent:true}));lb.rotation.x=-Math.PI/2;if(z1-z0>x1-x0)lb.rotation.z=Math.PI/2;lb.position.set(cx,H-.002,cz);staffG.add(lb);}}
  if(best)STAFF_SG={x:best.x+Math.sin(best.a)*.08,z:best.z+Math.cos(best.a)*.08,a:best.a};}
/* v227: 창고 → 온라인 전시 공간. 경계를 따라 벽(관리자·방문자 공통), 프린터 앞 45° 벽에 유리문 + '전시 준비중' 팻말 */
