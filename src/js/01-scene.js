
var LANG='ko';const L=(ko,en)=>LANG==='en'?en:ko; // 방문자가 OPEN에서 고른 언어
/* v271: 관리자가 한글로 적은 글(링크창·게시판·웹툰·상 이름 등)을 영어 화면에서 영어로 — '한글 | English'로 적으면 그대로 쓰고, 아니면 아래 사전·규칙으로 옮김 */
const TR_EN={'투어 신청 바로가기':'Apply for the tour','신청 바로가기':'Apply now','신청하기':'Apply','소장각 인스타그램':'Sojanggak Instagram','Studio2b 인스타그램':'Studio2b Instagram','구매하기':'Buy','예약하기':'Book now','링크':'Link','새 링크':'New link','자세히':'More',
 '미얀마 8요일력 · 2022 한국에서 가장 아름다운 책':'Myanmar 8 Days · Most Beautiful Books in Korea 2022','크메르 문자 기행 · 한국타이포그라피학회 최우수작품상':'A Journey through Khmer Script · Korean Society of Typography Best Work Award','크메르 문자 기행 · 제3회 인스퍼어워드 골든페이퍼상':'A Journey through Khmer Script · 3rd Insper Awards Golden Paper',
 '소장각 가상 사무실을 열었어요':'The Sojanggak virtual office is open','온라인 소장각 오픈!':'Online Sojanggak is open!','공간을 둘러보고 방명록에 흔적을 남겨 주세요.':'Look around and leave a note in the guestbook.','공간을 둘러보고 입구 옆 방명록에 흔적을 남겨 주세요.':'Look around and leave a note in the guestbook by the entrance.',
 '다음 책 소식':'Next book','아이맥 화면의 Coming Soon에서 미리 볼 수 있어요.':'Preview it under “Coming Soon” on the iMac screen.','아이맥 화면의 "Coming Soon"에서 미리 볼 수 있어요.':'Preview it under “Coming Soon” on the iMac screen.',
 '북페어 · 강연 · 워크숍':'Book fairs · Talks · Workshops','새 소식이 생기면 이 게시판에 붙여 둘게요.':'New updates will be pinned on this board.','비플랫폼 <북디자인 AtoZ> 워크숍':'B-Platform <Book Design A to Z> Workshop','북디자인을 6주 동안 집중적으로 배워봐요!':'Six weeks of intensive book design!',
 '별을 품은 소드마스터':'The Swordmaster Who Holds the Stars','상남자':'Real Man','애늙은이':'Old Soul','잔불의 기사':'Knight of the Embers',
 '가슴 벅찬 문장과 성장하는 주인공의 정통 왕도 판타지':'Classic heroic fantasy — stirring lines and a hero who keeps growing','제목 말고는 깔 게 없는 최고의 드라마':'The best drama — nothing to knock but the title','외쳐 환댕!':'Shout it, Hwandaeng!','다시 외쳐, 환댕!!':'Shout it again, Hwandaeng!!',
 '판타지':'Fantasy','로맨스':'Romance','로맨스판타지':'Romance fantasy','액션':'Action','학원':'School','일상':'Slice of life','드라마':'Drama','스릴러':'Thriller','개그':'Comedy','무협':'Martial arts','스포츠':'Sports','감성':'Emotional','공포':'Horror','작품':'Artwork','상':'Award'};
const TR_RX=[[/인스타그램/g,'Instagram'],[/스마트스토어/g,'Smart Store'],[/유튜브/g,'YouTube'],[/구매하기|구매/g,'Buy'],[/예약하기|예약/g,'Book'],[/신청 바로가기|신청하기/g,'Apply'],[/바로가기/g,'Go'],[/보러 가기|보기/g,'View'],[/온라인 소장각/g,'Online Sojanggak'],[/소장각/g,'Sojanggak'],[/투어/g,'Tour'],[/워크숍/g,'Workshop'],[/강연/g,'Talk'],[/전시/g,'Exhibition'],[/북페어/g,'Book fair']];
function tr(s){s=String(s==null?'':s);const i=s.indexOf(' | ');if(i>=0)return LANG==='en'?s.slice(i+3):s.slice(0,i);if(LANG!=='en'||!/[가-힣]/.test(s))return s;const k=s.trim();if(TR_EN[k])return TR_EN[k];let r=k;for(const[a,b]of TR_RX)r=r.replace(a,b);return r;}
var BUBSC={feed:1,mus:1}; // 밥주기·음악 말풍선 크기
var WALKPREF=false; /* v242: 방문자가 걷기 모드를 켜 두었는지 (창을 닫으면 다시 걷기로) */var OPENP=null;var CAMHOLD=false;var EXH={o:false,door:false,t:0,w:0},EXD=null; // 복도 OPEN 안내판 위치 {x,z,y,r} (null = 현관문 위 기본 자리)
var STAFF_DEF=[[[0,7.85],[1.8,7.85],[2.3,8.4],[2.25,11.45],[1.6,12.05],[1.6,12.45],[0.1,12.45]]];var STAFF=STAFF_DEF; // 방문자에게 안 보이는 곳: 다각형 여러 개 [[x,z],...](m). 방문자 화면에서는 이 안의 가구를 빼고 커튼·간판으로 가림

{
if (!window.THREE || !THREE.OrbitControls) { document.getElementById('err').hidden = false; }
else main();

function main(){
// ---------------- 치수 (m) ----------------
// 2026-11-27 실측: 폭 45×8+34=394 / 베란다 바닥 45×2+38=128 / 내창 샤시 15 / 내실 42+45×23+18=1095 / 베란다 층고 350
const W=3.94, PT=.075, ZMIN=.07, BL=ZMIN+1.28+PT, TL=BL+PT+10.95, H=2.7, HB=3.5;
let PW=0.6, PD=0.2, PZ=TL-.46-.6-2.63-PW/2;const RECESS=0, PILLAR0={z:PZ,w:PW,d:PD}; // 내실 중간 기둥 (너비 60, 깊이 20): 배전반 왼쪽 끝에서 창 쪽으로 타일 약 5.85장(263cm)
const DW=1.8, DH=2.1, DL=W/2-DW/2, DR=W/2+DW/2;       // 현관문 (안에서 볼 때 왼쪽=+x 문짝에 도어락, 바깥으로 열림)
const PX2=2.65, PXR=W-.35, PDW=PXR-PX2, TR=2.1, PX1=PX2/2;     // 내창: 왼쪽 벽~문 265, 문, 문~오른쪽 벽 35(벽)
const SINK_Z=TL-3.25, PIPE=.03;                       // 수도 구멍: 현관 벽에서 325 / 왼쪽 벽 밑 수도 라인 두께 3
const $=id=>document.getElementById(id);

// ---------------- 렌더러 ----------------
const cv=$('c');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});
const MOBV=matchMedia('(pointer:coarse)').matches||/[?&]mob=1/.test(location.search);const FEWL=true;/* v263: 스탠드·레일 조명은 빛 번짐(glow)으로만 표현하고 실제 광원은 천장 두 개+해·창만 남김(끊김 개선) */renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.shadowMap.enabled=!MOBV;var LITE=false;try{LITE=localStorage.getItem('sj-lite')==='1';}catch(_){}if(LITE){renderer.setPixelRatio(1);renderer.shadowMap.enabled=false;}renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x808080);
const camera=new THREE.PerspectiveCamera(55,1,0.02,200);
let controls=null;

const M=o=>new THREE.MeshStandardMaterial(o);
// 같은 크기 상자 모양·같은 설정 재질은 한 번만 만들어 함께 씀(그래픽 메모리·로딩 절약, 모양은 그대로)
const _BG=new Map();function boxG(w,h,d){const k=Math.round(w*1e5)+'|'+Math.round(h*1e5)+'|'+Math.round(d*1e5);let g=_BG.get(k);if(!g){g=new THREE.BoxGeometry(w,h,d);_BG.set(k,g);}return g;}
const _MC=new Map();function MB(o){if(!o)return new THREE.MeshStandardMaterial();for(const v of Object.values(o))if(v&&typeof v==='object'&&!v.isColor)return new THREE.MeshStandardMaterial(o);const k=JSON.stringify(o,(kk,v)=>v&&v.isColor?'#'+v.getHexString():v);let m=_MC.get(k);if(!m){m=new THREE.MeshStandardMaterial(o);_MC.set(k,m);}return m;}
/* v249: GPU instancing — 한 부모 안에 같은 모양·같은 재질 조각이 여러 개면 한 번에 그리기 (키보드 자판, 블라인드 날개, 수납장 손잡이 등) */
const INST_SKIP=new Set(['congkak']);function instify(root,min){min=min||6;let saved=0;const walk=p=>{for(const c of p.children.slice())if(c.children.length)walk(c);const G=new Map();
  for(const c of p.children){if(!c.isMesh||c.isInstancedMesh||c.isSkinnedMesh||c.children.length||Array.isArray(c.material)||!c.material||c.name||!c.visible||c.raycast!==THREE.Mesh.prototype.raycast||c.onBeforeRender!==THREE.Object3D.prototype.onBeforeRender||c.morphTargetInfluences)continue;if(Object.keys(c.userData).some(k=>k!=='fid'))continue;
    const k=c.geometry.uuid+'|'+c.material.uuid+'|'+c.castShadow+'|'+c.receiveShadow+'|'+c.renderOrder;if(!G.has(k))G.set(k,[]);G.get(k).push(c);}
  for(const L of G.values()){if(L.length<min)continue;const c0=L[0],im=new THREE.InstancedMesh(c0.geometry,c0.material,L.length);L.forEach((c,i)=>{c.updateMatrix();im.setMatrixAt(i,c.matrix);});im.instanceMatrix.needsUpdate=true;im.castShadow=c0.castShadow;im.receiveShadow=c0.receiveShadow;im.renderOrder=c0.renderOrder;im.frustumCulled=false;if(c0.userData.fid!=null)im.userData.fid=c0.userData.fid;im.userData.inst=L.length;p.remove(...L);p.add(im);saved+=L.length-1;}};
  try{walk(root);}catch(e){console.warn('instify',e);}return saved;}
