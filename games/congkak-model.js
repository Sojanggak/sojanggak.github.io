/* 소장각 Congkak 판 모델 (three.js r128)
   놀이판 페이지와 온라인 소장각 3D 공간이 같은 판을 쓰도록 한 파일로 둠.
   판 길이 방향 = x, 판 폭 = z, 내 진영 = +z 쪽, 판 바닥 = y 0 (책상 윗면에 놓음)
   칸 번호: 0~6 내 줄(왼→오), 7 내 집(오른쪽), 8~14 상대 줄(오→왼), 15 상대 집(왼쪽) */
(function(){
function makeCongkak(THREE,opt){
  opt=opt||{};
  const D={L:.96,B:.23,LEG:.045,DEP:.034,BEV:.004,HR:.0265,HD:.02,SRX:.05,SRZ:.042,SD:.024,COL0:-.21,COLD:.07,ROW:.052,STX:.315,HEADX:.43,HS:.78};
  D.Y0=D.LEG+D.DEP+2*D.BEV; // 판 윗면 높이
  const BLUE='#036eb7',RED='#d9442e';
  const rnd=a=>{const x=Math.sin(a*127.1+311.7)*43758.5453;return x-Math.floor(x);};
  const isSt=i=>i===7||i===15;
  const colX=c=>D.COL0+c*D.COLD;
  function pitXZ(i){if(i===7)return{x:D.STX,z:0};if(i===15)return{x:-D.STX,z:0};if(i<7)return{x:colX(i),z:D.ROW};return{x:colX(14-i),z:-D.ROW};}
  const aniso=opt.renderer?opt.renderer.capabilities.getMaxAnisotropy():4;
  function ctex(w,h,draw,srgb){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb!==false)t.encoding=THREE.sRGBEncoding;t.anisotropy=aniso;return t;}
  function grain(g,w,h,base,dark,light,seed){
    g.fillStyle=base;g.fillRect(0,0,w,h);
    for(let i=0;i<h;i+=2){const n=Math.sin(i*.045+seed)*.5+Math.sin(i*.011+seed*3)*.5;g.fillStyle=n>0?`rgba(${light},${.04+n*.06})`:`rgba(${dark},${.05-n*.08})`;g.fillRect(0,i,w,2);}
    g.lineWidth=1.3;for(let k=0;k<80;k++){const y0=rnd(k+seed)*h,a=2+rnd(k*3+seed)*6,f=.002+rnd(k*7)*.004;g.strokeStyle=`rgba(${dark},${.07+rnd(k*5)*.13})`;g.beginPath();for(let x=0;x<=w;x+=16){const y=y0+Math.sin(x*f+k)*a+Math.sin(x*f*3.1)*a*.3;x?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();}
  }
  const g=new THREE.Group();g.name='congkak';

  /* 윗면 그림: 나뭇결 + 테두리 홈 + 구멍 사이 꽃무늬 + 진영 색 상감 테 + 방향 화살표 + 음각 Congkak */
  const TW=2048,TH=Math.round(TW*D.B/D.L),PX=TW/D.L,tx=x=>(x/D.L+.5)*TW,tz=z=>(.5+z/D.B)*TH;
  function rosette(gg,x,z,r,col){gg.strokeStyle=col;gg.lineWidth=r*.18;for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;gg.beginPath();gg.ellipse(tx(x)+Math.cos(a)*r*.55,tz(z)+Math.sin(a)*r*.55,r*.55,r*.28,a,0,7);gg.stroke();}gg.beginPath();gg.arc(tx(x),tz(z),r*.18,0,7);gg.stroke();}
  function decor(gg,bump){const dk=bump?'#303030':'rgba(55,20,8,.75)';
    gg.strokeStyle=dk;gg.lineWidth=.003*PX;const m=.012*PX,rr=.035*PX;gg.beginPath();gg.roundRect?gg.roundRect(m,m,TW-2*m,TH-2*m,rr):gg.rect(m,m,TW-2*m,TH-2*m);gg.stroke();
    for(let c=0;c<6;c++)for(const z of[D.ROW,-D.ROW])rosette(gg,colX(c)+D.COLD/2,z,.009*PX,dk);
    for(const s of[-1,1])rosette(gg,s*(D.STX-.068),0,.011*PX,dk);
    gg.font=`italic 700 ${Math.round(.032*PX)}px Georgia,"Times New Roman",serif`;gg.textAlign='center';gg.textBaseline='middle';
    if(!bump){gg.fillStyle='rgba(255,214,160,.4)';gg.fillText('Congkak',TW/2,TH/2+3);}gg.fillStyle=bump?'#000':'rgba(52,22,8,.92)';gg.fillText('Congkak',TW/2,TH/2);}
  const topTex=ctex(TW,TH,(gg,w,h)=>{grain(gg,w,h,'#8f4529','55,22,8','255,205,160',2.3);decor(gg,false);
    if(opt.sides!==false){for(let i=0;i<16;i++){const p=pitXZ(i);gg.strokeStyle=i<=7?BLUE:RED;gg.lineWidth=.004*PX;gg.beginPath();
        if(isSt(i))gg.ellipse(tx(p.x),tz(p.z),(D.SRX+.007)*PX,(D.SRZ+.007)*PX,0,0,7);else gg.arc(tx(p.x),tz(p.z),(D.HR+.006)*PX,0,7);gg.stroke();}
      const chev=(x,z,dir,col)=>{const s=.006*PX;gg.strokeStyle=col;gg.lineWidth=.0024*PX;gg.lineCap='round';gg.lineJoin='round';gg.beginPath();gg.moveTo(tx(x)-dir*s*.6,tz(z)-s);gg.lineTo(tx(x)+dir*s*.6,tz(z));gg.lineTo(tx(x)-dir*s*.6,tz(z)+s);gg.stroke();};
      for(let c=0;c<6;c++){chev(colX(c)+D.COLD/2,D.ROW+.038,1,BLUE);chev(colX(c)+D.COLD/2,-D.ROW-.038,-1,RED);}}});
  topTex.repeat.set(1/D.L,1/D.B);topTex.offset.set(.5,.5);
  const bumpTex=ctex(TW,TH,(gg,w,h)=>{gg.fillStyle='#808080';gg.fillRect(0,0,w,h);gg.filter='blur(1.5px)';decor(gg,true);gg.filter='none';},false);
  bumpTex.repeat.copy(topTex.repeat);bumpTex.offset.copy(topTex.offset);
  /* 옆면: 덩굴 조각 띠 */
  function band(gg,w,h,bump){if(!bump)grain(gg,w,h,'#7a3820','45,16,6','230,180,140',5.1);else{gg.fillStyle='#808080';gg.fillRect(0,0,w,h);}
    const dk=bump?'#202020':'rgba(40,12,4,.7)',lt=bump?'#d0d0d0':'rgba(255,200,160,.25)';
    gg.lineWidth=h*.05;gg.strokeStyle=dk;gg.beginPath();gg.moveTo(0,h*.2);gg.lineTo(w,h*.2);gg.moveTo(0,h*.82);gg.lineTo(w,h*.82);gg.stroke();
    gg.lineWidth=h*.045;gg.beginPath();for(let x=0;x<=w;x+=4){const y=h*.51+Math.sin(x/w*Math.PI*2)*h*.14;x?gg.lineTo(x,y):gg.moveTo(x,y);}gg.stroke();
    for(let k=0;k<2;k++){const cx=w*(.25+k*.5),cy=h*.51+(k?-1:1)*h*.1;gg.fillStyle=dk;gg.beginPath();gg.ellipse(cx,cy+(k?-1:1)*h*.06,w*.07,h*.08,k?.5:-.5,0,7);gg.fill();gg.fillStyle=lt;gg.beginPath();gg.ellipse(cx-2,cy+(k?-1:1)*h*.05,w*.035,h*.035,k?.5:-.5,0,7);gg.fill();}}
  const sideTex=ctex(256,128,(gg,w,h)=>band(gg,w,h,false));sideTex.wrapS=sideTex.wrapT=THREE.RepeatWrapping;sideTex.repeat.set(1/.06,1/(D.DEP+2*D.BEV));sideTex.offset.set(0,D.BEV/(D.DEP+2*D.BEV));
  const sideBump=ctex(256,128,(gg,w,h)=>band(gg,w,h,true),false);sideBump.wrapS=sideBump.wrapT=THREE.RepeatWrapping;sideBump.repeat.copy(sideTex.repeat);sideBump.offset.copy(sideTex.offset);
  const woodTex=ctex(512,512,(gg,w,h)=>grain(gg,w,h,'#7d3a21','45,16,6','230,180,140',7.7));woodTex.wrapS=woodTex.wrapT=THREE.RepeatWrapping;woodTex.repeat.set(6,6);
  const cupTex=ctex(512,512,(gg,w,h)=>grain(gg,w,h,'#5e2a15','25,8,2','190,130,90',3.3));cupTex.wrapS=cupTex.wrapT=THREE.RepeatWrapping;
  const topMat=new THREE.MeshStandardMaterial({map:topTex,bumpMap:bumpTex,bumpScale:.9,roughness:.45,metalness:0});
  const sideMat=new THREE.MeshStandardMaterial({map:sideTex,bumpMap:sideBump,bumpScale:1.2,roughness:.5});
  const woodMat=new THREE.MeshStandardMaterial({map:woodTex,roughness:.5});
  const cupMat=new THREE.MeshStandardMaterial({map:cupTex,roughness:.7,side:THREE.DoubleSide});

  /* 몸통: 모서리가 둥근 긴 판, 구멍 16개 */
  {const s=new THREE.Shape(),hl=D.L/2,hb=D.B/2,r=.05;
    s.moveTo(-hl+r,-hb);s.lineTo(hl-r,-hb);s.quadraticCurveTo(hl,-hb,hl,-hb+r);s.lineTo(hl,hb-r);s.quadraticCurveTo(hl,hb,hl-r,hb);s.lineTo(-hl+r,hb);s.quadraticCurveTo(-hl,hb,-hl,hb-r);s.lineTo(-hl,-hb+r);s.quadraticCurveTo(-hl,-hb,-hl+r,-hb);
    for(let i=0;i<16;i++){const p=pitXZ(i),h=new THREE.Path();if(isSt(i))h.absellipse(p.x,-p.z,D.SRX,D.SRZ,0,Math.PI*2,true,0);else h.absarc(p.x,-p.z,D.HR,0,Math.PI*2,true);s.holes.push(h);}
    const geo=new THREE.ExtrudeGeometry(s,{depth:D.DEP,bevelEnabled:true,bevelThickness:D.BEV,bevelSize:D.BEV,bevelSegments:4,curveSegments:40,steps:1});geo.rotateX(-Math.PI/2);
    const m=new THREE.Mesh(geo,[topMat,sideMat]);m.position.y=D.LEG+D.BEV;m.castShadow=m.receiveShadow=true;g.add(m);
    const lathe=new THREE.LatheGeometry(Array.from({length:15},(_,k)=>{const a=k/14*Math.PI/2;return new THREE.Vector2(Math.max(1e-4,Math.sin(a)),-Math.cos(a));}),40);
    for(let i=0;i<16;i++){const p=pitXZ(i),c=new THREE.Mesh(lathe,cupMat);c.position.set(p.x,D.Y0-D.BEV,p.z);if(isSt(i))c.scale.set(D.SRX,D.SD,D.SRZ);else c.scale.set(D.HR,D.HD,D.HR);c.receiveShadow=true;g.add(c);}}
  /* 다리 네 개 */
  {const lg=new THREE.BoxGeometry(.05,D.LEG+.002,.06);for(const x of[-.34,.34])for(const z of[-.07,.07]){const l=new THREE.Mesh(lg,woodMat);l.position.set(x,(D.LEG+.002)/2,z);l.castShadow=true;g.add(l);
    const f=new THREE.Mesh(new THREE.BoxGeometry(.062,.008,.072),woodMat);f.position.set(x,.004,z);f.castShadow=true;g.add(f);}}
  /* 양 끝 용머리: 옆모습 실루엣을 두께 있게 깎은 모양 (사진의 조각 판처럼) */
  {const P=[[-.035,0],[.036,0],[.042,.045],[.034,.09],[.046,.13],[.075,.142],[.112,.148],[.12,.158],[.08,.166],[.062,.172],[.1,.182],[.128,.192],[.13,.205],[.1,.212],[.082,.222],[.07,.238],[.05,.236],[.04,.258],[.024,.244],[.008,.266],[-.006,.244],[-.024,.252],[-.028,.226],[-.05,.214],[-.036,.196],[-.056,.176],[-.04,.16],[-.058,.138],[-.042,.12],[-.056,.095],[-.042,.075],[-.052,.048],[-.04,.03]];
    const s=new THREE.Shape();s.moveTo(P[0][0],P[0][1]);s.lineTo(P[1][0],P[1][1]);s.splineThru(P.slice(2).map(([x,y])=>new THREE.Vector2(x,y)).concat([new THREE.Vector2(P[0][0],P[0][1])]));
    const T=.044,geo=new THREE.ExtrudeGeometry(s,{depth:T-.012,bevelEnabled:true,bevelThickness:.006,bevelSize:.005,bevelSegments:4,curveSegments:6});geo.translate(0,0,-(T-.012)/2);geo.computeVertexNormals();
    const headMat=new THREE.MeshStandardMaterial({map:woodTex,bumpMap:sideBump,bumpScale:.6,roughness:.48,color:0xf2e0d6});
    const eyeM=new THREE.MeshStandardMaterial({color:0x1c0d06,roughness:.3}),eg=new THREE.SphereGeometry(.0065,12,8);
    for(const sgn of[1,-1]){const hd=new THREE.Group();hd.position.set(sgn*D.HEADX,D.Y0-.002,0);hd.scale.set(sgn*D.HS,D.HS,D.HS);g.add(hd);
      const m=new THREE.Mesh(geo,headMat);m.castShadow=true;m.receiveShadow=true;hd.add(m);
      for(const z of[-1,1]){const e=new THREE.Mesh(eg,eyeM);e.position.set(.088,.205,z*(T/2+.001));e.scale.z=.5;hd.add(e);}
      const tg=new THREE.BufferGeometry();const v=[];for(let k=0;k<3;k++){const x=.085+k*.012;v.push(x,.166,-.012,x+.006,.166,-.012,x+.003,.176,-.012,x,.166,.012,x+.003,.176,.012,x+.006,.166,.012);}
      tg.setAttribute('position',new THREE.Float32BufferAttribute(v,3));tg.computeVertexNormals();hd.add(new THREE.Mesh(tg,new THREE.MeshStandardMaterial({color:0xf3e7d0,side:THREE.DoubleSide})));}}

  /* 씨앗: 개오지 조개껍데기 */
  const seedGeo=new THREE.SphereGeometry(1,16,10),seedMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.38});
  const PAL=[0xf3ead6,0xefe1c4,0xf7f0e1,0xe8d8b8,0xf1e4ca],SEED_S=new THREE.Vector3(.0064,.0035,.0046);
  function seedQuat(k){return new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(k*3)*.25-.12,rnd(k*7)*Math.PI*2,rnd(k*11)*.25-.12));}
  function slot(i,k){const p=pitXZ(i),st=isSt(i),per=st?12:6,ly=Math.floor(k/per),j=k%per,dep=st?D.SD:D.HD,bot=D.Y0-D.BEV-dep,y=bot+.0034+ly*.005;
    const h=Math.min(dep,y-bot),fr=Math.sqrt(Math.max(.05,1-Math.pow(1-h/dep,2)));
    const a=j/per*Math.PI*2+ly*.8+rnd(i*13+k)*.5;let rr=st?[.2,.55,.82][j%3]:(j===0?0:.6);rr=Math.min(.86,rr*fr+(ly>3?.1:0));
    return new THREE.Vector3(p.x+Math.cos(a)*rr*(st?D.SRX:D.HR)*.85,y,p.z+Math.sin(a)*rr*(st?D.SRZ:D.HR)*.85);}
  function hslot(i,k){const p=pitXZ(i),ly=Math.floor(k/7),j=k%7,a=j/7*Math.PI*2+ly,rr=j===0?0:.011;return new THREE.Vector3(p.x+Math.cos(a)*rr,D.Y0+.05+ly*.0055,p.z+Math.sin(a)*rr*.8);}
  function makeSeeds(n){const m=new THREE.InstancedMesh(seedGeo,seedMat,n);m.castShadow=true;m.receiveShadow=true;for(let k=0;k<n;k++)m.setColorAt(k,new THREE.Color(PAL[k%5]));return m;}
  /* 놓여 있는 판(움직이지 않는 씨앗): 온라인 소장각용 */
  function staticSeeds(counts){const tot=counts.reduce((a,b)=>a+b,0),m=makeSeeds(tot),d=new THREE.Object3D();let id=0;
    for(let i=0;i<16;i++)for(let k=0;k<counts[i];k++){d.position.copy(slot(i,k));d.quaternion.copy(seedQuat(id));d.scale.copy(SEED_S);d.updateMatrix();m.setMatrixAt(id++,d.matrix);}
    m.instanceMatrix.needsUpdate=true;g.add(m);return m;}
  return{group:g,D,pitXZ,isSt,colX,slot,hslot,makeSeeds,seedQuat,SEED_S,staticSeeds,BLUE,RED,size:{x:2*(D.HEADX+.13*D.HS),z:D.B,y:D.Y0+.27}};
}
window.makeCongkak=makeCongkak;
})();
