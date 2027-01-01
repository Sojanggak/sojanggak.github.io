# 온라인 소장각 (3D 사무실 1315호)

three.js r128로 만든 소장각 3D 가상 사무실. 답은 한국어로.

## 어디에 있나
- 이 저장소 = https://sojanggak.github.io (GitHub Pages, push하면 1~2분 뒤 반영)
- 같은 페이지가 claude.ai 아티팩트로도 올라가 있음: slug `d15c8a51-a396-4f4d-9b8a-8f434a3be66c` (공개)
  - 게시할 때 `shared_live:"public"`, `artifact_title:"Online Sojanggak"` 필수. get_artifact로 버전 확인 후 publish_files.
  - 관리자 화면·방명록·전시 보관소 데이터(db `site/...`)는 아티팩트 쪽에만 있음. 저장소에는 없음.
- `index.html`은 **빌드 결과물**. 직접 고치지 말고 `src/`를 고친 뒤 빌드.

## 작업 순서 (토큰 아끼기)
1. `git clone --depth 1 https://github.com/Sojanggak/sojanggak.github.io` (세션마다 새로)
2. 고칠 기능의 파일만 `grep -n`으로 찾아 그 부분만 읽기. 큰 파일 통째로 읽지 않기.
3. `python3 src/build.py` → index.html (문법 검사 포함)
4. 테스트가 필요하면 `python3 src/build.py --test t269` → /t269/ (끝나면 폴더 삭제)
5. `git add -A && git commit -m "…" && git push origin main`
6. 아티팩트에도 반영: publish_files로 `index.html`(+ 바뀐 사진·게임 파일만)
- 브라우저 확인은 꼭 필요할 때만, 스크린샷은 scale 0.5로 몇 장만.

## src/ 구조
- `page.html` 본문 HTML 틀 (`/*@css*/`, `/*@js*/` 자리에 끼워 넣음)
- `style.css` 주 스타일
- `js/ORDER` 이어 붙이는 순서. 한 스크립트로 합쳐지므로 전역 변수·함수는 파일 사이에서 그대로 공유됨. 순서 바꾸지 말 것.
- `data/*.json` 코드 안 `/*@inc data/…*/` 자리에 그대로 들어감
  - `exb-axis.json` 악시스 문디 전시 템플릿, `exb-khmer.json` 크메르 문자 기행 전시 템플릿, `sign-shape.json` 태국 간판 모양

| 파일 | 내용 |
|---|---|
| 01-scene | 치수, 렌더러, 바닥·벽·천장, 복도·현관, 창·커튼월·블라인드, 빛 |
| 02-furniture-types | 가구 정의 BASE, 책 목록 BOOKS, 가구 모양 만들기 |
| 03-layout-collision | 배치 상태 snap/load·addObj, 보관 공간 접기(setStore), 충돌·쌓기, 실측 보정 |
| 04-select-people-dog | 선택 표시·정렬 스냅·선택 가구 창, 사람 모형, 강아지(봉식이) 행동 |
| 05-panels-view-input | 가구 목록 패널, 문, 시점(setView·orbit), 햇빛, 포인터·키보드, 배치 버튼, 오른쪽 메뉴 3개·사무실 벽 색 |
| 06-map | 벽 지도 보드(소장각의 책이 바라보는 곳) |
| 07-time-start-store | 낮·밤·지금, 시작, 보관 공간 보내기 |
| 08-memo-music-versions | 메모 영역, 배경음악, 배치 버전 |
| 09-signs-dots | 안내판 SIGNS·signAct, 상호작용 점, 팝업(openPip) |
| 10-games | Saudagar(#550 화면·모바일 슬라이드), Congkak 놀이판 |
| 11-exhibition | 전시장(벽색·유리문·레일 조명), 온라인 전시 엔진·보관소(exa*), 입체 조형 KXB, 전시 짓기·설명 카드·따라 걷기 |
| 12-cloud | 클라우드 동기화·게시 |
| 13-visitor | 방문자 경험: 둘러보기·목록·소리·문자 도장·8요일·방문 번호·창가 자리·방명록 메모 |
| 14-extras | 링크창, 타공판 문구류, 커피·아이폰, 관리자 메모 끌기 |
| 15-mobile-loading-rec | 모바일 조이스틱, 로딩 화면, 릴스 촬영 모드(?rec) |

## 그 밖의 폴더
`photos/` 사진(webp), `games/` congkak·saudagar, `music/`, `js/cities.json`, `rr/` 리딩룸, `layout.json` 홈페이지용 배치.