function bx(w,h,d,mat,x,y,z,par,cast){const m=new THREE.Mesh(boxG(w,h,d),mat);m.position.set(x,y,z);m.castShadow=!!cast;m.receiveShadow=true;par.add(m);return m;}
function tex(draw,size){const c=document.createElement('canvas');c.width=c.height=size||256;draw(c.getContext('2d'),c.width);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;}

const _ptH={};function postTexH(h){const k=Math.round(h*1000);if(_ptH[k])return _ptH[k];const t=tex((g2,s2)=>{g2.fillStyle='#ffffff';g2.fillRect(0,0,s2,s2);g2.fillStyle='#55585c';g2.fillRect(s2*.4,s2*.2,s2*.2,s2*.55);},32);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,Math.max(1,Math.round(h/.025)));return _ptH[k]=t;}
let _pgt=null;function postGrooveTex(){if(_pgt)return _pgt;_pgt=tex((g2,s2)=>{g2.fillStyle='#ffffff';g2.fillRect(0,0,s2,s2);g2.fillStyle='#b9bcbf';g2.fillRect(s2*.44,0,s2*.12,s2);},32);return _pgt;}
let _pt=null;function postTex(){if(_pt)return _pt;_pt=tex((g2,s2)=>{g2.fillStyle='#ffffff';g2.fillRect(0,0,s2,s2);g2.fillStyle='#55585c';for(let y=4;y<s2;y+=16)g2.fillRect(s2*.42,y,s2*.16,9);},64);_pt.repeat.set(1,45);return _pt;}
let _st=null;function stripeTex(){if(_st)return _st;_st=tex((g2,s2)=>{g2.fillStyle='#e8dcc4';g2.fillRect(0,0,s2,s2);g2.fillStyle='#4a2f24';for(let x=0;x<s2;x+=48)g2.fillRect(x,0,18,s2);g2.fillStyle='#c9b48f';for(let y=10;y<s2;y+=40)for(let x=26;x<s2;x+=48)g2.fillRect(x,y,6,10);},256);_st.repeat.set(2,2);return _st;}
let _ct=null;function clothTex(){if(_ct)return _ct;_ct=tex((g2,s2)=>{g2.fillStyle='#ece8df';g2.fillRect(0,0,s2,s2);g2.fillStyle='#4b2a4a';for(const y of[s2*.12,s2*.62])for(let x=6;x<s2;x+=22){g2.fillRect(x,y,4,26);g2.fillRect(x-4,y+8,12,4);}g2.fillStyle='#2b3f8f';g2.fillRect(0,s2*.42,s2,10);},256);_ct.wrapS=_ct.wrapT=THREE.ClampToEdgeWrapping;return _ct;}
const _lq={};function lacquerTex(top){const k=top?'t':'s';if(_lq[k])return _lq[k];const c=document.createElement('canvas');c.width=512;c.height=top?384:256;const g2=c.getContext('2d'),W2=c.width,H2=c.height;
  g2.fillStyle='#7b2a1e';g2.fillRect(0,0,W2,H2);g2.strokeStyle='#d47552';g2.lineWidth=4;for(const m of[10,22])g2.strokeRect(m,m,W2-2*m,H2-2*m);
  g2.fillStyle='rgba(212,117,82,.35)';for(let i=0;i<500;i++)g2.fillRect(30+Math.random()*(W2-60),30+Math.random()*(H2-60),2,2);
  const heart=(x,y,sz)=>{g2.beginPath();g2.moveTo(x,y+sz*.35);g2.bezierCurveTo(x-sz*.9,y-sz*.25,x-sz*.4,y-sz*.85,x,y-sz*.35);g2.bezierCurveTo(x+sz*.4,y-sz*.85,x+sz*.9,y-sz*.25,x,y+sz*.35);g2.closePath();g2.fillStyle='#141010';g2.fill();g2.strokeStyle='#d47552';g2.lineWidth=3;g2.stroke();g2.fillStyle='#d47552';g2.fillRect(x-6,y-14,12,14);};
  if(top){for(let r=0;r<2;r++)for(let i=0;i<4;i++)heart(80+i*117,120+r*150,70);}else{for(let i=0;i<4;i++)heart(70+i*124,135,60);}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=renderer.capabilities.getMaxAnisotropy();_lq[k]=t;return t;}
function seg(x1,y1,z1,x2,y2,z2,tw,td,mat,par){const dy=y2-y1,dz=z2-z1,L=Math.hypot(dy,dz);const m=bx(tw,L,td,mat,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,par,true);m.rotation.x=Math.atan2(dz,dy);return m;}
// 타공판 무늬: 25mm 간격 구멍
let _pc=null;function perfTex(pw,ph){if(!_pc){_pc=document.createElement('canvas');_pc.width=_pc.height=32;const g2=_pc.getContext('2d');g2.fillStyle='#ffffff';g2.fillRect(0,0,32,32);g2.fillStyle='#5f5a52';g2.beginPath();g2.arc(16,16,4.2,0,Math.PI*2);g2.fill();}
  const t=new THREE.CanvasTexture(_pc);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=renderer.capabilities.getMaxAnisotropy();t.repeat.set(Math.max(1,Math.round(pw/.025)),Math.max(1,Math.round(ph/.025)));return t;}
/* v250: 은은한 질감 — 코드로 그린 텍스처(내려받는 파일 없음). 휴대폰은 작게, 가볍게 보기에서는 무늬만 */
const TXS=MOBV?256:512;function rng(seed){let x=seed>>>0||1;return()=>((x=(x*1664525+1013904223)>>>0)/4294967296);}
const wallMat=M({color:0xf3f3f0,roughness:.95}); /* 벽은 면마다 늘어나 줄무늬처럼 보여 무늬 없이 유지 */
const baseMat=M({color:0x3a3d40,roughness:.7});
const frameOut=M({color:0x8d9399,roughness:.45,metalness:.35});
const frameIn=M({color:0xbcc0c4,roughness:.35,metalness:.45});
const glassMat=M({color:0xd2e9f2,transparent:true,opacity:.2,roughness:.05,depthWrite:false});
const doorMat=M({color:0x3b3e42,roughness:.55,metalness:.2});
const steel=M({color:0xb5b8bb,roughness:.3,metalness:.7});
const darkGray=M({color:0x6f7276,roughness:.5,metalness:.3});
function pane(x0,x1,y0,y1,z,par){const m=bx(x1-x0,y1-y0,.01,glassMat,(x0+x1)/2,(y0+y1)/2,z,par);m.receiveShadow=false;m.renderOrder=2;return m;}

// ---------------- 바닥 ----------------
const floorTex=tex((g,s)=>{const r=rng(11);g.fillStyle='#d3cdc0';g.fillRect(0,0,s,s);
  /* 돌 타일의 아주 옅은 얼룩(큰 반점) + 잔 알갱이 */for(let i=0;i<26;i++){const x=r()*s,y=r()*s,rr=s*(.06+r()*.16),gr=g.createRadialGradient(x,y,0,x,y,rr);const c=r()<.5?'150,140,122':'228,222,210';gr.addColorStop(0,`rgba(${c},${.05+r()*.05})`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(0,0,s,s);}
  for(let i=0;i<s*s/90;i++){g.fillStyle=r()<.6?`rgba(120,110,95,${r()*.09})`:`rgba(250,246,238,${r()*.12})`;const z=s/256;g.fillRect(r()*s,r()*s,z*(1+r()),z*(1+r()));}
  const gw=Math.max(2,s/170);g.fillStyle='#ada697';g.fillRect(0,0,s,gw);g.fillRect(0,0,gw,s);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,gw,s,1);g.fillRect(gw,0,1,s);},TXS);
/* 광택 차이: 타일 면은 살짝 반들, 줄눈은 거칠게 (가볍게 보기·휴대폰에서는 생략) */
const floorRough=(MOBV||LITE)?null:(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=rng(23);g.fillStyle='rgb(150,150,150)';g.fillRect(0,0,256,256);for(let i=0;i<40;i++){const x=r()*256,y=r()*256,rr=20+r()*60,gr=g.createRadialGradient(x,y,0,x,y,rr),v=r()<.5?120:185;gr.addColorStop(0,`rgba(${v},${v},${v},.5)`);gr.addColorStop(1,`rgba(${v},${v},${v},0)`);g.fillStyle=gr;g.fillRect(0,0,256,256);}g.fillStyle='rgb(245,245,245)';g.fillRect(0,0,256,3);g.fillRect(0,0,3,256);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;})();
floorTex.repeat.set(W/.45,TL/.45);if(floorRough)floorRough.repeat.copy(floorTex.repeat);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(W,TL),M(Object.assign({map:floorTex,roughness:floorRough?.9:.62,metalness:0},floorRough?{roughnessMap:floorRough}:{})));
floor.rotation.x=-Math.PI/2;floor.position.set(W/2,0,TL/2);floor.receiveShadow=true;scene.add(floor);

