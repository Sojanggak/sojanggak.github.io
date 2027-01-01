// 지역 데이터: 실제 좌표(경도, 위도)를 축척(scale)만큼 줄여 배치한다.
// 강·해안선 좌표는 Natural Earth 10m (퍼블릭 도메인)에서 잘라 온 값.
export const CFG = {
  version: 8,
  dayLengthMinutes: 40,
  startHour: 7.0,
  startMoney: 300,
  innPrice: 160,
  mealPrice: 30,
  regions: {
    java: {
      id: 'java', seed: 1756, ko: '자바섬', local: 'ꦗꦮ', latin: 'Jawa', script: 'jv', country: '인도네시아', drive: 'left', lat: -7.6, scale: 1,
      // 실제 경위도 → 게임 좌표(m). 볼거리가 있는 곳은 넓게, 사이는 과감하게 압축. 방위 순서는 실제와 같음
      lonStops: [[109.80, -1800], [109.895, -1250], [109.925, -750], [110.15, -640], [110.22, -440], [110.355, -150], [110.375, 70], [110.48, 240], [110.50, 330], [111.19, 560], [112.90, 700], [112.97, 1300], [113.1, 1500]],
      latStops: [[-7.10, -1500], [-7.20, -1000], [-7.225, -600], [-7.60, -260], [-7.65, -130], [-7.752, 0], [-7.78, 60], [-7.815, 330], [-7.89, 400], [-7.96, 1000], [-8.11, 1650]],
      currency: { sym: '', pre: 'Rp', factor: 350, sep: '.' }, innName: '숙소(Penginapan)', climate: 'wet',
      base: 12, rough: 1.6,
      ground: { grassA: [0.42, 0.68, 0.28], grassB: [0.28, 0.55, 0.24], dry: [0.62, 0.68, 0.34], shoulder: [0.50, 0.38, 0.27], sand: [0.44, 0.40, 0.36], rock: [0.52, 0.48, 0.44] },
      water: '#4a8a7a', waveAmp: 0.12,
      plateau: { g: [-1000, -800], r0: 210, r1: 620, h: 84 },
      caldera: { g: [1140, 790], rFloor: 235, rRim: 312, r1: 712, floor: 54, rim: 86 },
      volcanoes: [
        { id: 'sindoro', ko: '신도로', g: [-690, -640], h: 165, r: 235 }, { id: 'sumbing', ko: '숨빙', g: [-545, -525], h: 175, r: 225 },
        { id: 'merapi', ko: '므라피', g: [185, -330], h: 215, r: 262, crater: 15 }, { id: 'lawu', ko: '라우', g: [570, -190], h: 150, r: 245 },
        { id: 'bromo', ko: '브로모', g: [1160, 855], h: 34, r: 78, crater: 30, ash: 1 }, { id: 'batok', ko: '바톡', g: [1082, 842], h: 56, r: 66, ash: 2 }, { id: 'widodaren', ko: '위도다렌', g: [1110, 930], h: 62, r: 85, ash: 2 }
      ],
      smokes: [{ g: [185, -330], y: 244, s: 9, n: 12 }, { g: [1160, 855], y: 74, s: 9, n: 22 }, { g: [1230, 1750], y: 335, s: 34, n: 12 }, { g: [-1112, -648], y: 84, s: 2.2, n: 12 }, { g: [-1098, -632], y: 84, s: 1.4, n: 9 }, { g: [-1128, -662], y: 84, s: 1.6, n: 9 }],
      tarns: [{ g: [-968, -790], rx: 46, rz: 33, y: 82.6, c: '#2fc0a4' }, { g: [-918, -775], rx: 17, rz: 24, y: 82.8, c: '#6f9a62' }],
      clear: [[-1052, -868, 27], [-486, -252, 50], [295, -44, 52], [1165, 762, 30], [-338, -206, 13], [-17, 62, 13], [-38, 396, 52], [1100, 505, 34]],
      pale: [{ g: [-1112, -648], r: 44 }],
      pts: { DKV: [-985, -945, 0], SIKI: [-1075, -712, 0], DJ: [-985, -672, 0], BORO_J: [-590, -275, 0], MENDUT: [-330, -170, 0], TUGU: [-17, 83, 0], NOL: [-36, 228, 0], ALUN: [-38, 268, 0], SOLO_J: [110, 88, 0], PRAMB: [310, 42, 0], LAWU: [690, 235, 0], VIEW: [1090, 480, 0], POTEN: [1180, 712, 0], CEMORO: [1365, 570, 0] },
      roads: [
        { ko: '디엥 사원 길', local: 'ꦣꦶꦲꦾꦁ', latin: 'Dieng Kulon', style: 'highland', fields: 2, hw: 3.0, p: ['DKV', [-1060, -932, 0], [-1110, -870, 0], [-1112, -780, 0], 'SIKI'] },
        { ko: '텔라가 와르나 길', local: '', latin: 'Telaga Warna', style: 'highland', fields: 2, hw: 3.0, p: ['DKV', [-912, -905, 0], [-868, -820, 0], [-885, -730, 0], 'DJ'] },
        { ko: '시키당 분화구 길', local: '', latin: 'Kawah Sikidang', style: 'highland', hw: 3.0, p: ['SIKI', [-1035, -680, 0], 'DJ'] },
        { ko: '워노소보 고갯길', local: '', latin: 'Dieng – Wonosobo', style: 'mountain', hw: 3.1, p: ['DJ', [-955, -590, 0], [-1010, -500, 0], [-945, -410, 0], [-840, -372, 0], [-740, -300, 0], 'BORO_J'] },
        { ko: '보로부두르', local: 'ꦧꦫꦧꦸꦝꦸꦂ', latin: 'Borobudur', style: 'town', hw: 3.1, p: ['BORO_J', [-560, -190, 0], [-480, -160, 0], [-400, -172, 0], 'MENDUT'] },
        { ko: '프로고 강 논길', local: '', latin: 'Kali Progo', style: 'rural', fields: 1, hw: 3.1, p: ['MENDUT', [-268, -118, 0], [-222, -35, 0], [-155, 45, 0], [-90, 80, 0], 'TUGU'] },
        { ko: '말리오보로 거리', local: 'ꦩꦭꦶꦪꦧꦫ', latin: 'Jalan Malioboro', style: 'malioboro', hw: 3.2, p: ['TUGU', [-24, 130, 0], [-31, 180, 0], 'NOL'] },
        { ko: '왕궁 앞길', local: '', latin: 'Alun-alun Lor', style: 'city', hw: 3.2, p: ['NOL', [-37, 248, 0], 'ALUN'] },
        { ko: '스노파티 거리', local: '', latin: 'Jl. Senopati', style: 'city', hw: 3.2, p: ['NOL', [20, 226, 0], [70, 200, 0], [98, 150, 0], 'SOLO_J'] },
        { ko: '솔로 거리', local: '', latin: 'Jl. Solo', style: 'city', hw: 3.2, p: ['TUGU', [45, 84, 0], 'SOLO_J'] },
        { ko: '프람바난', local: '', latin: 'Prambanan', style: 'town', hw: 3.1, p: ['SOLO_J', [180, 62, 0], [250, 46, 0], 'PRAMB'] },
        { ko: '라우산 아래 논길', local: '', latin: 'Lawu', style: 'rural', fields: 1, hw: 3.1, p: ['PRAMB', [400, 60, 0], [500, 100, 0], [600, 172, 0], 'LAWU'] },
        { ko: '텡게르 오르막', local: '', latin: 'Tengger', style: 'mountain', hw: 3.1, p: ['LAWU', [765, 250, 0], [825, 325, 0], [895, 335, 0], [950, 408, 0], [1025, 452, 0], 'VIEW'] },
        { ko: '브로모 모래바다', local: '', latin: 'Segara Wedi', style: 'sand', hw: 3.1, smooth: 1, p: ['VIEW', [1155, 494, 0], [1222, 540, 0], [1246, 615, 0], [1220, 680, 0], 'POTEN'] },
        { ko: '체모로 라왕', local: '', latin: 'Cemoro Lawang', style: 'sand', hw: 3.0, smooth: 1, p: ['POTEN', [1250, 722, 0], [1325, 690, 0], [1362, 630, 0], 'CEMORO'] }
      ],
      rivers: [{ name: 'Kali Progo (approx.)', hw: 13, bridge: 7.5, pts: [[-300, -560, 0], [-285, -400, 0], [-272, -250, 0], [-258, -112, 0], [-285, 40, 0], [-330, 260, 0], [-390, 700, 0], [-420, 1300, 0]] }],
      far: [],
      peaks: [{ name: 'Semeru', ko: '스메루', g: [1230, 1750], h: 380, r: 640 }],
      veg: { palm: 1, toddy: 0, tamarind: 0.3, bamboo: 0.7, banana: 1, jungle: 0.8, small: 0.6, casuarina: 1, emergent: 0.25, bushes: 1, density: 1 },
      vehicles: ['bike', 'bike', 'becak', 'andong', 'angkot', 'bike', 'jeep', 'horserider', 'pickup', 'bike', 'truck', 'jeep', 'bike', 'becak', 'pickup', 'horserider', 'bike', 'angkot'],
      buildings: 'java',
      // 가게: 이름은 모두 다르고, 앞에 실제 파는 물건이 놓임. form: ruko(2층 상가) toko(기와) gubuk(나무) kios(작은 매점) tenda(천막)
      shops: [
        { road: 0, f: 0.13, side: 1, form: 'toko', type: 'carica', t: 'Carica Dieng', good: 'carica' },
        { road: 0, f: 0.24, side: 1, form: 'toko', type: 'noodle', t: 'Mie Ongklok', food: ['ongklok', 'kentang', 'purwaceng', 'carica'] },
        { road: 1, f: 0.12, side: -1, form: 'gubuk', type: 'potato', t: 'Kentang Dieng' },
        { road: 1, f: 0.24, side: -1, form: 'kios', type: 'beanie', t: 'Topi & Syal' },
        { road: 2, f: 0.5, side: -1, form: 'gubuk', type: 'coffee', t: 'Kopi Purwaceng', food: ['purwaceng', 'kentang'] },
        { road: 3, f: 0.6, side: -1, form: 'tenda', type: 'fruit', t: 'Salak Pondoh' },
        { road: 4, f: 0.12, side: 1, form: 'gubuk', type: 'stone', t: 'Pahat Batu', good: 'patung' },
        { road: 4, f: 0.3, side: 1, form: 'toko', type: 'tofu', t: 'Tahu Kupat', food: ['kupat', 'beong', 'dawet'] },
        { road: 4, f: 0.5, side: 1, form: 'kios', type: 'puppet', t: 'Wayang & Oleh-oleh' },
        { road: 4, f: 0.66, side: 1, form: 'tenda', type: 'basket', t: 'Anyaman Bambu' },
        { road: 5, f: 0.42, side: -1, form: 'gubuk', type: 'coconut', t: 'Es Kelapa' },
        { road: 8, f: 0.3, side: -1, form: 'ruko', type: 'bicycle', t: 'Sepeda Onthel' },
        { road: 8, f: 0.45, side: 1, form: 'toko', type: 'gong', t: 'Gamelan' },
        { road: 8, f: 0.62, side: -1, form: 'tenda', type: 'satay', t: 'Sate Klathak', food: ['klathak', 'ronde', 'gudeg'] },
        { road: 8, f: 0.78, side: 1, form: 'kios', type: 'plants', t: 'Tanaman Hias' },
        { road: 9, f: 0.34, side: 1, form: 'ruko', type: 'tyre', t: 'Bengkel Motor' },
        { road: 9, f: 0.58, side: -1, form: 'ruko', type: 'silver', t: 'Perak Kotagede', good: 'perak' },
        { road: 10, f: 0.2, side: 1, form: 'toko', type: 'lurik', t: 'Tenun Lurik' },
        { road: 10, f: 0.44, side: 1, form: 'gubuk', type: 'dawet', t: 'Es Dawet', food: ['dawet', 'serabi'] },
        { road: 10, f: 0.72, side: 1, form: 'toko', type: 'rice', t: 'Nasi Liwet', food: ['liwet', 'timlo', 'serabi'] },
        { road: 11, f: 0.22, side: -1, form: 'gubuk', type: 'cage', t: 'Sangkar Burung' },
        { road: 11, f: 0.55, side: 1, form: 'toko', type: 'pottery', t: 'Gerabah' },
        { road: 12, f: 0.2, side: -1, form: 'tenda', type: 'bakso', t: 'Bakso Malang', food: ['bakso', 'soto', 'rawon'] },
        { road: 12, f: 0.86, side: -1, form: 'kios', type: 'jacket', t: 'Jaket & Selimut' },
        { road: 14, f: 0.8, side: 1, form: 'toko', type: 'stew', t: 'Rawon Bromo', food: ['rawon', 'aron', 'pokak'] },
        { road: 1, f: 0.52, side: -1, form: 'kios', type: 'copy', t: 'Fotokopi Dieng' },
        { road: 4, f: 0.86, side: 1, form: 'ruko', type: 'copy', t: 'Fotokopi Candi' },
        { road: 10, f: 0.32, side: -1, form: 'kios', type: 'copy', t: 'Fotokopi Solo' },
        { road: 14, f: 0.74, side: -1, form: 'kios', type: 'copy', t: 'Fotokopi Tengger' },
        { road: 14, f: 0.92, side: -1, form: 'gubuk', type: 'veg', t: 'Sayur Tengger' }
      ],
      // 말리오보로 상가 (길 서쪽, 동쪽)
      row: [
        [['Batik Tulis', 'batik', 'batik'], ['Bakpia Pathok', 'bakpia', null, ['bakpia', 'gudeg']], ['Kaos Dagelan', 'tee'], ['Toko Buku', 'book'], ['Topi Blangkon', 'hat'], ['Apotek', 'medicine'], ['Sandal Kulit', 'sandal'], ['Tas Batik', 'bag'], ['Jamu Jawa', 'jamu'], ['Kopi Joss', 'coffee', null, ['joss', 'ronde', 'bakpia']], ['Toko Emas', 'silver'], ['Buah Segar', 'fruit'], ['Kerajinan Bambu', 'basket'], ['Boneka & Topi', 'beanie'], ['Oleh-oleh Jogja', 'snack'], ['Toko Musik', 'gong'], ['Keramik', 'pottery'], ['Jaket Kulit', 'jacket']],
        [['Fotokopi Jogja', 'copy'], ['Gudeg Yu Sarmi', 'gudeg', null, ['gudeg', 'joss', 'ronde']], ['Kain Lurik', 'lurik'], ['Pasar Beringharjo', 'MARKET'], ['Wayang Kulit', 'puppet'], ['Toko Kelontong', 'snack'], ['Bunga Mawar', 'flower'], ['Kaos Jogja', 'tee'], ['Buku Bekas', 'book'], ['Rumah Batik', 'batik'], ['Tanaman', 'plants'], ['Dompet & Tas', 'bag'], ['Sepatu', 'sandal']]
      ],
      roadSigns: [
        { road: 0, f: 0.06, local: 'ꦣꦶꦲꦾꦁ', latin: 'Dieng', bg: '#6a4a2a' }, { road: 3, f: 0.08, local: '', latin: 'Borobudur ↑', bg: '#1f6f4a' }, { road: 4, f: 0.06, local: 'ꦧꦫꦧꦸꦝꦸꦂ', latin: 'Candi Borobudur', bg: '#6a4a2a' },
        { road: 5, f: 0.08, local: '', latin: 'Yogyakarta ↑', bg: '#1f6f4a' }, { road: 6, f: 0.12, local: 'ꦩꦭꦶꦪꦧꦫ', latin: 'Jalan Malioboro', bg: '#1f4f8a' }, { road: 10, f: 0.08, local: '', latin: 'Prambanan ↑', bg: '#1f6f4a' },
        { road: 11, f: 0.1, local: '', latin: 'Bromo ↑', bg: '#1f6f4a' }, { road: 13, f: 0.08, local: '', latin: 'Gunung Bromo', bg: '#6a4a2a' }
      ],
      pasars: [
        { id: 'dieng', ko: '디엥 파사르', l: 'Pasar Dieng', road: 0, f: 0.52, side: 1, near: ['fruit', 'potato'] },
        { id: 'kedu', ko: '보로부두르 파사르', l: 'Pasar Borobudur', road: 5, f: 0.1, side: -1, near: ['basket', 'fruit'] },
        { id: 'yogya', ko: '알룬알룬 파사르', l: 'Pasar Alun-alun', road: 7, f: 0.62, side: -1, near: ['batik', 'flower'] },
        { id: 'solo', ko: '프람바난 파사르', l: 'Pasar Prambanan', road: 11, f: 0.1, side: 1, near: ['lurik', 'pottery'] },
        { id: 'bromo', ko: '텡게르 파사르', l: 'Pasar Tengger', road: 14, f: 0.62, side: -1, near: ['veg', 'jacket'] }
      ],
      stations: [{ road: 3, f: 0.9, side: -1 }, { road: 9, f: 0.86, side: 1 }, { road: 11, f: 0.88, side: -1 }],
      inns: [{ road: 1, f: 0.4, side: -1 }, { road: 5, f: 0.72, side: 1 }, { road: 14, f: 0.68, side: 1 }],
      foods: {
        ongklok: { ko: '미 옹클록', l: 'Mie Ongklok', at: '디엥', k: 'bowl', base: '#8a5a2a', top: ['#e9c46a', '#5c9c42', '#e9c46a', '#7a3a1a'], p: 14, sta: 40, say: '걸쭉한 국물에 부추와 양배추가 듬뿍. 찬 고원 공기에 잘 어울려요.' },
        kentang: { ko: '디엥 감자튀김', l: 'Kentang Goreng', at: '디엥', k: 'plate', base: '#f2efe6', top: ['#e9b84a', '#e2a83a', '#f2c95a', '#d9573b'], p: 9, sta: 22, say: '바로 옆 밭에서 캔 감자예요. 겉은 바삭, 속은 포슬포슬.' },
        purwaceng: { ko: '푸르와쳉 커피', l: 'Purwaceng', at: '디엥', k: 'cup', base: '#4a2a18', top: ['#6a3a20', '#7a4a2a', '#5a3018', '#8a5a3a'], p: 8, sta: 18, say: '고원에서 자라는 약초를 넣은 따끈한 한 잔. 손끝이 녹아요.' },
        carica: { ko: '차리카 절임', l: 'Carica', at: '디엥', k: 'glass', base: '#f2d47a', top: ['#f7e08a', '#f2c94c', '#f7e6a0', '#e9b84a'], p: 8, sta: 16, say: '작은 산파파야를 시럽에 담갔어요. 새콤달콤한 향이 진해요.' },
        kupat: { ko: '타후 쿠팟', l: 'Tahu Kupat', at: '마글랑', k: 'plate', base: '#6a3a1a', top: ['#f2e2b0', '#d9a04a', '#8ac04a', '#f2efe6'], p: 12, sta: 32, say: '두부와 쌀떡에 달콤한 간장 양념. 땅콩이 고소해요.' },
        beong: { ko: '망웃 베옹', l: 'Mangut Beong', at: '보로부두르', k: 'bowl', base: '#e2903a', top: ['#6a5a4a', '#d9573b', '#5c9c42', '#7a6a5a'], p: 20, sta: 42, say: '프로고 강 민물고기를 매콤한 코코넛 국물에 끓였어요.' },
        gudeg: { ko: '구득', l: 'Gudeg', at: '족자카르타', k: 'plate', base: '#f2efe6', top: ['#7a3f1e', '#8a4a24', '#f7f3e6', '#c98a4a'], p: 13, sta: 38, say: '어린 잭프루트를 밤새 조렸어요. 짙고 달큰한 족자의 맛.' },
        bakpia: { ko: '박피아', l: 'Bakpia', at: '족자카르타', k: 'plate', base: '#e9dcc0', top: ['#f2dca0', '#ecd08a', '#f7e6b8', '#e2c47a'], p: 8, sta: 18, say: '얇은 껍질 속에 녹두 소가 가득. 한 상자 사 가고 싶어요.' },
        joss: { ko: '코피 조스', l: 'Kopi Joss', at: '족자카르타', k: 'cup', base: '#1d120c', top: ['#3a2a20', '#d9573b', '#2a1a12', '#5a4a40'], p: 6, sta: 20, say: '빨갛게 달군 숯을 커피에 풍덩. 치익 소리까지 맛있어요.' },
        klathak: { ko: '사테 클라탁', l: 'Sate Klathak', at: '반툴', k: 'plate', base: '#e9e2d0', top: ['#8a4a24', '#7a3f1e', '#9a5a30', '#6a341a'], p: 22, sta: 42, say: '자전거 바퀴살에 꿰어 구운 양고기 꼬치. 속까지 고루 익어요.' },
        ronde: { ko: '웨당 론데', l: 'Wedang Ronde', at: '족자카르타', k: 'bowl', base: '#b5652a', top: ['#ffffff', '#f7a8c0', '#f2efe6', '#d9b06a'], p: 7, sta: 20, say: '생강차에 쫄깃한 찹쌀 경단. 밤 산책에 딱이에요.' },
        liwet: { ko: '나시 리웻', l: 'Nasi Liwet', at: '솔로', k: 'leaf', base: '#3f7a34', top: ['#fbf8ee', '#f2efe0', '#e9c46a', '#c98a4a'], p: 13, sta: 40, say: '코코넛 밀크로 지은 밥을 바나나 잎에 담아 줘요.' },
        timlo: { ko: '팀로', l: 'Timlo Solo', at: '솔로', k: 'bowl', base: '#d9a85a', top: ['#f2e2b0', '#d9573b', '#e9b84a', '#5a3a2a'], p: 14, sta: 34, say: '맑은 닭 국물에 달걀말이와 목이버섯. 속이 편해져요.' },
        serabi: { ko: '스라비', l: 'Serabi', at: '솔로', k: 'plate', base: '#f2efe6', top: ['#f7efd6', '#e9d3a0', '#fff6e0', '#c98a4a'], p: 7, sta: 18, say: '가장자리는 바삭, 가운데는 촉촉한 코코넛 팬케이크.' },
        dawet: { ko: '에스 다웻', l: 'Es Dawet', at: '클라텐', k: 'glass', base: '#f2ead8', top: ['#7ab04a', '#6aa03a', '#8a5a2a', '#ffffff'], p: 6, sta: 18, say: '초록 젤리와 야자당, 코코넛 밀크. 얼음이 달그락거려요.' },
        rawon: { ko: '라원', l: 'Rawon', at: '동자바', k: 'bowl', base: '#1e1612', top: ['#5a3a2a', '#8ac04a', '#6a4a3a', '#f2efe6'], p: 17, sta: 44, say: '클루웍 열매로 새까맣게 끓인 소고기 국. 보기보다 부드러워요.' },
        aron: { ko: '나시 아론', l: 'Nasi Aron', at: '텡게르', k: 'leaf', base: '#4a8a3a', top: ['#f7f0d6', '#efe3b8', '#5c9c42', '#d9573b'], p: 11, sta: 38, say: '텡게르 사람들이 흰 옥수수로 짓는 밥. 산나물과 삼발을 곁들여요.' },
        bakso: { ko: '박소 말랑', l: 'Bakso Malang', at: '말랑', k: 'bowl', base: '#d9b87a', top: ['#9a8070', '#8a7060', '#e9b84a', '#8ac04a'], p: 12, sta: 34, say: '탱글한 완자에 튀긴 만두까지. 국물을 다 마셨어요.' },
        pokak: { ko: '웨당 포칵', l: 'Wedang Pokak', at: '프로볼링고', k: 'cup', base: '#a8502a', top: ['#b5652a', '#8a3a1a', '#c97a3a', '#7a3a1a'], p: 6, sta: 22, say: '생강과 정향, 계피가 든 차. 브로모의 새벽 추위가 물러가요.' },
        soto: { ko: '소토 아얌', l: 'Soto Ayam', at: '라몽안', k: 'bowl', base: '#e9c04a', top: ['#f2e2b0', '#8ac04a', '#f7f3e6', '#d9573b'], p: 11, sta: 34, say: '강황으로 노랗게 물든 닭 국수. 라임을 짜 넣으면 완성.' }
      },
      // 음식 모형 재료: [종류, 색, 개수]
      dish: {
        ongklok: [['noodle', '#ecc65e', 9], ['leaf', '#4f9a3c', 7], ['egg', '#fff', 1], ['chunk', '#7a3a1a', 5]], kentang: [['fries', '#efbe4a', 26], ['chili', '#d23a22', 2], ['leaf', '#5a9c42', 2]], purwaceng: [['foam', '#a8784a', 5], ['leaf', '#5a7a3a', 2]], carica: [['cube', '#f7cf3c', 14], ['ice', '#eef8f6', 4]],
        kupat: [['cube', '#f7efd2', 9], ['chunk', '#d39a42', 8], ['sprout', '#f2efdc', 10], ['peanut', '#b5803a', 8]], beong: [['fish', '#6d5c4a', 2], ['chili', '#d23a22', 4], ['leaf', '#4f8a3a', 4]], gudeg: [['rice', '#fbf8ee', 1], ['chunk', '#7a3a18', 11], ['egg', '#c98a4a', 1], ['chili', '#c22a1a', 2]], bakpia: [['cake', '#f0d692', 7]],
        joss: [['charcoal', '#241a16', 1], ['foam', '#6a4a34', 4]], klathak: [['skewer', '#7a3a1c', 5], ['leaf', '#5a9c42', 2], ['chili', '#c22a1a', 2]], ronde: [['ball', '#fffaf2', 4], ['ball', '#f2a0b8', 3], ['peanut', '#c98a4a', 9]], liwet: [['rice', '#fbf8ee', 1], ['chunk', '#e0b05a', 6], ['egg', '#c98a4a', 1], ['leaf', '#5a9c42', 3]],
        timlo: [['egg', '#fff', 1], ['chunk', '#efe0b0', 7], ['leaf', '#3a2a22', 6], ['slice', '#e2763a', 5]], serabi: [['pancake', '#f7ecd0', 4], ['peanut', '#6a3a1a', 7]], dawet: [['jelly', '#6aa83a', 20], ['ice', '#f2faf6', 4]], rawon: [['chunk', '#5a3424', 9], ['sprout', '#e6efb8', 14], ['egg', '#fff', 1], ['leaf', '#5a9c42', 3]],
        aron: [['rice', '#f4e8bc', 1], ['leaf', '#4f8a3a', 8], ['chili', '#d23a22', 4], ['fish', '#a87a4a', 1]], bakso: [['ball', '#9c8676', 5], ['chunk', '#e6b04a', 4], ['noodle', '#f2e6b8', 5], ['leaf', '#6ab04a', 5]], pokak: [['star', '#6a3218', 2], ['stick', '#8a4a24', 2], ['foam', '#d9925a', 3]], soto: [['noodle', '#f7edc0', 6], ['chunk', '#efe0c0', 7], ['egg', '#fff', 1], ['leaf', '#5ca044', 5], ['slice', '#8ac04a', 2]]
      },
      // 가게에서 보고 듣는 말, 그리고 진 표지로 쓸 수 있는 재료
      shopText: {
        carica: ['산파파야를 한 병씩 손으로 담갔대요.'], potato: ['흙이 그대로 묻은 감자. 오늘 새벽에 캤대요.'], beanie: ['고원의 밤은 추워요. 색색의 털모자가 줄지어 있어요.'], fruit: ['뱀 껍질 같은 살락, 노란 바나나, 초록 망고가 가득해요.'], stone: ['정과 망치 소리. 화산돌이 천천히 스투파가 돼요.'],
        puppet: ['와양 쿨릿. 물소 가죽에 뚫린 구멍마다 빛이 새어 나와요.', 'emas', '금빛 그림자 종이'], basket: ['대나무를 얇게 갈라 엮은 바구니. 풋풋한 냄새가 나요.', 'anyam', '대나무 엮음'], coconut: ['칼질 세 번에 코코넛이 열려요.'], bicycle: ['오래된 온텔 자전거. 종소리가 맑아요.'], gong: ['작은 징을 두드려 봤어요. 소리가 오래 머물러요.'], plants: ['화분마다 이름표가 손글씨예요.'], tyre: ['기름 냄새와 라디오 소리. 고치지 못하는 게 없대요.'], silver: ['가느다란 은실을 꼬아 꽃을 만들어요.'],
        lurik: ['줄무늬 루릭. 줄의 굵기마다 이름이 있대요.', 'lurik', '루릭 줄무늬'], cage: ['새장이 비어 있어요. 요즘은 장식으로 많이 산대요.'], pottery: ['손자국이 남은 항아리. 하나도 같은 모양이 없어요.'], jacket: ['브로모의 새벽을 위한 두꺼운 담요와 점퍼.'], veg: ['산비탈에서 온 대파와 양배추. 아직 이슬이 맺혀 있어요.'], batik: ['밀랍으로 그리고 물들이고, 다시 그려요. 한 장에 몇 달.', 'batik', '바틱 파랑 무늬'], tee: ['말장난이 가득한 티셔츠. 주인이 뜻을 풀어 줘요.'],
        book: ['헌책과 만화, 그리고 얇은 진 몇 권. 손때가 묻었어요.', 'kraft', '크라프트지'], hat: ['블랑콘을 접는 손이 빨라요. 뒤쪽 매듭이 족자식이래요.'], medicine: ['하얀 서랍마다 작은 글씨. 약사가 웃으며 인사해요.'], sandal: ['가죽 샌들. 걸을수록 발에 맞는대요.'], bag: ['남은 바틱 조각으로 만든 가방이에요.'], jamu: ['강황, 생강, 타마린드. 몸에 좋은 건 역시 써요.'], snack: ['알록달록한 과자 봉지가 발처럼 드리워져 있어요.'], flower: ['장미 꽃잎을 무게로 팔아요. 향이 거리까지 번져요.', 'bunga', '꽃잎 종이']
      },
      covers: { polos: '기본 종이', kraft: '크라프트지', batik: '바틱 파랑 무늬', lurik: '루릭 줄무늬', anyam: '대나무 엮음', bunga: '꽃잎 종이', emas: '금빛 그림자 종이' },
      // 사진에 담기는 것들의 이름
      tagKo: { volcano: '화산', temple: '사원', lake: '호수', smoke: '연기', sand: '모래바다', rice: '논', street: '말리오보로', people: '사람들', dog: '멍멍이', selfie: '여행자', dawn: '새벽', dusk: '노을', night: '밤', fog: '안개', rain: '비', food: '음식', market: '시장', balloon: '열기구', kite: '연', goat: '염소 떼', dance: '춤', rainbow: '무지개', horse: '말', jeep: '지프', becak: '베짝', shop: '가게', arjuna: '아르주나 사원', telaga: '텔라가 와르나', sikidang: '시키당', borobudur: '보로부두르', tugu: '투구', kraton: '왕궁', prambanan: '프람바난', poten: '포텐 사원', bromo: '브로모', merapi: '므라피', sindoro: '신도로', lawu: '라우산', semeru: '스메루', bridge: '다리' },
      // 파사르 손님의 바람: 자기 동네 것보다 먼 곳의 장면을 궁금해함
      wishes: [
        { t: '숨 쉬는 산을 한 번도 못 봤어요. 연기 나는 산이 있을까요?', w: ['bromo', 'smoke', 'sikidang'], not: ['bromo', 'dieng'] }, { t: '모래로 된 바다가 있다면서요?', w: ['sand', 'bromo'], not: ['bromo'] }, { t: '할머니가 젊을 때 본 큰 돌 사원이 그립대요.', w: ['borobudur', 'temple'], not: ['kedu'] },
        { t: '색이 변하는 호수 이야기를 들었어요.', w: ['telaga', 'lake'], not: ['dieng'] }, { t: '도시의 밤거리가 궁금해요. 불빛이 많다죠?', w: ['street', 'night'], not: ['yogya'] }, { t: '뾰족한 사원, 춤추는 사람들… 그런 사진 있어요?', w: ['prambanan', 'dance'], not: ['solo'] },
        { t: '우리 애가 강아지를 좋아해요.', w: ['dog'], not: [] }, { t: '해 질 녘 사진을 보면 마음이 가라앉아요.', w: ['dusk'], not: [] }, { t: '안개 낀 아침을 좋아해요. 조용하잖아요.', w: ['fog', 'dawn'], not: [] }, { t: '당신은 어떻게 생겼나 궁금해서요. 여행자 본인 사진은요?', w: ['selfie'], not: [] },
        { t: '다른 마을 사람들은 어떻게 살아요?', w: ['people', 'market', 'shop'], not: [] }, { t: '배고파지는 진 없어요? 먹는 거 말이에요.', w: ['food'], not: [] }, { t: '하늘에 뜬 커다란 풍선, 정말이에요?', w: ['balloon'], not: ['dieng'] }, { t: '어릴 때 날리던 연이 생각나요.', w: ['kite'], not: ['solo'] },
        { t: '초록 논을 보면 고향 생각이 나요.', w: ['rice'], not: ['kedu', 'solo'] }, { t: '비 온 뒤에 뜨는 것, 찍은 적 있어요?', w: ['rainbow', 'rain'], not: [] }, { t: '술탄이 사는 곳은 어떤 모습이에요?', w: ['kraton'], not: ['yogya'] }, { t: '말이나 염소, 동물이 나오면 좋겠어요.', w: ['goat', 'horse', 'dog'], not: [] }, { t: '세 바퀴 자전거 타 봤어요? 베짝 사진 보고 싶어요.', w: ['becak'], not: ['yogya'] }, { t: '높은 산이 가득한 진이 있으면 살게요.', w: ['volcano', 'merapi', 'semeru', 'sindoro'], not: [] }
      ],
      // 때를 맞춰야 만나는 장면
      events: [
        { id: 'balloon', ko: '디엥의 열기구', h: [17, 21], g: [-1000, -870], hint: '해 질 녘 디엥 하늘' }, { id: 'kite', ko: '들녘의 연날리기', h: [14.5, 18.2], g: [470, 150], hint: '오후의 라우산 논길' }, { id: 'goat', ko: '염소 떼의 아침', h: [6, 11.5], g: [-196, 24], hint: '아침의 프로고 강 논길' }, { id: 'dance', ko: '프람바난의 라마야나 춤', h: [17.5, 22], g: [296, 20], hint: '저녁의 프람바난 앞마당' }, { id: 'rainbow', ko: '비 온 뒤 무지개', h: [6, 18], hint: '소나기가 그친 뒤' }
      ],
      goods: {
        carica: { ko: '차리카 절임', local: 'Carica', word: 'carica', price: 14, color: '#f2c94c', from: '디엥' },
        patung: { ko: '작은 돌 스투파', local: 'Patung batu', word: 'watu', price: 34, color: '#8a8a86', from: '보로부두르' },
        batik: { ko: '바틱 천', local: 'Batik', word: 'batik', price: 60, color: '#5a3a2a', from: '말리오보로' },
        perak: { ko: '은 브로치', local: 'Perak', word: 'perak', price: 55, color: '#c8ccd2', from: '코타게데' },
        potato: { ko: '감자 한 자루', local: 'Kentang', word: 'gunung', price: 10, color: '#c9a45a', from: '디엥' }
      },
      npcs: [
        { id: 'widya', ko: '디엥 차리카 농부', name: '부 위디야', nameL: 'Bu Widya', road: 0, f: 0.17, side: 1, sells: 'carica', look: { g: 'f', shirt: '#c8352c', skirt: '#3a3a4a', hijab: '#f2e2c4' } },
        { id: 'slamet', ko: '아르주나 사원 관리인', name: '빡 슬라멧', nameL: 'Pak Slamet', road: 0, f: 0.42, side: -1, look: { g: 'm', shirt: '#2f5a3a', skirt: '#2a2a2a', hat: 'blangkon' } },
        { id: 'warso', ko: '보로부두르 석공', name: '빡 와르소', nameL: 'Pak Warso', road: 4, f: 0.17, side: 1, sells: 'patung', market: 1, look: { g: 'm', shirt: '#8a8a7a', skirt: '#4a4a3a', hat: 'caping' } },
        { id: 'sri', ko: '바틱 장인', name: '부 스리', nameL: 'Bu Sri', road: 6, f: 0.2, side: 1, sells: 'batik', look: { g: 'f', shirt: '#7a4a2a', skirt: '#3a2a1a' } },
        { id: 'suro', ko: '왕궁 시종', name: '빡 수로', nameL: 'Pak Suro', road: 7, f: 0.75, side: 1, look: { g: 'm', shirt: '#2a2a4a', skirt: '#5a3a2a', hat: 'blangkon' } },
        { id: 'dia', ko: '라마야나 무용수', name: '음박 디아', nameL: 'Mbak Dia', road: 10, f: 0.84, side: -1, market: 1, look: { g: 'f', shirt: '#d9a02a', skirt: '#7a2a3a' } },
        { id: 'wagiman', ko: '브로모 지프 기사', name: '빡 와기만', nameL: 'Pak Wagiman', road: 12, f: 0.94, side: -1, market: 1, look: { g: 'm', shirt: '#3a5a8a', skirt: '#2a2a2a', hat: 'bucket' } },
        { id: 'karti', ko: '텡게르 파 농부', name: '부 카르티', nameL: 'Bu Karti', road: 14, f: 0.86, side: 1, market: 1, look: { g: 'f', shirt: '#7a3a6a', skirt: '#2a3a4a', hijab: '#d9573b' } }
      ],
      places: {
        telaga: { ko: '텔라가 와르나 호수', g: [-968, -790], r: 170, y: 83 }, merapi: { ko: '므라피산', g: [185, -330], r: 1100, y: 160 },
        prambanan: { ko: '프람바난 사원', g: [295, -42], r: 170, y: 20 }, bromo: { ko: '브로모 분화구', g: [1160, 855], r: 460, y: 75 }
      },
      requests: [
        { id: 'j1', from: 'widya', to: 'warso', type: 'deliver', good: 'carica', reward: 40, trust: 2, ko: '남쪽 보로부두르로 내려가요? 돌 깎는 빡 와르소가 우리 차리카를 좋아해요. 가는 길에 전해 줄래요?', say: ['sugeng', 'carica', 'kidul'] },
        { id: 'j2', from: 'slamet', type: 'photo', place: 'telaga', reward: 25, trust: 2, ko: '색이 변하는 호수, 텔라가 와르나를 봤어요? 오늘은 무슨 빛깔인지 사진으로 보여 줘요.', say: ['foto', 'tlaga', 'sae'] },
        { id: 'j3', from: 'warso', to: 'dia', type: 'deliver', good: 'patung', reward: 45, trust: 2, ko: '동쪽 프람바난에서 춤추는 디아에게 이 돌 스투파를 전해 줘요. 급할 것 없어요. 천천히 가요.', say: ['watu', 'wetan', 'alon'] },
        { id: 'j4', from: 'sri', to: 'karti', type: 'deliver', good: 'batik', reward: 70, trust: 3, ko: '브로모 산마을의 카르티는 제 오랜 친구예요. 거긴 추우니 이 바틱을 꼭 전해 주세요.', say: ['batik', 'gunung', 'matur'] },
        { id: 'j5', from: 'suro', type: 'photo', place: 'merapi', reward: 25, trust: 2, ko: '왕궁은 북쪽 므라피산과 남쪽 바다를 잇는 선 위에 있어요. 오늘 산이 또렷한가요?', say: ['gunung', 'lor', 'foto'] },
        { id: 'j6', from: 'dia', type: 'photo', place: 'prambanan', reward: 30, trust: 2, ko: '우리가 춤추는 사원을 당신 눈으로 담아 줘요. 해가 낮을 때가 제일 예뻐요.', say: ['foto', 'candi', 'sae'] },
        { id: 'j7', from: 'wagiman', type: 'photo', place: 'bromo', reward: 25, trust: 2, ko: '매일 보는 산인데도 매일 달라요. 오늘의 브로모를 한 장 찍어 줄래요?', say: ['gunung', 'foto', 'monggo'] },
        { id: 'j8', from: 'karti', type: 'bring', good: 'perak', reward: 80, trust: 2, ko: '딸이 곧 결혼해요. 언제 서쪽 족자에 가면 은 브로치 하나만 부탁해요.', say: ['perak', 'kulon', 'matur'] }
      ],
      // 풍경: 차를 세우면 카메라가 천천히 돌며 보여 줌 (target, 멈출 수 있는 반경, 카메라 거리·높이·시작 각도)
      sights: [
        { id: 'arjuna', ko: '아르주나 사원군', l: 'Candi Arjuna', g: [-1052, -868], y: 90, r: 85, rad: 46, hgt: 14, a: 0.6, say: '구름 사이에 선 자바의 오래된 힌두 사원들' },
        { id: 'telaga', ko: '텔라가 와르나', l: 'Telaga Warna', g: [-962, -790], y: 84, r: 130, rad: 82, hgt: 30, a: 1.4, say: '유황 때문에 빛깔이 달라지는 호수' },
        { id: 'sikidang', ko: '시키당 분화구', l: 'Kawah Sikidang', g: [-1112, -648], y: 88, r: 95, rad: 52, hgt: 16, a: -0.4, say: '땅에서 하얀 김이 솟아올라요' },
        { id: 'sindoro', ko: '신도로와 숨빙', l: 'Sindoro · Sumbing', g: [-640, -590], y: 110, r: 420, rad: 330, hgt: 60, a: 3.6, road: 3, say: '나란히 선 쌍둥이 화산' },
        { id: 'borobudur', ko: '보로부두르', l: 'Candi Borobudur', g: [-486, -252], y: 28, r: 135, rad: 88, hgt: 20, a: 0.4, say: '아홉 단을 오르며 만나는 72개의 종 모양 스투파' },
        { id: 'tugu', ko: '투구 기념탑', l: 'Tugu Yogyakarta', g: [-17, 66], y: 20, r: 60, rad: 26, hgt: 7, a: 0.2, say: '므라피와 왕궁을 잇는 선 위의 흰 탑' },
        { id: 'kraton', ko: '술탄 왕궁', l: 'Kraton', g: [-38, 385], y: 18, r: 135, rad: 84, hgt: 26, a: 3.6, say: '두 그루 반얀나무 너머의 왕궁' },
        { id: 'prambanan', ko: '프람바난', l: 'Candi Prambanan', g: [295, -42], y: 24, r: 135, rad: 82, hgt: 15, a: 0.2, say: '하늘로 뾰족하게 솟은 세 신의 사원' },
        { id: 'lawu', ko: '라우산 들녘', l: 'Gunung Lawu', g: [570, -190], y: 80, r: 400, rad: 300, hgt: 40, a: 0.2, road: 11, say: '계단논 너머로 산이 이어져요' },
        { id: 'view', ko: '페난자칸 전망대', l: 'Penanjakan', g: [1130, 850], y: 68, at: [1090, 480], r: 75, rad: 385, hgt: 62, a: 3.15, span: 0.35, say: '바톡, 브로모, 그 뒤로 스메루까지 한눈에' },
        { id: 'poten', ko: '포텐 사원', l: 'Pura Luhur Poten', g: [1165, 758], y: 62, r: 80, rad: 46, hgt: 13, a: 2.4, say: '모래바다 한가운데, 텡게르 사람들의 힌두 사원' },
        { id: 'bromo', ko: '브로모 분화구', l: 'Gunung Bromo', g: [1160, 855], y: 84, r: 125, rad: 96, hgt: 52, a: 2.6, say: '숨 쉬는 산, 하얀 연기가 끊이지 않아요' }
      ],
      lexicon: [
        { id: 'sugeng', s: 'Sugeng rawuh', r: 'sugeng rawuh', ko: '어서 오세요' }, { id: 'matur', s: 'Matur nuwun', r: 'matur nuwun', ko: '고마워요' }, { id: 'monggo', s: 'Monggo', r: 'monggo', ko: '자, 어서요' }, { id: 'sae', s: 'Sae', r: 'sae', ko: '좋아요' }, { id: 'alon', s: 'Alon-alon', r: 'alon-alon', ko: '천천히' },
        { id: 'gunung', s: 'Gunung', r: 'gunung', ko: '산' }, { id: 'tlaga', s: 'Tlaga', r: 'tlaga', ko: '호수' }, { id: 'watu', s: 'Watu', r: 'watu', ko: '돌' }, { id: 'candi', s: 'Candhi', r: 'candhi', ko: '사원' }, { id: 'pasar', s: 'Pasar', r: 'pasar', ko: '시장' },
        { id: 'lor', s: 'Lor', r: 'lor', ko: '북쪽' }, { id: 'kidul', s: 'Kidul', r: 'kidul', ko: '남쪽' }, { id: 'wetan', s: 'Wétan', r: 'wetan', ko: '동쪽' }, { id: 'kulon', s: 'Kulon', r: 'kulon', ko: '서쪽' },
        { id: 'carica', s: 'Carica', r: 'carica', ko: '산파파야' }, { id: 'batik', s: 'Bathik', r: 'bathik', ko: '바틱' }, { id: 'perak', s: 'Perak', r: 'perak', ko: '은' }, { id: 'dalan', s: 'ꦢꦭꦤ꧀', r: 'dalan', ko: '길' }, { id: 'foto', s: 'Foto', r: 'foto', ko: '사진' }
      ]
    }
  },
  weather: [
    { ko: '맑음', fogNear: 260, fogFar: 1800, desat: 0, dark: 0, sun: 1, rain: 0, haze: 0, cloud: 0.55 },
    { ko: '연무', fogNear: 40, fogFar: 780, desat: 0.15, dark: 0, sun: 0.75, rain: 0, haze: 0.35, cloud: 0.25 },
    { ko: '흐림', fogNear: 120, fogFar: 1250, desat: 0.6, dark: 0.12, sun: 0.3, rain: 0, haze: 0.1, cloud: 0 },
    { ko: '소나기', fogNear: 30, fogFar: 620, desat: 0.65, dark: 0.28, sun: 0.15, rain: 1, haze: 0.2, cloud: 0 }
  ],
  palettes: [
    { h: 0, top: '#0d1b3e', hor: '#2a4676', fog: '#223a63', sun: '#a9bcff', si: 0.55, hs: '#4a68a8', hg: '#1a2236', hi: 0.75, water: '#18365a', cloud: '#46598a' },
    { h: 5.2, top: '#1e2a55', hor: '#6b5a87', fog: '#4f4d78', sun: '#a58fc2', si: 0.4, hs: '#5a5d8a', hg: '#1c1c28', hi: 0.65, water: '#2a3a60', cloud: '#8a7aa6' },
    { h: 6.1, top: '#4a6fb0', hor: '#f3a98a', fog: '#d9a090', sun: '#ffb08a', si: 0.9, hs: '#a9b0d8', hg: '#5d5040', hi: 0.7, water: '#5a7fa8', cloud: '#ffd2c0' },
    { h: 7.2, top: '#6fa8e6', hor: '#ffd9b8', fog: '#e8d3c4', sun: '#ffe1b8', si: 1.6, hs: '#bcd3f0', hg: '#6b6548', hi: 0.85, water: '#3d95b0', cloud: '#fff1e4' },
    { h: 9.5, top: '#4e9ff0', hor: '#c9e6f7', fog: '#cfe4ee', sun: '#fff4e0', si: 2.2, hs: '#c8e2ff', hg: '#6d7a4a', hi: 0.95, water: '#2aa1b8', cloud: '#ffffff' },
    { h: 12, top: '#3f95ec', hor: '#bfe2f6', fog: '#c4e1f0', sun: '#ffffff', si: 2.4, hs: '#c8e4ff', hg: '#70804c', hi: 1.0, water: '#22a5bd', cloud: '#ffffff' },
    { h: 15.5, top: '#4a94e2', hor: '#d4e6ee', fog: '#d6e4e6', sun: '#fff0d6', si: 2.2, hs: '#cfdff5', hg: '#72784a', hi: 0.95, water: '#2a9fb6', cloud: '#fffaf0' },
    { h: 17.3, top: '#5d8fd6', hor: '#ffd39a', fog: '#f2c99b', sun: '#ffc078', si: 1.9, hs: '#c7c9e6', hg: '#7a6440', hi: 0.85, water: '#4a90a8', cloud: '#ffe2b8' },
    { h: 18.2, top: '#3c5a9e', hor: '#ff8f6b', fog: '#e79a83', sun: '#ff7a4e', si: 1.1, hs: '#a99cc8', hg: '#5a4038', hi: 0.75, water: '#4a6f96', cloud: '#ffb09a' },
    { h: 18.8, top: '#2b3c78', hor: '#c66d86', fog: '#8a6a8e', sun: '#c76a7a', si: 0.45, hs: '#6a6a9a', hg: '#2a2430', hi: 0.65, water: '#34487a', cloud: '#c98aa0' },
    { h: 19.6, top: '#16224a', hor: '#3f5a92', fog: '#344a78', sun: '#9fb4ff', si: 0.45, hs: '#46629e', hg: '#181c28', hi: 0.7, water: '#1c3358', cloud: '#4a5a86' },
    { h: 24, top: '#0d1b3e', hor: '#2a4676', fog: '#223a63', sun: '#a9bcff', si: 0.55, hs: '#4a68a8', hg: '#1a2236', hi: 0.75, water: '#18365a', cloud: '#46598a' }
  ],
  credits: [
    { h: '지리와 지형', items: [
      ['산, 사원, 도시는 실제 경위도의 방위 순서를 지키고 거리를 크게 줄였어요. 길, 강줄기, 산의 높이는 손으로 근사했어요. OpenStreetMap이나 위성 고도 자료는 아직 쓰지 않았어요.', '']
    ] },
    { h: '지역 정보 참고', items: [
      ['텔라가 와르나와 시키당 분화구의 좌표, 고원 농사, 차리카 · Wikivoyage, Dieng Plateau', 'https://en.wikivoyage.org/wiki/Dieng_Plateau'],
      ['디엥의 자와 문자 표기 · Wikipedia, Dieng Plateau', 'https://en.wikipedia.org/wiki/Dieng_Plateau'],
      ['보로부두르의 구조와 자와 문자 표기 · Wikipedia, Borobudur', 'https://en.wikipedia.org/wiki/Borobudur'],
      ['프람바난의 구조 · Wikipedia, Prambanan', 'https://en.wikipedia.org/wiki/Prambanan'],
      ['브로모, 모래바다, 포텐 사원, 텡게르 사람들 · Wikivoyage, Mount Bromo', 'https://en.wikivoyage.org/wiki/Mount_Bromo'],
      ['바톡과 위도다렌 등 화산 · indonesia.travel, Bromo Tengger Semeru', 'https://www.indonesia.travel/ph-en/destination/java/east-java/bromo-tengger-semeru-national-park'],
      ['말리오보로의 자와 문자 표기 · Wikipedia, Jalan Malioboro', 'https://en.wikipedia.org/wiki/Jalan_Malioboro']
    ] },
    { h: '글꼴 (SIL Open Font License, Google Fonts)', items: [['Noto Sans KR · Noto Sans Javanese · Shrikhand · Rubik · Pacifico', 'https://fonts.google.com/']] },
    { h: '소프트웨어', items: [['three.js (MIT License)', 'https://threejs.org/']] }
  ]
};
