# 실제 거리 데이터 재현

[Geofabrik 대한민국 추출본](https://download.geofabrik.de/asia/south-korea.html)의 2026-12-28 판을 사용했다. 지도 데이터는 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)이며 저장소에 배포하는 [가공 데이터베이스](../site/dist/assets/seoul)에도 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)이 적용된다. 원본 PBF와 중간 JSONL은 배포할 필요가 없다.

저장소 최상위에서 다음 순서로 실행한다. Geofabrik에서 과거 판을 더 이상 제공하지 않으면 보관한 같은 PBF로 재현할 수 있다. 최신 판으로 교체할 때는 코스와 충돌 검사를 다시 실행한다.

```bash
python3 -m venv /tmp/walk-data
source /tmp/walk-data/bin/activate
python -m pip install osmium==4.4.0 shapely==2.2.0 networkx==3.7
curl --fail --location -o /tmp/korea.osm.pbf https://download.geofabrik.de/asia/south-korea/south-korea-261228.osm.pbf
echo '66ab71f61defa572404733dd0b108143  /tmp/korea.osm.pbf' | md5sum -c -
python tools/extract_seoul.py /tmp/korea.osm.pbf /tmp/seoul.jsonl
python tools/pack_seoul.py /tmp/seoul.jsonl
python tools/route_seoul.py /tmp/seoul.jsonl
python tools/barriers.py
python tools/forest.py /tmp/seoul.jsonl
node tests/forest.mjs
python tools/jungnang.py /tmp/seoul.jsonl
node tests/jungnang.mjs
python tools/yeonmu.py /tmp/seoul.jsonl
python tools/ilgam.py /tmp/seoul.jsonl
node tests/ilgam.mjs
node tests/hanway.mjs
python tools/bangsan.py /tmp/seoul.jsonl
node tests/bangsan.mjs
node tests/transfer.mjs
node tests/yeonmu.mjs
python tools/yeonnam.py /tmp/seoul.jsonl
node tests/yeonnam.mjs
python tools/transit.py /tmp/korea.osm.pbf
python tools/stream.py /tmp/korea.osm.pbf
python tools/yongsan.py /tmp/korea.osm.pbf
python tools/songpa.py
python tools/ahyeon.py
python tools/boulevards.py /tmp/korea.osm.pbf
node tests/busway.mjs
python tools/line2.py /tmp/korea.osm.pbf
node tests/line2.mjs
python tools/mapo.py /tmp/korea.osm.pbf
node tests/mapo.mjs
python tools/yeouido.py /tmp/korea.osm.pbf
python tools/east_markets.py /tmp/korea.osm.pbf
node tests/east-markets.mjs
node tests/cycle.mjs
node tests/ahyeon.mjs
node tests/seokchon.mjs
node tests/yongsan.mjs
node tests/real-network.mjs
node tests/transit-net.mjs
```

## 지도 단위와 연결

- 원점은 동경 126.9도, 북위 37.59도다. 경도 1도에 88,340m, 위도 1도에 110,990m를 곱해 동쪽을 +X, 남쪽을 +Z로 표현한다. 지형 높이와 도로의 수직 교차는 평면으로 단순화했다.
- 1,024m 정사각형 200개에 지물을 나눴다. 타일마다 필요할 때만 요청하고 주변의 지면과 건물은 128m 단위, 상점과 나무는 48m 단위로 만들고 해제한다. 선과 고리는 첫 절대 좌표 이후 10cm 단위 차이를 담는다. 시작점은 미터 단위다. 경계를 넘는 건물과 길은 중복 수록하고 화면에서 ID로 합친다.
- 보행이 금지된 길, 지하 구간과 자동차 전용 간선 등을 코스 탐색에서 제외한다. 가장 큰 연결 성분에 있는 열 출발점 사이에서 보행로를 우대하고, 양자화된 건물·성벽·수면에 걸리는 간선을 제외하며 경로를 다시 찾는다. 교량 아래 물은 다리 폭 안에서만 건널 수 있다.
- 실제 상호, 현장 교통, 보도 폭, 도로 접근성, 건축 외관을 검증한 지도가 아니다. 실제 길 찾기에는 사용할 수 없다. 상점과 가로시설, 나무, 일부 층수는 게임용으로 생성한다.

## 자동 검증

`tests/real-network.mjs`는 화면과 같은 자바스크립트 충돌 함수를 쓰며, 출발점 연결과 코스 위 16cm 이하 간격의 표본, 물과 교량, 건물 내부를 검사한다. `tests/streets.cjs`는 Chromium에서 지도를 열고 코스를 선택한 다음 키보드 또는 터치와 내장 따라 걷기를 이용한다. 캐릭터 좌표를 바꾸지 않는다. `FAST_STEPS`를 높이면 렌더 사이에 보행 프레임을 추가하므로 이 설정으로 프레임 속도를 평가하지 않는다.

```bash
python3 play.py --no-browser --port 8945
# 다른 터미널에서 Playwright와 Chromium을 사용할 수 있을 때
node tests/real-network.mjs
node tests/turns.mjs
node tests/directions.cjs
node tests/market.cjs
node tests/plazas.cjs
node tests/wangsimni.cjs
node tests/courseplan.mjs
node tests/through.cjs
node tests/waypoint.cjs
LINKED=1 COURSES=7-9 FAST_STEPS=12 node tests/streets.cjs
FAST_STEPS=12 node tests/streets.cjs
FAST_STEPS=12 COURSES='0-1 1-2 5-3 7-1 5-8 3-6 4-5' node tests/streets.cjs
MOBILE=1 FAST_STEPS=6 COURSES=2-5 node tests/streets.cjs
BASE_URL=http://127.0.0.1:8945/ node tests/walk.cjs
```

실제 배포 화면을 검사할 때는 `BASE_URL=https://seoul-walk-pink.vercel.app/ node tests/street-ui.cjs`를 사용한다. 이 검사는 내려받은 게임 스크립트를 변경하지 않고 터치로 골목 이동, 대화, 야간 비, 사진 촬영, 앨범과 마지막 위치 복원을 확인한다. 브라우저의 새 임시 프로필을 사용한다.

연결이 불안정한 경우는 `node tests/map-recovery.cjs`로 확인한다. 을지로 타일 요청 한 번을 끊어 재시도를 검사한 뒤 잠실 응답을 보류한 상태에서 익선동을 선택한다. 늦게 들어온 잠실 응답이 현재 위치를 덮어쓰지 않아야 한다.

`tests/turns.mjs`는 12개 코스를 양방향으로 펼쳐 각 구간의 출발점과 안내 좌표가 일치하는지 확인한다. `tests/directions.cjs`는 Chromium에서 터치로 북촌을 걷고, 가로·세로 지도와 역방향 코스, 안내 종료와 재접속 후 위치를 확인한다. `SHOTS`로 촬영 폴더를 지정할 수 있다. `tests/map-recovery.cjs`는 익선동에 바로 입장한 뒤 서울 전체 지도 요청을 지연시켜 주변 지도를 계속 쓸 수 있는지도 검사한다.

`tests/market.cjs`는 실제 거리에서 청계천을 출발해 조이스틱으로 노점까지 걸어간다. 화면 방향을 바꾸면서 조작 버튼이 겹치지 않는지 확인하고 터치와 E 키로 같은 기념품을 골라 중복 저장, 새로고침 후 수첩 복원, 노점을 지나갈 때 버튼이 사라지는지 검사한다. 시간 가속이나 좌표 변경을 사용하지 않는다.

## 경유지 안내

`site/dist/courseplan.js`는 열 출발점을 정점으로, 기존 12개 도보 코스를 양방향 간선으로 사용한다. 최단 거리 계산의 가중치는 각 코스에 기록된 미터 단위 길이다. 지점들이 같은 좌표에서 만나는지 검사하고 중복된 연결점 한 개만 뺀다. 구간별 끝점에서 도장을 기록하며 경유지 순서를 저장해 재접속해도 같은 코스를 복원한다. 새 코스가 생겨도 기존 단일 코스 저장 형식은 그대로 읽는다.

- `tests/courseplan.mjs`는 90개 방향별 조합을 별도 최단 거리 계산과 비교하고 각 구간이 원본 점열을 그대로 따르는지 확인한다.
- `tests/through.cjs`는 터치 화면에서 목적지 선택, 반대 방향, 직접 보행, 저장과 안내 종료를 확인한다.
- `tests/waypoint.cjs`는 청계천에서 성수로 출발해 을지로를 지난 뒤 새로고침하고 도장과 다음 구간을 확인한다. 시간 가속 없이 프레임 간격과 자바스크립트 힙 용량을 기록한다. 브라우저 에뮬레이션 수치는 실제 휴대폰 성능을 나타내지 않는다.
- `LINKED=1`로 실행한 `tests/streets.cjs`는 전체 구간을 따라가며 각 도장과 최종 도착을 확인한다.

## 도로변 가구와 장터

`tests/plazas.cjs`는 게임 스크립트를 바꾸지 않고 청계천, 을지로, 홍대 출발점에서 각각 터치로 카메라를 돌리고 조이스틱으로 접근해 전시, 도예, 책방 기념품을 확인한다. `tests/wangsimni.cjs`는 로컬에서 을지로부터 성수 방향으로 이동하며 왕십리로의 세 지점을 촬영한다. 긴 접근 구간에 추가 보행 계산을 적용하고 관찰 지점 부근에서 속도를 낮춰 같은 좌표에 멈춘다. 캐릭터의 위치나 시야를 직접 설정하지 않는다.

## 한강 교량과 사진 기록

서강대교는 [서울시 한강다리 자료](https://news.seoul.go.kr/safe/archives/744?listPage=1)와 [한국민족문화대백과사전](https://encykorea.aks.ac.kr/Article/E0068143)을 참고해 밤섬 북쪽에 길이 150m, 높이 약 21m의 아치를 배치했다. [잠실대교](https://korean.visitseoul.net/attractions/%EC%9E%A0%EC%8B%A4%EB%8C%80%EA%B5%90/KOP041095)와 원효대교를 포함한 세 보행로는 지도 원본의 꼭짓점으로 식별한다. 지면과 교량의 높이 차는 단순화했다. 조명 색, 등주 장식, 사진 지점, 유람선과 항로는 게임 연출이다.

- `node tests/river-safety.mjs`는 교량 양쪽 난간과 보행로, 밤섬 위의 난간과 남쪽 진입로를 검사한다. 유람선 세 항로를 따라 선체 가장자리가 수면 위에 있고 교량과 떨어져 있는지 확인한다.
- `node tests/riverwalk.cjs`는 로컬 출발점에서 세 다리까지 보행 계산을 가속한다. 카메라를 돌리고 난간으로 달린 뒤 다리별 지도 표식과 사진, 수첩, 앨범을 확인한다. `ONLY=7`은 홍대에서 서강대교까지, `ONLY=8`은 성수에서 잠실대교까지, `ONLY=3`은 남산에서 원효대교까지 검사한다.
- `node tests/bridge-photo.cjs`는 브라우저의 터치 환경에서 홍대부터 서강대교까지 가속 없이 따라 걷는다. 사진을 찍고 새로고침한 뒤 안내 복원과 수첩, 앨범을 확인한다. `BASE_URL`과 `SHOTS`로 주소와 촬영 폴더를 바꿀 수 있다.
- `LANDSCAPE=1 node tests/riverwalk.cjs`는 가로 화면에서 서강대교 진입 시점의 등주와 표지판, 저장 화면을 재현한다. `node tests/landscape-photo.cjs`는 가속 없이 홍대에서 셔터를 누른 뒤 844×390, 667×375, 568×320, 390×844로 화면을 돌려 저장 버튼과 사진이 대화창 안에 들어오는지 확인한다.

## 횡단보도와 승차 지점

같은 Geofabrik 원본에서 지상 횡단보도 보행선과 버스 정류장, 번호가 있는 지하철 출입구를 읽는다. 표시가 없다고 명시된 건널목, 비공개 통로와 너무 짧은 선을 제외한다. 원본은 2026년 12월 28일 판이므로 현재 운영 여부나 출구 폐쇄 여부는 알 수 없다. 실시간 운행 정보는 포함하지 않는다.

- `transit.json`에 횡단보도 선 3,258개와 버스 표지 2,787개, 버스 승강장 418개, 지하철 출구 표지 964개를 담았다. 표지판과 유리 지붕은 보행 폭이 충분한 곳에만 배치한다. 지도의 점은 원래 위치를 쓰고 3D 모델은 도로, 건물, 물, 코스와 겹치지 않도록 최대 6.5m 안에서 옮겼다. 승강장을 놓기 좁은 곳에는 표지판만 세웠다. 신호등과 정류장 노선도는 게임 장식이다.
- 311KiB의 보조 데이터를 실제 거리에서만 로드한다. 데이터가 늦게 도착하면 플레이 중인 블록을 한 프레임에 하나씩 교체한다. 교통 데이터가 없어도 지면과 충돌, 기존 산책 코스를 사용할 수 있다.
- `node tests/transit-net.mjs`는 표지와 승강장의 배치, 12개 코스와의 간격, 경계를 걸치는 횡단보도가 양쪽에서 조회되는지 확인한다. `node tests/transit-load.cjs`는 걸어가는 중 늦게 로드하거나 두 번 끊은 후 다시 입장해 복구를 확인한다.
- `node tests/transit.cjs`는 북촌에서 조이스틱으로 정류장까지 이동해 취소, 성수행 승차, 새로고침 후 승차권을 확인한다. `node tests/transit-ride.cjs`는 잠실과 청계천에서 각각 지하철 표지, 유리 승강장까지 시간 가속 없이 따라 걷는다. 두 테스트 모두 `BASE_URL`과 `SHOTS`를 받는다.
- `MARKS="1157 1310 1595 2193 2207 4130 4707 4715 4805" node tests/west-walk.cjs`는 홍대→광화문 코스에서 이동 거리를 미터로 누적해 그 위치마다 멈춘다. 화면을 그리는 사이에 이동 계산을 추가한다. 노을과 밤을 비교하려면 `MINUTES=1260`을 붙인다.

## 동대문과 동쪽 상점가

동대문디자인플라자의 지상 외벽은 지도 폴리곤을 따릅니다. [서울시의 DDP 건축 소개](https://world.seoul.go.kr/ddp-celebrates-5th-anniversary/)를 참고해 패널 질감과 곡면을 구현했습니다. 지붕 높이, 창문, 조명 패턴과 화단은 게임용으로 디자인했습니다. 창문과 금속 외벽에 별도의 재질을 입혀 밤에 패널 조명만 움직입니다. 긴 쪽이 88m 이상인 건물은 관련 지면 블록이 하나라도 남으면 계속 표시합니다. 건물 충돌은 기존 지상 윤곽을 사용합니다.

- `node tests/east-shops.mjs`는 을지로부터 잠실까지 10개 구간의 진열 품목 13종에 대해 양쪽 창과 너비 범위 양끝을 검사합니다.
- `FROM=5 TO=성수 NORTH=1 MARKS="1940 1970 1990 2000 2010 2025 2040 2055 2070 2085 2100 2120 2140" node tests/west-walk.cjs`는 을지로에서 동대문까지 이동 거리를 쌓으면서 카메라를 마우스로 북쪽으로 돌렸다가 복귀합니다. `FROM=8 TO=잠실 MARKS="40 1185 1320 1350 1390 1414 1450 2330 2788" node tests/west-walk.cjs`는 연무장7길, 아차산로와 자양로의 보행 화면을 저장합니다.
- `FAST_STEPS=14 node tests/design-plaza.cjs`는 로컬에서 DDP의 앞뒤로 걸으며 동일 모델이 한 번만 나타나고 멀어지면 사라지는지 확인합니다. 세로·가로 촬영과 수첩, 앨범, 안내 복원도 검사합니다. `BASE_URL=https://seoul-walk-pink.vercel.app/ node tests/design-plaza.cjs`는 스크립트 수정이나 가속 없이 공개판을 터치로 조작합니다. 이때만 접근 구간의 프레임과 자바스크립트 힙 표본을 성능 참고 자료로 사용합니다.

## 북촌에서 익선동까지

좁은 골목에서는 창가 선반, 돌출 간판, 처마의 방향과 깊이로 카메라가 들어갈 수 있는 거리를 제한합니다. 보행 충돌 영역은 그대로 유지합니다. 따라 걷기를 멈췄을 때는 캐릭터가 가까운 모퉁이를 지나친 것으로 처리하지 않습니다. 기와, 서까래와 수막새는 한 장의 공용 재질을 쓰고 건물 윤곽을 따라 처마를 연결했습니다. 율곡로6길 북향 외벽에 맞춘 가상 병풍은 캔버스에 그린 그림을 네 구간으로 나눠 붙이고 여덟 폭으로 구분했습니다.

실제 지도에서 48m 구역마다 간판을 최대 2,048×2,048 화소의 텍스처에 모읍니다. 세로 간판을 돌려 넣고 작은 메뉴판은 두 장씩 짝을 짓습니다. 구역을 벗어나면 해당 메시와 이미지를 함께 해제합니다. 가로등과 등불의 빛 번짐도 구역별로 묶어 그립니다.

| 모바일 Chromium 31곳의 평균 | 변경 전 9ef99d5 | 변경 후 |
| --- | ---: | ---: |
| 화면을 그릴 때 호출 수 | 214.7 | 127.9 |
| 렌더러가 보유한 텍스처 수 | 187.3 | 61.9 |
| 메모리에 올라온 간판 원본 화소 수 | 6,748,119 | 5,104,537 |

을지로→성수, 홍대→광화문, 북촌→익선동, 성수→잠실 네 코스를 가로 844×390, 배율 1.35로 비교했습니다. 보행 위치 차이는 최대 9cm였고 상점 배치를 마지막으로 조정한 북촌 5곳은 다시 측정했습니다. 율곡로6길은 전시와 진열창 등 표시 면이 12개 늘었고 나머지 30곳의 면 수는 같았습니다. 간판이 적은 강변에서는 여백 때문에 원본 화소 수가 조금 늘기도 합니다. 이 수치는 기기 전체 메모리나 초당 프레임 수를 뜻하지 않습니다.

- `node tests/signatlas.mjs`로 여백과 중첩, 세로 글씨 방향, 중복 재사용, 공방 매대와 이름을 검사합니다.
- `SHOTS=/tmp/after node tests/mobile-render.cjs`로 좌표 지정 없이 네 코스에서 멈춰 촬영하고 렌더러 통계를 기록합니다. 비교 대상은 같은 방식으로 별도 로컬 서버에서 `BASELINE=1 BASE_URL=http://127.0.0.1:8938/ SHOTS=/tmp/before node tests/mobile-render.cjs`를 실행합니다. `FROM=0 PAUSE_TEST=1`을 더하면 90m에서 쉬었다가 93m에서 회전 위치와 시야를 검사합니다.
- `FAST_STEPS=14 node tests/yulgok.cjs`는 로컬에서 전시 직전까지만 이동 계산을 추가합니다. `BASE_URL=https://seoul-walk-pink.vercel.app/ node tests/yulgok.cjs`는 공개판에서 터치로 달리기와 따라 걷기를 선택하고 원래 속도로 걸어 사진, 주변 지도, 수첩, 앨범과 재접속을 확인합니다.

## 뚝섬 우표길

- 숲 우체국 앞에서 뚝섬역까지의 410.14 m 구간은 12-4 타일의 기존 보행선 8개 점을 그대로 쓴다. 정원의 촬영 위치를 사이에 둔 두 짧은 코스만 새 시작점을 쓴다. `stampoffice`는 우체국까지 224.40 m, `stampstation`은 역까지 185.74 m다. 기존 저장의 단계 번호는 그대로다.
- `node tests/stamps.mjs`는 두 경로 연결과 경유 순서, 10 cm 간격 보행 충돌, 시설 배치 표본 2,925곳과 우표 중복·저장 실패 복구를 검사한다. `node tests/waystops.mjs`는 도시 간 90개 방향과 지역 130개 코스의 경유지 171곳을 확인한다. 홍대와 잠실 사이는 양방향 110곳이다.
- `POST=1 node tests/majo-roam.cjs`는 조이스틱으로, `POST=1 PC=1 REVERSE=1 node tests/majo-roam.cjs`는 W 키와 마우스로 반대 방향을 걷는다. 안내를 켜지 않고 게임이 저장한 현재 위치로 보행을 확인한다.
- `node tests/stamp-walk.cjs`는 지도에서 경유지를 선택해 지안과 채림에게 선물을 받고 함께 사진을 찍는다. 정원에서 엽서를 내려받고 산책을 재개해 다음 코스로 넘어간다. `REVERSE=1 PC=1 HOUR=22`를 붙이면 PC 야간 역방향을 검사한다.
- `node tests/stamp-exits.cjs`는 정원에서 좌표가 바뀌지 않고 이어 걷는지, 도착 후 다음 코스를 시작할 수 있는지, 직접 링크도 같은 길을 여는지 확인한다. `REVERSE=1`은 숲 우체국 방향이다.
- `node tests/stamp-press.cjs`는 다섯 화면 크기에서 편집기 잘림, 84자 문구, 세 가지 우표와 서울 소인의 인쇄 결과, 새로고침 후 사진별 우표 복원을 확인한다. 우표 보유 목록은 산책 수첩과 함께 저장하고 촬영 당시 선택은 각 사진과 함께 IndexedDB에 보관한다. 기존 사진도 모은 우표를 골라 엽서로 저장할 수 있다.

## 행당동과 살곶이 물새길

- `reedwalk`는 기존 중랑천 보행선의 0~11번 점을 거꾸로 따라가는 376.05 m 길이다. `campusbank`는 대학가 코스와 이 길이 만나는 10번 점에서 동쪽으로 꺾어 896.98 m를 걷는다. 경로를 합칠 때 성동교 북단까지 15.74 m를 왕복하지 않는다. 각각 `back`을 붙이면 역방향이다. 기존 저장 위치와 점 번호는 유지한다.
- 12-3 타일에 있는 외벽 다섯 면에 상점 27곳을 배치했다. 카페 맞은편 긴 벽에는 판화 세 점을 그렸다. 상호와 종이학 정원은 창작물이다. 종이학의 종이 색과 접힌 면 색은 소원을 바꿀 때만 갱신한다. 새로고침 시 `paperWish`를 읽어 복원한다.
- `node tests/reedpath.mjs`는 새 경로의 연결, 9,051개 보행 지점, 자전거길과 조형물 사이 간격, 양방향 안내를 확인한다. `node tests/campus-camera.mjs`는 필름 벽, 판화, 파라솔의 카메라 판정과 보행 충돌을 구분한다.
- `REEDS=1 PC=1 node tests/majo-roam.cjs`는 W 키와 마우스로, `REEDS=1 REVERSE=1 node tests/majo-roam.cjs`는 터치 조이스틱으로 376 m를 걷는다. 지도에서 읽은 게임 자체의 저장 좌표를 바탕으로 조작한다. `REEDS=1 RAIN=1 node tests/haengwalk.cjs`는 약 897 m를 게임의 따라 걷기로 완주하고 다음 코스로 넘어간다.
- `node tests/reed-photo.cjs`는 지도에서 코스를 골라 정원과 백로 여울에 들른다. `REVERSE=1`은 반대 방향, `DIRECT=1 SNOW=1 WISH=0`은 눈 오는 정원이다. 세로·가로 전환, 앨범 저장, 소원과 위치 복원, 도장 중복 여부를 확인한다.

## 마조로 종이극장

- 12-3 타일의 건물 외벽 22개를 건물 ID와 모서리 좌표로 찾는다. 가게 16곳과 매표소, 극장, 공연 그림은 게임용이다. 노점 뒤 긴 외벽은 위쪽에 포스터를 걸고 노점 옆의 빈 부분에 종이비행 연구실을 만들었다. 조형물과 그림은 해당 구역과 함께 로드하고 해제한다.
- `districts/majopath.js`의 극장 앞 지점은 공방길 28번과 29번 점 사이에 있다. 원래 코스의 저장 인덱스를 유지하고, 극장에서 출발할 때만 이 지점에서 경로를 나눈다. `majoexit`은 역까지 713.38 m, `majohaeng`은 행당동까지 449.17 m다. 게임의 거리 표시는 1 m 단위로 올린다. 각 경로는 별도 도장을 저장한다.
- `districts/majoart.js`의 세 그림을 한 텍스처에 그리고, 태엽이 돌 때 텍스처 좌표만 바꾼다. `majoAct`는 마지막으로 본 장면의 번호다. 저장 실패 시 장면과 수첩을 모두 복원한다.
- `node tests/majo.mjs`는 22개 외벽, 2,782개 보행 지점, 도장과 저장 실패, 두 짧은 코스를 확인한다. `node tests/waystops.mjs`는 열 동네 90개 방향과 지역 코스 130개에서 경유지와 경로 복원을 검사한다.
- `REVERSE=1 HOUR=20 node tests/majo-roam.cjs`는 터치 조이스틱, `PC=1 HOUR=18 node tests/majo-roam.cjs`는 마우스와 W 키로 직접 왕복한다. 좌표를 쓰거나 자동 길 안내를 켜지 않는다. `SMALL=1 EXIT8=1 FINISH=1 node tests/majo-touch.cjs`와 `PC=1 FINISH=1 node tests/majo-touch.cjs`는 2막 및 3막 복원, 사진 저장, 극장 출발, 중간 재접속 후 따라 걷기와 도장을 확인한다. [비교 화면](../shots/seoul/README.md#마조로-종이극장)은 따로 촬영했다.

## 행당 공방길과 필름 골목

- `haengwalk`와 `haengwalkback`은 기존 을지로–성수 구간에서 왕십리역 8번 출구와 행당동 사이 50개 꼭짓점, 1,162.55 m를 양방향으로 사용한다. 두 끝에서 각각 왕십리광장, 성동교 방면으로 이어진다. 횡단보도 네 개를 건너야 하는 시계탑은 광장 코스로 분리하고 공방길의 경유지는 재봉소, 종이별 작업실, 마조로 종이극장, 필름 골목으로 한정한다.
- `districts/haengfilm.js`는 벽화와 앨범의 같은 프레임을 그린다. 인화 원본은 1,440 × 720 px이고 기존 네 기념표 이름과 마지막 프레임 번호는 유지된다. 재생 중에 슬라이더를 조작하거나 시간대를 선택하면 멈춘다.
- `node tests/wangwalk.mjs`에서 기존 경로의 일부와 양방향 일치, 출발지, 종점, 경유 순서와 이어 걷기를 검사한다. `PC=1 node tests/haengwalk.cjs`와 `RAIN=1 REVERSE=1 HOUR=22 node tests/haengwalk.cjs`는 브라우저의 따라 걷기로 양방향을 완주하며 방향마다 20개 지점에서 화면과 프레임 간격을 기록한다.
- `node tests/haengdang-film.cjs`와 `SMALL=1 node tests/haengdang-film.cjs`는 직접 조이스틱으로 인화대에 접근해 일시 정지, 다시 재생, 프레임 선택, 네 장 인화, 기념표와 재접속 복원을 검사한다.
- `node tests/real-labels.cjs`와 `GROUP=west node tests/real-labels.cjs`는 행당동과 왕십리의 지도에서 현재 위치명이 선택한 출발지와 일치하는지 검사한다. 진행 중인 코스가 없을 때는 같은 자리에서 이어지는 코스의 출발지를 사용한다. 이외의 거리에서는 지도와 게임 화면이 같은 동네 이름을 사용한다.

## 왕십리 별빛정원

- `districts/foxpath.js`는 기존 왕십리 건널목의 서쪽 두 횡단보도 또는 동쪽 두 횡단보도에서 광장 대각선 횡단보도로 합류한다. 11-3 타일의 도로 식별자 8322와 8308에서 건널목과 정원 앞 보행선을 가져왔다. 별여우와 역 입구 조형물은 게임 속 창작물이다.
- `foxwalk`, `foxeight`와 각 역방향은 세 횡단보도와 두 보행섬을 지난다. 기존 코스의 경유지를 고르면 보행섬에서 기존 걸음과 목적지를 보존하고 짧은 구간으로 전환한다. 주변 지도에서 정원을 바로 선택해도 가장 가까운 보행선에서 출발한다. 건널목 도중 저장했을 때는 이미 지난 꼭짓점을 제외한다.
- `districts/foxgarden.js`의 회전하는 별과 여우는 광장과 함께 로드하고 해제한다. 시계탑 쪽에서 초승달이 늦게 나타나지 않도록 정원 한 구역만 미리 요청한다. `foxphoto.js`에서 움직인 인물은 촬영이 끝나면 원래 위치로 돌아온다. 세 색의 수집 여부와 마지막 색을 각각 `foxStars`, `foxLight`에 저장한다.
- `node tests/fox.mjs`는 지도 자료, 전체 건널목, 양방향 경유, 중간 위치 복원, 중복 도장 방지와 저장 실패 시 복구를 검사한다. `tests/waystops.mjs`는 도시 간 90가지 방향과 지역 코스 130개를 별도 검사한다.
- `node tests/fox-roam.cjs`와 `REVERSE=1 SNOW=1 HOUR=22 node tests/fox-roam.cjs`는 Chromium에서 조이스틱으로 두 코스를 잇는다. 지도에서 좌표를 읽고 화면을 돌리며, 좌표를 쓰거나 따라 걷기를 켜지 않는다. 프레임 표본에는 지도와 카메라를 여는 시간도 포함한다.
- `node tests/fox-guide.cjs`는 게임의 따라 걷기와 저장 복원을 검사한다. `DETOUR=1`은 코스 경유, `PICKER=1`은 주변 지도 경로, `REVERSE=1`은 반대편 출발이다. `node tests/fox-lights.cjs`는 별, 인물 전환, 촬영, 앨범, 새로고침을 확인하며 `SMALL=1`로 320 × 568과 568 × 320을 검사한다.

## 왕십리 눈꽃열차

- `globewalk`와 `globewalkback`은 기존 `platform`의 신당 입구에서 왕십리 시계탑까지 1,607.03 m를 양방향으로 따라간다. 신당에서는 `ribbonwalkback`, 시계탑에서는 `wangwalk`로 이어진다. 실제 서울 지도에서 을지로 권역을 선택하면 두 방향이 보인다.
- `glasswalk.js`는 여섯 점포를 저장된 건물 번호와 외벽 시작점, 칸 번호로 찾는다. `glassfront.js`는 직선 외벽 다섯 곳의 32칸에 서로 다른 야경과 진열품을 배치한다. 그중 두 칸과 기존 상가 네 칸에 공방을 설치한다. 달고추 분식과 시계탑 사이 정차 지점의 최대 간격은 약 220 m다. 건물 배치와 보행선은 기존 지도에서 가져왔고 공방, 인물과 벽화는 창작했다.
- `realLast.glassTour`는 자동 정차 선택이다. `glassTrain`은 수첩에 저장하는 여섯 장식으로 순서대로 나무, 하늘, 열차, 역, 친구, 내리는 빛이다. 선택 전은 null이며 0과 1로 두 가지 장식을 구분한다. 가게 옆으로 접근해 대화할 때도 가게 이름과 좌표가 일치하면 해당 정차를 마치고 다음 목적지를 안내한다. 미리보기는 저장하지 않는다. 저장 실패 시 기존 장식과 도장을 유지한다.
- `glassstudio.js`는 기존 Three.js 렌더러로 별도 장면을 그린다. 완성한 뒤 현재 각도의 스노볼과 지명을 1080 × 1222 JPEG로 여행 앨범에 담는다. 같은 장소에서 다시 선택해도 기존 사진은 유지된다.
- `node tests/glass.mjs`는 16,142개 보행 위치, 3,066개 출입·시야 위치, 양쪽 연결과 장식 64가지의 저장을 검사한다. `tests/glass.cjs`는 게임 내 따라 걷기와 중간 재접속, 앨범, 수첩을 확인한다. 반대쪽은 `REVERSE=1 ALT=1`, 직접 진입은 `DIRECT=1`, 자동 정차 해제 복구는 `MANUAL=1`로 실행한다.
- `tests/glass-roam.cjs`와 `EAST=1 node tests/glass-roam.cjs`는 첫 세 공방과 뒤 세 공방을 각각 터치 조이스틱으로 돈다. `FULL=1 node tests/glass-roam.cjs`는 실제 서울 지도에서 출발해 여섯 가게의 정차 기록, 다음 목적지와 종점의 연결 코스를 확인한다. `REVERSE=1`을 더하면 반대로 걷는다. 지도에서 저장 위치를 읽어 방향을 조정하며 좌표를 바꾸지 않는다. `tests/glass-pc.cjs`는 키보드 이동, 화면 전환, 취소와 재선택을 확인한다. `tests/glass-compact.cjs`는 화면 크기 8종, 작은 가로 화면의 줌 조작, 미리보기 35회 취소 뒤 저장 복원을 확인한다. 브라우저 검사는 Playwright Chromium을 사용하며 `BASE_URL` 기본값은 `http://127.0.0.1:8945/`이다. 실기기 프레임 측정은 별도로 필요하다.

## 신촌 인형 산책과 세 구간 이어 걷기

- 홍대부터 이대까지 기존 7 → 1 본선의 좌표를 그대로 사용한다. `westtoy` 952 m, `charmwalk` 803 m, `easttoy` 757 m를 각자 양방향으로 열 수 있다. 반대 방향은 주소 끝에 `back`을 붙인다. 중간에 합류해도 걸은 구간만 완주로 기록한다. `charmwalk`에서 지도 경유지를 직접 고르거나 해제하면 재접속 후에도 그 선택이 유지된다.
- `districts/companionwalk.js`는 건물 번호와 실제 외벽의 점포 위치를 구분한다. `charmfront.js`는 기존 점포 다섯 곳에 진열창과 움직이는 간판을 붙인다. 동교동 별고래에서 오월서림까지 약 746 m였던 경유지 간격은 124, 72, 97, 170, 130, 153 m로 나뉜다. 본선에 투영한 거리이며 가게 입구까지의 왕복은 제외했다.
- `plush.js`의 같은 모형을 진열창, 손, 가방과 한복에 쓴다. 상자는 기존 렌더러로 그린 작은 이미지만 캐시한다. 수첩의 소장품과 착용 인형은 함께 저장하고 실패 시 둘 다 되돌린다. 다섯 가게에서 하나씩 모으면 도장을 한 번만 준다. [신촌 인형 산책 사진](../shots/seoul/README.md#신촌-인형-산책)
- `node tests/charms.mjs`로 보행선 표본 25,299개, 가게와 카메라 표본 2,555개, 첫 선택 32가지와 추가 수집, 복원과 저장 실패를 확인한다. `node tests/waystops.mjs`로 전체 경유지 순서를 검사한다.
- `HOUR=18 node tests/charms.cjs`와 `REVERSE=1 ALT=1 HOUR=20 SNOW=1 node tests/charms.cjs`는 양방향으로 두 곳을 들른 뒤 이어 걷기, 다음 세 가게 사진, 코스 연결, 인형 교체와 보관, 앨범 복원을 확인한다. `DIRECT=1`은 다섯 가게 바로 가기, `MANUAL=1`은 자동 경유 해제를 확인한다. `node tests/charm-links.cjs`와 `REVERSE=1 node tests/charm-links.cjs`는 지도에서 각각 홍대와 이대를 골라 달리기와 따라 걷기로 첫 구간을 지나 인형 가게까지 간다.
- `node tests/charm-roam.cjs`는 레코드 가게에서 만화방을 지나 기타 가게까지 약 180 m를 안내 없이 조이스틱과 화면 드래그로 이동한다. 가방과 포옹 사진을 찍은 뒤 원래 좌표와 각도, 앨범, 브라우저 프레임 간격과 JS 힙 표본을 확인한다. `HANBOK=1 SHORT=1`은 별도 브라우저의 초기 복장만 한복으로 지정해 두 구도를 확인한다. 모두 물리 기기가 아닌 Chromium 모바일 에뮬레이션이다. 공개판은 `BASE_URL=https://seoul-walk-pink.vercel.app/`을 앞에 붙인다.
- `node tests/charm-camera.cjs`는 PC에서 W·M·E 키로 다섯 가게를 방문해 열 가지 인형과 도장 하나를 확인한다. 각 가게는 바로 가기로 연다. 스페이스바 촬영과 앨범 저장, 두 구도에서 각각 시점을 돌리다 페이지를 떠난 뒤 지도에서 이어 걷기를 검사한다. `INTERRUPT=1 node tests/charm-roam.cjs`는 세로 화면에서 터치로 같은 복원 동작을 검사한다. 카메라를 켜기 직전의 걷기 방향은 촬영 도중 자동 저장이나 페이지 종료로 덮어쓰지 않는다.

## 카메라 앞의 은행잎과 눈송이

- `climate.js`에서 카메라 좌표계의 깊이를 사용한다. 가까운 입자의 불투명도에 `smoothstep(0.92, 2.75, -mvPosition.z)`를 곱한다. 먼 곳의 색과 크기, 입자 개수, 다리 아래 비를 가리는 판정은 그대로다.
- `node tests/weather-lens.cjs`는 별도 WebGL 화면에서 꽃잎과 은행잎이 공유하는 재질, 눈, 비를 깊이 9곳에서 그린다. 세 거리에서 원래 재질과 최댓값이 같은지, 실내에서 숨는지 확인한다. `node tests/weather-portrait.cjs`는 브라우저 테스트 응답에서만 입자 위치를 고정해 [같은 구도의 얼굴 사진](../shots/seoul/README.md#가을과-겨울의-인물-사진)을 촬영한다.

## 을지로에서 필동까지 보리의 첫 배달

- 기존 5 → 3 본선의 첫 58개 지점과 1,513.2 m의 보행선을 그대로 쓴다. `districts/pildong.js`가 실제 건물 외벽 29면을 따라 가상의 점포 65곳을 배치한다. 여섯 경유지를 추가해 하늘 타자기부터 다람쥐 숲까지 1,436 m였던 상호작용 간격을 최대 423 m로 줄였다. `boristreet.js`는 진열창, 날갯짓하는 간판, 편지등 12줄을 주변 셀과 함께 생성한다.
- `pildong`과 `pildongback`을 새로 시작하면 진행 방향에 맞춰 여섯 상점을 안내한다. 지도에서 직접 경유지를 고르거나 해제하면 선택을 기억한다. 이전 저장의 수동 경유지는 유지한다. `diary.bori`는 방문 순서와 무관하게 장면별 선택을 보관한다. `boriclub.js`는 확인할 때만 선택을 저장하고, `boriprint.js`는 같은 그림을 진열창과 기념 카드, 인쇄용 페이지에 그린다.
- `node tests/pildong.mjs`로 실제 외벽 좌표, 보행·카메라 표본 3,066개, 양방향 경유 순서, 64개 조합과 부분 저장을 검사한다. `node tests/pildong-print.cjs`는 키보드 이동과 대화 취소·수정, 1,380 × 1,824 JPEG 64종의 구별 여부를 확인한다.
- `HOUR=20 SNOW=1 node tests/pildong.cjs`와 `REVERSE=1 ALT=1 HOUR=18 node tests/pildong.cjs`는 Chromium 모바일 에뮬레이션에서 속도 변경 없이 게임의 달리기와 따라 걷기를 쓴다. 세 번째 가게 뒤 이어 걷기, 가로·세로 촬영, 완주 후 수첩과 앨범 복원까지 검사한다. `DIRECT=1`은 여섯 개별 링크, `MANUAL=1`은 자동 경유 해제를 검사한다.
- `node tests/pildong-roam.cjs`는 들꽃집 앞에서 만화책방까지 약 280 m를 조이스틱과 시점 드래그로 이동하고, 다시 열어 두 장면이 남았는지 확인한다. 이동 거리와 브라우저 프레임 간격, JS 힙 표본을 기록한다. [거리와 그림책 비교](../shots/seoul/README.md#필동-산책--보리의-첫-배달)

## 성수에서 건대입구까지 아차산로의 네 가게

- `districts/seabays.js`에서 기존 건물 네 채의 앞면을 따라 가게 위치와 각도를 정했다. 기존 보행선과 저장 단계는 유지했다. 수제화 거리의 세 가게는 `shoestreet.js`에서, 과자점은 `platformshops.js`에서 그린다. 같은 벽에 상점을 두 번 올리지 않는다.
- `districts/seasigns.js`에서 간판, 진열창, 손에 든 기념품에 같은 모형을 쓴다. 간판은 해당 셀과 함께, 손의 모형은 촬영이 끝날 때 해제된다. 상점마다 한 종류만 수첩에 담아도 도장에 반영한다.
- `node tests/seabays.mjs`는 원본 외벽, 보행과 촬영 위치 2,064곳, 기념품 조합 16가지와 경유지 간격을 확인한다. 본선에서 가게를 지날 때마다 다음 지점까지 228, 118, 139, 245, 161 m가 걸린다.
- `SEA=1 node tests/station-shops.cjs`는 성수역에서 지도 안내를 따라 네 가게를 방문한다. `REVERSE=1 ALT=1`을 더하면 건대입구에서 반대 방향으로 다른 상품을 고른다. `DIRECT=1`은 가게별 링크로 입장한다. 가로와 세로 사진, 확대 촬영, 앨범 저장, 새로고침 뒤 도장을 확인한다.
- `SEA=1 node tests/station-roam.cjs`는 가오리 화랑 링크에서 시작해 조이스틱과 카메라 드래그로 횡단보도를 지나 과자점까지 걷는다. 안내나 좌표 변경을 쓰지 않는다. [전후 사진](../shots/seoul/README.md#아차산로-밤바다-네-친구)은 별도로 촬영했다.

## 성수역에서 자양로와 잠실대교까지

- `districts/eastlinks.js`는 기존 OSM 성수–잠실 보행선에서 성수 공방길–성수역 227.89 m, 자양로 북쪽–남쪽 423.52 m, 자양로 남쪽–잠실대교 남단 1,743.30 m를 양방향으로 나눈다. 자양로라는 이름을 공유하는 두 도착점은 원본 점열의 43번과 49번이다. 일감호 쪽에서 하늘 수족관 끝까지는 마실길을 걸어서 연결한다.
- `node tests/eastlinks.mjs`는 모형기차길, 하늘 수족관, 나루길, 송파대로, 석촌호수 구간을 연결한 점열이 6.31 km 본선과 일치하는지 비교한다. 보행선 63,293곳에서 약 10 cm 간격으로 충돌을 검사하고, 건물 다섯 면에 붙인 상점 26곳의 이름, 상인 세 명의 위치와 진입선, 성수역 남쪽 19번 칸의 전시 위치를 확인한다. 일감호를 들르는 기존 코스도 유지한다.
- `ONLY=stationwalk,stationwalkback,jayanglink,jayanglinkback,naruspan,naruspanback node tests/forest-bank.cjs`는 저장한 위치에서 이어 걷고, 조이스틱 또는 `PC=1`의 W 키로 따라 걷기를 멈췄다가 재개해 도착 도장과 다음 코스를 검사한다. `STATION=1 node tests/forest-night.cjs`는 지점 15곳에서 화면 갱신 간격과 자바스크립트 힙을 기록한다.
- `node tests/station-roam.cjs`는 따라 걷기를 사용하지 않는다. 브라우저 터치로 조이스틱과 시점을 조작하며 지도에서 갱신한 저장 위치를 읽는다. `node tests/station-shops.cjs`는 경유지와 기념사진, 확대, 복귀, 수첩을 확인한다. `ALT=1 SNOW=1`로 다른 세 기념품과 눈 오는 풍경을 검사한다.
- `node tests/littleline.cjs`는 지도 진입부터 세 가지 행선지, 앨범, 도장, 새로고침, 자양로 방면 이어 걷기까지 확인한다. `DIRECT=1`은 전시 앞에서 시작한다. [거리 전후와 기념사진](../shots/seoul/README.md#성수역-작은-기차)의 촬영 방법을 구분해 두었다.

## 광화문에서 청계광장까지

- `districts/creekpath.js`는 광화문–청계천의 원래 점열에서 청계광장 지점 `[6854.2, 2292]`을 공유한다. `wordwalk`와 `lanterns`를 합치면 원래 점열과 같다. 광화문에서 출발하는 낱말길의 기본 경유지는 해치와 달빛배다. 사용자가 직접 경유지를 바꾸면 `wordTour: false`를 저장한다.
- `districts/wordwalk.js`와 `wordmarket.js`는 행사장 배치와 이전 저장 위치의 보정을 담당한다. `wordart.js`는 광장의 책과 배, 건물 233400의 서쪽 벽에 걸린 일곱 폭을 그린다. `wordphoto.js`는 책과 돛의 글씨를 같은 브라우저에 보관하고 촬영이 끝나면 보행 위치와 시선을 복원한다. 실제 지도 위의 가상 행사다.
- `node tests/wordwalk.mjs`는 734.115 m 구간의 충돌과 기념품, 홍대–잠실 15개 구간의 이음새를 양방향으로 검사한다. 경유지 선택은 `node tests/word-fair.cjs`, 따라 걷기를 끈 상태의 터치 이동은 `node tests/word-roam.cjs`, 역방향 노점은 `node tests/word-carts.cjs`에서 확인할 수 있다. 세 검사에 각각 `ALT=1`을 주면 다른 기념품을 고른다.
- `node tests/wordwalk.cjs`는 지도부터 앨범과 등불길 진입까지 검사한다. `WORD=1 node tests/forest-night.cjs`는 역방향에서 남은 거리별 프레임과 자바스크립트 힙을 기록한다. 로컬 Chromium 휴대폰 에뮬레이션 한 차례에서 21개 구간 평균이 각각 59~60 fps, 프레임 간격 95백분위가 17 ms, 힙 사용량이 36~64 MiB였다. 이 수치는 약 66초의 단일 통과 결과다.

## 청계천 건넘길과 소원등

기존 지도는 도로의 `bridge`만 남겨 `ford=stepping_stones`로 표시된 길이 물에서 끊어졌다. `tools/stream.py`는 동일한 OpenStreetMap 추출본의 두 끝점을 10cm 단위로 맞추고 원본 길 번호와 다리 이름, 표면 정보를 보존한다. 징검다리 9곳과 광통교·장통교·수표교·새벽다리·나래교를 원래 길에 연결한다. [서울시설공단의 청계천 다리 안내](https://www.sisul.or.kr/open_content/cheonggye/intro/sculpture.jsp)에서 다리 이름과 순서를 대조했다. 한지등과 가게, 다리 장식은 게임 연출이고 실제 방문을 위한 길 안내 자료로 사용할 수 없다.

- 징검다리는 보행 중심선 양쪽 58cm까지만 물 위에서 걸을 수 있다. 시각적인 돌 틈은 걸음으로 넘어가며 점프할 필요가 없다. 보행교 난간은 물을 가로지르는 구간에만 붙여 산책로와 만나는 곳을 열어 둔다.
- 소원등은 가장 최근 한 개만 움직인다. 소원 문장은 이 브라우저의 산책 수첩에만 보관하며 사진이나 공유 주소에 포함하지 않는다. 수첩에서 한 건씩 삭제할 수 있다.
- `node tests/stream-crossings.mjs`는 건넘길 14곳의 양끝과 중심선 5,289점, 돌 158개, 물에 들어가지 못해야 하는 4,372점 및 등불 배치 간격을 검사한다.
- `node tests/stepping-stones.cjs`는 청계천 출발점에서 조이스틱으로 징검다리를 건너 재접속한 뒤 건너편 좌표와 주변 지도를 확인한다. `node tests/stream-wish.cjs`는 소원 작성, 색상, 사진과 앨범, 수첩 복원, 개별 삭제와 보행 재개를 검사한다. 두 테스트 모두 게임 코드를 바꾸지 않으며 `BASE_URL`에 공개 주소를 지정할 수 있다.

## 남산 순환로와 정상

같은 Geofabrik 원본에서 지물 태그를 대조했다. [팔각정](https://www.openstreetmap.org/way/1555991263), [봉수대](https://www.openstreetmap.org/way/378371654), [격자형 송신탑](https://www.openstreetmap.org/way/238866254)은 기존 건물 고리와 결합한다. [자물쇠 매장](https://www.openstreetmap.org/way/1554015589)의 유리 진열장과 [한양도성 순성길 사진인증점](https://www.openstreetmap.org/node/14153076930)의 좌표도 원본에서 확인했다. 실제 고도는 적용하지 않았다. 기와, 성곽의 돌 쌓기, 꽃과 반딧불, 야간 조명과 가게 외관은 게임 연출이다.

- Blender 4.5에서 `blender --background --factory-startup --python blender/palgakjeong.py`로 편집용 원본과 웹 모델을 다시 만들 수 있다. 부재의 면 법선은 로더가 셰이더에서 계산한다. 팔각정이 포함된 구역에서만 736,608바이트의 GLB를 요청하고 이후 방문 시 원본을 재사용한다.
- `node tests/summit.mjs`는 지도에 연결한 세 지물과 Blender 모델 크기, 사진 지점 접근로 440점을 확인한다. `node tests/namsan.cjs`는 휴대폰 브라우저를 에뮬레이션해 시간 변경, 조이스틱과 카메라 회전, 두 장소의 사진 촬영, 주변 지도, 재접속, 수첩과 앨범, 원래 월드 복귀를 검사한다. 공개판도 `BASE_URL`로 지정할 수 있다.
- `NAMSAN=1 node tests/mobile-render.cjs`는 을지로에서 남산 방향 33곳과 남산에서 한강 방향 8곳을 촬영하고 캐릭터의 가슴과 얼굴 앞을 가린 물체가 있는지 검사한다. `MOBILE=1 COURSES='5-3 3-6' FAST_STEPS=15 node tests/streets.cjs`는 두 코스 4,770m와 8,543m의 도착까지 검사한다. 두 검사는 로컬에서 이동 계산을 가속한다.

## 원효대교 물고기길과 여섯 구간

`districts/wonhyo.js`는 남산–한강 원본 보행선 304개 점 중 일곱 지점을 경계로 쓴다. 원래의 점과 저장 단계는 그대로 둔다. 폭 2.4 m인 원효대교 보도의 직선 부분에서 보행 방향과 수직인 강 쪽이 양수다. 전시의 카메라가 켜진 동안에만 인물 앞 차도 쪽 난간을 숨긴다. 양쪽의 난간 충돌과 강물 판정은 그대로 유지한다. `districts/yongsanwalk.js`에서 아홉 상가의 실제 게임 내 전면 좌표와 기존 노점 세 곳을 방문지로 연결한다. [여섯 구간과 제작 전후 사진](../shots/seoul/README.md#남산에서-여의도까지)을 참고한다.

- `node tests/wonhyo.mjs`는 본선과 왕복 경로의 점열, 각 구간의 경유지와 연결점, 보행선 85,962개 표본, 난간 22,132개 표본, 열두 상점 접근과 기념품 중복을 확인한다.
- `ONLY=namsanwalk,huamwalk,hyochangwalk,pixelwalk,wonhyowalk,yeouiwalk node tests/forest-bank.cjs`는 지도를 이용한 복원, 따라 걷기 해제와 재개, 도장 및 다음 코스 선택을 확인한다. 역방향은 각 키 끝에 `back`을 붙인다. `PC=1`은 키보드와 마우스를 쓴다.
- `node tests/wonhyo-roam.cjs`는 좌표를 바꾸거나 따라 걷기를 켜지 않고 터치 조이스틱과 시점 드래그로 북단에서 1,108 m를 이동한다. 정차할 때 지도를 열어 갱신된 저장값을 읽고 두 전시에서 셔터를 누른다. `WONHYO=1 node tests/forest-night.cjs`는 별도로 일반 속도에서 화면 갱신 간격과 JS 힙을 측정한다.
- `SNOW=1 node tests/koi.cjs`는 지도 경유지로 두 잉어를 선택해 색상 변경, 세로·가로 사진, 인물 숨김, 도장과 저장 복원, 강변 진입을 확인한다. `BOOK=2 node tests/yongsan-shops.cjs`는 전자 골목, `BOOK=3`은 여의도 장터를 걷는다. `DIRECT=1 ALT=1`을 쓰면 각 가게의 바로 가기에서 두 번째 상품을 검증한다.

## 남산에서 한강으로 내려가는 용산 구간

[생성 도구](yongsan.py)가 남산에서 한강으로 가는 코스 양옆 62m 안의 OSM 점 95개에서 좌표와 가게 종류만 남긴다. [파생 데이터](../site/dist/districts/yongsan-data.js)에는 ODbL 1.0이 적용된다. 상호, 진열품과 외관은 창작했다. 원본 건물은 그대로 두고 도로 폭, 횡단보도, 승강장, 공원, 물과 기존 건물에 겹치지 않는 빈 땅에 게임용 상가 477채를 배치했다. 주변 지도에서 붉은 건물로 구별한다.

남영역 철길은 OSM 선로 교량 380059561, 380059558, 380059556, 380059533, 380059540, 380059541과 출입구 3404991268을 기준으로 만들었다. 교량 높이, 연결부, 전동차 운행 시각은 게임 연출이다. 실제 출입구의 위치와 게임 안 승차 버튼을 표시하는 위치를 따로 관리한다.

- `node tests/yongsan.mjs`로 상가 모서리와 출입구, 진열품, 동네별 구색, 코스 겹침과 지하철 출구 중복을 검사한다.
- `node tests/yongsan.cjs`는 지도의 자유 산책 네 곳을 키보드로 걷고 남영역에서 한강행 승차권을 받는다. 완주 도장이 생기지 않는지도 확인한다.
- `node tests/namyeong.cjs`는 모바일 터치로 전동차 사진을 찍고 재접속 뒤 수첩, 앨범, 원래 산책으로 복귀를 확인한다.
- `MOBILE=1 FAST_STEPS=15 COURSES=3-6 node tests/streets.cjs`는 로컬에서 보행 계산을 가속해 8,550m 전체 코스를 검사한다. 실제 소요 시간이나 성능 측정에는 사용하지 않는다.

### 남영역의 두 교차로와 빵열차

[남영역 보행선](namyeong.py)은 한강대로의 두 보행로를 OSM 그래프와 대조한다. 한강대로 횡단보도의 차로 중심에서 양쪽 보도까지 연장한 부분과 철길 서쪽 청파로 건널목은 게임용이다. 원래의 도로와 건물, 횡단보도 원본은 바꾸지 않는다. 기존 가게가 밀리지 않도록 시장 배치는 원래 도로 중심선을 쓴다. 을지로3가역 3번 출구는 보행선과 비교할 때 지면에 닿는 기둥을 쓰고, 건물·차도와 비교할 때는 표지 전체를 쓴다.

- `node tests/namwalk.mjs`는 방향별 보행, 장거리 여정, 저장 위치 변환, 두 횡단보도의 연장과 출입구 보존, 역까지 이어지는 길과 승차권 도장을 확인한다. 차량 간격은 평행에 가까운 방향의 장식용 차량 중심과 안내선 사이의 거리다. 수직으로 교차하는 차량은 이 통계에 들어가지 않는다.
- `NAM=1 node tests/cloth-restore.cjs`는 새 브라우저에 이전 보행로의 저장값 여섯 개를 주입한다. 보행 실험과 분리한 호환성 검사다.
- `node tests/breadtrain.cjs`는 빵 두 가지를 고르고 세 번째 선택을 취소한다. 역까지 걸어가는 중간에 지도를 다시 열어 이어 걷고, 철길에서 두 번 촬영하고, 재접속 뒤 수첩에서 PNG를 내려받는다. `SNOW=1`은 눈, `PC=1`은 데스크톱, `WALK=1`은 남산에서 출발해 한강 방면 코스의 두 곳을 경유한다. `DIRECT=1`은 두 장소에 각각 입장해 역 앞에서 직접 조작한다.
- `PAIR=3-6 node tests/touch-turns.cjs`는 코스 좌표 목록을 보고 화면 회전과 가상 조이스틱 입력을 보낸다. 일반 저장 위치로 다음 회전을 계산한다. 따라 걷기나 시간 가속, 캐릭터 좌표 할당은 쓰지 않는다.
- `node tests/module-load.cjs`는 의존 모듈 하나를 차단하고, 다른 회차에는 필요한 내보내기가 없는 파일을 돌려준다. 두 경우 모두 다시 불러온 뒤 같은 장소와 저장한 표가 남는지 검사한다.

## 잠실대교에서 송파나루길까지

- OSM 건물 914963586의 위치, 높이 555m, 123층 정보와 타일 17-8의 충돌 윤곽을 사용했다. 상층부 곡률, 벌어진 두 날개와 야간 창문은 게임 연출이다. Blender 4.5에서 `blender -b --python blender/jamsil.py`를 실행하면 [편집 원본](../blender/jamsil.blend)과 [게임 메시](../site/dist/assets/jamsil.glb)를 다시 만든다. 멀리 보이는 탑만 깊잇값을 조정해 휴대폰의 원거리 절단면을 유지한다.
- [송파대로 배치 도구](songpa.py)는 포장된 도로와 보행로, 물, 기존 건물, 공원, 정류장과 횡단보도에서 떨어진 곳에 게임 상가 87채를 배치한다. [파생 좌표](../site/dist/districts/songpa-data.js)는 ODbL 1.0으로 제공한다. 잠실역 사거리의 교통섬은 522900253과 522900257, 붉은 자전거길은 544143972에서 가져왔다. 안내판과 분수는 창작 시설이다.
- `node tests/seokchon.mjs`는 세 상인에게 다가갈 수 있는지, 설치물이 서호 안에 있는지, 모델과 지도 높이가 맞는지 확인한다. 전체 보행망 검사에도 용산·송파 상가를 포함한다.
- `node tests/seokchon.cjs`로 석촌호수부터 전망길까지 터치로 걸으며 분수 색, 사진 두 장, 새로고침과 앨범을 확인한다. `node tests/songpa.cjs`는 키보드로 노을 사진관과 잠실역 사거리, 잠실대교와 전망길을 확인한다.

## 홍대 레드로드와 이대·북아현

- OSM의 [레드로드 지점](https://www.openstreetmap.org/node/11014563992)과 와우산로35길에 인접한 보행로 고리 안에 무대와 여섯 매대를 놓았다. 무대, 그림, 음반과 책은 게임용 창작물이다. 사용자가 재생을 눌러야 기존 오리지널 연주가 시작되고, 멀어지거나 장면을 떠나면 연주가 멈춘다.
- `redplots.js`의 기존 여섯 매대 앞에 `redfair.js`가 안내 지점을 놓는다. `fairwalls.js`는 OSM 건물 변 일곱 곳에 여섯 그림과 수집판을 붙인다. 도장 색이 바뀌면 플레이어 수첩과 골목 수집판이 함께 바뀐다. 상인, 진열품, 행사와 벽화는 게임용 창작물이다.
- `node tests/wausan.mjs`는 기존 진열창과 새 그림의 중복, 건물 변 위치, 도보 접근과 도장 입력을 확인한다. `RED=1 PAIR=7-9 node tests/touch-turns.cjs`는 지도에서 홍대와 잠실을 고른 뒤 조이스틱과 시야 드래그로 레드로드 너머 신촌로4길까지 23개 경유점을 지난다. 방향을 꺾을 때마다 지도를 열어 저장된 위치를 확인한다.
- `node tests/redfair.cjs`는 자유 산책에서 여섯 가게를 차례로 따라 걷고, 도장 색 변경, 상인과 기념사진, 세 번째 도장 뒤 재접속, PNG 저장과 수첩을 검사한다. `WALK=1 PC=1 NIGHT=1`을 붙이면 비 오는 밤에 홍대 → 신촌 코스로 출발해 여섯 곳을 경유한 뒤 본 코스에 복귀한다.
- `railgarden.js`는 신촌로4길(10603)과 경의선 숲길(46051)의 교차부에 게임용 문과 꽃기차, 과일청 노점을 배치한다. 매대 두 곳의 용도를 구분하고 과일청은 원래 지점에서 북쪽으로 40 cm 옮겼다. 기존 저장 위치가 새 구조물 안에 있을 때만 인접한 보행선으로 옮긴다.
- `node tests/railgarden.mjs`는 분할 로딩에 쓰는 경계와 물체 5개의 충돌 범위를 그대로 만들고 2,205개 지점에서 도로와의 간격과 저장 위치 복원을 확인한다. `node tests/railgarden.cjs`는 모바일 가로·세로 화면에서 두 매대를 왕복하고 재접속 뒤 사진을 확인한다. `PC=1 NIGHT=1`로 눈 내리는 밤을 검사한다.
- [배치 도구](ahyeon.py)는 홍대에서 광화문으로 가는 도중 이화여대8길, 북아현로11길과 14길 주변의 빈 구간에 가상 주택과 상점 184채를 배치한다. [좌표](../site/dist/districts/ahyeon-data.js)는 ODbL 1.0이다. 타일의 실측 건물과 분리하고, 고정 지물과 교통 시설을 비운 뒤 블록이 로드될 때 충돌과 진열을 더한다.
- `node tests/ahyeon.mjs`에서 새 출발점 세 곳, 상점 모서리와 문 앞, 상인 두 명까지의 거리, 광장 경계와 이전 저장 위치를 검사한다. `node tests/ahyeon.cjs`는 키보드로 상인에게 다가가서 기념품을 받고 같이 사진을 찍는다. `node tests/redroad.cjs`는 터치로 연주 재생과 정지, 사진 확대, 수첩과 앨범 복원을 확인한다. 두 브라우저 검사 모두 `BASE_URL`로 공개판을 지정할 수 있다.

## 뚝섬에서 구의까지

- [2호선 추출 도구](line2.py)는 OSM 선로 1458437482·625534094와 역순으로 읽은 625534096·1458437483·625534097을 양방향으로 연결한다. 역 중심 네 곳을 선로에 투영하고 양 끝에 236m씩 여유를 둔다. [가공한 좌표](../site/dist/districts/line2-data.js)에도 ODbL 1.0이 적용된다.
- 기존 타일의 역사 외곽과 지하철 출입구를 대조한다. 교각 174개는 보행로와 횡단보도, 건물, 물, 정류장 및 안내 코스를 피해 배치했다. 역의 상세 디자인, 교각 위치, 차량과 배차는 게임용이다. 이동 중에는 마지막 하차 위치나 출발 위치를 보존하고 도착역 보도가 준비된 뒤에 승차권을 기록한다.
- `node tests/line2.mjs`는 역사 4곳, 입구 16곳, 교각 충돌과 양방향 선로를 1m 간격으로 검사한다. `node tests/line2.cjs`는 터치 승차, 시점, 앨범과 저장 복원을 확인한다. `OFFLINE_ARRIVAL=1 node tests/line2.cjs`는 도착 타일 요청을 차단해 복귀 동작을 검사한다. 같은 명령의 환경 변수를 `OFFLINE_ARRIVAL=recover`로 설정하면 통신이 복원된 뒤 자동 하차하는지 확인한다. `node tests/viaduct.cjs`는 키보드로 역과 촬영 지점을 찾아간다. 브라우저 검사는 Playwright와 Chromium을 사용하며 `BASE_URL`로 공개 주소를 지정할 수 있다.

## 홍대에서 서강대교를 건너 여의도로

- [배치 도구](mapo.py)는 홍대–한강 보행 경로와 [OSM 물빛무대 위치](https://www.openstreetmap.org/node/2669689424)를 사용한다. [위치 데이터](../site/dist/districts/mapo-data.js)는 ODbL 1.0으로 배포한다. 서울시의 [물빛무대 소개](https://hangang.seoul.go.kr/www/contents/801.do?mid=523)를 참고해 강을 향한 곡면과 조명을 디자인했다. 불꽃의 모양과 주기, 매대와 가게 상호는 게임용이다.
- 기존 건물·보행로·공원·물과 교통 시설을 피해 지상 상가 63채를 놓았다. 잔디에는 공원 안에 들어가는 자리 45곳을 골라 푸드트럭과 돗자리, 그늘막을 배치했다. 야시장 가구는 건물과 구분하며 회전된 면에 맞춰 충돌과 저장 복귀 위치를 계산한다.
- `node tests/mapo.mjs`로 가게 출입구, 노점, 이전 저장 위치, 강변과 출발점 여섯 곳을 검사한다. `node tests/mapo.cjs`는 키보드로 상인 네 명을 찾아가 기념품을 받고 서강대교까지 확인한다. `node tests/mulbit.cjs`는 터치로 무대와 야시장에 접근해 불꽃 세 종류와 기념사진을 저장하고, 새로 접속해 앨범과 불꽃 선택을 검사한다. 브라우저 검사는 `BASE_URL`로 공개 주소를 지정할 수 있다.

## 여의도 자전거길

[추출 도구](yeouido.py)는 위 PBF의 [대여소 1](https://www.openstreetmap.org/node/5841467531)과 [대여소 2](https://www.openstreetmap.org/node/5841467530), 게임 지도에 실린 한강남자전거길 5개 선형을 잇는다. [경로 데이터](../site/dist/districts/yeouido-data.js)는 © OpenStreetMap contributors, ODbL 1.0이다. 실제 자전거길 구간은 약 1,200m다. 동쪽 공원 접근로 약 112m에는 인접한 두 경로 사이의 약 2.5m 연결이 포함된다. 대여소 앞까지의 전체 게임 코스는 약 1,324m다. 도로는 게임에서 보기 쉽게 넓혔다. 서강 나루 대여소, 대여소 이름과 외형, 교량 하부의 조명과 기둥은 게임용으로 디자인했다. 현실의 주행 허용 구간이나 대여 서비스 안내용으로 사용할 수 없다.

- `node tests/cycle.mjs`로 세 대여소의 여섯 방향 경로, 복원과 충돌을 확인한다. `node tests/real-network.mjs`로 기존 보행 코스도 검사한다.
- 로컬 서버를 8945번 포트에서 실행하거나 `BASE_URL`을 지정한다. Playwright Chromium으로 `node tests/bike-ride.cjs`는 서강 나루 대여와 여의나루 도착, `node tests/cycle.cjs`는 터치, 사진, 재접속, 중간 반납을 확인한다. 두 테스트 모두 게임의 따라 타기를 사용한다.

## 신당·행당동·자양로의 네 가게

- 을지로에서 성수, 성수에서 잠실로 이어지는 보행선 옆에 신당 30곳, 행당 25곳, 자양 63곳을 배치한다. 도로·건물·수면과 보행선은 기존 타일과 같은 © OpenStreetMap contributors 데이터(ODbL 1.0)를 쓴다. 점포 위치와 상호, 진열품, 실내, 인물은 게임 창작물이다. 가까운 지도 지점이 44m 이내에 있으면 업종 분류만 참고한다.
- 같은 PBF와 코스 파일로 `tools/east_markets.py`를 실행하면 `districts/east-data.js`를 생성한다. `tests/east-markets.mjs`는 건물 모서리, 저장 후 복귀할 발판, 네 가게 입구와 코스 사이의 거리, 간판의 종류를 확인한다. 보행망은 `node tests/real-network.mjs`로 별도 검사한다.
- 로컬 서버의 기본 주소는 `http://127.0.0.1:8945/`다. Playwright와 Chromium 설치 후 `node tests/east-walk.cjs`로 두 구간을 키보드로 달린다. `node tests/east-stores.cjs`는 지도에서 각 입구로 이동한 뒤 직접 걸어 입장해 주문·촬영·수첩·복귀를 검사한다. `node tests/east-mobile.cjs`는 터치 조이스틱으로 두 점포를 방문하고 화면 회전, 지도, 새로고침 후 기록을 검사한다. `BASE_URL`과 `SHOTS`로 대상 주소와 촬영 폴더를 바꿀 수 있다.

## 도로 위의 차량과 노을버스

- `tools/boulevards.py`가 같은 PBF에서 장거리 도로를 추출한다. 같은 방향으로 이어지는 일방통행 도로와 원효대교 양쪽 차도를 쓰고, 차로가 넓은 일부 양방향 도로는 진행 방향별로 중앙에서 오른쪽 2.15m에 배치한다. `districts/avenues.js`에 담긴 162개 방향별 선형의 합은 약 249km다. 양방향은 각각 세므로 보행 코스나 고유 도로의 길이와 다르다. © OpenStreetMap contributors · ODbL 1.0.
- 차량은 보행자 가까이에서 감속하고 촬영 시야를 막을 때 숨긴다. 128m 공간 인덱스로 주변 도로만 조회하고 화면 근처에서 모바일 최대 9대, 일반 화면 최대 13대를 표시한다. 교차로의 실제 신호 주기와 교통량은 모사하지 않는다.
- 노을버스는 실제 정류장 6곳과 자양로·송파대로의 두 차도를 활용한 게임 속 노선이다. 양 끝에서 전망쉼터 또는 반대편까지, 전망쉼터에서는 해당 방향의 종점까지 이용할 수 있다. 배차, 좌석 시점, 속도, 간판은 연출이다. 중간에 새로고침하면 마지막으로 안전하게 서 있던 승차 지점에서 다시 시작한다.
- `node tests/busway.mjs`가 여섯 정류장과 여섯 구간, 양방향 버스 궤적 9,168곳의 충돌을 검사한다. `node tests/bus-stops.cjs`는 지도에서 네 출발점을 선택한 뒤 키보드로 걷고 중간 정류장에서 하차·환승한다. `node tests/sunset-bus.cjs`는 터치 조이스틱, 3배속 전 구간 주행, 앞창·옆창 촬영과 복귀를 검사한다. `OFFLINE_ARRIVAL=recover` 또는 `OFFLINE_ARRIVAL=exit`을 주면 도착 타일 실패 후 재시도와 안전 복귀를 따로 검사한다. `BASE_URL`과 `SHOTS`로 주소와 이미지 폴더를 지정한다.


## 뚝섬역과 서울숲

- `tools/forest.py`는 같은 OSM 추출본에서 통행 가능한 길을 연결하고 큰 도로보다 보행로에 우선순위를 준다. 을지로–성수 코스 위의 뚝섬역에서 시작해 서울숲4길, 서울숲2길, 거울연못 입구를 지나 호수 보행교 위까지 1,525.8 m다. 마지막에 10 cm 단위로 반올림한 경로를 게임용 건물과 수면에 다시 대조한다.
- `districts/forest-data.js`는 지도 기반 경로이며 ODbL 1.0을 따른다. 가게 이름과 그림, 꽃그늘, 동물과 수련등은 산책을 위한 창작 연출이다. 실제 시설이나 전시 일정에 관한 안내가 아니다.
- `node tests/forest.mjs`는 원래 코스와의 접속, 양방향 복원, 경로 12,797개 표본, 호수와 연못 수면 및 교량을 확인한다. `node tests/east-shops.mjs`는 서울숲을 포함한 15개 구역의 진열창을 확인한다.
- Playwright Chromium에서 `node tests/forest-walk.cjs`는 키보드로 출발하고 게임의 달리기와 따라 걷기를 이용한다. 역방향은 `REVERSE=1`을 지정한다. `node tests/forest-touch.cjs`는 모바일 조이스틱, 재접속, 세 사진과 앨범, 색상 저장을 검사한다. `node tests/forest-night.cjs`는 터치 화면에서 호수부터 역까지 따라 걷고 중간에 수련등을 촬영한다. 브라우저의 애니메이션 프레임 간격과 자바스크립트 힙 표본은 단말기 GPU 성능과 구분한다.

## 종로와 을지로 야간 산책 검사

거리와 17개 외벽은 지도 데이터를 따릅니다. 53개 점포 전면과 등불 야시장, 극장과 인쇄소 내부는 창작한 공간입니다. 지도 자료를 교체할 때는 건물 번호와 벽 시작점이 함께 일치하는지 확인합니다.

- `node tests/downtown.mjs`로 외벽과 출입 경로, 야시장과 도로의 간격, 과거 저장 위치 보정을 검사합니다.
- Playwright와 Chromium을 설치하고 `python3 play.py --no-browser --port 8945`로 서버를 엽니다. 배포판은 환경 변수 `BASE_URL`에 끝 슬래시를 포함한 게임 주소를 지정합니다. 사진 폴더는 `SHOTS`로 지정합니다.
- `node tests/downtown-walk.cjs`는 지도에서 세 코스를 골라 키보드와 따라 걷기로 완주합니다. `ONLY=45`는 익선동에서 을지로까지입니다.
- `node tests/downtown-touch.cjs`는 조이스틱 접근부터 관람, 사진 촬영, 활판 엽서 제작과 새로고침까지 검사합니다. `node tests/lightcourt.cjs`는 등불길 보행과 촬영, 조형물 색상 복원을 확인합니다.

## 내 주변 목적지와 코스에 다시 합류하기

폭 240 m의 주변 지도는 현재 불러온 거리 안에서만 길을 찾습니다. 목적지 목록의 거리는 직선거리이며, 선택 뒤의 거리는 계산한 경로의 길이입니다. 지도에서 직접 찍은 점과 노점, 역 출구, 촬영 위치로 걸을 수 있습니다. 열 동네 사이의 장거리 코스와 별도로 저장하며 근거리 이동은 완주 도장을 주지 않습니다. 자전거를 타는 동안은 대여소 간 경로를 유지합니다.

- `nearby.js`는 1.24 m 격자에서 가중 A*로 탐색합니다. 직선으로 줄일 때는 보행과 같은 충돌 판정을 15.5 cm 이하 간격으로 확인합니다. 계산 범위와 탐색 횟수를 제한했으므로 좁은 틈이나 화면 밖으로 크게 우회해야 하는 길은 찾지 못할 수 있습니다. 실생활 길 안내로 사용할 수 없습니다.
- 새로고침하면 현재 위치와 목적지로 다시 계산합니다. 안내 도중 새 노점이 불러와져 막히면 한 차례 다시 계산하고, 여전히 막혀 있으면 멈춥니다. 장거리 코스와 기존 진행 단계는 따로 유지합니다.
- `node tests/nearby.mjs`는 열 출발점에서 가까운 지점, 장통교와 징검다리, 뚝섬역, 닫힌 공간과 저장 입력을 확인합니다.
- 위와 같은 브라우저 테스트 환경에서 `node tests/nearby-touch.cjs`는 아홉 장소, `node tests/nearby-counter.cjs`는 세 노점과 조이스틱 개입, `node tests/nearby-detour.cjs`는 물 위 거절과 다리 왕복, 저장과 장거리 코스 복원을 검사합니다. `ONLY=ttukseom,redroad`로 첫 검사에서 일부만 선택할 수 있습니다.

## 홍대와 연남동 철길

- `tools/yeonnam.py`는 위의 같은 추출본에서 홍대 출발점, 홍대입구역 3번 출구 부근, 경의선숲길, 동교로 골목과 동진시장 앞을 잇는다. 양방향 코스는 동일한 58개 점을 순서만 바꿔 사용한다. `districts/yeonnam-data.js`는 ODbL 1.0을 따른다. 전시와 철길, 매대와 고양이는 게임용 연출이다.
- `node tests/yeonnam.mjs`는 홍대 출발점의 접속, 양방향 복원, 고양이 사진 지점과 시장 가판대, 1,492.58 m 코스의 12,521개 표본에서 건물과 수면 등 지도 충돌을 검사한다. 거리 소품은 별도로 브라우저에서 확인한다.
- `node tests/yeonnam-walk.cjs`와 `REVERSE=1 node tests/yeonnam-walk.cjs`는 실제 키보드 입력을 보낸 뒤 게임의 따라 걷기와 달리기를 켜고 도착 도장을 확인한다. `node tests/yeonnam-touch.cjs`는 Chromium 모바일 에뮬레이션에서 지도, 조이스틱 접근, 세로·가로 촬영, 수집품, 시장 대화, 코스 재개와 앨범을 확인한다. 테스트 대상은 `BASE_URL`, 화면 저장 경로는 `SHOTS`로 바꿀 수 있다.

## 서대문역과 돈의문

- `districts/saemunan.js`는 기존 홍대–광화문 코스의 서대문역 3번 출구 근처에서 광화문까지 2,121.35 m를 양방향으로 제공한다. 그 중 돈의문 골목에서 서대문 사진관 앞까지는 118.97 m다. 별도 산책 도장을 사용하므로 도시 전체 코스를 중간부터 시작해 완주한 것으로 기록하지 않는다.
- 도로와 건물은 위와 같은 OSM 추출본을 사용했다. `historyplots.js`에서 흥화문은 건물 번호와 윤곽의 첫 점을 함께 대조한다. 전차 381호는 같은 PBF의 이름이 ‘전차 381호’인 두 노드를 `extract_seoul.point`로 변환해 중심과 방향을 추정했다. 가공 좌표는 ODbL 1.0을 따른다. 연출과 의상, 상점 체험은 창작이다.
- `node tests/saemunan.mjs`는 보행 표본 17,779곳과 역방향 경로, 사진 지점, 전차와 겹친 저장 위치 복원 175건을 검사한다. `node tests/saemunan-walk.cjs`와 `REVERSE=1 node tests/saemunan-walk.cjs`는 키보드로 출발한 뒤 달리기와 따라 걷기로 이동한다. `node tests/studio-touch.cjs`는 골목부터 실내 사진관과 앨범까지, `node tests/history-photos.cjs`는 두 명소의 세로·가로 사진을 Chromium 터치 환경으로 검증한다.

## 홍대와 신촌

- 기존 홍대 → 광화문 경로에서 홍대부터 신촌의 첫 갈림길까지 1,369.13 m를 양방향으로 안내한다. 도로 길이는 그대로다. `wausan`, `sinchon`, `hillwalk`, `saemunan` 네 구간은 이 순서로 끝점을 공유한다. 도착 후 지도의 **여기서 이어 걷기**를 선택하면 해당 위치에서 다음 안내를 시작한다.
- [배치 좌표](../site/dist/districts/wausanfronts.js)는 게임에 포함된 OpenStreetMap 건물 윤곽에서 추출했다. © OpenStreetMap 기여자, ODbL 1.0. 외벽 76면에 이름이 서로 다른 창작 상점 141칸을 맞췄다. 신촌로의 보행선과 건물이 특히 가까운 두 면에는 돌출 차양 대신 얇은 발광 포스터를 달았다. 만화벽과 세 노점은 기존 건물에서 떨어진 공간에 추가한 게임 속 장소다.
- `node tests/wausan.mjs`는 네 구간의 전체 정점 일치, 방향별 경유지, 보행로 13,767점과 전시물·노점 가장자리, 상점 이름과 너비를 확인한다. `node tests/hill-joins.cjs`는 신촌을 포함한 세 연결 지점에서 다음 길로 출발한 뒤 새로고침으로 복원을 확인한다.
- `MOBILE=1 node tests/wow-walk.cjs`와 `REVERSE=1 node tests/wow-walk.cjs`는 브라우저에서 각각 조이스틱과 W키로 출발한다. 달리기와 따라 걷기로 두 경유지를 방문하고 사진을 남긴 뒤 양방향 도착 도장을 확인한다. 좌표와 게임 시간을 임의로 바꾸지 않는다. 전후 사진 비교용 `tests/west-walk.cjs`는 이동 연산을 가속하므로 성능 측정에서 제외한다.
- `node tests/wow-touch.cjs`는 터치로 손그림을 그리고 한 획 취소, 색 변경, 말풍선 편집, 팥과 슈크림 두 가지 굽기, 화면 회전, 촬영, 다시 열기를 확인한다. `NIGHT=1`이면 겨울 눈과 여름 비를 선택한다. 만화벽은 브라우저의 산책 저장 데이터에 대사와 최대 32획의 좌표만 기록하고, 촬영한 사진은 기존 앨범 저장소에 별도로 보관한다.

## 신촌과 이대

홍대에서 광화문으로 걷는 기존 지도 경로의 신촌, 명물길, 이대 구간을 1,143.34 m 양방향 산책로로 이어 쓴다. 원래 경로의 정점과 저장된 진행 번호를 보존한다. `districts/campus.js`는 지도에 있는 32개 벽면에 맞춰 70칸의 진열창과 간판을 배치한다. 가게와 인물, 벽화와 이야기는 창작이다. 새로 들어갈 수 있는 건물은 명물길 오월서림이다.

- `node tests/sinchon.mjs`는 길의 양방향 복원, 보행로를 따라 최대 12 cm씩 이동한 충돌 표본, 책방 앞 조이스틱 접근선, 가게 폭과 두 벽화의 방향을 확인한다.
- `node tests/sinchon-walk.cjs`는 키보드로 출발해 게임의 달리기와 따라 걷기로 이동한다. 오월서림에서 연우와 대화하고 길로 복귀해 이대에서 완주 도장을 확인한다. `REVERSE=1`을 지정하면 야간 역방향이다. 좌표나 경과 시간을 수정하지 않는다. 프레임 간격과 Chromium의 JS 힙을 기록한다.
- `node tests/maybooks.cjs`는 모바일 터치 에뮬레이션으로 지도에서 책방 앞을 선택하고 조이스틱으로 안팎을 걸어 여섯 결말을 읽는다. 그림 카드와 앨범, 다시 접속한 위치, 읽은 결말 수, 별도 독서 도장을 검사한다.
- `node tests/shop-refresh.cjs`는 오월서림의 대화창을 열 때까지 교통 지도 응답을 늦춘다. 응답이 도착해 거리 장식이 다시 생겨도 입장 버튼 한 번으로 들어가 독서, 퇴장, 재입장이 되는지 확인한다. 새로 만든 상점 객체는 처음 대화하던 객체와 다르므로, 문을 열 때 같은 가게 키와 입구 좌표로 현재 상인을 찾는다.
- `node tests/sinchon-photos.cjs`는 홍대 탭에서 두 벽화로 들어가 18시와 20시에 가로와 세로로 촬영하고 두 사진을 모은 도장을 확인한다.
- `MARKS='965 1460 2220' node tests/west-walk.cjs`는 [전후 비교](../shots/seoul/README.md#신촌에서-이대까지)를 위한 가속 촬영 전용이다. 일반 보행 성능 측정에서는 제외한다.

## 이대에서 북아현을 지나 서대문역까지

- `districts/hillpath.js`의 그림책 언덕은 기존 홍대 → 광화문 보행선 중 2,328.54 m를 양방향으로 안내한다. 신촌과 새문안길이 만나는 두 끝점에서 1.66 m 이내이고 다른 안내가 없으면 지도에 **여기서 이어 걷기**가 나온다. 같은 장면에서 안내만 교체하며 다음 코스의 출발 지역과 첫 구간을 즉시 저장한다.
- `districts/hillfronts.js`의 각 행은 © OpenStreetMap contributors 건물 번호, 외벽의 시작 좌표, 진열창 수, 구역을 담는다. `hillshops.js`가 61개 벽면에 게임용 상점 132칸을 배치한다. 별도 벽면 세 곳에는 보행로를 침범하지 않게 11 cm 안쪽의 포스터와 조명을 둔다. 상호와 설치물은 가상이며 모든 진열창에 입장할 수 있는 것은 아니다.
- `districts/hillart.js`는 셀을 불러올 때 종이 도시와 열기구를 조립한다. `hillphoto.js`는 탑승 촬영 중 캐릭터와 렌즈만 약 25 m 올린다. 카메라를 닫으면 원래 보도 위치와 시선으로 돌아온다. 앨범, 명소 도장과 코스 완주 기록은 따로 저장한다.
- `node tests/hill.mjs`로 23,415개 보행 위치, 상점 이름과 외벽, 촬영장 경계 및 신촌·새문안길과 양방향 연결을 검사한다. `node tests/hill-joins.cjs`는 이대와 서대문역에서 다음 안내를 시작하고 짧게 걸은 뒤 재접속해 위치와 목적지를 검증한다.
- `MOBILE=1 node tests/hill-walk.cjs`와 `REVERSE=1 node tests/hill-walk.cjs`는 키보드 또는 터치 조이스틱으로 출발한 뒤 달리기와 따라 걷기로 두 지점을 방문하고, 사진을 앨범에 저장하고, 완주 후 다음 코스까지 이동한다. `node tests/hill-photos.cjs`는 세로와 가로, 탑승과 하차, 인물 숨기기, 새로고침을 확인한다. `NIGHT=1`로 겨울 눈과 여름비도 확인한다.
- [같은 거리의 화면 비교](../shots/seoul/README.md#그림책-언덕)는 `FROM=7 TO=광화문 MINUTES=1110 MARKS='3383 4130 4282 4700 4750' node tests/west-walk.cjs`로 재현한다. 이 비교에서만 이동 계산을 가속한다.

## 새문안로와 왕십리로의 쇼윈도

- [외벽 목록](../site/dist/districts/shopwindows.js)은 위와 같은 OSM 추출본의 건물 ID와 외벽 시작점으로 찾는다. © OpenStreetMap 기여자, ODbL 1.0. 44개 면을 98개 진열창으로 나누고 가까운 곳에서는 상품, 차양, 책등과 조각보를 입체로 그린다. 멀리서는 같은 상호를 한 장의 텍스처에 담아 건물 아랫부분에 적용한다. 셀을 벗어날 때 간판이 빈 벽으로 바뀌는 현상을 줄였다.
- `districts/pagewalk.js`는 기존 경로의 보행 지점과 전시물 위치를 분리한다. 두 전시는 게임을 위해 만들었다. `districts/folio.js`가 미리보기와 실제 메시의 글씨를 같은 방식으로 그린다. 한 장소에 문구 16자까지와 색 번호 하나만 `wander.v2.streetPrints`에 보관한다. 카메라를 닫으면 원래 위치와 시점으로 돌아간다.
- `node tests/bookloom.mjs`는 외벽의 폭과 상호, 원거리 텍스처 범위, 두 전시의 순방향·역방향 접근, 카메라 시야 표본 13,938곳과 녹지의 통행 여유를 확인한다. `node tests/waystops.mjs`와 `node tests/transfer.mjs`는 경유지 2개 추가에 맞춰 본선과 지역 산책의 연결을 검사한다.
- Playwright Chromium에서 `node tests/bookloom.cjs`는 지도에서 두 전시를 선택해 가로·세로 촬영, 앨범과 수첩, 재방문 문구를 확인한다. `PC=1 WALK=moonbook node tests/bookloom.cjs`와 `WALK=moonstitch node tests/bookloom.cjs`는 각각 W키와 터치 조이스틱으로 출발해 달리기와 따라 걷기를 켜고, 경유지에서 멈춘 뒤 사진을 찍고 계속 걷는다. 주소를 바꾸려면 `BASE_URL`을 지정한다.
- `node tests/across-seoul.cjs`는 홍대부터 잠실까지의 연속 이동과 다섯 도장을 확인하는 별도 장거리 검사다. 고정 시점 비교에는 `MARKS='4920 6410' node tests/west-walk.cjs`와 `FROM=5 TO=성수 MARKS='4922 5050' node tests/west-walk.cjs`를 사용한다. [화면과 측정 범위](../shots/seoul/README.md#책-한-장-천-한-조각)를 참고한다.

## 길에서 만난 이웃

- 전체 지도 타일과 코스를 준비한 다음 저장소 최상위에서 `node tools/promenades.mjs`를 실행한다. `assets/seoul/promenades.json`은 © [OpenStreetMap 기여자](https://www.openstreetmap.org/copyright), ODbL 1.0으로 배포한다. 출발 좌표와 변위는 0.1 m 단위이며 마지막 값은 가장 가까운 동네의 번호다. 도로와 건물 윤곽에서 보행 후보를 계산했다. 이웃의 신원과 이야기, 인쇄물 여섯 점은 창작이다.
- 본선 12개와 추가 산책로 6개를 따라 3,497개 구간을 만들었다. 구간은 한 사람이 짧게 왕복하는 위치다. `districts/pavementwalk.js`는 가판대와 벽을 다시 확인해 걸을 수 있는 부분만 남긴다. `districts/walkfriends.js`는 이웃 여덟 명을 재사용하며 동시에 터치 화면과 저사양 모드에서는 최대 네 명, 나머지에서는 최대 여섯 명을 표시한다. 먼 쪽은 의상과 머리카락을 묶어 그리며 가까워지면 옷의 단추와 장식까지 그린다. 이웃 동선 파일을 가져오지 못해도 산책은 계속된다.
- 길에서 마주 오는 이웃은 현재 이동 속도와 방향에 맞춰 옆으로 한 걸음 비켜선다. 따라 걷기에서는 가까운 모퉁이 너머까지 살펴본다. 차도와 차량 경로, 물가, 벽, 지붕, 다른 행인 쪽으로는 비키지 않는다. 여유가 생기면 잠시 멈춘 보행선으로 돌아온다. 비나 눈이 오면 우산 간격을 더 넓게 잡는다.
- 기존 `wander.v2`의 `walkFriends`에 첫 만남의 도로명과 대화 두 개의 진행도를 보관한다. 가게와 명소의 조작이 먼저 표시된다. 사진을 찍을 때는 일시적으로 나란히 서고, 나가면 원래 위치와 시점을 돌려놓는다. 양쪽 얼굴 앞까지 벽과 차양을 검사하며 가려지지 않는 구도가 없으면 함께 찍기를 표시하지 않는다.
- `node tests/pavementwalk.mjs`는 비켜서는 거리와 원위치 복귀, 성동교 횡단보도 모퉁이의 접근 방향을 확인한다. 구간마다 101곳에서 건물과 물가, 차로, 이동 차량, 노점을 검사하고 왕복 동작과 짧아진 보행 구간을 점검한다. `node tests/real-network.mjs`는 열 곳의 출발점과 본선 연결을 별도로 검사한다.
- Playwright와 Chromium을 설치하고 로컬 주소를 `BASE_URL`에 지정한다. `node tests/walk-friends.cjs`로 홍대, `SNOW=1 FROM=0 TO=4 node tests/walk-friends.cjs`로 북촌, `PC=1 FROM=8 TO=9 node tests/walk-friends.cjs`로 성수를 확인한다. 조이스틱이나 W키 이후 따라 걷기, 대화, 사진, 앨범, 경유지와 재접속 복원을 확인한다. `MARKER=1`은 말풍선으로 대화를 연다.
- `node tests/local-pass.cjs`는 홍대에서 조이스틱과 게임의 달리기, 따라 걷기로 출발한다. 저장된 지점 사이의 직선거리 합이 650 m를 넘을 때까지 브라우저 프레임 간격과 JS 힙을 기록한다. `OFFLINE=1`은 이웃 데이터 요청만 차단하고 85 m 이상 진행되는지 확인한다. [같은 지점 비교](../shots/seoul/README.md#와우산로29바길)는 `MARKS='295 335' node tests/west-walk.cjs`를 쓰며 이동을 가속해 성능 측정에서 제외한다.

## 건대 소풍길과 자양 노을장

- `districts/sunsetmarket.js`는 성수–잠실 본선 옆의 빈 공간에 건대 소풍길 네 곳과 자양 노을장 일곱 곳을 배치한다. 노점과 장식은 창작물이다. 구간 끝에 걸친 조명 줄은 첫 번째 지지대가 속한 블록에서 한 번만 생성한다. 예전 저장 위치에 노점이 생긴 경우 실제 충돌 상자 안에 서 있을 때만 앞쪽으로 이동한다.
- `districts/marketsouvenir.js`는 기념사진을 찍을 때만 선택한 물건을 캐릭터에 부착한다. 사진 모드를 닫을 때 임시 모델과 조명을 해제한다. 수첩에는 기존 기념품 목록을 사용한다.
- `node tests/jayang.mjs`는 노점 11곳의 도로와 건물 간격, 촬영 위치, 이전 저장 위치 보정과 경유 순서를 확인한다. `node tests/jayang-night.cjs`는 터치 화면에서 자양로부터 아차산로까지 노점 세 곳을 찾아가 대화하고 기념사진을 저장한 뒤 안내 경로로 돌아간다. `LAKE=1`은 일감호 길에서 별사탕 풍선에 들른다. `DIRECT=1`은 세 곳의 바로가기와 나머지 세 기념품을 검사한다. [플레이 화면과 같은 위치에서 비교한 야경](../shots/seoul/README.md#건대-소풍길과-자양-노을장)

## 남산 숲 도감

- `districts/wildpath.js`는 을지로에서 남산으로 연결되는 기존 OpenStreetMap 경로의 정점을 보존하면서 필동 입구와 솔바람 고개에서 구간을 나눈다. 을지로부터 필동까지 1,513.93 m, 북쪽 숲 1,543.51 m, 남쪽 숲 1,713.42 m이다. 필동에서 정상까지 한 번에 걷는 3,256.93 m 코스를 포함해 양방향 여덟 가지로 들어갈 수 있다. 기존 본선에서는 한 곳씩 선택해 들를 수 있다. 게임용 고개 이름과 관찰 장소, 동물, 찻집과 조경은 창작했다. 실측한 고도나 서식 정보가 아니다.
- Blender 4.5로 `blender --background --python blender/woodland.py`를 실행하면 원본 모델과 `site/dist/assets/woodland.glb`가 생성된다. 처음 관찰 구역에 접근할 때 모델 묶음을 한 번 읽고 구역을 떠나면 복제한 장면만 분리한다. `districts/wildart.js`와 `districts/fieldbook.js`는 동물의 동작과 카메라에 같은 시계를 쓴다. 도감에는 여행 앨범의 IndexedDB 사진 키만 기록한다. 사진이 없으면 동물 그림으로 대체한다.
- `node tests/wild.mjs`로 기존 4,770 m의 40,178개 위치와 열한 곳의 배치, 구간 연결과 복귀, 동물 모델 이름과 회전 연속성을 확인한다. `NAMSAN=1 node tests/mobile-render.cjs`는 별도로 빠르게 이동해 가림을 검사한다.
- `MOBILE=1 node tests/wild-walk.cjs`와 `REVERSE=1 node tests/wild-walk.cjs`는 휴대폰 터치 에뮬레이션과 PC에서 각각 조이스틱과 키보드로 출발한다. 달리기와 따라 걷기로 다섯 곳을 방문해 촬영과 차 우리기, 복귀, 도착 도장을 확인한다. 좌표나 시간 진행 속도를 덮어쓰지 않는다. `PART=wildnorth` 또는 `PART=wildsouth`로 나눠서 검사할 수 있다.
- `node tests/wild-resume.cjs`는 지도 진입, 날씨, 재접속, 경유 해제와 이어 걷기를 검사한다. `node tests/wild-touch.cjs`는 각 장소에 바로 들어가 가로·세로 사진, 도감 저장과 앨범 사진 삭제를 검사한다. [게임 화면](../shots/seoul/README.md#남산-숲-도감)

## 서대문 골목 영화제

- `districts/filmwalk.js`는 기존 홍대 → 광화문 경로의 충정로와 돈의문 사이 1,200.6 m를 양방향으로 안내한다. 홍대에서 시작하는 `cinemawalk`와 광화문에서 고르는 `cinemawalkback`은 지도 탭을 구분한 이름이며 각각 충정로와 돈의문에서 출발한다. 도착한 돈의문에서는 서대문 사진관으로 이어 걸을 수 있다.
- 실제 도로와 건물은 기존 OSM 자료를 따른다. 21개 벽면에 맞춘 상점 81칸의 상호와 진열, 두 전시물과 세 체험 장소는 게임을 위해 창작했다. 회전목마와 인물은 재생 시간을 공유한다. 산책 좌표와 카메라 연출용 위치는 분리한다.
- `districts/cinemaclub.js`는 사진 목록의 키를 읽고 현재 페이지의 썸네일만 최대 여섯 장씩 불러온다. 수첩에는 제목, 색, 선택 순서대로 최대 세 개의 사진 ID를 기록한다. 상영과 표 출력 때만 원본을 조회한다. 사진이 없으면 전차 그림으로 대체한다. 상영 종료 시 개인 사진을 내리고 기본 단편으로 돌아간다.
- `node tests/cinema.mjs`로 양방향 복원과 갈림길, 10,098개 보행 표본, 가게의 벽 길이와 상호 중복, 설치물 경계와 탈출 위치를 검사한다. `node tests/cinema-walk.cjs`는 키보드로 출발한 뒤 게임의 달리기와 따라 걷기를 사용한다. `MOBILE=1`은 터치 조이스틱, `REVERSE=1`은 돈의문 출발이다. 위치나 시간 진행 속도를 변경하지 않는다.
- `node tests/cinema-touch.cjs`는 장소 바로가기로 입장해 화면 회전, 사진 선택 순서와 장수 제한, 재상영, 표 다운로드, 원본 삭제 후 대체 그림을 확인한다. `node tests/cinema-resume.cjs`는 실제 지도에서 시작해 여름 비와 겨울 눈, 경유지 복원, 자동 경유 취소와 돈의문에서 이어 걷기를 확인한다.

## 동대문 원단길과 장충단로

- `tools/ddp.py`에서 을지로43길과 장충단로 사이의 경로를 바꾼다. 별도 보행선이 없는 상가 앞은 건물 2025200의 외벽을 따라 게임용 보도를 만들었다. 진입 차로 76880의 표시 폭을 4 m로 조절하고 OSM 도로 중심선은 유지한다. 세 횡단보도는 원래 시작점부터 끝점까지 따른다. 상점 이름, 한복, 실패와 조각보는 게임에서 만든 장식이다.
- 원본 추출 파일로 `tools/route_seoul.py`와 `tools/bangsan.py`를 순서대로 실행하면 두 경로가 함께 갱신된다. 기존 본선은 309개, 시장길은 114개 꼭짓점을 유지한다. `districts/clothwalk.js`는 과거에 수정된 도로를 걷던 기록만 같은 진행 비율로 옮긴다. 가게에 들른 기록과 자유 산책은 건드리지 않는다.
- `node tests/clothpath.mjs`는 8개 방향별 코스에서 보행 표본 11,784개, 이전 위치 156개와 횡단보도 양 끝을 대조한다. `node tests/cloth-restore.cjs`는 별도의 브라우저에 구버전 위치 네 개를 넣고 이어 걷기로 확인한다.
- `node tests/cloth-walk.cjs`와 `PC=1 node tests/cloth-walk.cjs`는 실제 화면에서 조이스틱 또는 W 키로 출발해 달리기와 따라 걷기를 이용한다. 양방향에서 두 번째 횡단보도에 멈춰 새로 열고 도장과 코스 연결을 확인한다. 좌표나 시계를 덮어쓰지 않는다.
- [전후 사진](../shots/seoul/README.md#동대문-원단길)은 `FROM=5 TO=성수 MINUTES=1068 MARKS=1887 node tests/west-walk.cjs`와 `FROM=8 TO=을지로 MINUTES=1260 MARKS="6144 6183" node tests/west-walk.cjs`로 촬영한다. 비교용으로 이동 계산을 가속한다. 경로가 바뀐 구간은 이동 거리가 같아도 좌표가 달라진다.

## 왕십리광장 보행선

- 원본 그래프에서 횡단보도 끝점끼리 연결되지 않은 세 곳을 게임용으로 이었다. `tools/route_seoul.py`의 `plaza`는 네 건널목의 보행로가 해당 지도에 있는지 확인하고 전 구간에 0.58m의 여유가 있는지 검사한다. 지도 판본이 바뀌면 다시 확인해야 한다. 실제 길 안내에 사용할 수 없다.
- 을지로–성수는 8,117m, 홍대–잠실은 구간 길이 합계 23,685m다. 왕십리 구간은 양끝과 꼭짓점 수를 유지했다. `districts/wangwalk.js`는 과거에 바뀐 선 위에서 저장한 경우에만 가까운 건널목 끝으로 옮긴다. 새 기록과 다른 구간, 주변 가게에 들른 기록은 그대로 둔다.
- `node tests/wangwalk.mjs`는 양방향, 광역 코스, 지역 코스, 도로 표시, 48개 이전 저장 지점을 확인한다. `node tests/busway.mjs`는 보행자가 양쪽에서 차로에 다가오고 멈추거나 떠나는 상황을 검사한다. 교통과 조명, 가게와 화단은 게임 연출이다.
- `node tests/plaza-cross.cjs`와 `PC=1 node tests/plaza-cross.cjs`는 지도에서 출발해 조이스틱 또는 W 키와 따라 걷기로 왕복한다. 복귀 중 보행섬에서 새로 열어 좌표, 안내 번호, 양방향 도장을 확인한다. `WEATHER=rain REVERSE=1 node tests/across-seoul.cjs`는 비 오는 잠실에서 홍대까지, `WEATHER=snow node tests/across-seoul.cjs`는 눈 오는 홍대에서 잠실까지 화면의 버튼으로 진행한다. 저장 경로는 실행마다 별도 `SHOTS`로 지정한다.

## 왕십리로와 아차산로의 네 정거장

- `transfer.js`는 을지로–성수 코스 중 신당에서 행당동까지 2,873.16 m와 성수–잠실 코스 중 성수역에서 자양로까지 2,951.07 m를 양방향으로 제공한다. 기존 코스의 보행선과 좌표를 그대로 사용한다. 도로와 건물 자리는 OSM을 따르고 가게 이름과 조형물은 게임용으로 만들었다.
- `node tests/transfer.mjs`로 두 구간 58,478개 보행 표본과 네 지점, 조형물 외곽, 지주 16개의 통행 여유, 가게 외벽 97면과 상호 254개를 확인한다. `node tests/waystops.mjs`는 기존 노선에서 새 사진 지점으로 진입한 뒤 다시 나오는 경로도 확인한다. 일감호 코스와 성수–석촌호수 장거리 코스에서는 하늘 연못과 해파리길을 선택해 각각 약 46 m, 74 m 떨어진 촬영점에 들를 수 있다.
- 로컬 서버를 8945번 포트에서 실행한 뒤 `node tests/transfer-walk.cjs`로 신당에서 행당동까지, `FISH=1 MOBILE=1 REVERSE=1 node tests/transfer-walk.cjs`로 자양로에서 성수역까지 검사한다. 키보드 또는 터치 조이스틱으로 출발해 게임의 달리기와 따라 걷기로 두 지점에 들러 앨범에 담고 도착 도장을 검사한다. 시계나 좌표에 값을 대입하지 않는다.
- `node tests/transfer-starts.cjs`는 두 방향씩 네 곳에서 출발해 짧게 직접 조작하고, 따라 걷기를 멈춘 직후 지도를 다시 열어 같은 좌표와 코스를 복원하는지 검사한다. 성수역에서 자양로로 출발할 때만 역 출구에서 보도 모퉁이로 이어지는 첫 2.6 m 뒤의 점을 쓴다. 반대편 도착점과 기존 저장 인덱스는 유지한다.
- `node tests/transfer-photos.cjs`는 실제 서울 지도에서 네 지점을 직접 열어 날씨 변경, 세로·가로 구도, 인물 숨김, 촬영 전후 위치, 새로고침, 수첩의 부분·완성 승차권 JPEG 저장을 확인한다. `BASE_URL`과 `SHOTS`로 주소와 기록 폴더를 지정할 수 있다. 승차권은 브라우저 안에서 생성하며, 담아 둔 사진이 없을 때는 촬영 시각과 도장만 사용한다.
- 전후 비교는 `FROM=5 TO=성수 MINUTES=1180 MARKS="3850 4160 4566" node tests/west-walk.cjs`, `FROM=8 TO=잠실 MINUTES=1110 MARKS="1598 2050" node tests/west-walk.cjs`처럼 이동 계산을 가속한다. 같은 누적 거리에서 따라 걷기 카메라가 향한 방향 그대로 촬영한다.

## 장통교와 창경궁로 사이

- `tools/eulji.py`의 `jangtong`은 장통교에서 이어지는 보행로 63120을 맞은편까지 연장한다. 청계천로의 줄무늬와 반사등은 게임에서 추가했다. `changgyeong`은 창경궁로 도로 중심에서 꺾던 지점을 158468·158472 보행로와 158470·158471 건널목 쪽으로 옮긴다. 지도에 있는 건물 12807900을 피해 첫 모퉁이를 0.63 m 조정했다. 을지로–성수와 방산시장 산책이 이 길을 함께 쓴다. 두 경로 생성기를 차례로 실행한다.
- 삼일대로 인쇄소 앞은 지도상의 도로와 횡단보도 위치를 유지하고, `districts/euljiwalk.js`에서 동쪽으로 가는 배경 차량의 궤적만 차로 안쪽으로 옮겼다. `node tests/marketwalk.mjs`는 12개 기본 코스와 방산시장 코스를 양방향으로 검사한다. 차량 중심과 2.55 m 미만으로 가깝고 진행축 내적의 절댓값이 0.865 이상인 상태가 3 m 넘게 이어지면 실패한다. 횡단 중에 차가 지나가는 장면은 별도로 확인한다.
- `MARKET=1 node tests/cloth-restore.cjs`는 과거 저장 6개를 독립된 브라우저에서 복원한다. `PAIR=2-5` 또는 `PAIR=5-2`로 `node tests/touch-turns.cjs`를 실행하면 청계천과 을지로를 터치로 걷는다. `MARKET=1 PAIR=5-8`은 을지로에서 창경궁로를 건너 을지로33길까지 간다.
- 장통교 호작도와 은하수 사진관은 게임에서 만든 포토존이다. `MOBILE=1 TIGER=1 node tests/samil-walk.cjs`는 호작도를 경유해 을지로까지 이어 걷는다. `node tests/silverprint.cjs`는 두 출발점에서 직접 촬영하고 앨범의 사진을 진열창에 건 뒤 새로고침과 전시 해제를 검사한다. 전시 정보에는 브라우저 IndexedDB의 사진 키 한 개만 보관한다. [비교 화면](../shots/seoul/README.md#장통교-호작도와-을지-은하수-사진관)

## 삼일대로 건널목과 저녁신문

- 청계천–을지로 코스는 삼일대로와 장통교를 조정해 741 m에서 813 m로 바뀌었다. `tools/route_seoul.py`는 `tools/samil.py`에서 게임 지도에 담긴 세 횡단보도 144243, 144242, 144244가 원본 보행 그래프와 맞는지 비교한다. 건물 6224000 옆 모퉁이와 10660700 옆 연결 보도는 게임용으로 이었다. 실제 도로 길 안내에는 쓸 수 없다.
- `districts/samil.js`는 이곳을 지나는 양방향 코스에서 추가한 세 꼭짓점만큼 예전 저장 기록을 조정한다. 차로 위의 옛 위치는 가까운 보행선에 맞추며 상점 방문 도중에는 위치를 유지한다. 가판대는 게임에서 꾸민 시설이다. 사진을 닫으면 배경 조명과 캐릭터 위치, 카메라 각도를 복원한다.
- `node tests/samil.mjs`로 횡단보도의 양끝, 8,337개 보행 표본, 이 구간을 지나는 22개 여정의 옛 교차로 저장 위치 660개와 이후 경로의 순서를 확인한다. `node tests/busway.mjs`는 카메라와 캐릭터를 잇는 선분이 차체를 통과할 때 해당 차량을 숨기는 판정도 검사한다.
- Chromium에서 `node tests/samil-walk.cjs`와 `MOBILE=1 REVERSE=1 node tests/samil-walk.cjs`는 키보드나 터치로 출발한 후 게임의 따라 걷기로 이동한다. 가판대에 멈춰 사진을 저장하고 새로고침 후 종점까지 이어 걷는다. `node tests/waypoint.cjs`는 성수 방면 다음 구간과 수첩 도장을 검사한다.
- `SAMIL=1 node tests/touch-turns.cjs`는 청계천에서 을지로로 간다. `SAMIL`을 빼면 을지로에서 방산시장 방면 첫 23개 경로점을 지난다. 게임의 따라 걷기를 켜지 않는다. 지도에서 경로점마다 현재 위치를 읽고 화면 드래그와 터치 조이스틱을 조작한다. 위치나 시간은 덮어쓰지 않는다.
- [비교 장면](../shots/seoul/README.md#삼일대로-저녁신문)은 `FROM=2 TO=을지로 MINUTES=1068 MARKS=440 node tests/west-walk.cjs` 및 `FROM=5 TO=청계천 MINUTES=1250 WEATHER=1 MARKS=419 node tests/west-walk.cjs`로 이동 계산을 가속해 촬영한다. 차량 배치는 렌더링 시점에 따라 달라진다.

## 을지로와 방산시장 간판길

- `tools/eulji.py`는 두 코스가 공통으로 지나는 을지로4가 횡단보도(지도 묶음 130042)의 축을 따라 양쪽 보도까지 잇고 144788, 107182 부근에서 건물과 차도 사이로 안내한다. 새 보행선은 게임용으로 조정한 것이다. 같은 원본을 사용해 `tools/route_seoul.py`, `tools/bangsan.py` 순서로 다시 생성한다. 대상 경로점이나 1.05 m의 통행 여유가 달라지면 생성을 중단한다.
- `districts/euljilights.js`는 건물 10147300과 7644100의 마주 보는 벽에 장식용 가게 아홉 곳을 맞춘다. 게임 차량은 남쪽 보도 옆에서 중앙선 쪽으로 휜다. `node tests/euljiwalk.mjs`로 보행선과 좌우 75 cm의 12,840개 표본, 횡단보도의 정렬, 평행하게 달리는 차량과의 간격, 예전 저장 위치 168건을 검사한다. `node tests/cloth-restore.cjs`는 을지로와 동대문의 이전 저장 위치를 Chromium에서 지도 메뉴로 복원한다. 이 검사는 저장 데이터를 주입한다.
- [화면 비교](../shots/seoul/README.md#을지로-전자상가와-조명-거리)는 `STREET=bangsan MINUTES=1060 MARKS="620 628 790" node tests/west-walk.cjs`와 `STREET=bangsanback MINUTES=1280 WEATHER=1 MARKS="1960 1969" node tests/west-walk.cjs`로 재현한다.

- `tools/bangsan.py`는 기존 을지로 출발점에서 을지로16길·18길, 을지로27길과 창경궁로8길, 동호로37길, 을지로27가길·35길을 거쳐 DDP 촬영점으로 이어지는 OSM 보행 경로를 만든다. 방산시장 안쪽의 기준점은 기존 을지로–성수 코스에서 190 m 이상 떨어져 있다. 길이 2,613.78 m, 꼭짓점 114개다. 반대 방향에는 같은 점을 거꾸로 쓴다.
- `presswalls.js`는 건물 ID와 벽 시작점을 기준으로 가게를 배치한다. `node tests/bangsan.mjs`는 벽 170면과 상호 253개, 간판을 편집할 수 있는 세 점포의 위치를 검증한다. 이름, 상품, 인물, 타자기와 길 위의 장식은 창작물이다. 보행선 26,163개 표본에 가게 접근로를 더한 26,250개 지점, 비단길 지주 14개의 통행 여유와 기존 저장 위치의 복원도 확인한다.
- 로컬 서버를 8945번 포트에서 실행하고 Playwright의 Chromium을 사용한다. `node tests/bangsan-walk.cjs`와 `MOBILE=1 REVERSE=1 node tests/bangsan-walk.cjs`는 각각 키보드와 터치 조이스틱으로 출발해 게임의 달리기와 따라 걷기를 이용한다. 극장과 장식 세 곳, 간판 세 곳에 차례로 들러 사진을 저장하고 양쪽 종점의 도장을 검사한다. 좌표나 시계를 덮어쓰지 않는다. `LETTER=1 node tests/bangsan-walk.cjs`는 을지로에서 타자기까지 걸어 편지를 쓴 뒤 다시 걷는 짧은 검사다.
- `node tests/neonsigns.cjs`와 `node tests/bangsan-photos.cjs`는 지도에서 각 지점으로 바로 들어가 휴대폰 가로·세로 화면, 편집 취소와 재방문, 앨범, 새로고침, 비와 눈을 확인한다. 배포본은 `BASE_URL`에 마지막 슬래시까지 지정한다. 비교 이미지는 `STREET=bangsan MINUTES=1200 MARKS="388 540 1300 1920" node tests/west-walk.cjs`로 이동 계산을 가속해 같은 거리에서 촬영한다. 이때의 결과는 실시간 성능 측정에 쓰지 않는다.

## 송파 은행길과 은행잎 서가

한강 물빛길의 경로점 두 곳에서만 길을 나눈다. 석촌호수 → 잠실역은 `postcardwalk` 527.77 m, 잠실역 → 잠실대교 남단은 `songpawalk` 857.00 m, 남단 → 자양로는 `otterwalk` 2,166.81 m다. 뒤에 `back`을 붙이면 역방향이다. 기존 장거리 경로의 번호와 좌표는 바꾸지 않는다. 지도에서 코스 길이와 완주 여부를 표시하고 구간마다 산책 도장을 따로 남긴다.

- 지도 묶음의 자전거길 196078에서 차도 끝의 둥근 포장이 인도를 덮던 부분만 다시 그린다. 서가 앞에서는 62125의 양 끝이 일치할 때 급회전을 안내한다. 62124 옆에 만든 야외 서가, 장식과 조명은 게임 속 시설이다. 실제 도로를 건널 때 쓰는 길 안내가 아니다.
- `node tests/songpa-sections.mjs`는 여섯 방향의 복원과 연결, 전체 경로점과 경유지 14곳의 순서, 서가와 보도 사이 간격, 차도와 난간의 거리를 검사한다. `node tests/atlas.cjs`는 열 동네의 목록, 목적지 선택 위치, 가로로 회전한 뒤에도 지도가 보이는지 확인한다.
- `node tests/songpa-walk.cjs`는 자양로에서 석촌호수까지 터치로 걷는다. `PC=1`은 반대 방향으로 걷고, `SHORT=1`은 서가 구간만 걷는다. 구간 도장과 이어 걷기, 서가에 들러 사진 찍기, 새로고침 후 복원과 두 차례 회전 안내를 확인한다. 시험 중 위치, 시간 배율과 저장 값은 주입하지 않는다.
- `node tests/ginkgo.cjs`는 바로 가기에서 시 세 편을 모두 열고 선택한 시의 사진과 수첩 복원, 1200×600 PNG 내려받기를 확인한다. 수첩은 가장 최근에 담은 시의 번호 하나를 저장하고 사진은 기존 여행 앨범에 개별 보관한다.
- [전후 사진](../shots/seoul/README.md#송파-은행길과-은행잎-서가)은 `STREET=hanwalkback MINUTES=1050 MARKS=608 node tests/west-walk.cjs`, `STREET=hanwalkback MINUTES=1155 MARKS="975 985" node tests/west-walk.cjs`, `STREET=hanwalk MINUTES=1080 SEASON=3 WEATHER=2 MARKS=1028 node tests/west-walk.cjs`로 비교한다. 이 촬영만 로컬에서 한 프레임의 이동 계산 횟수를 늘린다. 여러 지점에서 멈춘 경우 같은 MARKS 목록을 양쪽에 쓴다.

## 잠실대교와 송파대로

`jamsilway.js`는 일감호 길의 마지막 점과 성수–잠실 본선의 같은 점을 찾아 자양로부터 석촌호수까지 3,551.59 m를 가져온다. 여기에 연무장길과 일감호 길을 순서대로 연결하면 7,686.22 m다. 두 코스 모두 역방향을 지원한다. 기존 본선의 경로점과 저장 단계는 그대로다. 별도 산책 도장을 주며 본선 완주로 중복 처리하지 않는다.

- `node tests/hanway.mjs`는 경로 네 개의 복원과 경유지 순서, 자양로 이후 보행 충돌 35,673개 표본, 잠실대교 난간 양쪽 13,442개 표본과 수면, 가게 입구와 87개 상호를 확인한다. 도로와 물길은 OSM 자료다. 등불, 동물, 가게와 상품은 게임 속 창작물이다.
- `LONG=1 node tests/han-walk.cjs`는 성수에서 키보드로 출발해 수달을 촬영하고 석촌호수까지 걷는다. `MOBILE=1 REVERSE=1 node tests/han-walk.cjs`는 석촌호수에서 터치 조이스틱으로 출발해 종이배를 띄우고 자양로에 닿는다. 출발 후 게임의 달리기와 따라 걷기를 사용한다. 좌표나 시뮬레이션 속도는 바꾸지 않는다. 측정값은 Chromium의 애니메이션 프레임 간격과 JS 힙이며 실기기 GPU 측정값은 아니다.
- `node tests/watercard.cjs`는 잠실 지도에서 두 촬영 지점을 선택해 세로와 가로, 세 가지 종이 색과 개인 문구, 비와 눈, 앨범과 사진 도장 복원을 확인한다.
- `node tests/songpa-stops.cjs`는 석촌호수에서 세 가게를 차례로 경유하고 실내를 나와 진행 단계와 방문 기록을 복원한다. `node tests/songpa-prints.cjs`는 세 가게로 바로 들어가 터치로 작업대까지 이동하고 인화 세 장과 저장된 문구, 도장을 확인한다. `node tests/songpa.cjs`는 기존 상점 선물, 사거리 횡단과 한강 사진을 확인한다.
- `FROM=8 TO=잠실 MARKS='4140 4300 4540' node tests/west-walk.cjs`는 [같은 거리 비교](../shots/seoul/README.md#잠실대교와-송파대로)에만 쓰는 로컬 가속 촬영이다. 위 두 완주 시험과 구분한다.

## 동부 산책길의 갈림길

- `courseplan.js`의 `onward`는 건대입구역과 자양로에서 일감호 보행선 양 끝점을 사용한다. 선택한 코스의 실제 첫 점이 현재 위치에서 1.66 m 이내일 때만 표시한다. 자양로에서 잠실대교로 가면 잠실, 일감호로 돌아가면 성수의 지역 코스 ID를 저장한다.
- `node tests/hanway.mjs`는 성수, 건대입구역, 자양로, 석촌호수에서 안내와 코스 처음 좌표를 비교하고 2 m 밖에서 해당 선택지가 사라지는지 확인한다.
- `node tests/east-joins.cjs`는 모바일 세로 화면에서 7개의 안내 전환, 이동 전후 좌표와 자양로에서의 양방향 복원을 검사한다. `WIDE=1`은 가로 화면이다. `node tests/east-through.cjs`는 일감호 길을 완주한 뒤 지도에서 잠실대교까지 이어서 출발한다. `REVERSE=1`은 반대로 걸어 연무장길로 이어 간다. 게임의 따라 걷기와 달리기 버튼을 사용한다.

## 일감호 별빛길

`tools/ilgam.py`는 연무장길 코스가 끝나는 건대입구역에서 일감호 서쪽·북쪽·동쪽 물가와 자양동 골목을 지나 성수–잠실 본선의 자양로 접점까지 OSM 보행로를 추출한다. 두 경로가 접하는 좌표를 검증하기 위해 먼저 같은 원본으로 `tools/yeonmu.py`를 실행한다. 호수·섬·도로·건물은 지도에서 가져왔고 점포 이름, 별자리 조형물과 전시는 게임을 위해 창작했다. 게임 속 코스는 현실의 통행 가능 여부를 안내하지 않는다.

- `node tests/ilgam.mjs`는 양방향 저장 복원, 2,466.22 m 경로의 보행 충돌 24,802개 표본, 산책로 조명 지주와의 간격, 호수와 섬의 구분, 별자리 세 곳의 경유 위치, 건물 외벽 51면과 상점 진열 185곳을 검사한다.
- `node tests/ilgam-walk.cjs`와 `MOBILE=1 REVERSE=1 node tests/ilgam-walk.cjs`는 각각 18시 키보드와 20시 터치 조이스틱으로 출발한다. 게임의 달리기와 따라 걷기로 이동해 중간에 별을 잇고 사진을 저장한 뒤 종점에서 산책 도장을 확인한다. 시간을 바꾸거나 좌표를 지정해 중간을 건너뛰지 않는다.
- `node tests/ilgam-touch.cjs`는 실제 서울 지도에서 세 지점을 각각 연다. 가을 노을, 여름비, 겨울눈 아래서 터치 오입력과 재시작, 선의 표시 크기, 별자리 완성, 사진 3장, 재접속 후 도장을 검사한다. 휴대폰은 Chromium 에뮬레이션이다.
- `STREET=ilgam MARKS='700 1205 1400 1600 1723' node tests/west-walk.cjs`는 같은 거리의 [전후 비교](../shots/seoul/README.md#일감호-별빛길)에 쓴다. 로컬 이동 계산을 가속하므로 실시간 기기 성능을 측정하는 용도에는 맞지 않는다.

## 연무장길 수제화 거리

`tools/yeonmu.py`는 성수 출발점에서 연무장7길로 내려가 연무장길과 연무장11길을 거쳐 아차산로로 돌아오는 OSM 보행로를 추출한다. 끝점은 건대입구역 6번 출구 앞의 기존 성수–잠실 경로에 맞췄다. 실제 도로와 건물에 게임 속 점포와 전시를 더했다. 상호, 민재의 공방과 실내, 공중 우산 전시는 창작이다.

- `node tests/yeonmu.mjs`는 1,668.41 m 코스의 양방향 복원, 기존 도로와 만나는 위치, 난간·건물 등 보행 충돌, 지주 12개, 건물 외벽 37면과 점포 141곳, 신발장 데이터와 20가지 조합을 검사한다.
- `node tests/yeonmu-walk.cjs`는 18시에 키보드로 출발해 게임의 달리기와 따라 걷기로 우산 정원에 들러 촬영하고 성수 한 켤레를 다음 경유지로 고른다. 가게에서 나온 뒤 건대입구역까지 완주한다. `MOBILE=1 REVERSE=1 node tests/yeonmu-walk.cjs`는 20시 역방향으로 터치 조이스틱과 따라 걷기를 사용하고 공방에 들른 뒤 성수까지 간다. 두 검사 모두 좌표와 이동 시간을 덮어쓰지 않는다.
- `node tests/cobbler.cjs`는 터치로 입장, 제작 취소, 색 선택과 회전, 구두 두 켤레 제작, 앨범 사진, 새로고침 후 저장과 원래 월드에서 갈아 신기를 검사한다. 신발장에는 사용한 색 조합만 기록하고 기본 갈색 구두는 처음부터 유지한다. 완성 전 닫으면 캐릭터와 신발장을 바꾸지 않는다.
- `node tests/parasol.cjs`는 성수 지도 탭에서 우산 정원으로 들어가 세로와 가로, 노을·비·눈·야경, 사진 도장과 앨범 저장을 확인한다.
- `STREET=yeonmu MARKS='50 225 260 295 540 706 842' node tests/west-walk.cjs`는 [전후 비교](../shots/seoul/README.md#연무장길-수제화-거리) 전용이다. 새 경로만 연결한 시점과 상점·우산·벽화를 추가한 시점에 똑같은 거리에서 찍었다. 로컬에서 이동 계산을 가속하므로 이 결과는 성능 측정에서 제외한다.

## 중랑천 두 다리와 행당동

`tools/jungnang.py`는 살곶이다리 동쪽 입구에서 서쪽 물가를 거쳐 성동교를 건너 뚝섬역에 닿는 OSM 보행로를 추출한다. 기존 서울숲 산책로와 뚝섬역에서 같은 좌표를 쓴다. [서울시의 살곶이다리 소개](https://mediahub.seoul.go.kr/archives/1074800)와 [국가유산포털](https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1121117380000&pageNo=1_1_2_0)을 참고해 북쪽 돌다리 구간에는 첫 굽이까지 난간을 두지 않고 이어지는 보행교에만 난간을 뒀다. 다리 폭과 높이는 게임 조작에 맞췄다. 백로 여울과 성동교 조명, 상점과 필름 골목은 창작한 풍경이다.

- `node tests/jungnang.mjs`는 보행로와 건물, 난간과 수면의 충돌, 도로변 상점 75곳과 필름 벽화 34칸을 검사한다. 왕십리로와 행당동은 지도 건물 외벽에 맞춰 상점을 배치하고 폭이 좁은 네 벽면에는 돌출된 진열대 대신 연속 그림을 걸었다.
- `node tests/jungnang-walk.cjs`와 `MOBILE=1 REVERSE=1 node tests/jungnang-walk.cjs`는 각각 18시 정방향과 20시 역방향이다. 키보드나 터치 조이스틱으로 출발한 다음 달리기와 따라 걷기로 완주한다. 정방향에서는 백로 촬영 지점에 들러 카메라를 열고 길에 복귀한다. 좌표와 시간을 덮어쓰지 않는다.
- `node tests/jungnang-photos.cjs`는 지도에서 촬영 지점에 들어가 가로·세로 구도와 세 가지 불빛, 앨범과 도장 복원을 검사한다. `node tests/haengdang-film.cjs`는 터치로 가판대까지 걸어가 도하를 만나고 시간대별로 네 장을 인화한 뒤 재접속해 마지막 필름과 앨범을 확인한다.
- `FROM=5 TO=성수 MARKS='4460 5860 6580' node tests/west-walk.cjs`는 을지로에서 성수 방면으로 이동하며 [같은 지점을 비교 촬영](../shots/seoul/README.md#중랑천-두-다리와-행당동)한다. 이 실행에만 이동 계산을 가속하며 성능 측정에서 제외한다.

## 성동교와 숲 우체국 사이

- `districts/kitepath.js`는 중랑천 보행선의 성동교 북단에서 숲 우체국 앞까지 402.77 m와 그 이후 뚝섬역까지 410.14 m를 나눈다. 두 구간은 우체국 앞에서 같은 좌표를 쓴다. 광나루로 건널목은 지도에 든 보행로 196818의 양 끝점과 일치한다. 연 공방과 노점, 한지 무늬와 전시는 창작한 풍경이다.
- `node tests/kitepath.mjs`는 보행선 8,151개 지점의 충돌과 시설물 중심에서 도로 가장자리까지의 거리를 검사한다. 왕십리와 성동교가 모두 포함된 장거리 코스에서 유도 표시가 섞이지 않는지, 밤우편을 포함한 다섯 코스의 양방향 안내를 확인한다.
- `PC=1 node tests/kite-walk.cjs`는 성동교에서 뚝섬역까지, `node tests/kite-walk.cjs`는 뚝섬역에서 성동교까지 걷는다. W 키 또는 터치 조이스틱으로 바람길에서 출발한 뒤 게임의 달리기와 따라 걷기를 쓴다. 체험 전후 위치와 저장 단계, 이어 걷기, 두 산책 도장을 확인한다.
- `node tests/kite-photo.cjs`와 `PC=1 node tests/kite-photo.cjs`는 세 가지 무늬와 실 풀기·감기, 인물 숨기기, 앨범과 재접속 복원을 확인한다. 공개판은 `BASE_URL=https://seoul-walk-pink.vercel.app/`을 지정한다.
- [같은 위치의 전후 화면](../shots/seoul/README.md#성수-연-공방과-뚝섬-우표길)은 `STREET=jungnangback MINUTES=1050 MARKS="425 521" node tests/west-walk.cjs`와 `STREET=jungnang MINUTES=1230 MARKS=689 node tests/west-walk.cjs`의 거리 지점에서 촬영했다. 비교 촬영은 로컬에서 이동 계산을 가속했다. 걷기 시간과 성능을 잴 때에는 사용하지 않는다.

## 뚝섬 밤우편과 성수일로

- `districts/airmail.js`는 기존 을지로 → 성수 보행선에서 성동교부터 1,718 m를 잘라 두 방향으로 안내한다. `railwalk`는 중랑천 두 다리와 서울숲 코스가 만나는 뚝섬역에서 성수까지 905 m다. 기존 코스의 저장 인덱스를 건드리지 않는다. 두 길 모두 기존 12개 코스와 별도로 완주 도장을 남긴다.
- 우편 창구 두 곳, 우표 정원과 복엽기는 빈 공간에 만든 가상의 전시다. 성동교와 성수 양쪽에서 편지를 맡기고 반대편에서 받는다. 전송 중인 편지 한 통과 받은 편지는 브라우저의 기존 수첩에 저장한다. 수첩의 편지는 북촌 편지와 합쳐 최근 80개를 보관한다. 비행 중에는 조종사와 카메라만 움직이고 저장 위치는 탑승 전 보행 지점이다.
- `node tests/mail.mjs`는 길 연결, 경유지 순서와 충돌 21,665개 표본, 32개 벽면과 84개 상호, 네 전시의 출구 및 이륙 중 방향을 바꿔도 위치가 이어지는지 검사한다.
- `MOBILE=1 node tests/mail-walk.cjs`와 `REVERSE=1 node tests/mail-walk.cjs`는 각각 터치와 키보드로 출발해 게임의 달리기와 따라 걷기로 완주한다. 세 곳에서 편지 쓰기, 이륙과 촬영, 착륙과 수령을 확인한다. 위치와 게임 시간의 진행 속도는 변경하지 않는다.
- `node tests/mail-touch.cjs`는 창구와 비행장 바로가기로 시작해 도중 착륙, 화면 회전, 사진 저장, 양방향 소인, 엽서 다운로드와 재접속을 검사한다. `node tests/mail-resume.cjs`는 지도에서 출발해 비와 눈, 자동 경유지 복원과 해제, 뚝섬역에서 서울숲 코스로 이어 걷기를 확인한다.
- 전후 화면은 `FROM=5 TO=성수 MARKS="6840 7290 7340 7640" node tests/west-walk.cjs`로 비교한다. 이 검사는 로컬 보행 계산을 가속한다.

## 도자기 산책

기존 [OpenStreetMap](https://www.openstreetmap.org/copyright) 북촌–익선동 1.64 km 경로를 양방향으로 쓴다. `pottery`와 `potteryback`에서는 같은 경로에 도자기 체험 세 곳을 차례로 지정한다. 일반 0–4 코스의 저장 번호와 경로 정점은 그대로다. 한 곳씩 고르는 기능도 유지한다. 실내를 불러올 때는 바깥 거리와 안내를 보존하고 나올 때 입력 방향과 위치를 복구한다.

지도 건물 외벽 19면에 상점과 전시 70칸, 별도 벽면 두 곳에 조각보를 맞췄다. 20개 장식 줄의 양 끝은 맞은편 건물에 걸쳐 있다. 상호, 도자기, 인물과 내부는 게임용 창작물이다. 공방과 다실 두 곳에 들어갈 수 있다. 그릇은 단면 곡선을 회전시킨 입체 메시로 만들고 둘레를 따라 무늬를 입힌다. 모양과 무늬 각 세 가지, 유약 네 가지와 너비 21단계를 정수로 기록한다. 이 브라우저에 최근 완성한 서로 다른 열두 점을 보관한다.

- `node tests/pottery.mjs`는 756개 조합의 저장과 복원, 외벽과 출입구, 본선 표본 16,450개, 전시대와 겹친 이전 저장 위치 128개에서 빠져나오는 동작을 검사한다.
- `node tests/pottery-touch.cjs`는 조이스틱으로 실내를 걷고 너비를 바꾼 청자와 백자를 만든다. 취소한 작품은 저장되지 않아야 한다. 다시 접속해 안국 전시작을 바꾸고 익선동에서 꽃차를 우려 앨범에 담는다.
- `GUIDED=1 MOBILE=1 node tests/pottery-walk.cjs`와 `GUIDED=1 REVERSE=1 node tests/pottery-walk.cjs`는 본선을 처음부터 끝까지 걷는다. 조이스틱 또는 키보드로 출발한 뒤 달리기와 따라 걷기를 사용하고, 상점 두 곳에 걸어 들어가 작품과 차를 만든다. 위치와 시간을 바꾸지 않는다. `GUIDED`를 빼면 각 경유지를 지도에서 하나씩 선택한다.
- `node tests/pottery-resume.cjs`는 세로 화면에서 공방에 도착한 뒤 안내 복원과 개별 선택 전환을 확인한다. [같은 지점에서 전후 화면 비교](../shots/seoul/README.md#북촌에서-익선동까지-도자기-산책)는 `FROM=0 TO=익선동 MARKS='228 517 755 1518' node tests/west-walk.cjs`로 촬영한다.

## 청계천 등불길과 열 동네 사이의 연결

`districts/creekpath.js`는 광화문에서 청계천으로 가는 기존 [OpenStreetMap](https://www.openstreetmap.org/copyright) 경로의 마지막 751.44 m를 양방향으로 사용한다. 기존 본선의 정점과 저장 번호는 그대로다. 물 위의 세 등과 상호는 게임용 창작물이다. 실제 축제 전시나 영업 중인 점포의 위치를 나타내지 않는다. 기존 건물 22개 벽면에 진열창 69칸을 맞추고 청계천로에 매대와 작은 가게 14곳을 추가했다. 등불 사진관은 은호와 대화하는 야외 가게다.

- `node tests/creek.mjs`는 열 동네의 코스 33개가 해당 출발점에서 시작하는지, 정방향과 역방향 보행선이 일치하는지 확인한다. 건물과 경로의 간격, 수면 안쪽 등불 배치와 촬영할 때 인물이 서는 땅도 검사한다.
- `node tests/city-joins.cjs`는 실제 서울 지도에서 열 곳을 각각 열고 안내 종료 후 두 지도 탭을 오간다. 인접 코스를 선택해 출발 좌표와 저장값을 비교한다. `node tests/hill-joins.cjs`는 기존 신촌·이대·서대문역 연결과 재접속을 검사한다.
- `MOBILE=1 node tests/creek-walk.cjs`와 `REVERSE=1 node tests/creek-walk.cjs`는 조이스틱 또는 키보드로 출발해 게임의 달리기와 따라 걷기로 네 곳을 차례로 들른다. 정방향에서는 도착한 자리에서 을지로로 이어 간다. 보행 중 좌표나 시간을 덮어쓰지 않는다.
- `node tests/creek-touch.cjs`와 `NIGHT=1 node tests/creek-touch.cjs`는 터치 화면에서 각 지점으로 바로 들어가 세 등불의 동작과 촬영을 시험한다. 가로·세로 앨범 사진, 인화 파일, 도장, 재접속 뒤 위치와 사진관을 검사한다. `node tests/stream-wish.cjs`는 기존 소원등을 검사한다. [플레이와 수정 전후 화면](../shots/seoul/README.md#청계천-등불길)

## 산책 중 들를 곳

- `waystops.js`는 고정된 상점 입구와 촬영 지점을 현재 경로에 수직으로 투영한다. 투영점까지의 거리를 목록에 표시한다. 본 코스에 정점을 끼우지 않으므로 이전 저장의 구간 번호가 유지된다. 길에서 105 m 이내인 장소만 제안하고, 갈림길에 도착하면 불러온 지도의 실제 충돌 판정을 이용해 진입 경로를 구한다. 지도에서 고른 한 곳을 다녀오면 다음 장소를 고를 수 있다.
- `node tests/waystops.mjs`는 열 동네의 방향별 90가지 조합과 지역 산책로 85개에서 경유지 120곳과 서로 다른 갈림길 150개를 확인한다. 원본 지도와 게임 상가 외곽을 기준으로 갈림길에서 접근하고 복귀할 수 있는지 계산한다. 실행 중 나타나는 가판대와 카메라 구도는 브라우저에서 따로 검사한다.
- `node tests/waystops.cjs`는 모바일 Chromium 터치 에뮬레이션으로 청계천에서 잠실 방면을 선택하고, 새로고침 후 을지 활판소까지 따라 걸어 상인에게 말을 걸고 실내에 들어갔다가 원래 구간으로 복귀한다. `FROM=5 TO=8 STOP='을지로 빛마당'` 또는 `FROM=9 TO=7 STOP='롯데월드타워'`로 다른 지점을 고를 수 있다. `AUTO_RETURN=1 node tests/nearby-detour.cjs`는 청계천 반대편에서 복귀 도중 다시 접속하는 경우를 검사한다.
- `node tests/waystops-pc.cjs`는 서대문역부터 전차 앞까지 키보드와 게임의 따라 걷기를 사용해 이동하고 촬영 구도를 확인한 뒤 새문안길에 복귀한다. 브라우저 검사는 출발 후 좌표를 덮어쓰거나 게임 시계를 가속하지 않는다.
- `FROM=7 TO=9 STOP='홍대 레드로드' node tests/waystops.cjs`는 홍대에서 출발해 약 424 m를 걷고 공연을 열어 사진 모드와 코스 복귀를 확인한다. 첫 비교 화면까지 약 350 m를 이동하므로 게임에서 달리기를 켜도 30초 이상 걸린다. `tests/ahyeon.mjs`는 마지막 모퉁이의 건물 앞면과 진열창 여유 폭을 확인한다.

## 우산과 빗길

- [을지 활판 골목](https://seoul-walk-pink.vercel.app/?street=euljiprint)에서 **시간과 날씨 → 여름 → 22시**로 간판과 젖은 노면을 확인한다. 서울의 도로와 건물은 기존 지도에 따랐다. 활자 등과 판화, 가게는 건물 2062400의 남쪽 벽을 기준으로 배치한 창작물이다. 보행로에 지주나 충돌 영역을 추가하지 않았다.
- `districts/rainlight.js`가 48m 구역별 조명과 진열창, 기존 간판 도형과 텍스처를 사용한다. 관찰자에서 거울상까지의 광선과 바닥의 교점을 구하고 표면에서 흔들림을 더한다. 가까운 빛만 표현하는 근사 효과다. 건물 전체나 사람, 차가 거울처럼 비치지 않으며 다른 물체가 광원까지의 빛을 가리는 과정은 생략했다. 빗방울과 최근 세 발자국은 바닥 셰이더에서 같은 세계 좌표와 시각을 공유한다.
- `umbrella.js`는 옷을 바꿔도 한 개의 우산을 재사용한다. 우산 색은 `wander.v2`의 `umbrella`에 저장하며 예전 기록은 유리 우산으로 시작한다. `tests/rainwalk.cjs`는 여름 밤을 선택하고 실제로 골목을 걸어 인쇄소를 출입한 뒤 촬영, 앨범, 재접속, 날씨와 색 변경, 홍대에서 잠실 방향으로 출발하는 과정을 검사한다. 기본 실행은 모바일 Chromium 터치 에뮬레이션이며 `PC=1`로 키보드를 사용한다. `BASE_URL`로 공개판을 지정할 수 있다. 홍대의 600회 requestAnimationFrame 간격은 브라우저 프레임 콜백의 표본이다. 실기기 GPU 속도와 발열을 대신하지 않는다.
- `node tests/rain-hosts.cjs`는 열 동네에서 각각 출발해 가로와 세로의 말풍선 중심이 올바른 대화 버튼인지 확인하고 두 화면에서 직접 터치한다. `node tests/downtown.mjs`는 골목 명칭의 적용 범위, 17개 건물 벽과 두 진입로를 확인한다.
- [빗길 비교 화면](../shots/seoul/README.md#상점과-가로등이-비치는-길)은 `WEATHER=1 SEASON=1 MINUTES=1320 FROM=7 TO=광화문 MARKS="32" node tests/west-walk.cjs`로 재촬영한다. 을지로는 `FROM=5 TO=성수 MARKS="518"`, 잠실은 `FROM=9 TO=성수 MARKS="873"`를 사용한다. 이 비교 도구에서는 이동 계산만 가속하므로 성능 및 완주 기록과 분리한다.

## 을지로3가에서 충무로로 건너기

- `tools/eulji.py`의 `chungmuro`는 을지로–성수, 을지로–남산과 방산시장 코스가 공유하는 시작 부분의 보행선을 바꾼다. 기존 꼭짓점 수를 유지하며 3번 출구와 건물 외곽을 따라 두 보도를 잇는다. 이 교차로의 횡단보도는 내려받은 자료에 없어 게임용으로 그렸다. 원본 교통 자료와 분리해 `loadTransit`에서만 더한다. 극장, 상점, 작품과 이동 경로는 실제 영업 정보나 길 안내로 쓸 수 없다.
- `node tests/chungmuro.mjs`는 진행 방향과 같은 구간 재통과를 구별한다. 방향별 여정 46개에서 54번의 통과, 이전 좌표 810개, 보행선과 양옆 80cm에 걸친 표본 8,115개를 확인한다. 횡단보도를 제외한 보도의 중심선과 차량 중심 궤적의 최소 간격은 4.31m다. `tests/cloth-restore.cjs`는 지난 버전의 예시 저장 12개를 별도 Chromium에서 다시 연다.
- `node tests/touch-turns.cjs`는 화면 회전과 조이스틱만으로 을지로부터 모퉁이 23곳을 지나간다. `node tests/theatre.cjs`는 극장 바로가기에서 촬영, 앨범, 새로고침을 확인한다. `PC=1`로 노을을, `SNOW=1`로 눈 내리는 밤을 검사한다. [화면 비교](../shots/seoul/README.md#충무로-골목극장)에서 비교 촬영과 일상 속도 보행을 구분했다.

## 익선동에서 종로와 수표교 건너기

- `tools/route_seoul.py`에서 `tools/jongno.py`를 호출한다. 지도 원본의 종로 횡단 보행로 두 곳을 그래프에서 확인하고 길이가 1,006 m인 익선동–청계천 코스와 1,182 m인 익선동–을지로 코스에 적용한다. 서쪽은 수록된 횡단보도 전체를 따른다. 동쪽은 차로 사이 보행로를 양쪽 보도까지 연장했다. 삼일대로와 수표교 양안의 횡단 표시, 보도 연결선과 조명은 게임용이다. 지도를 다시 만들 때 `jongno-data.js`도 함께 갱신한다.
- `node tests/jongno.mjs`로 세 구간의 진행 방향과 1,192개의 이전 저장 지점, 보행선 양옆 68cm까지 23,193개 위치, 보행로와 나란한 차량 동선을 검사한다. 차로에 평행한 지점에서 가장 가까운 차량의 예상 중심까지 최소 5.03 m다. `JONG=1 node tests/cloth-restore.cjs`는 별도 브라우저에 여섯 가지 옛 저장 예시를 넣고 양방향으로 복원한다.
- `PAIR=4-2 node tests/touch-turns.cjs`로 익선동부터 청계천까지 조이스틱만으로 걷는다. `2-4`, `4-5`, `5-4`도 지원한다. 화면 드래그로 시야를 돌리고, 모퉁이마다 지도를 열어 일반 저장 좌표를 읽는다. 위치를 덮어쓰거나 따라 걷기를 켜지 않는다.
- `WALK=1 node tests/seal.cjs`는 지도에서 낙관방을 경유지로 고른다. 따라 걷기로 도착해 낙관 두 가지를 만들고 세 번째는 취소한다. 사진을 저장하고 새로고침한 뒤 이전 도장의 PNG를 내려받고 청계천까지 걷는다. `PC=1`로 PC 화면을 확인한다. `SUPYO=1 node tests/theatre.cjs`는 물고기등 바로가기와 세로·가로 촬영을 확인한다. [비교 사진](../shots/seoul/README.md#종로-낙관방과-수표교-물고기등)에는 두 방식의 보행과 가속 촬영을 따로 표시했다.

## 왕십리로의 별밤극장

- `marquee.js`는 11-2 타일의 건물 10870200에서 서쪽 변 한 곳만 사용한다. 모퉁이 너머의 기존 가게와 도로를 유지한다. 극장, 은결과 영화 포스터는 게임에서 만든 설정이다. 상영관 내부나 영화 재생 기능은 없다.
- `node tests/jungnang.mjs`는 28.8 m 벽면, 매표소 접근 거리, 기존 저장 위치를 검사한다. `node tests/marquee.cjs`는 가로·세로 터치 화면에서 포스터 세 장을 저장하고 지도를 다시 열어 수첩의 제목을 확인한다. `PC=1 NIGHT=1`이면 우천 야간에 키보드로 창구에서 떨어졌다가 걸어가 상호작용한다.

## 건대입구 하늘 연못 상가와 그림방

- `districts/pondlane.js`는 14-5 타일의 건물 423800과 423700에서 네 변 189.0 m만 골라 쓴다. 벽을 따라 나눈 전시창 11개와 상가 9개는 각 구역이 중심점을 소유할 때 한 번만 생성한다. 기존 길과 건물 충돌선은 유지한다. 게임 속 상호와 전시 내용은 창작이다.
- 기존 책·엽서·도자기 노점 9곳의 위치와 카운터를 유지한다. 그림방은 세 가지 물감과 이름을 `wander.v2.pondFish`에 저장한다. 그림과 3D 금붕어는 이 값으로 복원한다. 색을 바꾸면 이전 모형의 자원을 해제한다. 연못으로 이동할 때는 내 주변 지도의 보행 경로를 사용한다.
- `node tests/pondlane.mjs`는 원본 건물 변과 구역 경계, 그림방 방향과 연못 보행 경로를 검사한다. `node tests/fishpaint.cjs`는 그림방에서 연못까지 갔다가 가게로 돌아와 색과 이름을 바꾸고, 재접속해 수첩에서 엽서를 저장한다. `NIGHT=1`로 밤비, `PC=1`로 키보드 보행을 검사한다. `node tests/pondstalls.cjs`는 주변 여덟 곳을 차례로 걸으며 첫 번째 기념품을, `PC=1`에서는 두 번째 기념품을 고른다.
- `MOBILE=1 FISH=1 node tests/transfer-walk.cjs`는 성수역에서 자양로까지 조이스틱과 따라 걷기로 이동하고, 하늘 연못과 해파리길에서 사진을 찍는다. `WEATHER=rain node tests/across-seoul.cjs`는 여름 밤 10시에 홍대에서 잠실까지 달리기와 따라 걷기로 이동한다. 두 검사 모두 좌표와 프레임 시간을 덮어쓰지 않는다. 공개판은 `BASE_URL=https://seoul-walk-pink.vercel.app/`을 지정한다.

## 잠실대교 남단의 바람꽃 정원

- `districts/windpath.js`는 송파 은행길의 첫 다섯 점에서 잰 거리와 보도 바깥 방향의 간격으로 네 구역의 꽃 13개를 배치한다. 화단은 걷는 길과 분리하고 기둥에만 충돌을 적용한다. 접은 날개의 삼각 면은 축을 중심으로 돌고, 억새는 구역마다 한 번에 그리며 끝으로 갈수록 크게 흔들린다.
- `node tests/songpa-sections.mjs`는 지도 도로 외곽에서 화단의 원형 받침까지 3 m 이상, 보행 중심선까지 3.9 m 이상 떨어졌는지 검사한다. 한강 물빛길의 경유지 14곳이 세 구간을 이어 걸었을 때와 같은 순서인지 확인한다.
- `node tests/windgarden.cjs`는 잠실대교 남단에서 조이스틱으로 출발하고 정원을 경유지로 지정해 게임의 따라 걷기로 도착한다. 인물 표시 전환, 앨범 저장, 새로고침과 다음 경로점까지의 이동을 검사한다. `PC=1`은 키보드, `NIGHT=1`은 겨울 밤눈, `DIRECT=1`은 바로가기에서 촬영과 복원을 검사한다.
- 로컬에서 `STREET=songpawalkback MINUTES=1080 MARKS="4 23 44 67 90 110 127 145 166" node tests/west-walk.cjs`로 이동 계산을 가속해 비교했다. 90 m 지점에서 한 프레임의 삼각형 수는 정원 설치 전 179,054개, 첫 정원 295,654개, 봉오리와 줄기 최적화 후 206,446개였다. 당시 그리기 호출은 각각 187, 197, 198회였다. 보행자와 차량 위치에 따라 달라질 수 있는 한 프레임의 측정치다.

## 이대 옷장길의 배꽃 리본

- 기존 기념품 두 종류가 리본 상자에 표시된다. 처음 받은 리본은 바로 착용한다. 기존 수첩은 직접 고를 때까지 착용 상태가 바뀌지 않는다. `node tests/ribbons.mjs`로 중복 수집, 보관함, 저장 실패 시 복구를 확인한다.
- `node tests/ribbons.cjs`에서 모바일 조이스틱으로 옷장길을 약 10 m 걷고 두 리본을 받아 나리와 촬영한다. 이후 앨범, 시점과 위치 복원, 새로고침, 원래 산책에서 다시 달기를 확인한다. PC는 `PC=1`, 밤비는 `NIGHT=1`로 실행한다.
- `node tests/ahyeon.cjs`는 리본 가게와 그림방에서 가게별 상호작용 문구를 기다린다. 근처를 지나가는 산책 친구의 대화 버튼도 같은 클래스를 쓴다.

## 이대에서 북아현까지 고양이의 실타래

- `threadwalk`와 `threadwalkback`은 그림책 언덕 보행선 중 이대 옷장길에서 북아현 팝업북 앞까지 883.53 m를 쓴다. 기존 긴 코스의 정점과 저장 구간 번호는 그대로다. 전용 코스에서는 벽화 네 곳에 순서대로 멈추고, 사용자가 다른 경유지를 고르면 그 선택을 저장한다.
- `districts/threadwalk.js`는 게임 상가의 옆벽과 같은 치수로 벽화 중심을 계산한다. `districts/threadart.js`의 그림은 거리 블록의 기존 간판 텍스처와 수첩 엽서에서 함께 쓴다. 프레임마다 다시 그리지 않는다. 보행자 위치를 유지하면서 사진 모드에서만 캐릭터를 벽화 옆에 세운다.
- `node tests/threadwalk.mjs`는 도로 연결, 양방향 경유지, 상가 외벽 네 곳, 화면 비율 세 종류에서 카메라와 건물의 충돌, 촬영 후 복귀를 검사한다. `node tests/waystops.mjs`는 지역 산책 63개와 열 동네의 출발·도착 조합 90개를 검사한다.
- `TOUR=1 node tests/threadwalk.cjs`는 조이스틱으로 출발해 따라 걷기로 완주한다. 두 번째 벽화에서 지도를 다시 열어 저장된 위치에서 이어 걷고 앨범 네 장, 완주 도장과 PNG 다운로드를 확인한다. `REVERSE=1 PC=1 NIGHT=1 node tests/threadwalk.cjs`는 눈 오는 겨울밤 키보드로 출발한다. 옵션을 생략하면 2.33 km 그림책 언덕에서 네 경유지를 직접 골라 사진을 찍는다. 브라우저 검사는 좌표나 게임 시계를 덮어쓰지 않는다.
- 로컬 전후 비교에만 `STREET=hillwalk MINUTES=1070 MARKS="5 9 12 16 202 210 218 224 230 428 436 443 448 454 738 744 751 757 763" node tests/west-walk.cjs`로 이동 계산을 가속했다. 각 사진의 위치는 로그에서 비교한다. 이 수치는 실제 프레임 측정에서 제외한다.

## 돈의문 매표소에서 서울 전차 381호까지

- `tramwalk`와 `tramwalkback`은 새문안길의 돈의문 구간과 기존 지도 타일 `6-2`의 박물관 쪽 보행로를 잇는다. 298.28 m 구간의 정방향·역방향을 만들며 기존 장거리 코스의 정점은 유지한다. 지도와 전차 전시 위치는 © OpenStreetMap contributors 자료를 사용한다. 매표소, 상점 진열, 기념 승차권과 정원은 게임용 창작물이다.
- `node tests/tramwalk.mjs`는 양방향 코스 연결과 도로 폭, 통행 가능 여부, 사진 속 인물 위치, 승차권 중복 발급과 저장 실패 시 복구를 검사한다. 경로를 9 cm 이하 간격으로 나눠 3,331회 검사한다. 스트리밍 장식과 카메라는 브라우저에서 별도로 확인한다.
- `node tests/tramwalk.cjs`는 터치로 출발하고 전차를 향해 따라 걷는다. 매표소에서 승차권 두 장을 받고 달빛 전차 검표, 두 구도 전환, 앨범 저장, 새로고침 후 수첩 복원과 PNG 저장을 검사한다. `NIGHT=1`은 밤 10시 비, `PC=1 REVERSE=1`은 키보드로 출발해 매표소를 거쳐 돈의문까지 걷는다. `node tests/route-header.cjs`는 긴 실제 도로 이름과 방향 안내, 지도 메뉴가 10개 화면 크기에서 겹치는지 확인한다.
- 같은 자리의 전후 사진은 `STREET=donuimun MINUTES=1090 MARKS="24 82 93" node tests/west-walk.cjs`와 `STREET=tramwalk DIRECT=1 MINUTES=1090 MARKS="265 275 284" node tests/west-walk.cjs`로 찍는다. DIRECT 옵션은 지도에서 매표소 자동 정차를 해제한다. 이 비교 도구는 그림을 그리는 프레임 사이에 이동 계산을 여러 번 하므로 실제 보행 속도와 성능 측정에는 쓰지 않는다.
- `DISTRICT=1 STREET=tramwalk FRAMES=1 node tests/touch-turns.cjs`는 별도 브라우저에서 따라 걷기를 켜지 않고 터치 조이스틱과 카메라 드래그로 11개 중간점을 지나며 도착 후 산책 도장을 검사한다. 반대 방향은 `STREET=tramwalkback`을 쓴다. 지도에서 매표소 자동 정차를 해제하고 모퉁이마다 지도를 열어 일반 게임 저장 위치로 다음 터치를 정한다. 경로 좌표는 방향을 계산할 때만 읽는다.
- FRAMES 옵션은 조이스틱을 누른 동안의 브라우저 애니메이션 프레임 간격과 모퉁이의 JS 힙 사용량을 기록한다. 지도 열기와 스크린샷 시간은 제외한다. 실제 기기의 GPU 렌더링 시간이나 전체 메모리를 나타내지 않는다.

## 건대입구역 고래극장과 아차산로 물고기등

- 도로 196797 위에 건물 6161300 남쪽 아홉 번째 창의 중심을 투영해 촬영 지점을 잡았다. 지하철역과 상가의 외벽을 사용하고 수조와 물고기등은 창작했다. [전후 화면과 보행 기록](../shots/seoul/README.md#건대입구역-고래극장)을 참고하면 된다.
- `node tests/whaletheatre.mjs`는 2호선 교각과 외벽의 연결점 16쌍, 등 80개의 높이, 건물 옆벽 13개, 인물과 촬영 시야, 양방향 접근 경로 8개를 확인한다.
- `node tests/whale-photo.cjs`는 엄마만 찍었을 때와 아기 고래를 부른 뒤 물방울을 두 번 보낼 때의 도장, 화면 회전, 캐릭터 표시, 앨범 저장과 재접속을 검사한다. `NIGHT=1`은 비 오는 밤, `PC=1`은 마우스 조작, `WALK=1`은 일감호 코스 출발점부터 약 90 m를 화면 조이스틱으로 직접 이동한다.
- `MOBILE=1 FISH=1 WHALE=1 node tests/transfer-walk.cjs`로 성수역부터 자양로까지 2.95 km를 검사한다. 터치 조이스틱으로 출발하고 게임 내 달리기와 따라 걷기로 세 전시에서 촬영한 뒤 코스에 복귀한다. 브라우저 검사는 로컬 8945번 포트가 기본이며 `BASE_URL`에 마지막 슬래시까지 지정하면 배포판에서 실행된다.

## 한강북자전거길

- `districts/northbank.js`는 서울 지도에 포함된 한강북자전거길 59359의 39~106번 꼭짓점을 순서대로 사용한다. 북쪽 4개 대여소의 12개 방향별 코스를 남쪽 여의도 3곳과 분리했다. 저장된 여의도 대여소 번호 0~2는 그대로다. 북쪽은 3~6번이며 두 강변 사이를 수면 위 직선으로 잇지 않는다.
- `node tests/northbank.mjs`는 원본 선형, 대여소 입구와 저장 복원, 12개 교각, 8개 보행 접근 경로와 자전거길 중앙·좌우의 111,459개 표본을 확인한다. `node tests/cycle.mjs`는 여의도 구간, `node tests/east-markets.mjs`는 자양 상점 63곳의 양쪽 간판을 포함한 동쪽 상점 검사다.
- `NORTH=1 node tests/bike-ride.cjs`는 실제 지도에서 출발해 잠실대교 북단부터 성수 강변까지 달리며 프레임 간격과 자바스크립트 힙을 기록한다. 초기 조경 버전에서 19,368프레임의 중앙값과 95백분위는 각각 16.7 ms였고 힙 표본은 39~58 MiB였다. 이후 교량 두 곳의 조명과 강수 가림을 추가했다. 이 수치는 PC Chromium에서 얻었으며 그래픽 메모리와 실제 휴대폰 성능을 나타내지 않는다.
- `NORTH=1 APPROACH=1 node tests/cycle.cjs`는 자양로에서 1.10 km를 걸어 대여소에 접근하고 871 m를 주행한다. `APPROACH`를 빼면 대여소 앞에서 시작한다. `NORTH`까지 빼면 여의도 대여를 확인한다. `BASE_URL`에 끝 슬래시가 있는 배포 주소를 넣어 공개판을 검사할 수 있다.
- [같은 지점 비교](../shots/seoul/README.md#한강북자전거길과-자양로)는 로컬에서만 `STREET=northbike BIKE=성수 MINUTES=1135 MARKS="2071 2798" node tests/west-walk.cjs`로 재현한다. 반대 방향은 `STREET=seongsubike BIKE=잠실대교 MINUTES=1250 WEATHER=1 MARKS="1636 2347"`을 쓴다. 이 검사는 그리기 사이의 이동 횟수를 늘리므로 성능 측정에 사용하지 않는다.

## 서울숲에서 한강으로

- `python tools/forestbank.py raw.jsonl`로 기존 서울 추출본에서 호수 다리와 한강북자전거길 사이의 보행로를 다시 만든다. 원본 경로를 0.1 m 단위로 압축한 뒤 건물 및 수면과의 여유를 다시 검사한다. 기존 호수 다리의 중간 지점과 성수 대여소 입구를 포함한 게임 내 길이는 1,247.67 m다.
- 동쪽은 한강북자전거길 59359의 다음 선분과 잠실대교 보행로의 교차점에서 나눈다. 북단 대여소에서 자양로는 1,110.65 m, 남단은 1,079.07 m다. 기존 코스와 저장 지점의 순번은 유지한다. 대여소와 나비 정원, 조명은 게임용 창작물이고 보행교 51360은 도로 위에 데크와 난간을 그리는 평면 처리다. 실제 높이나 길 안내용 측량 자료를 제공하지 않는다.
- `node tests/forest-bank.mjs`는 강변 연결길 20개 방향의 시작점과 끝점, 반대 방향, 잘못된 지역 번호, 대여소 일곱 곳의 접근 범위, 도로 교차점과 지도 충돌 표본 99,795개를 검사한다. `node tests/forest-bank.cjs`는 지도 연결과 복원, 직접 조작과 따라 걷기 전환, 도장, 다음 코스를 검사한다. `ONLY=grovebankback`, `PC=1`, `WIDE=1`로 경로와 화면을 고를 수 있고 `SHORT=1`은 초반 조작까지만 확인한다.
- `node tests/grove-ride.cjs`는 호수에서 경유지를 고른 뒤 나비 사진 촬영과 앨범 저장, 재접속, 성수 강변까지 완주와 자전거 대여를 검사한다. `RIDE=1`은 자양 둔치에서 잠실대교 북단으로 달린 뒤 기념표와 남단 방향 도보 전환을 검사한다. `node tests/glasswing.cjs`는 성수 지도에서 정원을 열고 가을 노을, 여름비, 겨울눈 사진을 두 화면 방향으로 확인한다.
- `RIVER=1 node tests/forest-night.cjs`로 성수에서 호수까지 일반 속도로 달리며 브라우저 프레임 간격과 자바스크립트 힙을 기록한다. [같은 위치에서 비교한 사진](../shots/seoul/README.md#서울숲에서-한강으로)은 로컬에서만 `STREET=grovebank MINUTES=1090 MARKS="195 450 655 1116" node tests/west-walk.cjs`로 이동 계산을 반복해 촬영한다. 위치를 직접 지정하지 않는다.

## 뚝섬 나루와 자양 둔치

- 같은 OpenStreetMap 추출본에서 `python tools/inlets.py raw.jsonl`로 보행로를 만들고 `python tools/inletshops.py`로 게임용 상가를 배치한다. 대여소 입구의 2.3 m 연결부를 합친 게임 내 길이는 뚝섬 나루에서 건대입구역까지 2,147.97 m, 자양 둔치에서 자양로까지 2,026.35 m다. 영동대교 보행로와 자양 나들목은 평면 지도의 교차부에 난간과 방향 표지를 그린다. 실제 고도와 입체 교차 구조는 재현하지 않는다.
- 뚝섬 쪽 88곳, 자양 쪽 11곳은 지도에 빈 공간이 있는지 확인하고 만든 가상 상점이다. 이 가운데 노을빛 크레용, 물비늘 유리공방, 자양 달빵집에서만 새 대화와 선물 선택, 기념 촬영을 제공한다. `node tests/inlet-shops.mjs`로 간판 중복, 출입 위치, 촬영 공간, 여섯 선물과 양방향 표지를 확인한다.
- `ONLY=ttukwalk,ttukwalkback node tests/forest-bank.cjs`와 `ONLY=jaybank,jaybankback WIDE=1 node tests/forest-bank.cjs`로 양방향 완주와 다음 길 연결을 검사한다. `node tests/inlet-shops.cjs`는 경유지를 골라 따라 걷고 선물을 선택한 뒤 사진과 수첩을 복원한다. `JAY=1`은 자양 달빵집까지 걷는다. `DIRECT=1`은 세 상점의 바로 가기와 다른 선물 세 개를 검사한다.
- `INLET=1 node tests/forest-night.cjs`로 건대입구역에서 뚝섬 나루까지 게임의 달리기와 따라 걷기를 켜고 일반 속도로 이동한다. 세로에서 가로로 화면을 돌리며 20개 구간의 브라우저 프레임 간격과 자바스크립트 힙을 기록한다. [같은 위치의 전후 사진](../shots/seoul/README.md#뚝섬-나루와-자양-둔치)은 로컬에서 `STREET=ttukwalk MINUTES=1080 MARKS="1263 1531 1756" node tests/west-walk.cjs`와 `STREET=jaybank MINUTES=1080 MARKS="1009 1164" node tests/west-walk.cjs`로 이동 계산을 가속해 촬영한다.

## 여의도 대여소에서 한강공원까지

- `districts/yeouiwalk.js`는 여의도한강공원의 기존 출발점과 대여소 세 곳의 반납 지점을 잇는다. 서강 나루 1,204.92 m와 여의나루 100.42 m는 홍대와 남산 코스의 공원 쪽 선형을 재사용한다. 물빛광장 616.27 m는 한강남자전거길을 따라 마포대교 아래에서 보행로로 빠진다. 반납대 입구를 포함한 게임 속 거리다. 실제 길 안내를 위해 쓰지 않는다.
- `node tests/forest-bank.mjs`로 같은 추출본의 압축 지도 선분 99837, 181464, 8529와 합류 지점을 비교하고 세 대여소 사이 여섯 가지 자전거 도착 조합을 확인한다. 공원에서 출발할 때 기존 도시 간 경로의 점 순서와 저장한 위치는 바뀌지 않는다.
- `ONLY=sogangpark,narugateback node tests/forest-bank.cjs`, `WIDE=1 ONLY=mulbitparkback,narugate node tests/forest-bank.cjs`, `PC=1 ONLY=sogangparkback,mulbitpark node tests/forest-bank.cjs`는 각각 세로·가로 터치와 PC 키보드로 일반 게임 속도에서 직접 조작과 따라 걷기를 번갈아 사용한다. `node tests/yeoui-transfer.cjs`는 물빛광장에서 자전거를 빌려 여의나루에 반납한 뒤 공원까지 걷고 홍대 방향 안내를 시작한다. `BEFORE=1`은 변경 전 빌드에서 반납 지점 지도를 촬영한다.
- `node tests/yeoui-weather.cjs`는 지도에서 여름비와 겨울눈을 선택하고 양방향 완주 뒤 도장 복원을 검사한다. [여의나루 전후 사진](../shots/seoul/README.md#여의도-대여소에서-한강공원까지)은 로컬에서 `STREET=narugate MINUTES=1080 MARKS="19 50 69" node tests/west-walk.cjs`로 이동 계산을 가속해 촬영했다. 바람개비와 꽃등, 표지판은 게임 연출이다.

## 홍대에서 서강대교를 건너기

- `districts/sogang.js`는 기존 7–6 코스의 보행선을 서강대교 북단에서 두 구간으로 나눈다. 홍대에서 북단까지 1,878.00 m, 북단에서 서강 나루 반납 지점까지 1,536.27 m다. 길이는 게임 좌표 기준이며 원래 도시 간 안내의 꼭짓점이나 저장 순서는 바꾸지 않는다.
- 종이새 여울은 지도 보행로 62181의 마지막 선분에서 255 m 떨어진 지점이다. 두 구간의 기울기를 따로 계산해 조명 지지대를 난간 밖에 배치한다. 남단에서 한강남자전거길과 보행로가 교차하는 부분은 기존 평면 지도에서 열린 상태를 유지한다. 실제 높이나 입체 교차 구조는 재현하지 않는다.
- `node tests/sogang.mjs`는 원본 경로와 새 연결길의 일치, 3,717개 보행 표본, 49개 조명 구간 양쪽의 난간, 건물 15657900의 매점 위치와 세 상인의 촬영 공간을 검사한다. `node tests/forest-bank.mjs`와 `node tests/waystops.mjs`는 강변 연결과 전체 경유지의 접근 및 복귀를 검사한다.
- `ONLY=mapowalk,wingwalk WIDE=1 node tests/forest-bank.cjs`와 `ONLY=wingwalkback,mapowalkback PC=1 node tests/forest-bank.cjs`로 직접 조작과 따라 걷기, 지도 복원, 완주 도장과 다음 안내를 확인한다. `node tests/sogang.cjs`는 다리 북단에서 종이새와 강변 매점을 들러 대여소까지 간다. `PARK=1`은 소풍 바구니와 한강 라면을 들러 공원까지 가고 `OTHER=1`은 다른 선택지를 고른다. `DIRECT=1`은 두 곳의 공유 주소를 검사한다. `SOGANG=1 node tests/forest-night.cjs`는 달리기와 따라 걷기를 켜고 일반 게임 속도에서 세로·가로 화면의 프레임 간격과 힙을 기록한다.
- [거리별 전후 사진](../shots/seoul/README.md#홍대에서-서강대교를-건너기)은 로컬에서만 `STREET=wingwalk MINUTES=1210 MARKS="363 562 1156" node tests/west-walk.cjs`와 `FROM=7 TO=한강 MINUTES=1090 MARKS="3405" node tests/west-walk.cjs`로 이동 계산을 가속해 촬영한다. 이 사진을 찍은 실행은 성능 측정에 쓰지 않는다.

## 동대문 DDP에서 신당까지 퇴계로 수예길

- `districts/sindang.js`의 두 보행 코스는 기존 을지로–성수 보행선에 놓인 DDP 사진 지점에서 99~134번 꼭짓점을 지나 신당에 닿는다. 실제 길이는 833.28 m이며 게임은 미터 단위로 올림해 834 m로 표시한다. 지도상의 기존 꼭짓점과 저장 인덱스는 바꾸지 않는다. DDP에선 방산시장과 원단길로, 신당에선 왕십리와 행당동으로 이어갈 수 있다.
- `tools/songpa.py`의 `places((5,8),range(9,11),range(2,4),2168,53)`가 찾은 빈자리 중 열다섯 곳에 수예 상점 14곳과 고양이 수틀을 놓았다. 배치 자료는 OpenStreetMap 기여자 자료를 이용한 ODbL 1.0 데이터다. 수예길의 이름, 상점, 조형물과 소품은 게임용으로 만들었다. 신당 점포 30곳은 정면 상품에 맞춰 양쪽 벽에 그림 간판을 단다.
- `node tests/sindang.mjs`는 양 끝 연결과 양방향 경로, 보행 표본 8,389개, 15개 부지와 새 방문 지점, 저장 복원 위치, 두 리본과 세 노점을 검사한다. `node tests/east-markets.mjs`는 신당과 자양의 점포 옆면 양쪽에 그린 간판 186면과 출입구를 다룬다. `node tests/bangsan.mjs`는 서쪽에서 DDP에 도착했을 때 수예점으로 우회하지 않는지 확인한다.
- `node tests/sindang.cjs`는 실제 서울 지도에서 수예길을 선택해 두 곳에 들른다. 첫 번째 가게에서 새로 불러온 뒤에도 다음 방문지와 리본이 남아 있는지, 인물을 숨긴 사진으로 도장을 받지 않는지, 앨범에 사진을 담고 신당에서 행당동으로 이어갈 수 있는지 검사한다. `DIRECT=1 ROSE=1 HOUR=20 SNOW=1 node tests/sindang.cjs`는 눈 오는 밤의 두 공유 주소와 리본 상자를 확인한다.
- `node tests/sindang-stalls.cjs`는 신당에서 출발해 어묵과 찹쌀떡, 조각보를 고른 뒤 DDP까지 걷는다. `ONLY=ribbonwalk,ribbonwalkback node tests/forest-bank.cjs`는 지도 연결, 경유 생략과 복원, 직접 조작, 따라 걷기와 양쪽 도착을 확인한다. 키보드 검사는 `PC=1`, 세로·가로 야간 측정은 `STITCH=1 node tests/forest-night.cjs`로 실행한다. 브라우저 측정은 실기기 성능과 다를 수 있다.
- [같은 위치 전후 화면](../shots/seoul/README.md#동대문에서-신당까지-퇴계로-수예길)은 `FROM=5 TO=성수 MINUTES=1090 MARKS="2320 2440 2500 3100" node tests/west-walk.cjs`와 `FROM=8 TO=을지로 MINUTES=1200 MARKS="5363" node tests/west-walk.cjs`로 재현한다. 일반 속도 완주와 달리 이 비교에만 프레임당 이동 계산 횟수를 늘렸다.

## 뚝섬역과 성수역 사이의 고가길

- `sangwon.py`는 서울 원본의 아차산로 양쪽 자전거길(OSM way 1525647314, 1525647294)을 대조한다. 상원길 쪽에는 횡단 지점 노드가 있지만 두 자전거길을 가로로 잇는 보행선은 없다. 2호선 교각 사이의 32.3 m 건널목과 이면도로 세 곳의 줄무늬는 게임에서 추가했다. 원본 교통 레이어에는 넣지 않는다. 게임 속 길을 실제 보행 안내로 사용하지 않는다.
- `route_seoul.py`를 같은 추출본으로 실행하면 을지로에서 성수로 가는 경로의 세 꼭짓점이 바뀐다. 새 경로는 8,117 m, 홍대에서 잠실까지는 23,685 m다. `districts/sangwon.js`는 이전 저장 위치를 같은 방향의 새 구간에 대응시킨다. 공통 보도와 상점 방문 중인 위치는 그대로 둔다.
- `railframes`와 `railframesback`은 904.66 m를 양방향으로 안내한다. `railwalk`와 `railwalkback`은 기존 자유 경유 방식을 유지한다. 상점별 두 선물 중 하나씩 모으면 수첩 도장이 찍힌다. 전철 사진은 세 가게에서 찍은 원본을 앨범에 담은 뒤 만들 수 있다. 원본과 완성본은 브라우저에 각각 저장한다.
- `node tests/sangwon.mjs`는 보행 폭 5,490곳, 양방향의 이전 저장 위치 13,472개, 표지와 교각 간격, 여덟 가지 기념품 조합을 확인한다. `node tests/waystops.mjs`는 동네 간 90개 방향, 지역 산책 132개, 경유지 177곳과 갈림길 210개를 검사한다. 홍대에서 잠실까지는 116곳을 순서대로 확인한다.
- `node tests/railframes.cjs`는 실제 지도에서 세 곳을 따라 걷고, 첫 가게에서 재접속한 뒤 촬영과 저장을 이어 간다. `REVERSE=1 PC=1`은 반대 방향, `DIRECT=1 REPEAT=1`은 각 가게 바로 가기로 두 장씩 찍은 뒤 선택을 바꾼다. `DIRECT=1 SNOW=1 HOUR=20`은 겨울 야간을 확인한다. 편집기와 JPG 저장, 재접속과 원본 삭제가 검사 대상이다.
- `RAIL=1 REVERSE=1 PROFILE=1 HOUR=20 node tests/majo-roam.cjs`는 지도에 기록된 지점을 향해 터치로 방향과 조이스틱을 조작한다. 지도를 열어 저장 위치를 읽으며 좌표를 쓰지 않는다. 전진 입력 중 Chromium의 애니메이션 프레임 간격과 JS 힙만 표본으로 기록한다. 지도와 회전, 촬영 시간은 제외한다. GPU 메모리, 실기기 성능이나 장시간 누수 여부는 이 검사로 판단할 수 없다.

### 공개판 f60550b 보행 기록

[변경 내역](https://github.com/boinlee/Seoul-Walk/commit/f60550bf4138fd068986a0dbd46d60e30c92ecea)과 [게임 화면 비교](../shots/seoul/README.md#고가길-세-컷)를 함께 볼 수 있다.

- 공개 주소에서 변경된 게임 파일 21개의 바이트를 커밋과 대조했다. 성수에서 뚝섬역 쪽으로 야간에 따라 걷기를 끄고 터치로 905.4 m를 이동했다. 입력 사이에 지도를 열어 저장 위치를 읽었다. 별도의 로컬 PC 검사에서는 키보드와 마우스로 904.4 m를 걸었다.
- 공개판의 정방향 코스는 게임의 따라 걷기를 사용했다. 전파사에서 앨범에 저장하고 재접속한 다음 꽃집과 녹음실, 종점까지 진행했다. 비 오는 밤에는 가게 바로 가기로 각각 들어가 세 가지 JPG를 내려받고 앨범을 다시 열어 원본 삭제 후에도 완성본이 남는지 확인했다.
- 로컬 Chromium의 844 × 390 터치 에뮬레이션으로 야간에 역방향 906.0 m를 걸었다. 입력 중 4,862개 프레임 간격은 평균 59.8 fps, 95백분위 17 ms였고 100 ms 이상은 한 번이었다. JS 힙 표본 범위는 70~90 MiB였다. 실제 휴대폰의 배터리·발열·장시간 메모리 사용은 측정하지 않았다.

### 퇴계로 노점의 목적지 선택과 기념사진

- `districts/sindang.js`의 기존 조각보·찹쌀떡·꼬치 어묵 노점 좌표로 지도 경유지를 만든다. 코스에서 4.2 m 이내의 노점만 표시한다. 노점은 실제 지도 위의 게임 설정이며 실제 상인이나 영업 정보와 관계없다. 기본 수예길 자동 방문 순서를 유지하고 지도에서 선택한 경우에만 개별 안내로 바꾼다.
- `districts/cartportrait.js`에서 간판과 손에 드는 물건이 같은 모형을 공유한다. 보도 반대쪽에서 나무와 가로등이 렌즈를 막던 두 자리에는 낮은 꽃을 배치했다. 퇴계로81길의 꼬치 어묵 노점은 파라솔이 들어오지 않게 동쪽에서 촬영한다. 사진은 앨범에 직접 저장하며 수첩 도장은 각 노점의 선물 중 하나씩을 고르면 남는다.
- `node tests/cart-photos.cjs`와 `REVERSE=1 HOUR=20 node tests/cart-photos.cjs`는 지도 선택, 중간 재접속, 따라 걷기, 가로·세로 사진과 확대, 저장본 중앙의 색 분포, 기념품 여섯 가지, 수첩 도장과 종점 도착을 확인한다. 색 분포 검사는 기둥이 화면 중앙을 막는 오류를 찾는 보조 수단으로 사용하고, 사진 구도는 별도로 검토한다. `node tests/sindang.cjs`로 기존 리본 산책과 다음 코스 연결을 검사한다.

### 진행 방향에 맞는 기념품 안내

`districts/shoprecord.js`는 같은 가게의 두 선물을 한 번으로 세고, 아직 모으지 않은 가게 중 현재 산책 방향으로 가장 가까운 곳을 찾는다. 해당하는 가게가 앞에 없을 때는 수첩 순서로 하나를 골라 **남은 가게**로 표시한다. 지도의 선택과 길 안내는 바꾸지 않는다. `node tests/shoprecord.mjs`로 기념품 모음 7개의 방향, 이동 지점, 수집 상태를 조합한 600가지 경우를 검사한다.

### 북아현 팝업북에서 충정로까지 걸으며 등불 내리기

- `districts/lanternpath.js`는 기존 7 → 1 경로에서 팝업북의 보행선 투영점과 영화제 입구 사이 841.95 m를 잘라 쓴다. 원래 보행점 배열과 장거리 산책 저장 인덱스는 바꾸지 않는다. 북아현로14길과 경기대로9길의 도로는 지도 자료를 따르며, 동물 등불과 가게 29곳의 이름과 상품은 게임용으로 만들었다.
- Blender 4.5의 `bpy` 환경에서 `python blender/lanterns.py`를 실행하면 원본 장면과 `site/dist/assets/lanterns.glb`를 함께 만든다. 한지와 살대의 명암은 정점 색으로 굽는다. 등불이 있는 구역에서 처음 한 번 불러오며, 구역을 비울 때 공용 메시를 분리한다. 등불을 내릴 때도 저장되는 보행 좌표는 바꾸지 않는다.
- `node tests/lanterns.mjs`는 두 끝점, 세 경유지, 길 중앙과 양옆 25,368개 지점, 촬영 카메라 위치 801곳, 모델의 색과 높이, 사진 분류를 검사한다. `node tests/waystops.mjs`는 열 동네 사이 90개 방향과 지역 산책 134개, 들를 곳 180곳, 분기점 214곳을 검사한다.
- `node tests/hill-joins.cjs`로 인접 코스와 재접속을 확인한다. `PC=1 node tests/lanterns.cjs`와 `REVERSE=1 NIGHT=1 node tests/lanterns.cjs`는 게임의 따라 걷기로 세 정거장을 방문하고, 수첩과 앨범을 다시 열어 엽서 세 가지의 다운로드와 앨범 저장을 확인한다.
- `LAMPS=1 HOUR=22 RAIN=1 PROFILE=1 node tests/majo-roam.cjs`는 Chromium에서 조이스틱으로, `LAMPS=1 REVERSE=1 PC=1 node tests/majo-roam.cjs`는 키보드와 마우스로 24개 구간을 걷는다. 좌표를 쓰거나 시간 계산을 바꾸지 않는다. 성능 기록은 이동 중 브라우저의 애니메이션 프레임 간격과 JS 힙에 한정된다.
- [비교 화면](../shots/seoul/README.md#북아현-별동물-등불길)은 `hillwalk`에서 18시 02분에 1,265, 1,395, 1,436 m, `hillwalkback`에서 20시 11분에 715 m를 걸은 자리다. 이 비교 촬영만 화면당 이동 계산 횟수를 늘렸다.

### 서울 지도에서 출발지와 경로 검색

- `placefinder.js`의 검색 목록은 지도에 이미 등록된 열 동네와 코스·개별 출발지 319개에서 만든다. 동네 이름 두 개를 입력하면 기존 `connect`가 찾은 길을 출발 전에 보여 준다. 지도를 닫거나 검색을 취소하는 것만으로는 게임의 현재 위치와 안내가 바뀌지 않는다.
- `node tests/placefinder.mjs`는 열 동네 사이 90가지 방향과 한글 자모, 초성, 띄어쓰기, 이름 우선순위, 분류를 검사한다. `node tests/placefinder.cjs`는 320, 390, 568, 844, 1280 px에서 검색을 열고 좁은 화면에서 코스와 동네로 들어간다. 홍대에서 잠실로 가는 120개 경유지, 역방향 미리보기, 검색 취소 후 위치와 다음 경유지 유지도 확인한다.
- `node tests/atlas.cjs`와 `PC=1 node tests/atlas.cjs`는 검색 없이 목록을 넘기고 화면을 돌려서 경로를 선택하는 기존 동작을 검사한다.

### 행당 별고리 마당과 성동교 길 안내

- `districts/ringfair.js`의 체험 지점은 12-3 타일의 보행로 35067 위에 있다. 부스는 도로 4741과 보행로 188158 사이에 두었다. 별고리 마당, 축제 노점, 상점과 간판은 게임용 창작물이다. `districts/fairlane.js`의 상점은 건물 번호와 변의 시작점으로 실제 외벽에 맞춘다. 기존 길의 좌표나 저장한 구간 번호는 바꾸지 않았다.
- Blender 4.5에서 `blender/fair.py`를 실행하면 같은 폴더에 원본을 저장하고 프로젝트에 웹용 `site/dist/assets/fair.glb`를 만든다. 종이 조형물 도구는 `blender/paper_mesh.py`를 공유한다. 동물은 근처 구역에서 불러오며, 부스의 고리와 별은 Three.js로 움직인다.
- `node tests/ringfair.mjs`로 길 중앙과 양옆, 표지 기둥과 부스의 여유 공간, 외벽, 고리 판정과 수첩 저장 실패 시 복구를 검사한다. `node tests/waystops.mjs`는 동네 간 90방향, 지역 산책 134방향에서 경유지 181곳과 분기점 215개를 확인한다.
- 로컬 서버가 8945 포트에서 실행 중일 때 `WALK=campuswalk PC=1 node tests/ringfair.cjs`와 `WALK=campuswalkback NIGHT=1 node tests/ringfair.cjs`로 지도에서 경유지를 고른다. 따라 걷기로 부스에 도착한 뒤 실패, 명중, 중복, 재접속, 사진과 수첩을 확인한다. WALK를 생략하면 부스 앞에서 시작한다.
- `CAMPUS=1 RAIN=1 HOUR=22 PROFILE=1 node tests/majo-roam.cjs`는 조이스틱으로 이동한다. `CAMPUS=1 PC=1 REVERSE=1 node tests/majo-roam.cjs`는 마우스와 W 키로 반대 방향을 걷는다. 지도에서 현재 좌표를 읽어 보행 방향을 잡고 게임 안의 달리기를 사용한다.

### 홍대에서 잠실까지 거리 확인

- `tests/city-length.cjs`는 지도에 저장된 홍대, 광화문, 청계천, 을지로, 성수, 잠실 사이의 다섯 구간을 합산한다. 구간 번호는 테스트에서 지정하고 지도에 표시되는 거리와 비교한다. 측량값이 바뀌어도 브라우저 검사마다 이전 거리 문자열을 따로 수정할 필요가 없다.
- `node tests/through.cjs`는 양방향 경로 미리보기, 실제 입력, 재접속과 안내 종료를 확인한다. `node tests/local-pass.cjs`는 첫 구간에서 단거리 보행을 검사한다. `OFFLINE=1`은 이웃 경로 파일만 불러올 수 없는 상황을 재현한다.
- `WALK_ONLY=1 SHOTS=/tmp/seoul-walk node tests/across-seoul.cjs`로 홍대에서 잠실까지 일반 속도로 걷는다. 처음에 터치 조이스틱으로 출발하고 **따라 걷기**를 한 번 누른다. 화면을 찍을 때마다 달리기 버튼이 꺼져 있는지 검사한다. `WALK_ONLY`를 생략하면 게임의 달리기 버튼을 한 번 누른다. `REVERSE=1`은 반대 방향이다.
- 다섯 구간의 도장 순서, 잠실 도착 후 안내 종료, 수첩의 방향과 총 거리를 검사한다. 매번 비어 있는 `SHOTS` 폴더를 사용한다. `CAPTURE_MS`는 화면 표본 사이의 최소 간격이다. 위치 값은 마지막 자동 저장을 읽으므로 화면과 최대 수 초 차이가 난다. `samples.jsonl`의 `sec`는 시스템 시각 기준, `observedSec`는 장시간 공백을 뺀 단조 시계 기준이다. 표본 확인 주기가 30초를 넘거나 두 시계의 증가분이 10초 넘게 달라지면 공백으로 기록하고 도착해도 연속 검사에 실패한다.
- `node tests/street-recovery.cjs`는 북아현, `EAST=1 node tests/street-recovery.cjs`는 을지로에서 다음 지도를 여러 차례 차단한 뒤 다시 허용한다. 도로를 벗어나지 않고 기다리는지, 추가 입력 없이 경계를 넘는지 확인한다. `node tests/street-stream.cjs`는 홍대와 신촌에서 멀리 있는 지도 요청을 지연시켜 가까운 상점이 이미 보이는지 검사한다.
- 화면 비교는 별도 로컬 실행이다. `PAN=-120,-249 node tests/street-views.cjs`로 신촌로를 촬영한다. `HOUR=22 STREET=saemunan MARKS=797,832 node tests/street-views.cjs`로 새문안로의 같은 거리를 밤 10시에 촬영한다. 이동 거리를 읽어 안내 버튼으로 잠시 멈추는 방식이다. 이 화면을 무정차 완주 증거에 포함하지 않는다.