// ---------------- 보관 공간 (왼쪽 벽 바깥) ----------------
const ST={x0:-4.3,x1:-.8,z0:.3,z1:12.55},STMID=(ST.x1+0)/2,NEED=ST; // '배치 필요' 구역은 없앰(보관 공간과 같은 범위로 취급) // 중심 x가 STMID보다 작으면 보관 공간
const isStoreX=x=>x<STMID;
var STOREON=false;const storeG=new THREE.Group();scene.add(storeG);storeG.visible=false;
{const scene=storeG;const sw=ST.x1-ST.x0,sl=ST.z1-ST.z0,stTex=tex((g,s)=>{g.fillStyle='#c9d6cf';g.fillRect(0,0,s,s);g.fillStyle='#b3c3ba';g.fillRect(0,0,s,3);g.fillRect(0,0,3,s);});stTex.repeat.set(sw/.5,sl/.5);
  const sf=new THREE.Mesh(new THREE.PlaneGeometry(sw,sl),M({map:stTex,roughness:.9}));sf.rotation.x=-Math.PI/2;sf.position.set((ST.x0+ST.x1)/2,-.002,(ST.z0+ST.z1)/2);sf.receiveShadow=true;scene.add(sf);
  const pts=[[ST.x0,ST.z0],[ST.x1,ST.z0],[ST.x1,ST.z1],[ST.x0,ST.z1],[ST.x0,ST.z0]].map(([x,z])=>new THREE.Vector3(x,.004,z));scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x4f7a66})));
  const lc=document.createElement('canvas');lc.width=1024;lc.height=256;const lg=lc.getContext('2d');lg.fillStyle='rgba(79,122,102,.85)';lg.font='bold 120px sans-serif';lg.textAlign='center';lg.textBaseline='middle';lg.fillText('보관 공간',512,128);
  const lt=new THREE.CanvasTexture(lc),lm=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.6),new THREE.MeshBasicMaterial({map:lt,transparent:true,depthWrite:false}));lm.rotation.set(-Math.PI/2,0,-Math.PI/2);lm.position.set(ST.x1-.45,.006,(ST.z0+ST.z1)/2);scene.add(lm);}
// ---------------- 천장 ----------------
const ceilG=new THREE.Group(),ceilFix=new THREE.Group();scene.add(ceilG);ceilG.add(ceilFix);
const ceilTex=tex((g,s)=>{g.fillStyle='#f4f4f2';g.fillRect(0,0,s,s);g.fillStyle='rgba(95,95,95,.35)';for(let i=0;i<520;i++)g.fillRect(Math.random()*s,Math.random()*s,Math.random()*3+1,1.2);g.fillStyle='#d4d4d0';g.fillRect(0,0,s,2);g.fillRect(0,0,2,s);});
ceilTex.repeat.set(W/.6,(TL-BL)/.6);
const ceilMat=M({map:ceilTex,roughness:.95,transparent:true,opacity:1,side:THREE.DoubleSide});
const ceil=new THREE.Mesh(new THREE.PlaneGeometry(W,TL-BL),ceilMat);ceil.rotation.x=Math.PI/2;ceil.position.set(W/2,H,(TL+BL)/2);ceilG.add(ceil);
// 베란다 천장 (층고 350) + 덕트 2줄
{const bc=new THREE.Mesh(new THREE.PlaneGeometry(W,BL),ceilMat);bc.rotation.x=Math.PI/2;bc.position.set(W/2,HB,BL/2);ceilG.add(bc);
  const dm=M({color:0xd9dcdf,metalness:.5,roughness:.45});for(const[x,l]of[[W*.33,BL-PT-.25],[W*.7,BL-PT-.45]]){const d=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,l,20),dm);d.rotation.x=Math.PI/2;d.position.set(x,HB-.28,BL-PT-l/2);ceilFix.add(d);}}
// 조명 3구역: 내실 앞(창 쪽)·내실 뒤(현관 쪽)·베란다 — 따로 켜고 끔
const LIGHTS={f:{mat:M({color:0xffffff,emissive:0xffffff,emissiveIntensity:.9}),pl:[]},b:{mat:M({color:0xffffff,emissive:0xffffff,emissiveIntensity:.9}),pl:[]},v:{mat:M({color:0xffffff,emissive:0xffffff,emissiveIntensity:.9}),pl:[]}};
const LMID=(BL+TL)/2;
for(const z of[2.8,6.4,7.9,11.3]){const L=LIGHTS[z<LMID?'f':'b'];/* v263: 가방 위 벽과 천장이 만나는 곳(11.3)의 형광등 판은 없애고 빛은 그대로 */if(z!==11.3)bx(.32,.02,1.2,L.mat,W/2,H-.011,z,ceilFix);/* v263: 천장 점광원은 앞·뒤 하나씩만, 세기를 조금 올려 밝기 유지 */if(z===2.8){const pl=new THREE.PointLight(0xffffff,.5,10,2);pl.position.set(W/2,H-.15,4.6);ceilFix.add(pl);L.pl.push(pl);}else if(z===11.3){const pl=new THREE.PointLight(0xffffff,.46,9,2);pl.position.set(Math.min(W-.5,3.1),H-.15,9.6);ceilFix.add(pl);L.pl.push(pl);}}
{const L=LIGHTS.v;bx(1.2,.02,.32,L.mat,W/2,HB-.011,BL/2,ceilFix);const pl=new THREE.PointLight(0xffffff,.3,6,2);pl.position.set(W/2,HB-.2,BL/2);ceilFix.add(pl);L.pl.push(pl);}
let TODPL=1;var CEILL={k:1,ct:0,night:false};try{const a=+localStorage.getItem('sj-ceilk'),b=+localStorage.getItem('sj-ceilt');if(a)CEILL.k=Math.max(.3,Math.min(3,a/100));if([0,1,2].includes(b))CEILL.ct=b;}catch(_){}
const CEILCT=[[0xffffff,0xffffff],[0xfff0da,0xffe6c4],[0xffd49a,0xffc27a]];
function setLight(k,on){const L=LIGHTS[k];L.on=on;const nt=CEILL.night,kk=CEILL.k,C=CEILCT[CEILL.ct]||CEILCT[0];L.mat.emissiveIntensity=on?.9*Math.min(1.5,.55+.45*kk):0;L.mat.color.setHex(on?0xffffff:0xc9c9c6);L.mat.emissive.setHex(C[0]);for(const p of L.pl){p.intensity=on?.3*TODPL*kk:0;p.color.setHex(C[1]);}}
for(const z of[4.5,9.5]){bx(.9,.04,.9,M({color:0xeeeeec,roughness:.6}),W/2,H-.02,z,ceilFix);bx(.6,.045,.06,M({color:0x9a9c9e}),W/2,H-.02,z-.3,ceilFix);bx(.6,.045,.06,M({color:0x9a9c9e}),W/2,H-.02,z+.3,ceilFix);}
for(const[x,z]of[[W/2-1.1,3.6],[W/2+1.1,5.2],[W/2-1.1,8.8],[W/2+1.1,10.4]]){const d=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.02,24),M({color:0xe2e2df}));d.position.set(x,H-.01,z);ceilFix.add(d);}

// ---------------- 벽 ----------------
const leftG=new THREE.Group(),rightG=new THREE.Group(),backG=new THREE.Group();scene.add(leftG,rightG,backG);
const outletMat=M({color:0xffffff,roughness:.5});
bx(.12,H,TL,wallMat,-.06,H/2,TL/2,leftG);bx(.012,.1,TL,baseMat,.006,.05,TL/2,leftG);
bx(.12,H,TL,wallMat,W+.06,H/2,TL/2,rightG);bx(.012,.1,TL,baseMat,W-.006,.05,TL/2,rightG);
bx(.12,HB-H,BL+PT,wallMat,-.06,(H+HB)/2,(BL+PT)/2,leftG);bx(.12,HB-H,BL+PT,wallMat,W+.06,(H+HB)/2,(BL+PT)/2,rightG);
// 왼쪽 벽 밑 수도 라인 (두께 3cm)
// 수도 라인: 현관 벽에서 왼쪽 벽 밑을 따라 수도 구멍까지만
const pipeG=new THREE.Group();leftG.add(pipeG);var PIPEON=false,PIPEZ=SINK_Z,PIPEK='',SINKIN=true;
function pipeBuild(){SINKIN=items.some(i=>types[i.type]&&types[i.type].kind==='sink'&&!isStoreX(i.x));const sk=items.find(i=>types[i.type]&&types[i.type].kind==='sink'&&i.pipe&&!isStoreX(i.x)),k=sk?[sk.x,sk.z,sk.rot].join(','):'';if(k===PIPEK&&pipeG.children.length===(sk?pipeG.children.length:0))return;PIPEK=k;for(const o of pipeG.children.slice()){pipeG.remove(o);if(o.geometry)o.geometry.dispose();}PIPEON=!!sk;if(!sk)return;
  const pm=M({color:0xf1f1ee,roughness:.5}),z1=Math.min(TL-.02,sk.z);PIPEZ=z1;const len=TL-z1;if(len>.02){const pc=new THREE.Mesh(new THREE.CylinderGeometry(PIPE/2,PIPE/2,len,12),pm);pc.rotation.x=Math.PI/2;pc.position.set(PIPE/2,.06,(TL+z1)/2);pipeG.add(pc);for(let z=z1+.4;z<TL;z+=.9)bx(.012,.03,.035,M({color:0xb9bcbf,metalness:.4}),PIPE+.004,.06,z,pipeG);}
  const xe=Math.max(PIPE+.02,sk.x),st=new THREE.Mesh(new THREE.CylinderGeometry(PIPE/2,PIPE/2,xe-PIPE/2,12),pm);st.rotation.z=Math.PI/2;st.position.set((PIPE/2+xe)/2,.06,z1);pipeG.add(st);const ri=new THREE.Mesh(new THREE.CylinderGeometry(PIPE/2,PIPE/2,.3,12),pm);ri.position.set(xe,.21,z1);pipeG.add(ri);}
setInterval(()=>{if(window.CGKFZ)return;try{pipeBuild();}catch(_){}},1500);
for(const z of[3,6,9,12]){bx(.01,.09,.13,outletMat,.005,.3,z,leftG);if(Math.abs(z-PZ)>.6)bx(.01,.09,.13,outletMat,W-.005,.3,z,rightG);}
// 기둥 + 분전반
const pilM=bx(PD,H,PW,wallMat,W-PD/2,H/2,PZ,rightG),pilB=bx(PD+.012,.1,PW+.024,baseMat,W-PD/2-.006,.05,PZ,rightG);

