// ---------------- 클라우드 동기화 (claude.ai 계정별) ----------------
(function(){
  const st=$('syncSt');const say=(t,c)=>{st.textContent=t;st.dataset.c=c||'';};
  let DEV=LS.get('sj1315-dev');if(!DEV){DEV=Math.random().toString(36).slice(2,10);LS.set('sj1315-dev',DEV);}
  const lt=k=>+(LS.get(k)||0);
  let ref=null,vref=null,busy=false,dirty=false,vdirty=false,timer=0,applying=false,lastSnap='',lastV='';
  const setting=()=>({sun:LS.get('sj1315-sun'),blind:LS.get('sj1315-blind'),screen:LS.get('sj1315-screen'),light:LS.get('sj1315-light'),grade:LS.get('sj1315-grade')});
  function applySet(s){if(!s)return;
    try{const v=JSON.parse(s.sun||'null');if(Array.isArray(v)){$('sunT').value=v[0];$('sunS').value=v[1]||'now';$('sunD').value=String(v[2]??180);applySun();}}catch(e){}
    try{const v=JSON.parse(s.blind||'null');if(Array.isArray(v)){$('bl').value=+v[0]||0;$('ba').value=+v[1]||0;setBlind(+v[0]||0,+v[1]||0);LS.set('sj1315-blind',s.blind);}}catch(e){}
    if(s.screen!=null&&isFinite(+s.screen)){$('scr').value=+s.screen;setDrop(+s.screen);LS.set('sj1315-screen',String(s.screen));}
    if(s.light){try{applyLights(JSON.parse(s.light));LS.set('sj1315-light',s.light);}catch(e){}}
    if(s.grade){try{LS.set('sj1315-grade',s.grade);gradeLoad();gradeApply(gradePref(),false);}catch(e){}}}
  function loadPub(d){if(!d||typeof d.snap!=='string')return;applying=true;try{load(d.snap);applySet(d.set);}catch(e){}applying=false;try{staffBuild();}catch(e){}try{if(VISITOR&&!mainOpen)warmStart();}catch(e){}}
  function loadStatic(){(window.__PUBP||fetch('layout.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null)).then(d=>{if(d&&VISITOR)loadPub(d);else if(PUBFAST&&!items.length){LAYOK=true;setItems(defaultItems());warmStart();}}).catch(()=>{if(PUBFAST&&!items.length){setItems(defaultItems());warmStart();}});}
  function applyRemote(d,quiet){const s=d.snap;if(typeof s!=='string'||s===snap())return;applying=true;
    try{pushUndo();load(s);autosave();applySet(d.set);LS.set('sj1315-auto-t',String(d.t||Date.now()));lastSnap=s;if(!quiet)toast('다른 기기에서 바꾼 배치를 불러왔어요 · 실행 취소로 되돌릴 수 있어요');}catch(e){}applying=false;}
  function applyVers(d){if(typeof d.list!=='string'||d.list===LS.get('sj1315-versions'))return;try{JSON.parse(d.list);}catch(e){return;}LS.set('sj1315-versions',d.list);LS.set('sj1315-vers-t',String(d.t||Date.now()));lastV=d.list;try{renderVers();}catch(e){}}
  async function flush(){if(!ref||busy)return;if(!dirty&&!vdirty)return;busy=true;say('☁ 저장 중…','w');
    try{if(dirty){dirty=false;const s=snap(),t=Date.now();LS.set('sj1315-auto-t',String(t));await ref.set({snap:s,t,dev:DEV,set:setting()});lastSnap=s;}
      if(vdirty&&vref){vdirty=false;const L=LS.get('sj1315-versions')||'[]';if(L.length>240000){say('☁ 동기화됨 (버전 목록은 너무 커서 이 기기에만)','w');}else{const t=Date.now();LS.set('sj1315-vers-t',String(t));await vref.set({list:L,t,dev:DEV});lastV=L;}}
      if(st.dataset.c!=='w')say('☁ 동기화됨 · '+new Date().toTimeString().slice(0,5),'ok');else if(!/너무 커서/.test(st.textContent))say('☁ 동기화됨 · '+new Date().toTimeString().slice(0,5),'ok');}
    catch(e){dirty=true;const c=e&&e.code;say(c==='quota_exceeded'||c==='resource_exhausted'?'☁ 저장 한도에 걸렸어요. 잠시 뒤 다시 시도해요':c==='revoked'||c==='not_granted'?'☁ 동기화 권한이 꺼져 있어요':'☁ 연결이 불안정해요. 다시 시도할게요','bad');}
    busy=false;if(dirty||vdirty){clearTimeout(timer);timer=setTimeout(flush,4000);}}
  function sched(v){if(applying)return;if(v)vdirty=true;else dirty=true;LS.set(v?'sj1315-vers-t':'sj1315-auto-t',String(Date.now()));if(!ref)return;clearTimeout(timer);say('☁ 바뀐 내용 저장 대기…','w');timer=setTimeout(flush,2500);}
  window.__cloudDirty=sched;
  for(const id of['sunT','sunS','sunD','bl','ba','scr','lgF','lgB','lgV'])$(id).addEventListener((id.startsWith('sun')&&id!=='sunT')||id.startsWith('lg')?'change':'input',()=>sched());
  window.addEventListener('pagehide',()=>{if(dirty||vdirty)flush();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&(dirty||vdirty))flush();});
  $('bCloudPush').onclick=()=>{if(!ref){toast('claude.ai에 로그인한 상태에서만 동기화돼요');return;}dirty=true;vdirty=true;clearTimeout(timer);flush().then(()=>toast('지금 배치를 클라우드에 올렸어요'));};
  $('bCloudPull').onclick=async()=>{if(!ref){toast('claude.ai에 로그인한 상태에서만 동기화돼요');return;}try{const g=await ref.get();if(!g.exists){toast('클라우드에 저장된 배치가 아직 없어요');return;}const d=g.data();if(d.snap===snap()){toast('이미 클라우드와 같은 배치예요');return;}applyRemote(d,true);toast('클라우드의 배치를 불러왔어요 · 실행 취소로 되돌릴 수 있어요');}catch(e){toast('불러오지 못했어요. 잠시 뒤 다시 해 주세요');}};
  (async()=>{say('☁ 연결 중…','w');let to=setTimeout(()=>say('☁ 연결이 늦어요. 이 기기에만 저장 중','bad'),10000);
    try{if(!(window.claude&&window.claude.use)){clearTimeout(to);say('','ok');loadStatic();return;}const db=await window.claude.use('db');if(!db){clearTimeout(to);say('','ok');loadStatic();return;}
      const user=await window.claude.use('user');const uid=user&&await user.id();if(!uid)throw 0;
      const isAdm=!!(user&&(((await user.isOwner())===true)||((await user.canEdit())===true)));
      const pub=db.doc('site/layout'),prv=db.doc('site/prev');let pubD=null;if(isAdm){ADMIN=true;setVisitor(false);}try{const pg=await pub.get();if(pg.exists)pubD=pg.data();}catch(e){}
      if(!isAdm){clearTimeout(to);if(pubD)loadPub(pubD);else loadStatic();say('','ok');return;}
      ADMIN=true;setVisitor(false);staffPanel();pillarPanel();if(corrMode&&camera.position.z>TL+.05&&Math.abs(camera.position.x-W/2)<.05){if(walk)setWalk(false);if(!admViewApply())setView('default');}toast('관리자 화면이에요 · 📢 게시를 눌러야 방문자 화면에 반영돼요');
      const updPub=()=>{const e=$('pubSt');if(!e)return;e.textContent=pubD?`마지막 게시 ${new Date(pubD.t||0).toLocaleString('ko-KR')} · `+(pubD.snap===stripStaff(snap())?'지금 배치와 같아요':'게시 뒤에 바뀐 내용이 있어요'):'아직 게시한 적이 없어요 · 방문자는 기본 배치를 봐요';};updPub();setInterval(()=>{if(!PREVIEW&&!$('ctl3').classList.contains('shut'))updPub();},4000);
      const doPub=async()=>{if(PREVIEW){toast('미리보기를 끝낸 뒤 게시해 주세요');return;}const nIn=el('input');nIn.type='text';nIn.maxLength=80;nIn.placeholder='무엇을 바꿨는지 한 줄 (예: 전시장 액자 3점 걸기)';nIn.style.cssText='width:100%;box-sizing:border-box;margin-top:10px;font:inherit;font-size:13px;padding:8px 10px;border:1px solid #ccc;border-radius:8px';setTimeout(()=>{try{nIn.focus();}catch(_){}},60);const c=await dialog('방문자 화면에 게시할까요?',[el('div','dlg-n','지금 관리자 화면의 배치·책·안내판 설정이 방문자 화면에 그대로 보여요. 게시할 때마다 기록이 남아(최근 20개) 「🗂 게시 기록」에서 골라 되돌릴 수 있어요.'),nIn],[{label:'게시',value:1,primary:true},{label:'취소',value:0}]);if(!c)return;
        const d={snap:stripStaff(snap()),set:setting(),t:Date.now(),by:uid};try{if(pubD)await prv.set(pubD);await pub.set(d);pubD=d;updPub();pubHist(d,nIn.value.trim());try{ghSync(d,false);}catch(_){}toast('게시했어요 · 방문자 화면에 반영돼요');}catch(e){toast('게시하지 못했어요. 잠시 뒤 다시 해 주세요');}};
      const hx=db.doc('site/hidx');async function pubHist(d,note){try{const hid='h'+d.t;await db.doc('site/'+hid).set({snap:d.snap,set:d.set,t:d.t,note:note||''});let L0=[];try{const g=await hx.get();if(g.exists)L0=g.data().list||[];}catch(_){}L0=L0.filter(x=>x&&x.id!==hid);L0.unshift({id:hid,t:d.t,note:note||''});const drop=L0.slice(20);L0=L0.slice(0,20);await hx.set({list:L0});for(const x of drop){try{const dd=db.doc('site/'+x.id);if(dd.delete)await dd.delete();}catch(_){}}}catch(_){}}
      {const bh=$('bPubHist');if(bh)bh.onclick=async()=>{try{const g=await hx.get();const list=g.exists?(g.data().list||[]):[];if(!list.length){toast('아직 게시 기록이 없어요 · 다음 게시부터 쌓여요');return;}const fmt=t=>new Date(t||0).toLocaleString('ko-KR');
        const opts=list.slice(0,12).map((x,i)=>({label:fmt(x.t)+' · '+(x.note||'(메모 없음)'),value:x.id,primary:i===0}));opts.push({label:'취소',value:0});
        const id=await dialog('어느 게시본을 볼까요?',[el('div','dlg-n','게시할 때마다 남긴 기록이에요 (최근 20개). 고르면 관리자 화면으로 불러오거나 방문자 화면에 다시 게시할 수 있어요.')],opts);if(!id)return;
        const dg=await db.doc('site/'+id).get();if(!dg.exists){toast('그 기록을 찾지 못했어요');return;}const D=dg.data();
        const c=await dialog('이 게시본을 어떻게 할까요?',[el('div','dlg-n',fmt(D.t)+' · '+(D.note||'(메모 없음)'))],[{label:'관리자 화면으로 불러오기',value:'load',primary:true},{label:'방문자 화면에 다시 게시',value:'pub'},{label:'취소',value:0}]);if(!c)return;
        if(c==='load'){applyRemote({snap:D.snap,set:D.set,t:D.t},true);dirty=true;flush();toast('그 게시본을 관리자 화면으로 불러왔어요 · Ctrl+Z로 되돌릴 수 있어요');}
        else{const d={snap:D.snap,set:D.set,t:Date.now(),by:uid};if(pubD)await prv.set(pubD);await pub.set(d);pubD=d;updPub();pubHist(d,'다시 게시: '+(D.note||fmt(D.t)));toast('그 게시본을 방문자 화면에 다시 게시했어요');}}catch(e){toast('게시 기록을 열지 못했어요');}};}
      /* v243: 홈페이지(깃허브) 반영 — 이 화면에서 바로 못 보내면, 반영 페이지(sync.html)를 새 탭으로 열어 대신 보냄 */
      async function ghSync(d,ask){const k=adKey();if(!k){toast('관리 열쇠가 없어 홈페이지로 보내지 못했어요');return;}let ok=false;
        try{const r=await fetch(GB_API,{method:'POST',body:JSON.stringify({a:'layout',k,snap:d.snap,set:d.set,t:d.t})});const j=await r.json();ok=!!(j&&j.ok);}catch(_){}
        if(ok){toast('홈페이지에도 같은 배치를 보냈어요');return;}
        try{const raw=new TextEncoder().encode(JSON.stringify({k,snap:d.snap,set:d.set,t:d.t}));const cs=new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'));const buf=new Uint8Array(await new Response(cs).arrayBuffer());let b='';for(let i=0;i<buf.length;i+=8192)b+=String.fromCharCode.apply(null,buf.subarray(i,i+8192));
          const u='https://sojanggak.github.io/sync.html#'+btoa(b).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
          const c=await dialog('홈페이지에도 반영할까요?',[el('div','dlg-n','이 화면에서는 홈페이지(sojanggak.github.io)로 바로 보낼 수 없어요. 버튼을 누르면 새 탭에서 반영 페이지가 열려 자동으로 보내고 결과를 알려 줘요. (반영 즉시 홈페이지에 보여요)')],[{label:'🌐 홈페이지에 반영',value:1,primary:true},{label:'나중에',value:0}]);if(c)openUrl(u);}catch(e){toast('홈페이지 반영 링크를 만들지 못했어요');}}
      {const bs=$('bPubSync');if(bs)bs.onclick=()=>{if(!pubD){toast('아직 게시본이 없어요');return;}ghSync(pubD,true);};}
      $('bPub').onclick=doPub;$('bPub2').onclick=doPub;
      $('bPubBack').onclick=async()=>{try{const g2=await prv.get();if(!g2.exists){toast('되돌릴 이전 게시본이 없어요');return;}const c=await dialog('이전 게시본으로 되돌릴까요?',[el('div','dlg-n',`방문자 화면이 ${new Date(g2.data().t||0).toLocaleString('ko-KR')}에 게시한 배치로 돌아가요. 관리자 화면의 지금 배치는 그대로예요.`)],[{label:'되돌리기',value:1,primary:true},{label:'취소',value:0}]);if(!c)return;const old=g2.data();await prv.set(pubD);await pub.set(old);pubD=old;updPub();toast('이전 게시본으로 되돌렸어요');
        const c2=await dialog('관리자 화면에도 이 배치를 불러올까요?',[el('div','dlg-n','지금 편집 중인 배치를 되돌린 게시본으로 바꿔요. 실행 취소(Ctrl+Z)로 다시 돌아올 수 있어요.')],[{label:'불러오기',value:1,primary:true},{label:'그대로 두기',value:0}]);
        if(c2){applyRemote(old,true);dirty=true;flush();toast('관리자 화면에도 되돌린 배치를 불러왔어요');}}catch(e){toast('되돌리지 못했어요');}};
      $('bPubLoad').onclick=async()=>{try{const[a1,a2]=await Promise.all([pub.get(),prv.get()]);const opts=[];const fmt=d=>new Date(d.t||0).toLocaleString('ko-KR');
        if(a1.exists)opts.push({label:'지금 게시본 · '+fmt(a1.data()),value:'pub'});if(a2.exists)opts.push({label:'이전 게시본 · '+fmt(a2.data()),value:'prv'});opts.push({label:'12월 11일 밤 10:52 게시본',value:'old',primary:true});if(!opts.length){toast('불러올 게시본이 없어요');return;}opts.push({label:'취소',value:0});
        const c=await dialog('어느 배치를 관리자 화면으로 불러올까요?',[el('div','dlg-n','고른 배치로 편집 화면을 바꾸고 클라우드에도 저장해요. 실행 취소(Ctrl+Z)로 돌아올 수 있어요. 방문자 화면은 바뀌지 않아요.')],opts);if(!c)return;
        let d;if(c==='old'){const j=await(await fetch('layout-1211.json',{cache:'no-store'})).json();d={snap:JSON.stringify(j.snap),set:j.set,t:j.t};}else d=(c==='pub'?a1:a2).data();
        /* 게시본에는 가림 구역 물건이 빠져 있으니 지금 배치의 가림 구역 물건은 그대로 남김 */try{const o=JSON.parse(d.snap),keep=('exh' in o)?[]:items.filter(it=>inStaff&&inStaff(it.x,it.z));if(keep.length){const cur=JSON.parse(snap()).items.filter(r=>keep.some(k=>k.uid===r.uid));const used=new Set(o.items.map(i=>i.uid));for(const r of cur){if(o.items.some(b=>b.type===r.type&&Math.abs(b.x-r.x)<.06&&Math.abs(b.z-r.z)<.06))continue;const q={...r};if(used.has(q.uid))delete q.uid;o.items.push(q);}d={...d,snap:JSON.stringify(o)};}}catch(_){}
        applyRemote(d,true);dirty=true;flush();toast(fmt(d)+' 배치를 불러왔어요');}catch(e){toast('불러오지 못했어요');}};
      $('bPubJson').onclick=()=>{const d=pubD||{snap:snap(),set:setting(),t:Date.now()};const txt=JSON.stringify({snap:d.snap,set:d.set,t:d.t});const cp=()=>(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>toast('클립보드에 복사했어요 · layout.json 파일로 저장해 주세요'),()=>toast('내보내지 못했어요'));(async()=>{let dl=null;try{dl=await window.claude.use('downloads');}catch(e){}if(!dl){cp();return;}try{await dl.save({filename:'layout.json',data:txt});toast(pubD?'게시본을 layout.json으로 내려받았어요':'아직 게시본이 없어 지금 배치를 내려받았어요');}catch(e){cp();}})();};
      let draft=null,lock0=true;const togglePrev=()=>{if(!PREVIEW){draft=snap();lock0=locked;PREVIEW=true;setVisitor(true);$('vbar').hidden=false;if(mainOpen)toggleMain();mainT=0;visitorStart();applying=true;try{load(pubD?pubD.snap:stripStaff(draft));}catch(e){}applying=false;staffBuild();if(!pubD)toast('아직 게시본이 없어 지금 배치를 게시한다고 가정하고 보여줘요');}
        else{applying=true;try{load(draft);}catch(e){}applying=false;PREVIEW=false;setVisitor(false);staffBuild();setLock(lock0);$('vbar').hidden=true;updPub();}};
      $('bVis').onclick=togglePrev;$('bVis2').onclick=togglePrev;$('bVisX').onclick=togglePrev;
      const r=db.doc('data/users/'+uid+'/layout'),vr=db.doc('data/users/'+uid+'/versions');try{db.doc('data/users/'+uid+'/adminkey').get().then(k=>{if(k&&k.exists){const v=k.data();if(v&&v.k)ADK=v.k;}}).catch(()=>{});}catch(_){}
      const [g,vg]=await Promise.all([r.get(),vr.get()]);clearTimeout(to);
      if(g.exists){const d=g.data();if(d.snap===snap())lastSnap=d.snap;else if(!lt('sj1315-auto-t')){say('☁ 어느 배치를 쓸지 골라 주세요','w');let n=0;try{n=JSON.parse(d.snap).items.length;}catch(e){}
          const c=await dialog('클라우드에 다른 배치가 있어요',[el('div','dlg-n',`이 기기에 있는 배치(가구 ${items.length}개)와 클라우드에 저장된 배치(가구 ${n}개, ${new Date(d.t||0).toLocaleString('ko-KR')})가 달라요. 어느 쪽으로 맞출까요? 고르지 않은 쪽은 실행 취소로만 되돌릴 수 있어요.`)],[{label:'클라우드 배치 불러오기',value:'pull',primary:true},{label:'이 기기 배치를 클라우드에 올리기',value:'push'}]);
          if(c==='push')dirty=true;else if(c==='pull'){applyRemote(d,true);toast('클라우드의 배치를 불러왔어요');}}
        else if((d.t||0)>lt('sj1315-auto-t')){applyRemote(d,true);toast('다른 기기에서 저장한 최신 배치를 불러왔어요');}else dirty=true;}else dirty=true;
      if(vg.exists){const d=vg.data();let C=[];try{C=JSON.parse(d.list);}catch(e){}const M=new Map();for(const v of C)M.set(v.id,v);for(const v of getVers())if(!M.has(v.id))M.set(v.id,v);const L=JSON.stringify([...M.values()].sort((a,b)=>a.id-b.id));applyVers({list:L,t:d.t});if(L!==d.list)vdirty=true;}else if(getVers().length)vdirty=true;
      ref=r;vref=vr;say('☁ 동기화됨','ok');if(dirty||vdirty)flush();
      if((matchMedia('(pointer:coarse)').matches||innerWidth<760)&&!PREVIEW){try{togglePrev();toast('모바일에서는 잠긴 방문자 화면으로 열려요 · 위 파란 막대에서 관리자 화면으로 돌아갈 수 있어요');}catch(e){}}
      r.onSnapshot(s=>{if(!s.exists||(s.metadata&&s.metadata.hasPendingWrites))return;const d=s.data();if(d.dev===DEV||d.snap===lastSnap)return;if(dirty||VISITOR){return;}lastSnap=d.snap;applyRemote(d);say('☁ 동기화됨 · '+new Date().toTimeString().slice(0,5),'ok');},e=>say('☁ 실시간 연결이 끊겼어요. 다시 열면 맞춰져요','bad'));
      vr.onSnapshot(s=>{if(!s.exists||(s.metadata&&s.metadata.hasPendingWrites))return;const d=s.data();if(d.dev===DEV||d.list===lastV||vdirty)return;applyVers(d);},()=>{});
    }catch(e){clearTimeout(to);say('☁ 동기화를 쓸 수 없어요','bad');if(VISITOR)loadStatic();}})();
})();
