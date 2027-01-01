// ---------------- 가구 정의 ----------------
const BASE={
  cab800:{name:'높은 수납장 800',w:.8,d:.4,h:.8,color:'#ffef8a',kind:'cabinet',cols:2},
  cab800o:{name:'더 높은 수납장 800 (위 25cm 빈칸)',w:.8,d:.4,h:1.07,color:'#ffef8a',kind:'cabopen',cols:2,gap:.25},
  cab1200:{name:'높은 수납장 1200',w:1.2,d:.4,h:.8,color:'#ffef8a',kind:'cabinet',cols:3},
  desk:{name:'책상',w:1.2,d:.6,h:.73,color:'#c9b48f',kind:'desk'},
  chair:{name:'의자',w:.5,d:.5,h:.9,color:'#55595e',kind:'chair'},
  shelf:{name:'책장',w:.8,d:.3,h:1.8,color:'#d8c7a6',kind:'shelf'},
  table:{name:'테이블',w:1.0,d:.6,h:.75,color:'#b89f7a',kind:'desk'},
  quattro40:{name:'콰트로 에어데스크 1200×400',w:1.2,d:.4,h:.75,color:'#f3f3f0',kind:'quattro'},
  quattro60:{name:'콰트로 에어데스크 1200×600',w:1.2,d:.6,h:.75,color:'#f3f3f0',kind:'quattro'},
  shellchair:{name:'화이트 쉘 의자 (파랑 방석)',w:.46,d:.52,h:.8,color:'#f4f4f2',kind:'shellchair'},
  wallshelf:{name:'레어로우 벽 선반 (레일 1200)',w:.6,d:.25,h:1.2,color:'#f1efe9',kind:'wallshelf'},
  fold120:{name:'접이식 책상 1200×600',w:1.2,d:.6,h:.75,color:'#f4f4f2',kind:'folddesk'},
  fold80:{name:'접이식 책상 800×600',w:.8,d:.6,h:.75,color:'#f4f4f2',kind:'folddesk'},
  taskchair:{name:'데스크용 회전의자 (패브릭)',w:.64,d:.64,h:.92,color:'#dcd9d2',kind:'taskchair'},
  motion:{name:'모션 데스크 1200×800 (높이 조절)',w:1.2,d:.8,h:.75,color:'#f4f3ef',kind:'motiondesk'},
  sink:{name:'싱크대 900',w:.9,d:.55,h:.85,color:'#f6f6f4',kind:'sink'},
  extinguisher:{name:'소화기 (받침대 25cm)',w:.25,d:.25,h:.55,color:'#c8201e',kind:'extinguisher'},
  stool:{name:'이케아 스툴 (무타공)',w:.4,d:.4,h:.45,color:'#f4f4f2',kind:'stool'},
  sys000:{name:'시스템000 양면',w:1.705,d:.9,h:2.25,color:'#efefeb',kind:'system000'},
  sys000m:{name:'시스템000 양면 (잡지칸)',w:1.705,d:.9,h:2.25,color:'#efefeb',kind:'system000',mag:true},
  books40:{name:'책 묶음 40cm',w:.4,d:.24,h:.3,color:'#cfa95b',kind:'books'},
  armchair:{name:'티크 암체어',w:.72,d:.68,h:.78,color:'#b0602a',kind:'armchair'},
  lacquer:{name:'버마 칠기 상자',w:.54,d:.415,h:.3,color:'#7b2a1e',kind:'lacquer'},
  curtaincab:{name:'커튼 원목 수납장',w:.87,d:.33,h:1.0,color:'#6e4b2e',kind:'curtaincab'},
  housecab:{name:'집 모양 유리 장식장',w:.72,d:.17,h:.66,color:'#a8652e',kind:'housecab'},
  steelrack:{name:'스틸 유리 선반',w:1.32,d:.5,h:.9,color:'#d5d8da',kind:'steelrack'},
  rocker:{name:'흔들의자',w:.62,d:.9,h:1.05,color:'#9a6a33',kind:'rocker'},
  plant:{name:'극락조 화분',w:.42,d:.42,h:2.7,color:'#f4f4f2',kind:'plant'},
  screen:{name:'천장형 스크린 2.7m',w:2.86,d:.12,h:.1,color:'#f2f2f0',kind:'screen'},
  projector:{name:'엡손 EH-TW7100',w:.41,d:.31,h:.62,color:'#f4f4f2',kind:'projector'},
  hp435:{name:'HP LaserJet Pro MFP M435nw',w:.53,d:.455,h:.418,color:'#2b2c2e',kind:'laserprinter'},
  hp7612:{name:'HP OfficeJet 7612',w:.617,d:.505,h:.297,color:'#1c1d1f',kind:'inkjet'},
  part310:{name:'무타공 파티션 310',w:.31,d:.045,h:2.7,color:'#f4f4f1',kind:'polepart'},
  part406:{name:'무타공 파티션 406',w:.406,d:.045,h:2.7,color:'#f4f4f1',kind:'polepart'},
  part598:{name:'무타공 파티션 598',w:.598,d:.045,h:2.7,color:'#f4f4f1',kind:'polepart'},
  person150:{name:'사람 모형 150cm',w:.44,d:.3,h:1.5,color:'#9a9da1',kind:'person',ph:1.5},
  person172:{name:'사람 모형 172cm',w:.5,d:.32,h:1.72,color:'#9a9da1',kind:'person',ph:1.72},
  board:{name:'연결판 400×1200 (두께 20)',w:1.2,d:.4,h:.02,color:'#efe7d2',kind:'board'},
  westie:{name:'웨스티 봉식',w:.24,d:.56,h:.36,color:'#f7f5ef',kind:'dog'},
  doghouse:{name:'봉식이 집 (자작나무)',w:.52,d:.6,h:.56,color:'#f3f1ea',kind:'doghouse'},
  dogbowl:{name:'봉식이 밥그릇·물그릇 받침',w:.44,d:.2,h:.15,color:'#e6cfa4',kind:'dogbowl'},
  fabric:{name:'패브릭 가림막 (천장 고정)',w:.6,d:.06,h:2.7,color:'#eee7d8',kind:'fabricscreen'},
  rack153:{name:'아이보리 렉 153 (2단)',w:.81,d:.41,h:1.53,color:'#efe7d2',kind:'rack',tiers:2,gap:.42},
  rack213:{name:'아이보리 렉 213 (5단)',w:.81,d:.41,h:2.13,color:'#efe7d2',kind:'rack',tiers:5},
  fridge:{name:'위니아 레트로 냉장고',w:.545,d:.58,h:.895,color:'#efe6d2',kind:'fridge'},
  trash:{name:'분리수거 쓰레기통',w:.23,d:.355,h:.615,color:'#ece7dc',kind:'trashbin'},
  box3:{name:'우체국 박스 3호',w:.34,d:.25,h:.21,color:'#c49a6c',kind:'carton'},
  box4:{name:'우체국 박스 4호',w:.41,d:.31,h:.28,color:'#c49a6c',kind:'carton'},
  box5:{name:'우체국 박스 5호',w:.48,d:.38,h:.34,color:'#c49a6c',kind:'carton'},
  box6:{name:'우체국 박스 6호',w:.52,d:.48,h:.4,color:'#c49a6c',kind:'carton'},
  pstA41:{name:'블러 포스터 A4 #1',w:0.21,d:.003,h:0.297,color:'#ffffff',kind:'blurposter',seed:'A41'},
  pstA42:{name:'블러 포스터 A4 #2',w:0.21,d:.003,h:0.297,color:'#ffffff',kind:'blurposter',seed:'A42'},
  pstA43:{name:'블러 포스터 A4 #3',w:0.21,d:.003,h:0.297,color:'#ffffff',kind:'blurposter',seed:'A43'},
  pstA31:{name:'블러 포스터 A3 #1',w:0.297,d:.003,h:0.42,color:'#ffffff',kind:'blurposter',seed:'A31'},
  pstA32:{name:'블러 포스터 A3 #2',w:0.297,d:.003,h:0.42,color:'#ffffff',kind:'blurposter',seed:'A32'},
  pstA33:{name:'블러 포스터 A3 #3',w:0.297,d:.003,h:0.42,color:'#ffffff',kind:'blurposter',seed:'A33'},
  pstA21:{name:'블러 포스터 A2 #1',w:0.42,d:.003,h:0.594,color:'#ffffff',kind:'blurposter',seed:'A21'},
  pstA22:{name:'블러 포스터 A2 #2',w:0.42,d:.003,h:0.594,color:'#ffffff',kind:'blurposter',seed:'A22'},
  pstA23:{name:'블러 포스터 A2 #3',w:0.42,d:.003,h:0.594,color:'#ffffff',kind:'blurposter',seed:'A23'},
  spirebox:{name:'버마 금속 합 (뾰족 뚜껑)',w:.16,d:.16,h:.24,color:'#6b5530',kind:'spirebox'},
  bluepot:{name:'파란 화분 (긴 가지·열매)',w:.2,d:.2,h:1.0,color:'#3f8090',kind:'potplant',style:'stalk'},
  birdpot:{name:'극락조 화분 (회색 중형)',w:.6,d:.6,h:1.35,color:'#bdbab3',kind:'potplant',style:'bird'},
  aglaR:{name:'아글라오네마 화분 (빨강)',w:.3,d:.3,h:.48,color:'#f4f3ef',kind:'potplant',style:'aglaR'},
  aglaS:{name:'아글라오네마 화분 (점무늬)',w:.34,d:.34,h:.45,color:'#f4f3ef',kind:'potplant',style:'aglaS'},
  twigbowl:{name:'잔가지 둥근 화분',w:.3,d:.3,h:.36,color:'#f4f3ef',kind:'potplant',style:'twig'},
  plantbench:{name:'이케아 화분 받침대 (흰색)',w:.75,d:.32,h:.45,color:'#f2f1ec',kind:'plantbench'},
  rattanlamp:{name:'이케아 라탄 플로어 조명',w:.48,d:.48,h:.72,color:'#c99a5b',kind:'rattanlamp'},
  barchair:{name:'바 체어 (베이지)',w:.44,d:.47,h:1.05,color:'#d9cdb8',kind:'barchair'},
  alframe:{name:'알루미늄 프레임',w:1.1,d:.03,h:1.2,color:'#b9bcbf',kind:'alframe'},
  palmfan:{name:'야자잎 부채',w:.27,d:.01,h:.4,color:'#e9e6df',kind:'palmfan'},
  lamp134:{name:'래가무 클램프 LED 스탠드',w:.78,d:.22,h:.8,color:'#f4f4f1',kind:'desklamp'},
  mbp16:{name:'맥북프로 16인치',w:.3557,d:.2481,h:.0168,color:'#7c7e82',kind:'laptop'},
  pmzAir:{name:'플러스마이너스제로 공기청정기 C030',w:.2985,d:.2985,h:.503,color:'#e4e5e3',kind:'airpurifier'},
  mujiS:{name:'무인양품 서큘레이터 소형',w:.285,d:.214,h:.297,color:'#f3f3f1',kind:'circulator'},
  mujiL:{name:'무인양품 서큘레이터 대형',w:.331,d:.258,h:.376,color:'#f3f3f1',kind:'circulator'},
  greenshelf:{name:'초록 나무 선반장',w:.6,d:.23,h:.8,color:'#8db84a',kind:'greenshelf'},
  ledbar:{name:'막대형 LED 스탠드',w:.12,d:.12,h:1.2,color:'#e8eaec',kind:'ledbar'},
  mushlamp:{name:'주황 버섯 조명',w:.135,d:.135,h:.165,color:'#ff7a12',kind:'mushlamp'},
  flipclock:{name:'플립 시계',w:.22,d:.08,h:.2,color:'#f4f4f2',kind:'flipclock'},
  telescope:{name:'황동 망원경 (길이 40cm, 나무 삼각대)',w:.45,d:.26,h:.36,color:'#b39a58',kind:'telescope'},
  awardbk:{name:'한국에서 가장 아름다운 책 2022 상장',w:.3,d:.06,h:.214,color:'#8e918c',kind:'awardbk'},
  awardins:{name:'인스퍼어워드 골든페이퍼 상패',w:.1,d:.07,h:.2,color:'#5a3218',kind:'awardins'},
  awardkst:{name:'한국타이포그라피학회 최우수작품상',w:.26,d:.075,h:.19,color:'#c89a62',kind:'awardkst'},
  lute:{name:'동남아 현악기 (벽걸이)',w:.22,d:.08,h:.78,color:'#3b2417',kind:'lute'},
  congkak:{name:'Congkak 놀이판 (50%)',w:.53,d:.115,h:.18,color:'#8f4529',kind:'congkak'},
  exfrS:{name:'전시 액자 S (30×40)',w:.3,d:.03,h:.4,color:'#1d1d1b',kind:'exframe'},exfrM:{name:'전시 액자 M (50×65)',w:.5,d:.03,h:.65,color:'#1d1d1b',kind:'exframe'},exfrL:{name:'전시 액자 L (70×90)',w:.7,d:.035,h:.9,color:'#1d1d1b',kind:'exframe'},exfrW:{name:'전시 액자 가로 (90×60)',w:.9,d:.035,h:.6,color:'#1d1d1b',kind:'exframe'},
  peg120a:{name:'타공판 1200×500 (위)',w:1.2,d:.018,h:.5,color:'#f7f7f5',kind:'pegboard'},
  peg120b:{name:'타공판 1200×500 (아래)',w:1.2,d:.018,h:.5,color:'#f7f7f5',kind:'pegboard'},
  peg83a:{name:'타공판 830×590 (위)',w:.83,d:.018,h:.59,color:'#f7f7f5',kind:'pegboard'},
  peg83b:{name:'타공판 830×590 (아래)',w:.83,d:.018,h:.59,color:'#f7f7f5',kind:'pegboard'},
  pgsF60:{name:'타공판 일자 선반 60',w:.6,d:.15,h:.05,color:'#f4f4f2',kind:'pegshelf',style:'flat'},
  pgsF40:{name:'타공판 일자 선반 40',w:.4,d:.12,h:.05,color:'#f4f4f2',kind:'pegshelf',style:'flat'},
  pgsT40:{name:'타공판 턱 트레이 40',w:.4,d:.1,h:.06,color:'#f4f4f2',kind:'pegshelf',style:'tray'},
  pgsS40:{name:'타공판 경사 진열 선반 40',w:.4,d:.12,h:.08,color:'#f4f4f2',kind:'pegshelf',style:'slant'},
  pgsB30:{name:'타공판 수납 바구니 30',w:.3,d:.12,h:.1,color:'#f4f4f2',kind:'pegshelf',style:'box'},
  pgsC10:{name:'타공판 펜꽂이 컵',w:.1,d:.08,h:.11,color:'#f4f4f2',kind:'pegshelf',style:'cup'},
  pgsR40:{name:'타공판 두루마리 걸이 봉 40',w:.4,d:.12,h:.08,color:'#f4f4f2',kind:'pegshelf',style:'rod'},
  thai1:{name:'태국 삼각 쿠션 (검정·빨강)',w:.5,d:.8,h:.26,color:'#2a1716',kind:'thaicush',style:1},
  thai2:{name:'태국 삼각 쿠션 (빨강·검정)',w:.5,d:.8,h:.26,color:'#9e1b24',kind:'thaicush',style:2},
  pegH1:{name:'타공판 900×450 (위)',w:.9,d:.018,h:.45,color:'#f7f7f5',kind:'pegboard'},
  pegH2:{name:'타공판 900×450 (아래)',w:.9,d:.018,h:.45,color:'#f7f7f5',kind:'pegboard'},
  pegV:{name:'타공판 450×900 (세로)',w:.45,d:.018,h:.9,color:'#f7f7f5',kind:'pegboard'},
  hanger:{name:'옷 행거 (옷걸이 8개)',w:1.03,d:.26,h:1.36,color:'#f3f1ea',kind:'clothesrack'},
  imac27:{name:'아이맥 27인치 (2017)',w:.65,d:.203,h:.516,color:'#dfe1e4',kind:'imac'},
  mkbd:{name:'매직 키보드 (숫자 키패드)',w:.419,d:.115,h:.011,color:'#dfe1e4',kind:'keyboard'},
  mmouse:{name:'매직 마우스',w:.057,d:.114,h:.022,color:'#dfe1e4',kind:'mouse'},
  arker:{name:'아커 알루미늄 모니터 받침대',w:.54,d:.21,h:.075,color:'#dfe1e4',kind:'monstand'},
  pbBayon:{name:'사진 보드 바욘',w:1.03,d:.005,h:.727,color:'#f4f4f2',kind:'photoboard',img:'bayon'},
  pbBagan:{name:'사진 보드 바간',w:1.03,d:.005,h:.725,color:'#f4f4f2',kind:'photoboard',img:'bagan'},
  pbYaksha:{name:'사진 보드 약샤',w:.724,d:.005,h:1.03,color:'#f4f4f2',kind:'photoboard',img:'yaksha'},
  pbTerrace:{name:'사진 보드 다랑논',w:1.03,d:.005,h:.683,color:'#f4f4f2',kind:'photoboard',img:'terrace'},
  pbMap:{name:'지도 보드 (책이 바라보는 곳)',w:1.03,d:.005,h:.683,color:'#f4f4f2',kind:'photoboard',img:'seamap'},
  toteBlue:{name:'SAO 토트백 (파랑)',w:.4,d:.07,h:.7,color:'#1f52cc',kind:'totebag'},
  toteRed:{name:'SAO 토트백 (빨강)',w:.4,d:.07,h:.7,color:'#c4212b',kind:'totebag'},
  toteYellow:{name:'SAO 토트백 (노랑)',w:.4,d:.07,h:.7,color:'#efd85c',kind:'totebag'},
  toteKhaki:{name:'SAO 토트백 (카키)',w:.4,d:.07,h:.7,color:'#4d5730',kind:'totebag'},
  pbSAO:{name:'Southeast Asian Originals 로고 20cm',w:.2,d:.005,h:.2,color:'#111111',kind:'photoboard',img:'sao'},
  pbS2B:{name:'Studio2B 로고 20cm',w:.2,d:.005,h:.2,color:'#ffffff',kind:'photoboard',img:'s2b'},
  pbX:{name:'콜라보 X 표시',w:.06,d:.005,h:.06,color:'#ffffff',kind:'photoboard',img:'collabx'},
  phonestand:{name:'스마트폰 거치대 (알루미늄)',w:.085,d:.11,h:.15,color:'#b9bcc0',kind:'phonestand'},
  coffeemug:{name:'유리 머그 (커피)',w:.11,d:.085,h:.095,color:'#f4f4f2',kind:'coffeemug'},
  pbLogo:{name:'소장각 로고 포스터 10cm',w:.1,d:.005,h:.1,color:'#fff100',kind:'photoboard',img:'sjlogo'},
  pbApply:{name:'BKKDW 투어 포스터 (신청)',w:.42,d:.005,h:.525,color:'#f4f4f2',kind:'photoboard',img:'apply'},
  pbPoster:{name:'소장각 그래픽 보드',w:1.03,d:.005,h:1.458,color:'#1b1b1b',kind:'photoboard',img:'sjgposter'},
  mw:{name:'보겔 레트로 전자레인지',w:.44,d:.34,h:.27,color:'#f1ece0',kind:'microwave'},
  crateB:{name:'플라스틱 박스 파랑 (높이 20)',w:.6,d:.4,h:.2,color:'#1e8fe3',kind:'crate'},
  crateY:{name:'플라스틱 박스 노랑 (높이 15)',w:.6,d:.4,h:.15,color:'#f3c22c',kind:'crate'},
  peak20:{name:'캐리어 피크 20형 (블랙)',w:.38,d:.24,h:.585,color:'#2c2d30',kind:'suitcase',style:'peak20'},
  peak26:{name:'캐리어 피크 26형 (아이보리)',w:.49,d:.275,h:.735,color:'#e8e3d5',kind:'suitcase',style:'peak'},
  rango66:{name:'캐리어 랑고 66cm (허니비)',w:.485,d:.29,h:.71,color:'#e9b928',kind:'suitcase',style:'rango'},
  arch5:{name:'아치형 병풍 파티션 (5칸)',w:1.64,d:.3,h:1.23,color:'#d9a62a',kind:'archfold'},
  drawer13:{name:'약장 (13칸)',w:.25,d:.16,h:1.0,color:'#f2ecdc',kind:'drawercab'},
  namestamp:{name:'문자 도장 (파란 받침대)',w:.22,d:.14,h:.1,color:'#1f5fd6',kind:'namestamp'},
  onyx8:{name:'하만카돈 오닉스 스튜디오 8',w:.312,d:.164,h:.276,color:'#ddd6ca',kind:'speaker'},
};
const KINDS={telescope:'망원경',exframe:'액자',congkak:'놀이판',ledbar:'LED 스탠드',mushlamp:'버섯 조명',flipclock:'시계',awardbk:'상장',awardins:'상패',awardkst:'상패',lute:'악기',namestamp:'문자 도장',spirebox:'금속 합',potplant:'화분',plantbench:'화분 받침대',rattanlamp:'라탄 조명',barchair:'바 체어',alframe:'알루미늄 프레임',palmfan:'부채',desklamp:'클램프 조명',laptop:'노트북',airpurifier:'공기청정기',circulator:'서큘레이터',greenshelf:'초록 나무 선반장',blurposter:'블러 포스터',pegshelf:'타공판 선반',thaicush:'삼각 쿠션',pegboard:'타공판',clothesrack:'옷 행거',imac:'일체형 컴퓨터',keyboard:'키보드',mouse:'마우스',monstand:'모니터 받침대',photoboard:'사진 보드',microwave:'전자레인지',crate:'플라스틱 박스',suitcase:'캐리어',archfold:'병풍 파티션',drawercab:'서랍장',speaker:'스피커',box:'상자형',cabinet:'수납장',desk:'책상·테이블',shelf:'책장',chair:'의자',system000:'시스템 선반',doghouse:'강아지 집',dogbowl:'강아지 밥그릇',carton:'골판지 상자',books:'책 묶음',armchair:'암체어',rocker:'흔들의자',lacquer:'칠기 상자',curtaincab:'커튼 수납장',steelrack:'스틸 선반',plant:'화분',screen:'천장 스크린',projector:'천장 프로젝터',laserprinter:'레이저 프린터',inkjet:'잉크젯 프린터',polepart:'천장 고정 파티션',rack:'스틸 렉',fridge:'냉장고',trashbin:'쓰레기통',housecab:'유리 장식장',cabopen:'위 빈칸 수납장',sink:'싱크대',motiondesk:'모션 데스크',taskchair:'회전의자',folddesk:'접이식 책상',wallshelf:'벽 선반',fabricscreen:'패브릭 가림막',person:'사람 모형',dog:'강아지',board:'연결판',extinguisher:'소화기',quattro:'콰트로 데스크',shellchair:'쉘 의자',stool:'쌓는 스툴'};
const clone=o=>JSON.parse(JSON.stringify(o));
let types=clone(BASE);
function clampN(v,a,b){v=+v;return isFinite(v)?Math.min(b,Math.max(a,v)):a;}
function cleanType(c,base){return{name:String(c.name||(base&&base.name)||'가구').slice(0,20),w:clampN(c.w,.05,4),d:clampN(c.d,.004,4),h:clampN(c.h,.02,2.7),
  color:/^#[0-9a-f]{6}$/i.test(c.color)?c.color:((base&&base.color)||'#c9b48f'),kind:KINDS[c.kind]?c.kind:((base&&base.kind)||'box'),
  cols:Math.round(clampN(c.cols||(base&&base.cols)||2,1,6)),mag:c.mag!=null?!!c.mag:!!(base&&base.mag),tiers:Math.round(clampN(c.tiers||(base&&base.tiers)||5,2,8)),gap:c.gap!=null?clampN(c.gap,.1,2):(base&&base.gap!=null?base.gap:null),style:/^[a-z0-9]{1,12}$/.test(c.style||'')?c.style:(base&&base.style)||undefined,img:/^[a-z0-9]{1,16}$/.test(c.img||'')?c.img:(base&&base.img)||undefined,seed:/^[A-Za-z0-9]{1,12}$/.test(c.seed||'')?c.seed:(base&&base.seed)||undefined,custom:!base};}
function sysP(T,dm,it){const{w,d,h}=dm,post=.035,nb=Math.max(1,Math.round((w-post)/(.8+post))),bw=(w-(nb+1)*post)/nb,two=d>=.6,sd=two?d/2-.02:d-.06,sh=Math.min(it&&it.shD?it.shD:.25,sd),pz=two?0:-d/2+.02;
  return{post,nb,bw,two,sd,sh,pz,S:[.32,.77,1.22,1.67].filter(v=>v<h-.3),sides:two?[1,-1]:[1],cx:j=>-w/2+post+bw/2+j*(bw+post)};}
// 선반 깊이: 맨 아랫칸 서랍을 없앤 자리는 30cm, 나머지는 선택한 깊이(기본 25, 20/30 선택)
function ndr(it,s,j){return !!(it&&(it.noDr||(Array.isArray(it.noDrJ)&&it.noDrJ.includes(j))||(Array.isArray(it.noDrK)&&it.noDrK.includes(secKey(s,j)))));}
function drDoorAt(it,s,j){return !!(it&&((Array.isArray(it.drDoor)&&it.drDoor.includes(j))||(Array.isArray(it.drDoorK)&&it.drDoorK.includes(secKey(s,j)))));}
function sysDrSet(it,s,j,o){const P=sysP(types[it.type],dimsOf(it),it),K=[];for(const s2 of P.sides)for(let j2=0;j2<P.nb;j2++)K.push([s2,j2]);const nd=K.filter(([a,b])=>ndr(it,a,b)).map(([a,b])=>secKey(a,b)),dd=K.filter(([a,b])=>drDoorAt(it,a,b)).map(([a,b])=>secKey(a,b)),k=secKey(s,j);let N=new Set(nd),D=new Set(dd);if(o.off!=null){o.off?N.add(k):N.delete(k);}if(o.door!=null){o.door?D.add(k):D.delete(k);}delete it.noDr;delete it.noDrJ;delete it.drDoor;if(N.size)it.noDrK=[...N].sort();else delete it.noDrK;if(D.size)it.drDoorK=[...D].sort();else delete it.drDoorK;}
function shAt(P,k,it,j){return P.sh;}
function slotKind(T,s,j,k,it){if(k===0)return ndr(it,s,j)?'none':'drawer';return T.mag&&s===1&&j===0&&(k===1||k===2)?'mag':'flat';}
// 소장각 책 (웹사이트 기준 실제 크기 mm, 가장자리 색 = 표지 바탕색)
const BKEN={"1": "Khmer Character Travels", "2": "Myanmar 8 Days", "3": "Songs of Near and Far Away", "4": "Thailand Stationery", "5": "The Language Art of Friendship", "7": "Live Long and Prosper even in this warm winter", "8": "Todak Todak Mamuang", "10": "India, Conflict and coexistence", "12": "I work in Senegal", "13": "Aesthetics of Alteration", "15": "Inside Paragraphs", "16": "Selamat Datang - Welcome: Typographic streetscapes in Malaysia", "18": "MobType", "19": "Fresh Cuts", "20": "Local Bus Challenge", "23": "On Publishing Practice & Thoughts", "26": "A Story of Gandhara", "27": "Notes on RISO: A Printing Method and a Tool for Publishing", "28": "Laos Spoon", "29": "Parallax and Jet Lag", "30": "Shape of Living", "31": "The Circuit to Circulate: On How Art Book Fairs Calculate"};
const BOOKS=[[1,"크메르 문자 기행",125,180,"#e84b07"],[2,"미얀마 8요일력",180,234,"#1a1a18"],[3,"멀고도 가까운 노래들",224,288,"#e5d8c4"],[4,"태국 문방구",137,205,"#39d531"],[5,"우정의 언어 예술",188,248,"#cad1d3"],[7,"Live Long and Prosper even in this Warm Winter",150,200,"#8bbdd9"],[8,"토닥토닥 마무앙",176,176,"#ffffff"],[10,"인도, 대립과 공존",140,210,"#ee6300"],[12,"나 세네갈로 출근하고 올게",125,185,"#f2ede5"],[13,"수선의 미학",120,160,"#1c2735"],[15,"인사이드 패러그래프",225,152,"#0f0506"],[16,"환영광림",188,240,"#1a1114"],[18,"몹타입",152,224,"#002f68"],[19,"Fresh Cuts",81,162,"#ffffff"],[20,"시내버스 챌린지",152,188,"#008dc5"],[23,"On Publishing Practice & Thoughts",147,204,"#de7083"],[26,"간다라 이야기",152,225,"#ffffff"],[27,"Notes on RISO: A Printing Method and a Tool for Publishing",115,190,"#fcfbfc"],[28,"라오스 스푼",128,186,"#276992"],[29,"시차와 시차",110,180,"#3d1d58"],[30,"사는 모양",105,148,"#ff6925"],[31,"순환의 고리: 아트북 페어의 수익 구조에 대하여",130,160,"#fff200"]].map(([n,t,w,h,c])=>({n,t,w,h,c})),BKM={};for(const b of BOOKS){b.te=BKEN[b.n]||b.t;BKM[b.n]=b;}const bT=b=>L(b.t,b.te);
const secKey=(s,j)=>(s>0?'f':'b')+j;
function placedBooks(){const u=new Set();for(const it of items){for(const k in(it.cfg||{}))for(const e of(it.cfg[k].L||[])){for(const n of(e[2]||[]))u.add(n);for(const r of(e[3]||[]))for(const n of(r||[]))u.add(n);}for(const k in(it.cb||{}))for(const r of it.cb[k])for(const n of(r||[]))u.add(n);}return u;}
// 칸(앞/뒤 × 왼/오른)마다 선반 목록: k=0 맨 아래 캐비닛(서랍)/선반, 그 위는 cfg로 높이·종류(f 평선반, d 디스플레이)·책 지정
function secShelves(T,P,s,j,it){const out=ndr(it,s,j)?[]:[{k:0,y:P.S[0],t:'drawer'}],cf=it&&it.cfg&&it.cfg[secKey(s,j)];
  if(cf&&Array.isArray(cf.L))cf.L.forEach((e,i)=>out.push({k:i+1,y:e[0]/100,t:e[1]==='d'?'mag':'flat',bk:e[2]||[],rows:e[1]==='d'?null:(e[3]||null),cust:1}));
  else P.S.slice(1).forEach((sy,i)=>out.push({k:i+1,y:sy,t:slotKind(T,s,j,i+1,it)}));return out;}