if(RECESS>0)bx(RECESS,H,TL-PZ-PW/2,wallMat,W-RECESS/2,H/2,(PZ+PW/2+TL)/2,rightG);
// 현관 벽
bx(DL,H,.15,wallMat,DL/2,H/2,TL+.075,backG);bx(W-DR,H,.15,wallMat,(DR+W)/2,H/2,TL+.075,backG);bx(DW,H-DH,.15,wallMat,W/2,(H+DH)/2,TL+.075,backG);
bx(DL-.05,.1,.012,baseMat,(DL-.05)/2,.05,TL-.006,backG);bx(W-DR-.05,.1,.012,baseMat,(DR+.05+W)/2,.05,TL-.006,backG);
/* v230: 문틀은 바깥면과 같은 깊이(4cm)로 개구부 안에만 — 벽보다 튀어나오지 않음 */const DFR=M({color:0x8a8f93,roughness:.45,metalness:.3});bx(.03,DH,.04,DFR,DL+.015,DH/2,TL+.129,backG);bx(.03,DH,.04,DFR,DR-.015,DH/2,TL+.129,backG);bx(DW,.03,.04,DFR,W/2,DH-.015,TL+.129,backG);
const exitM=M({color:0x1f9d55,emissive:0x1f9d55,emissiveIntensity:.8});bx(.34,.13,.03,exitM,W/2,DH+.24,TL-.016,backG);
bx(.07,.08,.005,M({color:0xffffff,emissive:0xffffff,emissiveIntensity:.6}),W/2-.09,DH+.24,TL-.034,backG);
function mainLeaf(px,dir){
  const p=new THREE.Group();p.position.set(px+dir*.03,0,TL+.129);backG.add(p);const lw=DW/2-.032;
  bx(lw,DH-.04,.04,doorMat,dir*lw/2,(DH-.03)/2,0,p,true);bx(lw-.006,DH-.046,.002,M({color:0xf1ead8,roughness:.6}),dir*lw/2,(DH-.03)/2,-.021,p); // v218: 안쪽 면 아이보리
  const hx=dir*(lw-.09);
  for(const s of[-1,1]){bx(.035,.035,.05,steel,hx,1.0,s*.045,p);bx(.13,.022,.022,steel,hx-dir*.06,1.0,s*.075,p);}
  bx(.3,.05,.06,M({color:0x8f9295,metalness:.4,roughness:.4}),dir*(lw-.28),DH-.07,-.05,p);
  if(dir<0){bx(.07,.2,.03,M({color:0x222222,roughness:.4}),dir*(lw-.09),1.18,-.04,p); // 도어락 (안쪽)
    bx(.055,.19,.02,M({color:0x1c1c1e,roughness:.35}),dir*(lw-.09),1.06,.035,p);bx(.035,.05,.004,M({color:0x3a6f9a,emissive:0x0d2233,emissiveIntensity:.5}),dir*(lw-.09),1.11,.046,p);} // 도어락 (바깥)

  p.traverse(o=>{if(o.isMesh)o.userData.door='main';});return p;}
const leafL=mainLeaf(DL,1),leafR=mainLeaf(DR,-1);
// ---------------- 바깥 복도 + 현관 외관 (복도 폭 약 1.9m, 천장 2.6m) ----------------
const CW=1.9,CH=2.6,CZ0=TL+.15,CZ1=CZ0+CW,CX0=-3,CX1=W+3;let corrMode=false;
const corrG=new THREE.Group(),corrHide=new THREE.Group();scene.add(corrG);corrG.add(corrHide);
{const spk=tex((g,s)=>{g.fillStyle='#f3f2ee';g.fillRect(0,0,s,s);for(let i=0;i<2600;i++){g.fillStyle=`rgba(${90+Math.random()*60|0},${90+Math.random()*60|0},${90+Math.random()*60|0},${.1+Math.random()*.22})`;g.fillRect(Math.random()*s,Math.random()*s,1+Math.random(),1+Math.random());}},512);spk.repeat.set(1,1);
  const outW=M({map:spk,roughness:.95}),skirt=M({color:0x4a4f53,roughness:.6}),zO=TL+.151;
  // 현관 벽 바깥면 (문 구멍 빼고)
  const pl=(w,h,x,y,mat,z,g)=>{if(mat.map===spk){mat=mat.clone();mat.map=spk.clone();mat.map.needsUpdate=true;mat.map.repeat.set(w/.7,h/.7);}const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.receiveShadow=true;(g||corrG).add(m);return m;};
  const oL=DL,oR=DR,oT=DH;
  pl(oL-CX0,CH,(CX0+oL)/2,CH/2,outW,zO,backG);pl(CX1-oR,CH,(oR+CX1)/2,CH/2,outW,zO,backG);pl(oR-oL,CH-oT,W/2,(oT+CH)/2,outW,zO,backG);
  bx(oL-CX0,.1,.012,skirt,(CX0+oL)/2,.05,zO+.006,backG);bx(CX1-oR,.1,.012,skirt,(oR+CX1)/2,.05,zO+.006,backG);
  // 문틀 (밝은 회색, 바깥으로 살짝 나옴)
  const frm=M({color:0x9fa4a8,roughness:.45,metalness:.25});
  
  bx(DW,.008,.15,M({color:0xb8bcbf,metalness:.5,roughness:.35}),W/2,.004,TL+.075,corrG); // 문턱
  // 호실 번호판 1315
  {const c=document.createElement('canvas');c.width=512;c.height=192;const g=c.getContext('2d');g.fillStyle='#1d4fa8';g.beginPath();g.moveTo(0,0);g.lineTo(430,0);g.lineTo(512,96);g.lineTo(512,192);g.lineTo(0,192);g.closePath();g.fill();
    g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=6;g.strokeRect(10,10,400,172);g.fillStyle='#fff';g.font='bold 140px serif';g.textAlign='center';g.textBaseline='middle';g.fillText('1315',215,104);g.beginPath();g.arc(470,60,14,0,7);g.fill();
    const sm=new THREE.Mesh(new THREE.PlaneGeometry(.3,.112),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true}));sm.position.set(W/2,DH+.17,zO+.004);backG.add(sm);}
  // 바닥
  const ft=tex((g,s)=>{g.fillStyle='#d9d7d1';g.fillRect(0,0,s,s);for(let i=0;i<700;i++){g.fillStyle=`rgba(150,145,135,${Math.random()*.12})`;g.fillRect(Math.random()*s,Math.random()*s,2,2);}g.fillStyle='#b9b6ae';g.fillRect(0,0,s,2);g.fillRect(0,0,2,s);});ft.repeat.set((CX1-CX0)/.6,CW/.6);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(CX1-CX0,CW),M({map:ft,roughness:.4,metalness:.05}));fl.rotation.x=-Math.PI/2;fl.position.set((CX0+CX1)/2,-.001,(CZ0+CZ1)/2);fl.receiveShadow=true;corrG.add(fl);
  // 천장 (흡음 텍스 600각) + 조명
  const ct=ceilTex.clone();ct.needsUpdate=true;ct.repeat.set((CX1-CX0)/.6,CW/.6);
  const cc=new THREE.Mesh(new THREE.PlaneGeometry(CX1-CX0,CW),M({map:ct,roughness:.95,side:THREE.DoubleSide}));cc.rotation.x=Math.PI/2;cc.position.set((CX0+CX1)/2,CH,(CZ0+CZ1)/2);corrHide.add(cc);
  
  for(const x of[W/2-2.4,W/2+2.4]){bx(1.2,.02,.3,M({color:0xffffff,emissive:0xffffff,emissiveIntensity:.8}),x,CH-.011,(CZ0+CZ1)/2,corrHide);}
  const cpl=new THREE.PointLight(0xfff8ee,.35,6,2);cpl.position.set(W/2,CH-.2,CZ0+.9);corrHide.add(cpl);
  // 맞은편 벽·양 끝 벽
  const ow=M({map:spk,roughness:.95});
  pl(CX1-CX0,CH,(CX0+CX1)/2,CH/2,ow,CZ1,corrHide).rotation.y=Math.PI;bx(CX1-CX0,.1,.012,skirt,(CX0+CX1)/2,.05,CZ1-.006,corrHide);
  for(const[x,r]of[[CX0,Math.PI/2],[CX1,-Math.PI/2]]){const m=pl(CW,CH,x,CH/2,ow,(CZ0+CZ1)/2,corrHide);m.rotation.y=r;}}
// 소화기
// (v25부터 소화기는 움직일 수 있는 가구로 바뀜)
// 현관 쪽 오른쪽 벽: 배전반(폭 60·높이 75, 바닥 118, 현관 벽에서 46) + 옆에 스위치 5개(위 2개 조명, 아래 3개 에어컨 컨트롤러 등, 바닥 99)
const WALLFIX=[];
{const wh=M({color:0xf4f4f1,roughness:.45}),gy=M({color:0x9fa3a6,roughness:.5}),lcd=M({color:0x5e7a86,roughness:.3,emissive:0x16323c,emissiveIntensity:.4});
  const fx=(w,h,d,mat,z,y)=>bx(d,h,w,mat,W-d/2,y,z,rightG);
  for(const zc of[TL-.29,TL-.14]){fx(.075,.12,.012,wh,zc,1.21);fx(.026,.05,.004,gy,zc,1.225);fx(.026,.05,.004,gy,zc,1.175);}
  for(const zc of[TL-.39,TL-.23,TL-.08]){fx(.09,.125,.018,wh,zc,1.0525);fx(.06,.04,.004,lcd,zc,1.075);for(const dz of[-.025,0,.025])fx(.014,.01,.004,gy,zc+dz,1.025);}
  WALLFIX.push({z0:TL-.45,z1:TL-.02,y0:.99,y1:1.28,d:.02});
  const z1=TL-.46,z0=z1-.6,zc=z0+.3,yc=1.18+.375;
  fx(.6,.75,.035,M({color:0xd4d6d8,roughness:.4,metalness:.45}),zc,yc);fx(.56,.71,.004,M({color:0xc9cbcd,roughness:.45,metalness:.4}),zc,yc);
  fx(.02,.09,.012,gy,zc+.24,yc);fx(.1,.025,.003,M({color:0x2f55a8,roughness:.6}),zc,yc+.3);
  WALLFIX.push({z0,z1,y0:1.18,y1:1.93,d:.04});}
// 배수 캐맹 (싱크대 자리)
const cap=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.12,18),M({color:0xeeeeea,roughness:.5}));cap.position.set(.22,.06,SINK_Z);cap.castShadow=true;scene.add(cap);var SINKCAP=cap;
// 싱크대 연결 구멍 주변: 싱크대만 올라갈 수 있는 구역
var SINKLN=null;const SINKZ=[[0,SINK_Z-.17],[.45,SINK_Z-.17],[.45,SINK_Z+.17],[0,SINK_Z+.17]];
{const pts=[...SINKZ,SINKZ[0]].map(([x,z])=>new THREE.Vector3(x,.003,z));const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineDashedMaterial({color:0x3d8fd1,dashSize:.04,gapSize:.03}));ln.computeLineDistances();scene.add(ln);SINKLN=ln;}

// ---------------- 내창 (z=BL, 샤시 두께 15) ----------------
const partG=new THREE.Group();scene.add(partG);const FD=PT*2;
for(const x of[.025,PX1,PX2+.025])bx(.05,H,FD,frameIn,x,H/2,BL,partG,true);bx(.04,TR,FD,frameIn,PXR-.02,TR/2,BL,partG,true);
bx(PXR,.06,FD,frameIn,PXR/2,TR+.03,BL,partG,true);bx(PXR,.04,FD,frameIn,PXR/2,H-.02,BL,partG);bx(PX2,.05,FD,frameIn,PX2/2,.025,BL,partG);
pane(.05,PX1-.025,.05,TR,BL,partG);pane(PX1+.025,PX2,.05,TR,BL,partG);
pane(.05,PX1-.025,TR+.06,H-.04,BL,partG);pane(PX1+.025,PX2,TR+.06,H-.04,BL,partG);pane(PX2+.05,PXR,TR+.06,H-.04,BL,partG);
bx(W-PXR,H,FD,wallMat,(PXR+W)/2,H/2,BL,partG,true);bx(W-PXR,.1,.012,baseMat,(PXR+W)/2,.05,BL+PT+.006,partG);
bx(.075,.12,.012,M({color:0xf4f4f1,roughness:.45}),(PXR+W)/2,1.2,BL+PT+.006,partG); // 벽 스위치
bx(W,HB-H,FD,wallMat,W/2,(H+HB)/2,BL,partG,true);
const partLeaf=new THREE.Group();partLeaf.position.set(PXR-.04,0,BL);partG.add(partLeaf);
{const lw=PDW-.07,lh=TR-.01,fw=.06;
 bx(fw,lh,.05,frameIn,-fw/2,lh/2,0,partLeaf,true);bx(fw,lh,.05,frameIn,-lw+fw/2,lh/2,0,partLeaf,true);
 bx(lw,fw,.05,frameIn,-lw/2,lh-fw/2,0,partLeaf);bx(lw,.1,.05,frameIn,-lw/2,.05,0,partLeaf);
 pane(-lw+fw,-fw,.1,lh-fw,0,partLeaf);
 for(const s of[-1,1]){bx(.025,.9,.025,steel,-lw+.1,1.05,s*.075,partLeaf,true);for(const y of[.65,1.45])bx(.015,.015,.05,steel,-lw+.1,y,s*.045,partLeaf);}
 partLeaf.traverse(o=>{if(o.isMesh)o.userData.door='part';});}

const PDF_DEF='files/sojanggak.pdf';let PDF_URL=PDF_DEF;let NEXTB={t:'',ko:'',en:'',img:'',f:[]};var MMLIVE=null,GBLIVE=null,GBPOS={},GBCFG={n:20,pick:null}; // v217 방명록 벽: n=최신 몇 개(1~30), pick=관리자가 고른 글 id 목록(최대 30) // v214 링크창 (가구 a=uid 또는 타입 기준 위치 x,y · 크기 s) · 추천 웹툰 · 문구류
const LINKW_DEF=[{a:'pbApply',t:'신청 바로가기',u:'https://forms.gle/8VBXRnad83v1z4kN7',x:0,y:.08,s:1},{a:'pbLogo',t:'소장각 인스타그램',u:'https://www.instagram.com/sojanggak/',x:0,y:.05,s:.7},{a:'toteBlue',t:'구매하기',u:'',x:.4,y:-.77,s:1},{a:'pbS2B',t:'Studio2b 인스타그램',u:'https://www.instagram.com/studio2b.bag/',x:0,y:-.29,s:.75}];var LINKW=LINKW_DEF.map(l=>({...l})),WEBTOON=[];
const STATK=['scissors','glue','ruler','mtape','stape','clip','pen'],STATN={scissors:'가위',glue:'풀',ruler:'자 (15cm)',mtape:'마스킹테이프',stape:'스카치테이프',clip:'집게',pen:'볼펜'}; // v213 신청 바로가기 위치 (포스터 기준: 가로, 포스터 위쪽 끝에서 높이)
const NOTICE_DEF=[{t:'소장각 가상 사무실을 열었어요',d:'공간을 둘러보고 방명록에 흔적을 남겨 주세요.',u:''},{t:'다음 책 소식',d:'아이맥 화면의 Coming Soon에서 미리 볼 수 있어요.',u:''},{t:'북페어 · 강연 · 워크숍',d:'새 소식이 생기면 이 게시판에 붙여 둘게요.',u:''}];let NOTICE=NOTICE_DEF.map(o=>({...o}));
const DRW_DEF=["쪽지 · 「크메르 문자 기행」 2020.10.29 출간 · 제3회 인스퍼어워드 골든페이퍼상 수상", "쪽지 · 「미얀마 8요일력」 2021.11.2 출간 · 2022 한국에서 가장 아름다운 책", "쪽지 · 「멀고도 가까운 노래들」 2022.2.15 출간 · 아르누보 시그림책 1900년 초판 복간본", "쪽지 · 「태국 문방구」 2022.7.4 출간 · 2022 올해의 디자인 프로젝트 (월간 디자인)", "쪽지 · 「우정의 언어 예술」 2023.6.13 출간 · 2023 국제도서전 주제전시 도서 선정", "쪽지 · 「Live Long and Prosper even in this Warm Winter」 2024.9.27 출간", "쪽지 · 「토닥토닥 마무앙」 2023.10.20 출간", "쪽지 · 「인도, 대립과 공존」 2023.11.28 출간 · 2023 우수출판콘텐츠 선정작", "쪽지 · 「나 세네갈로 출근하고 올게」 2024.6.26 출간", "쪽지 · 「수선의 미학」 2024.6.26 출간", "쪽지 · 「인사이드 패러그래프」 2024.11.1 출간", "쪽지 · 「환영광림」 2024.11.15 출간", "쪽지 · 「몹타입」 2025.1.27 출간"];let DRW=DRW_DEF.slice();
const HOURS_DEF={on:1,d:[1,2,3,4,5],o:'11:00',c:'19:00'};let HOURS={...HOURS_DEF,d:HOURS_DEF.d.slice()};
function exSnap(){const o={};if(Object.keys(GBPOS).length)o.gbpos=GBPOS;if(GBCFG.n!==20||GBCFG.pick)o.gb={n:GBCFG.n,...(GBCFG.pick?{pick:GBCFG.pick.slice(0,30)}:{})};if(JSON.stringify(LINKW)!==JSON.stringify(LINKW_DEF))o.links=LINKW;if(WEBTOON.length)o.webtoon=WEBTOON;if(JSON.stringify(NOTICE)!==JSON.stringify(NOTICE_DEF))o.notice=NOTICE;if(JSON.stringify(DRW)!==JSON.stringify(DRW_DEF))o.drw=DRW;if(JSON.stringify(HOURS)!==JSON.stringify(HOURS_DEF))o.hours=HOURS;return o;}
function exParse(o){const f=(v,m)=>typeof v==='string'?v.slice(0,m):'';GBPOS={};if(o.gbpos&&typeof o.gbpos==='object')for(const k in o.gbpos){const p=o.gbpos[k];if(p&&isFinite(p.x)&&isFinite(p.y)&&Object.keys(GBPOS).length<200)GBPOS[String(k).slice(0,60)]={x:Math.max(-1,Math.min(1,+p.x)),y:Math.max(-.6,Math.min(.6,+p.y))};}GBCFG={n:o.gb&&isFinite(o.gb.n)?Math.max(1,Math.min(30,Math.round(+o.gb.n))):20,pick:o.gb&&Array.isArray(o.gb.pick)?o.gb.pick.filter(x=>typeof x==='string').slice(0,30):null};LINKW=Array.isArray(o.links)?o.links.slice(0,20).filter(l=>l&&(typeof l.a==='string'||isFinite(l.a))).map(l=>({a:typeof l.a==='string'?l.a.slice(0,40):Math.round(+l.a),t:f(l.t,60)||'링크',u:f(l.u,500),x:isFinite(l.x)?Math.max(-1.5,Math.min(1.5,+l.x)):0,y:isFinite(l.y)?Math.max(-1,Math.min(1.5,+l.y)):.06,s:isFinite(l.s)?Math.max(.5,Math.min(2,Math.round(+l.s*10)/10)):1})):LINKW_DEF.map(l=>({...l}));
  if(!Array.isArray(o.links)&&o.apply&&isFinite(o.apply.x)&&isFinite(o.apply.y)){LINKW[0].x=+o.apply.x;LINKW[0].y=+o.apply.y;}
  if(Array.isArray(o.links))for(const d of LINKW_DEF)if(!LINKW.some(l=>l.a===d.a))LINKW.push({...d}); // v219: 새로 생긴 기본 링크창은 예전 게시본에도 붙임
  WEBTOON=Array.isArray(o.webtoon)?o.webtoon.slice(0,30).map(w=>({t:f(w&&w.t,60),u:f(w&&w.u,500),r:isFinite(w&&w.r)?Math.max(0,Math.min(5,Math.round(+w.r*2)/2)):0,g:f(w&&w.g,30),c:f(w&&w.c,120),p:['nv','kk','etc'].includes(w&&w.p)?w.p:''})).filter(w=>w.t):[];NOTICE=Array.isArray(o.notice)?o.notice.slice(0,8).map(n=>{const r={t:f(n&&n.t,80),d:f(n&&n.d,300),u:f(n&&n.u,500)};if(n&&isFinite(n.px)&&isFinite(n.py)){r.px=Math.max(-.6,Math.min(.6,+n.px));r.py=Math.max(-.3,Math.min(.3,+n.py));}for(const k of['ts','ds','us'])if(n&&isFinite(n[k])&&+n[k]!==1)r[k]=Math.max(.5,Math.min(3,+n[k]));return r;}):NOTICE_DEF.map(x=>({...x}));
  DRW=Array.isArray(o.drw)?Array.from({length:13},(_,i)=>f(o.drw[i],160)):DRW_DEF.slice();const h=o.hours&&typeof o.hours==='object'?o.hours:HOURS_DEF;HOURS={on:h.on?1:0,d:Array.isArray(h.d)?h.d.filter(x=>x>=0&&x<7).map(Number):[1,2,3,4,5],o:/^\d{1,2}:\d{2}$/.test(h.o)?h.o:'11:00',c:/^\d{1,2}:\d{2}$/.test(h.c)?h.c:'19:00'};}const POTD={stalk:.15,bird:.4,twig:.26,aglaS:.32,aglaR:.26};let scrDrop=160; // 천장형 스크린 내림 길이(cm), 모든 스크린에 적용