/* v251: 표지 마감 — 거친 종이(무코팅) / 무광 코팅 / 그 밖은 유광 코팅 */const BK_RAW=new Set([5,13]),BK_MATTE=new Set([3,7,8,10,15,16,18,19,23,27,28,30]);function bkRough(n){n=+n;return BK_RAW.has(n)?.96:BK_MATTE.has(n)?.72:.3;}
const BKMAT={};function bookMesh(n,th,face,it){const b=BKM[n];if(!b)return null;const ek='e'+b.c;
  if(!BKMAT[ek])BKMAT[ek]=new THREE.MeshStandardMaterial({color:new THREE.Color(b.c),roughness:.82});
  if(!BKMAT[n])BKMAT[n]=new THREE.MeshStandardMaterial({map:photoTex('bk/'+n),roughness:bkRough(n)});
  const m=Array(6).fill(BKMAT[ek]);m[face]=BKMAT[n];const me=new THREE.Mesh(new THREE.BoxGeometry(bkD(it,n).w,bkD(it,n).h,th),m);me.castShadow=true;me.userData.bk=n;return me;}
const bkTh=(it,n)=>((it.bth&&+it.bth[n])||10)/1000;
const bkD=(it,n)=>{const o=it&&it.bsz&&it.bsz[n],b=BKM[n];return{w:(o?o[0]:b.w)/1000,h:(o?o[1]:b.h)/1000};};
const bkW=(ns,it)=>ns.reduce((a,n)=>a+(BKM[n]?bkD(it,n).w:0),0)+.008*Math.max(0,ns.length-1);
// 선반/캐비닛 윗면에 책 2행(뒷줄·앞줄)으로 눕혀 놓기, 표지가 위로
function lyRows(g,it,R,cx,z0,s,dz,Y,P,tag,tilt){const rows=[0,1].map(r=>(R[r]||[]).map((n,i)=>({n,r,i})).filter(o=>BKM[o.n])),C45=Math.SQRT1_2,AV=P.bw-.02,AL=tag&&it.rowAl&&it.rowAl[tag];
  const W_=o=>bkD(it,o.n).w,H_=o=>bkD(it,o.n).h,T_=o=>bkTh(it,o.n),dep=o=>tilt?(H_(o)+T_(o))*C45:H_(o);
  /* 뒷줄(윗줄)은 왼쪽 정렬로 앞줄 책을 피해 놓고, 앞줄과 겹칠 수밖에 없는 뒷줄 책은 앞줄(아랫줄)로 내려 놓음 */
  let over=new Set(),front,xF,back,xB,dE;
  for(let it_=0;it_<=rows[0].length;it_++){front=rows[1].concat(rows[0].filter(o=>over.has(o)));back=rows[0].filter(o=>!over.has(o));
    xF=bkRow(front.map(o=>o.n),AV,it);if(AL&&front.length){const L0=xF[0]-W_(front[0])/2,R0=xF[xF.length-1]+W_(front[front.length-1])/2;if(R0-L0<=AV+1e-6){const sh=AL==='r'?AV/2-R0:-AV/2-L0;for(let i=0;i<xF.length;i++)xF[i]+=sh;}}
    dE=.012+Math.max(0,...back.map(dep));const blk=front.map((o,i)=>({a:xF[i]-W_(o)/2-.004,b:xF[i]+W_(o)/2+.004,back:dz-.02-H_(o)}));
    xB=[];let bad=null,x=-AV/2;for(const o of back){const w=W_(o),reach=tilt?dE:.012+dep(o);let c=x+w/2,ok=false;
      for(let k=0;k<400&&c+w/2<=AV/2+1e-6;k++){const q=blk.find(q=>q.back<reach&&c-w/2<q.b&&c+w/2>q.a);if(!q){ok=true;break;}c=q.b+w/2;}
      if(!ok){if(!bad)bad=o;c=x+w/2;}xB.push(c);x=c+w/2+.008;}
    if(!bad)break;over.add(bad);}
  const hbF=Math.max(0,...front.map(H_)),hbB=Math.max(0,...back.map(H_)),zB=.012+hbB/2,zF=dz-.006-hbF/2;
  const put=(o,x,vr,k)=>{const n=o.n,bh=H_(o),t_=T_(o),me=bookMesh(n,t_,4,it),gp=new THREE.Group();if(!me)return;if(tag)me.userData.bloc=tag+'|'+o.r+'|'+o.i;me.rotation.x=-Math.PI/2;
    if(tilt&&vr===0){const tg=new THREE.Group();tg.add(me);tg.rotation.x=Math.PI/4;gp.add(tg);gp.rotation.y=s>0?0:Math.PI;gp.position.set(cx+s*x,Y+(bh+t_)*C45/2+.0005*k,z0+s*(dE-(bh+t_)*C45/2));g.add(gp);return;}
    gp.add(me);gp.rotation.y=s>0?0:Math.PI;/* 앞줄: 선반 앞끝에서 2cm 안쪽 선에 앞모서리를 맞춤 · 뒷줄: 기둥 쪽에 맞춤 */gp.position.set(cx+s*x,Y+t_/2+.0005*k,z0+s*(vr?dz-.02-bh/2:.012+bh/2));g.add(gp);};
  back.forEach((o,k)=>put(o,xB[k],0,k));front.forEach((o,k)=>put(o,xF[k],1,k));}
// 한 줄에 놓을 책들의 가로 위치(보는 사람 왼쪽→오른쪽). 폭이 넘치면 조금씩 겹쳐 놓음
/* v260: 디스플레이 선반 카테고리 태그 — 노란 정사각 카드, 검정 영문 대문자 condensed, 책 표지처럼 선반 맨 왼쪽에 기대 놓음 */
const TAGW=.085,TAGMAT={};function shTag(it,key,k){const c=it&&it.cfg&&it.cfg[key];const v=c&&c.T&&c.T[k];return typeof v==='string'&&v.trim()?v.trim().toUpperCase().slice(0,32):'';}
function tagMat(t){if(TAGMAT[t])return TAGMAT[t];const S=512,cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d');x.fillStyle='#ffd21f';x.fillRect(0,0,S,S);
  const words=t.split(/\s+/).filter(Boolean),F=(sz)=>`800 ${sz}px "Oswald","Roboto Condensed","Arial Narrow","Helvetica Neue",Arial,sans-serif`,SQ=.7,maxW=S*.84;let lines=[],sz=150;
  for(;sz>=40;sz-=6){x.font=F(sz);lines=[];let cur='';for(const w of words){const tr=cur?cur+' '+w:w;if(x.measureText(tr).width*SQ<=maxW||!cur)cur=tr;else{lines.push(cur);cur=w;}}if(cur)lines.push(cur);if(lines.length*sz*1.0<=S*.8&&lines.every(l=>x.measureText(l).width*SQ<=maxW))break;}
  x.fillStyle='#111';x.textBaseline='middle';x.textAlign='center';const lh=sz*1.0,y0=S/2-(lines.length-1)*lh/2;lines.forEach((l,i)=>{x.save();x.translate(S/2,y0+i*lh);x.scale(SQ,1);x.fillText(l,0,sz*.04);x.restore();});
  const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=4;const pap=M({color:0xf2c200,roughness:.8});const m=new THREE.MeshStandardMaterial({map:tx,roughness:.75});return TAGMAT[t]=[pap,pap,pap,pap,m,m];}
/* v261: 관절 있는 손 — 손바닥·엄지·네 손가락(두 마디). 손목이 원점, 손가락은 +y, 손바닥 면은 +z */
const HGEO={s:new THREE.SphereGeometry(1,18,12),c:new THREE.CylinderGeometry(1,1,1,14,1)};
function mkHand(m,A,o){o=o||{};const side=o.side||1,L1=3.2*A,W=1.9*A,T=.68*A,Lt=1.3*A;
  /* v263: 손가락을 따로 두지 않고 길쭉한 손바닥 하나가 손가락 역할 + 옆에 붙은 엄지 */
  const H=new THREE.Group(),E=(par,rx,ry,rz,x,y,z,rzr)=>{const me=new THREE.Mesh(HGEO.s,m);me.scale.set(rx,ry,rz);me.position.set(x,y,z);if(rzr)me.rotation.z=rzr;me.castShadow=true;me.userData.hd=1;par.add(me);return me;};
  E(H,A*.74,A*.5,A*.62,0,A*.12,0);E(H,W*.5,L1*.52,T*.5,0,L1*.5,0);E(H,T*.42,Lt*.55,T*.44,side*W*.42,L1*.3,0,-side*.42);
  H.userData.hand={F:null,curl:0,L1,W,T};return H;}
function handCurl(H,c){}
/* 팔 끝(el→wr)에 손 붙이기. mode: hang(손바닥 안쪽) up(손바닥 위) down(아래) hold(쥐기) wave(앞) */
function handAt(par,el,wr,A,m,sx,mode){const V=(a,b,c)=>new THREE.Vector3(a,b,c),y=wr.clone().sub(el).normalize();
  const N0={hang:V(-sx,0,0),up:V(0,1,0),down:V(0,-1,0),hold:V(-sx,.6,.2),wave:V(0,0,1)}[mode]||V(-sx,0,0),T0={hang:V(0,0,1),up:V(sx,0,0),down:V(-sx,0,0),hold:V(0,1,.4),wave:V(-sx,0,0)}[mode]||V(0,0,1);
  let z=N0.clone().addScaledVector(y,-N0.dot(y));if(z.lengthSq()<1e-4)z=V(0,0,1).addScaledVector(y,-y.z);z.normalize();const x=new THREE.Vector3().crossVectors(y,z),side=x.dot(T0)>=0?1:-1;
  const curl={hang:.28,up:.3,down:.22,hold:.7,wave:.04}[mode]??.3,tc={hang:.3,up:.55,down:.25,hold:.85,wave:.1}[mode]??.3;
  const H=mkHand(m,A,{side,curl,thumb:tc});H.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));H.position.copy(wr).addScaledVector(y,-A*.15);H.userData.sx=sx;par.add(H);return H;}
function handMode(pose){return pose==='read'||pose==='sitread'?'up':pose==='sittype'?'down':'hang';}
function bkRow(ns,avail,it){const ws=ns.map(n=>bkD(it,n).w),g=.008,W=ws.reduce((a,b)=>a+b,0)+g*(ns.length-1);
  if(W<=avail){let x=-W/2;return ws.map(w=>{const c=x+w/2;x+=w+g;return c;});}
  if(ns.length<2)return[0];const st=(avail-ws[0]/2-ws[ws.length-1]/2)/(ns.length-1);return ws.map((w,i)=>-avail/2+ws[0]/2+i*st);}
const STKK={stool:.05,shellchair:.06,crate:-1}; // 한 개 더 쌓일 때 늘어나는 높이 (-1: 상자 높이만큼 그대로 쌓임)
const stkStep=(T,h)=>STKK[T.kind]>0?STKK[T.kind]:h;const stkName=K=>K==='stool'?'스툴':K==='crate'?'박스':'의자'; // 한 개 더 쌓일 때 늘어나는 높이
const STK=STKK.stool;
const MPART={w:.8,h:.6,t:.015,drop:.12}; // 모션 데스크 옆 파티션: 너비 80, 높이 60, 두께 1.5cm, 상판 아래로 12cm
const FOLDD=.12; // 접었을 때 깊이
const SITP=new Set(['sit','sitread','sittype']);
function personGeo(it){const T=types[it.type],H=it.h||T.h,s=H/1.72,sit=SITP.has(it.pose),sh=it.sh!=null?it.sh:.45,hipY=sit?sh+.055*s:.53*H,d=sit?.66*s:.32*s;return{H,s,sit,sh,hipY,d,w:(it.w||T.w),hz:sit?-d/2+.11*s:0,top:sit?hipY+(H-.53*H):H};}
// 아치형 병풍 파티션: 5칸(폭 40, 높이 123, 두께 1) — 상태 fs: 0 지그재그, 1 접힘, 2 ㄱ자(3+2), 3 일자
const ARCH={P:.4,t:.01,n:5,foot:{l:.36,h:.15,t:.012}};
function archLayout(fs){const{P,n}=ARCH,segs=[];let x=0,z=0;
  for(let i=0;i<n;i++){let a;if(fs===1){const sx=i%2?P:0;segs.push({x:sx,z:i*.014,a:i%2?Math.PI:0});continue;}
    a=fs===0?(i%2?-1:1)*35*Math.PI/180:fs===2?(i<3?0:-Math.PI/2):fs===4?(i<4?0:-Math.PI/2):0;segs.push({x,z,a});x+=P*Math.cos(a);z-=P*Math.sin(a);}
  const ends=[];{const s0=segs[0],sl=segs[n-1];ends.push({x:s0.x,z:s0.z,a:s0.a});ends.push({x:sl.x+P*Math.cos(sl.a),z:sl.z-P*Math.sin(sl.a),a:sl.a});}
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const add=(px,pz)=>{x0=Math.min(x0,px);x1=Math.max(x1,px);z0=Math.min(z0,pz);z1=Math.max(z1,pz);};
  for(const s of segs){const ex=s.x+P*Math.cos(s.a),ez=s.z-P*Math.sin(s.a),nx=Math.sin(s.a)*.005,nz=Math.cos(s.a)*.005;add(s.x+nx,s.z+nz);add(s.x-nx,s.z-nz);add(ex+nx,ez+nz);add(ex-nx,ez-nz);}
  
  const cx=(x0+x1)/2,cz=(z0+z1)/2;for(const s of segs){s.x-=cx;s.z-=cz;}for(const e of ends){e.x-=cx;e.z-=cz;}
  return{segs,ends,w:Math.max(.01,x1-x0),d:Math.max(.01,z1-z0)};}
function archGeo(){if(archGeo.g)return archGeo.g;const{P,t}=ARCH,H=1.23,r=P/2,sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(P,0);sh.lineTo(P,H-r);sh.absarc(r,H-r,r,0,Math.PI,false);sh.lineTo(0,0);
  const ex=new THREE.ExtrudeGeometry(sh,{depth:t,bevelEnabled:false,curveSegments:24});ex.translate(0,0,-t/2);const face=new THREE.ShapeGeometry(sh,24);
  const fs=new THREE.Shape();const L=ARCH.foot.l,FH=ARCH.foot.h,rr=.06;fs.moveTo(-L/2,0);fs.lineTo(L/2,0);fs.lineTo(L/2,FH-rr);fs.quadraticCurveTo(L/2,FH,L/2-rr,FH);fs.lineTo(-L/2+rr,FH);fs.quadraticCurveTo(-L/2,FH,-L/2,FH-rr);fs.lineTo(-L/2,0);
  const foot=new THREE.ExtrudeGeometry(fs,{depth:ARCH.foot.t,bevelEnabled:false,curveSegments:8});foot.translate(0,0,-ARCH.foot.t/2);
  return archGeo.g={ex,face,foot,H};}