const CEIL=new Set(['screen','projector']); // 천장에 매다는 물건
const HOSTS=new Set(['system000','steelrack','rack','wallshelf','cabinet','cabopen','lacquer','greenshelf']);let HS_H=0;
const FLOATK=new Set(['exframe','wallshelf','photoboard','pegboard','pegshelf','blurposter','palmfan','lute']); // 벽에 달려 떠 있는 가구: 받침 없이 설치 높이(it.mh)를 유지 // 안에 물건을 올려두는 선반
// 화이트 렉 선반 윗면 높이: 2단(gap 지정)은 맨 위 가로대 아래로 gap만큼 띄워 둘째 선반, 그 외는 바닥 10cm~맨 위 사이 균등
// 높은 수납장 안쪽 + 문: 손잡이 없음, 바깥 경첩으로 양쪽으로 열림. 3칸(1200)은 왼쪽 2칸이 한 칸(양문), 오른쪽 칸은 오른쪽 경첩 문 하나
function rbw(w,h,d,mat,x,y,z,par){return rbx(w,h,d,Math.min(.016,Math.min(w,h,d)*.42),mat,x,y,z,par);}
function segR(x1,y1,z1,x2,y2,z2,tw,td,mat,par){const dy=y2-y1,dz=z2-z1,L=Math.hypot(dy,dz);const m=rbw(tw,L,td,mat,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,par);m.rotation.x=Math.atan2(dz,dy);return m;}
function rbx(w,h,d,r,mat,x,y,z,par){r=Math.max(.004,Math.min(r,w/2-.002,h/2-.002,d/2-.002));const sh=new THREE.Shape();sh.moveTo(-w/2+r,-h/2+r);sh.lineTo(w/2-r,-h/2+r);sh.lineTo(w/2-r,h/2-r);sh.lineTo(-w/2+r,h/2-r);sh.lineTo(-w/2+r,-h/2+r);
  const geo=new THREE.ExtrudeGeometry(sh,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r-.0005,bevelSegments:5,curveSegments:6});geo.translate(0,0,-(d-2*r)/2);geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;par.add(m);return m;}
function cabInner(g,w,d,y0,y1,mat,inner,cols,open){const t=.018,iw=w-2*t,mid=(y0+y1)/2,n=Math.max(1,Math.round(cols||2));
  bx(iw,y1-y0,.01,inner,0,mid,-d/2+.015,g,true);bx(iw,t,d-.04,inner,0,y0+t/2,-.01,g,true);
  const secs=n===3?[[-w/2,-w/2+2*w/3],[-w/2+2*w/3,w/2]]:[[-w/2,w/2]];
  if(n===3)bx(t,y1-y0-t,d-.05,mat,-w/2+2*w/3,mid+t/2,-.015,g,true);
  for(const[a,b]of secs){const a2=Math.max(a,-w/2+t)+(a>-w/2?t/2:0),b2=Math.min(b,w/2-t)-(b<w/2?t/2:0);bx(b2-a2,.016,d-.06,inner,(a2+b2)/2,mid,-.02,g,true);}
  const doors=n===3?[[-w/2,1,w/3],[-w/2+2*w/3,-1,w/3],[w/2,-1,w/3]]:n===1?[[-w/2,1,w]]:[[-w/2,1,w/2],[w/2,-1,w/2]];
  for(const[hx,dir,dw]of doors){const p=new THREE.Group();p.position.set(hx,0,d/2-.009);g.add(p);
    bx(dw-.006,y1-y0-.004,.018,mat,dir*dw/2,mid,0,p,true);bx(.004,y1-y0-.04,.006,M({color:0x000000,transparent:true,opacity:.08}),dir*(dw-.006),mid,.01,p);
    p.rotation.y=open?-dir*1.62:0;}}
const PHOTO_T={};/* v221: 사진은 webp. 복도에서 문을 열기 전(또는 7초 전)에는 방 안 사진을 미뤄 둠 */
let GLOWT=null;function glowTex(){if(GLOWT)return GLOWT;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,226,170,1)');g.addColorStop(.22,'rgba(255,196,120,.5)');g.addColorStop(.55,'rgba(255,170,90,.14)');g.addColorStop(1,'rgba(255,160,80,0)');x.fillStyle=g;x.fillRect(0,0,128,128);GLOWT=new THREE.CanvasTexture(c);return GLOWT;}
/* v231 플립 시계 숫자 (한국 시각, 1분마다) */
const FLIPS=new Set(),FLIPT=[null,null];
function clockDraw(i){const t=FLIPT[i];if(!t)return;const c=t.image,x=c.getContext('2d'),kd=new Date(Date.now()+9*3600e3),k={m:kd.getUTCHours()*60+kd.getUTCMinutes()},hh=Math.floor(k.m/60),mm=k.m%60,h12=hh%12===0?12:hh%12,s=i?String(mm).padStart(2,'0'):String(h12);
  x.fillStyle='#f6f6f3';x.fillRect(0,0,c.width,c.height);x.fillStyle='#161616';x.textAlign='center';x.textBaseline='middle';x.font='600 190px "Helvetica Neue",Arial,sans-serif';x.fillText(s,c.width/2+(i?0:6),c.height/2+8);
  x.fillStyle='rgba(0,0,0,.55)';x.fillRect(0,c.height/2-2,c.width,4);if(!i){x.fillStyle='#222';x.font='700 26px Arial';x.textAlign='left';x.fillText(hh<12?'AM':'PM',10,c.height-24);}t.needsUpdate=true;}
function clockTex(i){if(!FLIPT[i]){const c=document.createElement('canvas');c.width=256;c.height=256;FLIPT[i]=new THREE.CanvasTexture(c);if(THREE.sRGBEncoding)FLIPT[i].encoding=THREE.sRGBEncoding;clockDraw(i);}return FLIPT[i];}
setInterval(()=>{if(window.CGKFZ)return;clockDraw(0);clockDraw(1);},15000);
function mkGlow(s){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.85}));sp.scale.set(s,s,1);sp.userData.glow=1;sp.visible=false;sp.raycast=()=>{};return sp;}
var LZ_OK=false,LZ_Q=[];function lzOpen(){if(LZ_OK)return;LZ_OK=true;for(const f of LZ_Q.splice(0))try{f();}catch(_){}}setTimeout(()=>lzOpen(),7000);
function photoTex(k){if(!k)return null;if(PHOTO_T[k])return PHOTO_T[k];const url='photos/'+k+'.webp';let t;if(LZ_OK)t=new THREE.TextureLoader().load(url,()=>{});else{t=new THREE.Texture();LZ_Q.push(()=>new THREE.ImageLoader().load(url,img=>{t.image=img;t.needsUpdate=true;}));}if(THREE.sRGBEncoding)t.encoding=THREE.sRGBEncoding;return PHOTO_T[k]=t;}
function rackS(T,h){if(T.gap!=null&&(T.tiers||2)===2)return[Math.max(.1,h-.06-T.gap),h];const n=Math.max(2,T.tiers||5);return Array.from({length:n},(_,i)=>.1+i*(h-.1)/(n-1));}
function clrOf(type,dm){const T=types[type];return T.kind==='rack'?rackS(T,dm.h)[0]-.06:0;}
function rackLv(h){return{lb:Math.min(.2,h*.3),gm:Math.min(.63,h-.05)};}
// ---------------- 바깥 커튼월 (z=0, 높이 350) ----------------
const outerG=new THREE.Group();scene.add(outerG);const OCOL=[.06,W/2-.25,W/2+.25,W-.06],OROW=[.1,1.3,2.0,HB-.05];
bx(W,.1,.14,frameOut,W/2,.05,0,outerG);
for(const x of[.03,OCOL[1],OCOL[2],W-.03])bx(.06,HB,.12,frameOut,x,HB/2,0,outerG,true);
for(const y of[OROW[1],OROW[2]])bx(W,.06,.12,frameOut,W/2,y,0,outerG,true);bx(W,.05,.12,frameOut,W/2,HB-.025,0,outerG);
for(let r=0;r<3;r++)for(let c=0;c<3;c++){if(r===1&&c!==1)continue;pane(OCOL[c]+.03,OCOL[c+1]-.03,OROW[r]+.03,OROW[r+1]-.03,-.01,outerG);}
/* 베란다 창: 가운데 칸은 고정창, 양옆 칸의 창 네 짝이 위쪽 경첩으로 바깥(사선)으로 열림 */
for(const[a0,a1]of[[OCOL[0],OCOL[1]],[OCOL[2],OCOL[3]]]){const y0=OROW[1]+.03,y1=OROW[2]-.03;bx(.03,y1-y0,.12,frameOut,(a0+a1)/2,(y0+y1)/2,0,outerG);}
const WINS=[];
for(const[a0,a1]of[[OCOL[0],OCOL[1]],[OCOL[2],OCOL[3]]])for(let i=0;i<2;i++){const bw=(a1-a0-.06)/2,x0=a0+.04+i*(bw+.02),x1=x0+bw-.02,cx=(x0+x1)/2,y0=OROW[1]+.07,y1=OROW[2]-.07,z=.07,t=.035;
  const g=new THREE.Group();g.position.set(cx,y1+t/2,z);outerG.add(g);const ww=x1-x0,wh=y1-y0+t;
  bx(ww,t,.04,frameOut,0,-t/2,0,g);bx(ww,t,.04,frameOut,0,-wh+t/2,0,g);bx(t,wh,.04,frameOut,-ww/2+t/2,-wh/2,0,g);bx(t,wh,.04,frameOut,ww/2-t/2,-wh/2,0,g);pane(-ww/2+t,ww/2-t,-wh+t,-t,0,g);
  bx(.08,.025,.03,M({color:0x2a2a2a}),0,-wh+.075,.03,g);WINS.push({g,open:false,a:0,x:cx,y:y0+.12,z:z+.05});}