function dimsOf(it){const T=types[it.type],h=it.h||T.h;if(T.kind==='potplant'){const k=it.sc||1,pd=POTD[T.style]||T.w;return{w:pd*k,d:pd*k,h:T.h*k};}if(T.kind==='barchair')return{w:T.w,d:T.d,h:BAR_S[it.lv==null?1:it.lv]+.35};if(T.kind==='desklamp')return{w:T.w,d:T.d,h:LAMP_H[it.lv==null?2:it.lv]};if(T.kind==='laptop')return it.open?{w:T.w,d:T.d+MB_BK,h:MB_BH+T.d*Math.sin(MB_A)}:{w:T.w,d:T.d,h:T.h};if(T.kind==='thaicush')return it.folded?{w:T.w,d:CUSH_FD,h:.473}:{w:T.w,d:T.d,h:T.h};if(T.kind==='archfold'){const L=archLayout(it.fs|0);return{w:L.w,d:L.d,h:1.23,fs:it.fs|0};}if(T.kind==='person'){const P=personGeo(it);return{w:P.w,d:P.d,h:P.top};}if(T.kind==='folddesk'&&it.stand)return{w:h,d:FOLDD,h:it.w||T.w,stand:true};if(T.kind==='folddesk'&&it.folded)return{w:it.w||T.w,d:FOLDD,h};if(T.kind==='motiondesk'){const n=(it.noL?0:1)+(it.noR?0:1);return{w:(it.w||T.w)+n*MPART.t,d:Math.max(it.d||T.d,n?MPART.w:0),h};}return{w:it.w||T.w,d:it.d||T.d,h:STKK[T.kind]?h+((it.n||1)-1)*stkStep(T,h):h};}
/* v270 망원경 재질: 세월 먹은 황동(얼룩·긁힘), 널링 링, 붉은 갈색 나무결 — 한 번만 만들어 같이 씀 */
let TELM=null;
function telMats(){if(TELM)return TELM;const rnd=(a,b)=>a+Math.random()*(b-a);
  const brass=cvTex(512,256,(x,w,h)=>{x.fillStyle='#bfa462';x.fillRect(0,0,w,h);
    for(let i=0;i<120;i++){const cx=rnd(0,w),cy=rnd(0,h),r=rnd(4,26),gr=x.createRadialGradient(cx,cy,0,cx,cy,r),dk=Math.random()<.55;gr.addColorStop(0,dk?`rgba(110,84,40,${rnd(.06,.2)})`:`rgba(222,200,134,${rnd(.08,.22)})`);gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(cx-r,cy-r,r*2,r*2);}
    for(let i=0;i<18;i++){const cx=rnd(0,w),cy=rnd(0,h),r=rnd(4,22),gr=x.createRadialGradient(cx,cy,0,cx,cy,r);gr.addColorStop(0,`rgba(104,108,66,${rnd(.05,.14)})`);gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(cx-r,cy-r,r*2,r*2);}
    x.lineWidth=.6;for(let i=0;i<260;i++){x.strokeStyle=Math.random()<.5?`rgba(235,215,150,${rnd(.08,.25)})`:`rgba(70,52,24,${rnd(.08,.2)})`;const y0=rnd(0,h),x0=rnd(0,w);x.beginPath();x.moveTo(x0,y0);x.lineTo(x0+rnd(-30,30),y0+rnd(-3,3));x.stroke();}
    const id=x.getImageData(0,0,w,h),d=id.data;for(let i=0;i<d.length;i+=4){const n=rnd(-9,9);d[i]+=n;d[i+1]+=n;d[i+2]+=n*.7;}x.putImageData(id,0,0);});
  brass.wrapS=brass.wrapT=THREE.RepeatWrapping;
  const knT=cvTex(256,16,(x,w,h)=>{for(let i=0;i<w;i+=4){x.fillStyle='#8a7238';x.fillRect(i,0,2,h);x.fillStyle='#d2b972';x.fillRect(i+2,0,2,h);}});
  const wood=cvTex(64,512,(x,w,h)=>{x.fillStyle='#8a4528';x.fillRect(0,0,w,h);for(let i=0;i<46;i++){const xx=rnd(0,w),ww=rnd(.6,3);x.fillStyle=Math.random()<.5?`rgba(60,22,10,${rnd(.12,.32)})`:`rgba(176,98,58,${rnd(.12,.32)})`;x.beginPath();x.moveTo(xx,0);for(let y=0;y<=h;y+=32)x.lineTo(xx+Math.sin(y/70+i)*rnd(1,3),y);x.lineTo(xx+ww,h);x.lineTo(xx+ww,0);x.fill();}
    for(let i=0;i<6;i++){const cy=rnd(0,h),gr=x.createLinearGradient(0,cy-30,0,cy+30);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,'rgba(120,52,26,.35)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,cy-30,w,60);}});
  const wood2=wood.clone();wood2.needsUpdate=true;
  const lk=new THREE.TorusGeometry(.0021,.00055,5,10);lk.rotateY(Math.PI/2);lk.scale(1,1,1.5);
  const mk=o=>{const m=new THREE.MeshStandardMaterial(o);m.userData.envB=.9;return m;};
  TELM={br:mk({map:brass,color:0xffffff,metalness:.82,roughness:.42}),brD:mk({map:brass,color:0xc9b48a,metalness:.8,roughness:.5}),kn:mk({map:knT,bumpMap:knT,bumpScale:.002,color:0xffffff,metalness:.85,roughness:.38}),
    wd:new THREE.MeshStandardMaterial({map:wood,roughness:.42,metalness:0}),wd2:new THREE.MeshStandardMaterial({map:wood2,color:0xd9c3b8,roughness:.55}),dk:new THREE.MeshStandardMaterial({color:0x1d1710,roughness:.8}),
    gl:new THREE.MeshStandardMaterial({color:0x2b3b44,metalness:.2,roughness:.05,envMapIntensity:1.2}),ch:mk({color:0xb8a470,metalness:.85,roughness:.35}),lk};
  return TELM;}
/* 경통 방향: it._ay(좌우, 라디안) · it._ae(위아래), 초점 it._df(디옵터 1/거리) 만큼 드로 튜브가 빠짐 */
function telAim(g,it){const T=g&&g.userData.tel;if(!T)return;T.yawG.rotation.y=it._ay||0;T.tilt.rotation.z=it._ae==null?.05:it._ae;const dr=g.userData.telDraw;if(dr)dr.position.x=-Math.min(.03,(it._df||0)*.012);}
function build(T,dm,it){const M=MB;
  const g=new THREE.Group(),c=new THREE.Color(T.color),mat=M({color:c,roughness:.6}),dk=M({color:c.clone().multiplyScalar(.85),roughness:.65});
  const hm=M({color:0x9a9da1,metalness:.6,roughness:.3}),{w,d,h}=dm;
  if(T.kind==='wallshelf'){
    // 레어로우 벽 선반: 벽에 붙는 세로 레일 2개(1200) + 턱 없는 판판한 흰 스틸 선반, 선반은 레일에서 앞으로 나옴
    const wh=M({color:c,roughness:.45,metalness:.15}),rail=M({color:c.clone().multiplyScalar(.95),roughness:.4,metalness:.3}),slot=M({color:0x9a9a96,roughness:.6});
    const rx=w/2-.06,rz=-d/2+.012;for(const sx of[-1,1]){bx(.025,h,.024,rail,sx*rx,h/2,rz,g,true);for(let y=.05;y<h-.03;y+=.025)bx(.008,.012,.002,slot,sx*rx,y,rz+.0125,g);}
    for(const y of wsLv(h)){bx(w,.012,d-.03,wh,0,y+.006,.015,g,true); // 앞뒤 턱 없는 판판한 선반판
      for(const sx of[-1,1])bx(.012,.05,d-.04,wh,sx*rx,y-.02,.01,g);}
  }else if(T.kind==='folddesk'&&it&&it.stand){
    // 접은 책상을 90° 옆으로 세움: 한쪽 다리 틀이 바닥에 닿고 상판 긴 변이 위로 — 바닥 면적 최소
    const H0=it.h||T.h,W0=it.w||T.w,inner=build(T,{w:W0,d:FOLDD,h:H0},{...it,stand:false,folded:true});inner.rotation.z=Math.PI/2;inner.position.set(H0/2,W0/2,0);g.add(inner);
  }else if(T.kind==='folddesk'){
    // 접이식 책상: 흰 사각 스틸 프레임(옆면 사각 틀 + 아래 뒤 가로대), 뒤쪽 6cm 고정판 + 접히는 상판
    const tw=w,td=it&&it.d||T.d,t=.025,tb=.025,fr=M({color:0xf3f3f0,roughness:.35,metalness:.25}),top=M({color:c,roughness:.45}),seam=M({color:0xcfcfca,roughness:.6}),ft=M({color:0x2a2a2a,roughness:.6});
    const lx=tw/2-.03,ly=h-t;
    if(!(it&&it.folded)){const zf=td/2-.04,zb=-td/2+.05;
      bx(tw,t,td,top,0,h-t/2,0,g,true);bx(tw-.004,.002,.004,seam,0,h+.0005,-td/2+.06,g);
      for(const sx of[-1,1]){const x=sx*lx;for(const z of[zf,zb]){bx(tb,ly,tb,fr,x,ly/2,z,g,true);bx(.03,.012,.03,ft,x,.006,z,g);}
        bx(tb,tb,zf-zb,fr,x,ly-tb/2,(zf+zb)/2,g);bx(tb,tb,zf-zb,fr,x,.1,(zf+zb)/2,g);}
      bx(2*lx,tb,tb,fr,0,.1,zb,g,true);bx(2*lx,tb,tb,fr,0,ly-tb/2,zb,g);}
    else{const zb=-FOLDD/2+.015,zf=-.01;
      bx(tw,t,.06,top,0,h-t/2,-FOLDD/2+.03,g,true);
      const ph=td-.06;bx(tw,ph,t,top,0,h-t-ph/2+.01,.0125+.005,g,true);
      for(const sx of[-1,1]){const x=sx*lx;for(const z of[zf,zb]){bx(tb,ly,tb,fr,x,ly/2,z,g,true);bx(.03,.012,.03,ft,x,.006,z,g);}bx(tb,tb,zf-zb,fr,x,.1,(zf+zb)/2,g);}
      bx(2*lx,tb,tb,fr,0,.1,zb,g,true);}
  }else if(T.kind==='taskchair'){
    // 데스크용 회전의자: 흰 5발 다리+바퀴, 흰 가스 실린더, 연회색 패브릭 둥근 좌판, 흰 곡선 지지대, 세로로 긴 타원 등판
    const fab=M({color:c,roughness:.95}),fabD=M({color:c.clone().multiplyScalar(.9),roughness:.95}),wht=M({color:0xf2f2ee,roughness:.35}),gry=M({color:0x8f9296,roughness:.5});
    const sy=Math.min(.48,h*.52),rb=Math.min(w,d)/2-.03;
    for(let k=0;k<5;k++){const a=k*Math.PI*2/5+Math.PI/2,ex=Math.cos(a)*rb,ez=Math.sin(a)*rb;
      const leg=new THREE.Mesh(new THREE.BoxGeometry(rb,.03,.045),wht);leg.position.set(ex/2,.085,ez/2);leg.rotation.y=-a;leg.castShadow=true;g.add(leg);
      const cs=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.035,14),gry);cs.rotation.x=Math.PI/2;cs.rotation.y=-a+Math.PI/2;cs.position.set(ex,.03,ez);g.add(cs);
      bx(.02,.045,.02,wht,ex,.06,ez,g);}
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(.045,.05,.06,16),wht);hub.position.y=.09;g.add(hub);
    const col=new THREE.Mesh(new THREE.CylinderGeometry(.028,.028,sy-.17,14),wht);col.position.y=.12+(sy-.17)/2;col.castShadow=true;g.add(col);
    bx(.16,.04,.16,wht,0,sy-.065,0,g,true);
    const seat=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.07,40),fab);seat.scale.set(w*.76,1,d*.72);seat.position.set(0,sy-.01,.015);seat.castShadow=true;seat.receiveShadow=true;g.add(seat);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(.5,.045,10,40),fabD);rim.rotation.x=Math.PI/2;rim.scale.set(w*.74,d*.70,1);rim.position.set(0,sy+.02,.015);g.add(rim);
    const cv0=new THREE.QuadraticBezierCurve3(new THREE.Vector3(0,sy-.04,-d*.2),new THREE.Vector3(0,sy-.02,-d*.4),new THREE.Vector3(0,sy+.2,-d*.36));
    const sp=new THREE.Mesh(new THREE.TubeGeometry(cv0,16,.022,10,false),wht);sp.scale.set(2.2,1,1);sp.castShadow=true;g.add(sp);
    const bh=Math.max(.2,h-sy-.14),bw=w*.66,back=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.065,40),fab);back.rotation.x=Math.PI/2;back.scale.set(bw,1,bh);
    const bg=new THREE.Group();bg.add(back);bg.position.set(0,sy+.14+bh/2,-d*.38);bg.rotation.x=-.12;back.castShadow=true;g.add(bg);
  }else if(T.kind==='motiondesk'){
    // 모션 데스크: 앞이 살짝 오목한 흰 상판 + 양쪽 기둥(2단 승강) + T자 발 + 조작 패널, 양옆 부착 파티션
    const tw=it&&it.w||T.w,td=it&&it.d||T.d,t=.025,wht=M({color:c,roughness:.4}),frame=M({color:0xeeeeea,roughness:.35,metalness:.2}),dark=M({color:0x2b2d30,roughness:.5});
    const sh=new THREE.Shape(),x0=-tw/2,x1=tw/2,zb=-td/2,zf=td/2,r=.03,cv_=.05;
    sh.moveTo(x0+r,zb);sh.lineTo(x1-r,zb);sh.quadraticCurveTo(x1,zb,x1,zb+r);sh.lineTo(x1,zf-r);sh.quadraticCurveTo(x1,zf,x1-r,zf);
    sh.lineTo(x1*.55,zf);sh.bezierCurveTo(x1*.3,zf,x1*.25,zf-cv_,0,zf-cv_);sh.bezierCurveTo(x0*.25,zf-cv_,x0*.3,zf,x0*.55,zf);
    sh.lineTo(x0+r,zf);sh.quadraticCurveTo(x0,zf,x0,zf-r);sh.lineTo(x0,zb+r);sh.quadraticCurveTo(x0,zb,x0+r,zb);
    const tg=new THREE.ExtrudeGeometry(sh,{depth:t,bevelEnabled:true,bevelThickness:.003,bevelSize:.004,bevelSegments:2,curveSegments:12});tg.rotateX(Math.PI/2);
    const top=new THREE.Mesh(tg,wht);top.position.y=h-.003;top.castShadow=true;top.receiveShadow=true;g.add(top);
    const lx=tw/2-.13,lo=Math.min(.6,(h-t)*.55);
    for(const sx of[-1,1]){const x=sx*lx;
      bx(.075,lo,.055,frame,x,.04+lo/2,0,g,true);bx(.06,h-t-.04-lo+.06,.045,frame,x,.04+lo-.06+(h-t-.04-lo+.06)/2,0,g,true);
      bx(.075,.04,td-.1,frame,x,.02,0,g,true);for(const sz of[-1,1])bx(.06,.012,.04,dark,x,.006,sz*(td/2-.08),g);
      bx(.06,.03,td-.16,frame,x,h-t-.015,0,g,true);}
    bx(tw-2*lx,.04,.05,frame,0,h-t-.03,-.05,g,true);
    bx(.14,.02,.05,dark,-tw/2+.25,h-t-.012,td/2-.06,g);
    const nL=!!(it&&it.noL),nR=!!(it&&it.noR);if(!(nL&&nR)){const pc=M({color:0xf5f5f0,roughness:.85}),rim=M({color:0xe9e8e4,roughness:.4}),pr=.05,PW=MPART.w,PH=MPART.h;
      const ps=new THREE.Shape();ps.moveTo(-PW/2,0);ps.lineTo(PW/2,0);ps.lineTo(PW/2,PH-pr);ps.quadraticCurveTo(PW/2,PH,PW/2-pr,PH);ps.lineTo(-PW/2+pr,PH);ps.quadraticCurveTo(-PW/2,PH,-PW/2,PH-pr);ps.lineTo(-PW/2,0);
      const pg=new THREE.ExtrudeGeometry(ps,{depth:MPART.t,bevelEnabled:false,curveSegments:8});pg.translate(0,0,-MPART.t/2);pg.rotateY(Math.PI/2);
      for(const sx of[-1,1]){if(sx<0?nL:nR)continue;const pm=new THREE.Mesh(pg,pc);pm.position.set(sx*(tw/2+MPART.t/2),h-(it&&it.pd!=null?it.pd:MPART.drop),0);pm.castShadow=true;g.add(pm);
        for(const sz of[-1,1])bx(.03,.05,.03,rim,sx*(tw/2-.005),h-t-.02,sz*.22,g);}}
    {const ox=((nL?0:1)-(nR?0:1))*MPART.t/2;if(ox)for(const ch of g.children)ch.position.x+=ox;}
  }else if(T.kind==='sink'){
    // 사진 속 싱크대: 흰 상판(뒤턱) + 오른쪽 스테인리스 볼 + 수전, 왼쪽 서랍+문, 오른쪽 문 2짝, 안쪽으로 들어간 걸레받이
    const wht=M({color:c,roughness:.35}),line=M({color:0xb9bcbf,roughness:.5}),steel=M({color:0xd3d6d9,metalness:.3,roughness:.25}),dark=M({color:0x8a8d90,metalness:.3,roughness:.35});
    const tt=.035,kick=.07,bodyH=h-tt;
    for(const sx of[-1,1])bx(.018,bodyH,d-.03,wht,sx*(w/2-.009),bodyH/2,-.015,g,true);
    bx(w-.036,bodyH-kick,d-.06,M({color:c.clone().multiplyScalar(.9)}),0,kick+(bodyH-kick)/2,-.03,g,true);
    bx(w-.036,kick,.012,M({color:c.clone().multiplyScalar(.88)}),0,kick/2,d/2-.07,g);
    bx(w+.01,tt,d+.01,wht,0,h-tt/2,.0,g,true);bx(w+.01,.03,.015,wht,0,h+.015,-d/2+.0075,g,true);
    const bw=w*.44,bd=d*.6,bxp=w*.18,bzp=-.01;bx(bw,.006,bd,steel,bxp,h+.0005,bzp,g);bx(bw-.03,.004,bd-.03,dark,bxp,h+.002,bzp,g);
    const fx=bxp+bw*.2,fz=-d/2+.05,f1=new THREE.Mesh(new THREE.CylinderGeometry(.018,.022,.09,14),steel);f1.position.set(fx,h+.045,fz);g.add(f1);
    bx(.025,.025,.13,steel,fx,h+.085,fz+.065,g);bx(.014,.014,.06,steel,fx,h+.098,fz-.03,g);
    const cap2=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.006,14),dark);cap2.position.set(-w*.05,h+.003,-d/2+.07);g.add(cap2);
    const fz2=d/2-.02,top=h-tt-.006,lw=w*.36,dw=(w-lw-.04)/2,y0=kick+.004,lx=-w/2+.02+lw/2;
    bx(lw-.006,.13,.018,wht,lx,top-.065,fz2,g,true);bx(lw-.006,top-.14-y0,.018,wht,lx,y0+(top-.14-y0)/2,fz2,g,true);
    bx(lw-.04,.006,.006,line,lx,top-.01,fz2+.01,g);bx(lw-.04,.006,.006,line,lx,top-.145,fz2+.01,g);
    for(let i=0;i<2;i++){const x=-w/2+.02+lw+.004+dw/2+i*dw;bx(dw-.006,top-y0,.018,wht,x,y0+(top-y0)/2,fz2,g,true);}
    bx(w-.04,.008,.006,line,0,top+.002,fz2+.01,g);
  }else if(T.kind==='clothesrack'){
    // 옷 행거: 흰 파이프 프레임(바닥 받침 26cm) + 위 봉 + 아래 가로대 2줄, 흰 플라스틱 옷걸이 8개
    const wt=M({color:0xf3f1ea,roughness:.4,metalness:.15}),pl=M({color:0xfbfbfa,roughness:.35}),wd=M({color:0xc9a57a,roughness:.6}),r=.012,R=.06;
    const tube=(L,x,y,z,ax)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,L,12),wt);m.position.set(x,y,z);if(ax==='x')m.rotation.z=Math.PI/2;if(ax==='z')m.rotation.x=Math.PI/2;m.castShadow=true;g.add(m);return m;};
    const xs=w/2-r,yt=h-r;
    for(const sx of[-1,1]){tube(d-.02,sx*xs,r,0,'z');for(const sz of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),wt);e.position.set(sx*xs,r,sz*(d/2-.01));g.add(e);}
      tube(yt-R-r,sx*xs,r+(yt-R-r)/2,0);
      const c=new THREE.Mesh(new THREE.TorusGeometry(R,r,8,16,Math.PI/2),wt);c.position.set(sx*(xs-R),yt-R,0);c.rotation.z=sx>0?0:Math.PI/2;g.add(c);}
    tube(2*(xs-R),0,yt,0,'x');for(const sz of[-1,1])tube(2*xs,0,.2,sz*.07,'x');for(const sx of[-1,1])tube(.14,sx*xs,.2,0,'z');
    // 옷걸이: 고리 + 나무 목 + 두꺼운 어깨
    for(let i=0;i<8;i++){const hx=-.4+i*(.8/7),hg=new THREE.Group();hg.position.set(hx,yt,0);g.add(hg);
      const hk=new THREE.Mesh(new THREE.TorusGeometry(.022,.004,6,14,Math.PI*1.3),pl);hk.rotation.y=Math.PI/2;hk.rotation.x=-Math.PI*.15;hk.position.y=.0;hg.add(hk);
      const nk=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.05,8),wd);nk.position.y=-.045;hg.add(nk);
      for(const sz of[-1,1]){const a=bx(.018,.03,.21,pl,0,-.1,sz*.095,hg,true);a.rotation.x=sz*.42;}bx(.012,.012,.36,pl,0,-.142,0,hg); // v216: 어깨가 아래로 처지는 일반 옷걸이 + 아래 가로대
      const tip=bx(.02,.04,.04,pl,0,-.075,0,hg);
      // 외투 3벌(켜면): 2번 옷걸이 트렌치코트, 5번 짧은 아이보리 재킷, 7번 검정 패딩
      const CS=it?(Array.isArray(it.coats)?it.coats:(it.open?[1,4,6]:[])):[],LMAX=Math.max(.3,yt-.075-.26),CO0=CS.includes(i)?{1:{L:1.05,c:0xc6ae84,k:'trench'},4:{L:.66,c:0xe8e1cf,k:'jacket'},6:{L:.78,c:0x24272c,k:'pad'}}[i]:null,CO=CO0?{...CO0,L:Math.min(CO0.L,LMAX)}:null;
      if(CO){const cg=new THREE.Group();cg.scale.z=.63;hg.add(cg);{const hg=cg;const cm=M({color:CO.c,roughness:.88}),y0=-.075,L=CO.L,K=CO.k;
        /* v255: 각진 상자 대신 부드러운 옷 — 어깨가 둥글고 아래로 갈수록 자연스럽게 퍼지며, 밑단에 천 주름이 잡힘 */
        const hem=K==='trench'?.235:K==='jacket'?.2:.215,wst=K==='trench'?.18:K==='jacket'?.19:.205,SX=K==='pad'?.34:.27;
        const rAt=t=>t<.08?.04+.165*Math.sin(t/.08*Math.PI/2):t<.45?.205+(wst-.205)*((t-.08)/.37):wst+(hem-wst)*Math.pow((t-.45)/.55,1.2);
        const prof=[new THREE.Vector2(.001,0)];for(let q=1;q<=26;q++){const t=q/26;prof.push(new THREE.Vector2(rAt(t),-t*L));}prof.push(new THREE.Vector2(hem*.92,-L-.004),new THREE.Vector2(.001,-L-.006));
        const soft=(geo,fold,puff,seed)=>{const P=geo.attributes.position,v=new THREE.Vector3();for(let q=0;q<P.count;q++){v.fromBufferAttribute(P,q);const t=Math.min(1,Math.max(0,-v.y/L)),th_=Math.atan2(v.x,v.z),rr=Math.hypot(v.x,v.z);if(rr<.002)continue;let k=1+fold*Math.pow(t,1.6)*Math.sin(9*th_+seed)+.012*Math.sin(23*th_+seed*2.3)*t;if(puff)k*=1+.045*Math.pow(Math.abs(Math.sin(Math.PI*t*6)),.6);P.setX(q,v.x*k);P.setZ(q,v.z*k);}geo.computeVertexNormals();return geo;};
        const body=new THREE.Mesh(soft(new THREE.LatheGeometry(prof,24),K==='pad'?.025:.06,K==='pad',i),cm);body.scale.x=SX;body.position.y=y0;body.castShadow=true;hg.add(body);
        const fx=t=>rAt(t)*SX*(K==='pad'?1.05:1)+.003;
        /* 소매: 어깨에서 늘어진 부드러운 원통 */
        const SL=L*(K==='trench'?.62:.78);for(const sz of[-1,1]){const sg=soft(new THREE.CylinderGeometry(.044,.054,SL,10,4,false),.0,K==='pad',i+sz);sg.translate(0,-SL/2,0);const sl=new THREE.Mesh(sg,cm);sl.scale.x=K==='pad'?.95:.8;sl.position.set(0,y0-.045,sz*.205);sl.rotation.x=sz*.07;sl.castShadow=true;hg.add(sl);
          const sh=new THREE.Mesh(new THREE.SphereGeometry(.058,10,6),cm);sh.scale.set(K==='pad'?.95:.8,.8,1);sh.position.set(0,y0-.05,sz*.195);hg.add(sh);
          }
        /* 깃: 목 둘레를 감싼 둥근 칼라 */
        const col=new THREE.Mesh(new THREE.TorusGeometry(.06,K==='jacket'?.022:.014,5,12,Math.PI*1.15),K==='jacket'?M({color:0xb3a483,roughness:1}):cm);col.rotation.set(Math.PI/2,0,-Math.PI*.075);col.scale.set(SX*1.7,1,.9);col.position.y=y0-.012;hg.add(col);
        for(const sd of[-1,1]){
          if(K==='trench'){const dk=M({color:0x9c8562,roughness:.8});const bt=new THREE.Mesh(new THREE.CylinderGeometry(rAt(.42)*1.02,rAt(.42)*1.02,.036,40,1,true),dk);bt.scale.x=SX*1.04;bt.position.y=y0-.42*L;if(sd>0)hg.add(bt);
            for(let b=0;b<3;b++)for(const sz of[-1,1]){const t=.16+b*.11;const bn=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.004,10),dk);bn.rotation.z=Math.PI/2;bn.position.set(sd*fx(t),y0-t*L,sz*.06);hg.add(bn);}}
          else if(K==='jacket'){const pk=M({color:0xd9d1bc,roughness:.9});for(const sz of[-1,1]){const t=.78;const pc=new THREE.Mesh(new THREE.BoxGeometry(.004,.1,.11),pk);pc.position.set(sd*fx(t),y0-t*L,sz*.11);hg.add(pc);}}
          else{const rb=M({color:0x16181b,roughness:.9});const zp=new THREE.Mesh(new THREE.CylinderGeometry(.0035,.0035,L*.95,6),rb);zp.position.set(sd*fx(.5),y0-L*.5,0);hg.add(zp);}}}}
      }
  }else if(T.kind==='imac'){
    // 아이맥 27인치(2017) 디자인: 얇은 본체(가장자리 5mm) + 뒷면 볼록, 앞면 검은 유리 테두리 안 화면, 아래 알루미늄 턱, 한 장을 구부린 L자 받침
    const AL={color:0xdfe1e4,metalness:.25,roughness:.38},al=M(AL),alD=M({...AL,side:THREE.DoubleSide}),blk=M({color:0x0a0a0b,roughness:.12,metalness:.1}),scr=M({color:0x1a2230,roughness:.08,metalness:.1,emissive:0x0b1018});
    const BH=.448,by=h-BH,bz=d/2-.075,cy=by+BH/2,chin=.092;
    bx(w,BH,.005,al,0,cy,bz,g,true);
    bx(w-.002,BH-chin,.002,blk,0,by+chin+(BH-chin)/2,bz+.0035,g);
    bx(w-.034,BH-chin-.034,.001,scr,0,by+chin+(BH-chin)/2,bz+.005,g);
    const bk=new THREE.Mesh(new THREE.SphereGeometry(.2,32,16,0,Math.PI*2,0,Math.PI/2),al);bk.rotation.x=-Math.PI/2;bk.scale.set(1.45,.24,1.0);bk.position.set(0,cy+.01,bz-.0025);g.add(bk);
    // 받침: 바닥판 → 뒤쪽에서 둥글게 꺾여 앞으로 기울어 올라가 본체 뒷면에 닿음
    const sw=.21,t=.005,fz0=-d/2,r=.035;bx(sw,t,d-r,al,0,t/2,(d-r)/2-d/2+r,g,true);
    const arc=new THREE.Mesh(new THREE.CylinderGeometry(r,r,sw,20,1,true,Math.PI,Math.PI/2),alD);arc.rotation.z=Math.PI/2;arc.position.set(0,r,fz0+r);g.add(arc);
    const topY=cy+.02,topZ=bz-.045,L=Math.hypot(topY-r,topZ-fz0),ang=Math.atan2(topZ-fz0,topY-r);const arm=bx(sw,L,t,al,0,(r+topY)/2,(fz0+topZ)/2,g,true);arm.rotation.x=ang;
  }else if(T.kind==='keyboard'){
    const al=M({color:0xdfe1e4,metalness:.25,roughness:.38}),key=M({color:0xf2f3f4,roughness:.45});
    const base=bx(w,.006,d,al,0,.006,0,g,true);base.rotation.x=.05;
    const cols=22,rows=6,kw=(w-.02)/cols,kd=(d-.02)/rows;for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){if(k===15||(r===0&&k>=16))continue;const kh=r===0?kd*.6:kd*.86;bx(kw*.86,.003,kh,key,-w/2+.01+kw*(k+.5),.0105-.004*(r/rows),-d/2+.01+kd*(r+.5),g);}
  }else if(T.kind==='mouse'){
    const al=M({color:0xdfe1e4,metalness:.25,roughness:.3});const top=new THREE.Mesh(new THREE.SphereGeometry(.5,24,12,0,Math.PI*2,0,Math.PI/2),al);top.scale.set(w,h*1.6,d);top.position.y=.004;g.add(top);
    bx(w*.92,.004,d*.92,M({color:0xd2d5d8,metalness:.3,roughness:.35}),0,.002,0,g);
  }else if(T.kind==='monstand'){
    const AL={color:0xdfe1e4,metalness:.25,roughness:.35},al=M(AL),t=.006;bx(w-.03,t,d,al,0,h-t/2,0,g,true);
    for(const sx of[-1,1]){const arc=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,d,16,1,true,sx>0?0:Math.PI,Math.PI/2),M({...AL,side:THREE.DoubleSide}));arc.rotation.x=Math.PI/2;arc.position.set(sx*(w/2-.03),h-.03,0);g.add(arc);
      const lg=bx(t,h-.035,d,al,sx*(w/2-.004),(h-.035)/2+.006,0,g,true);lg.rotation.z=sx*.12;bx(.025,t,d,al,sx*(w/2-.02),t/2,0,g,true);}
  }else if(T.kind==='spirebox'){
    // 버마 금속 합: 낡은 황동빛 원통 두 단 + 띠 + 세 발 + 연꽃 받침 위 뾰족한 꼭지
    const br=M({color:c,roughness:.45,metalness:.65}),gd=M({color:0xa8843f,roughness:.35,metalness:.75}),r0=w/2*.95;
    for(let i=0;i<3;i++){const ft=new THREE.Mesh(new THREE.ConeGeometry(.012,.025,8),gd);const a=i/3*Math.PI*2;ft.rotation.x=Math.PI;ft.position.set(Math.sin(a)*r0*.75,.0125,Math.cos(a)*r0*.75);g.add(ft);}
    const cy=(r,hh,y,m)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(r,r,hh,28),m);q.position.y=y+hh/2;q.castShadow=true;g.add(q);};
    cy(r0*.96,.05,.022,br);for(const y of[.03,.072,.082,.092])cy(r0,.006,y,gd);cy(r0*.98,.075,.098,br);cy(r0,.006,.17,gd);cy(r0*1.01,.016,.173,br);
    const ls=new THREE.Mesh(new THREE.CylinderGeometry(.02,.03,.008,12),gd);ls.position.y=.193;g.add(ls);
    const sp=new THREE.Mesh(new THREE.ConeGeometry(.011,h-.2,10),gd);sp.position.y=.197+(h-.2)/2;sp.castShadow=true;g.add(sp);for(const y of[.21,.225])cy(.013,.005,y,gd);
  }else if(T.kind==='potplant'){
    // 화분류: 실제 크기로 만든 뒤 '크기 비율'만큼 통째로 줄임
    const k=it&&it.sc||1,pg=new THREE.Group();pg.scale.setScalar(k);g.add(pg);const W0=T.w,H0=T.h,st=T.style;
    const cyl=(rt,rb,hh,y,m,seg)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,hh,seg||24),m);q.position.y=y+hh/2;q.castShadow=true;pg.add(q);return q;};
    const leaf=(len,wid,m,x,y,z,ry,rx)=>{const lg=new THREE.Group();lg.position.set(x,y,z);lg.rotation.order='YXZ';lg.rotation.y=ry;lg.rotation.x=rx;const l=new THREE.Mesh(new THREE.SphereGeometry(.5,12,8),m);l.scale.set(wid,.006,len);l.position.z=len/2;lg.add(l);pg.add(lg);return lg;};
    const stem=(x0,y0,z0,x1,y1,z1,r,m)=>{const L=Math.hypot(x1-x0,y1-y0,z1-z0),q=new THREE.Mesh(new THREE.CylinderGeometry(r,r,L,6),m);q.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);q.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(x1-x0,y1-y0,z1-z0).normalize());pg.add(q);return q;};
    const soil=new THREE.MeshStandardMaterial({color:0x4a3524,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),dirt=(r,y)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,28),soil);m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true;pg.add(m);};let sd=7;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
    if(st==='stalk'){const pot=M({color:c,roughness:.35});cyl(.06,.06,.012,0,M({color:0xf1efe9,roughness:.5}));cyl(.075,.06,.17,.012,pot);dirt(.072,.185);
      const gr=M({color:0x6f8a3c,roughness:.7}),dry=M({color:0x8a5a2e,roughness:.9,side:THREE.DoubleSide}),red=M({color:0x9e2533,roughness:.6,side:THREE.DoubleSide});
      stem(0,.18,0,.01,.55,.005,.006,gr);stem(.01,.55,.005,.0,H0-.08,0,.005,gr);for(let i=0;i<9;i++){const y=.3+i*.07,lf=new THREE.Mesh(new THREE.PlaneGeometry(.025,.02),dry);lf.position.set(.012,y,0);lf.rotation.set(rn(),rn()*6,rn());pg.add(lf);}
      const rl=new THREE.Mesh(new THREE.SphereGeometry(.5,10,6),red);rl.scale.set(.05,.13,.004);rl.position.set(.04,H0-.08,.01);rl.rotation.z=-.5;pg.add(rl);
      const tan=M({color:0xc9a25e,roughness:.7});stem(.02,.18,.01,.05,.32,.02,.005,tan);stem(.05,.32,.02,.03,.42,.02,.005,tan);
      const bm=M({color:0xb3242c,roughness:.5});for(let i=0;i<16;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.006,6,4),bm);b.position.set(-.05+rn()*.06,.22+rn()*.12,-.02+rn()*.05);pg.add(b);}stem(-.02,.18,0,-.04,.32,.01,.002,M({color:0x6b3a2a}));}
    else if(st==='bird'){const pot=M({color:c,roughness:.95});cyl(.2,.16,.42,0,pot);dirt(.195,.423);const lm=M({color:0x2f5a2c,roughness:.55,side:THREE.DoubleSide}),sm=M({color:0x4d6b3a,roughness:.7});
      for(let i=0;i<9;i++){const a=i/9*Math.PI*2+rn()*.4,tilt=.12+rn()*.3,L=.45+rn()*.4,x1=Math.sin(a)*Math.sin(tilt)*L,z1=Math.cos(a)*Math.sin(tilt)*L,y1=.42+Math.cos(tilt)*L;stem(0,.42,0,x1,y1,z1,.008,sm);
        const lf=leaf(.38+rn()*.1,.13,lm,x1,y1,z1,a,-(Math.PI/2-tilt*1.6));}}
    else{const pot=M({color:c,roughness:.3});if(st==='twig'){const b=new THREE.Mesh(new THREE.SphereGeometry(.13,24,12,0,Math.PI*2,.5,Math.PI-.5),M({color:c,roughness:.3,side:THREE.DoubleSide}));b.scale.set(1,.6,1);b.position.y=.09;b.castShadow=true;pg.add(b);cyl(.11,.11,.012,0,pot);dirt(.062,.152);
        const tw=M({color:0x6e5232,roughness:.9});for(let i=0;i<4;i++){const x=-.04+i*.025;stem(x,.15,0,x+(rn()-.5)*.05,.32+rn()*.03,(rn()-.5)*.05,.003,tw);}const pc=new THREE.Mesh(new THREE.SphereGeometry(.03,10,8),M({color:0x7a5532,roughness:1}));pc.scale.y=1.3;pc.position.set(.04,.18,.02);pg.add(pc);}
      else{const R0=st==='aglaS'?.11:.09;cyl(R0*1.45,R0*1.45,.015,0,pot);cyl(R0,R0*.9,.2,.015,pot);dirt(R0*.97,.218);
        const ms=st==='aglaR'?[M({color:0xb83a52,roughness:.55,side:THREE.DoubleSide}),M({color:0x8f2a3a,roughness:.55,side:THREE.DoubleSide}),M({color:0x5c7a3e,roughness:.6,side:THREE.DoubleSide})]:[M({color:0x4f7d3c,roughness:.6,side:THREE.DoubleSide}),M({color:0xc9dcb0,roughness:.6,side:THREE.DoubleSide}),M({color:0x9cbf7c,roughness:.6,side:THREE.DoubleSide})];
        for(let i=0;i<16;i++){const a=i*2.4,tilt=.35+rn()*.55;leaf(.13+rn()*.05,st==='aglaR'?.045:.06,ms[i%3],Math.sin(a)*.02,.21+rn()*.06,Math.cos(a)*.02,a,-(Math.PI/2-tilt));}}}
  }else if(T.kind==='plantbench'){
    // 흰 화분 받침대: 양 끝이 아래로 둥글게 말린 상판 + 둥근 다리 4개
    const wh=M({color:c,roughness:.4}),t=.018,R0=.035;bx(w-2*R0,t,d,wh,0,h-t/2,0,g,true);
    for(const sx of[-1,1]){const cu=new THREE.Mesh(new THREE.CylinderGeometry(R0,R0,d,16,1,true,sx>0?0:Math.PI,Math.PI/2),M({color:c,roughness:.4,side:THREE.DoubleSide}));cu.rotation.x=Math.PI/2;cu.rotation.z=sx>0?0:0;cu.position.set(sx*(w/2-R0),h-R0,0);if(sx<0)cu.rotation.y=Math.PI;g.add(cu);}
    for(const sx of[-1,1])for(const sz of[-1,1]){const lg=new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,h-t,10),wh);lg.position.set(sx*(w/2-.12),(h-t)/2,sz*(d/2-.05));lg.rotation.z=sx*.05;lg.castShadow=true;g.add(lg);}
  }else if(T.kind==='rattanlamp'){
    // 라탄 플로어 조명: 엮은 대나무 갓(원뿔대) + 아래 바구니 받침 + 세 다리. 켜면 노란 빛
    if(!window.__rtx){const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');x.fillStyle='#8a6232';x.fillRect(0,0,128,128);for(let j=0;j<16;j++)for(let i=0;i<16;i++){x.fillStyle=(i+j)%2?'#d9ad6c':'#c99a5b';const px=i*8,py=j*8;x.save();x.translate(px+4,py+4);x.rotate(((Math.floor(j/2))%2?1:-1)*.5);x.fillRect(-4,-2.2,8,4.4);x.restore();}const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(6,4);window.__rtx=t;}
    const on=!!(it&&it.open),rt=M({map:window.__rtx,color:0xffffff,roughness:.85,side:THREE.DoubleSide,emissive:on?0xffb347:0x000000,emissiveMap:on?window.__rtx:null,emissiveIntensity:on?.55:0}),bm=M({color:0xc99a5b,roughness:.8});
    const sh=new THREE.Mesh(new THREE.CylinderGeometry(w*.36,w*.48,h*.6,18,1,true),rt);sh.position.y=h*.38+h*.3;sh.castShadow=true;g.add(sh);const top=new THREE.Mesh(new THREE.CircleGeometry(w*.36,18),rt);top.rotation.x=-Math.PI/2;top.position.y=h*.98;g.add(top);
    const bs=new THREE.Mesh(new THREE.SphereGeometry(w*.42,16,5,0,Math.PI*2,Math.PI/2,Math.PI/2),rt);bs.scale.y=.4;bs.position.y=h*.36;g.add(bs);const rg=new THREE.Mesh(new THREE.TorusGeometry(w*.44,.006,4,18),bm);rg.rotation.x=Math.PI/2;rg.position.y=h*.36;g.add(rg);
    for(let i=0;i<3;i++){const a=i/3*Math.PI*2+.3,lg=new THREE.Mesh(new THREE.CylinderGeometry(.009,.011,h*.42,8),bm);lg.position.set(Math.sin(a)*w*.42,h*.2,Math.cos(a)*w*.42);lg.rotation.set(Math.cos(a)*.18,0,-Math.sin(a)*.18);lg.castShadow=true;g.add(lg);}
    if(on){const bulb=new THREE.Mesh(new THREE.SphereGeometry(.05,12,8),M({color:0xfff1c4,emissive:0xffc760,emissiveIntensity:1.5}));bulb.position.y=h*.5;g.add(bulb);const pl=new THREE.PointLight(0xffb85c,1.1,3.2,1.6);pl.position.y=h*.55;if(!MOBV&&!FEWL)g.add(pl);const gw=mkGlow(MOBV?.9:.55);gw.position.y=h*.5;g.add(gw);if(MOBV){const pool=new THREE.Mesh(new THREE.CircleGeometry(1.1,40),new THREE.MeshBasicMaterial({map:glowTex(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.55}));pool.rotation.x=-Math.PI/2;pool.position.y=.006;pool.userData.glow=1;pool.visible=false;pool.raycast=()=>{};g.add(pool);}}
  }else if(T.kind==='barchair'){
    // 바 체어: 원판 받침 + 높이 조절 기둥 + 발걸이 고리 + 쉘 좌석·등받이 + 조절 레버
    const bg=M({color:c,roughness:.45}),sh=M({color:0xe3d9c6,roughness:.5}),sy=BAR_S[it&&it.lv!=null?it.lv:1];
    const base=new THREE.Mesh(new THREE.CylinderGeometry(.2,.21,.03,32),bg);base.position.y=.015;base.castShadow=true;g.add(base);const cone=new THREE.Mesh(new THREE.CylinderGeometry(.035,.09,.05,20),bg);cone.position.y=.055;g.add(cone);
    const col=new THREE.Mesh(new THREE.CylinderGeometry(.028,.028,sy-.12,14),bg);col.position.y=.08+(sy-.12)/2;col.castShadow=true;g.add(col);
    const ft=new THREE.Mesh(new THREE.TorusGeometry(.16,.009,8,32),bg);ft.rotation.x=Math.PI/2;ft.position.set(0,sy*.45,.03);g.add(ft);bx(.012,.012,.13,bg,0,sy*.45,-.04,g);
    const seat=new THREE.Mesh(new THREE.CylinderGeometry(.21,.18,.05,28),sh);seat.position.set(0,sy-.02,.01);seat.castShadow=true;g.add(seat);const cu=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.015,28),M({color:0xd8ccb5,roughness:.8}));cu.position.set(0,sy+.012,.02);g.add(cu);
    const bk=new THREE.Mesh(new THREE.CylinderGeometry(.21,.2,.34,24,1,true,Math.PI*.62,Math.PI*.76),M({color:0xe3d9c6,roughness:.5,side:THREE.DoubleSide}));bk.position.set(0,sy+.17,.02);bk.castShadow=true;g.add(bk);
    const lv=bx(.012,.012,.11,bg,.08,sy-.08,.0,g);lv.rotation.y=-.6;
  }else if(T.kind==='alframe'){
    // 알루미늄 프레임: 바깥 사각 틀 + 세로·가로 살 하나씩
    const al=M({color:c,roughness:.35,metalness:.7}),f=.045;bx(w,f,d,al,0,f/2,0,g,true);bx(w,f,d,al,0,h-f/2,0,g,true);for(const sx of[-1,1])bx(f,h,d,al,sx*(w/2-f/2),h/2,0,g,true);
    bx(f*.8,h-2*f,d*.8,al,-w*.18,h/2,0,g,true);bx(w-2*f,f*.8,d*.8,al,0,h*.42,0,g,true);
  }else if(T.kind==='palmfan'){
    // 야자잎 부채: 둥근 방패 모양 잎(방사형 결) + 대나무 손잡이(흰 띠)
    const fw=w,fh=h*.72,sh=new THREE.Shape();sh.moveTo(-fw/2,fh);sh.lineTo(fw/2,fh);sh.lineTo(fw/2,fh*.55);sh.quadraticCurveTo(fw/2,0,0,0);sh.quadraticCurveTo(-fw/2,0,-fw/2,fh*.55);sh.lineTo(-fw/2,fh);
    const pm=M({color:c,roughness:.85,side:THREE.DoubleSide}),body=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.003,bevelEnabled:false}),pm);body.position.z=-.0015;body.castShadow=true;g.add(body);
    const rb=M({color:0xcfc6b6,roughness:.9});for(let i=0;i<29;i++){const a=-1.25+i*(2.5/28),L=fh*.85,m=new THREE.Mesh(boxG(.0025,L,.002),rb);m.position.set(Math.sin(a)*L/2,fh*.95-Math.cos(a)*L/2,.003);m.rotation.z=-a*.98;g.add(m);}
    const hub=new THREE.Mesh(new THREE.CircleGeometry(.03,16),M({color:0xdcd6cb,roughness:.8}));hub.scale.y=1.2;hub.position.set(0,fh*.87,.0035);g.add(hub);
    const bb=M({color:0xb0814f,roughness:.7});bx(.024,h-fh,.008,bb,0,fh+(h-fh)/2,0,g,true);bx(.025,.025,.009,M({color:0xf3f1ec}),0,fh+(h-fh)*.45,0,g);
  }else if(T.kind==='desklamp'){
    // 클램프형 LED 스탠드: 책상 뒤 끝을 무는 클램프 + 길이 조절 기둥(이음 고리) + 앞으로 구부러진 목 + 좌우 78cm 조명 바(아래로 빛)
    const wh=M({color:c,roughness:.45}),gy=M({color:0x8d9094,roughness:.5}),K=LAMP_K[it&&it.ct!=null?it.ct:1],r=.011,R0=.12,zp=-d/2+.025,barY=h-.016,topP=barY-R0;
    bx(.05,.012,.06,wh,0,.006,zp,g,true);bx(.05,.05,.012,wh,0,-.025,zp-.024,g);bx(.05,.012,.06,wh,0,-.05,zp,g);const sc=new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,.04,8),gy);sc.position.set(0,-.07,zp);g.add(sc);
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(r,r,topP-.012,14),wh);pole.position.set(0,.012+(topP-.012)/2,zp);pole.castShadow=true;g.add(pole);
    const col=new THREE.Mesh(new THREE.CylinderGeometry(r*1.35,r*1.35,.05,14),wh);col.position.set(0,Math.max(.1,topP*.55),zp);g.add(col);
    const arc=new THREE.Mesh(new THREE.TorusGeometry(R0,r,10,20,Math.PI/2),wh);arc.rotation.y=Math.PI/2;arc.position.set(0,topP,zp+R0);arc.castShadow=true;g.add(arc);
    const bz=zp+R0;bx(.07,.03,.05,wh,0,barY,bz,g,true);const bar=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,w,16,1,false,Math.PI/2,Math.PI),wh);bar.rotation.z=Math.PI/2;bar.position.set(0,barY,bz);bar.castShadow=true;g.add(bar);
    const LOFF=!!(it&&it.off);bx(w-.02,.002,.024,M({color:LOFF?0xdddddd:K[1],emissive:K[1],emissiveIntensity:LOFF?0:1}),0,barY-.001,bz,g);
    if(!LOFF){const L=new THREE.SpotLight(K[1],1.3,2.4,1.05,.85,1.5);L.position.set(0,barY-.02,bz);const tg=new THREE.Object3D();tg.position.set(0,barY-1,bz+.05);g.add(tg);L.target=tg;if(!MOBV&&!FEWL)g.add(L);{const gw=mkGlow(MOBV?.55:.32);gw.position.set(0,barY-.03,bz);g.add(gw);}}
  }else if(T.kind==='laptop'){
    // 맥북프로 16: 알루미늄 본체(키보드·트랙패드) + 경첩에서 110°로 펴지는 화면(검은 테두리·화면)
    const BW=T.w,BD=T.d,open=!!(it&&it.open),D=open?BD+MB_BK:BD,z1=D/2,hz=z1-BD,al=M({color:c,roughness:.35,metalness:.55}),kb=M({color:0x1c1d1f,roughness:.7}),key=M({color:0x2a2b2e,roughness:.6}),tp=M({color:c.clone().multiplyScalar(.93),roughness:.25,metalness:.5});
    bx(BW,MB_BH,BD,al,0,MB_BH/2,hz+BD/2,g,true);
    if(open){bx(BW*.78,.0006,BD*.42,kb,0,MB_BH+.0003,hz+BD*.31,g);const nc=15,nr=6,kw=BW*.78/nc,kd=BD*.42/nr;for(let r=0;r<nr;r++)for(let k=0;k<nc;k++)bx(kw*.82,.0008,kd*.78,key,-BW*.39+kw*(k+.5),MB_BH+.0006,hz+BD*.1+kd*(r+.5),g);bx(BW*.44,.0004,BD*.33,tp,0,MB_BH+.0002,hz+BD*.76,g);}
    const lid=new THREE.Group();lid.position.set(0,MB_BH,hz);lid.rotation.x=open?-MB_A:0;g.add(lid);const LT=.0053;
    bx(BW,LT,BD,al,0,LT/2,BD/2,lid,true);bx(BW-.004,.0005,BD-.004,M({color:0x0b0b0c,roughness:.2}),0,-.0002,BD/2,lid);bx(BW-.016,.0004,BD-.022,M({color:0x162236,roughness:.15,emissive:0x0a1424,emissiveIntensity:open?.6:0}),0,-.0006,BD/2+.004,lid);
  }else if(T.kind==='airpurifier'){
    // 공기청정기: 아래로 갈수록 넓어지는 세로 살 몸통 + 매끈한 띠 + 위쪽 넓은 원판(윗면 격자)
    const wh=M({color:c,roughness:.55}),dk=M({color:0x3a3c3f,roughness:.9}),rb=w/2,rt=rb*.82,yS=h*.6,yB=h*.88,N=44;
    const flt=new THREE.Mesh(new THREE.CylinderGeometry(rt*.82,rb*.82,yS,20),dk);flt.position.y=yS/2;g.add(flt);
    const L=Math.hypot(yS,rb-rt),lean=-Math.atan2(rb-rt,yS);for(let i=0;i<N;i++){const a=i/N*Math.PI*2,rm=(rb+rt)/2-.004,s_=new THREE.Mesh(boxG(.007,L,.009),wh);s_.rotation.order='YXZ';s_.rotation.y=a;s_.rotation.x=lean;s_.position.set(Math.sin(a)*rm,yS/2,Math.cos(a)*rm);s_.castShadow=true;g.add(s_);}
    const bd=new THREE.Mesh(new THREE.CylinderGeometry(rt,rt,yB-yS,28),wh);bd.position.y=(yS+yB)/2;bd.castShadow=true;g.add(bd);
    const rim=new THREE.Mesh(new THREE.CylinderGeometry(rb,rb*.97,h-yB,32),wh);rim.position.y=(yB+h)/2;rim.castShadow=true;g.add(rim);
    const gl=M({color:0xd2d3d1,roughness:.6});for(let k=-6;k<=6;k++)bx(.004,.003,Math.sqrt(Math.max(0,(rb*.78)**2-(k*.018)**2))*2,gl,k*.018,h+.001,0,g);
  }else if(T.kind==='circulator'){
    // 서큘레이터: 둥근 받침 + 뒤쪽 기둥 + 위로 살짝 든 원통 머리(앞: 방사형 살·가운데 원판, 뒤: 고리형 살)
    const wh=M({color:c,roughness:.45}),sp=M({color:0xe6e6e3,roughness:.5}),R0=w/2*.93,Ld=d*.5,tilt=-.32,cy=h-R0*Math.cos(tilt)-.004,cz=d/2-Ld/2-.01;
    const base=new THREE.Mesh(new THREE.CylinderGeometry(Math.min(w,d)/2*.78,Math.min(w,d)/2*.8,.022,32),wh);base.position.set(0,.011,0);base.castShadow=true;g.add(base);
    bx(.03,cy*.75,.022,wh,0,.02+cy*.75/2,-d*.12,g,true);
    const hd=new THREE.Group();hd.position.set(0,cy,cz);hd.rotation.x=tilt;g.add(hd);
    const shell=new THREE.Mesh(new THREE.CylinderGeometry(R0,R0,Ld,40,1,true),M({color:c,roughness:.45,side:THREE.DoubleSide}));shell.rotation.x=Math.PI/2;shell.castShadow=true;hd.add(shell);
    const fz=Ld/2-.004,hub=new THREE.Mesh(new THREE.CircleGeometry(R0*.32,28),wh);hub.position.z=fz+.002;hd.add(hub);
    const n=40;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r1=R0*.32,r2=R0*.97,m=new THREE.Mesh(boxG(.003,r2-r1,.012),sp);m.position.set(Math.cos(a)*(r1+r2)/2,Math.sin(a)*(r1+r2)/2,fz-.004);m.rotation.z=a-Math.PI/2;hd.add(m);}
    for(let k=0;k<6;k++){const rr=R0*(.95-k*.13),ring=new THREE.Mesh(new THREE.TorusGeometry(rr,.003,6,40),sp);ring.position.z=-Ld/2-.004-k*.008;hd.add(ring);}
    const bh=new THREE.Mesh(new THREE.CircleGeometry(R0*.22,24),wh);bh.position.z=-Ld/2-.05;bh.rotation.y=Math.PI;hd.add(bh);
  }else if(T.kind==='greenshelf'){
    // 초록 나무 선반장(앞뒤 뚫림): 판 4장이 양옆으로 살짝 튀어나오고, 칸마다 세로판 2개가 안쪽으로 들어와 받침. 맨 위는 양 끝에 짧은 귀판, 맨 아래는 받침 다리
    const wd=M({color:c,roughness:.7}),ed=M({color:c.clone().multiplyScalar(.86),roughness:.75}),t=.018,ys=[.04,.27,.5,.72],ux=w/2-.07;
    for(const y of ys){bx(w,t,d,wd,0,y+t/2,0,g,true);bx(w,.002,d,ed,0,y+.001,0,g);}
    for(let i=0;i<ys.length-1;i++){const y0=ys[i]+t,y1=ys[i+1],off=i%2?.02:0;for(const sx of[-1,1])bx(t,y1-y0,d-.01,wd,sx*(ux-(sx>0?off:-off)),(y0+y1)/2,0,g,true);}
    const top=ys[3]+t;for(const sx of[-1,1])bx(t,h-top,d-.01,wd,sx*(w/2-.03),(top+h)/2,0,g,true);
    for(const sx of[-1,1])bx(t,ys[0],d-.01,wd,sx*ux,ys[0]/2,0,g,true);
  }else if(T.kind==='blurposter'){
    // 세로 포스터(종이 두께 3mm 판): 종류마다 고정된 랜덤 색면을 부드럽게 번진 이미지로 그림
    const SEED=String(T.seed||T.name||'p'),key='bp_'+SEED;if(!window.__bpt)window.__bpt={};
    if(!window.__bpt[key]){let sd=0;for(const ch of SEED)sd=(sd*31+ch.charCodeAt(0))>>>0;sd=(sd*2654435761)>>>0;const rnd=()=>{sd=(sd+0x6D2B79F5)>>>0;let t=sd;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
      const cw=256,ch=Math.round(cw*1.414),cv=document.createElement('canvas');cv.width=cw;cv.height=ch;const x=cv.getContext('2d'),hue=rnd()*360,hsl=(hh,ss,ll,a)=>`hsla(${(hh+360)%360},${ss}%,${ll}%,${a})`;
      const bg=x.createLinearGradient(0,0,cw*rnd(),ch);bg.addColorStop(0,hsl(hue,40+rnd()*40,70+rnd()*20,1));bg.addColorStop(1,hsl(hue+60+rnd()*120,40+rnd()*40,25+rnd()*45,1));x.fillStyle=bg;x.fillRect(0,0,cw,ch);
      const n=4+Math.floor(rnd()*4);for(let i=0;i<n;i++){const cx=rnd()*cw,cy=rnd()*ch,r=40+rnd()*130,gr=x.createRadialGradient(cx,cy,0,cx,cy,r),hh=hue+(rnd()-.5)*220;gr.addColorStop(0,hsl(hh,60+rnd()*35,40+rnd()*40,.85));gr.addColorStop(.55,hsl(hh,60,50,.35));gr.addColorStop(1,hsl(hh,60,50,0));x.fillStyle=gr;x.fillRect(0,0,cw,ch);}
      for(let i=0;i<2600;i++){x.fillStyle=`rgba(255,255,255,${rnd()*.06})`;x.fillRect(rnd()*cw,rnd()*ch,1,1);} // 아주 옅은 종이 질감
      const t=new THREE.CanvasTexture(cv);t.anisotropy=4;window.__bpt[key]=t;}
    const face=M({map:window.__bpt[key],roughness:.85}),edge=M({color:0xf4f3ef,roughness:.9});
    const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),[edge,edge,edge,edge,face,edge]);b.position.set(0,h/2,0);b.castShadow=true;b.receiveShadow=true;g.add(b);
  }else if(T.kind==='totebag'){
    /* v220: Southeast Asian Originals 토트백 — 주름 나일론 몸통(40×40, 위는 끈으로 오므려짐), 앞 패치 주머니+자수 로고,
       몸통을 타고 내려오는 손잡이 테이프(손잡이 30cm), 양옆 검은 스냅 고리 + 크로스 끈(아래로 U자로 늘어짐), 옆 고무끈 고리 */
    const nm=new THREE.MeshStandardMaterial({color:c,roughness:.78,metalness:0,side:THREE.DoubleSide}),dk=new THREE.MeshStandardMaterial({color:c.clone().multiplyScalar(.86),roughness:.8,side:THREE.DoubleSide}),blk=M({color:0x1c1c1c,roughness:.45});
    const bw=.4,bh=.4,BD=Math.min(d,.075),HY=h-.035;
    const tk=v=>.022+(BD-.022)*Math.pow(Math.sin(Math.PI*(.12+.88*(1-v))*.5+Math.PI*.06),1.3); // 두께: 아래는 볼록, 위는 오므려짐
    const hw=v=>bw/2*(1+.05*Math.sin(Math.PI*v))*(1-.1*Math.max(0,(v-.86)/.14))*(1-.085*Math.exp(-Math.pow((v-.8)/.055,2))); // 반폭: 가운데 살짝 불룩, 위 오므림, 고리 자리(80%)는 잘록
    const fz=(x,v)=>{const u=Math.min(1,Math.abs(x)/hw(v));return tk(v)/2*(1-.6*Math.pow(u,4));};
    const wr=(x,y)=>.0018*Math.sin(x*61+y*23)+.0013*Math.sin(x*29-y*57); // 잔주름
    const bg=new THREE.BoxGeometry(1,1,1,14,14,2),bp=bg.attributes.position;
    for(let k=0;k<bp.count;k++){const X=bp.getX(k),Y=bp.getY(k),Z=bp.getZ(k),v=Y+.5,x=X*2*hw(v);let y=v*bh;y+=.022*Math.pow(Math.abs(X*2),4)*(1-v)*(v<.15?1:0);if(v>.98)y-=.018*(1-4*X*X);const z=Math.sign(Z)*fz(x,v)+(Z!==0?Math.sign(Z)*wr(x,y):0);bp.setXYZ(k,x,y,z);}
    bg.computeVertexNormals();const body=new THREE.Mesh(bg,nm);body.castShadow=true;g.add(body);
    // 몸통 위에 붙는 판(주머니·테이프·로고): 몸통 곡면을 따라감
    const onBody=(x0,y0,w2,h2,side,off,mat,seg)=>{const gg=new THREE.PlaneGeometry(w2,h2,seg||6,seg||8),pp=gg.attributes.position;for(let k=0;k<pp.count;k++){const x=x0+pp.getX(k),y=y0+pp.getY(k),v=Math.max(0,Math.min(1,y/bh));pp.setXYZ(k,x,y,side*(fz(x,v)+wr(x,y)+off));}gg.computeVertexNormals();const m=new THREE.Mesh(gg,mat);g.add(m);return m;};
    for(const sd of[1,-1])for(const sx of[-1,1])onBody(sx*.088,bh/2-.004,.03,bh-.008,sd,.0022,dk,4); // 손잡이 테이프(몸통을 타고 내려옴)
    onBody(-.012,.255,.165,.2,1,.0034,nm,8);onBody(-.012,.346,.165,.018,1,.0042,dk,6); // 앞 패치 주머니 + 윗단 박음질
    if(!window.__saoInk){window.__saoInk=new THREE.TextureLoader().load('photos/sao_ink.webp');if(THREE.sRGBEncoding)window.__saoInk.encoding=THREE.sRGBEncoding;}
    onBody(-.012,.262,.1,.1,1,.0052,new THREE.MeshStandardMaterial({map:window.__saoInk,transparent:true,roughness:.85,depthWrite:false}),4);
    // 납작한 띠(손잡이·크로스 끈)
    const ribbon=(pts,wd,mat)=>{const cu=new THREE.CatmullRomCurve3(pts),N=40,pos=[],idx=[],up=new THREE.Vector3(0,0,1);for(let k=0;k<=N;k++){const p=cu.getPoint(k/N),t=cu.getTangent(k/N),sd=new THREE.Vector3().crossVectors(t,up).normalize().multiplyScalar(wd/2);pos.push(p.x-sd.x,p.y-sd.y,p.z-sd.z,p.x+sd.x,p.y+sd.y,p.z+sd.z);if(k<N){const a=k*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}}
      const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.setIndex(idx);gg.computeVertexNormals();const m=new THREE.Mesh(gg,mat);m.castShadow=true;g.add(m);return m;};
    const tz=fz(.088,1);
    for(const sd of[1,-1])for(const sx of[-1,1])ribbon([new THREE.Vector3(sx*.088,bh-.03,sd*(tz+.003)),new THREE.Vector3(sx*.08,bh+.05,sd*tz*.8),new THREE.Vector3(sx*.045,bh+.2,sd*.008),new THREE.Vector3(sx*.01,HY-.008,sd*.004)],.03,nm);
    const pg=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.07,10),M({color:0xd7d9dc,metalness:.7,roughness:.3}));pg.rotation.x=Math.PI/2;pg.position.set(0,HY,-.0);g.add(pg); // 벽 고리
    // 양옆 검은 스냅 고리 + 크로스 끈(아래로 U자)
    const cy=bh*.8;for(const sx of[-1,1]){const cx=sx*(hw(.8)+.002);const cl=new THREE.Mesh(new THREE.BoxGeometry(.012,.045,.008),blk);cl.position.set(cx,cy-.01,0);g.add(cl);const rg=new THREE.Mesh(new THREE.TorusGeometry(.009,.0025,6,14),blk);rg.position.set(cx,cy+.018,0);rg.rotation.y=Math.PI/2;g.add(rg);}
    const sx0=hw(.8)+.002;ribbon([new THREE.Vector3(-sx0,cy-.03,0),new THREE.Vector3(-sx0-.01,cy-.14,.01),new THREE.Vector3(-.2,.02,.035),new THREE.Vector3(-.11,-.07,.05),new THREE.Vector3(0,-.09,.055),new THREE.Vector3(.11,-.07,.05),new THREE.Vector3(.2,.02,.035),new THREE.Vector3(sx0+.01,cy-.14,.01),new THREE.Vector3(sx0,cy-.03,0)],.026,nm);
    // 양옆 고무끈 고리(스토퍼 달림)
    for(const sx of[-1,1]){const x0=sx*hw(.97),cu=new THREE.CatmullRomCurve3([new THREE.Vector3(x0,bh-.012,0),new THREE.Vector3(x0+sx*.03,bh-.06,.004),new THREE.Vector3(x0+sx*.045,bh-.16,.006),new THREE.Vector3(x0+sx*.028,bh-.2,.004),new THREE.Vector3(x0+sx*.012,bh-.14,0),new THREE.Vector3(x0+sx*.004,bh-.05,0)]);
      const co=new THREE.Mesh(new THREE.TubeGeometry(cu,40,.0022,5,false),nm);g.add(co);const sp=new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,.014,8),blk);sp.position.copy(cu.getPoint(.12));g.add(sp);}
  }else if(T.kind==='phonestand'){
    // 알루미늄 접이식 거치대: 바닥판 + 뒤 기둥 + 경첩 + 앞 받침판(아래 턱 2개). 앞(+z)으로 아이폰이 기대어 있음
    const al=M({color:0xc3c6ca,metalness:.6,roughness:.35}),pl=(w_,y0,z0,y1,z1)=>{const L=Math.hypot(y1-y0,z1-z0),m=bx(w_,L,.005,al,0,(y0+y1)/2,(z0+z1)/2,g,true);m.rotation.x=Math.atan2(z1-z0,y1-y0);return m;};
    bx(.078,.005,.1,al,0,.0025,0,g,true);pl(.066,.004,-.045,.12,-.02);const hg=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.07,16),al);hg.rotation.z=Math.PI/2;hg.position.set(0,.12,-.02);g.add(hg);
    pl(.066,.04,.035,.12,-.018);for(const sx of[-1,1])bx(.012,.012,.012,al,sx*.024,.044,.044,g,true);
    if(!(it&&it.noPh)){const ph=new THREE.Group();ph.userData.phone=1;const body=new THREE.Mesh(new THREE.BoxGeometry(.0715,.147,.0078),M({color:0x2b2d31,metalness:.5,roughness:.3}));ph.add(body);
      const sc=new THREE.Mesh(new THREE.PlaneGeometry(.066,.141),new THREE.MeshBasicMaterial({map:phoneTex()}));sc.position.z=.0041;ph.add(sc);const u=new THREE.Vector3(0,.08,-.055).normalize(),n=new THREE.Vector3(0,.055,.08).normalize(),B=new THREE.Vector3(0,.047,.046);
      ph.position.copy(B).addScaledVector(u,.0735).addScaledVector(n,.0065);ph.rotation.x=-Math.atan2(.055,.08);g.add(ph);g.userData.ph=ph;}
  }else if(T.kind==='ledbar'){
    // v231 막대형 LED 스탠드: 받침 위 수직 원통, 앞쪽 반원만 빛남(돌리면 빛도 절반만). 색온도 흰색·중간·노란색
    const K=[[0xffffff,0xf6f9ff,0xf2f6ff],[0xfff0d8,0xffe9c8,0xffe6c0],[0xffcf8c,0xffc277,0xffbf70]][(it&&it.ct)||0],al=M({color:0xd5d8db,metalness:.55,roughness:.3}),L0=h-.05;
    const base=new THREE.Mesh(new THREE.CylinderGeometry(.05,.056,.018,28),al);base.position.y=.009;base.castShadow=true;g.add(base);
    const bk=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,L0,20,1,false,Math.PI/2,Math.PI),al);bk.position.y=.03+L0/2;bk.castShadow=true;g.add(bk);
    const lt=new THREE.Mesh(new THREE.CylinderGeometry(.0152,.0152,L0,20,1,true,-Math.PI/2,Math.PI),M({color:K[1],emissive:K[0],emissiveIntensity:1.5,roughness:.25}));lt.position.y=.03+L0/2;g.add(lt);
    for(const y of[.022,h-.012]){const cp=new THREE.Mesh(new THREE.CylinderGeometry(.017,.017,.016,20),M({color:0xf2f2f0,roughness:.4}));cp.position.y=y;g.add(cp);}
    if(!MOBV&&!FEWL){const pl=new THREE.PointLight(K[2],.5,3.4,1.7);pl.position.set(0,.03+L0*.55,.14);g.add(pl);}
    {const gw=mkGlow(.3);gw.scale.set(MOBV?.22:.16,L0*1.12,1);gw.position.set(0,.03+L0/2,.04);g.add(gw);}
    {const px=new THREE.Mesh(new THREE.BoxGeometry(Math.max(.1,w),h,Math.max(.1,d)),new THREE.MeshBasicMaterial({visible:false}));px.position.y=h/2;g.add(px);}
  }else if(T.kind==='mushlamp'){
    // v231 주황 버섯 조명: 흰 받침 + 주황 원뿔 기둥 + 넓게 퍼진 주황 갓
    const og=M({color:0xff7a12,roughness:.35}),ogl=M({color:0xff8a1f,roughness:.3,emissive:0xff6a00,emissiveIntensity:.18}),wh=M({color:0xf6f4ef,roughness:.4});
    const b=new THREE.Mesh(new THREE.CylinderGeometry(.046,.048,.012,28),wh);b.position.y=.006;g.add(b);const r2=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.006,28),M({color:0xe8e4dc,roughness:.5}));r2.position.y=.015;g.add(r2);
    const st=new THREE.Mesh(new THREE.CylinderGeometry(.017,.036,.1,24),og);st.position.y=.018+.05;st.castShadow=true;g.add(st);
    const sh=new THREE.Mesh(new THREE.CylinderGeometry(.026,.068,.05,40,1,true),M({color:0xff7f18,roughness:.32,side:THREE.DoubleSide}));sh.position.y=.112+.025;sh.castShadow=true;g.add(sh);
    const tp=new THREE.Mesh(new THREE.CylinderGeometry(.026,.026,.006,32),ogl);tp.position.y=.162+.003;g.add(tp);
    const bl=new THREE.Mesh(new THREE.CircleGeometry(.05,24),M({color:0xfff1d6,emissive:0xffb35a,emissiveIntensity:.9}));bl.rotation.x=Math.PI/2;bl.position.y=.12;g.add(bl);
    if(!MOBV&&!FEWL){const pl=new THREE.PointLight(0xffa04a,.28,1.6,1.8);pl.position.y=.1;g.add(pl);}{const gw=mkGlow(.22);gw.position.y=.12;g.add(gw);}
  }else if(T.kind==='telescope'){
    // v270 황동 망원경(길이 40cm) + 나무 삼각대: 황동 경통·드로 튜브 2단·널링 링, 체인 달린 대물 뚜껑, 접이식 나무 다리·황동 밴드·발굽·다리 체인
    const S=telMats(),br=S.br,brD=S.brD,wd=S.wd,dk=S.dk,gl=S.gl,HA=.33;
    const yawG=new THREE.Group();yawG.position.y=0;g.add(yawG);const tilt=new THREE.Group();tilt.position.y=HA;yawG.add(tilt);
    const tb=(r1,r2,x0,x1,m,par,seg)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,x1-x0,seg||32),m);q.rotation.z=-Math.PI/2;q.position.x=(x0+x1)/2;q.castShadow=true;(par||tilt).add(q);return q;};
    // 경통(대물 쪽 +x) — 후드 슬리브·본통·이음 링
    tb(.0262,.0262,.158,.2,br);tb(.0272,.0272,.194,.2,br);tb(.0236,.0236,-.045,.158,br);tb(.0262,.0262,.15,.158,brD);tb(.0252,.0252,-.058,-.045,br);tb(.0228,.0252,-.064,-.058,brD);
    const lens=new THREE.Mesh(new THREE.CircleGeometry(.0225,28),gl);lens.rotation.y=Math.PI/2;lens.position.x=.188;tilt.add(lens);
    const rim=new THREE.Mesh(new THREE.RingGeometry(.0222,.0262,28),dk);rim.rotation.y=Math.PI/2;rim.position.x=.1885;tilt.add(rim);
    // 드로 튜브(초점 맞출 때 뒤로 빠짐)
    const drw=new THREE.Group();tilt.add(drw);g.userData.telDraw=drw;
    tb(.0192,.0192,-.118,-.02,br,drw);tb(.0206,.0206,-.104,-.096,brD,drw);
    const kn=tb(.0212,.0212,-.134,-.118,S.kn,drw,40);
    tb(.0158,.0158,-.19,-.128,br,drw);tb(.0172,.0172,-.168,-.161,brD,drw);tb(.0142,.0158,-.196,-.19,brD,drw);
    tb(.0135,.0135,-.214,-.196,br,drw);tb(.0164,.0164,-.222,-.212,br,drw);
    const ey=new THREE.Mesh(new THREE.CircleGeometry(.006,18),dk);ey.rotation.y=-Math.PI/2;ey.position.x=-.2222;drw.add(ey);
    // 대물 뚜껑 + 체인(대물 링 아래에서 늘어짐)
    const chainAt=(a,b,n,par)=>{const lk=S.lk;n=Math.max(n,Math.round(a.distanceTo(b)/.0052));for(let i=0;i<n;i++){const t=(i+.5)/n,p=a.clone().lerp(b,t);p.y-=Math.sin(t*Math.PI)*a.distanceTo(b)*.08;const m=new THREE.Mesh(lk,S.ch);m.position.copy(p);m.lookAt(a.clone().lerp(b,t+.01));if(i%2)m.rotateZ(Math.PI/2);par.add(m);}};
    const capY=-.072;chainAt(new THREE.Vector3(.195,-.026,0),new THREE.Vector3(.2,capY+.018,0),7,tilt);
    const cap=new THREE.Group();cap.position.set(.2,capY,0);cap.rotation.z=.35;tilt.add(cap);
    {const c1=new THREE.Mesh(new THREE.CylinderGeometry(.0285,.0285,.007,30),br);c1.rotation.z=Math.PI/2;c1.castShadow=true;cap.add(c1);const c2=new THREE.Mesh(new THREE.CylinderGeometry(.0262,.0262,.011,30),brD);c2.rotation.z=Math.PI/2;c2.position.x=-.004;cap.add(c2);}
    // 받침: U자 요크 + 가로 볼트 + 기둥 + 나비 나사
    bx(.03,.006,.03,brD,0,HA-.0262,0,yawG,true);for(const sz of[-1,1]){bx(.022,.03,.004,br,0,HA-.016,sz*.0255,yawG,true);const bo=new THREE.Mesh(new THREE.CylinderGeometry(.0045,.0045,.008,6),brD);bo.rotation.x=Math.PI/2;bo.position.set(0,HA-.012,sz*.031);yawG.add(bo);}
    const post=new THREE.Mesh(new THREE.CylinderGeometry(.0065,.0075,.05,14),br);post.position.y=HA-.055;post.castShadow=true;yawG.add(post);
    const col=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.012,18),br);col.position.y=.277;g.add(col);
    const ts=new THREE.Mesh(new THREE.CylinderGeometry(.0035,.0035,.016,8),brD);ts.rotation.z=Math.PI/2;ts.position.set(.016,.279,0);g.add(ts);const tsh=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.004,12),br);tsh.rotation.z=Math.PI/2;tsh.position.set(.025,.279,0);g.add(tsh);
    // 삼각대 머리: 황동 원판 + 세 갈래 힌지
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(.034,.036,.012,36),br);hub.position.y=.265;hub.castShadow=true;g.add(hub);
    const top=.259,FR=.125,FY=.004;
    for(let k=0;k<3;k++){const a=k*Math.PI*2/3+Math.PI/6,ca=Math.cos(a),sa=Math.sin(a);
      const lug=new THREE.Group();lug.position.set(ca*.036,top,sa*.036);lug.rotation.y=-a;g.add(lug);
      for(const s of[-1,1])bx(.016,.022,.004,br,.004,-.006,s*.0145,lug,true);const pin=new THREE.Mesh(new THREE.CylinderGeometry(.0042,.0042,.037,6),brD);pin.rotation.x=Math.PI/2;pin.position.set(.004,-.004,0);lug.add(pin);
      // 다리: 바깥 판 두 장 + 안쪽 미닫이 판(두 단), 위는 힌지, 아래는 황동 밴드·발굽
      const P0=new THREE.Vector3(ca*.042,top-.008,sa*.042),P1=new THREE.Vector3(ca*FR,FY,sa*FR),L=P0.distanceTo(P1);
      const leg=new THREE.Group();leg.position.copy(P0);g.add(leg);{const yA=P0.clone().sub(P1).normalize(),rA=new THREE.Vector3(ca,0,sa),zA=rA.addScaledVector(yA,-rA.dot(yA)).normalize(),xA=new THREE.Vector3().crossVectors(yA,zA);leg.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xA,yA,zA));}
      // leg 로컬: -y 가 발 쪽, x 가 다리 폭(접선), z 가 두께(바깥쪽)
      for(const s of[-1,1])bx(.009,L*.98,.016,wd,s*.0085,-L*.49,0,leg,true);
      bx(.008,L*.62,.012,wd,0,-L*.36,-.001,leg,true);bx(.007,L*.5,.011,S.wd2,0,-L*.73,-.001,leg,true);
      bx(.0015,L*.9,.0165,dk,0,-L*.47,0,leg);
      const band=(f,hh)=>{bx(.029,hh,.0195,br,0,-L*f,0,leg,true);};band(.66,.014);band(.975,.02);bx(.026,.004,.012,brD,0,-L*.995,0,leg);
      const kb=new THREE.Mesh(new THREE.CylinderGeometry(.0032,.0032,.011,8),brD);kb.rotation.x=Math.PI/2;kb.position.set(0,-L*.66,.015);leg.add(kb);const kh=new THREE.Mesh(new THREE.CylinderGeometry(.0055,.0055,.004,14),br);kh.rotation.x=Math.PI/2;kh.position.set(0,-L*.66,.021);leg.add(kh);}
    // 세 다리를 잇는 체인(밴드 높이에서 가운데로 살짝 처짐)
    g.updateMatrixWorld(true);{const cy=top-(top-FY)*.66,cr=.042+(FR-.042)*.66,ctr=new THREE.Vector3(0,cy-.03,0);for(let k=0;k<3;k++){const a=k*Math.PI*2/3+Math.PI/6;chainAt(new THREE.Vector3(Math.cos(a)*(cr-.004),cy,Math.sin(a)*(cr-.004)),ctr,9,g);}}
    g.userData.tel={yawG,tilt,HA};telAim(g,it||{});
  }else if(T.kind==='flipclock'){
    // v231 플립 시계: 흰 숫자 카드 두 장 + 크롬 기둥, 지금 한국 시각을 보여 줌
    const cr=M({color:0xd9dcdf,metalness:.85,roughness:.18}),bkm=M({color:0x1d1d1f,roughness:.4}),cw=.088,ch=.078,cd=.07,y0=.1;
    const faces=[];for(const sx of[-1,1]){const fm=new THREE.MeshStandardMaterial({map:clockTex(sx<0?0:1),roughness:.45});const mats=[M({color:0xf4f4f2,roughness:.5}),M({color:0xf4f4f2,roughness:.5}),M({color:0xf4f4f2,roughness:.5}),M({color:0xe9e9e6,roughness:.5}),fm,M({color:0xf4f4f2,roughness:.5})];
      const card=new THREE.Mesh(new THREE.BoxGeometry(cw,ch,cd),mats);card.position.set(sx*(cw/2+.012),y0+ch/2,0);card.castShadow=true;g.add(card);faces.push(fm);
      const hub=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.012,20),bkm);hub.rotation.z=Math.PI/2;hub.position.set(sx*(cw+.018),y0+ch/2,0);g.add(hub);}
    g.userData.flip=faces;FLIPS.add(g);
    const pc=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,ch+.03,14),cr);pc.position.set(0,y0+ch/2+.01,0);g.add(pc);
    const hd=new THREE.Mesh(new THREE.BoxGeometry(.05,.008,.016),cr);hd.position.set(0,y0+ch+.025,0);g.add(hd);for(const sx of[-1,1]){const lg=new THREE.Mesh(new THREE.BoxGeometry(.004,.02,.004),cr);lg.position.set(sx*.022,y0+ch+.015,0);g.add(lg);}
    const bar=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.12,10),cr);bar.rotation.z=Math.PI/2;bar.position.set(0,.05,0);g.add(bar);const up=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.05,10),cr);up.position.set(0,.075,0);g.add(up);
    for(const sx of[-1,1]){const ft=new THREE.Mesh(new THREE.SphereGeometry(.028,20,14,0,Math.PI*2,0,Math.PI*.62),cr);ft.position.set(sx*.055,.0104,0);ft.castShadow=true;g.add(ft);const sp=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.04,8),cr);sp.position.set(sx*.055,.05,0);g.add(sp);}
  }else if(T.kind==='exframe'){
    // v238 전시 액자: 프레임 + 흰 매트 + 작품 이미지(it.src). 이미지 비율에 맞춰 매트 안에 들어감
    const FC=new THREE.Color((it&&it.fc)||'#1d1d1b'),fm=M({color:FC,roughness:.45,metalness:.05}),fw=Math.min(.03,w*.06),fd=d;
    bx(w,fw,fd,fm,0,h-fw/2,0,g,true);bx(w,fw,fd,fm,0,fw/2,0,g,true);bx(fw,h-2*fw,fd,fm,-w/2+fw/2,h/2,0,g,true);bx(fw,h-2*fw,fd,fm,w/2-fw/2,h/2,0,g,true);
    bx(w-2*fw,h-2*fw,.004,M({color:0xfbfaf6,roughness:.9}),0,h/2,fd/2-.012,g,false);
    const aw=(w-2*fw)*.82,ah=(h-2*fw)*.82,pm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.7}),pl=new THREE.Mesh(new THREE.PlaneGeometry(1,1),pm);pl.position.set(0,h/2,fd/2-.0095);pl.scale.set(aw,ah,1);g.add(pl);
    const src=it?frSrc(it):'';if(src){const tl=new THREE.TextureLoader();tl.setCrossOrigin('anonymous');tl.load(src,tx=>{if(THREE.sRGBEncoding)tx.encoding=THREE.sRGBEncoding;pm.map=tx;pm.needsUpdate=true;const r=(tx.image.width||1)/(tx.image.height||1);let sw=aw,sh=aw/r;if(sh>ah){sh=ah;sw=ah*r;}pl.scale.set(sw,sh,1);},undefined,()=>{pm.map=frPh(1);pm.needsUpdate=true;});}else{pm.map=frPh(0);pm.needsUpdate=true;}
  }else if(T.kind==='awardbk'){
    // v231 '한국에서 가장 아름다운 책 2022' 상장 폴더: 벽에 비스듬히 기대 세움 (누르면 『미얀마 8요일력』 소개)
    const tg=new THREE.Group();tg.position.set(0,0,d/2-.012);tg.rotation.x=-.2;g.add(tg);const tx=photoTex('deco/cert2');if(tx&&THREE.sRGBEncoding)tx.encoding=THREE.sRGBEncoding;
    const gm=M({color:0x8e918c,roughness:.85}),mats=[gm,gm,gm,gm,new THREE.MeshStandardMaterial({map:tx,roughness:.75}),M({color:0xb9bdb8,roughness:.8})];const pf=new THREE.Mesh(new THREE.BoxGeometry(w,h,.006),mats);pf.position.set(0,h/2,-.003-Math.sin(.2)*h/2*0);pf.castShadow=true;tg.add(pf);
  }else if(T.kind==='awardins'){
    // v231 인스퍼어워드 골든페이퍼 상패: 아코디언처럼 접힌 흰 종이 + 금색 글씨 원목 블록 (누르면 『크메르 문자 기행』 소개)
    const pw=M({color:0xf7f6f1,roughness:.85}),ed=M({color:0x9c7a52,roughness:.6,metalness:.25}),pW=w*.86,pH=h-.005;
    bx(pW,pH,.01,pw,-w*.04,pH/2,-d/2+.012,g,true);const nZ=5,seg=(pH-.09)/nZ;for(let i=0;i<nZ;i++){const y=.09+seg*i+seg/2;const sh=new THREE.Shape();sh.moveTo(0,-seg/2);sh.lineTo(-.022,0);sh.lineTo(0,seg/2);sh.lineTo(.012,seg/2);sh.lineTo(.012,-seg/2);sh.closePath();const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.012,bevelEnabled:false}),ed);m.position.set(pW/2-w*.04-.012,y,-d/2+.006);g.add(m);
      const cr=new THREE.Mesh(new THREE.BoxGeometry(pW-.02,.002,.012),M({color:0xe6e3da,roughness:.9}));cr.position.set(-w*.04-.01,y-seg/2,-d/2+.019);g.add(cr);}
    const tx=photoTex('deco/insper');if(tx&&THREE.sRGBEncoding)tx.encoding=THREE.sRGBEncoding;const wd=M({color:0x5a3218,roughness:.5}),bw=w,bh=w*1.07,bd=.028;const mats=[wd,wd,wd,wd,new THREE.MeshStandardMaterial({map:tx,roughness:.5}),wd];const blk=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bd),mats);blk.position.set(0,bh/2,d/2-bd/2);blk.castShadow=true;g.add(blk);
  }else if(T.kind==='awardkst'){
    // v231 한국타이포그라피학회 최우수작품상: 원목 받침 두 겹 + 검은 지붕 원목 집 (누르면 『크메르 문자 기행』 소개)
    const tx=photoTex('deco/kst');if(tx&&THREE.sRGBEncoding)tx.encoding=THREE.sRGBEncoding;const ok=photoTex('deco/oak');if(ok&&THREE.sRGBEncoding)ok.encoding=THREE.sRGBEncoding;const oak=new THREE.MeshStandardMaterial({map:ok,color:0xffffff,roughness:.75}),oakS=M({color:0xc89a62,roughness:.75});
    bx(w*.93,.06,.028,oakS,0,.03,-d/2+.016,g,true);const fm=[oakS,oakS,oakS,oakS,new THREE.MeshStandardMaterial({map:tx,roughness:.7}),oakS];const fr=new THREE.Mesh(new THREE.BoxGeometry(w,.054,.026),fm);fr.position.set(0,.027,d/2-.013);fr.castShadow=true;g.add(fr);
    const hw=.05,hh=h-.06-.028,hx=-w*.03,hz=-d/2+.016;const hs=new THREE.Mesh(new THREE.BoxGeometry(hw,hh,hw),oak);hs.position.set(hx,.06+hh/2,hz);hs.castShadow=true;g.add(hs);
    const rs=new THREE.Shape();rs.moveTo(-hw/2,0);rs.lineTo(0,.027);rs.lineTo(hw/2,0);rs.closePath();const rf=new THREE.Mesh(new THREE.ExtrudeGeometry(rs,{depth:hw,bevelEnabled:false}),M({color:0x1f1d1b,roughness:.7}));rf.position.set(hx,.06+hh,hz-hw/2);rf.castShadow=true;g.add(rf);
  }else if(T.kind==='congkak'){
    // v233 Congkak 놀이판: games/congkak-model.js 의 판을 실물의 50%로 줄여 가구로 둠 (관리자 화면에서 선택·이동 가능)
    if(window.makeCongkak){try{const m=makeCongkak(THREE,{renderer});m.staticSeeds([4,4,4,4,4,4,4,0,4,4,4,4,4,4,4,0]);m.group.scale.setScalar(w/m.size.x);g.add(m.group);}catch(e){console.warn(e);}}
    else bx(w,.03,d,M({color:0x8f4529,roughness:.5}),0,.015,0,g,true);
  }else if(T.kind==='lute'){
    // v231 벽에 매단 동남아 현악기(긴 목 + 둥근 울림통, 줄 3개). 짙은 나무를 깎은 질감
    const dk=M({color:0x3b2417,roughness:.7}),md=M({color:0x6b3f22,roughness:.55}),R=Math.min(w/2,.105),by=.03+R;
    const drum=new THREE.Mesh(new THREE.CylinderGeometry(R,R*.97,.07,28),dk);drum.rotation.x=Math.PI/2;drum.position.set(0,by,-d/2+.035+.005);drum.castShadow=true;g.add(drum);
    for(let i=0;i<14;i++){const a=i/14*Math.PI*2,gv=new THREE.Mesh(new THREE.BoxGeometry(.006,.012,.06),M({color:0x24150d,roughness:.9}));gv.position.set(Math.cos(a)*R*1.0,by+Math.sin(a)*R*1.0,-d/2+.04);gv.rotation.z=a;g.add(gv);}
    const face=new THREE.Mesh(new THREE.CircleGeometry(R*.96,28),md);face.position.set(0,by,-d/2+.0755);g.add(face);
    const br=new THREE.Mesh(new THREE.BoxGeometry(.06,.012,.012),dk);br.position.set(0,by+R*.6,-d/2+.082);g.add(br);
    const tl=new THREE.Mesh(new THREE.ConeGeometry(.012,.035,10),dk);tl.rotation.z=Math.PI;tl.position.set(0,.017,-d/2+.04);g.add(tl);
    const nb=by+R*.85,nt=h-.08;bx(.042,h-.045-nb,.028,dk,0,(nb+h-.045)/2,-d/2+.06,g,true);
    const hd=new THREE.Mesh(new THREE.TorusGeometry(.03,.013,10,16,Math.PI*1.25),dk);hd.rotation.y=-Math.PI/2;hd.position.set(0,h-.05,-d/2+.06-.03);g.add(hd);
    {const px=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({visible:false}));px.position.y=h/2;g.add(px);}
    for(const[sx,y]of[[-1,h-.11],[1,h-.14],[-1,h-.17]]){const pg=new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,.075,8),md);pg.rotation.z=Math.PI/2;pg.position.set(sx*.03,y,-d/2+.06);g.add(pg);const kn=new THREE.Mesh(new THREE.SphereGeometry(.013,12,10),md);kn.scale.set(1.3,1,1);kn.position.set(sx*.07,y,-d/2+.06);g.add(kn);}
    const sm=new THREE.LineBasicMaterial({color:0xd8d2c4});for(const sx of[-.01,0,.01]){const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(sx*.8,by-R*.7,-d/2+.08),new THREE.Vector3(sx,nt+.005,-d/2+.076)]),sm);g.add(ln);}
  }else if(T.kind==='coffeemug'){
    // 유리 머그 + 커피: 투명 유리 몸통, 두꺼운 바닥, 손잡이(+x), 짙은 커피
    const gl=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.26,roughness:.05,metalness:0,side:THREE.DoubleSide,depthWrite:false});
    const bd=new THREE.Mesh(new THREE.CylinderGeometry(.041,.036,.095,28,1,true),gl);bd.position.y=.0475;bd.renderOrder=3;g.add(bd);const bt=new THREE.Mesh(new THREE.CylinderGeometry(.036,.036,.008,24),gl);bt.position.y=.004;g.add(bt);
    const cf=new THREE.Mesh(new THREE.CylinderGeometry(.0385,.0355,.064,24),M({color:0x2a160b,roughness:.25}));cf.position.y=.008+.032;g.add(cf);const cr=new THREE.Mesh(new THREE.CircleGeometry(.0385,24),M({color:0x4a2a14,roughness:.2}));cr.rotation.x=-Math.PI/2;cr.position.y=.0722;g.add(cr);
    const hd=new THREE.Mesh(new THREE.TorusGeometry(.024,.0065,10,20,Math.PI),gl);hd.rotation.z=-Math.PI/2;hd.position.set(.04,.05,0);hd.renderOrder=3;g.add(hd);
  }else if(T.kind==='pegshelf'){
    // 타공판 부착 악세서리(흰 철판): 뒤쪽 걸이판 + 위로 솟은 고리 탭 2개(타공판 구멍에 끼움). 뒤(-z)가 타공판 쪽
    const wh=M({color:0xf4f4f2,roughness:.35,metalness:.2}),t=.003,st=T.style,zb=-d/2;
    const back=(hh)=>{bx(w,hh,t,wh,0,hh/2,zb+t/2,g,true);for(const sx of[-1,1]){bx(.02,.025,t,wh,sx*(w/2-.06),hh+.0125,zb+t/2,g);bx(.02,t,.008,wh,sx*(w/2-.06),hh+.024,zb-.004,g);}};
    if(st==='flat'){back(.025);bx(w,t,d,wh,0,t/2,0,g,true);bx(w,.012,t,wh,0,.006,d/2-t/2,g);for(const sx of[-1,1]){const gs=bx(t,.025,d*.6,wh,sx*(w/2-.06),.012,zb+d*.3,g);}}
    else if(st==='tray'){back(.035);bx(w,t,d,wh,0,t/2,0,g,true);bx(w,.035,t,wh,0,.0175,d/2-t/2,g,true);for(const sx of[-1,1])bx(t,.035,d,wh,sx*(w/2-t/2),.0175,0,g);}
    else if(st==='slant'){back(.05);const L=Math.hypot(d,.045),pl=bx(w,t,L,wh,0,.03,0,g,true);pl.rotation.x=Math.atan2(.045,d);bx(w,.04,t,wh,0,.02,d/2-t/2,g,true);}
    else if(st==='box'){const hh=h-.025;back(hh);bx(w,t,d,wh,0,t/2,0,g,true);bx(w,hh,t,wh,0,hh/2,d/2-t/2,g,true);for(const sx of[-1,1])bx(t,hh,d,wh,sx*(w/2-t/2),hh/2,0,g);}
    else if(st==='cup'){const hh=h-.025;back(hh);const cy=new THREE.Mesh(new THREE.CylinderGeometry(w*.42,w*.42,hh,20,1,true),M({color:0xf4f4f2,roughness:.35,metalness:.2,side:THREE.DoubleSide}));cy.position.set(0,hh/2,.005);g.add(cy);const bt=new THREE.Mesh(new THREE.CircleGeometry(w*.42,20),wh);bt.rotation.x=-Math.PI/2;bt.position.set(0,.002,.005);g.add(bt);}
    else{back(.03);for(const sx of[-1,1]){bx(t,.03,d,wh,sx*(w/2-.02),.045,0,g);}const rd=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,w-.03,12),wh);rd.rotation.z=Math.PI/2;rd.position.set(0,.055,d/2-.02);g.add(rd);}
    if(it&&Array.isArray(it.stat)&&it.stat.length)statPut(g,it.stat,st,w,d,h);
  }else if(T.kind==='thaicush'){
    // 태국 삼각 쿠션: 정삼각 기둥(한 변 30, 폭 50) + 방석(50×50×8). 띠 무늬: 끝색-둘째색-코끼리 무늬-둘째색-끝색
    const st=T.style===2,A=st?'#9e1b24':'#2a1716',B=st?'#2a1a1a':'#c42a3a',P=st?'#8f1820':'#221313',CR='#efe3c8';
    const key='thai'+(st?2:1);if(!window.__ttx)window.__ttx={};
    if(!window.__ttx[key]){const cv=document.createElement('canvas');cv.width=64;cv.height=512;const x=cv.getContext('2d'),seg=[[A,.12],[B,.16],[P,.44],[B,.16],[A,.12]];let y=0;for(const[c,f]of seg){x.fillStyle=c;x.fillRect(0,y,64,f*512);if(c===P){x.fillStyle=CR;for(let k=0;k<5;k++){const yy=y+12+k*(f*512-24)/4;x.beginPath();x.ellipse(32,yy,13,8,0,0,7);x.fill();x.fillStyle=P;x.fillRect(22,yy+3,4,6);x.fillRect(38,yy+3,4,6);x.fillStyle=CR;}x.fillRect(4,y+2,56,3);x.fillRect(4,y+f*512-5,56,3);}y+=f*512;}
      const t=new THREE.CanvasTexture(cv);t.wrapS=THREE.RepeatWrapping;window.__ttx[key]=t;}
    const roll=M({map:window.__ttx[key],roughness:.85}),solid=M({color:A,roughness:.9}),capM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:THREE.DoubleSide});
    const S=.3,TH=S*Math.sqrt(3)/2,folded=it&&it.folded,D=folded?CUSH_FD:T.d,z0=-D/2,zh=z0+S;
    const cyl=(r,len,x,y,z,par)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,18),roll);m.rotation.z=Math.PI/2;m.position.set(x,y,z);m.castShadow=true;par.add(m);return m;};
    // 삼각 기둥 몸통
    const sh=new THREE.Shape();sh.moveTo(-S/2,0);sh.lineTo(S/2,0);sh.lineTo(0,TH);sh.lineTo(-S/2,0);
    const pr=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:w-.01,bevelEnabled:false}),solid);pr.rotation.y=Math.PI/2;pr.position.set(-(w-.01)/2,0,z0+S/2);pr.castShadow=true;g.add(pr);
    // 양쪽 경사면 롤 3줄씩
    const nr=3,rr=S/nr/2*.95;for(const sd of[-1,1]){const bz=z0+S/2+sd*S/2,ax=z0+S/2,dzz=ax-bz,dy=TH,nl=Math.hypot(dzz,dy),nz_=sd*dy/nl,ny_=Math.abs(dzz)/nl;for(let i=0;i<nr;i++){const tt=(i+.5)/nr;cyl(rr,w,0,dy*tt+ny_*rr*.35,bz+dzz*tt+nz_*rr*.35,g);}}
    // 옆면: 작은 삼각형 9개(위로 향한 것은 바탕색, 아래로 향한 것은 크림색)
    const pos=[],col=[],cA=new THREE.Color(A),cC=new THREE.Color(CR),n=3,ss=S/n,hh=TH/n;
    const tri=(p1,p2,p3,c)=>{for(const q of[p1,p2,p3]){pos.push(0,q[1],q[0]);col.push(c.r,c.g,c.b);}};
    for(let r=0;r<n;r++){const cnt=n-r,y0=r*hh,xs=-S/2+r*ss/2;for(let k=0;k<cnt;k++){const a=xs+k*ss;tri([a,y0],[a+ss,y0],[a+ss/2,y0+hh],cA);if(k<cnt-1)tri([a+ss/2,y0+hh],[a+ss,y0],[a+ss*1.5,y0+hh],cC);}}
    const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));cg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));cg.computeVertexNormals();
    for(const sx of[-1,1]){const cm=new THREE.Mesh(cg,capM);cm.position.set(sx*(w/2+.002),0,z0+S/2);cm.scale.set(1,.97,.97);g.add(cm);}
    // 방석: 경첩(삼각형 앞 아래 모서리)을 축으로 접힘
    const piv=new THREE.Group();piv.position.set(0,0,zh);g.add(piv);const ML=.5,MT=.08,yb=folded?-MT:0;
    bx(w,MT*.55,ML,solid,0,yb+MT*.3,ML/2,piv,true);const nm=7,mr=ML/nm/2;for(let i=0;i<nm;i++){const c=cyl(mr,w,0,yb+MT-mr*.75,mr+i*2*mr,piv);c.scale.set(1,1,.75);}
    if(folded)piv.rotation.x=-Math.PI*2/3;
  }else if(T.kind==='pegboard'){
    // 흰 타공판: 25mm 간격 구멍(캔버스 무늬), 벽에서 살짝 띄우는 뒷면 받침
    const cv=document.createElement('canvas'),px=512,ratio=h/w;cv.width=px;cv.height=Math.max(64,Math.round(px*ratio));const x=cv.getContext('2d');x.fillStyle='#f7f7f5';x.fillRect(0,0,cv.width,cv.height);x.fillStyle='#8d8f92';
    const nx=Math.round(w/.025),ny=Math.round(h/.025),sx=cv.width/nx,sy=cv.height/ny,rr=Math.min(sx,sy)*.17;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){x.beginPath();x.arc(sx*(i+.5),sy*(j+.5),rr,0,7);x.fill();}
    const tx=new THREE.CanvasTexture(cv);tx.anisotropy=4;const face=M({map:tx,roughness:.7}),edge=M({color:0xf2f2f0,roughness:.7});
    const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,.005),[edge,edge,edge,edge,face,edge]);b.position.set(0,h/2,d/2-.0025);b.castShadow=true;b.receiveShadow=true;g.add(b);
    for(const sx2 of[-1,1])bx(.02,h*.9,d-.005,edge,sx2*(w/2-.03),h/2,-.0025,g);
  }else if(T.kind==='photoboard'){
    // 프레임 없는 폼보드(두께 5mm): 앞면에 사진, 옆·뒷면은 흰 보드
    const edge=M({color:0xf2f1ec,roughness:.8}),tex=T.img==='seamap'?smTex():photoTex(T.img),fm=T.img==='apply'?new THREE.MeshBasicMaterial({map:tex}):new THREE.MeshStandardMaterial({map:tex,roughness:.6,metalness:0});if(T.img==='apply'&&tex){tex.anisotropy=renderer.capabilities.getMaxAnisotropy();tex.needsUpdate=true;}
    bx(w,h,d,edge,0,h/2,0,g,true);const f=new THREE.Mesh(new THREE.PlaneGeometry(w,h),fm);f.position.set(0,h/2,d/2+.0006);f.receiveShadow=true;g.add(f);if(T.img==='seamap'){f.userData.smFace={w,h};setTimeout(()=>{try{smPins();}catch(_){}},0);}
  }else if(T.kind==='microwave'){
    // 보겔 레트로 전자레인지: 둥근 모서리 아이보리 몸체, 왼쪽 문(검은 창 + VÖGEL), 크롬 세로 손잡이, 오른쪽 다이얼 2개, 짙은 회색 발
    const ft=.025,bh=h-ft,body=M({color:c,roughness:.35}),blk=M({color:0x151515,roughness:.3,metalness:.1}),chrome=M({color:0xdfe2e4,metalness:.85,roughness:.18}),dial=M({color:0xf4f4f2,roughness:.4}),gray=M({color:0x3c3d3f,roughness:.6});
    for(const sx of[-1,1])for(const sz of[-1,1]){const f=new THREE.Mesh(new THREE.CylinderGeometry(.016,.018,ft,12),gray);f.position.set(sx*(w/2-.05),ft/2,sz*(d/2-.05));g.add(f);}
    {const r=.03,sh=new THREE.Shape();sh.moveTo(-w/2+r,0);sh.lineTo(w/2-r,0);sh.quadraticCurveTo(w/2,0,w/2,r);sh.lineTo(w/2,bh-r);sh.quadraticCurveTo(w/2,bh,w/2-r,bh);sh.lineTo(-w/2+r,bh);sh.quadraticCurveTo(-w/2,bh,-w/2,bh-r);sh.lineTo(-w/2,r);sh.quadraticCurveTo(-w/2,0,-w/2+r,0);
      const eg=new THREE.ExtrudeGeometry(sh,{depth:d-.01,bevelEnabled:false,curveSegments:8});eg.translate(0,0,-(d-.01)/2);const m=new THREE.Mesh(eg,body);m.position.y=ft;m.castShadow=m.receiveShadow=true;g.add(m);}
    const fz=d/2-.005+.003,dw=w*.76,dx=-w/2+dw/2,cy=ft+bh/2;
    bx(dw-.01,bh-.02,.006,M({color:c.clone().multiplyScalar(1.02),roughness:.3}),dx,cy,fz,g);bx(dw*.76,bh*.6,.004,blk,dx-dw*.04,cy+.004,fz+.004,g);
    {const cv=document.createElement('canvas');cv.width=256;cv.height=64;const x=cv.getContext('2d');x.fillStyle='#e9e9e6';x.font='bold 40px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('VÖGEL',128,34);
      const lb=new THREE.Mesh(new THREE.PlaneGeometry(.07,.0175),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true}));lb.position.set(dx-dw*.04,cy-bh*.22,fz+.0065);g.add(lb);}
    const hx=-w/2+dw-.03;bx(.012,bh*.66,.012,chrome,hx,cy,fz+.03,g);for(const sy of[-1,1])bx(.012,.012,.028,chrome,hx,cy+sy*bh*.31,fz+.016,g);
    bx(.004,bh-.02,.004,M({color:0xcfcac0}),-w/2+dw,cy,fz+.002,g);
    const px=-w/2+dw+(w-dw)/2;for(const dy of[.055,-.045]){const ring=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.008,24),chrome);ring.rotation.x=Math.PI/2;ring.position.set(px,cy+dy,fz+.004);g.add(ring);
      const fc=new THREE.Mesh(new THREE.CylinderGeometry(.026,.026,.01,24),dial);fc.rotation.x=Math.PI/2;fc.position.set(px,cy+dy,fz+.008);g.add(fc);bx(.008,.034,.008,chrome,px,cy+dy,fz+.015,g);}
  }else if(T.kind==='crate'){
    const nC=Math.max(1,Math.round((it&&it.n)||1)),gOuter=g;for(let ci=0;ci<nC;ci++){const g=new THREE.Group();g.position.y=ci*(dm.h/nC);gOuter.add(g);const h=dm.h/nC;
    // 플라스틱 운반 상자: 위가 트인 상자 + 바깥으로 접힌 윗테, 긴 면 세로 보강대, 짧은 면 손잡이 구멍, 모서리 격자
    const pm=M({color:c,roughness:.45}),dk=M({color:c.clone().multiplyScalar(.72),roughness:.5}),t=.01,inset=.012,bw=w-2*inset,bd=d-2*inset,lip=.018;
    bx(bw,.008,bd,pm,0,.004,0,g,true);
    for(const sz of[-1,1])bx(bw,h-lip,t,pm,0,(h-lip)/2,sz*(bd/2-t/2),g,true);for(const sx of[-1,1])bx(t,h-lip,bd,pm,sx*(bw/2-t/2),(h-lip)/2,0,g,true);
    for(const sz of[-1,1])bx(w,lip,.022,pm,0,h-lip/2,sz*(d/2-.011),g,true);for(const sx of[-1,1])bx(.022,lip,d,pm,sx*(w/2-.011),h-lip/2,0,g,true);
    for(const sz of[-1,1]){for(const x of[-bw*.28,0,bw*.28])bx(.012,h-lip-.01,.008,pm,x,(h-lip)/2,sz*(bd/2+.004),g);bx(bw-.02,.01,.008,pm,0,(h-lip)*.5,sz*(bd/2+.004),g);
      for(const sx of[-1,1])for(let i=0;i<3;i++)for(let j=0;j<2;j++)bx(.012,.012,.003,dk,sx*(bw/2-.025-j*.018),.03+i*(h-lip-.05)/2,sz*(bd/2+.009),g);}
    for(const sx of[-1,1]){bx(.003,.03,bd*.38,dk,sx*(bw/2+.0015),h-lip-.03,0,g);for(const sz of[-1,1])bx(.008,h-lip-.01,.012,pm,sx*(bw/2+.004),(h-lip)/2,sz*bd*.32,g);}}
  }else if(T.kind==='suitcase'){
    // 뮤토 캐리어: 바퀴 4개(더블 스피너) + 몸통(앞·뒤 껍데기, 가운데 지퍼 띠) + 무늬(피크: 사선·세로 골, 랑고: 가로 골) + 손잡이·잠금장치
    const st=T.style||'peak',wh=.075,bh=h-wh,shell=M({color:c,roughness:.35,metalness:.05}),back=st==='rango'?M({color:0x2b2b2b,roughness:.45}):shell,blk=M({color:0x1e1e1e,roughness:.55}),rib=M({color:c.clone().multiplyScalar(st==='rango'?.93:.9),roughness:.4});
    const fd=d*.55,bd=d-fd-.02;bx(w,bh,fd,shell,0,wh+bh/2,d/2-fd/2,g,true);bx(w-.01,bh-.01,bd,back,0,wh+bh/2,-d/2+bd/2,g,true);bx(w-.006,bh-.006,.022,blk,0,wh+bh/2,-d/2+bd+.011,g,true);
    const fz=d/2+.002,X0=-w/2+.035,X1=w/2-.035,Y0=wh+.04,Y1=h-.04;
    const ribAt=(xa,ya,xb,yb,mat)=>{const L=Math.hypot(xb-xa,yb-ya);if(L<.02)return;const m=bx(L,.007,.004,mat||rib,(xa+xb)/2,(ya+yb)/2,fz,g);m.rotation.z=Math.atan2(yb-ya,xb-xa);};
    const clip=(px,py,dx,dy,x0,x1,y0,y1)=>{let t0=-9,t1=9;for(const[p,q]of[[-dx,px-x0],[dx,x1-px],[-dy,py-y0],[dy,y1-py]]){if(Math.abs(p)<1e-9){if(q<0)return null;continue;}const r=q/p;if(p<0)t0=Math.max(t0,r);else t1=Math.min(t1,r);}return t0<t1?[px+dx*t0,py+dy*t0,px+dx*t1,py+dy*t1]:null;};
    if(st==='rango'){for(let i=0;i<5;i++){const y=Y0+.04+(Y1-Y0-.08)*(i+.5)/5;bx(w*.7,.035,.01,rib,-w*.06,y,fz,g,true);}
      bx(.035,.13,.006,blk,w/2-.075,wh+bh*.55,fz+.002,g);bx(.01,.03,.002,M({color:0xe08a2a}),w/2-.075,wh+bh*.6,fz+.006,g);
      for(const y of[Y0+.03,Y1-.03])bx(.05,.04,.012,shell,w/2-.04,y,fz-.002,g);}
    else{const sp=.032,a=Math.PI/4,dx=Math.cos(a),dy=Math.sin(a),xm=(X0+X1)/2+.04,ym=wh+bh*.45;
      if(st==='peak20'){bx(w*.72,bh*.72,.006,blk,-w*.06,wh+bh*.52,fz+.001,g);bx(w*.68,bh*.68,.006,shell,-w*.06,wh+bh*.52,fz+.004,g);}
      const zx=st==='peak20'?[-w*.06-w*.34,-w*.06+w*.34,wh+bh*.52-bh*.34,wh+bh*.52+bh*.34]:[X0,X1,Y0,Y1];
      for(let k=-30;k<=30;k++){const ox=k*sp*Math.SQRT2;const sgU=clip(xm+ox,ym,-dx,dy,zx[0],Math.min(zx[1],xm),ym,zx[3]);if(sgU)ribAt(...sgU);const sgL=clip(xm+ox,ym,-dx,-dy,zx[0],zx[1],zx[2],ym);if(sgL)ribAt(...sgL);}
      for(let x=xm+sp*.6;x<zx[1]-.01;x+=sp)ribAt(x,ym+.02,x,zx[3]);
      const tri=new THREE.Mesh(new THREE.CircleGeometry(.022,3),blk);tri.rotation.z=Math.PI/2;tri.position.set(xm-.03,ym+.01,fz+.008);g.add(tri);}
    for(const sx of[-1,1])for(const sz of[-1,1]){const cx=sx*(w/2-.045),cz=sz*(d/2-.045);bx(.05,.03,.05,blk,cx,wh-.012,cz,g);for(const o of[-.014,.014]){const wl=new THREE.Mesh(new THREE.CylinderGeometry(.026,.026,.016,16),blk);wl.rotation.z=Math.PI/2;wl.position.set(cx+o,.028,cz);g.add(wl);}}
    bx(.18,.025,.035,blk,0,h+.006,0,g,true);bx(.06,.01,.06,blk,0,h-.002,-d/2+.06,g);
    bx(.025,.15,.03,blk,w/2+.006,wh+bh*.55,0,g);bx(.014,.06,.035,M({color:0x6c6e70,metalness:.5,roughness:.35}),w/2+.004,wh+bh*.72,d/2-fd*.7,g);
  }else if(T.kind==='archfold'){
    const L=archLayout(it?it.fs|0:0),G=archGeo(),edge=M({color:0xcfc6b6,roughness:.8}),yel=M({color:c,roughness:.5}),ivo=M({color:0xf1ede2,roughness:.55}),ply=M({color:0xd8c7a3,roughness:.75}),hg=M({color:0x333333,metalness:.4});
    for(const sg of L.segs){const p=new THREE.Group();p.position.set(sg.x,0,sg.z);p.rotation.y=sg.a;g.add(p);
      const e=new THREE.Mesh(G.ex,edge);e.castShadow=e.receiveShadow=true;p.add(e);
      const f=new THREE.Mesh(G.face,yel);f.position.z=ARCH.t/2+.0006;p.add(f);const b=new THREE.Mesh(G.face,ivo);b.rotation.y=Math.PI;b.position.set(ARCH.P,0,-ARCH.t/2-.0006);p.add(b);
      for(const hy of[.25,.95])bx(.006,.05,.014,hg,0,hy,0,p);}
    
  }else if(T.kind==='namestamp'){
    /* 문자 도장: 1cm 파란 받침대 + 나무 도장 + 인주 */
    const ped=M({color:0x1f5fd6,roughness:.45}),wood=M({color:0x9a6a3c,roughness:.6}),rub=M({color:0xb02a22,roughness:.8});bx(w,.01,d,ped,0,.005,0,g,true);
    const sg=new THREE.Group();sg.position.set(-w*.18,.01,0);sg.userData.stampHop=1;g.add(sg);
    const hd=new THREE.Mesh(new THREE.CylinderGeometry(.011,.014,.055,16),wood);hd.position.y=.045;const kn=new THREE.Mesh(new THREE.SphereGeometry(.015,14,10),wood);kn.position.y=.078;for(const o of[hd,kn]){o.castShadow=true;sg.add(o);}bx(.034,.012,.034,wood,0,.012,0,sg,true);bx(.032,.004,.032,rub,0,.003,0,sg);
    bx(.075,.012,.05,M({color:0x222222,roughness:.5}),w*.2,.016,0,g,true);bx(.065,.002,.04,rub,w*.2,.023,0,g);
  }else if(T.kind==='drawercab'){
    // 아이보리 서랍장: 위 가로 서랍 3개 + 아래 두 줄 세로 서랍 5개씩, 서랍마다 반달 손가락 홈과 황동 이름표 틀
    const t=.012,body=M({color:c,roughness:.55}),fr=M({color:c.clone().multiplyScalar(1.02),roughness:.5}),hole=M({color:0x3a3530,roughness:.9}),brass=M({color:0x7a5a3a,metalness:.5,roughness:.45}),card=M({color:0xf6f2e6,roughness:.8});
    bx(t,h,d,body,-w/2+t/2,h/2,0,g,true);bx(t,h,d,body,w/2-t/2,h/2,0,g,true);bx(w,t,d,body,0,h-t/2,0,g,true);bx(w,.02,d,body,0,.01,0,g,true);bx(w-2*t,h-t-.02,.006,body,0,(h-t+.02)/2,-d/2+.003,g,true);
    const fz=d/2-.004,iw=w-2*t,topH=(h-t-.02)*.27,y2=h-t-topH,colW=(iw-t)/2;
    const OP=it&&it.dOpen||[];let DI=0;
    const drawer=(x,y0,y1,dw)=>{const hh=y1-y0-.004,dg=new THREE.Group(),DQ=DI,pull=OP.includes(DI++)?d*.7:0;dg.position.z=pull;dg.userData.dq=DQ;g.add(dg);bx(dw-.004,hh,.012,fr,x,(y0+y1)/2,fz,dg,true);
      if(pull){const td=d-.03,tz=fz-.006-td/2,ih=hh*.8;bx(dw-.012,.004,td,body,x,y0+.006,tz,dg,true);for(const sx of[-1,1])bx(.004,ih,td,body,x+sx*(dw/2-.008),y0+.004+ih/2,tz,dg,true);bx(dw-.012,ih,.004,body,x,y0+.004+ih/2,tz-td/2,dg,true);drwNote(dg,x,y0+.0085,tz,dw,td,DQ);}
      const r=Math.min(.018,dw*.12),n=new THREE.Mesh(new THREE.CircleGeometry(r,16,Math.PI,Math.PI),hole);n.position.set(x,y1-.004,fz+.0065);dg.add(n);
      const lw=Math.min(.045,dw*.3),lh=lw*.5,ly=y1-.004-r-lh*.9;bx(lw,lh,.003,brass,x,ly,fz+.007,dg);bx(lw*.72,lh*.6,.002,card,x,ly,fz+.0088,dg);};
    for(let i=0;i<3;i++){const a=y2+topH*i/3,b=y2+topH*(i+1)/3;drawer(0,a,b,iw);}
    bx(iw,t*.8,d-.01,body,0,y2,0,g,true);bx(t,y2-.02,d-.01,body,0,(y2+.02)/2,0,g,true);
    for(const sx of[-1,1])for(let i=0;i<5;i++){const a=.02+(y2-.02)*i/5,b=.02+(y2-.02)*(i+1)/5;drawer(sx*(t/2+colW/2),a,b,colW);}
  }else if(T.kind==='speaker'){
    // 하만카돈 오닉스 스튜디오 8: 패브릭 원반형 몸통 + 비스듬히 두른 샴페인 금속 링 손잡이, 앞면 로고, 윗면 버튼
    const fab=M({color:c,roughness:.95}),gold=M({color:0xc8b79a,metalness:.55,roughness:.3}),R0=Math.min(w*.47,h*.5),cy=h*.5;
    const body=new THREE.Mesh(new THREE.SphereGeometry(R0,40,24),fab);body.scale.set(1,1,(d*.5)/R0);body.position.y=cy;body.castShadow=body.receiveShadow=true;g.add(body);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(R0*1.06,.011,12,64),gold);ring.position.set(0,cy+.004,-.004);ring.rotation.x=.42;ring.castShadow=true;g.add(ring);
    bx(.06,.011,.006,gold,0,cy-R0*.42,d*.5*Math.sqrt(1-.42*.42)+.002,g);
    const foot=new THREE.Mesh(new THREE.CylinderGeometry(.045,.05,.012,24),M({color:0x8d877d,roughness:.7}));foot.position.y=.006;g.add(foot);
    for(let i=-2;i<=2;i++){const a=i*.16,b=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.003,10),M({color:0xbdb5a8,roughness:.6}));b.position.set(Math.sin(a)*R0*.98,cy+Math.cos(a)*R0*.98,-.005);b.rotation.z=-a;g.add(b);}
    const led=new THREE.Mesh(new THREE.SphereGeometry(.004,8,6),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:0}));led.position.set(0,cy+R0*.99,.01);led.userData.spkLed=true;g.add(led);
  }else if(T.kind==='extinguisher'){
    // 소화기 + 빨간 받침대(정사각 25cm, 위가 좁은 사다리꼴 몸통, 윗면에 둥근 컵, 앞면에 '소화기 FIRE EXTINGUISHER')
    const red=M({color:c,roughness:.35}),blk=M({color:0x1f1f1f,roughness:.6}),sw=Math.min(w,d),sb=Math.min(.1,h*.18),lip=.014,top=sw*.82;
    const stand=M({color:0xb8262a,roughness:.4}),standD=M({color:0x8f1a1e,roughness:.45});
    bx(sw,lip,sw,stand,0,lip/2,0,g,true);
    const fr=new THREE.Mesh(new THREE.CylinderGeometry(top/Math.SQRT2,(sw-.012)/Math.SQRT2,sb-lip,4,1),stand);fr.rotation.y=Math.PI/4;fr.position.y=lip+(sb-lip)/2;fr.castShadow=fr.receiveShadow=true;g.add(fr);
    const rc=Math.min(.085,top*.42),ring=new THREE.Mesh(new THREE.TorusGeometry(rc,.009,8,32),stand);ring.rotation.x=Math.PI/2;ring.position.y=sb;g.add(ring);
    const hole=new THREE.Mesh(new THREE.CircleGeometry(rc-.006,32),standD);hole.rotation.x=-Math.PI/2;hole.position.y=sb+.001;g.add(hole);
    {const cv=document.createElement('canvas');cv.width=512;cv.height=192;const x=cv.getContext('2d');x.fillStyle='#f1d9a0';x.textAlign='center';x.textBaseline='middle';x.font='bold 96px sans-serif';x.fillText('소화기',256,72);x.font='bold 36px serif';x.fillText('FIRE EXTINGUISHER',256,156);
      const sl=Math.atan2((sw-.012-top)/2,sb-lip),fh=(sb-lip)/Math.cos(sl),lbl=new THREE.Mesh(new THREE.PlaneGeometry(top*.95,fh*.8),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false}));
      lbl.rotation.x=-sl;lbl.position.set(0,lip+(sb-lip)/2,(top+sw-.012)/4+.002);g.add(lbl);}
    const r=Math.min(.075,rc-.01),y0=sb-.03,bh=(h-y0)*.8;
    const body=new THREE.Mesh(new THREE.CylinderGeometry(r,r,bh,24),red);body.position.y=y0+bh/2;body.castShadow=true;g.add(body);
    const dome=new THREE.Mesh(new THREE.SphereGeometry(r,24,12,0,Math.PI*2,0,Math.PI/2),red);dome.position.y=y0+bh;g.add(dome);
    const nk=h-(y0+bh)-r*.6;bx(.04,nk,.04,blk,0,y0+bh+r*.6+nk/2-.01,0,g,true);bx(.11,.012,.025,blk,.03,h-.012,0,g);
    const hose=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,bh*.7,8),blk);hose.position.set(r+.01,y0+bh*.55,0);g.add(hose);
  }else if(T.kind==='cabopen'){
    // 아래는 문 달린 수납장, 위는 앞이 트인 빈칸(기본 25cm) + 윗판
    const tb=.018,sp=Math.min(T.gap!=null?T.gap:.25,h-.25),pl=Math.min(.05,h*.06),y1=h-tb-sp,inner=M({color:c.clone().multiplyScalar(.93),roughness:.65});
    bx(w-.03,pl,d-.06,M({color:0x55585c}),0,pl/2,-.01,g,true);
    for(const sx of[-1,1])bx(tb,h-pl,d-.02,mat,sx*(w/2-tb/2),pl+(h-pl)/2,-.01,g,true);
    bx(w,tb,d-.02,mat,0,h-tb/2,-.01,g,true);bx(w-2*tb,tb,d-.03,mat,0,y1+tb/2,-.015,g,true);bx(w-2*tb,h-pl,.012,inner,0,pl+(h-pl)/2,-d/2+.006,g,true);
    cabInner(g,w,d,pl,y1,mat,M({color:c.clone().multiplyScalar(.9),roughness:.7}),T.cols,it&&it.open);
  }else if(T.kind==='cabinet'){
    const pl=Math.min(.07,h*.15),t=.018,inner=M({color:c.clone().multiplyScalar(.9),roughness:.7});
    bx(w-.03,pl,d-.06,M({color:0x55585c}),0,pl/2,-.01,g,true);
    for(const sx of[-1,1])bx(t,h-pl,d-.02,mat,sx*(w/2-t/2),pl+(h-pl)/2,-.01,g,true);bx(w,t,d-.02,mat,0,h-t/2,-.01,g,true);
    cabInner(g,w,d,pl,h-t,mat,inner,T.cols,it&&it.open);
  }else if(T.kind==='desk'){
    bx(w,.03,d,mat,0,h-.015,0,g,true);for(const sx of[-1,1])for(const sz of[-1,1])bx(.04,h-.03,.04,M({color:0x3a3c3e,metalness:.4,roughness:.4}),sx*(w/2-.04),(h-.03)/2,sz*(d/2-.04),g,true);
  }else if(T.kind==='quattro'){
    // 두닷 콰트로 에어: 모서리 둥근 얇은 상판 + 굵은 원형 다리 + 얇은 프레임
    const t=.022,r=Math.min(.035,w/4,d/4),sh=new THREE.Shape(),x0=-w/2,z0=-d/2;
    sh.moveTo(x0+r,z0);sh.lineTo(-x0-r,z0);sh.quadraticCurveTo(-x0,z0,-x0,z0+r);sh.lineTo(-x0,-z0-r);sh.quadraticCurveTo(-x0,-z0,-x0-r,-z0);sh.lineTo(x0+r,-z0);sh.quadraticCurveTo(x0,-z0,x0,-z0-r);sh.lineTo(x0,z0+r);sh.quadraticCurveTo(x0,z0,x0+r,z0);
    const tg=new THREE.ExtrudeGeometry(sh,{depth:t,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:2,curveSegments:8});tg.rotateX(-Math.PI/2);
    const top=new THREE.Mesh(tg,M({color:c,roughness:.45}));top.position.y=h-t-.003;top.castShadow=true;top.receiveShadow=true;g.add(top);
    const fm=M({color:c.clone().multiplyScalar(.97),roughness:.35,metalness:.15}),lr=.026,ix=w/2-.055,iz=d/2-.05;
    bx(w-.12,.04,.02,fm,0,h-t-.026,iz,g);bx(w-.12,.04,.02,fm,0,h-t-.026,-iz,g);bx(.02,.04,d-.1,fm,ix,h-t-.026,0,g);bx(.02,.04,d-.1,fm,-ix,h-t-.026,0,g);
    for(const sx of[-1,1])for(const sz of[-1,1]){const l=new THREE.Mesh(new THREE.CylinderGeometry(lr,lr,h-t-.006,20),fm);l.position.set(sx*ix,(h-t-.006)/2,sz*iz);l.castShadow=true;g.add(l);
      const f=new THREE.Mesh(new THREE.CylinderGeometry(lr*.9,lr*.9,.008,16),M({color:0xbdbdb8,roughness:.7}));f.position.set(sx*ix,.004,sz*iz);g.add(f);}
  }else if(T.kind==='shellchair'){
    // 사진 속 의자: 흰 플라스틱 쉘 + 파란 방석 + 흰 원형 파이프 다리 (75cm 책상용, 좌면 45cm)
    const wh=M({color:c,roughness:.4}),tube=M({color:c.clone().multiplyScalar(.96),roughness:.3,metalness:.2}),blue=M({color:0x2e5ea8,roughness:.85});
    const n=Math.max(1,Math.round((it&&it.n)||1)),hb=h-(n-1)*STKK.shellchair,cg=new THREE.Group(),sy=Math.min(.45,hb*.56),tr=.011;
    bx(w*.9,.022,d*.82,wh,0,sy,.02,cg,true);bx(w*.84,.028,d*.74,blue,0,sy+.025,.03,cg,true);
    const R0=.34,bh=Math.max(.08,hb-sy-.04),th=(w*.9)/R0,bg=new THREE.CylinderGeometry(R0,R0,bh,24,1,true,Math.PI-th/2,th);
    const back=new THREE.Mesh(bg,M({color:c,roughness:.4,side:THREE.DoubleSide}));back.position.set(0,sy+.04+bh/2,-d/2+.06+R0);back.castShadow=true;
    const bk=new THREE.Group();bk.add(back);bk.position.set(0,0,0);cg.add(bk);
    const tubeB=(a,b)=>{const v=new THREE.Vector3().subVectors(b,a),m=new THREE.Mesh(new THREE.CylinderGeometry(tr,tr,v.length(),12),tube);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());m.castShadow=true;cg.add(m);};
    for(const sx of[-1,1])for(const sz of[-1,1])tubeB(new THREE.Vector3(sx*(w/2-.07),sy-.01,sz*(d/2-.08)+.02),new THREE.Vector3(sx*(w/2-.03),.005,sz*(d/2-.035)+.01));
    for(const sx of[-1,1])tubeB(new THREE.Vector3(sx*(w*.36),sy,-d/2+.1),new THREE.Vector3(sx*(w*.34),sy+.06,-d/2+.08));
    for(let k=0;k<n;k++){const q=k?cg.clone():cg;q.position.y=k*STKK.shellchair;g.add(q);}
  }else if(T.kind==='stool'){
    // 이케아 마리우스형 스툴 (구멍 없는 둥근 좌판) — n개를 포개 쌓은 모습
    const n=Math.max(1,Math.round((it&&it.n)||1)),hb=h-(n-1)*STK,seat=M({color:c,roughness:.45}),leg=M({color:c.clone().multiplyScalar(.95),roughness:.3,metalness:.35});
    const rs=Math.min(w,d)*.4,rf=Math.min(w,d)/2-.012,tr=.009,v0=new THREE.Vector3(0,1,0);
    for(let k=0;k<n;k++){const y0=k*STK;
      const st=new THREE.Mesh(new THREE.CylinderGeometry(rs,rs*.97,.028,32),seat);st.position.y=y0+hb-.014;st.castShadow=true;st.receiveShadow=true;g.add(st);
      const rim=new THREE.Mesh(new THREE.TorusGeometry(rs*.78,.007,6,32),leg);rim.rotation.x=Math.PI/2;rim.position.y=y0+hb-.035;g.add(rim);
      for(let q=0;q<4;q++){const a=Math.PI/4+q*Math.PI/2,A=new THREE.Vector3(Math.cos(a)*rs*.78,y0+hb-.035,Math.sin(a)*rs*.78),B=new THREE.Vector3(Math.cos(a)*rf,y0+.004,Math.sin(a)*rf),vv=new THREE.Vector3().subVectors(A,B);
        const m=new THREE.Mesh(new THREE.CylinderGeometry(tr,tr*.8,vv.length(),10),leg);m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(v0,vv.normalize());m.castShadow=true;g.add(m);}}
  }else if(T.kind==='chair'){
    const leg=M({color:0x2b2d2f,metalness:.4}),sy=Math.min(.46,h*.52);
    bx(w*.92,.06,d*.9,mat,0,sy,.02,g,true);const bh=Math.max(.05,h-sy-.03);bx(w*.9,bh,.05,mat,0,sy+.03+bh/2,-d/2+.06,g,true);
    for(const sx of[-1,1])for(const sz of[-1,1])bx(.03,sy-.03,.03,leg,sx*(w/2-.06),(sy-.03)/2,sz*(d/2-.06),g,true);
  }else if(T.kind==='shelf'){
    for(const sx of[-1,1])bx(.018,h,d,mat,sx*(w/2-.009),h/2,0,g,true);bx(w,h,.008,dk,0,h/2,-d/2+.004,g);
    const lv=Math.max(1,Math.round((h-.068)/.34)),ys=(h-.068)/lv;
    for(let i=0;i<=lv;i++){const y=.05+i*ys;bx(w-.036,.018,d,mat,0,y,0,g,true);
      if(i<lv){let x=-w/2+.04;while(x<w/2-.1){const bw=.025+Math.random()*.03,bh=ys*(.55+Math.random()*.3);if(Math.random()<.85)bx(bw,bh,d*.75,M({color:new THREE.Color().setHSL(Math.random(),.18,.35+Math.random()*.3),roughness:.8}),x+bw/2,y+.009+bh/2,.01,g,true);x+=bw+.004;}}}
  }else if(T.kind==='carton'){
    // 무지 골판지 상자: 몸통 + 윗날개 이음선 + 옆 접합부 (+ 우체국 박스는 양 옆면에 호수 숫자)
    const kraft=M({color:c,roughness:.92}),seam=M({color:c.clone().multiplyScalar(.55),roughness:.9});
    bx(w,h,d,kraft,0,h/2,0,g,true);
    {const mm=it&&/^box(\d+)$/.exec(it.type);if(mm){const tx=numTex(mm[1]),sz=Math.min(d,h)*.39,mg=.015;for(const sx of[-1,1]){const pl=new THREE.Mesh(new THREE.PlaneGeometry(sz,sz),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));pl.position.set(sx*(w/2+.002),h-mg-sz/2,sx*(d/2-mg-sz/2));pl.rotation.y=sx*Math.PI/2;g.add(pl);}}}
    bx(w-.004,.003,.004,seam,0,h+.0005,0,g);
    bx(.004,h-.004,.003,seam,w/2-.03,h/2,d/2+.0005,g);
  }else if(T.kind==='doghouse'){
    // 자작나무 앞뒤판(오각형, 앞판은 문 구멍) + 흰 벽·지붕 + 바닥 쿠션. 앞 = +z
    const birch=M({color:0xe9d6b4,roughness:.75}),wh=M({color:c,roughness:.6}),cu=M({color:0xf2ece0,roughness:1}),pt=.018,hw=h*.56;
    const pent=(W2,y0,y1,y2)=>{const p=new THREE.Shape();p.moveTo(-W2,y0);p.lineTo(W2,y0);p.lineTo(W2,y1);p.lineTo(0,y2);p.lineTo(-W2,y1);p.closePath();return p;};
    for(const fr of[1,-1]){const sh=pent(w/2,0,hw,h);if(fr>0){const hole=pent(w*.3,.03,hw*.98,h*.8);sh.holes.push(hole);}
      const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:pt,bevelEnabled:false}),birch);m.position.z=fr>0?d/2-pt:-d/2;m.castShadow=m.receiveShadow=true;g.add(m);}
    const t=.012,a=w/2-.012,dz=d-2*pt;for(const sx of[-1,1]){bx(t,hw-.01,dz,wh,sx*(a-t/2),(hw-.01)/2,0,g,true);
      const L=Math.hypot(a,h-.012-hw),r=bx(L,t,dz,wh,sx*a/2,(hw+h-.012)/2+t/2,0,g,true);r.rotation.z=-sx*Math.atan2(h-.012-hw,a);}
    bx(w-.03,.012,dz,birch,0,.006,0,g,true);const cs=bx(w-.09,.055,dz-.05,cu,0,.04,0,g,true);cs.scale.y=1;
    bx(.016,.016,dz,birch,0,h*.62,-.02,g);
  }else if(T.kind==='dogbowl'){
    // 원목 받침: 양쪽 삼각 다리 + 기울어진 상판 + 그릇 2개(밥·물) + 아래 가로대
    const wd=M({color:c,roughness:.8}),cer=M({color:0xfbfbf8,roughness:.3}),food=M({color:0x6b4224,roughness:.9}),wat=M({color:0xbfd9e6,roughness:.1,metalness:.1,transparent:true,opacity:.8});
    const tri=new THREE.Shape();tri.moveTo(-d/2,0);tri.lineTo(d/2,0);tri.lineTo(0,h);tri.closePath();
    for(const sx of[-1,1]){const m=new THREE.Mesh(new THREE.ExtrudeGeometry(tri,{depth:.02,bevelEnabled:false}),wd);m.rotation.y=Math.PI/2;m.position.x=sx*(w/2-.03)-.01;m.castShadow=true;g.add(m);
      bx(.018,.018,.018,wd,sx*(w/2-.03)+sx*.018,h*.6,0,g);}
    const tp=bx(w,.02,.13,wd,0,h*.66,0,g,true);tp.rotation.x=.12;bx(w-.06,.018,.03,wd,0,.03,-.03,g,true);
    for(const[sx,fm]of[[-1,wat],[1,food]]){const bw=new THREE.Mesh(new THREE.CylinderGeometry(.058,.042,.04,24),cer);bw.position.set(sx*.1,h*.66+.012,0);bw.rotation.x=.12;bw.castShadow=true;g.add(bw);
      if(fm!==food||it.fed){const f=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,fm===food?.012:.004,20),fm);f.position.set(sx*.1,h*.66+(fm===food?.03:.028),0);f.rotation.x=.12;g.add(f);}}
  }else if(T.kind==='system000'){
    // 레어로우 시스템000: 칸마다 4단 선반, 잡지칸(mag)은 앞면 왼쪽 칸 위 2단만
    const P=sysP(T,dm,it),white=M({color:c,roughness:.5,metalness:.05});
    const pmatH=M({map:postTexH(h),color:c.clone().multiplyScalar(.97),roughness:.4,metalness:.25}),pmatS=M({map:postGrooveTex(),color:c.clone().multiplyScalar(.97),roughness:.4,metalness:.25}),pmatT=M({color:c.clone().multiplyScalar(.97),roughness:.4,metalness:.25}),pmat=[pmatS,pmatS,pmatT,pmatT,pmatH,pmatH],foot=M({color:0xa9acaf,metalness:.7,roughness:.3});
    for(let i=0;i<=P.nb;i++){const x=-w/2+P.post/2+i*(P.bw+P.post);bx(P.post,h,.04,pmat,x,h/2,P.pz,g,true);const f=new THREE.Mesh(new THREE.CylinderGeometry(.03,.035,.015,16),foot);f.position.set(x,.008,P.pz);g.add(f);}
    let sd0=Math.round(w*1000+h*100+d*10);const rnd=()=>{sd0=(sd0*16807)%2147483647;return sd0/2147483647;};
    const COVER=['#2f7a46','#e7ddb5','#1d1d1d','#e8c2a8','#f4f1ea','#8d8f91'];
    for(const s of P.sides)for(let j=0;j<P.nb;j++){
      const cx=P.cx(j),z0=P.pz+s*.02,zf=z0+s*P.sd,zm=(z0+zf)/2;
      if(!ndr(it,s,j))bx(P.bw,.12,.02,white,cx,.11,z0+s*P.sd*.55,g,true);
      secShelves(T,P,s,j,it).forEach(({k,y:sy,t:sk_,bk,cust,rows})=>{const y=sy-.01;
        if(sk_==='mag'){
          /* 설계도: 깊이 238mm(기둥 포함), 패널 높이 약 29cm, 아래 끝은 앞에서 7.5cm 안쪽, 기둥 쪽 세로 받침판 */const DB=.218,yb=y+.015,zb=z0+s*.03,zt=z0+s*(DB-.075),dy=.29,dz=zb-zt,L=Math.hypot(dy,dz),th=Math.atan2(dz,dy);
          const pn=bx(P.bw,L,.012,white,cx,yb+dy/2,(zb+zt)/2,g,true);pn.rotation.x=th;pn.userData.shf=secKey(s,j)+':'+k;
          {const ux=Math.cos(th),uz_=Math.sin(th),nny=-Math.sin(th)*s,nnz=Math.cos(th)*s,by0=yb+dy/2-ux*L/2,bz0=(zb+zt)/2-uz_*L/2,ld=bx(P.bw,.003,.02,white,cx,by0+ux*.0105+nny*.0175,bz0+uz_*.0105+nnz*.0175,g,true);ld.rotation.x=th;}{/* 좌우 삼각 지지대 (받침판·뒷판 없음) */const sh3=new THREE.Shape();sh3.moveTo(0,yb);sh3.lineTo(zt-z0,yb);sh3.lineTo(zb-z0,yb+dy);sh3.lineTo(0,yb+dy*.9);sh3.lineTo(0,yb);
            const tg=new THREE.ExtrudeGeometry(sh3,{depth:.004,bevelEnabled:false});tg.rotateY(-Math.PI/2);
            for(const q of[-1,1]){const tm=new THREE.Mesh(tg,white);tm.position.set(cx+q*(P.bw/2-.004)+.002,0,z0);tm.castShadow=true;tm.receiveShadow=true;tm.userData.shf=secKey(s,j)+':'+k;g.add(tm);}}
          const nz=new THREE.Vector3(0,-Math.sin(th),Math.cos(th)).multiplyScalar(s*.012);
          if(!cust){for(const dx of[-.22,.2]){const cv=bx(P.bw*.32,L*.78,.006,M({color:new THREE.Color(COVER[Math.floor(rnd()*COVER.length)]),roughness:.6}),cx+dx*P.bw,yb+.01+dy/2+nz.y,(zb+zt)/2+nz.z,g,true);cv.rotation.x=th;}}
          else{const tg_=shTag(it,secKey(s,j),k),tOff=tg_?(TAGW+.022)/2:0,ns=(bk||[]).filter(n=>BKM[n]),xs=bkRow(ns,P.bw-.02-(tg_?TAGW+.022:0),it),uy=Math.cos(th),uz=Math.sin(th),ny=-Math.sin(th)*s,nz2=Math.cos(th)*s,by=yb+dy/2-uy*L/2,bz=(zb+zt)/2-uz*L/2;
            if(tg_){const tm=new THREE.Mesh(new THREE.BoxGeometry(TAGW,TAGW,.003),tagMat(tg_)),a_=.012+TAGW/2,o_=.013;tm.position.set(cx-s*(P.bw/2-.01-TAGW/2),by+uy*a_+ny*o_,bz+uz*a_+nz2*o_);tm.rotation.x=th;if(s<0)tm.rotation.y=0;tm.castShadow=true;tm.userData.shf=secKey(s,j)+':'+k;g.add(tm);}
            ns.forEach((n,i)=>{const b=BKM[n],t_=bkTh(it,n),me=bookMesh(n,t_,s>0?4:5,it),a_=.012+bkD(it,n).h/2,o_=.009+t_/2+i*.0015;if(!me)return;me.userData.bloc=secKey(s,j)+'|m|'+k+'|0|'+i;me.position.set(cx+s*(xs[i]+tOff),by+uy*a_+ny*o_,bz+uz*a_+nz2*o_);me.rotation.x=th;g.add(me);});}
        }else if(sk_==='drawer'){
          // 깊이 45cm 서랍장: 몸체 + 서랍 앞판 2개 + 손잡이 홈
          const y0=.18,y1=.6,dz=P.sd,zc=z0+s*dz/2,DK=secKey(s,j);
          bx(P.bw,y1-y0,dz-.02,M({color:c.clone().multiplyScalar(.92),roughness:.55}),cx,(y0+y1)/2,zc-s*.01,g,true).userData.drw=DK;
          bx(P.bw,.02,dz,white,cx,y1+.01,zc,g,true).userData.drw=DK;
          {const fm=M({color:c.clone().multiplyScalar(.97),roughness:.45}),dr=drDoorAt(it,s,j);
            if(dr){const hw=(P.bw-.006)/2-.002;for(const q of[-1,1])bx(hw,y1-y0-.006,.018,fm,cx+q*(hw/2+.002),(y0+y1)/2,z0+s*(dz-.009),g,true).userData.drw=DK;}
            else bx(P.bw-.006,y1-y0-.006,.018,fm,cx,(y0+y1)/2,z0+s*(dz-.009),g,true).userData.drw=DK;}
          // 캐비닛 윗면 책 2행(뒷줄·앞줄), 표지가 위로
          const cb=it.cb&&it.cb[secKey(s,j)];if(cb)lyRows(g,it,cb,cx,z0,s,dz,y1+.02,P,secKey(s,j)+'|c|0',Array.isArray(it.cbTilt)&&it.cbTilt.includes(secKey(s,j)));
        }else{const sh_=shAt(P,k,it,j);bx(P.bw,.02,sh_,white,cx,y,z0+s*sh_/2,g,true).userData.shf=secKey(s,j)+':'+k;bx(P.bw,.04,.012,white,cx,y+.02,z0+s*.006,g).userData.shf=secKey(s,j)+':'+k;if(cust&&rows)lyRows(g,it,rows,cx,z0,s,sh_,sy,P,secKey(s,j)+'|f|'+k,Array.isArray(it.cbTilt)&&it.cbTilt.includes(secKey(s,j)+':'+k));}
      });
    }
  }else if(T.kind==='plant'){
    // 극락조(여인초): 바퀴 받침 + 흰 원통 화분 + 긴 줄기 끝의 큰 잎
    let sd0=Math.round(w*977+h*131+d*7);const rnd=()=>{sd0=(sd0*16807)%2147483647;return sd0/2147483647;};
    const r=Math.min(w,d)/2,cad=.07,potH=Math.min(.55,h*.2);
    const blk=M({color:0x2a2a2a,roughness:.6}),pot=M({color:c,roughness:.35}),soil=M({color:0x3b2e24,roughness:1});
    const stemM=M({color:0x3d5a34,roughness:.6}),leafM=M({color:0x3f6b35,roughness:.55,side:THREE.DoubleSide}),leafL=M({color:0x5d8a45,roughness:.55,side:THREE.DoubleSide});
    const cy=(rt,rb,hh,mat,y)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,hh,18),mat);m.position.y=y;m.castShadow=m.receiveShadow=true;g.add(m);return m;};
    cy(r*.92,r*.92,.025,blk,cad-.0125);for(let i=0;i<4;i++){const a=i*Math.PI/2+.6,wh=new THREE.Mesh(new THREE.SphereGeometry(.022,10,8),blk);wh.position.set(Math.cos(a)*r*.7,.022,Math.sin(a)*r*.7);g.add(wh);}
    cy(r*.86,r*.82,potH,pot,cad+potH/2);{const sm=new THREE.Mesh(new THREE.CircleGeometry(r*.84,18),new THREE.MeshStandardMaterial({color:0x3b2e24,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));sm.rotation.x=-Math.PI/2;sm.position.y=cad+potH+.002;g.add(sm);}
    const up=new THREE.Vector3(0,1,0),base=cad+potH-.03,N=11,stems=[];
    const SPR=it&&it.spread||1;for(let i=0;i<N;i++){const az=i*2.39996+rnd()*.4,tilt=(.06+rnd()*.5)*SPR,Ls=.9+rnd()*1.0,Lf=.5+rnd()*.35,droop=(.25+rnd()*.5)*Math.min(1.3,.4+.6*SPR);stems.push({az,tilt,Ls,Lf,droop});}
    const dirOf=(az,t)=>new THREE.Vector3(Math.sin(t)*Math.cos(az),Math.cos(t),Math.sin(t)*Math.sin(az));
    let top=0;for(const q of stems){const a=dirOf(q.az,q.tilt),b=dirOf(q.az,q.tilt+q.droop);top=Math.max(top,a.y*q.Ls+b.y*q.Lf);}
    const k=(h-base)/top;
    for(const q of stems){const a=dirOf(q.az,q.tilt),Ls=q.Ls*k,Lf=q.Lf*k,tip=a.clone().multiplyScalar(Ls);tip.y+=base;
      const st=new THREE.Mesh(new THREE.CylinderGeometry(.008,.014,Ls,6),stemM);st.position.set(tip.x/2,base+(tip.y-base)/2,tip.z/2);st.quaternion.setFromUnitVectors(up,a);st.castShadow=true;g.add(st);
      const wl=Lf*(.32+rnd()*.12),sh=new THREE.Shape();sh.moveTo(0,0);sh.bezierCurveTo(wl*.65,Lf*.15,wl*.6,Lf*.8,0,Lf);sh.bezierCurveTo(-wl*.6,Lf*.8,-wl*.65,Lf*.15,0,0);
      const lf=new THREE.Mesh(new THREE.ShapeGeometry(sh,5),rnd()<.35?leafL:leafM);lf.castShadow=true;
      const lg=new THREE.Group();lg.position.copy(tip);lg.quaternion.setFromUnitVectors(up,dirOf(q.az,q.tilt+q.droop));lg.add(lf);lf.rotation.y=q.az+Math.PI/2+(rnd()-.5)*.8;
      const rib=new THREE.Mesh(new THREE.BoxGeometry(.006,Lf*.95,.006),stemM);rib.position.y=Lf*.47;rib.rotation.y=lf.rotation.y;lg.add(rib);g.add(lg);}
  }else if(T.kind==='screen'){
    // 천장형 스크린: 케이스 뒤(-z)를 벽에 붙이고, 천은 벽에서 약 1.2cm 떨어져 내려옴
    const cs=M({color:c,roughness:.4,metalness:.15}),L=Math.max(.002,scrDrop/100),fw=Math.max(.3,w-.16),cz=-d/2+.045,fz=-d/2+.012;
    bx(w,h,.09,cs,0,h/2,cz,g,true);for(const sx of[-1,1])bx(.02,h,.09,M({color:0xdedede}),sx*(w/2-.01),h/2,cz,g);
    const fab=new THREE.Mesh(new THREE.PlaneGeometry(fw,L),M({color:0xffffff,emissive:0xffffff,emissiveIntensity:.12,roughness:.9,side:THREE.DoubleSide}));fab.position.set(0,-L/2,fz);fab.receiveShadow=true;g.add(fab);
    if(scrDrop>=8){const bd=new THREE.Mesh(new THREE.PlaneGeometry(fw,.025),M({color:0x1d1d1d,side:THREE.DoubleSide}));bd.position.set(0,-.06,fz+.001);g.add(bd);}
    bx(fw+.05,.035,.022,M({color:0xc9cacb,roughness:.4,metalness:.3}),0,-L-.017,fz+.004,g,true);bx(.025,.06,.012,M({color:0xcccccc}),fw/2-.05,-L-.06,fz+.02,g);
  }else if(T.kind==='projector'){
    // 엡손 EH-TW7100: 몸체(렌즈=+z) + 브래킷 + 봉 + 천장판
    const pw=M({color:c,roughness:.3}),pdk=M({color:0x2a2a2a,roughness:.4}),bh=Math.min(.157,h*.5),pole=Math.max(.02,h-bh-.032);
    bx(w,bh,d,pw,0,bh/2,0,g,true);bx(.18,.02,.18,pw,0,bh+.01,0,g,true);bx(.045,pole,.045,pw,0,bh+.02+pole/2,0,g,true);bx(.15,.012,.15,pw,0,h-.006,0,g);
    const ln=new THREE.Mesh(new THREE.CylinderGeometry(.05,.055,.035,28),pdk);ln.rotation.x=Math.PI/2;ln.position.set(-w*.25,bh/2,d/2+.017);g.add(ln);
    const PON=!!(it&&it.on),gl=new THREE.Mesh(new THREE.CylinderGeometry(.036,.036,.005,24),PON?new THREE.MeshBasicMaterial({color:0xfff6dc}):M({color:0x334455,roughness:.1,metalness:.6}));gl.rotation.x=Math.PI/2;gl.position.set(-w*.25,bh/2,d/2+.036);g.add(gl);
    if(PON){/* 렌즈에서 좁게 나온 빛이 스크린 천에 좌우 5cm씩 남기고 16:9 직사각형으로 맺힘 */const lx=-w*.25,ly=bh/2,lz=d/2+.04,sc=it&&items.find(q=>types[q.type].kind==='screen');
      const halo=new THREE.Mesh(new THREE.CircleGeometry(.05,24),new THREE.MeshBasicMaterial({color:0xfff0b0,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}));halo.position.set(lx,ly,lz);halo.raycast=()=>{};g.add(halo);const pl=new THREE.PointLight(0xfff0c8,.4,1);pl.position.set(lx,ly,lz+.08);if(!MOBV&&!FEWL)g.add(pl);
      if(sc){const sd=dimsOf(sc),L_=Math.max(.002,scrDrop/100),fw=Math.max(.3,sd.w-.16),fz=-sd.d/2+.012,hw=fw/2-.05,top=-.08,hh=Math.min(hw*2*9/16,Math.max(.05,L_-.12));
        if(L_>.2){const sa=sc.rot*Math.PI/180,pa=-it.rot*Math.PI/180,toL=(x,y)=>{const wx=sc.x+x*Math.cos(sa)+(fz+.003)*Math.sin(sa),wz=sc.z-x*Math.sin(sa)+(fz+.003)*Math.cos(sa),wy=(sc.y||0)+y;const dx=wx-it.x,dz=wz-it.z;return[dx*Math.cos(pa)+dz*Math.sin(pa),wy-(it.y||0),-dx*Math.sin(pa)+dz*Math.cos(pa)];};
          const C=[toL(-hw,top),toL(hw,top),toL(hw,top-hh),toL(-hw,top-hh)],A=[lx,ly,lz],pos=[];for(let k=0;k<4;k++){const a=C[k],b=C[(k+1)%4];pos.push(...A,...a,...b);}
          const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));const beam=new THREE.Mesh(bg,new THREE.MeshBasicMaterial({color:0xfff3c4,transparent:true,opacity:.07,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));beam.raycast=()=>{};beam.userData.light=1;g.add(beam);
          const qg=new THREE.BufferGeometry();qg.setAttribute('position',new THREE.Float32BufferAttribute([...C[0],...C[1],...C[2],...C[0],...C[2],...C[3]],3));const img=new THREE.Mesh(qg,new THREE.MeshBasicMaterial({color:0xfff6e0,transparent:true,opacity:.35,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));img.raycast=()=>{};img.userData.light=1;g.add(img);}}}
    for(let i=0;i<6;i++)bx(.006,.08,.008,pdk,w/2+.003,bh/2,-d/2+.06+i*.016,g);
  }else if(T.kind==='board'){
    const cc=it&&it.col?new THREE.Color(BCOL[it.col]):c,wd=M({color:cc,roughness:.6}),ed=M({color:cc.clone().multiplyScalar(it&&it.col==='black'?1.6:.86),roughness:.7});bx(w,h,d,wd,0,h/2,0,g,true);
    for(const sz of[-1,1])bx(w,h*.6,.003,ed,0,h/2,sz*(d/2+.0015),g);for(const sx of[-1,1])bx(.003,h*.6,d,ed,sx*(w/2+.0015),h/2,0,g);
  }else if(T.kind==='dog'){
    // 웨스티: 흰 몸통, 짧은 다리(걸을 때 흔들림), 쫑긋한 귀, 검은 코·눈, 위로 선 꼬리
    const wf=M({color:c,roughness:.95}),bk=M({color:0x1b1b1b,roughness:.4}),sc_=d/.56,legs=[],rig=new THREE.Group(),bd=new THREE.Group();rig.position.set(0,.14*sc_,-.15*sc_);bd.position.set(0,-.14*sc_,.15*sc_);rig.add(bd);g.add(rig);
    /* v268: 허리 관절 — 몸통을 앞·뒤 반으로 나누고 뒤쪽(엉덩이·뒷다리·꼬리)을 허리에서 살짝 흔들리게. 모양은 그대로 */
    const hip=new THREE.Group();hip.position.set(0,.2*sc_,-.02*sc_);bd.add(hip);
    {const b1=new THREE.Mesh(new THREE.CylinderGeometry(.0925*sc_,.095*sc_,.15*sc_,14),wf);b1.rotation.x=Math.PI/2;b1.position.set(0,.2*sc_,.055*sc_);b1.castShadow=true;bd.add(b1);
     const b2=new THREE.Mesh(new THREE.CylinderGeometry(.09*sc_,.0925*sc_,.15*sc_,14),wf);b2.rotation.x=Math.PI/2;b2.position.set(0,0,-.075*sc_);b2.castShadow=true;hip.add(b2);}
    {const e=new THREE.Mesh(new THREE.SphereGeometry(.095*sc_,14,10),wf);e.position.set(0,.2*sc_,.13*sc_);e.castShadow=true;bd.add(e);const e2=new THREE.Mesh(new THREE.SphereGeometry(.095*sc_,14,10),wf);e2.position.set(0,0,-.15*sc_);e2.castShadow=true;hip.add(e2);}
    const hd=new THREE.Group();hd.position.set(0,.3*sc_,.2*sc_);bd.add(hd);
    const sk=new THREE.Mesh(new THREE.SphereGeometry(.085*sc_,16,12),wf);sk.scale.set(1.05,1,1);hd.add(sk);
    const mz=new THREE.Mesh(new THREE.SphereGeometry(.05*sc_,12,10),wf);mz.scale.set(1,.85,1.2);mz.position.set(0,-.025*sc_,.075*sc_);hd.add(mz);
    const ns=new THREE.Mesh(new THREE.SphereGeometry(.014*sc_,10,8),bk);ns.position.set(0,-.012*sc_,.135*sc_);hd.add(ns);
    for(const sx of[-1,1]){const ey=new THREE.Mesh(new THREE.SphereGeometry(.011*sc_,8,6),bk);ey.position.set(sx*.034*sc_,.018*sc_,.07*sc_);hd.add(ey);
      const ear=new THREE.Mesh(new THREE.ConeGeometry(.026*sc_,.07*sc_,8),wf);ear.position.set(sx*.045*sc_,.085*sc_,-.005*sc_);ear.rotation.z=-sx*.25;hd.add(ear);}
    for(let i=0;i<8;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.03*sc_,8,6),wf);const a=i/8*Math.PI*2;f.position.set(Math.cos(a)*.075*sc_,Math.sin(a)*.06*sc_-.01*sc_,.01*sc_);hd.add(f);}
    const knees=[];for(const[lx,lz]of[[-.055,.13],[.055,.13],[-.055,-.15],[.055,-.15]]){const rear=lz<0,lg=new THREE.Group();lg.position.set(lx*sc_,rear?-.06*sc_:.14*sc_,rear?(lz+.02)*sc_:lz*sc_);
      /* v268: 다리 관절 — 윗다리와 아랫다리로 나누고 무릎(앞다리 손목·뒷다리 발목)에서 접힘 */const up=new THREE.Mesh(new THREE.CylinderGeometry(.025*sc_,.0235*sc_,.066*sc_,10),wf);up.position.y=-.033*sc_;up.castShadow=true;lg.add(up);
      const kn=new THREE.Group();kn.position.y=-.065*sc_;lg.add(kn);const lo=new THREE.Mesh(new THREE.CylinderGeometry(.0235*sc_,.022*sc_,.066*sc_,10),wf);lo.position.y=-.032*sc_;lo.castShadow=true;kn.add(lo);
      const pw=new THREE.Mesh(new THREE.SphereGeometry(.027*sc_,8,6),wf);pw.scale.set(1,.6,1.3);pw.position.set(0,-.065*sc_,.01*sc_);kn.add(pw);(rear?hip:bd).add(lg);legs.push(lg);knees.push(kn);}
    const tl=new THREE.Group();tl.position.set(0,.05*sc_,-.23*sc_);const tc=new THREE.Mesh(new THREE.ConeGeometry(.022*sc_,.11*sc_,8),wf);tc.position.y=.05*sc_;tc.rotation.x=-.35;tl.add(tc);hip.add(tl);
    g.userData.dog={legs,knees,hip,tail:tl,head:hd,rig,sc:sc_};
  }else if(T.kind==='person'){
    /* 사람 모형: 관절 위치는 자세별 계산 그대로, 몸 윤곽·옷·피부·머리카락을 단순하게 (앞 = +z) */
    const P=personGeo(it||{type:Object.keys(types).find(k=>types[k]===T)}),Hh=P.H,s_=P.s,pose=(it&&it.pose)||'stand',tyK=it?it.type:Object.keys(types).find(k=>types[k]===T);
    const ST=({person150:{skin:0xe2b896,top:0xf6f5f1,bot:0x3d5f8f,hair:0x1b1714,bob:1,shorts:0,slip:0xe6dfd0},person172:{skin:0xd9ab86,top:0x1d1e21,bot:0xf1c22e,hair:0x151210,bob:0,shorts:1,slip:0x2e3034}})[tyK]||null;
    const gm=M({color:c,roughness:.8}),mk=v=>v==null?gm:M({color:v,roughness:.85}),mSk=ST?mk(ST.skin):gm,mTop=ST?mk(ST.top):gm,mBot=ST?M({color:ST.bot,roughness:.9}):gm,mHair=ST?M({color:ST.hair,roughness:.6,side:THREE.DoubleSide}):null,mSl=ST?M({color:ST.slip,roughness:.7}):gm;
    const V=(x,y,z)=>new THREE.Vector3(x,y,z),lerp=(a,b,t)=>a.clone().lerp(b,t),
      seg=(a,b,r1,r2,m,zs)=>{const v=new THREE.Vector3().subVectors(b,a),mm=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,v.length(),28,2),m);mm.position.copy(a).add(b).multiplyScalar(.5);mm.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());if(zs)mm.scale.z=zs;mm.castShadow=true;g.add(mm);return mm;},
      limb=(a,b,r,m)=>seg(a,b,r,r*.92,m||gm),
      ball=(p,r,m,sc)=>{const mm=new THREE.Mesh(new THREE.SphereGeometry(r,24,18),m||gm);mm.position.copy(p);if(sc)mm.scale.set(sc[0],sc[1],sc[2]);mm.castShadow=true;g.add(mm);return mm;};
    const hz=P.hz,hipY=P.hipY,shY=hipY+(.818-.53)*Hh,shZ=hz-(P.sit?.015:0),shw=.12*Hh,hpw=.085*Hh,ua=.186*Hh,fa=.146*Hh,th=.245*Hh,sn=.246*Hh,ank=.039*Hh,ar=.024*Hh,lr=.034*Hh;
    /* 몸통: 회전체(Lathe)로 매끈하게 — 골반·허리·가슴·어깨 윤곽, 아래는 바지, 위는 상의 */
    const fem=ST&&ST.bob,big=ST&&!ST.bob,pel=V(0,hipY,hz);
    const PR=big?[[-.075,0],[-.066,.055],[-.05,.096],[-.025,.113],[.01,.12],[.06,.127],[.11,.126],[.16,.12],[.21,.114],[.245,.1],[.268,.075],[.284,.045],[.292,.03]]
      :fem?[[-.07,0],[-.06,.05],[-.042,.084],[-.015,.098],[.02,.097],[.07,.082],[.11,.08],[.16,.09],[.2,.089],[.235,.082],[.26,.062],[.28,.036],[.29,.026]]
      :[[-.07,0],[-.06,.05],[-.04,.08],[0,.085],[.08,.075],[.16,.085],[.23,.085],[.26,.065],[.285,.035],[.29,.025]];
    const rAt=u=>{for(let i=1;i<PR.length;i++)if(u<=PR[i][0]){const t=(u-PR[i-1][0])/(PR[i][0]-PR[i-1][0]),e=t*t*(3-2*t);return PR[i-1][1]+(PR[i][1]-PR[i-1][1])*e;}return PR[PR.length-1][1];};
    const lathe=(u0,u1,m,grow)=>{const pts=[],n=16;for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;pts.push(new THREE.Vector2(Math.max(.0005,rAt(u)*Hh*(grow||1)),u*Hh));}const lg=new THREE.LatheGeometry(pts,28);lg.computeVertexNormals();const mm=new THREE.Mesh(lg,m);mm.position.set(0,hipY,(hz+shZ)/2-(big&&P.sit?.009*Hh:0));mm.scale.z=big?(P.sit?.66:.8):fem?.7:.66;/* v251: 앉은 남자 — 배가 책상 모서리에 걸리지 않게 앞뒤 두께를 줄이고 살짝 뒤로 */mm.castShadow=true;g.add(mm);return mm;};
    const uB=big?.03:.035;lathe(PR[0][0],uB,mBot);lathe(uB-.025,PR[PR.length-1][0],mTop,1.025);
    const look=(pose==='read'||pose==='sitread')?.022*Hh:pose==='sittype'?.008*Hh:0,hr=.062*Hh;/* v220: 목이 머리 아래쪽 안까지 곧게 이어지게(끊겨 보이지 않게), 거북목 완화 */
    seg(V(0,shY-.03*Hh,shZ-.004*Hh),V(0,shY+.1*Hh-hr*.45,shZ+look*.85),(big?.036:.028)*Hh,(big?.033:.026)*Hh,mSk);
    const hp=V(0,shY+.1*Hh,shZ+look),head=ball(hp,hr,mSk,big?[.97,1.1,1.02]:[.9,1.12,1]);
    /* 머리카락 */
    if(ST){const cap=new THREE.Mesh(new THREE.SphereGeometry(hr*1.06,20,12,0,Math.PI*2,0,Math.PI*(fem?.5:.44)),mHair);cap.scale.set(.92,1.1,1.02);cap.position.copy(hp).add(V(0,.008*Hh,-.006*Hh));cap.rotation.x=-.18;g.add(cap);
      if(fem){const bl=.105*Hh,bob=new THREE.Mesh(new THREE.CylinderGeometry(hr*1.0,hr*1.12,bl,22,1,true,.95,Math.PI*2-1.9),mHair);bob.scale.set(.96,1,1.02);bob.position.copy(hp).add(V(0,-bl/2+.02*Hh,-.004*Hh));g.add(bob);}
      else{const back=new THREE.Mesh(new THREE.SphereGeometry(hr*1.05,18,10,Math.PI*1.12,Math.PI*.76,Math.PI*.41,Math.PI*.17),mHair);back.scale.set(.92,1.1,1.02);back.position.copy(hp);g.add(back);}}
    /* 다리: 바지(여성 긴 청바지 / 남성 반바지) + 슬리퍼 */
    const LK=big?1.55:fem?1.22:1,AK=big?1.5:fem?1.2:1,hpX=hpw*(big?1.12:1);
    for(const sx of[-1,1]){const hip=V(sx*hpX,hipY,hz);let knee,ankle;ball(hip,lr*LK*1.15,mBot);
      if(P.sit){knee=V(sx*hpw*1.05,hipY+.01,hz+th);ankle=V(sx*hpw*1.1,Math.max(ank,hipY+.01-sn),hz+th+.04*Hh);}else{knee=V(sx*hpw,hipY-th,.005);ankle=V(sx*hpw,ank,0);}
      const R=lr*LK;if(ST&&ST.shorts){const sEnd=lerp(hip,knee,.72);seg(hip,sEnd,R*1.18,R*1.05,mBot);seg(lerp(hip,knee,.68),knee,R*.9,R*.72,mSk);ball(knee,R*.72,mSk);seg(knee,lerp(knee,ankle,.35),R*.72,R*.8,mSk);seg(lerp(knee,ankle,.35),ankle,R*.8,R*.45,mSk);ball(ankle,R*.45,mSk);}
      else if(ST){seg(hip,knee,R*1.08,R*.86,mBot);ball(knee,R*.86,mBot);seg(knee,lerp(knee,ankle,.35),R*.86,R*.84,mBot);seg(lerp(knee,ankle,.35),lerp(knee,ankle,.93),R*.84,R*.66,mBot);seg(lerp(knee,ankle,.9),ankle,R*.42,R*.4,mSk);ball(ankle,R*.4,mSk);}
      else{limb(hip,knee,lr);ball(knee,lr*.95);limb(knee,ankle,lr*.8);}
      const fy=ankle.y-ank,fz=ankle.z+.05*Hh;if(ST){bx(.058*Hh,.011*Hh,.155*Hh,mSl,ankle.x,fy+.0055*Hh,fz,g,true);bx(.046*Hh,.024*Hh,.125*Hh,mSk,ankle.x,fy+.023*Hh,fz-.005*Hh,g,true);bx(.06*Hh,.014*Hh,.04*Hh,mSl,ankle.x,fy+.03*Hh,fz+.03*Hh,g,true);}
      else bx(.055*Hh,.035*Hh,.15*Hh,gm,ankle.x,ankle.y-.02*Hh,fz,g,true);}
    /* 팔: 반소매(상의) + 피부 */
    for(const sx of[-1,1]){const n0=g.children.length;const shX=shw*(big?1.08:1),sh=V(sx*shX,shY-.02*Hh,shZ);let el,wr;
      if(pose==='read'||pose==='sitread'){el=V(sx*(shw-.01*Hh),shY-ua*.92,shZ+.06*Hh);wr=V(sx*.055*Hh,el.y+fa*.55,shZ+.06*Hh+fa*.8);}
      else if(pose==='sittype'){el=V(sx*(shw+.005*Hh),shY-ua*.93,shZ+.07*Hh);wr=V(sx*.1*Hh,el.y+.015*Hh,el.z+fa*.98);}
      else{el=V(sx*(shw+.012*Hh),shY-ua,shZ-.005);wr=V(sx*(shw+.018*Hh),el.y-fa,shZ+.02*Hh);}
      if(ST){const ox=sx*(big?.042:.012)*Hh;el.x+=ox;wr.x+=ox*.8;}{const LF=it&&HLIFT.get(it);if(LF&&LF[sx]){wr.y+=LF[sx];el.y+=LF[sx]*.35;}}const A=ar*AK;ball(sh,A*1.45,mTop,[1,.9,1]);const sl=lerp(sh,el,ST?.45:0);if(ST)seg(sh,sl,A*1.42,A*1.3,mTop);seg(ST?lerp(sh,el,.4):sh,el,A*1.12,A*.88,mSk);ball(el,A*.88,mSk);seg(el,lerp(el,wr,.4),A*.88,A*.92,mSk);seg(lerp(el,wr,.4),wr,A*.92,A*.7,mSk);handAt(g,el,wr,A,mSk,sx,handMode(pose));
      if(sx===-1&&P.sit){const ag=new THREE.Group();ag.userData.arm=1;for(const m of g.children.slice(n0))ag.add(m);g.add(ag);g.userData.parm={sh:sh.clone(),el:el.clone(),wr:wr.clone(),A,ST:!!ST,mTop,mSk,hp:hp.clone(),hr,Hh,sx,shY,shZ,hm:handMode(pose)};}}
    if(pose==='read'||pose==='sitread'){const by=shY-ua*.92+fa*.55+.02*Hh,bz=shZ+.06*Hh+fa*.8+.01,bk=new THREE.Mesh(new THREE.BoxGeometry(.16*Hh,.012*Hh,.11*Hh),M({color:0xc4573a,roughness:.7}));bk.position.set(0,by,bz);bk.rotation.x=-.9;g.add(bk);}
  }else if(T.kind==='fabricscreen'){
    // 패브릭 가림막: 천장 압착 봉 2개 + 위 가로봉에 주름 잡힌 리넨 천
    const pole=M({color:0xe9e9e6,roughness:.35,metalness:.3}),fab=M({color:c,roughness:.95,side:THREE.DoubleSide}),pr=.012,px=w/2-.015;
    for(const sx of[-1,1]){const pl=new THREE.Mesh(new THREE.CylinderGeometry(pr,pr,h-.02,12),pole);pl.position.set(sx*px,h/2,0);pl.castShadow=true;g.add(pl);
      bx(.04,.01,.04,M({color:0x3a3a3a}),sx*px,.005,0,g);bx(.04,.01,.04,M({color:0x3a3a3a}),sx*px,h-.005,0,g);}
    const ry=h-.09,rod=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,2*px,10),pole);rod.rotation.z=Math.PI/2;rod.position.set(0,ry,0);g.add(rod);
    const fF=it&&[2,3,4].includes(it.fold)?it.fold:1,fFull=ry-.04;
    // 커튼처럼 옆(왼쪽 기둥 쪽)으로 모아 접힘: 폭이 1/4·1/3·절반으로 줄고 주름이 촘촘·깊어짐
    const fwFull=2*px-.03,fw=fwFull/fF,fh=fFull,seg=Math.max(16,Math.round(fwFull*60)),geo=new THREE.PlaneGeometry(fw,fh,seg,8),pa=geo.attributes.position,amp=Math.min(.02,d/3)*Math.min(2.6,Math.sqrt(fF)),folds=Math.max(3,Math.round(fwFull/.09));
    for(let i=0;i<pa.count;i++){const x=pa.getX(i),yy=pa.getY(i),t=(x+fw/2)/fw;pa.setZ(i,Math.sin(t*folds*Math.PI*2)*amp*(.85+.15*(yy+fh/2)/fh));}
    geo.computeVertexNormals();const cl=new THREE.Mesh(geo,fab);cl.position.set(-fwFull/2+fw/2,ry-fh/2-.01,0);cl.castShadow=true;cl.receiveShadow=true;g.add(cl);
    {const nr=Math.round(fwFull/.1);for(let i=0;i<=nr;i++)bx(.012,.03,.012,pole,-fwFull/2+i*fw/nr,ry-.02,0,g);}
  }else if(T.kind==='polepart'){
    // 천장 압착식 무타공 파티션: 아래 조절발 45mm + 판(10cm 단위) + 천장용 높이 조절발 35×35×63mm, 남는 틈은 조절발 나사로 메움
    const fb=.045,ja=.063,ph=Math.max(.1,Math.floor((h-fb-ja)/.1+1e-6)*.1),top=fb+ph,gap=Math.max(0,h-top-ja);
    const pm=it&&it.perf?M({color:c,map:perfTex(w-.022,ph),roughness:.55}):M({color:c,roughness:.55}),rail=M({color:c.clone().multiplyScalar(.92),roughness:.5}),chrome=M({color:0xc9ccce,metalness:.8,roughness:.25}),steel=M({color:0x6f7275,metalness:.6,roughness:.4});
    bx(w-.022,ph,d*.8,pm,-.011,fb+ph/2,0,g,true);bx(.022,ph,d,rail,w/2-.011,fb+ph/2,0,g,true);bx(w-.022,.06,d*.85,rail,-.011,top-.03,0,g,true);
    for(const sx of[-1,1]){const x=sx*(w/2-.05);
      const f=new THREE.Mesh(new THREE.CylinderGeometry(.018,.022,.012,16),chrome);f.position.set(x,.006,0);g.add(f);
      const sc=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,fb-.012,8),chrome);sc.position.set(x,.012+(fb-.012)/2,0);g.add(sc);}
    for(const x of(w>.5?[-w/4,w/4]:[0])){
      bx(.035,ja,.035,steel,x,top+ja/2,0,g,true);                                     // 천장용 조절발 몸체
      if(gap>.002){const rod=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,gap,10),chrome);rod.position.set(x,top+ja+gap/2,0);g.add(rod);}
      bx(.04,.005,.04,M({color:0x3a3a3a,roughness:.9}),x,h-.0025,0,g);}               // 천장 고무 패드
  }else if(T.kind==='rack'){
    // 화이트 렉: ㄱ자 기둥 3cm, 가로대 높이 6cm, 선반판
    const fr=M({color:c,roughness:.5,metalness:.15}),bd=M({color:c.clone().multiplyScalar(.96),roughness:.6}),p=.03,bh=.06,t=.003;
    for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx*(w/2-p/2),z=sz*(d/2-p/2);
      bx(p,h,t,fr,x,h/2,sz*(d/2-t/2),g,true);bx(t,h,p,fr,sx*(w/2-t/2),h/2,z,g,true);
      bx(p+.004,.01,p+.004,M({color:0x555555}),x,.005,z,g);}
    for(const y of rackS(T,h)){
      for(const sz of[-1,1])bx(w-2*p,bh,.012,fr,0,y-bh/2,sz*(d/2-.006),g,true);
      for(const sx of[-1,1])bx(.012,bh*.7,d-2*p,fr,sx*(w/2-.006),y-bh*.35,0,g,true);
      bx(w-.02,.012,d-.02,bd,0,y-.006,0,g,true);}
    if(it&&it.full){const L=rackS(T,h),kc=[0xc9a56c,0xbf9a60,0xd2b07a,0xb88f55];let k=0;
      for(let i=0;i<L.length-1;i++){const y0=L[i],sp=L[i+1]-bh-y0-.012;if(sp<.08)continue;const bwid=(w-2*p-.012)/2;
        for(const sx of[-1,1]){const hh=sp*(.86+.1*((k*7)%3)/2),kr=M({color:kc[k++%kc.length],roughness:.9}),dk=M({color:0x6e5434,roughness:.9});
          const bxm=bx(bwid-.008,hh,d-.05,kr,sx*(bwid/2+.003),y0+hh/2,0,g,true);bx(bwid-.012,.004,.06,M({color:0xd9c39a,roughness:.7}),sx*(bwid/2+.003),y0+hh+.001,0,g);
          bx(.07,.022,.002,dk,sx*(bwid/2+.003),y0+hh*.72,(d-.05)/2+.001,g);}}}
  }else if(T.kind==='fridge'){
    // 위니아 레트로 소형 냉장고: 둥근 모서리 몸체 + 앞문 + 로고 + 에너지 라벨
    const body=M({color:c,roughness:.35}),door=M({color:c.clone().multiplyScalar(1.02),roughness:.3}),r=Math.min(.07,w*.15);
    const sh=new THREE.Shape(),x0=-w/2,y0=.02,x1=w/2,y1=h;sh.moveTo(x0+r,y0);sh.lineTo(x1-r,y0);sh.quadraticCurveTo(x1,y0,x1,y0+r);sh.lineTo(x1,y1-r);sh.quadraticCurveTo(x1,y1,x1-r,y1);sh.lineTo(x0+r,y1);sh.quadraticCurveTo(x0,y1,x0,y1-r);sh.lineTo(x0,y0+r);sh.quadraticCurveTo(x0,y0,x0+r,y0);
    const bm=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:d-.04,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2,curveSegments:8}),body);bm.position.z=-d/2+.01;bm.castShadow=bm.receiveShadow=true;g.add(bm);
    bx(w-.03,.004,.004,M({color:0xbdb5a3}),0,h*.97,d/2-.012,g);
    bx(.12,.018,.003,M({color:0x2a2a2a}),0,h*.78,d/2-.004,g);
    bx(.05,.06,.003,M({color:0x4caf50}),w*.3,h*.1,d/2-.004,g);
    for(const sx of[-1,1])for(const sz of[-1,1])bx(.03,.02,.03,M({color:0x333333}),sx*(w/2-.05),.01,sz*(d/2-.06),g);
  }else if(T.kind==='trashbin'){
    // 분리수거 쓰레기통: 몸체 + 경계선 + 윗 뚜껑(뒤 경첩으로 열림, 열려도 다른 가구에 걸리는 건 괜찮음) + 표시 아이콘
    const body=M({color:c,roughness:.45}),lidM=M({color:c.clone().multiplyScalar(1.03),roughness:.4}),lh=.01; // v218: 뚜껑 두께 1cm
    bx(w,h-lh,d,body,0,(h-lh)/2,0,g,true);bx(w+.004,.008,d+.004,M({color:0x9a958b,roughness:.5}),0,h-lh,0,g);
    if(it&&it.open)bx(w-.02,.004,d-.02,M({color:0x2b2a28,roughness:.9}),0,h-lh-.002,0,g);
    const lid=new THREE.Group();lid.position.set(0,h-lh,-d/2);lid.rotation.x=it&&it.open?-1.38:0;g.add(lid);
    bx(w,lh,d,lidM,0,lh/2,d/2,lid,true);bx(w*.6,.004,.03,M({color:0x8a857c}),0,lh+.002,d-.03,lid);
    bx(.04,.008,.003,M({color:0x6b675f}),0,lh/2,d+.002,lid);
  }else if(T.kind==='books'){
    // 40cm 책 묶음: 등이 앞(+z)을 향함
    const PAL=['#e9e4d8','#d9d6cf','#e07a3a','#c96a2f','#cfa95b','#9aa38f','#2f4f9a','#7a5a3c','#b9bcbf','#f2efe8','#3d3d3d','#a33b2f','#5f7f6a','#d8c27a'];
    let x=-w/2;while(x<w/2-.004){const bt=Math.min(w/2-x,.016+Math.random()*.03),bh=h*(.72+Math.random()*.28),bd=d*(.75+Math.random()*.25);
      const m=bx(Math.max(.004,bt-.0015),bh,bd,M({color:new THREE.Color(PAL[Math.floor(Math.random()*PAL.length)]),roughness:.75}),x+bt/2,bh/2,d/2-bd/2,g);m.castShadow=false;x+=bt;}
  }else if(T.kind==='armchair'){
    // 티크 암체어: 살대 옆판, 넓은 팔걸이, 방석·등쿠션·쿠션 2개
    const wood=M({color:c,roughness:.45}),cream=M({color:0xeeeae0,roughness:.9}),cloth=M({map:clothTex(),roughness:.9}),blue=M({color:0x1747c9,roughness:.6}),org=M({color:0xe2631d,roughness:.7});
    const aH=Math.min(.62,h*.8),sy=Math.min(.32,h*.42);
    for(const sx of[-1,1]){const x=sx*(w/2-.035);
      rbw(.045,aH,.045,wood,x,aH/2,d/2-.07,g);rbw(.045,h,.045,wood,x,h/2,-d/2+.06,g);
      rbw(.075,.03,d-.03,wood,x,aH+.015,0,g);rbw(.045,.05,d-.12,wood,x,sy,0,g);
      for(let i=0;i<6;i++)rbw(.018,aH-sy-.03,.022,wood,x,(aH+sy)/2,-d/2+.15+i*(d-.3)/5,g);}
    rbw(w-.08,.06,.045,wood,0,sy,d/2-.07,g);rbw(w-.08,.06,.045,wood,0,sy,-d/2+.06,g);rbw(w-.08,.06,.04,wood,0,h-.04,-d/2+.06,g);
    for(let i=0;i<7;i++)rbw(.02,h-sy-.1,.02,wood,-w/2+.12+i*(w-.24)/6,(h+sy)/2-.02,-d/2+.06,g);
    rbx(w-.17,.12,d-.2,.055,cream,0,sy+.08,.04,g);
    const bk=rbx(w-.2,.42,.11,.045,cloth,0,sy+.38,-d/2+.15,g);bk.rotation.x=-.12;
    const pl=rbx(.3,.2,.1,.045,blue,-.03,sy+.27,-d/2+.27,g);pl.rotation.set(-.3,0,.15);
    const bo=rbx(.2,.1,.1,.042,org,.1,sy+.2,-d/2+.32,g);bo.rotation.z=-.1;
  }else if(T.kind==='rocker'){
    // 원목 흔들의자: 곡선 받침, 기울어진 등받이 살, 줄무늬 방석·머리받침
    const wood=M({color:c,roughness:.45}),stripe=M({map:stripeTex(),roughness:.9}),sy=Math.min(.42,h*.4),aH=Math.min(.64,h*.62),br=-d/2+.13;
    for(const sx of[-1,1]){const x=sx*(w/2-.04);const N=8;
      for(let i=0;i<N;i++){const t0=-1+2*i/N,t1=-1+2*(i+1)/N;segR(x,.03+.1*t0*t0,t0*d/2,x,.03+.1*t1*t1,t1*d/2,.03,.04,wood,g);}
      segR(x,.05,.2,x,aH,.2,.04,.04,wood,g);segR(x,.06,-.15,x,h-.02,br,.045,.045,wood,g);
      rbw(.07,.03,.52,wood,x,aH+.015,.02,g);rbw(.045,.05,.5,wood,x,sy-.04,0,g);}
    rbw(w-.08,.05,.05,wood,0,sy-.04,.23,g);rbw(w-.08,.05,.05,wood,0,sy-.04,-.2,g);
    rbx(w-.12,.075,.44,.036,stripe,0,sy+.017,.02,g);
    const th=Math.atan2(-.15-br,h-.08),bg=new THREE.Group();bg.position.set(0,sy,-.15-(sy-.06)*Math.tan(th));bg.rotation.x=-th;g.add(bg);
    const L=(h-sy)/Math.cos(th)-.04;
    for(let i=0;i<7;i++)rbw(.02,L,.02,wood,-w/2+.1+i*(w-.2)/6,L/2,0,bg);
    rbw(w-.1,.05,.03,wood,0,L,0,bg);rbx(w-.16,.15,.1,.045,stripe,0,L-.09,.07,bg);rbx(w-.2,.3,.085,.04,stripe,0,.25,.07,bg);
  }else if(T.kind==='lacquer'){
    // 버마 칠기 상자: 붉은 바탕에 검은 하트 문양. 보물상자처럼 뒤쪽 경첩으로 뚜껑이 위로 열리고, 안에 물건을 넣을 수 있음
    const top=M({map:lacquerTex(true),roughness:.35}),side=M({map:lacquerTex(false),roughness:.35}),base=M({color:0x4a1812,roughness:.5}),inn=M({color:0x2a0d0a,roughness:.7}),rim=M({color:0x6a241b,roughness:.4});
    const lh=.07,bh=h-lh,t=.014;
    bx(w-.03,.04,d-.03,base,0,.02,0,g,true);bx(w-2*t,.01,d-2*t,inn,0,.045,0,g,true);
    for(const sx of[-1,1])bx(t,bh-.04,d,side,sx*(w/2-t/2),.04+(bh-.04)/2,0,g,true);
    for(const sz of[-1,1])bx(w-2*t,bh-.04,t,side,0,.04+(bh-.04)/2,sz*(d/2-t/2),g,true);
    for(const sx of[-1,1])bx(.003,bh-.06,d-2*t,inn,sx*(w/2-t-.0015),.05+(bh-.06)/2,0,g);for(const sz of[-1,1])bx(w-2*t,bh-.06,.003,inn,0,.05+(bh-.06)/2,sz*(d/2-t-.0015),g);
    const lid=new THREE.Group();lid.position.set(0,bh,-d/2);lid.rotation.x=it&&it.open?-1.95:0;g.add(lid);
    const lm=new THREE.Mesh(new THREE.BoxGeometry(w,lh,d),[side,side,top,inn,side,side]);lm.position.set(0,lh/2,d/2);lm.castShadow=lm.receiveShadow=true;lid.add(lm);
    bx(w+.008,.035,d+.008,rim,0,.0175,d/2,lid,true);
  }else if(T.kind==='curtaincab'){
    // 커튼 원목 수납장: 4단(바닥·중간·위·맨 위) + 맨 위 뒤·옆 난간 2줄 + 앞 커튼(열면 왼쪽으로 모임)
    const wood=M({color:c,roughness:.55}),dk=M({color:c.clone().multiplyScalar(.85),roughness:.6}),cur=M({color:0xf7f7f4,roughness:.9,transparent:true,opacity:.85,side:THREE.DoubleSide}),bh=h-.08;
    for(const sx of[-1,1])bx(.018,bh,d,wood,sx*(w/2-.009),bh/2,0,g,true);
    for(const y of[.05,bh*.4,bh*.72,bh-.009])bx(w-.036,.018,d-.01,y<.1?dk:wood,0,y,.005,g,true);
    bx(w-.036,.05,.012,wood,0,bh*.72-.03,d/2-.006,g);
    for(const sx of[-1,1])for(const sz of[-1,1])bx(.02,.08,.02,wood,sx*(w/2-.01),bh+.04,sz*(d/2-.01),g,true);
    for(const y of[h-.01,h-.05]){bx(w,.02,.02,wood,0,y,-d/2+.01,g,true);for(const sx of[-1,1])bx(.02,.02,d,wood,sx*(w/2-.01),y,0,g,true);}
    const ch=bh-.12,rodY=bh-.04;bx(w-.03,.012,.012,M({color:0xdddddd}),0,rodY,d/2+.012,g);
    const n=18;
    if(it&&it.open){const gw=Math.min(.16,w*.2),sw=gw/n;for(let i=0;i<n;i++)bx(sw+.003,ch,.004,cur,-w/2+.02+sw*(i+.5),rodY-.01-ch/2,d/2+.012+(i%2?.028:0),g);}
    else{const sw=(w-.04)/n;for(let i=0;i<n;i++)bx(sw+.004,ch,.003,cur,-w/2+.02+sw*(i+.5),rodY-.01-ch/2,d/2+.012+(i%2?.012:0),g);}
  }else if(T.kind==='housecab'){
    // 집 모양 유리 장식장: 박공지붕 + 앞 박공 + 양쪽 유리 여닫이문 + 안쪽 선반 2개
    const wood=M({color:c,roughness:.45}),dk=M({color:c.clone().multiplyScalar(.8),roughness:.5}),gl=M({color:0xd8eef2,transparent:true,opacity:.22,roughness:.05,depthWrite:false});
    const bh=Math.max(.2,h-.16),t=.016,rh=Math.max(.04,h-bh-.025),ov=.03;
    bx(w+.02,.03,d+.02,dk,0,.015,0,g,true);
    for(const sx of[-1,1])bx(t,bh-.03,d,wood,sx*(w/2-t/2),.03+(bh-.03)/2,0,g,true);
    bx(w,bh-.03,.006,dk,0,.03+(bh-.03)/2,-d/2+.003,g);bx(w-2*t,t,d-.02,wood,0,.03+t/2,-.01,g);bx(w+.01,t,d+.01,wood,0,bh-t/2,0,g,true);
    for(const f of[1/3,2/3])bx(w-2*t,.01,d-.04,wood,0,.03+(bh-.03)*f,-.01,g,true);
    const DEC=['#c8102e','#2a7ab0','#f2c14e','#3f8f4f','#e8e1cf','#7a3b8f'];
    for(const f of[0,1/3,2/3])for(let i=0;i<5;i++){const bw=.04+((i*37)%5)*.012,bh2=.03+((i*53)%4)*.02;bx(bw,bh2,.05,M({color:DEC[(i+Math.round(f*9))%DEC.length],roughness:.6}),-w/2+.07+i*(w-.14)/4,.03+(bh-.03)*f+.012+bh2/2,-.02,g);}
    const half=w/2+ov,al=Math.atan2(rh,half),L=Math.hypot(half,rh);
    for(const sx of[-1,1]){const rf=bx(L+.01,.022,d+.05,wood,sx*half/2,bh+rh/2+.012,0,g,true);rf.rotation.z=-sx*al;}
    const tri=new THREE.Shape();tri.moveTo(-w/2+.01,0);tri.lineTo(w/2-.01,0);tri.lineTo(0,rh-.01);tri.lineTo(-w/2+.01,0);
    const pd=new THREE.Mesh(new THREE.ExtrudeGeometry(tri,{depth:.012,bevelEnabled:false}),dk);pd.position.set(0,bh,d/2-.03);g.add(pd);
    const lw=w/2-t,lh=bh-.06,fr=.028,ang=it&&it.open?1.75:0;
    for(const sx of[-1,1]){const p=new THREE.Group();p.position.set(sx*(w/2-t),.045,d/2+.004);p.rotation.y=sx<0?-ang:ang;g.add(p);
      const cx=-sx*lw/2;
      bx(fr,lh,.018,wood,cx-sx*(lw/2-fr/2),lh/2,0,p,true);bx(fr,lh,.018,wood,cx+sx*(lw/2-fr/2),lh/2,0,p,true);
      bx(lw,fr,.018,wood,cx,fr/2,0,p,true);bx(lw,fr*1.6,.018,wood,cx,lh-fr*.8,0,p,true);
      bx(.016,lh-fr*2.6,.016,wood,cx+sx*lw*.08,lh/2,0,p,true);
      const gp=bx(lw-2*fr,lh-fr*2.6,.004,gl,cx,lh/2-fr*.3,0,p);gp.receiveShadow=false;gp.renderOrder=2;
      const kn=new THREE.Mesh(new THREE.SphereGeometry(.013,12,10),dk);kn.position.set(cx+sx*(lw/2-fr*1.3),lh*.48,.02);p.add(kn);}
  }else if(T.kind==='steelrack'){
    // 스테인리스 파이프 2칸: 아래 원목판(양쪽) + 가운데 유리 + 맨 위 유리
    const st=M({color:0xe4e6e8,metalness:.35,roughness:.28}),gl=M({color:0xd8eef2,transparent:true,opacity:.32,roughness:.05,depthWrite:false}),bd=M({color:0xc7a77a,roughness:.7});
    const r=.011,xs=[-w/2+.015,0,w/2-.015],zs=[-d/2+.015,d/2-.015],L=rackLv(h),lv=[.06,L.lb-.012-r,L.gm-.008-r,h-r];
    const cyl=(len,x,y,z,ax)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,10),st);m.position.set(x,y,z);if(ax==='x')m.rotation.z=Math.PI/2;if(ax==='z')m.rotation.x=Math.PI/2;m.castShadow=true;g.add(m);};
    for(const x of xs)for(const z of zs)cyl(h,x,h/2,z,'y');
    for(const y of lv){for(const z of zs)cyl(w,0,y,z,'x');for(const x of xs)cyl(d,x,y,0,'z');}
    for(const sx of[-1,1])bx(w/2-.03,.012,d-.03,bd,sx*w/4,L.lb-.006,0,g,true);
    for(const y of[L.gm,h]){const p=bx(w-.02,.008,d-.02,gl,0,y-.004,0,g);p.receiveShadow=false;p.renderOrder=2;}
    /* v231: 프린터 위 칸 채우기 — 왼쪽 종이 수납함, 오른쪽 큰 책 쌓기 (항목 편집에서 선택) */
    if(it&&it.fillL){const wf=M({color:0xf3f3f1,roughness:.5}),cols=[0xf6a6c1,0xffffff,0xbfe3c6,0xffb27a,0xe9e1cf,0x9ad0f0,0xfff1a8,0xff8fae];let ci=0;
      for(const cx of[-w/4-.145,-w/4+.145])for(let i=0;i<4;i++){const y=L.gm+.004+i*.056,tw=.27,td=Math.min(.34,d-.06);bx(tw,.004,td,wf,cx,y+.002,0,g);for(const sx of[-1,1])bx(.004,.042,td,wf,cx+sx*(tw/2-.002),y+.023,0,g);bx(tw,.042,.004,wf,cx,y+.023,-td/2+.002,g);bx(tw,.012,.006,wf,cx,y+.01,td/2-.003,g);
        const th=.006+((i*7+ci*3)%4)*.006;bx(tw-.02,th,td-.03,M({color:cols[ci++%cols.length],roughness:.9}),cx,y+.004+th/2,-.008,g);}}
    if(it&&it.fillR){const cols=[0x2f3a4a,0xd8cfbf,0x8a3b2e,0x3f6b5c,0xe9e4da,0xb98d4f,0x1f1f22,0x9aa4ad,0xc9563c,0xf0eadc];let ci=0;
      for(const[cx,n0]of[[w/4-.13,7],[w/4+.16,5]]){let y=L.gm+.004;for(let i=0;i<n0&&y<h-.03;i++){const bw=.3-((i*5+ci)%4)*.02,bdp=Math.min(d-.08,.24-((i*3+ci)%3)*.02),th=.014+((i*7+ci*2)%5)*.005,rt=((i*13+ci*5)%7-3)*.02;
        const bm=M({color:cols[ci++%cols.length],roughness:.75}),pg=M({color:0xf1ece0,roughness:.9});const b=new THREE.Mesh(new THREE.BoxGeometry(bw,th,bdp),[pg,bm,bm,bm,bm,bm]);b.position.set(cx,y+th/2,.01);b.rotation.y=rt;b.castShadow=true;g.add(b);y+=th+.001;}}}
  }else if(T.kind==='laserprinter'){
    // HP LaserJet Pro MFP M435nw: 검은 몸체 + 출력 슬롯 + 평판 스캐너 + 기울어진 터치 패널
    const body=M({color:c,roughness:.5}),top=M({color:c.clone().multiplyScalar(1.3),roughness:.45}),blk=M({color:0x111111,roughness:.6}),scr=M({color:0x9fb8c8,emissive:0x223344,emissiveIntensity:.3,roughness:.2});
    const bh=h*.7,sh=h*.22,lid=Math.max(.006,h-bh-.025-sh);
    bx(w,bh,d,body,0,bh/2,0,g,true);bx(w-.01,.025,d*.55,blk,0,bh+.0125,d*.2,g);
    bx(w*.98,sh,d*.92,top,0,bh+.025+sh/2,-d*.04,g,true);bx(w*.98,lid,d*.6,body,0,h-lid/2,-d*.15,g,true);
    const p=bx(w*.3,.02,.1,blk,w*.3,bh+.04,d/2-.01,g,true);p.rotation.x=-.5;const ps=bx(w*.22,.022,.07,scr,w*.3,bh+.041,d/2-.01,g);ps.rotation.x=-.5;
    for(const y of[bh*.12,bh*.38])bx(w*.92,.005,.004,blk,0,y,d/2+.002,g);
    bx(.06,.07,.003,M({color:0xffffff,roughness:.7}),w*.2,bh*.62,d/2+.002,g);
    const lg=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.004,20),M({color:0xc0c2c4,metalness:.7,roughness:.3}));lg.rotation.x=Math.PI/2;lg.position.set(-w*.38,bh*.66,d/2+.003);g.add(lg);
  }else if(T.kind==='inkjet'){
    // HP OfficeJet 7612: 넓고 낮은 광택 검정 몸체 + 스캐너 덮개 + 앞 출력 트레이 + 왼쪽 조작 패널
    const body=M({color:c,roughness:.25,metalness:.1}),blk=M({color:0x080808,roughness:.25}),scr=M({color:0xd8c86a,emissive:0x3a3410,emissiveIntensity:.3,roughness:.3});
    const bh=h*.68;
    bx(w,bh,d,body,0,bh/2,0,g,true);bx(w*.92,h-bh,d*.82,body,0,bh+(h-bh)/2,-d*.06,g,true);
    bx(w*.62,.03,.006,blk,0,bh*.55,d/2+.002,g);bx(w*.5,.008,d*.2,M({color:0x2a2a2a,roughness:.5}),0,bh*.36,d/2+d*.1,g,true);
    const p=bx(w*.28,.02,.1,blk,-w*.3,bh+.012,d/2-.03,g,true);p.rotation.x=-.6;const ps=bx(w*.2,.022,.065,scr,-w*.3,bh+.013,d/2-.03,g);ps.rotation.x=-.6;
  }else{
    bx(w,Math.max(.01,h-.03),d,dk,0,Math.max(.01,h-.03)/2,0,g,true);bx(w,Math.min(.03,h),d,mat,0,h-Math.min(.03,h)/2,0,g,true);
  }
  return g;
}