// ---------------- 창 블라인드: 흰 나무 블라인드 3개(창 세 칸에 하나씩), 천장 아래에서 내려옴 ----------------
const blindG=new THREE.Group();scene.add(blindG);let blDrop=0,blAng=0;
const BL_BAYS=[[.06,OCOL[1]-.03],[OCOL[1]+.03,OCOL[2]-.03],[OCOL[2]+.03,W-.06]],BLZ=.145,SLW=.05,SLP=.045,SLT=.006;
const blWood=M({color:0xf7f5f0,roughness:.55}),blTape=M({color:0xeeebe3,roughness:.9}),blRail=M({color:0xf4f2ec,roughness:.45});
function buildBlinds(){blindG.remove(...blindG.children);const top=HB-.005,hr=.05,maxL=top-hr-.12,L=Math.min(maxL,blDrop/100),nTot=Math.floor(maxL/SLP),nDown=Math.floor(L/SLP),nUp=nTot-nDown,ang=blAng*Math.PI/180;
  for(const[x0,x1]of BL_BAYS){const bw=x1-x0-.01,cx=(x0+x1)/2;
    bx(bw,hr,.065,blRail,cx,top-hr/2,BLZ,blindG,true);
    const sg=new THREE.BoxGeometry(bw-.006,SLT,SLW);let y=top-hr-.006;
    // 접혀 올라간 날개(촘촘히 쌓임)
    for(let i=0;i<nUp;i++){const m=new THREE.Mesh(sg,blWood);m.position.set(cx,y,BLZ);m.castShadow=true;blindG.add(m);y-=SLT+.001;}
    // 내려온 날개(각도 조절)
    for(let i=0;i<nDown;i++){y-=SLP;const m=new THREE.Mesh(sg,blWood);m.position.set(cx,y,BLZ);m.rotation.x=ang;m.castShadow=true;m.receiveShadow=true;blindG.add(m);}
    const yb=y-.03;bx(bw,.03,SLW+.008,blWood,cx,yb,BLZ,blindG,true);
    const tl=top-hr-yb;for(const fx of[-.36,0,.36]){const tx=cx+fx*bw*1.05;if(Math.abs(tx-cx)>bw/2-.05)continue;for(const dz of[-SLW/2-.002,SLW/2+.002])bx(.025,tl,.002,blTape,tx,yb+tl/2,BLZ+dz,blindG);}}instify(blindG);try{beamUpdate();}catch(_){}}
function setBlind(drop,ang){blDrop=drop;blAng=ang;buildBlinds();$('blV').textContent=drop<=0?'올림':`${drop} cm · 아래 끝 바닥에서 ${Math.max(0,Math.round((HB-.005-.05-Math.min(HB-.005-.05-.12,drop/100))*100-3))} cm`;$('baV').textContent=ang===0?'수평(열림)':`${ang>0?'아래로':'위로'} ${Math.abs(ang)}°`;}
// 창밖
const skyTex=tex((g,s)=>{const gr=g.createLinearGradient(0,0,0,s);gr.addColorStop(0,'#5f9fd8');gr.addColorStop(.5,'#cfe3ee');gr.addColorStop(.62,'#dfe9ee');gr.addColorStop(.63,'#b4a78b');gr.addColorStop(1,'#8e8268');g.fillStyle=gr;g.fillRect(0,0,s,s);
  const hill=(base,amp,col,seed)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,s);for(let x=0;x<=s;x+=4){g.lineTo(x,base-amp*(.5+.5*Math.sin(x*.02+seed))*(.6+.4*Math.sin(x*.007+seed*2)));}g.lineTo(s,s);g.fill();};
  hill(s*.6,s*.13,'#93a6b8',1);hill(s*.63,s*.08,'#71859a',3);
  g.fillStyle='#b4a78b';g.fillRect(0,s*.66,s,s*.34);g.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<40;i++)g.fillRect(Math.random()*s,s*.68+Math.random()*s*.25,6+Math.random()*16,3+Math.random()*5);},512);
skyTex.wrapS=skyTex.wrapT=THREE.ClampToEdgeWrapping;
// 창밖 풍경: 베란다 창 한가운데(눈높이 1.5m)에서 아이폰 11 Pro 1배(26mm 환산, 가로 약 67°·세로 약 53°, 약 6° 내려다봄; 사진 밖은 좌우 거울 반복)로 찍은 사진.
// 그 눈 위치에서 사진을 되쏘아, 아래쪽은 41m 아래 땅(13층 높이)에, 먼 곳은 반지름 120m 원통 벽에 입힘 → 창가에서 고개를 돌려도 실제처럼 보이고, 방 안쪽에서도 원근이 자연스러움
/* v217: 창밖 사진을 아이폰 11 Pro 1배 파노라마(원통 투영, 가로 약 150°·세로 약 67°)로 교체 — 방위각은 가로로 고르게, 높이는 tan(고도)로 펴서 창 너머 볼록한 화면처럼 */
const PANO={A:150.5*1.75*Math.PI/180,FH:.745/1.75,VH:.60+.745/1.75*Math.tan(3.5*Math.PI/180)}; // v221: 1.75배 (너무 확대돼 보이지 않게, 아래쪽 끝은 창밖 콘크리트 턱이 가림)
const panoV=(el)=>{const up=el>=0,t=Math.tan(Math.abs(el)),M_=up?1-PANO.VH:PANO.VH,t1=(up?.75:.86)*M_/PANO.FH;let d;if(t<=t1)d=PANO.FH*t;else{const c=(M_-PANO.FH*t1)/PANO.FH;d=PANO.FH*t1+(M_-PANO.FH*t1)*(1-Math.exp(-(t-t1)/c));}return up?PANO.VH+d:PANO.VH-d;};
const VIEW_E=new THREE.Vector3(W/2,1.5,.3),VIEW_P=5.7*Math.PI/180,VIEW_K=1,VIEW_TX=Math.tan(33.65*Math.PI/180)/VIEW_K,VIEW_TY=Math.tan(26.5*Math.PI/180)/VIEW_K,VIEW_R=120,VIEW_G=41;
const sky=(()=>{const NA=140,NE=84,A0=-90,A1=90,E0=-82,E1=66,pos=[],uv=[],idx=[],cp=Math.cos(VIEW_P),sp=Math.sin(VIEW_P);
  for(let j=0;j<=NE;j++){const el=(E0+(E1-E0)*j/NE)*Math.PI/180;for(let i=0;i<=NA;i++){const az=(A0+(A1-A0)*i/NA)*Math.PI/180,dx=Math.sin(az)*Math.cos(el),dy=Math.sin(el),dz=-Math.cos(az)*Math.cos(el);
    const hz=Math.cos(el);let t=VIEW_R/hz;if(dy<0){const tg=VIEW_G/(-dy);if(tg<t)t=tg;}t=Math.min(t,180);pos.push(VIEW_E.x+dx*t,VIEW_E.y+dy*t,VIEW_E.z+dz*t);
    const fz=-dy*sp-dz*cp,fy=dy*cp-dz*sp; // 카메라 기준(아래로 기울임): 앞, 위
    const u=.5+az/PANO.A,v=panoV(el);uv.push(u,Math.min(1,Math.max(0,v)));}}
  for(let j=0;j<NE;j++)for(let i=0;i<NA;i++){const a=j*(NA+1)+i,b=a+1,c=a+NA+1,d=c+1;idx.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:skyTex,side:THREE.DoubleSide,depthWrite:false}));m.renderOrder=-1;m.frustumCulled=false;scene.add(m);return m;})();
/* v219: 창 바로 바깥 바닥 높이에 콘크리트 턱(깊이 65cm) — 창가에서 바로 아래를 내려다볼 때 사진 끝이 늘어나 보이지 않게 */
{const ld=new THREE.Mesh(new THREE.BoxGeometry(W+.4,.18,.65),new THREE.MeshStandardMaterial({color:0xb9bab5,roughness:.92}));ld.position.set(W/2,-.11,-.34);ld.receiveShadow=true;scene.add(ld);const lp=new THREE.Mesh(new THREE.BoxGeometry(W+.4,.05,.04),new THREE.MeshStandardMaterial({color:0x9a9b97,roughness:.8}));lp.position.set(W/2,-.005,-.645);scene.add(lp);}
LZ_Q.push(()=>new THREE.TextureLoader().load('photos/view.jpg',t=>{if(THREE.sRGBEncoding)t.encoding=THREE.sRGBEncoding;t.anisotropy=8;t.wrapS=THREE.MirroredRepeatWrapping;sky.material.map=t;sky.material.needsUpdate=true;}));

// v231: 문을 열기 전 복도에는 그림자를 그리지 않음 (방 안 가구 그림자가 벽을 지나 복도 바닥에 비치던 것)
var CORRSH=[];corrG.traverse(o=>{if(o.isMesh&&o.receiveShadow){o.receiveShadow=false;CORRSH.push(o);}});
// ---------------- 빛 ----------------
const hemi=new THREE.HemisphereLight(0xffffff,0xb8b2a6,.55);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff6ea,.55);
/* v234: 창으로 들어오는 하늘빛 — 창가에서 밝고 현관 쪽으로 갈수록 어두워짐 */const winL=new THREE.SpotLight(0xf4f1ea,1.25,11,1.25,1,1.35);winL.position.set(W/2,2.05,-.5);winL.target.position.set(W/2,.5,6);scene.add(winL,winL.target);
/* 햇빛은 천장·옆벽에 가려 창으로만 들어옴 (보이지 않는 그림자용 판) */{const sm=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});for(const[w,h,d,x,y,z]of[[W+.4,.02,TL+.6,W/2,H+.012,TL/2+.1],[.12,H,TL,-.06,H/2,TL/2],[.12,H,TL,W+.06,H/2,TL/2]]){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),sm);m.position.set(x,y,z);m.castShadow=true;m.renderOrder=-5;m.raycast=()=>{};scene.add(m);}}sun.position.set(W/2-2.5,8,-6);sun.target.position.set(W/2,0,6);scene.add(sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:32});sun.shadow.bias=-.0005;sun.shadow.radius=4;

/* v249: 창으로 들어오는 햇살 줄기(볼류메트릭 느낌)와 그 안에 떠다니는 먼지 — 해 방향·세기·블라인드에 맞춰 바뀜 */
const BEAM={g:new THREE.Group(),dust:null,k:0,col:new THREE.Color(0xfff1d6)};scene.add(BEAM.g);BEAM.g.renderOrder=3;
BEAM.tex=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d');const im=x.createImageData(64,128);for(let v=0;v<128;v++)for(let u=0;u<64;u++){const a=Math.pow(1-v/127,1.6)*Math.pow(Math.sin(Math.PI*u/63),.7)*Math.min(1,v/6+.2);const q=(v*64+u)*4;im.data[q]=im.data[q+1]=im.data[q+2]=255;im.data[q+3]=Math.round(255*a);}x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);return t;})();
BEAM.mat=new THREE.MeshBasicMaterial({map:BEAM.tex,color:0xfff1d6,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false});
function beamUpdate(){const G=BEAM.g;G.children.forEach(m=>m.geometry.dispose());G.clear();
  let tn=false;try{tn=!!TOD.night;}catch(_){}const d=new THREE.Vector3().subVectors(sun.target.position,sun.position).normalize(),on=!tn&&sun.intensity>.1&&d.z>.05&&d.y<-.03;BEAM.k=on?Math.min(1,sun.intensity/.62):0;BEAM.mat.opacity=.05*BEAM.k;BEAM.mat.color.copy(sun.color).lerp(new THREE.Color(0xffffff),.35);BEAM.dir=d;BEAM.cells=[];
  if(!on){if(BEAM.dust)BEAM.dust.visible=false;return;}
  const bTop=HB-.005-.05,bBot=bTop-Math.min(bTop-.12,(blDrop||0)/100),z0=.09;
  for(let r=0;r<3;r++)for(let c=0;c<3;c++){const x0=OCOL[c]+.03,x1=OCOL[c+1]-.03,y0=OROW[r]+.03;let y1=OROW[r+1]-.03;if(blDrop>0)y1=Math.min(y1,bBot);if(y1-y0<.08)continue;
    const C=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(([x,y])=>new THREE.Vector3(x,y,z0)),F=C.map(v=>{const t=Math.min(7,(v.y-.002)/-d.y);return v.clone().addScaledVector(d,t);});BEAM.cells.push({x0,x1,y0,y1});
    const pos=[],uv=[],idx=[];for(let e=0;e<4;e++){const a=C[e],b=C[(e+1)%4],fa=F[e],fb=F[(e+1)%4],o=pos.length/3;pos.push(a.x,a.y,a.z,b.x,b.y,b.z,fb.x,fb.y,fb.z,fa.x,fa.y,fa.z);uv.push(0,1,1,1,1,0,0,0);idx.push(o,o+1,o+2,o,o+2,o+3);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);const m=new THREE.Mesh(g,BEAM.mat);m.raycast=()=>{};m.renderOrder=3;m.frustumCulled=false;G.add(m);}
  dustInit();}
function dustInit(){const N=(typeof LITE!=='undefined'&&LITE)?0:(MOBV?0:240);/* v263: 휴대폰은 햇살 먼지 끔 */if(!N){if(BEAM.dust)BEAM.dust.visible=false;return;}
  if(!BEAM.dust){const pos=new Float32Array(N*3),c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),gr=x.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,248,230,.55)');gr.addColorStop(1,'rgba(255,240,210,0)');x.fillStyle=gr;x.fillRect(0,0,32,32);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));const P=new THREE.Points(g,new THREE.PointsMaterial({size:.016,map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,sizeAttenuation:true}));P.raycast=()=>{};P.frustumCulled=false;P.renderOrder=4;scene.add(P);BEAM.dust=P;BEAM.dv=new Float32Array(N*4);BEAM.N=N;for(let i=0;i<N;i++)dustSpawn(i,Math.random());}
  BEAM.dust.visible=BEAM.k>0&&BEAM.cells.length>0;BEAM.dust.material.opacity=.75*BEAM.k;}
function dustSpawn(i,age){const P=BEAM.dust,a=P.geometry.attributes.position.array,v=BEAM.dv,cl=BEAM.cells;if(!cl||!cl.length)return;const c=cl[(Math.random()*cl.length)|0],x=c.x0+Math.random()*(c.x1-c.x0),y=c.y0+Math.random()*(c.y1-c.y0),d=BEAM.dir,t=.25+Math.random()*Math.min(3.2,(y-.05)/-d.y);
  a[i*3]=x+d.x*t;a[i*3+1]=y+d.y*t;a[i*3+2]=.09+d.z*t;v[i*4]=(Math.random()-.5)*.012;v[i*4+1]=(Math.random()-.5)*.008;v[i*4+2]=(Math.random()-.5)*.012;v[i*4+3]=(age||0)*9;}
function beamTick(dt){const P=BEAM.dust;if(!P||!P.visible||!dt)return;const a=P.geometry.attributes.position.array,v=BEAM.dv,tt=performance.now()/1000;
  for(let i=0;i<BEAM.N;i++){v[i*4+3]+=dt;if(v[i*4+3]>9){dustSpawn(i,0);continue;}const q=i*3;a[q]+=(v[i*4]+Math.sin(tt*.7+i)*.004)*dt;a[q+1]+=(v[i*4+1]+Math.cos(tt*.5+i*1.7)*.003)*dt;a[q+2]+=(v[i*4+2])*dt;}
  P.geometry.attributes.position.needsUpdate=true;const life=.75*BEAM.k;P.material.opacity=life*(.8+.2*Math.sin(tt*.9));}
/* v249: 환경광(HDRI 대신 코드로 만든 방 풍경) — 금속·유리·광택 재질에만 은은한 반사, 밤에는 약하게 */
const ENV={tex:null,k:1,mats:[],seen:new WeakSet()};
function envBuild(){try{const es=new THREE.Scene(),bg=new THREE.Mesh(new THREE.BoxGeometry(12,6,12),new THREE.MeshBasicMaterial({color:0x7d7a74,side:THREE.BackSide}));bg.position.y=2;es.add(bg);
  const lit=(w,h,x,y,z,ry,rx,c)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,0);es.add(m);};
  lit(9,3.2,0,2,-5.9,0,0,0xfff6e6);lit(1.2,6,-2,4.9,0,0,Math.PI/2,0xffffff);lit(1.2,6,2,4.9,0,0,Math.PI/2,0xffffff);lit(5,.25,0,.05,0,0,-Math.PI/2,0x3a3632);lit(3,2,5.9,1.6,2,-Math.PI/2,0,0xc9c2b4);
  const pm=new THREE.PMREMGenerator(renderer);ENV.tex=pm.fromScene(es,.03).texture;pm.dispose();es.traverse(o=>{if(o.geometry)o.geometry.dispose();});}catch(e){console.warn('env',e);}}
function envScan(){if(!ENV.tex||window.CGKFZ)return;scene.traverse(o=>{if(!o.isMesh&&!o.isInstancedMesh)return;const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms){if(!m||!m.isMeshStandardMaterial||ENV.seen.has(m))continue;ENV.seen.add(m);if(m.envMap)continue;const met=m.metalness||0,ro=m.roughness==null?1:m.roughness;if(met<.25&&ro>.38)continue;m.envMap=ENV.tex;m.userData.envB=met>=.25?.85:(m.transparent?.6:.4);m.envMapIntensity=m.userData.envB*ENV.k;m.needsUpdate=true;ENV.mats.push(m);}});}
function envLevel(k){ENV.k=k;for(const m of ENV.mats)m.envMapIntensity=(m.userData.envB||.5)*k;}
setTimeout(()=>{envBuild();envScan();setInterval(envScan,4000);},2500);

