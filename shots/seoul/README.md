# 서울 거리 산책 기록

[게임 열기](https://seoul-walk-pink.vercel.app/?map=seoul) · [지도와 코스 재현 방법](../../tools/SEOUL.md)

모든 이미지는 Chromium에서 촬영한 게임 화면입니다. 세로·가로 터치 화면은 휴대폰을 에뮬레이션했습니다. 직접 움직인 화면, 자동 보행 중의 화면과 출발지에서 시야를 비교하기 위해 같은 장소로 이동해 찍은 화면을 구분했습니다.

## 홍대에서 잠실까지 일반 걷기

**2027년 1월 2일 · 왕십리까지 약 13.63 km 확인**

홍대에서 터치 조이스틱으로 출발한 뒤 **따라 걷기**를 켰습니다. 달리기는 계속 끈 상태로 두었고 좌표나 게임 시간을 바꾸지 않았습니다. 로컬 Chromium의 가로 터치 화면(844 × 390)에서 진행했습니다.

광화문·청계천·을지로 도장을 받은 뒤 왕십리로에서 검사가 중단됐습니다. 마지막 화면에는 전체 23.68 km 중 **잠실까지 10.05 km**가 남아 있습니다. [보행 기록 CSV](through/walk.csv)에서 경과 시간과 남은 거리, 도장 순서를 확인할 수 있습니다. 성수와 잠실 도착, 완주 보상은 이 실행에서 확인하지 못했습니다.

| 광화문 도착 | 청계천 도착 |
| --- | --- |
| ![광화문 도착 안내와 다음 목적지 청계천](through/gwanghwamun.jpg) | ![청계천 도착 안내와 다음 목적지 을지로](through/cheonggye.jpg) |
| **을지로 도착** | **왕십리로에서 남은 거리 10.05 km** |
| ![을지로 도착 안내와 다음 목적지 성수](through/euljiro.jpg) | ![중단 직전 왕십리로 화면](through/wangsimni.jpg) |

아래 비교 촬영과 지도 복구 실험은 장거리 보행과 별도로 진행했습니다. [테스트 재현 방법](../../tools/SEOUL.md#홍대에서-잠실까지-거리-확인)을 참고하세요.

### 달라진 거리

같은 코스에서 위치와 시선을 맞춰 촬영했습니다. 왼쪽은 [수정 전 버전](https://github.com/boinlee/Seoul-Walk/commit/126c581185cc027bdd8d75f20d5c1bbd80c798c4), 오른쪽은 수정본입니다. 실제 도로와 건물의 윤곽은 그대로 두고 게임 안에 공연 포스터와 등불을 더했습니다.

| 장소 | 변경 전 | 변경 후 |
| --- | --- | --- |
| 홍대 기타 가게 앞 | ![맨벽만 보이는 골목](through/hongdae-before.jpg) | ![가게와 노점이 보이는 골목](through/hongdae-after.jpg) |
| 신촌로 상점가 | ![상점이 비어 있던 보도](through/sinchon-before.jpg) | ![건물에 맞춰 나타난 상점과 가로수](through/sinchon-after.jpg) |
| 악기 연습실 | ![반복되던 막대무늬](through/music-before.jpg) | ![악기별 포스터](through/music-after.jpg) |
| 별밤 소극장 모퉁이 | ![창문뿐인 모퉁이](through/theatre-before.jpg) | ![전구로 둘러싼 고양이 매표소](through/theatre-after.jpg) |
| 고양이 밴드 | ![같은 패턴이 이어지던 벽](through/encore-before.jpg) | ![고양이 밴드 공연 포스터](through/encore-after.jpg) |
| 밤 10시 새문안로 | ![방향을 알아보기 어렵던 밤거리](through/night-before.jpg) | ![청사초롱과 바닥 화살표](through/night-after.jpg) |
| 새문안로 횡단보도 | ![기존 횡단보도](through/zebra-before.jpg) | ![횡단보도 가장자리에 켜진 유도등](through/zebra-after.jpg) |

홍대와 신촌로 사진은 옆 구역 지도 응답을 늦추는 조건에서 찍었습니다. 필요한 도로와 건물 정보가 준비된 블록은 다른 지도의 응답을 기다리지 않고 가로등과 상점을 그립니다. 경계에 걸친 상점은 양쪽 데이터가 준비될 때까지 기다립니다.

### 다음 지도를 불러오지 못했을 때

북아현과 을지로에서 다음 지도의 요청을 연속으로 실패시킨 실험입니다. 예전에는 빈 땅까지 걸어간 뒤 **코스 복귀**로 바뀌었습니다. 이제는 앞으로 걸을 40 m의 지형을 확인하고, 아직 로드되지 않았다면 현재 길에서 기다립니다. 다시 연결되면 같은 지점에서 자동으로 출발합니다. 기다리는 중에도 **멈춤**을 누르거나 조이스틱을 움직일 수 있습니다.

| 북아현 | 변경 전 | 변경 후 |
| --- | --- | --- |
| 지도 응답을 막은 동안 | ![지도 경계까지 진행해 길을 벗어난 모습](through/lost-before.jpg) | ![길에서 지도를 기다리는 모습](through/lost-after.jpg) |
| 요청을 다시 허용한 뒤 | ![경로 이탈과 따라 걷기 해제](through/resume-before.jpg) | ![입력 없이 북아현 문고 앞을 지나는 모습](through/resume-after.jpg) |

| 을지로에서 응답을 기다리는 중 | 연결 복구 후 경계 통과 |
| --- | --- |
| ![을지로 지도 대기](through/east-before.jpg) | ![을지로를 계속 걷는 중](through/east-after.jpg) |

복구 화면은 같은 시점의 동작 차이를 보여주므로 인물의 위치가 서로 다릅니다. 로컬 서버의 지도 요청만 차단했으며 북아현에서 28회, 을지로에서 24회 실패시켰습니다. 영구적으로 연결이 끊기면 아직 받지 못한 구역으로 들어갈 수 없습니다.

## 신촌 달토끼 음반사

[명물길에서 출발](https://seoul-walk-pink.vercel.app/?street=easttoy) · [이대에서 출발](https://seoul-walk-pink.vercel.app/?street=easttoyback) · [음반사 앞에서 시작](https://seoul-walk-pink.vercel.app/?street=moonrecord)

**지도 → 코스 전체 → 들를 곳**에서 **신촌 달토끼 음반사**를 선택하면 가게 앞까지 걸어갈 수 있어요. **음반 재킷 만들기**를 누른 뒤 색깔 버튼으로 A·B·C를 고르세요. 셔터를 누르면 촬영한 장면이 재킷에 들어가요. **앨범에 담기**를 누르면 이 브라우저에서 다시 꺼내 볼 수 있습니다.

| 노을 한 바퀴 | 비 갠 신촌 | 별빛 막차 |
|---|---|---|
| ![달래와 노을 사진](sinchon-record-noeul.jpg) | ![빗길에서 만든 재킷](sinchon-record-rain.jpg) | ![인물을 숨기고 찍은 재킷](sinchon-record-star.jpg) |

실제 도로와 건물 외벽에 맞춰 게임 속 가게를 만들었습니다. 진열창 17곳과 음반사, 길 안내 벽화 6점, 전구 줄 7개가 명물길과 신촌역로를 따라 이어집니다. 아래는 신촌 산책 코스에서 같은 거리만큼 이동한 뒤 상점 쪽으로 시선을 돌려 찍은 화면입니다. 위치별 비교 촬영에서는 이동 계산을 가속했습니다. 방향별 18곳에서 두 버전의 위치를 대조했습니다.

| 지점 | 변경 전 | 변경 후 |
|---|---|---|
| 신촌 출발 539 m | ![비어 있던 모퉁이](sinchon-record-bend-before.jpg) | ![기타와 토끼 길그림](sinchon-record-bend.jpg) |
| 신촌 출발 556 m | ![상점 옆의 유리벽](sinchon-record-corner-before.jpg) | ![현악기 수리실과 오선지 서점](sinchon-record-corner.jpg) |
| 신촌 출발 594 m | ![기존 사진관](sinchon-record-store-before.jpg) | ![움직이는 토끼와 턴테이블](sinchon-record-store.jpg) |
| 이대 출발 386 m | ![밤의 신촌역로](sinchon-record-night-before.jpg) | ![플랫폼 서림과 첫차 엽서](sinchon-record-night.jpg) |

### 비 오는 날의 음반사

[달토끼 음반사 앞](https://seoul-walk-pink.vercel.app/?street=moonrecord)에서 **시간과 날씨 → 22시 → 여름 → 비**로 맞췄습니다. 산책자의 위치와 방향을 그대로 두고 가로 844 × 390, 세로 390 × 844 화면을 비교했습니다. 촬영 버튼을 누르기 전에도 달래의 두 눈과 가게 이름이 보입니다.

| 우산이 얼굴을 가리던 화면 | 카메라 위치와 화각을 조정한 화면 |
|---|---|
| ![가로 화면 수정 전](sinchon-umbrella-wide-before.jpg) | ![가로 화면 수정 후](sinchon-umbrella-wide.jpg) |
| ![세로 화면 수정 전](sinchon-umbrella-tall-before.jpg) | ![세로 화면 수정 후](sinchon-umbrella-tall.jpg) |

## 행당 별고리 마당

[행당동에서 출발](https://seoul-walk-pink.vercel.app/?street=campuswalk) · [성동교에서 출발](https://seoul-walk-pink.vercel.app/?street=campuswalkback) · [별고리 마당 바로 가기](https://seoul-walk-pink.vercel.app/?street=ringfair)

**지도 → 코스 전체 → 들를 곳**에서 행당 별고리 마당을 고르면 축제 앞에서 안내가 멈춥니다. 오리, 고양이, 펭귄 위로 별이 지나갈 때 **던지기**를 눌러 보세요. 다른 날에 이어서 세 고리를 완성해도 됩니다. 세 친구를 모두 맞히면 간판에 금메달이 달리고 수첩에 기록됩니다.

| 노을 속 기념사진 | 눈 오는 밤의 금메달 |
|---|---|
| ![노을과 축제 부스](rings-pose.jpg) | ![눈 오는 밤 고리 세 개 성공](rings-snow.jpg) |

실제 서울 지도에서 가져온 길과 건물 외벽에 상점 열 곳과 양방향 안내 표지 여섯 곳을 더했습니다. 가게 이름과 축제는 게임을 위해 만들었습니다. 아래 비교는 같은 코스에서 이동 계산을 가속하고 두 방향에서 각각 26번 멈춰 촬영한 화면 중 일부입니다. 거리 기준은 각 방향의 출발점입니다.

| 위치 | 변경 전 | 변경 후 |
|---|---|---|
| 성동교에서 254 m | ![빈 광장](rings-0-old.jpg) | ![별고리 부스](rings-0.jpg) |
| 행당동에서 280 m | ![그림전 옆 벽](rings-1-old.jpg) | ![레코드 가게와 공연 안내](rings-1.jpg) |
| 행당동에서 316 m | ![나무 때문에 카메라가 인물로 붙던 자리](rings-2-old.jpg) | ![같은 방향으로 돌아본 골목](rings-2.jpg) |
| 행당동에서 352 m | ![건널목 앞](rings-3-old.jpg) | ![성동교 안내와 밝아진 모퉁이](rings-3.jpg) |

아래 두 장은 자동 안내를 끄고 걷는 모습입니다. 지도에서 위치를 읽으며 매번 방향을 바꿨습니다. 터치 조작은 844 × 390 Chromium 에뮬레이션에서 553.8 m, 마우스와 W 키는 1280 × 720에서 반대 방향으로 551.7 m를 이동했습니다. 경로 길이는 지도에서 약 552.4 m입니다.

| 비 오는 밤의 조이스틱 이동 | 해 질 무렵의 키보드 이동 |
|---|---|
| ![조이스틱으로 걸어온 횡단보도](rings-rain.jpg) | ![성동교에서 출발해 도착한 축제 마당](rings-keys.jpg) |

## 지도에서 장소와 경로 찾기

[실제 서울 지도](https://seoul-walk-pink.vercel.app/?map=seoul) 위쪽 **찾기**에서 가고 싶은 곳을 검색하세요. 지도로 돌아가면 안내 중이던 경로가 유지돼요. 새 출발지를 누르면 그곳으로 이동합니다.

| 검색을 넣기 전 | 상단 찾기 버튼 | 양방향 코스 검색 |
|---|---|---|
| ![기존 지도](finder-before.jpg) | ![작은 화면에서 지도와 찾기](finder-map-320.jpg) | ![북아현과 충정로 출발 코스](finder-results-320.jpg) |

| ㄷㅌㄲ로 두 곳 찾기 | 홍대에서 잠실까지 | 길을 보고 들를 곳 선택하기 |
|---|---|---|
| ![초성 검색 결과](finder-initials.jpg) | ![두 동네로 경로 검색](finder-pair.jpg) | ![출발 전 전체 경로와 119개 후보지](finder-preview.jpg) |

## 북아현 별동물 등불길

[북아현 팝업북에서 출발](https://seoul-walk-pink.vercel.app/?street=lanternwalk) · [충정로에서 출발](https://seoul-walk-pink.vercel.app/?street=lanternwalkback)

화면 위의 **따라 걷기**를 누르면 등불마다 한 번씩 멈춰요. **등불 내리기**를 누르고 **하늘로 올리기**와 **곁으로 내리기**로 구도를 바꿔 보세요. 사진을 찍은 뒤 **앨범에 담기**를 눌러야 여행 앨범에서 엽서에 넣을 원본을 고를 수 있어요.

| 기존 골목 | 등불과 새 가게 |
|---|---|
| ![북아현로14길](hill-lights-0-old.jpg) | [![달토끼와 떡방](hill-lights-0.jpg)](https://seoul-walk-pink.vercel.app/?street=moonrabbit) |
| ![고개를 돌아서](hill-lights-3-old.jpg) | [![단풍여우와 기타 가게](hill-lights-3.jpg)](https://seoul-walk-pink.vercel.app/?street=maplefox) |
| ![갈림길](hill-lights-4-old.jpg) | ![경기대로9길을 가리키는 등불 표지](hill-lights-4.jpg) |
| ![서대문에서 온 밤길](hill-lights-6-old.jpg) | [![구름고래와 바닷바람 사진관](hill-lights-6.jpg)](https://seoul-walk-pink.vercel.app/?street=cloudlamp) |

위 비교는 이전 공개판 `85c50c3`과 같은 좌표와 시선에서 촬영했어요. 비교할 때는 따라 걷기의 이동 계산을 가속했어요. 별도로 코스 양방향을 터치 조이스틱과 키보드로 직접 걸었어요.

![눈 오는 날 여우와 기념사진](hill-lights-fox.jpg)

| 노을 무렵에 만든 살구빛 엽서 | 눈 내리는 밤에 만든 남빛 엽서 |
|---|---|
| ![살구빛](hill-lights-peach.jpg) | ![남빛](hill-lights-indigo.jpg) |

## 퇴계로의 세 노점

[신당에서 DDP로 걷기](https://seoul-walk-pink.vercel.app/?street=ribbonwalkback) · [DDP에서 신당으로 걷기](https://seoul-walk-pink.vercel.app/?street=ribbonwalk)

**지도 → 코스 전체 → 들를 곳**에서 노점을 하나 고르고 **계속 걷기 → 따라 걷기**를 누르세요. 신당에서 출발하면 정재의 꼬치 어묵, 찬미의 찹쌀떡, 미림의 조각보 순서예요. 각 노점에서 하나씩 고르면 **퇴계로 노점 · 조각보에 담은 간식** 도장이 찍혀요. 다음 노점은 지도에서 고를 수 있어요. DDP에서 출발해 달단추 수예점과 고양이로 가는 자동 안내도 그대로 이용할 수 있어요.

| 노점 위치 선택 | 저장한 기념사진 |
|---|---|
| ![꼬치 어묵까지 남은 거리와 지도](snack-stops.jpg) | ![선물을 든 채 찍은 사진 세 장](snack-book.jpg) |

| 촬영 위치 | 수정 전 | 수정 후 |
|---|---|---|
| DDP에서 359 m 지점 | ![가로등에 가려진 찹쌀떡 노점](snack-4-before.jpg) | ![낮은 꽃과 딸기 찹쌀떡 간판](snack-4.jpg) |
| 찬미와의 기념사진 | ![렌즈 앞에 선 가로등 기둥](snack-0-before.jpg) | ![딸기 찹쌀떡을 들고 찍은 사진](snack-0.jpg) |
| 미림과의 기념사진 | ![카메라 앞을 가린 나무](snack-1-before.jpg) | ![봄빛 조각보를 들고 미림과 찍은 사진](snack-1.jpg) |

첫 줄은 [8bcb4b1](https://github.com/boinlee/Seoul-Walk/commit/8bcb4b1b0b524160511b21c8e344eb5aff10b007)과 수정본에서 게임 이동을 가속해 DDP로부터 359 m 지점에서 본 모습이에요. 아래 두 쌍은 기념사진 기능을 개발할 때 발견한 문제를 수정하기 전후예요. 터치 화면에서 직접 노점을 선택했고 이동은 게임의 따라 걷기를 이용했어요.

[정재와 가래떡 꼬치 사진](snack-skewer.jpg) · [세로 화면의 봄빛 조각보](snack-tall.jpg)

### 돌아가는 길에 들를 곳

같은 노점이라도 걷는 방향과 받은 기념품에 따라 다음 가게가 달라져요. 신당에서 꼬치 어묵을 먼저 고르면 영수증은 찹쌀떡을 가리켜요. 찹쌀떡을 이미 받았다면 조각보가 표시돼요. 앞쪽에 들를 곳이 더 없을 때는 **남은 가게**라고 표시해요.

| 비 오는 신당에서 출발 | 눈 내리는 DDP에서 출발 |
|---|---|
| ![쑥 찹쌀떡을 들고 찬미와 함께](snack-rain.jpg) | ![눈 내리는 조각보 노점](snack-snow.jpg) |

[신당에서 찹쌀떡으로 이어지는 안내](snack-next.jpg) · [성수역 출발 시 녹음실 다음은 꽃집](railframes-next.jpg)

## 고가길 세 컷

[뚝섬역에서 출발](https://seoul-walk-pink.vercel.app/?street=railframes) · [성수역에서 출발](https://seoul-walk-pink.vercel.app/?street=railframesback) · [가게에 멈추지 않고 걷기](https://seoul-walk-pink.vercel.app/?street=railwalk)

세 가게에서 한 장씩 사진을 찍고 **앨범에 담기**를 눌러 보세요. **메뉴 → 여행 앨범 → 고가길 세 컷 만들기**에서 첫차·노을·막차를 고를 수 있어요. 같은 가게에서 두 장 이상 찍었다면 가게 이름을 눌러 원하는 사진으로 바꿔 보세요. 완성한 사진은 따로 저장돼요.

![세 가게에서 직접 찍은 사진으로 만든 노을 전철](railframes-sunset.jpg)

| 성수역에서 걸어간 거리 | 바꾸기 전 | 바꾼 뒤 |
|---|---|---|
| [두꺼비 전파사](https://seoul-walk-pink.vercel.app/?street=frogradio) 534 m | ![기존 일반 진열대](railframes-0-before.jpg) | ![두꺼비 눈과 라디오 바늘](railframes-0.jpg) |
| [기찻길 꽃집](https://seoul-walk-pink.vercel.app/?street=railflorist) 396 m | ![일반 상가](railframes-1-before.jpg) | ![다섯 송이 꽃 간판과 진열대](railframes-1.jpg) |
| [골목 녹음실](https://seoul-walk-pink.vercel.app/?street=alleytape) 161 m | ![가로등에 가려진 녹음실](railframes-2-before.jpg) | ![카세트와 음량 표시등](railframes-2.jpg) |
| 아차산로 횡단 중 666 m | ![표지를 달기 전](railframes-10-before.jpg) | ![두 줄의 반사등과 역 방향 표지](railframes-10.jpg) |

가게 세 곳의 이전 모습은 [c3776ff](https://github.com/boinlee/Seoul-Walk/commit/c3776ffbe29c19e19f8ea6b96e632a0a3f83b9fe)에서 찍었어요. 맨 아래는 새 횡단보도에 보행등을 달기 전후예요. 이동 계산을 가속해 같은 방향에서 촬영했고, 위치 차이는 최대 1.1 cm였어요. 차와 행인은 촬영 시점에 따라 달라요. 지도에 있는 양쪽 자전거길을 잇는 횡단보도와 가게 이름, 등장인물은 게임에서 만든 설정이에요.

| 진우의 라디오와 해나의 꽃다발 | 작은 화면에서 사진 고르기 |
|---|---|
| ![진우와 찍은 사진](railframes-frog.jpg) ![눈 오는 밤 꽃집](railframes-snow.jpg) | ![여섯 장의 사진을 세 창문에 배치하는 가로 화면](railframes-small.jpg) |

## 뚝섬 우표길과 구름 우표 정원

[숲 우체국 앞에서 걷기](https://seoul-walk-pink.vercel.app/?street=postwalk) · [뚝섬역에서 출발](https://seoul-walk-pink.vercel.app/?street=postwalkback) · [구름 우표 정원 바로 가기](https://seoul-walk-pink.vercel.app/?street=stampgarden)

지도에서 **들를 곳**을 고르고 따라 걷거나, 붉은 길을 따라 직접 걸어 보세요. 숲 우체국 앞에서 97 m쯤 가면 날개 달린 편지 봉투가 보여요. 우표 정원은 길이 꺾이는 곳에, 여행 과자점은 전철 아래에 있어요.

| 장소 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 숲 우체국 앞에서 89 m | ![왕십리로 노점](postpress-89-before.jpg) | ![한지 봉투를 파는 가게](postpress-89.jpg) |
| 숲 우체국 앞에서 225 m | ![예전 우표 전시](postpress-225-before.jpg) | ![그림 우표와 우편 다람쥐](postpress-225.jpg) |
| 뚝섬역에서 100 m | ![시야를 가리는 가로등](postpress-100-before.jpg) | ![열기구 아래 여행 과자점](postpress-100.jpg) |

| 한지점의 지안과 함께 | 과자점의 채림과 함께 |
| --- | --- |
| ![노을 속 한지점](postpress-paper.jpg) | ![전철 아래 과자점](postpress-bake.jpg) |

정원에서 [그림 우표 세 장](postpress-choose.jpg)을 모으면 산책 수첩에 기록이 남아요. 앨범에서 사진을 고르고 **엽서 만들기**를 누르면 우표와 문구를 바꿀 수 있어요. **사진으로**를 눌러 돌아가면 원본 사진도 앨범에 담을 수 있어요.

| 가로 화면에서 편집하기 | 저장한 엽서 |
| --- | --- |
| ![모은 우표 선택과 엽서 저장](postpress-wide.jpg) | ![세로 사진으로 만든 엽서](postpress-card.jpg) |

전후 장면은 게임의 이동 계산을 가속해 양방향 60곳에서 위치와 시선을 대조한 뒤 골랐습니다. 별도로 게임의 따라 걷기를 끈 상태에서 한 방향은 터치 조이스틱으로, 반대는 W 키와 마우스로 전 구간을 통과했습니다. 지도는 © OpenStreetMap contributors, ODbL입니다. 가게와 상인, 우표는 게임용 창작물입니다.

## 남산에서 여의도까지

[원효대교 북단에서 출발](https://seoul-walk-pink.vercel.app/?street=wonhyowalk) · [남단에서 용산 쪽으로](https://seoul-walk-pink.vercel.app/?street=wonhyowalkback) · [여의도 강변 산책](https://seoul-walk-pink.vercel.app/?street=yeouiwalk)

**지도 → 남산 → 한강**에서 8.55 km를 한 번에 걸을 수 있습니다. 짧게 걷고 싶다면 아래 표에서 출발점을 고르세요. 구간 끝에서 **지도 → 내 주변 → 여기서 이어 걷기**를 누르면 그 자리에서 다른 길로 갈 수 있습니다.

| 가는 길 | 거리 | 돌아오는 길 |
| --- | ---: | --- |
| [남산서울타워 → 해방촌](https://seoul-walk-pink.vercel.app/?street=namsanwalk) | 1,659 m | [해방촌 → 남산서울타워](https://seoul-walk-pink.vercel.app/?street=namsanwalkback) |
| [해방촌 → 남영역](https://seoul-walk-pink.vercel.app/?street=huamwalk) | 1,974 m | [남영역 → 해방촌](https://seoul-walk-pink.vercel.app/?street=huamwalkback) |
| [남영역 → 새창로](https://seoul-walk-pink.vercel.app/?street=hyochangwalk) | 1,282 m | [새창로 → 남영역](https://seoul-walk-pink.vercel.app/?street=hyochangwalkback) |
| [새창로 → 원효대교 북단](https://seoul-walk-pink.vercel.app/?street=pixelwalk) | 1,474 m | [북단 → 새창로](https://seoul-walk-pink.vercel.app/?street=pixelwalkback) |
| [북단 → 남단](https://seoul-walk-pink.vercel.app/?street=wonhyowalk) | 1,216 m | [남단 → 북단](https://seoul-walk-pink.vercel.app/?street=wonhyowalkback) |
| [남단 → 여의도한강공원](https://seoul-walk-pink.vercel.app/?street=yeouiwalk) | 945 m | [공원 → 남단](https://seoul-walk-pink.vercel.app/?street=yeouiwalkback) |

### 비단잉어와 나란히

북단에서 211 m와 895 m 지점에 다다르면 **등 밝히기**가 나타납니다. 빛깔을 고르고 **잉어와 사진 찍기**에서 셔터를 누르세요. 두 곳에서 모두 촬영하면 수첩에 ‘두 마리의 비단잉어’ 도장이 생깁니다. [세로 사진](ny-tall.jpg)과 [다리 끝 지도](ny-join.jpg)도 확인할 수 있습니다.

| [용산 쪽](https://seoul-walk-pink.vercel.app/?street=apricotfin) | [여의도 쪽](https://seoul-walk-pink.vercel.app/?street=bluefin) |
| --- | --- |
| ![밤에 촬영한 진달래빛 잉어](ny-night.jpg) | ![노을과 쪽빛 잉어](ny-blue.jpg) |

### 네 권의 동네 수첩

한 줄에 있는 가게를 모두 방문해 가게마다 기념품을 한 가지 이상 고르면 해당 구간 도장을 받습니다. 영수증에 아직 들르지 않은 가게가 표시됩니다. [마지막 영수증](ny-stamp.jpg)에서 도장을 확인해 보세요.

- 후암동 언덕에서 [구름실 뜨개방](https://seoul-walk-pink.vercel.app/?street=stitchcloud), [두텁길 서가](https://seoul-walk-pink.vercel.app/?street=hillbook), [소월 과일집](https://seoul-walk-pink.vercel.app/?street=sowolfruit)을 찾아보세요.
- 효창 골목에는 [효창 한 송이](https://seoul-walk-pink.vercel.app/?street=hyochangflower)와 [나무판 그림방](https://seoul-walk-pink.vercel.app/?street=baekbeomprint)이 있습니다.
- 원효로에서 [은하 오락실](https://seoul-walk-pink.vercel.app/?street=pixelbox), [초저녁 전파사](https://seoul-walk-pink.vercel.app/?street=waveband), [한강 필름실](https://seoul-walk-pink.vercel.app/?street=bitfilm), [물고기 전구사](https://seoul-walk-pink.vercel.app/?street=finlamp)의 전광판을 따라가 보세요.
- 강변 소풍길에서 [달빛 과일청](https://seoul-walk-pink.vercel.app/?street=lemonfloat), [한강 붕어빵](https://seoul-walk-pink.vercel.app/?street=carpcake), [여의도 꽃바람](https://seoul-walk-pink.vercel.app/?street=breezevase)을 만날 수 있습니다.

| [효창 꽃집](ny-flowers.jpg) | [손 안의 라디오](ny-radio.jpg) | [강변 에이드](ny-soda.jpg) |
| --- | --- | --- |
| ![은하 오락실 앞 인물 사진](ny-pixel.jpg) | ![비단잉어 조명 가게](ny-lamp.jpg) | ![노점에서 붕어빵을 들고 찍은 사진](ny-park.jpg) |

### 같은 자리에서 본 변화

첫 세 줄은 지점 사이의 이동 계산을 가속해 같은 위치와 방향에서 촬영했습니다. 마지막 두 줄은 개발 중인 기념사진 구도를 고친 전후입니다. 도로와 보도 배치에는 OpenStreetMap 자료를 사용했습니다. 가게, 노점과 빛 전시는 게임 속 창작물입니다.

| 장소 | 이전 | 수정 후 |
| --- | --- | --- |
| 원효로 전자 골목 | ![일반 상가](ny-5100-before.jpg) | ![모자이크 간판과 상인](ny-5100.jpg) |
| 원효대교 노을 | ![노을과 난간](ny-6750-before.jpg) | ![물비늘 조명](ny-6750.jpg) |
| 여의도에서 용산 쪽으로 | ![야간 보도](ny-1390-before.jpg) | ![쪽빛 등과 아치](ny-1390.jpg) |
| 잉어 사진 | ![인물 앞 난간](ny-fish-before.jpg) | ![난간 뒤에서 인물까지 보이는 구도](ny-fish.jpg) |
| 두텁길 서가 | ![간판을 덮은 맞은편 차양](ny-book-before.jpg) | ![모자이크 책과 인물](ny-book.jpg) |

## 살곶이 물새길

[성동교 북단에서 출발](https://seoul-walk-pink.vercel.app/?street=reedwalk) · [행당동에서 출발](https://seoul-walk-pink.vercel.app/?street=campusbank) · [종이학 정원 바로 가기](https://seoul-walk-pink.vercel.app/?street=reedgarden)

**종이학에 소원 담기**에서 하나를 골라 찍고, 다리 한가운데에서 **백로 사진 찍기**를 눌러 보세요. 순서에 관계없이 두 장을 모으면 수첩에 **살곶이 물새길 · 백로와 종이학 도장**이 남아요.

| 노을 속 새로운 시작 | 한밤의 편안한 내일 |
| --- | --- |
| ![하늘색 종이학](reed-dusk.jpg) | ![보랏빛 종이학](reed-night.jpg) |

| 비 오는 대학가 | 살곶이다리의 백로 |
| --- | --- |
| ![조명이 반사되는 골목](reed-rain.jpg) | ![물억새와 백로](reed-birds.jpg) |

**같은 지점에서 카메라를 돌린 모습**입니다. 간판과 파라솔이 렌즈를 가리던 두 지점, 카페를 향한 판화 벽을 비교했습니다. 전후 촬영 때는 이동 계산을 가속해 같은 좌표와 방향에 멈췄습니다. 별도 보행 검증에서는 한 방향은 키보드와 마우스, 반대 방향은 에뮬레이션한 터치 조이스틱으로 조작했습니다.

| 바꾸기 전 | 바꾼 뒤 |
| --- | --- |
| ![가까운 벽화가 화면을 덮던 지점](reed-101-before.jpg) | ![건물 옆에서 바라본 거리](reed-101.jpg) |
| ![파라솔에 가린 인물](reed-232-before.jpg) | ![인물과 판화](reed-232.jpg) |
| ![카페 앞 벽](reed-321-before.jpg) | ![세 점의 물새 판화](reed-321.jpg) |

길과 건물 외벽은 OpenStreetMap에 수록된 지형을 따릅니다. 상호와 정원, 조명, 판화는 게임에서 만나는 창작물입니다.

## 마조로 종이극장

[극장 바로 가기](https://seoul-walk-pink.vercel.app/?street=paperstage) · [왕십리역 8번 출구 방면 714 m](https://seoul-walk-pink.vercel.app/?street=majoexit) · [행당동 방면 450 m](https://seoul-walk-pink.vercel.app/?street=majohaeng)

마조로 횡단보도를 건너 **종이극장 태엽 감기**를 누르세요. 달토끼가 종이배를 타고 벚꽃 핀 북촌, 노을 속 남산, 별이 내리는 한강을 여행합니다. **다음 막**을 누르면 구름과 종이배가 움직이며 풍경이 바뀌어요. 셔터를 누르면 장면 이름이 사진에 남고, 3막을 보면 수첩에 관람권이 생겨요. 나갔다 돌아오면 보던 장면부터 이어집니다.

| 작은 가로 화면에서 본 2막 | PC에서 본 3막 |
| --- | --- |
| ![남산 위의 달토끼](majo-tiny.jpg) | ![한강 위의 달토끼](majo-act-2.jpg) |

극장 바로 가기로 들어왔다면 사진 모드를 닫고 **지도 → 여기서 이어 걷기**를 열어 보세요. 왔던 자리에서 출발해 매표소와 바람개비 가게를 지나 왕십리역으로 가거나, 손인형 가게와 작은 전시 골목을 지나 행당동으로 걸을 수 있어요. 두 짧은 길과 공방길 전체에는 서로 다른 도장이 있어요.

| 같은 위치와 방향 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 왕십리역에서 711 m, 횡단보도 | ![창문이 이어지던 벽](majo-711-before.jpg) | ![꺼지지 않는 종이극장과 나무 아래 벤치](majo-711.jpg) |
| 왕십리역에서 658 m, 밤 | ![조명과 옷 가게](majo-658-before.jpg) | ![사탕과 한지등](majo-658.jpg) |
| 왕십리역에서 733 m, 모퉁이 | ![가로수 뒤의 빈 벽](majo-733-before.jpg) | ![토끼 인형사와 도장 가게](majo-733.jpg) |
| 행당동에서 334 m, 옆 골목 | ![상가 옆 골목](majo-334-before.jpg) | ![종이극장 그림과 공연 포스터](majo-334.jpg) |

비교 화면은 로컬 Chromium에서 이동 계산을 가속하고 같은 거리에서 촬영했습니다. 조이스틱과 키보드로 직접 움직이는 검사, 게임의 **따라 걷기** 완주 검사는 별도로 진행했습니다. 거리와 건물 윤곽은 © OpenStreetMap 기여자 자료를 사용했습니다. 상점과 공연은 게임을 위해 만들었어요.

## 행당 공방길과 필름 골목

[왕십리역 8번 출구에서 출발](https://seoul-walk-pink.vercel.app/?street=haengwalk) · [행당동에서 출발](https://seoul-walk-pink.vercel.app/?street=haengwalkback) · [인화대 앞에서 시작](https://seoul-walk-pink.vercel.app/?street=hangfilm)

**왕십리 별빛정원 → 8번 출구 → 행당동 → 성동교** 순서로 걸을 수 있어요. 8번 출구와 행당동 사이는 약 1.16 km예요. 지도에서 **코스 전체 → 산책 중 들를 곳**을 열면 [별빛 재봉소](https://seoul-walk-pink.vercel.app/?street=moonstitch), [종이별 작업실](https://seoul-walk-pink.vercel.app/?street=haengdang), [마조로 종이극장](https://seoul-walk-pink.vercel.app/?street=paperstage), 필름 골목을 고를 수 있어요.

인화대 앞에서 **필름 구경하기 → 필름 펼치기**를 누르세요. 재생 버튼으로 첫차부터 막차까지 열한 컷을 보거나, 슬라이더로 사진을 고른 뒤 **앨범에 인화하기**를 누르세요. 네 시간대를 모두 모으면 수첩에 기념표가 남아요.

| 첫차 · 벚꽃 사이로 | 한낮 · 바람에 실린 종이새 |
| --- | --- |
| ![첫차 인화 원본](haeng-frame-0.png) | ![한낮 인화 원본](haeng-frame-1.png) |
| 노을 · 기와 위로 지는 해 | 막차 · 별이 쏟아지는 강 |
| ![노을 인화 원본](haeng-frame-2.png) | ![막차 인화 원본](haeng-frame-3.png) |

![작은 가로 화면에서 필름 재생](haeng-playing.jpg)

| 같은 위치에서 본 필름 벽화 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 8번 출구에서 1,013 m | ![기존 전철 벽화](haeng-1013-before.jpg) | ![기와와 해가 있는 전철 벽화](haeng-1013.jpg) |
| 행당동에서 72 m | ![밤의 필름 골목](haeng-72-before.jpg) | ![은행잎과 기와 그림이 있는 밤거리](haeng-72.jpg) |

| 행당동 출발 지도 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 현재 위치 | ![대표 출발지 성수로 잘못 표시](haeng-map-before.jpg) | ![행당동에서 왕십리역 8번 출구까지](haeng-map-now.jpg) |

벽화 비교 장면은 이동 계산을 가속하고 같은 위치와 방향에서 촬영했어요. 두 방향의 완주 검사는 게임 속 **따라 걷기**로 진행했어요. 인화대 접근은 Chromium의 모바일 터치 조이스틱으로 확인했어요.

## 왕십리 별빛정원

[시계탑에서 출발](https://seoul-walk-pink.vercel.app/?street=foxwalk) · [8번 출구에서 출발](https://seoul-walk-pink.vercel.app/?street=foxeight) · [정원 바로 가기](https://seoul-walk-pink.vercel.app/?street=starfox)

세 번째 횡단보도를 건너면 초승달에 앉은 여우가 보여요. **별여우와 사진 찍기**를 열고 왼쪽 위 버튼으로 별을 하나씩 띄워 보세요. 살구빛, 민트빛, 라일락빛을 모두 모으면 산책 수첩에 **별여우의 세 가지 소원** 도장이 찍혀요. 촬영한 사진은 앨범에 담을 수 있어요.

| 노을 속 민트빛 별 | 한지등 아래 라일락빛 별 |
| --- | --- |
| ![왕십리광장 노을과 별여우](fox-sunset.jpg) | ![밤하늘로 떠오르는 별](fox-night.jpg) |

정원에서 지도를 열면 [시계탑](https://seoul-walk-pink.vercel.app/?street=foxwalkback)이나 [8번 출구](https://seoul-walk-pink.vercel.app/?street=foxeightback) 쪽으로 이어 걸을 수 있어요. 홍대에서 잠실로 걷는 중이라면 **코스 전체 → 산책 중 들를 곳**에서 왕십리 별빛정원을 골라 보세요. 사진을 찍은 뒤 **따라 걷기**를 누르면 대각선 횡단보도를 건너 원래 길을 이어요.

![눈 내리는 밤 조이스틱으로 걸어 도착한 정원](fox-winter.jpg)

| 같은 지점에서 비교 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 광장 보행섬과 대각선 건널목 | ![정원 조성 전](fox-sun59-north-before.jpg) | ![초승달과 반사등](fox-sun59-north.jpg) |
| 밤에 보이는 8번 출구 | ![조명 장식 전](fox-night68-before.jpg) | ![별빛 문과 한지등](fox-night68.jpg) |
| 568 × 320 가로 화면 | ![여우 얼굴 위에 뜬 알림](fox-small-before.jpg) | ![버튼 안의 도장 알림](fox-small.jpg) |

길은 © OpenStreetMap 기여자 자료를 사용했습니다. 별빛정원과 별빛 문은 게임을 위해 만든 풍경이에요. 거리 비교는 로컬 브라우저에서 이동 계산을 가속한 뒤 같은 위치와 방향에서 촬영했습니다. 조이스틱 보행과 사진 기능은 Chromium 터치 에뮬레이션에서 기본 속도로 확인했습니다.

## 왕십리 눈꽃열차

[신당에서 출발](https://seoul-walk-pink.vercel.app/?street=globewalk) · [왕십리 시계탑에서 출발](https://seoul-walk-pink.vercel.app/?street=globewalkback)

은은하게 빛나는 스노볼 간판을 따라가 보세요. **따라 걷기**를 누르면 여섯 공방을 차례로 안내해요. 길에서 직접 걸을 때도 가게 가까이 가면 **구경하기**가 떠요. 창가에 놓인 장식을 바꿔 보면서 내 열차가 달릴 풍경을 꾸며 보세요.

| 벚꽃 아래 첫눈 | 은행나무 위로 뜬 달 |
| --- | --- |
| ![눈사람과 기와지붕 역](globe-sunset.jpg) | ![토끼와 벽돌 시계탑](globe-moon.jpg) |

1. [차표 꽃집](https://seoul-walk-pink.vercel.app/?street=ticketflower)에서 벚꽃나무나 은행나무를 심어요.
2. [신당 사진관](https://seoul-walk-pink.vercel.app/?street=duskstudio)에서 살구빛 노을과 보랏빛 달밤을 비교해요.
3. [도선 인쇄](https://seoul-walk-pink.vercel.app/?street=railpress)에서 다홍색과 청록색 중 열차에 입힐 색을 골라요.
4. [철길 소리사](https://seoul-walk-pink.vercel.app/?street=railsound)에서 기와지붕 역이나 벽돌 시계탑을 세워요.
5. [기적소리 옷장](https://seoul-walk-pink.vercel.app/?street=whistlecoat)에서 목도리를 두른 눈사람과 토끼를 만나요.
6. [도선 필름](https://seoul-walk-pink.vercel.app/?street=filmflakes)에서 첫눈이나 금빛 별가루를 뿌려요.

**이 장식으로 정하기**를 누르면 수첩에 기록돼요. 같은 가게를 다시 방문하면 장식을 바꿀 수 있어요. 여섯 개를 모으면 도장이 찍히고 **앨범에 담기**가 열려요. 메뉴의 **내 스노볼**에서 좌우로 돌리거나, 톡 눌러 흔들거나, 기차를 멈춰 사진을 남겨 보세요. 키보드로는 스노볼에 초점을 맞춘 뒤 좌우 방향키와 스페이스 바를 써요.

| 도선 인쇄의 청록 열차 | 기적소리 옷장의 토끼 |
| --- | --- |
| ![비 내리는 인쇄소](globe-press.jpg) | ![토끼 장식과 함께](globe-coat.jpg) |

### 신당에서 왕십리까지 같은 자리에서 보기

기존 실제 서울 지도 코스에 게임 속 공방과 벽화를 더했어요. 지도는 © OpenStreetMap contributors, ODbL입니다. 가게와 인물은 이 산책을 위해 만들었어요. 브라우저에서 동일한 경로의 이동 계산을 가속해 같은 위치와 방향으로 촬영했어요.

| 장소 | 이전 | 이번 |
| --- | --- | --- |
| 차표 꽃집 | ![꽃집 전](globe-sun3333-before.jpg) | ![꽃집 후](globe-sun3333.jpg) |
| 신당 사진관 | ![사진관 전](globe-sun3477-before.jpg) | ![사진관 후](globe-sun3477.jpg) |
| 벚꽃 언덕과 케이블카 | ![언덕 전](globe-sun3573-before.jpg) | ![언덕 후](globe-sun3573.jpg) |
| 도선 인쇄 | ![인쇄소 전](globe-sun3671-before.jpg) | ![인쇄소 후](globe-sun3671.jpg) |
| 철교와 유람선 | ![철교 전](globe-night3739-before.jpg) | ![철교 후](globe-night3739.jpg) |
| 철길 소리사 | ![소리사 전](globe-sun4074-before.jpg) | ![소리사 후](globe-sun4074.jpg) |
| 기적소리 옷장 | ![옷장 전](globe-night4185-before.jpg) | ![옷장 후](globe-night4185.jpg) |
| 옛역과 불꽃 | ![옛역 전](globe-night4305-before.jpg) | ![옛역 후](globe-night4305.jpg) |
| 도선 필름 | ![필름 전](globe-sun4373-before.jpg) | ![필름 후](globe-sun4373.jpg) |

### 조이스틱으로 걸어 본 길

신당과 시계탑 양쪽에서 터치 조이스틱으로 걸었어요. 프로그램이 지도에서 저장된 위치를 읽고 걷는 방향을 조정했어요. 공방 정면에 서지 않아도 해당 가게에서 대화를 시작하면 다음 가게로 안내가 넘어가요. 마지막 공방에서 나오면 종점까지 남은 길을 보여 줘요.

| 확인한 곳 | 이전 | 이번 |
| --- | --- | --- |
| 신당 사진관에서 나와 도선 인쇄로 가는 길 | ![지나온 차표 꽃집으로 안내](globe-guide-before.jpg) | ![도선 인쇄까지 남은 거리](globe-guide.jpg) |
| 568 × 320 가로 화면 | ![상인 다리에 겹친 줌 막대](globe-lens-before.jpg) | ![다리 오른쪽으로 옮긴 줌 막대](globe-lens.jpg) |

브라우저의 휴대폰 터치 에뮬레이션으로 촬영했어요. 안내 화면은 공개판에서 같은 길을 두 번 걸어 찍었고, 줌 조작 화면은 로컬 실행본에서 찍었어요.

## 신촌 인형 산책

[홍대 출발](https://seoul-walk-pink.vercel.app/?street=westtoy) · [동교동 출발](https://seoul-walk-pink.vercel.app/?street=charmwalk) · [명물길 출발](https://seoul-walk-pink.vercel.app/?street=charmwalkback) · [이대 출발](https://seoul-walk-pink.vercel.app/?street=easttoyback)

헤드폰을 쓴 고양이가 보이면 레코드 가게에 들러 보세요. 길 건너 만화방에선 토끼가 책을 읽고, 꽃집 옆에선 곰이 기타를 치고 있어요. **따라 걷기**를 누르면 동교동과 명물길 사이 803 m에서 다섯 가게 앞에 차례로 멈춰요. 직접 걷고 싶으면 조이스틱을 움직이세요.

![치즈 고양이와 레코드 가게에서](toy-cat.jpg)

창가의 인형 둘 중 하나를 고르면 가방이나 한복에 달려요. 가게마다 한 마리씩 모으면 수첩에 **신촌 · 다섯 단짝을 만난 날** 도장이 찍혀요. 다시 들르면 다른 색 친구도 데려올 수 있어요. 밖에서 **메뉴 → 내 인형 상자**를 열면 함께 걷는 친구를 바꾸고 사진도 남길 수 있어요.

| [가방에 단 새벽 고양이](toy-walk.jpg) | [내 인형 상자](toy-case.jpg) | [눈송이 곰 안고 찍기](toy-hug.jpg) |
| --- | --- | --- |
| ![새벽 고양이](toy-walk.jpg) | ![인형 다섯 마리](toy-case.jpg) | ![눈송이 곰](toy-hug.jpg) |

[기타 가게 앞](toy-guitar.jpg) · [자두 부엉이와 기념사진](toy-owl.jpg) · [한복에 단 새벽 고양이](toy-hanbok.jpg) · [눈 내리는 문구점](toy-shop.jpg)

### 가을과 겨울의 인물 사진

촬영할 때 은행잎 한 장이 얼굴만큼 크게 보이는 순간이 있었어요. 이제 카메라에 가까워진 잎과 꽃잎, 눈송이와 빗줄기가 서서히 옅어져요. 아래 사진은 비교를 위해 브라우저에서 날씨 효과를 같은 자리에 놓고 찍었어요.

| 은행잎 · 이전 | 은행잎 · 지금 | 눈송이 · 이전 | 눈송이 · 지금 |
| --- | --- | --- | --- |
| ![모자를 덮은 은행잎](toy-leaf-before.jpg) | ![잎 너머로 보이는 얼굴](toy-leaf.jpg) | ![이마를 덮은 눈송이](toy-snow-before.jpg) | ![눈 내리는 창가](toy-snow.jpg) |

빗줄기도 비교해 보세요. [수정 전](toy-rain-before.jpg) · [수정 후](toy-rain.jpg)

### 촬영을 마치기 전에 페이지를 떠났을 때

레코드 가게 앞에서 뒷모습을 찍으려고 화면을 돌린 채 페이지를 나갔어요. 이제 지도의 **마지막 위치에서 이어 걷기**를 누르면 원래 바라보던 고양이 간판이 보여요.

| 산책 중 | 사진 구도 | 이전 복귀 화면 | 지금 복귀 화면 |
| --- | --- | --- | --- |
| ![가게 정면](toy-walking.jpg) | ![촬영 중 옆으로 돌린 시점](toy-rotated.jpg) | ![옆 가게를 향하던 화면](toy-restored-before.jpg) | ![정면으로 돌아온 화면](toy-restored.jpg) |

### 같은 자리에서 본 신촌로와 연세로5길

| 바로 가기 | 이전 | 지금 |
| --- | --- | --- |
| [강의실 레코드](https://seoul-walk-pink.vercel.app/?street=catrecord) | ![레코드 간판](toy-sun1090-before.jpg) | ![헤드폰을 쓴 고양이](toy-sun1090.jpg) |
| [파랑 만화방](https://seoul-walk-pink.vercel.app/?street=comicbun) | ![이전 만화방](toy-sun1161-before.jpg) | ![토끼가 책을 읽는 창가](toy-sun1161.jpg) |
| [하교 기타](https://seoul-walk-pink.vercel.app/?street=bearguitar) | ![이전 기타 가게](toy-sun1257-before.jpg) | ![곰이 기타를 치는 무대](toy-sun1257.jpg) |
| [연세로 고서](https://seoul-walk-pink.vercel.app/?street=owlbooks) | ![이전 헌책방](toy-sun1428-before.jpg) | ![안경 쓴 부엉이](toy-sun1428.jpg) |
| [오늘의 공책](https://seoul-walk-pink.vercel.app/?street=pencilpup) | ![이전 모퉁이](toy-sun1558-before.jpg) | ![강아지와 문구점](toy-sun1558.jpg) |
| 밤의 만화방 | ![이전 만화방 야경](toy-night1161-before.jpg) | ![창가의 토끼](toy-night1161.jpg) |
| 밤의 문구점 | ![이전 문구점 야경](toy-night1558-before.jpg) | ![강아지 간판 조명](toy-night1558.jpg) |

지도 © OpenStreetMap contributors · ODbL. 가게와 인물은 게임을 위해 만들었어요. 거리 비교는 로컬 Chromium에서 이동 계산을 가속해 같은 위치와 방향에서 촬영했어요. 터치 보행과 코스 확인은 모바일 브라우저 에뮬레이션에서 게임의 원래 속도로 진행했어요.

## 필동 산책 · 보리의 첫 배달

[을지로 출발](https://seoul-walk-pink.vercel.app/?street=pildong) · [필동 숲 입구 출발](https://seoul-walk-pink.vercel.app/?street=pildongback) · [다람쥐에게 보낸 편지](pd-book.jpg) · [고양이의 답장](pd-reply.jpg)

첫 배달에 나선 보리에게 봉투를 골라 주세요. **따라 걷기**를 누르면 다음 가게에 멈춰요. 직접 골목을 걷다가 참새 간판을 보고 들러도 돼요. 두 진열창의 그림 중 하나를 골라 **이 장면 담기**를 누르면 산책 수첩의 그림책에 그 장면이 들어갑니다. 아직 비어 있는 칸에는 가게 이름이 적혀 있어요.

[을지 잉크방](https://seoul-walk-pink.vercel.app/?street=boriink) → [마른내 우표점](https://seoul-walk-pink.vercel.app/?street=boripost) → [모락 빵집](https://seoul-walk-pink.vercel.app/?street=boribun) → [충무 필름관](https://seoul-walk-pink.vercel.app/?street=boricine) → [필동 들꽃집](https://seoul-walk-pink.vercel.app/?street=boriflora) → [느티 만화책방](https://seoul-walk-pink.vercel.app/?street=boribook)

![마른내 우표점의 별꽃 우표와 그림 카드](pd-pose.jpg)

[잉크방 야경](pd-401.jpg) · [노을 속 빵집](pd-707.jpg) · [필름관의 두 사진](pd-art.jpg) · [밤의 꽃집](pd-1088.jpg) · [만화책방이 보이는 언덕](pd-1354.jpg)

여섯 장면을 모으면 그림책을 여행 앨범에 담거나 기기에 저장할 수 있어요. 가게로 돌아가 한 장면만 다시 골라도 됩니다. 새 그림책을 만들어도 앨범에 저장한 그림은 그대로예요.

| 장소 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 마른내로4길 | ![마른내로4길](pd-575-before.jpg) | ![처마와 편지등](pd-575.jpg) |
| 충무로 화실 | ![어두웠던 벽](pd-876-before.jpg) | ![현상소와 화실](pd-876.jpg) |
| 충무 필름관 | ![예전 상점](pd-936-before.jpg) | ![두 장의 서울 사진](pd-936.jpg) |
| 필동로 | ![가로수 길](pd-1187-before.jpg) | ![편지 등불 아래](pd-1187.jpg) |
| 우표점 도착 | ![점원을 가리던 모자](pd-stamp-before.jpg) | ![점원과 함께 보이는 구도](pd-stamp.jpg) |

위 거리 네 곳은 로컬에서 이동 계산을 가속해 같은 위치와 방향에서 비교했습니다. 마지막 줄은 도착 시 카메라를 조정한 전후입니다. 지도는 © OpenStreetMap contributors, ODbL. 상점과 등장인물은 창작입니다.

## 신촌로와 왕십리로의 시야

[홍대에서 동쪽으로](https://seoul-walk-pink.vercel.app/?map=seoul) 걷다 만화방과 기타 가게 쪽을 바라본 모습입니다. 왕십리로에서는 방향 표지가 인물과 가게를 가렸어요. 두 가로등과 표지판을 각각 같은 도로 가장자리를 따라 옮겼습니다. 로컬에서 이동 계산을 가속해 같은 좌표와 시선에서 촬영했습니다.

| 출발지부터 거리 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 홍대에서 1,161 m | ![캐릭터를 가린 가로등](curb-1161-before.jpg) | ![파랑 만화방과 한밤 사진관](curb-1161.jpg) |
| 홍대에서 1,252 m | ![기타 가게 간판 앞 조명](curb-1252-before.jpg) | ![하교 기타의 레코드 간판](curb-1252.jpg) |
| 을지로에서 3,739 m | ![왕십리로 표지판 뒤의 가게](curb-3739-before.jpg) | ![작은 조명과 가죽 소품](curb-3739.jpg) |

## 아차산로 밤바다 네 친구

[성수역에서 출발](https://seoul-walk-pink.vercel.app/?street=aquarium) · [건대입구에서 거꾸로 걷기](https://seoul-walk-pink.vercel.app/?street=yeonmuback)

고가길의 물고기 등에서 건대입구역 고래극장까지 891 m 사이에 가게 네 곳을 넣었습니다. 실제 서울 지도에서 **들를 곳**을 고르거나 간판을 보고 직접 찾아가세요. 왼쪽과 오른쪽 진열창은 대화에서 고를 수 있는 두 기념품을 보여 줍니다. [한 가게에서 하나씩 모은 도장](ac-stamp.jpg)은 다시 접속해도 남습니다.

[가오리 화랑](ac-rayprint.jpg) · [수달 다방](ac-otterbrew.jpg) · [해파리 등집](ac-jellyglow.jpg) · [불가사리 과자점](ac-starbake.jpg)

![노을 무렵 해파리 등집](ac-glow.jpg)

[세로 사진](ac-lantern.jpg) · [확대한 수달 딸기우유](ac-ottercup.jpg)

성수에서 잠실로 가는 본선 기준입니다. 거리 비교는 로컬 Chromium에서 보행 계산을 가속해 같은 위치와 시선으로 촬영했습니다. 가게와 상인, 기념품은 게임을 위한 창작입니다.

| 위치 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 737 m | ![구두 상점](ac-737-before.jpg) | ![가오리 판화 두 장](ac-737.jpg) |
| 855 m | ![카페를 가린 꽃수레](ac-855-before.jpg) | ![수달 다방과 열린 통로](ac-855.jpg) |
| 992 m | ![가죽 상점](ac-992-before.jpg) | ![복숭아와 민트색 등](ac-992.jpg) |
| 1,237 m | ![기존 빵 진열대](ac-1237-before.jpg) | ![별쿠키와 줄무늬 차양](ac-1237.jpg) |

## 성수역 작은 기차

[공방길에서 출발](https://seoul-walk-pink.vercel.app/?street=stationwalk) · [기차 앞에서 출발](https://seoul-walk-pink.vercel.app/?street=littleline) · [잠실대교 건너기](https://seoul-walk-pink.vercel.app/?street=naruspan)

연무장7길 끝에서 오른쪽으로 꺾으면 맞은편에 큰 시계가 보입니다. 역을 왼쪽에 두고 걸어가면 고가 아래 꽃과 기차가 그려진 전시장이 나옵니다. **모형 기차 출발시키기 → 행선지 → 기차와 사진 찍기**를 누르고 셔터를 눌러 보세요. 세 행선지의 사진을 모두 찍으면 수첩에 ‘세 장의 승차권’ 도장이 남습니다.

| 서울숲행 | 한강행 | 잠실행 |
| --- | --- | --- |
| ![꽃나무 사이를 달리는 기차](ss-grove.jpg) | ![한강의 노을과 주황색 기차](ss-river.jpg) | ![달과 잠실 야경이 보이는 승강장](ss-moon.jpg) |

**지도 → 코스 전체 → 들를 곳**에서 세 가게와 기차 전시를 찾을 수 있습니다. 상인과 함께 찍을 때 줌을 움직이면 손에 든 물건에 맞춰 카메라가 내려갑니다.

| [반달 시계점](https://seoul-walk-pink.vercel.app/?street=watchmaker) | [여행자 가방점](https://seoul-walk-pink.vercel.app/?street=caseshop) | [세 칸 사진관](https://seoul-walk-pink.vercel.app/?street=threeframes) |
| --- | --- | --- |
| ![황동 회중시계와 솔비](ss-dial.jpg) | ![버찌색 여행 가방과 태오](ss-bag.jpg) | ![노을 세 컷과 채리](ss-camera.jpg) |

사진 속 도로와 건물 윤곽은 OpenStreetMap 자료를 사용했습니다. 상호와 인물, 기차 전시는 게임을 위해 만들었습니다. 아래 세 장소는 같은 위치에서 같은 방향을 바라보며 비교했습니다. 지점 사이에는 이동 계산을 가속했습니다.

| 장소 | 이전 | 수정 후 |
| --- | --- | --- |
| 연무장7길 19 m | ![벽돌 외벽](ss-19-before.jpg) | ![제본소와 차양](ss-19.jpg) |
| 아차산로 90 m | ![반복되던 전시](ss-90-before.jpg) | ![서울숲 판화와 시계점](ss-90.jpg) |
| 역 앞 175 m | ![전시 전 역 벽면](ss-175-before.jpg) | ![기차 전시와 길 건너 가게](ss-175.jpg) |

[야간 거리](ss-night.jpg) · [사진 구도 수정 전](ss-moon-before.jpg) · [잠실행 앨범](ss-ticket.jpg) · [성수역에서 자양로 이어 걷기](ss-join.jpg) · [잠실대교 방면으로 출발](ss-bridge.jpg)

## 도착한 자리에서 돌아가기

[서대문 사진관으로 걷기](https://seoul-walk-pink.vercel.app/?street=donuimun) · [돈의문으로 돌아가기](https://seoul-walk-pink.vercel.app/?street=donuimunback) · [성수역에서 출발](https://seoul-walk-pink.vercel.app/?street=aquarium)

서대문 사진관 앞에서 **지도 → 내 주변 → 여기서 이어 걷기**를 열면 걸어온 골목을 따라 119 m를 돌아갈 수 있습니다. 돈의문에 도착한 뒤에는 서울 전차 381호나 충정로역 방면으로 이어집니다. 동진시장, 북아현 팝업북, 성수역, 자양로, 살곶이다리에도 이어 걷기 버튼을 추가했습니다.

| 사진관 앞에서 지도를 열었을 때 | 같은 위치에서 돈의문 골목 선택 |
| --- | --- |
| ![이전 지도](turn-old.jpg) | ![돌아가기 버튼](turn-new.jpg) |
| ![사진관에서 돈의문으로 걷는 골목](turn-lane.jpg) | ![돈의문에서 갈 수 있는 세 방향](turn-tram.jpg) |

[성수역 수정 전](turn-station-before.jpg) · [성수역 수정 후](turn-station.jpg) · [자양로 방면으로 걷기](turn-walk.jpg)

- 성수역에서는 코스 도착점과 바로 가기로 출발하는 모퉁이가 2.6 m 떨어져 있습니다. 두 지점 모두 현재 자리에서 자양로까지 이어 걸을 수 있습니다.
- `tests/waystops.mjs`는 방향별 동네 코스 90개의 시작점마다 해당 선택지가 한 번만 표시되고, 도착점마다 다음 코스가 있는지 검사합니다.
- `tests/local-turns.cjs`로 터치 화면에서 돈의문 골목을 왕복하고, 사진관 앞 저장을 다시 불러온 뒤 전차길로 전환했습니다. `SIDE=1`은 바로 가기 출발점에서 안내를 껐다가 다시 고르는 검사입니다. 나머지 다섯 도착점은 로컬에서 `FAST=1`로 보행 계산을 가속해 확인했습니다. 코스를 선택하는 순간의 위치 변화는 1 cm 미만이어야 통과합니다.

## 세종대로 해치의 낱말길

[광화문에서 출발](https://seoul-walk-pink.vercel.app/?street=wordwalk) · [해치에게 낱말 남기기](https://seoul-walk-pink.vercel.app/?street=booklion) · [달빛배에서 사진 찍기](https://seoul-walk-pink.vercel.app/?street=wordsail) · [청계광장에서 돌아가기](https://seoul-walk-pink.vercel.app/?street=wordwalkback)

![노을 아래 해치가 펼쳐 든 책에 노을 산책이라는 글씨가 보인다](pg-book.jpg)

광화문에서 청계천으로 가는 기존 OpenStreetMap 경로를 청계광장에서 나눴습니다. 광화문 쪽 구간은 734.1 m로 지도에는 올림한 735 m가 표시됩니다. **따라 걷기**를 누르면 먼저 해치 책마당에서 멈춥니다. 책에 한글·영문·숫자·띄어쓰기로 여섯 자까지 적고 사진을 찍어 보세요. 다시 **따라 걷기**를 누르면 청계광장의 배까지 걸어갑니다. 같은 글씨를 담은 돛을 촬영하면 **책에서 돛까지** 도장이 생깁니다. 글씨는 이 브라우저에만 저장됩니다.

| 눈 내리는 밤의 달빛배 | 청계광장에 도착하면 다음 길 고르기 |
| --- | --- |
| ![달빛배 앞 사진](pg-sail.jpg) | ![등불길과 광화문 방면을 함께 보여 주는 지도](pg-join.jpg) |

### 세종 책잔치

실제 지도 위에 가상의 행사장과 상인을 만들었습니다. 일곱 가게와 세 노점에서 스무 가지 기념품을 고를 수 있습니다. **지도 → 코스 전체 → 들를 곳**에서 가게 하나를 선택하면 두 사진 지점 대신 그곳으로 안내합니다. 가게를 둘러본 뒤에는 해치 책마당이나 달빛배 앞에서 직접 촬영할 수 있습니다.

| [시 한 수](https://seoul-walk-pink.vercel.app/?street=poemstand) | [자음 그릇](https://seoul-walk-pink.vercel.app/?street=vowelcup) | [낱말 서림](https://seoul-walk-pink.vercel.app/?street=wordshop) |
| --- | --- | --- |
| ![은행잎 시집을 들고 마루와 한 컷](pg-poem.jpg) | ![미음 접시를 들고 다미와 한 컷](pg-plate.jpg) | ![윤슬 낱말책을 들고 한결과 한 컷](pg-shop.jpg) |
| 은행잎 · 창가 | 기억 · 마음 | 윤슬 · 꽃잠 |

고른 기념품에 따라 [해치의 책에 쓸 수 있는 추천 낱말](pg-words.jpg)이 늘어납니다. 나만의 낱말은 언제든 직접 쓸 수 있습니다.

### 산책 중 발견한 문제와 수정

| 바꾸기 전 | 다시 걸어 본 뒤 |
| --- | --- |
| ![일반 간식 수레](pg-519-before.jpg) | ![나무 활자 노점](pg-519.jpg) |
| ![유리 벽 뒤로 보이는 책방](pg-sign-before.jpg) | ![일곱 폭의 책잔치 걸개](pg-sign.jpg) |
| ![나무에 가려진 카메라](pg-vase-before.jpg) | ![도예가와 꽃병을 들고 기념 촬영](pg-vase.jpg) |
| ![청계광장 저녁](pg-774-before.jpg) | ![걸어오면서 보이는 달빛배](pg-774.jpg) |

- `tests/wordwalk.cjs`와 `tests/forest-bank.cjs`에서 게임 속도를 유지하고 터치로 **따라 걷기**를 사용했습니다. 왕복, 저장한 곳에서 재개, 촬영, 앨범과 도장, 다음 코스 선택을 확인했습니다.
- `tests/word-fair.cjs`와 `tests/word-carts.cjs`에서 지도 경유와 노점 대화를 확인했습니다. `tests/word-roam.cjs`에서는 시 한 수와 낱말 서림에서 출발해 조이스틱으로 인화소, 엽서 가게, 도예점, 사전을 파는 가게에 들렀습니다.
- 비교용 `tests/west-walk.cjs`는 보행 계산을 가속해 광화문과 청계천에서 각각 22곳을 촬영합니다. 변경 전후 44곳의 좌표가 같았고, 해치와 달빛배 주변 여섯 곳은 자동으로 바라보는 방향이 달라졌습니다. 519 m와 774 m는 각 출발지부터 걸어온 거리입니다.
- `tests/wordwalk.mjs`로 세종대로 경로 7,393개 지점을 검사하고 홍대에서 잠실까지 15개 코스의 양방향 연결을 확인했습니다. 이 조합의 총 25.52 km는 경로 데이터로 계산한 거리입니다.

## 행당동에서 성동교까지

[행당동 출발](https://seoul-walk-pink.vercel.app/?street=campuswalk) · [그림전에서 사진 찍기](https://seoul-walk-pink.vercel.app/?street=pencils) · [성동교에서 돌아오기](https://seoul-walk-pink.vercel.app/?street=campuswalkback)

![색연필 사이로 서울의 작은 풍경 그림이 보이는 대학가](hd-sunset.jpg)

을지로에서 성수로 이어지는 지도상의 보행로 552.4 m를 짧은 코스로도 걸을 수 있어요. 지도에는 올림한 553 m로 표시돼요. **지도 → 코스 전체 → 들를 곳 → 행당 색연필길**을 선택하고 **따라 걷기**를 누르세요. 색연필 기둥 사이 그림 아홉 점은 게임을 위해 그린 서울의 하루예요.

| 길을 고르기 | 길에서 만나기 |
| --- | --- |
| ![들를 곳과 553 m 코스](hd-map.jpg) | ![은수의 과일청 노점](hd-tea.jpg) |
| ![불을 밝힌 색연필길](hd-evening.jpg) | [성동교에서 이어 걷기 화면](hd-join.jpg) |

성동교에 도착해서 **지도 → 여기서 이어 걷기**에서 성수 방면을 고르면 [밤우편](https://seoul-walk-pink.vercel.app/?street=airmail)으로 이어집니다. 반대편 행당동에서는 신당 방면을 골라 [왕십리](https://seoul-walk-pink.vercel.app/?street=platformback)를 거쳐 돌아갈 수 있어요.

| 같은 자리 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 필름 골목 모퉁이 | ![천막에 가린 길](hd-5870-before.jpg) | ![길 안쪽으로 옮긴 노점](hd-5870.jpg) |
| 성수에서 돌아오는 방향 | ![천막 속의 시점](hd-2233-before.jpg) | ![노점 옆을 지나는 산책자](hd-2233.jpg) |
| 대학가 | ![그늘진 빈터](hd-5975-before.jpg) | ![색연필길 입구](hd-5975.jpg) |
| 밤길 | ![빈 광장](hd-1973-before.jpg) | ![서울을 담은 그림 세 점](hd-1973.jpg) |
| 세로 인물 사진 | ![왼쪽 기둥을 가리던 나무](hd-tall-before.jpg) | ![가로수를 낮은 화단으로 바꾼 구도](hd-tall.jpg) |

거리 비교는 로컬 Chromium에서 이동 계산을 가속해 같은 거리에서 멈췄습니다. 노을과 밤에 각각 20곳에서 캐릭터의 위치와 시선 방향을 대조했습니다. 세로 인물 사진은 명소에서 직접 시작했습니다. 완주와 도장, 사진 저장 및 이어 걷기는 별도로 게임 속도 그대로 검사했습니다.

## 동대문에서 신당까지 퇴계로 수예길

[DDP에서 출발](https://seoul-walk-pink.vercel.app/?street=ribbonwalk) · [신당에서 거꾸로 걷기](https://seoul-walk-pink.vercel.app/?street=ribbonwalkback) · [신당에서 왕십리로](https://seoul-walk-pink.vercel.app/?street=platform)

![노을 속 실타래 고양이와 같은 색의 하늘 단추 리본을 맨 산책자](sd-sun.jpg)

| [달단추 수예점](https://seoul-walk-pink.vercel.app/?street=moonbutton) | [실타래 고양이](https://seoul-walk-pink.vercel.app/?street=spoolcat) |
| --- | --- |
| ![다솜과 함께 찍은 수예점 사진](sd-ribbon.jpg) | ![눈 오는 밤의 산딸기 단추 리본](sd-snow.jpg) |
| ![DDP에서 신당으로 안내하는 지도](sd-map.jpg) | ![세로 사진](sd-cat-tall.jpg) |

[실제 서울 지도](https://seoul-walk-pink.vercel.app/?map=seoul)에서 **을지로 → 동대문 DDP → 신당**을 고르세요. **따라 걷기**를 누르면 두 곳에 차례로 멈춰요. 첫 번째 가게에서 단추 리본을 고른 다음 다시 따라 걸어 보세요. 짝꿍 도장을 받으려면 단추 리본을 맨 채 **고양이와 사진 찍기**를 누르고 인물이 보이도록 찍으세요. 리본을 바꾸려면 **메뉴 → 내 리본 상자**를 여세요.

그대로 걸으려면 **지도 → 코스 전체 → 들를 곳 → 선택 안 함**으로 두 곳을 건너뛸 수 있어요. 반대 방향은 처음부터 자유롭게 들러요. 조각보, 찹쌀떡, 꼬치 어묵 노점에서도 기념품을 고를 수 있어요.

### 같은 자리에서 본 퇴계로

| 촬영 위치 | 이전 화면 | 변경 후 |
| --- | --- | --- |
| 을지로에서 2,320 m | ![상가 옆 빈 벽](sd-2320-before.jpg) | ![무지개 지퍼 가게](sd-2320.jpg) |
| 을지로에서 2,440 m | ![모퉁이와 광장](sd-2440-before.jpg) | ![고양이 수틀과 조각보 조명](sd-2440.jpg) |
| 을지로에서 2,500 m | ![꽃 노점](sd-2500-before.jpg) | ![찹쌀떡과 실 가게](sd-2500.jpg) |
| 을지로에서 3,100 m | ![분식집 측면](sd-3100-before.jpg) | ![달고추 분식 메뉴](sd-3100.jpg) |
| 성수에서 5,363 m | ![같은 문구의 시장 간판](sd-5363-before.jpg) | ![골목 커피의 원두 간판](sd-5363.jpg) |

보행 비교 화면은 캐릭터 이동 계산을 가속해 같은 위치에서 찍었습니다. 조형물과 상품, 인물은 게임용 창작물이에요. 산책길과 상가 사이 공간은 OpenStreetMap 자료를 사용했습니다.

### 휴대폰 사진 구도

| 첫 촬영 | 보완 후 |
| --- | --- |
| ![어두운 고양이와 잘린 발끝](sd-snow-before.jpg) | ![야간 조명과 전신 사진](sd-snow.jpg) |
| ![가장자리가 잘린 간판](sd-ribbon-before.jpg) | ![세로 화면에 담긴 간판과 두 사람](sd-ribbon-tall.jpg) |

노을 사진은 지도에서 산책하며 두 곳에 들러 찍었습니다. 눈 오는 밤 사진과 초기 구도 점검은 장소 바로 가기에서 찍었습니다.

## 홍대에서 서강대교를 건너기

[홍대 → 서강대교 북단](https://seoul-walk-pink.vercel.app/?street=mapowalk) · [북단 → 서강 나루](https://seoul-walk-pink.vercel.app/?street=wingwalk) · [나루 → 북단](https://seoul-walk-pink.vercel.app/?street=wingwalkback) · [북단 → 홍대](https://seoul-walk-pink.vercel.app/?street=mapowalkback)

![한강 위로 날아오른 라일락색 종이새](sgw-birds.jpg)

[종이새 여울](https://seoul-walk-pink.vercel.app/?street=sogangbird)에서 종이 색을 고르고, 셔터를 누르기 전에 **다시 날리기**로 날갯짓을 맞춰 보세요. 종이새가 보이는 구간에서 난간 조명이 인물을 가려 그 주변만 조명을 덜어냈습니다.

| 노을 | 야간 조정 전 | 야간 조정 후 |
| --- | --- | --- |
| ![파도 물빛](sgw-dusk.jpg) | ![목을 가린 조명](sgw-rail-before.jpg) | ![라일락 구름](sgw-rail.jpg) |

홍대에서 한강을 목적지로 정하면 **들를 곳**에 여덟 곳이 나옵니다. 중간에 도보 안내를 바꾸려면 서강 나루에서 **지도 → 내 주변 → 여기서 이어 걷기**를 열고 여의도한강공원 방면을 고르세요.

| [해인의 강변 매점](https://seoul-walk-pink.vercel.app/?street=riverice) | [하나의 소풍 바구니](https://seoul-walk-pink.vercel.app/?street=yeouido) |
| --- | --- |
| ![수박바 기념사진](sgw-ice.jpg) | ![체크 돗자리 기념사진](sgw-lawn.jpg) |
| [단우의 한강 라면](https://seoul-walk-pink.vercel.app/?street=hangangmarket) | [서강 나루에서 공원으로](https://seoul-walk-pink.vercel.app/?street=sogangpark) |
| ![달걀 라면 기념사진](sgw-ramen.jpg) | ![서강 나루 연결 지도](sgw-join.jpg) |

### 같은 위치에서 비교한 서강대교 야경

| 출발점에서의 거리 | 추가 조명·매점 보완 전 | 보완 후 |
| --- | --- | --- |
| 다리 북단 363 m | ![밤섬 옆](sgw-363-before.jpg) | ![색등과 난간](sgw-363.jpg) |
| 다리 북단 562 m | ![물가](sgw-562-before.jpg) | ![색등 아래](sgw-562.jpg) |
| 다리 북단 1,156 m | ![남쪽 보행로](sgw-1156-before.jpg) | ![여의도 방향 표지와 불빛](sgw-1156.jpg) |
| 홍대 3,405 m | ![기존 강변 매점](sgw-rack-before.jpg) | ![새 진열창과 매점 주인](sgw-rack.jpg) |

거리별 비교는 로컬에서 캐릭터의 이동 계산을 가속해 같은 위치를 다시 찾았습니다. 종이새와 얼음과자 사진은 명소 바로 가기에서 찍었습니다. 가판대 두 곳과 연결 지도는 일반 게임 속도로 경유지를 골라 걸은 화면입니다. 길의 선형과 매점 건물 외곽은 지도에 따랐으며 조명, 종이새, 인물과 상품은 게임용 창작물입니다.

## 여의도 대여소에서 한강공원까지

[서강 나루에서 소풍길 걷기](https://seoul-walk-pink.vercel.app/?street=sogangpark) · [물빛광장에서 마포대교 아래로](https://seoul-walk-pink.vercel.app/?street=mulbitpark) · [여의나루에서 바람개비 길로](https://seoul-walk-pink.vercel.app/?street=narugate) · [공원에서 여의나루로](https://seoul-walk-pink.vercel.app/?street=narugateback)

![여의나루로 향하는 밤의 바람개비와 색등](yp-evening.jpg)

물빛광장에서 자전거를 빌려 여의나루에 반납하고, **내 주변 → 여기서 이어 걷기**로 공원까지 걸었습니다. 도착하면 홍대와 남산, 대여소 세 곳을 고를 수 있어요. 같은 화면에서 바로 홍대 방향으로 출발하는 것까지 확인했습니다.

| 반납 직후 지도 · 이전 | 반납 직후 지도 · 보완 후 | 공원에서 다음 코스 고르기 | 여름비와 투명 우산 |
| --- | --- | --- | --- |
| ![한강으로만 표시된 위치](yp-old-map.jpg) | ![대여소 이름과 공원까지 안내](yp-new-map.jpg) | ![다섯 갈래 안내](yp-park-map.jpg) | ![여름밤 비 오는 산책길](yp-rain.jpg) |

### 같은 위치에서 다시 걷기

여의나루에서 19 m 걸은 곳에서 첫 번째 표지를 단풍나무가 가렸습니다. 표지 앞에 낮은 꽃등을 심고 양방향으로 다시 살펴봤습니다.

| 처음 | 표지 설치 후 | 시야 보완 후 |
| --- | --- | --- |
| ![입구의 가로수](yp-19-before.jpg) | ![표지를 가린 단풍나무](yp-19-tree.jpg) | ![공원 쪽 표지와 꽃등](yp-19.jpg) |

| 대여소에서 걸은 거리 | 이전 | 보완 후 |
| --- | --- | --- |
| 50 m | ![가로수 사이](yp-50-before.jpg) | ![머리 위 색등과 바람개비](yp-50.jpg) |
| 69 m | ![공원 입구 노점](yp-69-before.jpg) | ![꽃 화분과 공원 표지](yp-69.jpg) |

![눈 내리는 밤의 여의나루 산책길](yp-snow.jpg)

거리별 전후 비교와 첫 야경은 로컬에서 이동 계산을 가속해 촬영했습니다. 지도, 반납 후 환승, 여름비와 겨울눈은 일반 게임 속도에서 터치와 따라 걷기를 사용했습니다.

## 뚝섬 나루와 자양 둔치

[건대입구역 → 뚝섬 나루](https://seoul-walk-pink.vercel.app/?street=ttukwalkback) · [강에서 건대입구역으로](https://seoul-walk-pink.vercel.app/?street=ttukwalk) · [자양로 → 자양 둔치](https://seoul-walk-pink.vercel.app/?street=jaybankback) · [강에서 자양로로](https://seoul-walk-pink.vercel.app/?street=jaybank)

![밤 여덟 시, 건대입구역에서 한강으로 걷는 길](na-night.jpg)

뚝섬로의 유리 물고기와 커다란 크레용, 자양 나들목의 토끼빵을 찾아보세요. **코스 전체 → 들를 곳**에서 가게를 고르면 사진을 찍고 나서 강까지 이어 걸을 수 있어요.

| [마루의 노을빛 크레용](https://seoul-walk-pink.vercel.app/?street=waxbox) | [소담의 물비늘 유리공방](https://seoul-walk-pink.vercel.app/?street=fishtail) | [정아의 자양 달빵집](https://seoul-walk-pink.vercel.app/?street=moonbun) |
| --- | --- | --- |
| ![노을 크레용](na-waxbox.jpg) | ![살구빛 유리 물고기](na-fishtail.jpg) | ![밤 토끼빵](na-moonbun.jpg) |

| 출발점에서 걸어온 거리 | 보완 전 | 보완 후 |
| --- | --- | --- |
| 뚝섬 나루 1,263 m | ![노점 사이 공터](na-1263-before.jpg) | ![차양과 유리 진열창](na-1263.jpg) |
| 뚝섬 나루 1,531 m | ![가로수 길](na-1531-before.jpg) | ![상가 모퉁이](na-1531.jpg) |
| 뚝섬 나루 1,756 m | ![건대 방향](na-1756-before.jpg) | ![그림 간판과 색등](na-1756.jpg) |
| 자양 둔치 1,009 m | ![차도 교차부](na-1009-before.jpg) | ![자양 나들목 난간과 방향 표지](na-1009.jpg) |
| 자양 둔치 1,164 m | ![가로등과 가판](na-1164-before.jpg) | ![간판과 진열대](na-1164.jpg) |
| 건대입구역 529 m | ![조명 추가 전](na-529-before.jpg) | ![처마 사이 색등](na-529.jpg) |

비교 사진은 로컬에서 이동 계산을 가속해 같은 거리에서 촬영했습니다. 마지막 줄은 상가를 만든 뒤 야간 조명을 한 번 더 다듬은 장면입니다. 위의 기념사진은 상점 바로 가기에서 선물을 고른 화면입니다. 일반 속도에서 조이스틱과 따라 걷기를 함께 사용한 양방향 완주, 경유지 방문과 사진 저장은 별도로 검사했습니다.

## 서울숲에서 한강으로

[서울숲호수 → 성수 강변](https://seoul-walk-pink.vercel.app/?street=grovebank) · [성수 강변 → 서울숲호수](https://seoul-walk-pink.vercel.app/?street=grovebankback) · [나비 정원 바로 가기](https://seoul-walk-pink.vercel.app/?street=glasswing)

호수 다리에서 675 m 걸으면 유리 나비가 보여요. 지도에서 나비 정원을 경유지로 고르면 사진을 찍고 앨범에 담은 뒤 다시 길을 이을 수 있어요. 대여소까지 남은 거리는 573 m예요.

![해 질 무렵 유리 나비와 기념사진](wb-glass.jpg)

| 나비 정원에서 정차 | 여름비 | 겨울밤 | 자전거 반납 후 도보 선택 |
| --- | --- | --- | --- |
| ![성수로 가는 길의 경유지](wb-stop.jpg) | ![비에 비친 꽃등](wb-rain.jpg) | ![정원의 눈](wb-winter.jpg) | ![자양로와 남단 가는 길](wb-choice.jpg) |

[북단 → 자양로 1.11 km](https://seoul-walk-pink.vercel.app/?street=dockstreet) · [자양로 → 북단](https://seoul-walk-pink.vercel.app/?street=dockstreetback) · [북단 → 남단 1.08 km](https://seoul-walk-pink.vercel.app/?street=dockbridge) · [남단 → 북단](https://seoul-walk-pink.vercel.app/?street=dockbridgeback)

| 성수 강변 도착 | 뚝섬 나루 쪽으로 출발 |
| --- | --- |
| ![1.25 km 완주와 대여소](wb-arrival.jpg) | ![자전거를 빌려 강변으로](wb-ride.jpg) |

아래는 같은 시각과 이동 거리를 맞춰 촬영한 비교 화면이에요. 로컬에서만 이동 계산을 빠르게 반복했어요. 위의 정원 방문과 자전거 대여는 일반 속도의 게임 조작으로 확인했어요.

| 서울숲호수에서 출발 | 꾸미기 전 | 같은 위치의 새 풍경 |
| --- | --- | --- |
| 195 m | ![흙길](wb-195-before.jpg) | ![방향 표지와 꽃 울타리](wb-195.jpg) |
| 450 m | ![반복되던 수레](wb-450-before.jpg) | ![꽃길과 조명](wb-450.jpg) |
| 655 m | ![정원 앞](wb-655-before.jpg) | ![꽃 아치 사이의 나비](wb-655.jpg) |
| 1,116 m | ![차도에서 끊긴 난간](wb-1116-before.jpg) | ![보행교 데크와 난간등](wb-1116.jpg) |

![강변에서 호수로 돌아가는 불빛](wb-night.jpg)

## 한강북자전거길과 자양로

[잠실대교 북단에서 대여](https://seoul-walk-pink.vercel.app/?street=northbike) · [성수 강변에서 대여](https://seoul-walk-pink.vercel.app/?street=seongsubike) · [자양로에서 걸어서 출발](https://seoul-walk-pink.vercel.app/?street=hanwalk)

자양로에서 ‘들를 곳’으로 **잠실대교 북단 자전거**를 선택하면 약 1.10 km를 걸어 [대여소 앞](nb-near.jpg)에 도착해요. 가까운 자양 둔치까지는 871 m, [성수 강변까지](nb-arrival.jpg)는 4.45 km예요. [자전거 구도로 기념사진](nb-portrait.jpg)을 찍거나 중간에 나갔다가 **마지막 위치에서 이어 타기**로 돌아올 수 있어요.

| 바꾸기 전 | 같은 위치에서 다시 촬영한 화면 |
| --- | --- |
| ![자양로 옆벽](nb-shop-267-before.jpg) | ![보름달 수선의 원피스 간판](nb-shop-267.jpg) |
| ![같은 글자의 상점들](nb-shop-645-before.jpg) | ![돌담 사진실 카메라 그림](nb-shop-645.jpg) |
| ![골목 입구의 반복 간판](nb-shop-682-before.jpg) | ![아침 필름의 필름통](nb-shop-682.jpg) |
| ![돌바닥이 이어지던 둔치](nb-180-before.jpg) | ![자양 초롱길 입구](nb-180.jpg) |
| ![산책로 옆 광장](nb-1260-before.jpg) | ![한강 옆 가로수와 꽃길](nb-1260.jpg) |
| ![분당수서로 차선이 보이던 곳](nb-2071-before.jpg) | ![노을 무지개길 교각과 천장 조명](nb-2071.jpg) |
| ![동일로와 평면으로 겹치던 구간](nb-2798-before.jpg) | ![물빛 고래길의 움직이는 고래등](nb-2798.jpg) |

| 비 오는 밤 | 눈 내리는 저녁 |
| --- | --- |
| ![물빛 고래길 반사광](nb-rain.jpg) | ![무지개길 입구](nb-snow.jpg) |

길의 선형과 교량 교차 위치는 OpenStreetMap을 따랐습니다. 대여소와 간판, 정원, 교각 모양과 높이, 조명은 게임용으로 만들었습니다. 강변 사진은 코스를 연결한 뒤 조경 전후를, 다리 사진은 상판을 올리기 전후를 비교했습니다. 비교용 화면만 이동을 가속했습니다.

별도의 일반 속도 검사에서 PC 키보드 입력 후 **따라 타기**로 4.45 km를 달렸습니다. 터치 에뮬레이션에서는 조이스틱으로 출발해 **따라 걷기**로 대여소에 들른 뒤 자전거를 빌려 자양 둔치까지 달렸습니다. 중간에 수동 조작으로 바꾸고 사진을 저장한 다음 다시 접속해 완주 기념표와 조기 반납도 확인했습니다.

## 건대입구역 고래극장

[고래극장 앞에서 시작](https://seoul-walk-pink.vercel.app/?street=orca) · [성수역에서 출발](https://seoul-walk-pink.vercel.app/?street=aquarium) · [건대입구역에서 출발](https://seoul-walk-pink.vercel.app/?street=ilgam)

아차산로에서 2호선 고가와 상점 사이에 물고기등 80개를 달았어요. 역 맞은편 좁은 인도에서는 여섯 폭의 그림 속 열차가 파도 아래로 들어갔다 나옵니다. 길과 건물, 철도 위치는 OpenStreetMap을 따랐고 등과 그림, 고래극장은 게임을 위해 만들었어요.

| 바꾸기 전 | 같은 구간을 다시 걸은 화면 |
| --- | --- |
| ![아차산로의 가로수](whale-775-before.jpg) | ![고가와 상점 사이에 매단 물고기등](whale-775-after.jpg) |
| ![교차로 직전 상점 옆벽](whale-835-before.jpg) | ![해파리 등방](whale-835-after.jpg) |
| ![역 맞은편 포스터](whale-1300-before.jpg) | ![파도 속으로 들어가는 전동차 판화](whale-1300-after.jpg) |
| ![승강장 아래 반복되던 광고판](whale-1390-before.jpg) | ![거북이와 해파리 전시창](whale-1390-after.jpg) |

| 비 오는 밤의 아차산로 | 아기 범고래를 불러 찍은 사진 |
| --- | --- |
| ![물고기등과 빗길](whale-rain.jpg) | ![범고래 가족사진](whale-family.jpg) |

전후 비교는 성수에서 잠실로 가는 코스의 같은 거리에서 게임 시간을 빠르게 진행해 촬영했어요. 별도로 보행 속도를 바꾸지 않은 브라우저에서 성수역부터 [자양로 도착](whale-arrival.jpg)까지 2.95 km를 이동했어요. 조이스틱으로 출발해 **따라 걷기**를 켜고 고래극장, 하늘 연못, 해파리길에서 차례로 멈춰 사진을 저장했어요. [건대입구역부터 극장까지 약 90 m](whale-joystick.jpg)는 터치 조이스틱만 썼어요. [세로 화면의 비 오는 밤](whale-night.jpg)도 확인했습니다.

## 돈의문 전차길

[돈의문 골목에서 출발](https://seoul-walk-pink.vercel.app/?street=tramwalk) · [박물관에서 출발](https://seoul-walk-pink.vercel.app/?street=tramwalkback) · [검표한 달빛 승차권](tram-pass.png)

돈의문 골목으로 약 23 m 들어가면 [기념 승차권 매표소](tram-booth.jpg)가 나와요. 표를 골라 흥화문과 전구가 늘어선 산책길을 지나면 서울역사박물관 앞에 닿아요. 381호는 전시 차량이에요. 매표소와 상점 진열, 승차권은 게임을 위해 그렸습니다.

| 바꾸기 전 | 같은 위치에서 다시 걸은 화면 |
| --- | --- |
| ![입구에서 24 m, 예전 전시 벽](tram-24-before.jpg) | ![승차권 매표소와 야간 전차 그림](tram-24-after.jpg) |
| ![82 m, 똑같은 진열장이 늘어선 골목](tram-82-before.jpg) | ![달력 가게와 만화방, 색연필이 보이는 문방구](tram-82-after.jpg) |
| ![93 m, 극장 건너편 빈 창문](tram-93-before.jpg) | ![극장 맞은편 시계점](tram-93-after.jpg) |
| ![275 m, 박물관 앞의 빈 잔디](tram-garden-before.jpg) | ![벤치와 작은 전구가 있는 전차길](tram-garden-after.jpg) |

| 휴대폰 가로 화면에서 전차 전체 | 비 오는 밤의 창가 구도 |
| --- | --- |
| ![전차와 인물](tram-381.jpg) | ![창가에서 손을 흔드는 모습](tram-night.jpg) |

[휴대폰 세로 화면으로 보기](tram-window.jpg) · [밤 10시 빗속 산책길](tram-rain.jpg)

전후 비교용으로만 시각을 고정하고 이동 계산을 가속했어요. 별도로 터치 조이스틱과 PC 키보드로 출발한 뒤 게임의 **따라 걷기**로 양방향을 완주했어요. 검표한 승차권은 새로고침 후 **산책 수첩 → 서울 전차 승차권**에서 PNG로 저장했어요.

### 전차에서 골목으로 돌아오는 길

[박물관에서 출발](https://seoul-walk-pink.vercel.app/?street=tramwalkback)해 새문안극장에서 모퉁이를 돌면 생활사전시관이 보여요. 옛 텔레비전에서 노을과 달빛 전차를 찾아보세요. [서대문여관](tram-inn.jpg) 창에는 호실별 열쇠도 걸려 있어요.

| 극장 맞은편의 기존 진열장 | 같은 모퉁이에서 본 생활사전시관 |
| --- | --- |
| ![원래 진열창](tram-display-before.jpg) | ![브라운관 TV 두 대와 라디오, 다이얼 전화기](tram-display-after.jpg) |

두 장 모두 모바일 Chromium에서 화면을 돌리고 조이스틱으로 이동해 촬영했어요. 각 모퉁이에서 지도를 열어 다음 조작 방향을 계산했어요. 게임의 따라 걷기, 시간 가속과 위치 변경은 쓰지 않았어요.

## 고양이의 실타래

[이대에서 팝업북으로](https://seoul-walk-pink.vercel.app/?street=threadwalk) · [팝업북에서 이대로](https://seoul-walk-pink.vercel.app/?street=threadwalkback) · [수첩에서 저장한 그림엽서](thread-card.png)

이대 옷장길에서 북아현까지, 새끼 고양이가 바람에 날린 리본을 쫓아가요. 실제 서울 도로를 따라 걷는 884 m 코스예요. 가게와 벽화는 게임을 위해 만든 창작물입니다.

| 옷장길에서 출발해 12 m 지점 | 같은 자리의 리본 가게와 첫 번째 벽화 |
| --- | --- |
| ![옷장길의 이전 간판과 옆벽](thread-before.jpg) | ![배꽃 리본 가게와 실타래](thread-after.jpg) |
| **북아현로11길 436 m 지점** | **같은 자리의 세 번째 벽화** |
| ![북아현 주택가의 옆벽](thread-moon-before.jpg) | ![달빛 아래 잠든 고양이](thread-moon-after.jpg) |

**따라 걷기**를 누르면 각 벽화 앞에서 멈춰요. **실타래 벽화 찍기**로 기념사진을 남긴 뒤 다시 **따라 걷기**를 누르세요. 코스 전체에서 다른 경유지를 선택하면 그곳으로 안내가 바뀌어요. 네 벽화를 모두 찍으면 산책 수첩에서 그림엽서를 저장할 수 있어요.

![인물과 확대 막대가 겹치지 않는 가로 화면](thread-photo.jpg)

전후 비교는 로컬에서 이동 계산을 가속해 같은 위치에 맞췄습니다. 촬영과 앨범 복원은 조이스틱 또는 키보드로 출발해 게임의 따라 걷기를 이용했습니다.

## 이대 앞 옷장길의 배꽃 리본 가게

[옷장길에서 출발](https://seoul-walk-pink.vercel.app/?street=ewha) · [비 오는 밤의 자줏빛 리본](ribbons-night.jpg)

분홍 리본 간판 아래에서 나리를 만나면 머리 뒤에는 큰 리본을, 앞에는 작은 배꽃 핀을 달아요. 이전에 받은 리본도 **메뉴 → 내 리본 상자**에서 다시 꺼낼 수 있어요.

| 옷장길 출발점에서 본 가게 | 같은 자리에 달린 리본 간판 |
| --- | --- |
| ![기존 거리](ribbons-before.jpg) | ![새 리본 가게](ribbons-after.jpg) |

![배꽃 핀을 달고 나리와 찍은 사진](ribbons-portrait.jpg)

| 한복 체험 버튼 조정 전 | 같은 자리에서 오른손 쪽으로 옮긴 뒤 |
| --- | --- |
| ![옷을 가리던 버튼](ribbon-palace-before.jpg) | ![한복과 리본을 함께 착용한 모습](ribbon-palace-after.jpg) |

## 잠실대교 남단의 바람꽃 정원

[다리 남단에서 111 m 걷기](https://seoul-walk-pink.vercel.app/?street=songpawalkback) · [정원 바로 가기](https://seoul-walk-pink.vercel.app/?street=windgarden) · [겨울밤 세로 사진](windgarden-snow.jpg)

잠실역 쪽으로 걸으면 첫 상점에 닿기 전, 오른쪽 네 곳에서 색동 종이꽃 13개가 돌아갑니다. 실제 도로 선형을 따라 게임 속에 꾸민 정원입니다. **지도 → 코스 전체 → 들를 곳 → 잠실 바람꽃 정원**을 고르면 사진을 찍을 자리에서 멈춥니다. 카메라를 닫고 상단의 **따라 걷기**를 누르면 잠실역까지 산책을 이어갑니다.

| 남단에서 90 m 지점 | 같은 곳에서 본 바람꽃과 억새 |
| --- | --- |
| ![정원 조성 전 남단 보도](windgarden-before.jpg) | ![화단을 지나 잠실역으로 가는 길](windgarden-after.jpg) |

위 두 장은 로컬에서 이동 계산을 가속해 같은 거리와 시각을 맞춰 촬영했습니다. 아래 사진은 모바일 터치 화면에서 촬영 버튼을 눌러 비교했습니다. 사진을 찍는 동안에만 캐릭터가 꽃밭 앞에 서고 실제 보행 위치와 경로 진행도는 그대로 유지됩니다.

| 난간과 가로등이 겹치던 구도 | 꽃과 인물이 모두 보이는 구도 |
| --- | --- |
| ![카메라 앞의 난간](windgarden-rail.jpg) | ![바람꽃 기념사진](windgarden-portrait.jpg) |

## 건대입구 하늘 연못과 금붕어 그림방

[금붕어 그림방 열기](https://seoul-walk-pink.vercel.app/?street=fishpaint) · [하늘 연못에서 시작](https://seoul-walk-pink.vercel.app/?street=skypond) · [성수역에서 자양로까지 걷기](https://seoul-walk-pink.vercel.app/?street=aquarium)

**금붕어 색칠하기**에서 물감을 고르고 이름을 붙여 보세요. **연못에 띄우기 → 연못까지 걸어가기 → 금붕어에게 먹이 주기**를 누르면 왕관 쓴 내 금붕어가 가까이 옵니다. [수첩에서 엽서 꺼내기](konkuk-journal.jpg)와 사진 앨범은 따로 이용할 수 있어요. 그림방에서 색상과 이름을 다시 고르면 연못과 수첩의 금붕어가 함께 바뀝니다.

| 성수역에서 1,375 m 지점 | 같은 위치에 전시창과 물결 조명을 넣은 뒤 |
| --- | --- |
| ![연못 뒤로 이어지는 빈 유리벽](konkuk-before.jpg) | ![고래와 해파리, 물고기 떼가 보이는 창](konkuk-after.jpg) |

위 비교는 로컬에서 이동 계산을 가속해 같은 거리와 시각에 촬영했습니다. 두 건물의 실제 외곽선 189 m를 따라 수조 전시창 11개와 가게 9곳을 꾸몄습니다. 상호와 상품, 전시는 게임을 위해 만들었습니다. 주변 노점에서는 각기 다른 사연과 기념품을 만날 수 있습니다.

| 우진의 그림방 | 왕관을 쓴 파란 금붕어 |
| --- | --- |
| ![우산 옆으로 보이는 그림방 상인과 엽서](konkuk-workshop.jpg) | ![연못에서 만난 금붕어 다섯 마리](konkuk-feed.jpg) |

**지도 → 내 주변**에서 [잠수부의 책장](konkuk-book.jpg)을 고르면 옆 꽃수레와 겹치지 않는 카운터로 걸어갑니다. 가게 도착 시에는 캐릭터와 상인이 모두 보이는 쪽으로 카메라를 돌립니다. 아래 두 장은 같은 위치에서 촬영했습니다.

| 호수 만화방에 도착했을 때 | 상인까지 시야를 확인한 뒤 |
| --- | --- |
| ![나무에 가린 만화방 간판과 상인](konkuk-counter-before.jpg) | ![길 반대편에서 바라본 만화방과 상인](konkuk-counter-after.jpg) |

아래 기록은 전시창을 넣은 개발판에서 좌표 이동이나 시간 가속 없이 성수역에서 자양로까지 2.95 km를 이동한 결과입니다. 조이스틱으로 출발한 뒤 게임의 달리기와 따라 걷기를 사용했습니다. 하늘 연못과 아차산로 해파리길에서 사진을 찍어 앨범에 담고 [자양로에 도착](konkuk-finish.jpg)하기까지 약 4분 29초가 걸렸습니다.

[30ba4c2 공개판](https://github.com/boinlee/Seoul-Walk/commit/30ba4c2dace5097ddd3bf414e4623f02e06da935)에서는 2.95 km 코스 중간에 **내 주변** 지도로 그림방까지 걸어갔습니다. 보라색 금붕어 ‘몽실이’를 띄우고 [연못에서 사진을 찍은 뒤](konkuk-purple.jpg) 원래 경로 23번째 지점에서 안내를 이어 [자양로까지 완주](konkuk-resume.jpg)했습니다. 터치 에뮬레이션에서 게임의 조이스틱과 따라 걷기를 사용한 결과이며, 약 4분 33초 동안 16,361개 프레임을 기록했습니다. 평균 59.9 FPS, 95백분위 간격 17 ms였습니다.

## 홍대에서 잠실까지 여름 밤비 속으로

[그림방을 추가하기 전 공개판 b81082a](https://github.com/boinlee/Seoul-Walk/commit/b81082a894c0d665b9e7ce2b6b3ede9af9509037)에서 홍대 → 광화문 → 청계천 → 을지로 → 성수 → 잠실 순으로 걸었습니다. 여름 밤 10시와 비를 고르고 조이스틱으로 출발했습니다. 달리기와 따라 걷기를 시작한 뒤 좌표와 시간 변경 없이 23.67 km를 35분 19초에 완주했습니다. 다섯 구간의 도장과 종주 기념품도 확인했습니다.

| 잠실대교 | 잠실 도착 |
| --- | --- |
| ![우산을 들고 건너는 잠실대교](rainy-city-bridge.jpg) | ![완주 거리와 기념품 안내](rainy-city-finish.jpg) |

[100회 측정 원본](rainy-city-samples.jsonl)의 `frames`는 구간 평균 FPS, 프레임 간격 95백분위(ms), 100 ms를 넘은 프레임 수 순서입니다. 구간 평균은 59.0~60.0 FPS였고 전체에서 100 ms를 넘은 프레임은 2개였습니다. 사용 중인 JavaScript 힙은 40~83 MiB, 마지막 표본은 54 MiB였습니다. 데스크톱 Chromium에서 844×390 터치 화면을 에뮬레이션한 결과로, GPU 메모리와 실제 휴대폰 성능은 별도 측정이 필요합니다.

## 왕십리 별밤극장

[매표소](https://seoul-walk-pink.vercel.app/?street=marquee)에서 **별밤극장 포스터 고르기 → 수첩에 담기**를 눌러 보세요. 다시 접속한 뒤에도 **메뉴 → 산책 수첩 → 왕십리 별밤극장 포스터**에서 꺼내 **기기에 저장**할 수 있습니다. 이곳은 게임을 위해 만든 야외 매표소입니다.

| 신당에서 1,250 m를 걸은 지점 | 같은 지점에 극장을 넣은 뒤 |
| --- | --- |
| ![유리벽으로 끝나는 광장](marquee-before.jpg) | ![광장 왼편을 밝히는 별밤극장](marquee-after.jpg) |

위 두 장은 [신당에서 행당동으로 가는 코스](https://seoul-walk-pink.vercel.app/?street=platform)에서 이동 계산을 가속해 위치와 방향을 맞췄습니다. 아래는 직접 키보드로 광장을 걸으며 촬영한 화면과 세로 화면에서 [다시 연 수첩](marquee-book.jpg)입니다.

![비 오는 밤에 매표소에서 물러나 바라본 극장](marquee-night.jpg)

| 한강의 아침 | 지붕 위의 달 | 왕십리 막차 |
| --- | --- | --- |
| ![강 위의 돛단배](marquee-river.png) | ![한옥과 초승달](marquee-roof.png) | ![보름달 아래 초록 전철](marquee-train.png) |

## 경의선 숲길 꽃기차

홍대에서 신촌 쪽으로 걸어가면 레드로드가 끝난 뒤 왼쪽으로 [꽃기차](https://seoul-walk-pink.vercel.app/?street=flowertrain)가 보입니다. **계절 꽃 구경하기**에서 꽃을 고르면 다온과 같이 사진을 찍을 수 있어요. **지도 → 내 주변 → 주변 장소 → 숲길 과일청 → 따라 걷기**로 은수에게 들렀다가 같은 방법으로 돌아올 수 있습니다.

| 홍대 출발 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 570 m | ![신촌로4길 초입](railgarden-570-before.jpg) | ![꽃기차와 숲길을 알려 주는 문](railgarden-570.jpg) |
| 580 m | ![동일한 꽃 노점 두 곳](railgarden-580-before.jpg) | ![기관차와 과일청 두 가게](railgarden-580.jpg) |

같은 거리를 걸은 두 화면을 오후 6시로 맞췄습니다. 거리 비교와 야간 입구 촬영에서는 이동 계산을 가속했습니다. 아래는 휴대폰 화면에서 가게 두 곳을 왕복하며 찍은 사진과 [비 내리는 밤의 입구](railgarden-night.jpg)입니다. 가게와 장식은 게임을 위해 만들었습니다.

| 다온의 꽃기차 | 은수의 과일청 | 밤의 입구 |
| --- | --- | --- |
| <img alt="꽃기차 앞 다온과 기념사진" width="185" src="railgarden-flowers.jpg"> | <img alt="과일청 가게 앞 은수와 기념사진" width="185" src="railgarden-tea.jpg"> | ![비 오는 밤 숲길 입구](railgarden-night.jpg) |

## 레드로드 여섯 가게

[플리마켓 입구](https://seoul-walk-pink.vercel.app/?street=redfair)에서 **거리 음반전 도장**을 누르고 다홍이나 청록 잉크를 고르세요. **한 장의 서울까지 걷기**를 누르면 옆 가게로 안내합니다. 가게마다 상인과 사진을 찍을 수 있어요. 모은 도장은 **메뉴 → 산책 수첩 → 레드로드 여섯 가게**에서 다시 볼 수 있습니다.

| 지후와 기념사진 | 완성한 [그림엽서](redfair-card.png) |
| --- | --- |
| <img src="redfair-photo.jpg" width="220" alt="한 장의 서울 앞에서 지후와 찍는 사진"> | ![다홍과 청록으로 번갈아 찍은 여섯 도장](redfair-card.png) |

홍대에서 광화문 방면으로 같은 거리를 이동한 뒤, 오후 6시로 맞춰 비교했습니다. 아래 두 쌍은 로컬에서 이동 계산을 가속해 맞춘 위치입니다.

| 홍대 출발 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 452 m | ![같은 음반을 진열한 가게와 빈 벽](redfair-452-before.jpg) | ![종이꽃 벽화와 상인별 매대](redfair-452.jpg) |
| 490 m | ![레드로드 끝의 빈 모퉁이](redfair-490-before.jpg) | ![회전 음반 간판 아래 수집판](redfair-490.jpg) |

[조이스틱으로 걸은 레드로드](redfair-stick.jpg)에서는 자동 보행을 끄고 홍대에서 신촌로4길까지 약 602 m를 이동했습니다. [비 오는 밤의 노점](redfair-rain.jpg)은 게임의 다음 가게 안내로 찾아갔습니다. 도장 세 개를 모은 뒤 다시 접속해 나머지 세 개를 찍었습니다.

## 장통교 호작도와 을지 은하수 사진관

[장통교](https://seoul-walk-pink.vercel.app/?street=magpie)에서 **호랑이와 사진 찍기**를 눌러 [까치와 호랑이](jangtong-tiger.jpg)를 앨범에 담아 보세요. [은하수 사진관](https://seoul-walk-pink.vercel.app/?street=silverprint)에서 **사진관에 전시하기**를 누르고 [앨범에서 한 장을 고르면](eulji-picker.jpg) 진열창에 걸려요. 사진관 앞에서 다시 촬영할 수도 있어요.

![눈 내리는 장통교에서 찍은 사진을 걸고 다시 접속한 은하수 사진관](eulji-exhibit.jpg)

[홍대에서 잠실로 가는 코스](jangtong-plan.jpg)에서는 두 곳 모두 **지도 → 코스 전체 → 들를 곳**에서 고를 수 있어요. 아래는 보행로를 조정한 다음 장식과 상점을 넣기 전후예요. 같은 시간에 코스 안내를 따라 걸었고, 비교 지점 사이에서는 이동 계산을 가속했어요.

| 17시 44분 | 작업 전 | 작업 후 |
| --- | --- | --- |
| 청계천 출발 28 m | ![장통교 건너편 잔디](jangtong-before.jpg) | ![호작도와 건널목 반사등](jangtong-after.jpg) |
| 을지로 출발 934 m | ![창경궁로의 기존 진열창](changgyeong-before.jpg) | ![은하수 사진관과 한지 인쇄소](changgyeong-after.jpg) |

## 남영 빵열차에서 철길까지

[빵집에서 시작하기](https://seoul-walk-pink.vercel.app/?street=breadtrain) · [남영역 철길](https://seoul-walk-pink.vercel.app/?street=namyeong) · [남산에서 한강까지](https://seoul-walk-pink.vercel.app/?map=seoul)

[노점에 가려졌던 사진](nam-cart.jpg)과 같은 위치에서 비 오는 밤에 다시 찍었어요. 모형 기차의 첫 번째 화차에는 내가 고른 빵이 실려요.

![딸기빵을 실은 남영 빵열차와 역전 골목](nam-bread.jpg)

가게에서 **승차권 받고 사진 찍기**를 누르고, 사진 모드에서 나와 빵집을 다시 열면 **남영역 철길까지 걷기**를 선택할 수 있어요. 자유 산책 출발점에서 약 119 m예요. [건널목 중간에 지도를 열고](nam-resume.jpg) 다시 접속해 [눈 내리는 역 앞](nam-snow.jpg)까지 걸었어요. [전동차를 촬영한 뒤](nam-train.jpg) [산책 수첩](nam-book.jpg)에서 마지막에 발급받은 표를 내려받았어요.

남산에서 한강 방면으로 출발했을 때는 **지도 → 코스 전체 → 들를 곳**에서 [남영 빵열차](nam-stop.jpg)를 선택했어요. [빵을 고른 뒤](nam-choose.jpg) 역을 경유해도 한강까지 남은 안내가 이어져요.

![남영역 도장을 찍은 딸기빵 승차권](nam-ticket.png)

한강대로에서 [택시와 같은 차로를 따라가던 코스](nam-lane.jpg)를 [횡단보도 옆 보도](nam-paving.jpg)로 옮겼어요. 원본 지도에서 확인한 보행로 두 곳을 따르고, 횡단보도 양쪽 연장선과 서쪽 청파로 건널목은 게임을 위해 이었어요.

### 남산에서 한강까지 조이스틱으로 걷기

8.55 km 코스에서 [원효대교를 건너](nam-bridge.jpg) [한강에 도착](nam-arrival.jpg)했어요. 모바일 Chromium에서 저장 위치를 읽어 조이스틱과 화면 회전 입력을 보내는 방식으로 302개 중간 지점을 지났어요. 처음부터 끝까지 16분 7초가 걸렸고 실제 이동량은 조향 오차를 포함해 8,570 m였어요. 보행선을 수정한 직후 진행한 검사로, 가게와 알림 디자인은 이후 다듬었어요. [가로 화면에서 다시 찍은 알림](nam-toast.jpg)은 로컬 가속 보행으로 확인했어요.

### 같은 자리에서 거리 비교

보행로를 옮긴 뒤 가게를 꾸미기 전과 후에 남산 방향 28곳, 한강 방향 30곳에서 같은 위치와 각도로 촬영했어요. 비교 촬영은 로컬에서 보행 계산을 가속하고 시간과 날씨를 고정했어요.

| 진행 방향과 거리 | 변경 전 | 변경 후 |
| --- | --- | --- |
| 한강행 3,426 m | ![겹치는 식당 진열대](nam-3426-before.jpg) | ![음반 가게와 로스터리](nam-3426.jpg) |
| 한강행 3,483 m | ![빈 건물 앞](nam-3483-before.jpg) | ![여행 가방 수선과 사진관, 꽃수레](nam-3483.jpg) |
| 남산행 5,061 m | ![횡단보도 끝 벽](nam-5061-before.jpg) | ![남영역의 저녁 벽화](nam-5061.jpg) |
| 남산행 5,089 m | ![한강대로 맞은편](nam-5089-before.jpg) | ![시간에 맞춰 바늘이 도는 남영 시계점](nam-5089.jpg) |

## 홍대에서 잠실까지 이어 걷기

[56a27a8 공개판](https://github.com/boinlee/Seoul-Walk/commit/56a27a8)에서 진행한 기록이에요. 모바일 Chromium에서 조이스틱으로 출발한 뒤 게임 안의 달리기와 따라 걷기를 사용했어요. 좌표를 바꾸거나 시간을 가속하지 않았어요. 광화문, 청계천, 을지로, 성수를 지나 잠실까지 23.65 km를 35분 20초 동안 걸어 다섯 구간 도장을 모았어요. 이 장거리 기록은 이후의 충무로와 종로 변경을 포함하지 않아요.

| [홍대 출발](samil-hongdae.jpg) | [잠실 도착](samil-jamsil.jpg) |
| --- | --- |
| ![조이스틱 출발](samil-hongdae.jpg) | ![잠실 달빛 분수 도착](samil-jamsil.jpg) |

## 종로 낙관방과 수표교 물고기등

[종로 낙관방](https://seoul-walk-pink.vercel.app/?street=seal) · [수표교 물고기등](https://seoul-walk-pink.vercel.app/?street=supyo) · [익선동에서 출발](https://seoul-walk-pink.vercel.app/?map=seoul)

| 익선동에서 청계천으로 | 익선동에서 을지로로 |
| --- | --- |
| ![낙관을 새기고 찍은 사진](jong-seal.jpg) | ![수표교 물고기등 옆에서 찍은 사진](jong-fish.jpg) |

**들를 곳**에서 종로 낙관방을 골라 가게에 도착했어요. [도장에 글자와 색을 고르고](jong-edit.jpg) 기념사진을 찍은 뒤 다시 접속했어요. [수첩](jong-journal.jpg)에서 다시 고른 [주홍색 도장 원본](jong-seal.png)과 [비 오는 밤의 쪽빛 도장](jong-blue.jpg)을 볼 수 있어요. 수표교에서는 [우산을 들고 걷다가](jong-rain.jpg) [세로 사진](jong-portrait.jpg)을 찍었어요.

종로 두 길을 모두 차로에서 보도로 옮겼어요. [예전 종로17길 앞 차로](jong-west-road.jpg)와 [수표로 앞 차로](jong-east-road.jpg)는 이동 경로가 바뀌기 전 모습이에요. 서쪽은 지도에 있는 횡단보도를 따르고 동쪽은 횡단 보행로를 보도까지 연장했어요. 일부 횡단 표시, 상점과 장식은 산책을 위해 만들었어요.

| 익선동 출발 | 보행로를 옮긴 직후 | 가게와 조명 추가 후 |
| --- | --- | --- |
| 청계천 방향 488 m | ![종로의 비어 있는 창](jong-488-before.jpg) | ![붓과 도장을 파는 낙관방](jong-488.jpg) |
| 청계천 방향 617 m | ![삼일대로 건너편](jong-617-before.jpg) | ![새로 불을 켠 은세공 가게](jong-617.jpg) |
| 을지로 방향 518 m | ![종로 모퉁이](jong-518-before.jpg) | ![모퉁이를 따라 이어지는 금은방](jong-518.jpg) |
| 을지로 방향 989 m | ![수표교에서 동쪽으로](jong-989-before.jpg) | ![청계천을 따라 걸린 물고기등](jong-989.jpg) |

비교 촬영은 로컬에서 이동 계산을 가속했어요. 두 코스 61곳에서 캐릭터 위치와 보는 방향을 각각 맞췄어요. 별도로 가로형 모바일 Chromium의 터치 입력만으로 청계천까지 31개, 을지로까지 37개 지점을 거쳐 걷고 반대 방향도 완주했어요. 낙관방 체험 검사는 게임의 따라 걷기를 사용했어요.

## 충무로 골목극장

[극장 바로 가기](https://seoul-walk-pink.vercel.app/?street=chungmuro) · [을지로에서 걸어가기](https://seoul-walk-pink.vercel.app/?street=bangsan)

3번 출구를 지나 극장 앞에서 **극장 앞 사진 찍기**를 눌러 보세요. 충무로 건너편 렌즈 수리점에는 오래된 카메라와 필름을 진열했어요.

| 노을 | 눈 오는 밤 |
| --- | --- |
| ![세 장의 서울 포스터와 영사기](chung-sunset.jpg) | ![극장의 전구와 눈](chung-snow.jpg) |

[기존 길에서는 버스와 마주쳤어요.](chung-road.jpg) 차로를 지나던 길을 보도로 옮겼고, 게임용 횡단보도에 조명을 달았어요. 첫 보행에서 신호등에 걸렸고, 기둥을 옮긴 뒤에는 [사진 중앙을 신호등이 가렸어요.](chung-signal.jpg) 극장을 더 안쪽에 배치해 [세로 화면에서도 포스터와 빗물에 비친 불빛](chung-rain.jpg)을 담을 수 있게 했어요.

| 을지로 출발 | 보행로를 옮기고 장애물을 치운 직후 | 상점과 횡단보도 추가 후 |
| --- | --- | --- |
| 187 m | ![비어 있던 교차로](chung-187-before.jpg) | ![극장 옆 벤치와 전구](chung-187.jpg) |
| 222 m | ![건너는 길](chung-222-before.jpg) | ![빛나는 노면 표시](chung-222.jpg) |
| 235 m | ![모퉁이의 빈 벽](chung-235-before.jpg) | ![카메라와 렌즈 진열창](chung-235.jpg) |

표의 비교는 동일한 보행로에서 새 장식의 표시 여부를 바꿔 촬영했어요. 로컬에서 화면 갱신 사이에 이동 계산을 더 실행했고, 두 촬영의 위치와 시야 방향이 같은지 대조했어요. 별도로 [모바일 터치 조작](chung-touch.jpg)만으로 약 842m를 걸어 23개 지점을 통과했어요. 자동 보행이나 좌표 이동은 쓰지 않았어요.

## 삼일대로 저녁신문

[실제 서울 지도](https://seoul-walk-pink.vercel.app/?map=seoul)에서 청계천을 출발지로, 을지로를 목적지로 고르세요. **들를 곳**에서 **삼일대로 저녁신문**을 고르면 두 번째 횡단보도를 건너 가판대 앞에서 잠시 멈춰요. 반대로 걸어도 같은 곳에서 사진을 남길 수 있어요.

| 노을에 찍은 사진 | 비 오는 밤에 찍은 사진 |
| --- | --- |
| ![신문을 파는 가판대와 캐릭터](samil-sun.jpg) | ![시계 아래에서 손을 흔드는 캐릭터](samil-paper.jpg) |

[우산이 진열대를 가리던 첫 구도](samil-paper-before.jpg)를 보고 캐릭터가 가판대 옆에 서도록 조정했습니다. [세로 사진](samil-portrait.jpg)도 찍어 보세요. 사진을 닫으면 걷던 자리에서 이어갈 수 있습니다.

| 같은 좌표와 시야에서 본 수정 전 | 수정 후 |
| --- | --- |
| ![건너편 빈 모퉁이](samil-corner-before.jpg) | ![바닥 조명과 가판대](samil-corner.jpg) |
| ![빗길에 카메라를 가린 버스](samil-bus-before.jpg) | ![차로와 캐릭터가 함께 보이는 시야](samil-bus.jpg) |

위 비교 화면은 로컬에서 보행 계산을 가속해 촬영했습니다. 버스의 위치는 촬영 시점마다 달라요. 별도로 [첫 번째](samil-first.jpg), [두 번째](samil-second.jpg), [세 번째](samil-third.jpg) 건널목과 [을지로 전자상가](eulji-joystick.jpg)는 시간이나 좌표를 바꾸지 않고, 게임의 따라 걷기를 끈 상태에서 브라우저 터치로 걸었습니다. [검사 방법](../../tools/SEOUL.md#삼일대로-건널목과-저녁신문)에서 두 방식을 확인할 수 있습니다.

## 을지로 전자상가와 조명 거리

[을지로에서 방산시장으로](https://seoul-walk-pink.vercel.app/?street=bangsan) · [동대문 DDP에서 을지로로](https://seoul-walk-pink.vercel.app/?street=bangsanback)

을지로18길에서 큰길을 만나면 진공관 라디오와 스피커 진열장 옆으로 걸어 보세요. 민트색 바닥등을 따라 길을 건너면 한지 조명과 탁상등, 오래된 계측기가 보입니다. 두 건물의 벽에 맞춰 꾸민 아홉 가게는 가상의 상점입니다.

| 같은 자리에서 본 수정 전 | 수정 후 |
| --- | --- |
| ![상점이 비어 있던 보도](valve-before.jpg) | ![라디오와 스피커를 진열한 전자상가](valve.jpg) |
| ![상점이 끊기던 건너편](bulbs-before.jpg) | ![전파사와 조명 가게 네 곳](bulbs.jpg) |

| 비 오는 밤, 동대문에서 돌아오는 길 | 횡단보도 건너편 |
| --- | --- |
| ![조명 가게와 빗물 반사](eulji-moon.jpg) | ![전자상가의 네온과 바닥등](eulji-valves.jpg) |

[차도에서 택시를 마주친 자리](eulji-kerb-before.jpg)와 [수정 후 보도 위 모습](eulji-kerb.jpg)은 출발 후 790 m에서 찍었어요. 경로를 바꿔 두 사진의 좌표가 다릅니다. 위 표의 수정 전후 두 쌍은 보행선을 고친 뒤 620 m와 628 m에서 각각 좌표와 시선을 고정해 비교했습니다. 이 화면들을 촬영할 때는 로컬에서 이동 계산을 가속했습니다. 실제 속도의 보행 검사는 [별도로 진행합니다](../../tools/SEOUL.md#을지로와-방산시장-간판길).

## 송파 은행길과 은행잎 서가

[석촌호수에서 출발](https://seoul-walk-pink.vercel.app/?street=postcardwalk) · [잠실역에서 출발](https://seoul-walk-pink.vercel.app/?street=songpawalk) · [잠실대교 남단에서 자양로까지](https://seoul-walk-pink.vercel.app/?street=otterwalk) · [반대편 자양로에서 출발](https://seoul-walk-pink.vercel.app/?street=otterwalkback)

잠실역과 잠실대교 남단을 사이에 두고 한강 물빛길을 세 구간으로 나눴습니다. 지도에서 [방향과 거리](songpa-courses.jpg)를 골라 걸으세요. **들를 곳**에서 [송파 은행잎 서가](https://seoul-walk-pink.vercel.app/?street=ginkgo)를 고르면 불을 밝힌 서가 앞에 멈춥니다. 시를 고르면 간판과 수첩에 같은 그림이 남아요.

| 노을 속 은행잎 | 비 오는 밤의 시 한 편 |
| --- | --- |
| ![서가 앞에서 찍은 가을 사진](ginkgo-photo.jpg) | ![빗물에 비친 불빛과 밤길 시 카드](ginkgo-night.jpg) |

| 같은 위치에서 수정 전 | 수정 후 |
| --- | --- |
| ![보도까지 덮은 차도](songpa-kerb-before.jpg) | ![포장 경계, 자전거 표식과 해 질 녘 조명 벽화](songpa-kerb.jpg) |
| ![가로수 사이 빈 보도](ginkgo-lane-before.jpg) | ![은행잎 조명과 잠실대교 이정표](ginkgo-lane.jpg) |
| ![가로등과 벤치](ginkgo-lights-before.jpg) | ![시를 고를 수 있는 서가](ginkgo-lights.jpg) |
| ![가까워진 이웃의 우산](songpa-umbrella-before.jpg) | ![손잡이를 축으로 기울인 우산](songpa-umbrella.jpg) |

위 네 쌍은 로컬에서 이동 계산을 가속해 찍었습니다. 첫 세 쌍은 석촌호수에서 출발해 608 m, 975 m, 985 m 걸은 곳입니다. 마지막은 자양로에서 1,028 m 걸은 곳입니다. 각 쌍의 산책자 좌표와 시야 방향은 일치합니다. 이웃과 차량은 실시간으로 움직여 화면마다 위치가 다릅니다. 지도에 있는 도로와 보행로를 따르며 조명, 가게와 시는 게임을 위해 만들었습니다.

| 가로 화면에서 목록을 내리면 사라지던 지도 | 지도가 남도록 수정한 판 |
| --- | --- |
| ![왼쪽 지도가 화면 밖으로 사라진 모습](songpa-map-before.jpg) | ![상점 목록을 내려도 보이는 지도](songpa-map.jpg) |

[PC에서 잠실역을 지나기](songpa-day.jpg) · [가로 터치 화면의 회전 안내](ginkgo-turn.jpg) · [도착한 자리에서 이어 걷기](ginkgo-next.jpg)

[구간별 보행 검사](../../tests/songpa-walk.cjs)는 W 키나 조이스틱으로 출발한 뒤 게임의 달리기와 따라 걷기를 사용합니다. 서가에서 사진을 찍고 저장된 경로를 다시 열어 남은 길을 걷습니다. [시 카드 검사](../../tests/ginkgo.cjs)는 서가 바로 가기에서 시작해 수첩을 열고 PNG를 내려받습니다.

## 동대문 원단길

[새벽 재봉실에서 출발](https://seoul-walk-pink.vercel.app/?street=clothwalk) · [DDP에서 출발](https://seoul-walk-pink.vercel.app/?street=clothwalkback) · [홍대에서 잠실까지 지도](cloth-plan.jpg)

을지로43길을 지나 택시와 나란히 걷던 구간을 상가 앞 보도로 옮겼어요. 장충단로에서는 세 건널목을 지날 때마다 다음 방향과 거리가 바뀌어요. 가게와 상품은 실제 건물 외벽 위치에 맞춰 꾸민 가상의 풍경입니다.

| 수정 전 | 수정 후 |
| --- | --- |
| ![택시 옆 차도를 걷던 장면](cloth-taxi-before.jpg) | ![도란 양장점 앞 보행로](cloth-taxi.jpg) |
| ![장충단로의 두 번째 횡단보도](cloth-crossing-before.jpg) | ![진행 방향을 보여 주는 두 줄의 불빛](cloth-crossing.jpg) |
| ![지하철 출구 옆 차도](cloth-shops-before.jpg) | ![자개 가방과 매화 자수 진열창](cloth-shops.jpg) |

첫 줄은 을지로에서 1,887 m, 둘째와 셋째 줄은 성수에서 6,144 m와 6,183 m 지점이에요. 두 번째 줄은 좌표와 카메라 방향이 같고 첫째와 셋째는 안내선이 바뀌어 캐릭터 위치가 달라졌어요. 이 세 쌍은 로컬에서 이동 계산을 가속해 촬영했어요.

| 가을 노을과 한복 | 비 오는 밤의 진열창 |
| --- | --- |
| ![길모퉁이의 한복과 원단](cloth-hanbok.jpg) | ![우산을 쓰고 지나는 원단 가게](cloth-night.jpg) |

| 노을 질 때 DDP로 | 비 내리는 밤 재봉실로 |
| --- | --- |
| ![키보드로 출발한 산책](cloth-day.jpg) | ![가로 터치 화면에서 이어 걷기](cloth-rain.jpg) |

[양방향 397 m 보행 검사](../../tests/cloth-walk.cjs)에서는 키보드나 조이스틱으로 출발한 뒤 게임 안의 따라 걷기를 썼어요. [예전 산책 위치 복원](cloth-old-save.jpg)은 별도의 브라우저에 이전 저장 기록을 넣어 확인했어요.

## 성수 연 공방과 뚝섬 우표길

[성동교 북단에서 출발](https://seoul-walk-pink.vercel.app/?street=kitewalk) · [연 공방 바로 가기](https://seoul-walk-pink.vercel.app/?street=kite) · [뚝섬역에서 출발](https://seoul-walk-pink.vercel.app/?street=postwalkback)

성동교를 건너면 보행섬 위로 세 개의 방패연이 보여요. 바닥의 작은 불빛을 따라 광나루로를 건너 연 공방에 들러 보세요. 숲 우체국 앞에서 [성동교로 돌아가거나](https://seoul-walk-pink.vercel.app/?street=kitewalkback) [뚝섬역으로 이어 걸을 수 있어요](https://seoul-walk-pink.vercel.app/?street=postwalk). 도로와 건물 윤곽은 OpenStreetMap 자료를 썼고 가게, 연 전시와 쉼터는 게임을 위해 꾸몄어요.

| 수정 전 | 수정 후 |
| --- | --- |
| ![공방 쪽 빈 벽](kite-workshop-before.jpg) | ![연 공방과 가로수 옆 쉼터](kite-workshop.jpg) |
| ![노을 진 광나루로](kite-crossing-before.jpg) | ![바닥 유도등과 보행섬의 연 전시](kite-crossing.jpg) |
| ![건너편의 밤거리](kite-lane-before.jpg) | ![숲 우체국 방향 표지와 상가](kite-lane.jpg) |

앞의 두 쌍은 뚝섬역에서 출발해 425 m와 521 m, 마지막 한 쌍은 살곶이다리에서 출발해 689 m를 이동한 화면입니다. 비교용으로 이동 계산을 가속하고 멈춘 뒤 좌표와 카메라 방향이 일치하는지 확인했습니다.

**방패연 날리기**를 열고 한지 무늬를 골라 보세요. 실을 풀거나 감으면 연이 오르내려요. 끝까지 풀면 수첩에 도장이 남고 셔터를 누르면 연실 길이와 무늬가 사진에 기록돼요.

| 처음 촬영한 구도 | 얼레를 쥔 손과 연줄 수정 | 높이 날린 홍매화 연 | 눈 내리는 밤의 달 무늬 연 |
| --- | --- | --- | --- |
| ![첫 구도](kite-grip-before.jpg) | ![노을 속 방패연](kite-grip.jpg) | ![도장 받기](kite-stamp.jpg) | ![달 무늬 방패연](kite-snow.jpg) |

![청사초롱 무늬를 고른 밤](kite-night.jpg)

![숲 우체국에서 뚝섬역으로 이어 걷기](kite-postwalk.jpg)

## 왕십리광장에서 상왕십리 꽃길까지

[시계탑에서 8번 출구로](https://seoul-walk-pink.vercel.app/?street=wangwalk) · [시계탑으로 돌아오기](https://seoul-walk-pink.vercel.app/?street=wangwalkback) · [행당동에서 신당으로](https://seoul-walk-pink.vercel.app/?street=platformback)

기존 길 안내가 왕십리광장 횡단보도 중간에서 차도 쪽으로 꺾였어요. 이제 네 건널목 끝까지 걸어서 보행섬을 지나갑니다. 남은 거리와 다음 방향은 화면 위에서, 건널목 양 끝은 발밑의 유도등으로 확인할 수 있어요. 역 주변 가게와 꽃 장식은 실제 건물 윤곽에 맞춰 꾸민 가상의 풍경입니다.

| 수정 전 | 수정 후 |
| --- | --- |
| ![8번 출구 쪽에서 본 첫 횡단보도](wang-old.jpg) | ![시계탑 방향 간판과 유도등](wang-crossing.jpg) |
| ![상왕십리역 앞 빈 외벽](wang-empty.jpg) | ![꽃길 조명과 상점이 들어선 상가](wang-shops.jpg) |
| ![저녁의 상왕십리역 쪽 보도](wang-flower-before.jpg) | ![꽃열차 화원과 제과점](wang-flower.jpg) |

건널목은 성수에서 같은 거리만큼 이동한 지점으로 두 화면 사이 위치 차이가 2cm 이내예요. 상가 두 쌍은 각각 같은 좌표와 시야입니다. 이 비교에는 이동 계산을 빠르게 반복하는 [보행 검사](../../tests/west-walk.cjs)를 사용했어요. 캐릭터 좌표를 지정하지 않았습니다.

| 노을 속 왕십리광장 | 상왕십리역 꽃길 |
| --- | --- |
| ![세 번째 건널목에서 본 시계탑](wang-clock.jpg) | ![저녁 꽃길 상가 쪽으로 시선을 돌린 모습](wang-windows.jpg) |
| ![8번 출구 쪽 야간 유도등](wang-night.jpg) | ![비 오는 밤 보행섬에서 다시 연 산책](wang-resume.jpg) |

[터치와 키보드 왕복 검사](../../tests/plaza-cross.cjs)는 전체 지도에서 코스를 골라 조이스틱이나 W 키로 출발한 뒤 일반 속도의 따라 걷기를 썼어요. 돌아올 때 첫 보행섬에서 멈춰 새로 열고, 남은 세 건널목을 지나서 양쪽 도장을 확인했어요. [세로 화면의 비 오는 밤](wang-umbrella.jpg) · [왕십리 수정 당시 23.60km 코스](wang-plan.jpg)

## 잠실에서 홍대까지 비 오는 밤의 연속 보행

[9809669 공개판](https://github.com/boinlee/Seoul-Walk/commit/9809669bac61776b5874cb9f33aad0e5f213d9a9)에서 여름 밤 10시, 비를 고르고 잠실에서 출발했습니다. 터치 조이스틱으로 출발해 게임의 달리기와 따라 걷기로 23.65km를 35분 18초 동안 연결해서 걸었습니다. 좌표나 시간 배율 변경 없이 다섯 구간 도장과 도착 기록을 확인했어요. 왕십리 경로와 우산이 바뀌기 전 버전입니다.

| 잠실 출발 | 성수 | 을지로 |
| --- | --- | --- |
| ![조이스틱 출발](return-joystick.jpg) | ![성수 도착](return-0172.jpg) | ![을지로 도착](return-0396.jpg) |
| 청계천 | 광화문 | 홍대 도착 |
| ![청계천 도착](return-0416.jpg) | ![광화문 도착](return-0457.jpg) | ![홍대 완주](return-arrival.jpg) |

[97개 구간별 측정 기록](return-samples.jsonl)에서 자바스크립트 힙 사용량은 36~68MiB였고, 100ms를 넘은 프레임은 2개였어요. 프레임 배열은 순서대로 평균 초당 프레임 수, 95백분위 프레임 간격(ms), 100ms 초과 횟수입니다. 브라우저의 터치 에뮬레이션 측정값이며 실기기 성능은 다를 수 있습니다.

## 우산을 쓰고 걷는 서울

[을지 활판 골목에서 출발](https://seoul-walk-pink.vercel.app/?street=euljiprint)한 다음 **시간과 날씨 → 여름 → 22시**를 골라 보세요. 우산 색은 브라우저에 남아요. 걷다 보면 왼쪽 인쇄소 유리창의 빛과 간판이 발밑에 비치고, 빗방울과 발걸음이 자잘한 물결을 만들어요. 가로등과 전시, 가게 이름은 실제 지도 위에 꾸민 창작물이에요.

| [9809669](https://github.com/boinlee/Seoul-Walk/commit/9809669bac61776b5874cb9f33aad0e5f213d9a9) | 활자를 따라 걷는 길 |
| --- | --- |
| ![예전 활판소 출발지](showers-lane-wide-before.jpg) | ![을지 활판 골목과 유리 우산](showers-lane-wide.jpg) |
| ![이전 가로 화면의 날씨 메뉴](showers-menu-wide-before.jpg) | ![시간과 날씨, 우산 색을 한 화면에서 선택](showers-menu-wide.jpg) |

| 이전 화면과 메뉴 | 골목 산책 | 앨범과 우산 색 |
| --- | --- | --- |
| ![이전 세로 출발 화면](showers-lane-before.jpg) | ![세로로 본 골목](showers-lane.jpg) | ![사진을 저장한 앨범](showers-album.jpg) |
| ![작은 화면의 시간과 날씨](showers-menu-tall.jpg) | ![인쇄소로 걸어가는 중](showers-on-foot.jpg) | ![인쇄소 앞에서 색을 바꾼 모습](showers-soda.jpg) |

화면 속 골목에서 약 45m를 직접 이동해 **활판소 구경하기 → 인쇄소에 들어가기**를 눌렀어요. 인쇄소에 들어가면 우산을 내려놓고, 거리로 돌아오면 같은 우산을 다시 들어요. 자전거, 탑승 장면, 별도 자세를 쓰는 기념 촬영에서도 손이 자유로워요.

| 인쇄소 앞 | 실내 | 밖으로 나온 뒤 |
| --- | --- | --- |
| ![엽서 인쇄 조명](showers-door.jpg) | ![실내에서 접은 우산](showers-inside.jpg) | ![앨범에 담은 뒤 다시 연 골목](showers-restored.jpg) |

### 출발선에서 만나는 이웃

출발 코스가 가리키는 방향에 맞춰 주민이 설 자리를 찾아요. 익선동처럼 폭이 좁은 길에서는 앞뒤 거리와 좌우 간격을 함께 조절해요. 모바일 Chromium에서 열 동네의 가로와 세로 화면을 번갈아 보며 주민의 말풍선을 직접 누르고 대화했어요.

| 익선동 수표로28길 | 홍대 와우산로23길 |
| --- | --- |
| ![익선동 골목에서 만난 다희](showers-ikseon.jpg) | ![조이스틱을 벗어나 오른쪽에 선 윤재](showers-hongdae-host.jpg) |

### 상점과 가로등이 비치는 길

아래는 같은 이동 거리에서 촬영한 51쌍 중 세 곳이에요. 비교용으로 이동 연산을 가속했고 각 지점의 위치와 시야 방향을 대조했어요. 위의 인쇄소 방문과 홍대 출발 조작은 일반 속도로 진행했어요.

| 이전 | 빗물에 비친 거리 |
| --- | --- |
| ![홍익로2길 이전](showers-hongdae-before.jpg) | ![홍대에서 광화문 쪽으로 32m](showers-hongdae.jpg) |
| ![을지로 출발 518m 이전](showers-eulji-before.jpg) | ![을지로에서 성수 쪽으로 518m](showers-eulji.jpg) |
| ![잠실역 부근 이전](showers-jamsil-before.jpg) | ![잠실에서 성수 쪽으로 873m](showers-jamsil.jpg) |

## 책 한 장, 천 한 조각

[새문안 달빛서가](https://seoul-walk-pink.vercel.app/?street=moonbook) · [행당 별빛 재봉소](https://seoul-walk-pink.vercel.app/?street=moonstitch)

새문안로9길의 펼친 책에 한 줄을 남기거나 왕십리로 옆의 커다란 재봉틀로 조각보에 문구를 수놓을 수 있어요. 살구빛, 쪽빛, 라일락 중 하나를 고르고 사진 찍기 버튼을 누르면 내 기기에서 다시 방문했을 때도 글과 색이 남아요. 두 곳에서 셔터를 한 번씩 누르면 **두 골목의 책갈피**가 수첩에 찍혀요. 사진은 **앨범에 담기**로 보관해요.

| 새문안로9길의 밤 | 왕십리로의 노을 |
| --- | --- |
| ![책에 새긴 문구](folio-moonbook-wide.jpg) | ![재봉틀과 조각보](folio-moonstitch-wide.jpg) |
| ![책에 남길 한 줄 편집](folio-moonbook-editor.jpg) | ![조각보 색과 글 선택](folio-moonstitch-editor.jpg) |

좀 더 오래 걷고 싶다면 [광화문에서 서대문역 방향](https://seoul-walk-pink.vercel.app/?street=saemunanback) 또는 [행당동에서 신당 방향](https://seoul-walk-pink.vercel.app/?street=platformback)으로 출발하세요. **지도 → 코스 전체 → 들를 곳**에서 전시를 고른 뒤 따라 걷기를 켜세요. 사진을 찍은 뒤에도 같은 길에서 산책을 이어갈 수 있어요.

### 거리의 변화

| 출발점과 거리 | 이전 | 개선 후 |
| --- | --- | --- |
| 홍대 4,920 m | ![서대문역 사거리 이전](folio-4920-before.jpg) | ![길 건너에 보이는 작은 가게들](folio-4920.jpg) |
| 홍대 6,410 m | ![새문안로9길 빈 벽](folio-6410-before.jpg) | ![달빛서가와 문구점](folio-6410.jpg) |
| 을지로 4,922 m | ![왕십리로 사거리 이전](folio-4922-before.jpg) | ![옷감과 조명이 보이는 진열창](folio-4922.jpg) |
| 을지로 5,050 m | ![행당동 건너편 이전](folio-5050-before.jpg) | ![조각보 창을 밝힌 상점들](folio-5050.jpg) |

위 비교 사진은 가을 17시 48분으로 고정하고 같은 거리까지 이동 계산을 가속한 화면이에요. 전시 앞에서 따라 걷기의 시선이 잠깐 돌아갈 수 있어요. 44개 외벽의 위치와 방향은 게임의 OpenStreetMap 건물 윤곽에서 가져왔고, 진열창 98칸의 상호와 전시는 창작했어요. 해당 진열창은 외관 장식이에요.

## 홍대에서 잠실까지 연속 보행

[92b46cc 공개판](https://github.com/boinlee/Seoul-Walk/commit/92b46cc0f08512c5f575064d616777840fc66602)에서 모바일 Chromium의 조이스틱으로 출발해 게임 안의 달리기와 따라 걷기로 23.65 km를 이동했어요. 출발 지점 이후 좌표를 건너뛰거나 프레임을 가속하지 않았어요. 달리기를 켠 후 35분 18초에 다섯 구간 도장과 잠실 도착 기록을 확인했어요. 길에서 만난 이웃과 책·재봉틀 전시가 추가되기 전 버전이에요.

| 홍대 출발 | 광화문 | 청계천 |
| --- | --- | --- |
| ![조이스틱으로 출발](through-joystick.jpg) | ![광화문 도착](through-0190.jpg) | ![청계천 도착](through-0231.jpg) |
| 을지로 | 성수 | 잠실 도착 |
| ![을지로 도착](through-0251.jpg) | ![성수 도착](through-0475.jpg) | ![23.65 km 완주](through-arrival.jpg) |

[측정 표본 96개](through-samples.jsonl) · [브라우저 재현 코드](../../tests/across-seoul.cjs)

표본 구간별 브라우저 애니메이션 프레임 콜백 평균은 59.5~60 fps였고 100 ms를 초과한 간격은 한 번이었어요. JS 힙 표본은 34~63 MB였어요. 휴대폰 실기기의 GPU 메모리나 배터리 소모량은 측정하지 않았어요.

## 길에서 만난 이웃

[홍대에서 시작하기](https://seoul-walk-pink.vercel.app/?street=hongdae) · [북촌 한옥 골목](https://seoul-walk-pink.vercel.app/?street=bukchon) · [성수의 밤](https://seoul-walk-pink.vercel.app/?street=seongsu)

골목에서 이웃이 손을 흔들면 **말풍선**이나 **인사하기**를 눌러 보세요. 두 가지 이야기를 들으면 산책 친구 도장을 받아요. **산책 수첩 → 길에서 만난 이웃**에서 처음 만난 길과 나눈 이야기를 다시 읽을 수 있어요. 목적지를 정해 걷고 있다면 이웃에게 다음에 들를 곳도 물어보세요. 직접 선택해야 경유지가 바뀌어요.

[성동교에서 행당동 방향으로 걷기](https://seoul-walk-pink.vercel.app/?street=campuswalkback)를 시작하면 첫 횡단보도에서 이웃이 자리를 내어 줍니다. 두 사진은 플레이어의 위치와 시간을 바꾸지 않고 같은 모퉁이에서 게임 화면만 기록한 것입니다. 이웃의 위치는 게임을 시작한 시각과 걸음 속도에 따라 달라집니다.

| 이전 | 옆으로 비켜선 뒤 |
|---|---|
| ![서로 겹쳐 이웃이 가려지는 순간](pass-before.jpg) | ![같은 횡단보도에서 옆으로 한 걸음 비켜선 이웃](pass-after.jpg) |

| 비 오는 홍대에서 첫인사 | 다현과 나눈 이야기 |
| --- | --- |
| ![홍대의 우산과 말풍선](locals-greet.jpg) | ![동네 정원사와 대화](locals-talk.jpg) |
| ![홍대에서 남긴 사진](locals-pair.jpg) | ![다시 접속해 펼친 산책 수첩](locals-neighbors.jpg) |
| ![북촌에서 시온과 기념사진](locals-snow.jpg) | ![성수의 밤에 찍은 사진](locals-seongsu.jpg) |

위 사진은 Chromium에서 조이스틱 또는 W키로 출발해 게임의 따라 걷기를 켜고 이웃에게 말을 건 뒤 촬영했어요. 북촌과 홍대는 터치 화면을 에뮬레이션했고 성수는 PC 화면에서 확인했어요. 이웃과 가게, 벽화는 게임을 위해 만든 창작물이에요.

### 와우산로29바길

| 홍대 출발 거리 | 이전 | 이웃과 골목 전시를 더한 뒤 |
| --- | --- | --- |
| 295 m | ![오른쪽 골목의 빈 벽](locals-295-before.jpg) | ![카세트와 기타 포스터가 걸린 모퉁이](locals-295.jpg) |
| 335 m | ![왼쪽 건물의 빈 벽](locals-335-before.jpg) | ![창문 너머 전시와 손을 흔드는 이웃](locals-335.jpg) |

아래쪽 두 쌍은 같은 지점을 비교하기 위해 가을 17시 48분으로 고정하고 프레임당 이동 계산을 늘려 촬영했어요. 실제 속도의 연속 보행 측정은 별도로 진행했어요.

## 건대 소풍길과 자양 노을장

[자양로에서 건대입구로 걷기](https://seoul-walk-pink.vercel.app/?street=aquariumback) · [성수역에서 출발하기](https://seoul-walk-pink.vercel.app/?street=aquarium)

지도에서 **코스 전체 → 들를 곳**을 열고 노점을 선택하세요. 따라 걷기로 도착하면 상인과 이야기하고 마음에 드는 기념품을 고를 수 있어요. **같이 사진 찍기**를 누르면 손에 든 물건까지 사진에 남습니다. 앨범에 담고 산책으로 돌아와 다음 가게를 골라 보세요.

| [나루 한지등](https://seoul-walk-pink.vercel.app/?street=paperlamp) | [수박 한 조각](https://seoul-walk-pink.vercel.app/?street=fruitcup) | [별사탕 풍선](https://seoul-walk-pink.vercel.app/?street=skyvendor) |
| --- | --- | --- |
| ![온유와 달빛 한지등](jayang-paperlamp.jpg) | ![청이와 망고컵](jayang-fruitcup.jpg) | ![나래와 소다 풍선](jayang-skyvendor.jpg) |
| ![살구빛 한지등](jayang-paperlamp-day.jpg) | ![수박컵](jayang-fruitcup-day.jpg) | ![딸기우유 풍선](jayang-skyvendor-day.jpg) |

위쪽 사진은 밤에 자양로에서 출발해 세 곳을 차례로 들르며 찍었습니다. 게임의 달리기와 따라 걷기를 사용했고 중간에 좌표나 시간 진행 속도를 바꾸지 않았습니다. 아래쪽은 노점별로 바로 들어가 다른 기념품을 선택한 휴대폰 세로 화면입니다. OpenStreetMap에 기록된 도로와 건물 사이의 빈 곳에 게임용 노점과 간판, 조명을 더했어요. 실제 노점의 위치나 상호와는 다를 수 있습니다.

| 성수에서 잠실 방향 | 이전 | 노을장이 열린 뒤 |
| --- | --- | --- |
| 낮의 자양로 | ![자양로 상점가](jayang-before.jpg) | ![자양 노을장 입구](jayang-after.jpg) |
| 밤의 자양로 | ![밤길](jayang-dark-before.jpg) | ![야시장 등불](jayang-dark-after.jpg) |

비교 화면은 같은 거리까지 보행 계산을 빠르게 진행한 뒤 멈춰서 촬영했습니다.

## 남산 숲 도감

[필동에서 정상까지 3.26 km](https://seoul-walk-pink.vercel.app/?street=wildwalk) · [정상에서 내려오기](https://seoul-walk-pink.vercel.app/?street=wildwalkback) · [북쪽 숲 1.54 km](https://seoul-walk-pink.vercel.app/?street=wildnorth) · [남쪽 숲 1.71 km](https://seoul-walk-pink.vercel.app/?street=wildsouth) · [을지로에서 필동 입구까지](https://seoul-walk-pink.vercel.app/?street=pildong)

지도에서 **남산 → 남산 숲 도감**을 선택해 보세요. 따라 걷기를 켜면 동물 네 곳과 중간 찻집에서 잠시 멈춰요. 가까이 보거나 함께 찍은 사진을 **앨범에 담기**로 저장해 보세요. 산책 수첩에서 네 장을 모아 도감 한 장으로 간직할 수 있어요.

| [다람쥐가 도토리를 먹는 숲](https://seoul-walk-pink.vercel.app/?street=squirrel) | [두 원앙이 헤엄치는 연못](https://seoul-walk-pink.vercel.app/?street=duck) |
| --- | --- |
| ![도토리와 다람쥐](wild-squirrel.jpg) | ![연못과 원앙](wild-duck.jpg) |
| [꽃향기를 맡는 꽃사슴](https://seoul-walk-pink.vercel.app/?street=fawn) | [고개를 기울이는 부엉이](https://seoul-walk-pink.vercel.app/?street=owl) |
| ![꽃사슴 뜰](wild-fawn.jpg) | ![야간 솔숲](wild-owl.jpg) |

[솔바람 찻집](https://seoul-walk-pink.vercel.app/?street=wildtea)에서 하람과 매화차, 유자차, 오미자차 중 한 가지를 우리면 도감에 꽃이 피어요. 앨범에서 사진을 삭제하면 그 칸에 동물 그림을 보여 줍니다.

| 하람의 찻집 | 차 우리기 | 저장한 도감 |
| --- | --- | --- |
| ![솔바람 찻집](wild-tea.jpg) | ![매화차 우리기](wild-cup.jpg) | ![실제 플레이 사진으로 만든 도감](wild-book.jpg) |

게임 속 보행선은 기존 OpenStreetMap 도로를 따릅니다. 실제 동물 서식지나 영업 중인 가게의 위치를 뜻하지 않아요. 동물, 찻집, 정자, 폭포와 숲 장식은 산책을 위해 만든 풍경입니다.

### 길 사이에 더한 풍경

을지로에서 남산으로 가는 같은 거리에서 전후를 비교했습니다. 이 표의 화면은 비교 지점까지 한 프레임에 여러 번 이동한 뒤 멈춰 촬영했어요.

| 거리 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 1,605 m | ![필동 입구](wild-1605-before.jpg) | ![붉은 소나무와 관목](wild-1605-after.jpg) |
| 2,040 m | ![북측순환로](wild-2040-before.jpg) | ![바위와 단풍](wild-2040-after.jpg) |
| 3,925 m | ![남측순환로](wild-3925-before.jpg) | ![버섯 등불 정원](wild-3925-after.jpg) |

브라우저에서 전 구간을 양방향으로 걸을 때는 조이스틱이나 키보드로 출발하고 게임의 달리기와 따라 걷기를 썼어요. 좌표와 시간 진행 속도는 바꾸지 않았습니다. [북쪽 숲 출발](wild-joystick.jpg) · [남쪽 숲에서 함께 찍기](wild-pair.jpg) · [여름밤 비](wild-rain.jpg) · [겨울 눈](wild-snow.jpg) · [고개에서 길 고르기](wild-join.jpg)

## 서대문 골목 영화제

[충정로에서 출발](https://seoul-walk-pink.vercel.app/?street=cinemawalk) · [돈의문에서 출발](https://seoul-walk-pink.vercel.app/?street=cinemawalkback)

홍대 탭에서 **골목 영화제**를 고르고 **따라 걷기**를 눌러 보세요. 한 장소에서 체험을 마치면 화면 위의 **코스 복귀** 또는 **따라 걷기**로 다음 장소까지 걸을 수 있어요.

1. [충정로 필름상회](https://seoul-walk-pink.vercel.app/?street=filmshop)에서 윤슬과 제목을 짓고 표 색을 골라요. 앨범이 비어 있으면 전차 그림으로 첫 표를 만들 수 있어요.
2. [서대문역 회전목마](https://seoul-walk-pink.vercel.app/?street=carousel)에 올라가 보세요. **멈추기**로 원하는 장면을 고정하고, 사진을 찍은 뒤 **앨범에 담기**를 눌러요.
3. [경교장길 별빛극장](https://seoul-walk-pink.vercel.app/?street=starlight)의 **다시 편집하기**에서 사진을 고르면 누른 순서대로 상영돼요. 수첩에서 시사회 표를 저장할 수 있어요. 사진은 이 브라우저에 남고, 앨범에서 지운 사진은 다음에 표나 영화를 열 때 전차 그림으로 바뀌어요.

| 필름상회 | 회전목마 | 상영 순서 편집 |
|---|---|---|
| ![윤슬과 필름상회](cinema-stand.jpg) | ![노을 아래 목마](cinema-pony.jpg) | ![사진을 골라 상영하기](cinema-editor.jpg) |

![밤의 회전목마](cinema-night.jpg)
![산책 중 찍은 사진을 극장에서 상영](cinema-premiere.jpg)
![여행 앨범 사진으로 만든 시사회 표](cinema-ticket.jpg)

[조이스틱으로 출발](cinema-joystick.jpg) → [세 곳을 경유하는 지도](cinema-course.jpg) → [돈의문 도착](cinema-arrival.jpg) · [반대로 걸어 충정로 도착](cinema-reverse.jpg) · [서대문 사진관 이어 걷기](cinema-join.jpg)

1.20 km 구간을 휴대폰 터치 에뮬레이션과 PC 키보드로 각각 출발해 게임의 달리기와 따라 걷기로 양방향 완주했어요. 사진 편집과 표 저장 화면은 세 장소의 바로가기를 이용해 따로 촬영했어요.

### 충정로와 경교장길의 변화

같은 홍대 → 광화문 코스에서 이동 계산을 가속하고 같은 누적 거리에서 멈춰 촬영했어요. 길과 건물 외곽은 기존 OpenStreetMap 자료를 사용했어요. 상점과 축제 시설은 게임 속 설정이에요.

| 변경 전 | 변경 후 |
|---|---|
| ![충정로9길](cinema-4450-before.jpg) | ![충정로 필름상회](cinema-4450-after.jpg) |
| ![서대문역 광장](cinema-4850-before.jpg) | ![광장과 회전목마](cinema-4850-after.jpg) |
| ![기존 상가](cinema-5000-before.jpg) | ![진열장과 포스터](cinema-5000-after.jpg) |
| ![경교장길](cinema-5250-before.jpg) | ![전차 포스터 전시](cinema-5250-after.jpg) |

## 성수에서 잠실까지 이어 걷기

[뚝섬역](https://seoul-walk-pink.vercel.app/?street=railwalk)에서 성수에 도착하면 지도의 **내 주변 → 여기서 이어 걷기**를 열어 보세요. 다음 길을 고르면 도착한 자리에서 안내가 시작돼요.

- **성수 → 연무장길 → 건대입구역**에서 1.67 km를 걷고 [일감호 산책](https://seoul-walk-pink.vercel.app/?street=ilgam)으로 이어 갈 수 있어요.
- **건대입구역 → 일감호 → 자양로**는 2.47 km예요. 자양로에서는 [잠실대교를 건너 석촌호수](https://seoul-walk-pink.vercel.app/?street=hanwalk)로 3.55 km를 더 걸어요. 돌아올 때는 [자양로에서 건대입구역 방향](https://seoul-walk-pink.vercel.app/?street=ilgamback)으로 출발하세요.
- **성수와 석촌호수**에서는 7.69 km의 일감호 경유 산책과 기존 6.31 km의 동네 연결 코스를 각각 선택할 수 있어요.

| 갈림길 | 변경 전 | 변경 후 |
| --- | --- | --- |
| 건대입구역 | ![건대입구역에서 안내 종료](join-ilgam-old.jpg) | ![일감호와 연무장길](join-ilgam-new.jpg) |
| 자양로 | ![자양로에서 안내 종료](join-hanwalk-old.jpg) | ![잠실대교와 일감호](join-hanwalk-new.jpg) |
| 성수 | ![성수의 기존 선택지](join-yeonmu-old.jpg) | ![일감호를 지나는 긴 코스](join-yeonmu-new.jpg) |
| 석촌호수 | ![성수 방면만 표시](join-hanwalkback-old.jpg) | ![자양로와 일감호 방향 추가](join-hanwalkback-new.jpg) |

표는 같은 지역 산책로를 열어 **안내 종료**를 누른 자리에서 다시 지도를 열어 비교했어요. [건대입구역 가로 화면](join-ilgam-wide.jpg) · [자양로에서 안내 복원 후 출발](join-jayang-resume.jpg)

일감호 길 2.47 km를 터치로 양방향 완주한 화면이에요. 게임의 달리기와 따라 걷기를 사용했어요. 위치나 보행 시간을 조정하지 않았고 다음 코스가 시작된 뒤에도 양쪽 모두 45 m 이상 이동한 것을 확인했어요.

[자양로 도착](join-forward-arrival.jpg) → [잠실대교 쪽으로 출발](join-forward-continued.jpg) · [건대입구역 도착](join-reverse-arrival.jpg) → [연무장길 쪽으로 출발](join-reverse-continued.jpg)

## 뚝섬 밤우편

[성동교에서 출발](https://seoul-walk-pink.vercel.app/?street=airmail) · [성수에서 출발](https://seoul-walk-pink.vercel.app/?street=airmailback) · [비행기 바로 타러 가기](https://seoul-walk-pink.vercel.app/?street=airfield)

성수에서 **밤우편**을 고르고 **따라 걷기**를 눌러 보세요. 세 곳에 차례로 멈춰요. 체험을 마치면 위쪽의 **코스 복귀**나 **따라 걷기**를 누르세요. 한 곳만 가려면 **코스 전체 → 들를 곳**을 바꾸면 돼요.

1. [성동교 숲 우체국](https://seoul-walk-pink.vercel.app/?street=woodpost)에서 다람쥐가 들고 있는 편지를 찾아보세요. 송이에게 말을 걸어 다음 골목의 나에게 한 줄 쓰고 우표를 붙여요.
2. 뚝섬역 맞은편에서 **우편 비행기 타기 → 이륙하기**를 눌러 보세요. 높은 곳까지 올라가면 편지에 날개 소인이 찍혀요. 카메라를 돌려 노을과 함께 사진을 남길 수 있어요.
3. [성수 편지창고](https://seoul-walk-pink.vercel.app/?street=brickpost)에서 율에게 편지를 받으세요. 걸어서만 가면 발자국 소인이 찍혀요. 반대편에서 출발할 때는 율에게 맡기고 송이에게 받아요. 실제 우편 발송 없이 같은 브라우저의 수첩에 보관해요.

| 숲 우체국 | 우표 선택 | 도착한 엽서 |
| --- | --- | --- |
| ![지붕 위 다람쥐](mail-wood.jpg) | ![별밤 우표](mail-write.jpg) | ![엽서 열기](mail-read.jpg) |

| 노을 속 비행 | 밤하늘에서 |
| --- | --- |
| ![뚝섬 상공](mail-flight.jpg) | ![창문에 불이 켜지는 야경](mail-night.jpg) |
| ![구름 우표 정원](mail-garden.jpg) | ![붉은 벽돌 건물 사이 편지창고](mail-alley.jpg) |
| ![성수의 편지창고](mail-brick.jpg) | ![게임에서 내려받은 그림엽서](mail-card.jpg) |

[조이스틱 출발](mail-joystick.jpg) → [조종석 탑승](mail-runway.jpg) → [성수 도착](mail-arrival.jpg). 휴대폰 가로 화면은 터치로, 역방향은 PC 키보드로 출발해 게임의 달리기와 따라 걷기로 완주했어요. 두 번 모두 위치와 보행 시간을 바꾸지 않았어요. [여름비](mail-rain.jpg)와 [겨울 눈](mail-snow.jpg), [다시 접속한 뒤 경유지](mail-resumed.jpg), [뚝섬역에서 서울숲으로 이어 걷기](mail-join.jpg)도 확인했어요.

### 을지로에서 성수로 걸을 때

| 변경 전 | 변경 후 |
| --- | --- |
| ![왕십리로 노점](mail-6840-before.jpg) | ![가로등이 시야를 가리지 않도록 정리한 숲 우체국](mail-6840-after.jpg) |
| ![역 글자를 가리던 가지](mail-7290-before.jpg) | ![낮은 꽃 조명으로 바꾼 역 앞](mail-7290-after.jpg) |
| ![뚝섬역 승강장 옆](mail-7340-before.jpg) | ![고개를 돌려 비행장을 보는 구간](mail-7340-after.jpg) |
| ![성수일로의 비어 있던 벽돌 모퉁이](mail-7640-before.jpg) | ![제본소와 우편집 쇼윈도](mail-7640-after.jpg) |

같은 출발점에서 6,840 m, 7,290 m, 7,340 m, 7,640 m를 걸은 화면이에요. 비교 촬영은 프레임 사이에 보행 계산을 더 실행했어요. 비행장과 정원, 두 우체국과 가게는 게임 속 창작물이고 보행선과 기존 건물 윤곽은 OpenStreetMap을 참고했어요.

## 북촌에서 익선동까지 도자기 산책

[북촌에서 출발](https://seoul-walk-pink.vercel.app/?street=pottery) · [익선동에서 출발](https://seoul-walk-pink.vercel.app/?street=potteryback)

실제 서울 지도에서 **북촌 → 도자기 산책**을 선택하고 **따라 걷기**를 누르세요. 세 곳에 차례로 멈춰요. **지도 → 코스 전체 → 들를 곳**에서 다른 곳을 고르거나 선택을 지우면 원하는 곳에만 들를 수 있어요.

1. [북촌 달항아리 공방](https://seoul-walk-pink.vercel.app/?street=moonjar)에서 가람에게 인사하고 물레까지 걸어가세요. 모양, 무늬와 유약을 고르고 너비를 조절한 다음 돌려 보세요. **가마에 굽기**를 눌러야 내 작품으로 남아요.
2. [안국 달빛 전시](https://seoul-walk-pink.vercel.app/?street=porcelain)에서 내 키보다 큰 작품 옆에 서 보세요. 사진 모드 왼쪽 위 작품 이름을 누르면 최근에 빚은 열두 점 안에서 바꿔 볼 수 있어요. 아직 만든 그릇이 없다면 전시용 작품 세 점을 보여 줘요.
3. [익선 달꽃다실](https://seoul-walk-pink.vercel.app/?street=petaltea)에서 연우와 다실에 들어가세요. 마지막으로 빚은 도자기 옆에 매화차, 목련차 또는 국화차를 올려 사진을 찍을 수 있어요.

| [북촌 공방 입구](pottery-moonjar-wide.jpg) | [익선동 다실 입구](pottery-petaltea-wide.jpg) |
| --- | --- |
| ![물레와 기와 처마](pottery-moonjar-wide.jpg) | ![익선동 차와 다과](pottery-petaltea-wide.jpg) |
| ![물레에서 너비와 무늬 선택](pottery-green-wide.jpg) | ![내가 만든 청자와 달빛 전시에서](pottery-outdoor-fish.jpg) |
| ![다실의 찻장과 찻상](pottery-tea-room.jpg) | ![매화차와 백자 달항아리](pottery-tea-photo.jpg) |

[공방 안쪽](pottery-inside.jpg) · [물레에서 찍은 작품](pottery-jar-photo.jpg) · [지도에서 다음 경유지 확인](pottery-resumed.jpg)

[터치 조이스틱으로 출발](pottery-joystick.jpg) → [분홍빛 꽃병을 빚어 안국에서 촬영](pottery-outdoor.jpg) → [익선동 도착](pottery-arrival.jpg). PC 키보드로 출발한 역방향도 같은 세 곳을 거쳤어요. 두 완주에는 게임의 달리기와 따라 걷기를 사용했습니다. 표의 사진은 각 장소에 직접 들어가 작품을 바꿔 가며 촬영했습니다.

| 수정 전 | 수정 후 |
| --- | --- |
| ![북촌로](pottery-228-before.jpg) | ![북촌로 공방과 오색 천](pottery-228-after.jpg) |
| ![계동길 모퉁이](pottery-517-before.jpg) | ![모퉁이 바느질 가게](pottery-517-after.jpg) |
| ![안국 가는 길](pottery-755-before.jpg) | ![머리 위로 이어지는 등불](pottery-755-after.jpg) |
| ![익선 골목](pottery-1518-before.jpg) | ![익선 골목 상점과 간판](pottery-1518-after.jpg) |

마지막 표는 가을 오후에 같은 이동 거리에서 멈춰 찍은 비교 화면입니다. 이 비교에는 이동 계산을 가속했고, 자동으로 전시와 가게를 바라보는 구간에서는 방향이 달라집니다. 공방과 전시는 실제 지도 위에 꾸민 게임 속 장소입니다.

## 청계천 등불길

[청계광장에서 출발](https://seoul-walk-pink.vercel.app/?street=lanterns) · [소원등에서 출발](https://seoul-walk-pink.vercel.app/?street=lanternsback) · [등불 사진관에서 은호 만나기](https://seoul-walk-pink.vercel.app/?street=creekprint)

**지도 → 코스 전체 → 들를 곳**에서 하나씩 고르고 **따라 걷기**를 누르세요. 촬영 후 **앨범에 담기**를 누르면 가장 최근 사진을 한 장씩 골라 인화할 수 있어요. 빠진 장면은 은호가 그림으로 채워 줘요.

| [눈 내리는 청계광장](https://seoul-walk-pink.vercel.app/?street=moonhare) | [비 오는 광통교](https://seoul-walk-pink.vercel.app/?street=silkwings) |
| --- | --- |
| ![달토끼와 떡 찧기](creek-moonhare.jpg) | ![날개 색을 고르는 나비등](creek-silkwings.jpg) |
| [청룡과 여의주](https://seoul-walk-pink.vercel.app/?street=bluedragon) | [앨범으로 만든 인화 파일](creek-triptych.jpg) |
| ![물 위의 청룡](creek-bluedragon.jpg) | ![사진관에서 뽑은 세 컷](creek-studio.jpg) |

[조이스틱으로 출발](creek-joystick.jpg) → [사진관 앞](creek-stop-3.jpg) → [청계천 도착](creek-arrival.jpg) → [여기서 이어 걷기](creek-continue-here.jpg) → [을지로 방면 출발](creek-next-course.jpg)

정방향은 터치 조이스틱, 역방향은 PC 키보드로 출발해 게임의 달리기와 따라 걷기를 사용했습니다. 두 방향 모두 네 곳에 들러 완주했습니다. 위 야간 촬영은 각 지점으로 바로 들어가 날씨를 바꾸며 따로 찍었습니다.

| 수정 전 | 수정 후 |
| --- | --- |
| ![청계천로 건물](creek-965-before.jpg) | ![간판과 유리 진열창](creek-965-after.jpg) |
| ![청계천 도착 전 빈자리](creek-1350-before.jpg) | ![청룡등과 건너편 상가](creek-1350-after.jpg) |
| ![청룡 수염과 겹친 가로등](creek-obstructed.jpg) | ![가로등과 인물을 조정한 촬영 구도](creek-clear.jpg) |

처음 두 줄은 광화문 출발 코스에서 같은 이동 거리로 맞춘 비교 화면입니다. 비교용 보행만 가속했고 카메라가 향한 방향은 조금씩 다릅니다. 마지막 줄은 같은 청룡등 촬영 지점입니다. 세 등과 상점은 실제 서울 지도 위에 꾸민 게임 속 풍경입니다.

## 홍대에서 신촌까지

[홍대에서 출발](https://seoul-walk-pink.vercel.app/?street=wausan) · [신촌에서 출발](https://seoul-walk-pink.vercel.app/?street=wausanback)

**지도 → 코스 전체 → 들를 곳**에서 레드로드 공연, 한 컷 만화벽, 별빛 붕어빵, 동교동 별고래 중 가고 싶은 곳을 고르세요. **따라 걷기**를 누르면 근처에서 걸음을 멈춰요. 신촌에서 다음 구간을 선택하면 이대와 서대문역을 거쳐 광화문까지 같은 보행선을 이어 걸을 수 있어요.

| [홍대 한 컷 만화벽](https://seoul-walk-pink.vercel.app/?street=comicwall) | [신촌 별빛 붕어빵](https://seoul-walk-pink.vercel.app/?street=goldfish) |
| --- | --- |
| ![손가락으로 별을 그리고 대사를 입력하는 화면](wow-drawing.jpg) | ![소미와 함께 구운 슈크림 붕어빵](wow-cream.jpg) |
| ![내가 그린 별과 고양이 기타 연주자](wow-comic.jpg) | ![빗속 붕어빵 노점과 소미](wow-fish.jpg) |

그릴 때는 네 가지 펜에서 색을 골라 보세요. **벽에 걸고 사진 찍기**를 누르면 이 브라우저에 그림과 대사가 남아요. 소미와 붕어빵을 구울 때는 하얀 막대가 노란색 칸에 들어오면 뒤집어 보세요. 맛은 산책 수첩에, 사진은 **앨범에 담기**로 [여행 앨범](wow-album.jpg)에 남길 수 있어요.

| 같은 길의 이전 모습 | 바꾼 뒤의 모습 |
| --- | --- |
| ![와우산로29바길 337 m](wow-before-337.jpg) | ![음반과 기타 가게, 2층 진열창](wow-after-337.jpg) |
| ![신촌로4길 620 m](wow-before-620.jpg) | ![길을 따라 걸으며 보이는 만화벽](wow-after-620.jpg) |
| ![신촌로 817 m](wow-before-817.jpg) | ![좁은 보도에 맞춘 공연 포스터](wow-after-817.jpg) |
| ![신촌로 865 m](wow-before-865.jpg) | ![조명으로 연결한 군밤과 붕어빵 노점](wow-after-865.jpg) |
| ![신촌로 1101 m](wow-before-1101.jpg) | ![시야를 가리던 노점을 비운 뒤](wow-after-1101.jpg) |

위 비교는 같은 출발점에서 가을 18시 21분으로 고정하고 이동 연산을 가속해 같은 거리에서 촬영했어요. 새 전시물을 향해 시선이 돌아가는 구간은 카메라 방향이 달라요. 거리와 건물 윤곽은 게임의 OpenStreetMap 자료에서 가져왔고, 가게 이름과 전시물은 창작했어요. 지금은 진열창이 141개이고 모두 외관 장식이에요.

| 홍대에서 조이스틱으로 출발 | 신촌 도착 후 다음 길 고르기 |
| --- | --- |
| ![가로 터치 조이스틱](wow-joystick.jpg) | ![신촌에서 이대 방면으로 잇는 지도](wow-next.jpg) |

이 두 화면은 시간과 위치를 조작하지 않은 플레이에서 촬영했어요. 홍대 출발은 Chromium의 모바일 터치 입력, 반대 방향은 PC 키보드로 시작하고 이후 게임 안의 달리기와 따라 걷기를 이용했어요.

## 그림책 언덕

[이대 옷장길 → 북아현 → 서대문역](https://seoul-walk-pink.vercel.app/?street=hillwalk) · [서대문역에서 출발](https://seoul-walk-pink.vercel.app/?street=hillwalkback)

기존 홍대에서 광화문으로 가는 길에서 2.33 km를 골라 걸어요. **지도 → 코스 전체 → 들를 곳**에서 배꽃 리본 가게, 북아현 팝업북, 북아현 그림방, 충정로 고양이 열기구를 고를 수 있어요. **따라 걷기**를 켜면 선택한 곳에 도착했을 때 잠시 멈춥니다.

| [북아현 팝업북 펼치기](https://seoul-walk-pink.vercel.app/?street=popbook) | [충정로 고양이 열기구 타기](https://seoul-walk-pink.vercel.app/?street=catride) |
| --- | --- |
| ![가을에 펼친 종이 지붕과 서울타워](hill-day-popbook-wide.jpg) | ![봄날 지붕 위로 올라간 열기구](hill-day-catride-wide.jpg) |
| ![눈 내리는 밤의 팝업북](hill-night-popbook-wide.jpg) | ![여름비 속 열기구 조명](hill-night-catride-wide.jpg) |

열기구를 타고 **바구니 구도**를 누르면 [가까이서 사진을 찍을 수 있어요](hill-day-ride-tall.jpg). 카메라를 닫으면 걷던 길로 돌아옵니다. 체험과 상점은 게임을 위해 창작했어요.

### 도착한 자리에서 계속 걷기

이대 옷장길과 서대문역에서 산책을 마치면 지도를 열어 보세요. **여기서 이어 걷기**에서 다음 목적지를 택하면 그 자리에 새 안내가 나타나요. [이대 옷장길의 세로 화면](hill-links2-sinchonback-join.jpg) · [서대문역의 가로 화면](hill-links2-saemunan-join.jpg)

브라우저에서 두 방향을 각각 완주했어요. 터치 조이스틱으로 출발한 [이대 → 서대문역](hill-onward-arrival.jpg)과 키보드로 출발한 [서대문역 → 이대](hill-return-arrival.jpg) 모두 게임의 달리기와 따라 걷기를 썼고, 좌표와 이동 시간을 변경하지 않았어요. 팝업북과 열기구에서 각각 사진을 찍고 앨범에 담았습니다. 도착 뒤에는 다음 길로 안내를 바꿔 조금 더 걸었어요.

### 같은 거리의 변화

홍대 출발 기준 거리입니다. 비교 촬영에만 이동 계산을 가속했어요. 도로와 건물은 OpenStreetMap을 따르고 그 위에 진열창과 전시를 더했어요.

| 변경 전 | 변경 후 |
| --- | --- |
| ![북아현로11길 3383 m](hill-before-3383.jpg) | ![모퉁이에서 보이는 팝업북](hill-final-3383.jpg) |
| ![경기대로9길 4130 m](hill-before-4130.jpg) | ![그림책 극장과 다방](hill-final-4130.jpg) |
| ![경기대로9길 4282 m](hill-before-4282.jpg) | ![열기구와 조명 정원](hill-final-4282.jpg) |
| ![충정로 4700 m](hill-before-4700.jpg) | ![좁은 보도의 벽면 전시](hill-final-4700.jpg) |
| ![충정로 4750 m](hill-before-4750.jpg) | ![색유리 아치창 상점가](hill-final-4750.jpg) |

## 네 정거장 승차권

[신당에서 행당동까지 2.92 km](https://seoul-walk-pink.vercel.app/?street=platform) · [행당동에서 출발](https://seoul-walk-pink.vercel.app/?street=platformback) · [성수역에서 자양로까지 2.95 km](https://seoul-walk-pink.vercel.app/?street=aquarium) · [자양로에서 출발](https://seoul-walk-pink.vercel.app/?street=aquariumback)

[상왕십리 꽃열차](https://seoul-walk-pink.vercel.app/?street=bloomtrain)를 지나 [왕십리 시계탑](https://seoul-walk-pink.vercel.app/?street=clocktower)의 꼬마 기차를 출발시켜 보세요. 시곗바늘은 게임 속 시간을 따라가요. 건대입구에서는 [하늘 연못](https://seoul-walk-pink.vercel.app/?street=skypond)의 금붕어에게 먹이를 주고, [아차산로 해파리길](https://seoul-walk-pink.vercel.app/?street=jellywalk)에서 흔들리는 등불 아래를 걸을 수 있어요. 두 코스 모두 기존 실제 지도 산책로의 일부입니다. 조형물과 상점 이름은 이 산책을 위해 만들었어요.

| 봄의 꽃열차 | 여름비 속 하늘 연못 |
| --- | --- |
| ![꽃을 싣고 가는 증기기관차](transfer-bloomtrain-wide.jpg) | ![금붕어에게 먹이를 주는 밤](transfer-skypond-wide.jpg) |

**산책 수첩 → 네 정거장 승차권**에서 촬영 시각과 앨범의 사진을 한 장으로 저장할 수 있어요. [두 곳에 들렀을 때](transfer-print-2.jpg)도 출력할 수 있고 사진을 삭제하면 그 자리에 도장이 남아요. 아래는 지도에서 네 장소를 직접 열어 촬영하고 기기에 저장한 승차권입니다.

![네 정거장 승차권](transfer-print-4.jpg)

[눈 내리는 시계탑](transfer-clocktower-photo.jpg) · [해파리길 세로](transfer-jellywalk-photo.jpg) · [해파리길 가로](transfer-jellywalk-wide.jpg)

### 길을 따라가며 본 변화

이동 계산을 가속해 같은 거리에서 찍었어요. 왼쪽은 변경 전, 오른쪽은 변경 후입니다. 따라 걷기 도중에는 진행 방향을 유지하면서 길 옆 조형물을 잠깐 바라보도록 조정했어요.

| 변경 전 | 변경 후 |
| --- | --- |
| ![을지로에서 3850 m](transfer-wst-prev-3850.jpg) | ![상왕십리 꽃열차](transfer-wst-v2-3850.jpg) |
| ![왕십리로 건물 외벽](transfer-majang-before-4160.jpg) | ![가게의 진열창과 돌출 간판](transfer-wst-after-4160.jpg) |
| ![지하철역 앞](transfer-wst-prev-4566.jpg) | ![왕십리 시계탑](transfer-wst-v2-4566.jpg) |
| ![건대입구 앞](transfer-kku-orig-1598.jpg) | ![하늘 연못을 바라보는 산책자](transfer-kku-view-1598.jpg) |
| ![아차산로 고가 옆](transfer-kku-orig-2050.jpg) | ![해파리 조명이 이어진 길](transfer-kku-view-2050.jpg) |

성수역에서는 앞으로 걸으면 역 외벽에 다가가던 문제가 있었어요. 역 출구와 보도가 만나는 모퉁이에서 자양로 쪽을 바라보며 출발하도록 고쳤어요. 같은 시간 동안 앞으로 걸었을 때의 화면입니다.

| 성수역 출발 변경 전 | 성수역 출발 변경 후 |
| --- | --- |
| ![역을 향하던 시점](transfer-station-before.jpg) | ![보도를 향한 시점](transfer-station-after.jpg) |

별도 완주 검사에서는 PC 키보드로 신당에서 출발해 [행당동에 도착](transfer-wst-full-arrival.jpg)했고, 모바일 [터치 조이스틱](transfer-kku-full-joystick.jpg)으로 자양로에서 출발해 [성수역까지](transfer-kku-full-arrival.jpg) 걸었어요. 게임에 있는 달리기와 따라 걷기로 이동해 두 곳씩 들렀고, 시간을 가속하거나 좌표를 바꾸지 않았습니다. 이어서 촬영 구도와 안내 시선을 다듬고 해당 위치를 다시 확인했습니다.

## 밤의 간판길

[을지로에서 방산시장을 돌아 동대문 DDP까지](https://seoul-walk-pink.vercel.app/?street=bangsan) · [동대문 DDP에서 출발](https://seoul-walk-pink.vercel.app/?street=bangsanback) · [하늘 타자기에 편지 쓰기](https://seoul-walk-pink.vercel.app/?street=typewriter)

을지로 인쇄 골목에서 빛을 따라 시장 안으로 들어가 보세요. 도로와 건물 자리는 OpenStreetMap을 따랐습니다. 골목의 가게와 주인, 조명과 설치물은 게임에 맞춰 만들었어요.

| 여름비 속의 전구 골목 | 봄 저녁의 방산시장 종이꽃길 | 눈 내리는 동대문 비단길 |
| --- | --- | --- |
| ![을지로18길 전구](bangsan-light-photo.jpg) | ![방산시장 꽃장식](bangsan-paper-photo.jpg) | ![비단 천장](bangsan-silk-photo.jpg) |

[간판 편집 화면](bangsan-neontube-editor.jpg)에서 열두 글자 이내의 문구와 네 가지 색, 세 가지 문양 중 마음에 드는 조합을 골라 보세요. 간판을 건 다음 주인과 함께 기념사진을 찍을 수 있어요.

| 을지 달전구 | 방산 종이새 | 새벽 재봉실 |
| --- | --- | --- |
| ![민트 종이학](bangsan-neontube-photo.jpg) | ![라일락 조각보](bangsan-paperbird-other.jpg) | ![호박빛 달과 별](bangsan-stitch-photo.jpg) |

[하늘 타자기 앞 기념사진](bangsan-letter.jpg)과 위의 세로 사진 및 아래 가로 사진은 지도에서 촬영 장소를 직접 연 화면이에요. 같은 브라우저에서 다시 들어오면 써 둔 글이 그대로 보여요.

![을지로 타자기 위를 도는 종이비행기](bangsan-planes.jpg)

### 같은 위치에서 본 변화

오후 8시로 고정하고 이동 계산을 가속해 같은 길을 같은 거리만큼 걸은 화면입니다. 왼쪽이 변경 전, 오른쪽이 변경 후예요.

| 변경 전 | 변경 후 |
| --- | --- |
| ![388 m의 공터](bangsan-before-388.jpg) | ![하늘 타자기와 종이비행기](bangsan-final-388.jpg) |
| ![540 m의 간판](bangsan-before-540.jpg) | ![전구 골목과 공구 상점](bangsan-final-540.jpg) |
| ![1300 m의 골목](bangsan-before-1300.jpg) | ![방산시장 종이꽃과 포장지](bangsan-final-1300.jpg) |
| ![1920 m의 보도](bangsan-before-1920.jpg) | ![바람에 움직이는 비단](bangsan-final-1920.jpg) |

별도로 키보드와 휴대폰 조이스틱 에뮬레이션으로 각각 출발해 게임의 **달리기**와 **따라 걷기**로 당시 2.61 km였던 길을 양방향 완주했습니다. [보도를 정비한 뒤](#을지로-전자상가와-조명-거리)에는 2.60 km입니다. 매번 사진 세 곳과 간판 가게 세 곳에 들렀어요. 이때는 시간을 가속하거나 위치를 옮기지 않았어요. 타자기를 추가한 뒤에는 을지로부터 다시 걸어가 편지를 저장하고 코스에 복귀했습니다.

| [동대문 DDP 도착](bangsan-full-arrival.jpg) | [을지로 도착](bangsan-reverse-arrival.jpg) |
| --- | --- |
| ![PC 정방향](bangsan-full-arrival.jpg) | ![터치 역방향](bangsan-reverse-arrival.jpg) |

## 잠실대교와 송파대로

[성수에서 석촌호수까지 7.69 km](https://seoul-walk-pink.vercel.app/?street=eastramble) · [석촌호수에서 성수로](https://seoul-walk-pink.vercel.app/?street=eastrambleback) · [자양로에서 석촌호수까지 3.55 km](https://seoul-walk-pink.vercel.app/?street=hanwalk) · [석촌호수에서 자양로로](https://seoul-walk-pink.vercel.app/?street=hanwalkback)

성수에서 연무장길과 일감호를 돌아 잠실대교를 건너요. 다리 위에서 강 쪽을 바라보면 [수달 가족](https://seoul-walk-pink.vercel.app/?street=otters)이 보입니다. [종이배 나루](https://seoul-walk-pink.vercel.app/?street=flotilla)에서는 배 색깔을 고르고 짧은 편지를 남겨 보세요. 두 풍경을 모두 촬영하면 사진 도장이 찍혀요. 수달과 종이배, 조명과 가게는 게임을 위해 만든 풍경입니다.

| 다리 위의 수달 여울 | 수달 가족 관찰하기 | 비 오는 밤의 종이배 |
| --- | --- | --- |
| ![잠실대교 난간](jamsil-han-rail.jpg) | ![꽃과 새싹을 든 수달](jamsil-han-family.jpg) | ![보랏빛 종이배](jamsil-han-rain.jpg) |

송파대로를 따라 세 작업실에 들를 수 있어요. 주인과 이야기하고 안으로 들어가 작업대 앞에서 나만의 인쇄물을 만들어 보세요. 아래 첫 줄은 작업실 내부, 둘째 줄은 실제로 인화한 이미지입니다.

| [나루 서점](https://seoul-walk-pink.vercel.app/?street=narubooks) | [노을 사진관](https://seoul-walk-pink.vercel.app/?street=sunsetfilm) | [산책 엽서](https://seoul-walk-pink.vercel.app/?street=lakepost) |
| --- | --- | --- |
| ![책장과 책갈피](jamsil-han-narubooks-wide.jpg) | ![필름과 카메라 진열대](jamsil-han-sunsetfilm-wide.jpg) | ![이젤과 붓이 놓인 작업실](jamsil-han-lakepost-wide.jpg) |
| ![강바람 책갈피](jamsil-han-narubooks-print.jpg) | ![한밤의 필름 세 장](jamsil-han-sunsetfilm-print.jpg) | ![노을빛 석촌호수 엽서](jamsil-han-lakepost-print.jpg) |

기존 성수–잠실 본선에서 같은 거리와 시각을 맞춰 비교한 화면입니다. 이 두 쌍은 로컬 브라우저에서 이동 계산을 가속해 찍었습니다.

| 성수에서 걸은 거리 | 추가 전 | 추가 후 |
| --- | --- | --- |
| 4,140 m | ![기존 잠실대교 보도](jamsil-han-4140-before.jpg) | ![물빛 전망길 입구](jamsil-han-4140.jpg) |
| 4,540 m | ![기존 남단 보도](jamsil-han-4540-before.jpg) | ![종이배 나루 도착](jamsil-han-4540.jpg) |

아래는 좌표 이동이나 시간 가속 없이 게임의 달리기와 따라 걷기로 완주한 기록입니다. 첫 코스는 키보드로, 둘째 코스는 터치 조이스틱으로 출발했습니다. 성수에서 수달 사진을 찍고 석촌호수까지 약 11분 31초, 석촌호수에서 종이배를 띄우고 자양로까지 약 5분 21초 걸렸습니다.

| 성수 → 석촌호수 | 석촌호수 → 자양로 |
| --- | --- |
| ![다리의 저녁](jamsil-han-evening.jpg) | ![야간 등불](jamsil-han-night.jpg) |
| ![석촌호수 완주](jamsil-han-finish.jpg) | ![자양로 완주](jamsil-han-finish-back.jpg) |

## 일감호 별빛길

[건대입구역에서 출발](https://seoul-walk-pink.vercel.app/?street=ilgam) · [자양로에서 출발](https://seoul-walk-pink.vercel.app/?street=ilgamback)

호숫가에서 별을 하나씩 이어 보세요. 숫자 순서대로 모두 누르면 물 위에 같은 모양의 별자리가 떠요. 조형물과 상점은 게임 속 창작물입니다. 아래 사진은 지도의 출발지를 골라 터치로 촬영했습니다.

| [달토끼](https://seoul-walk-pink.vercel.app/?street=moonboat) | [가오리연](https://seoul-walk-pink.vercel.app/?street=kites) | [고래](https://seoul-walk-pink.vercel.app/?street=starwhale) |
| --- | --- | --- |
| ![노을 속 종이배](ilgam-boat.jpg) | ![비 오는 날의 가오리연](ilgam-kite.jpg) | ![눈 내리는 밤의 고래](ilgam-whale.jpg) |
| ![숫자 순서대로 누르기](ilgam-drawing.jpg) | ![완성된 달토끼 별자리](ilgam-complete.jpg) | ![세 장을 저장한 여행 앨범](ilgam-album.jpg) |

별자리를 찍으러 가는 길입니다. 새 경로만 연결한 때와 전시·가게를 더한 뒤 같은 거리에서 촬영했습니다. 아래 비교에는 로컬 이동 가속을 썼습니다.

| 거리 | 추가 전 | 추가 후 |
| --- | --- | --- |
| 700 m | ![기존 골목](ilgam-alley-before.jpg) | ![별 조명과 동아리 가게](ilgam-alley.jpg) |
| 1,400 m | ![동쪽 산책로](ilgam-east-before.jpg) | ![가오리연 벽화와 물가 안내판](ilgam-east.jpg) |
| 1,600 m | ![기존 호숫가](ilgam-pier-before.jpg) | ![책과 그림을 진열한 호숫가](ilgam-pier.jpg) |

## 연무장길 수제화 거리

[성수에서 건대입구역까지](https://seoul-walk-pink.vercel.app/?street=yeonmu) 가는 길이에요. 연무장길에서 알록달록한 우산을 올려다보고 아차산로에서 [성수 한 켤레](https://seoul-walk-pink.vercel.app/?street=cobbler)에 들러 보세요. 민재가 기다리는 공방에서 구두를 돌려 보고 가죽과 끈을 고를 수 있어요. 완성한 구두를 신고 원래 산책으로 나가도 메뉴의 **내 신발장**에서 갈아 신을 수 있어요.

| 공방 입구 | 민재의 작업대 | 구두 제작 | 새 구두를 신은 모습 |
| --- | --- | --- | --- |
| ![구두 진열창과 민재](yeonmu-door.jpg) | ![공방 안 재봉틀과 실](yeonmu-room.jpg) | ![청록 가죽과 레몬색 끈](yeonmu-teal.jpg) | ![라일락 구두](yeonmu-worn.jpg) |

[우산 정원](https://seoul-walk-pink.vercel.app/?street=parasol)은 실제 도로 위에 꾸민 가상의 전시예요. 아래 노을 사진은 정방향 코스에서 키보드와 게임의 따라 걷기로 들러 찍었어요. 모바일 날씨 비교는 지도에서 전시를 골라 촬영했어요.

![연무장길 우산 정원의 저녁](yeonmu-evening.jpg)

| 여름비 | 겨울 눈 | 가을 밤 |
| --- | --- | --- |
| ![비가 내리는 여름 저녁](yeonmu-rain.jpg) | ![눈이 쌓인 전시](yeonmu-snow.jpg) | ![조명이 켜진 골목](yeonmu-night.jpg) |

아래 네 장은 연무장길을 열고 상점을 꾸미기 전과 후를 비교한 화면이에요. 위치를 맞추기 위해 로컬에서 이동 계산을 가속했어요.

| 바꾸기 전 | 바꾼 뒤 |
| --- | --- |
| ![우산을 달기 전](yeonmu-market-before.jpg) | ![공방과 우산 정원](yeonmu-market.jpg) |
| ![공방이 들어서기 전 유리벽](yeonmu-corner-before.jpg) | ![수제화 공방까지 20 m를 알리는 벽화](yeonmu-corner.jpg) |

## 중랑천 두 다리와 행당동

[살곶이다리에서 뚝섬역까지](https://seoul-walk-pink.vercel.app/?street=jungnang) 1.19 km를 걷는 길이에요. 물억새 사이에 백로가 보이면 카메라를 열어 보세요. 성동교에선 바람개비에 불을 켜고 사진을 찍을 수 있어요. [행당동 필름 골목](https://seoul-walk-pink.vercel.app/?street=hangfilm)에서 도하가 그린 첫차부터 막차까지의 풍경도 만나 보세요.

| 백로 여울 | 바람개비 불빛 | 도하의 가판대 | 첫차 필름 |
| --- | --- | --- | --- |
| ![살곶이다리 백로 두 마리](jungnang-birds.jpg) | ![라일락 밤](jungnang-wind.jpg) | ![행당동 필름 골목](jungnang-stand.jpg) | ![도하가 그린 첫차](jungnang-print.jpg) |

아래는 [뚝섬역에서 출발](https://seoul-walk-pink.vercel.app/?street=jungnangback)해 휴대폰 조이스틱과 게임의 달리기, 따라 걷기로 다리를 건너는 장면이에요. 위의 촬영 장소와 가판대는 지도에서 각각 선택해 방문했어요.

![밤 여덟 시 성동교](jungnang-night.jpg)

을지로에서 성수로 걷는 길의 같은 위치를 비교했어요. 전후 위치를 맞추기 위해 아래 네 장만 로컬에서 이동 계산을 가속해 촬영했어요. 상점과 바람개비는 실제 지도를 바탕으로 꾸민 게임 속 풍경이에요.

| 바꾸기 전 | 바꾼 뒤 |
| --- | --- |
| ![왕십리로 벽면](jungnang-wang-before.jpg) | ![왕십리로 상점](jungnang-wang.jpg) |
| ![성동교 보행로](jungnang-bridge-before.jpg) | ![성동교 바람개비](jungnang-bridge.jpg) |

## 신촌에서 이대까지

[신촌 명물길에서 이대 옷장길로](https://seoul-walk-pink.vercel.app/?street=sinchon) 걸으면서 지도에서 **코스 전체 → 들를 곳 → 오월서림**을 골라 보세요. 입구에서 연우에게 말을 걸어 안으로 들어가면 서가 사이의 달창이 보여요. 책상으로 다가가 마지막 장을 골라 보세요.

| 책방 앞 | 달빛 서가 | 세 권의 이야기 | 앨범에 남긴 결말 |
| --- | --- | --- | --- |
| ![오월서림 앞 연우](sinchon-books.jpg) | ![남산과 달이 보이는 책방](sinchon-inside.jpg) | ![전차와 고양이와 한강](sinchon-shelf.jpg) | ![고양이의 약도](sinchon-card.jpg) |

홍대에서 광화문으로 가는 길의 같은 지점에서 찍었어요. 위치를 맞추는 비교 촬영에는 로컬 브라우저의 이동 계산을 가속했어요. 아래 두 벽화와 상점은 실제 지도 건물에 맞춰 그린 게임 속 풍경이에요.

| 바꾸기 전 | 바꾼 뒤 |
| --- | --- |
| ![965 m 신촌로](sinchon-before.jpg) | ![동교동 별고래와 골목 서가](sinchon-whale.jpg) |
| ![2,220 m 신촌역로](sinchon-corner-before.jpg) | ![배꽃 벽화와 옷 가게](sinchon-corner.jpg) |

별도로 신촌과 이대 사이를 양방향으로 걸었어요. 키보드로 출발하고 게임의 **따라 걷기**와 **달리기**를 켰어요. 아래는 [이대에서 신촌으로](https://seoul-walk-pink.vercel.app/?street=sinchonback) 돌아오던 밤의 옷장길이에요.

![밤의 옷장길](sinchon-night.jpg)

[이대 배꽃길](sinchon-pear.jpg) 촬영 위치를 골목 안으로 옮겨 가로등과 진열장이 그림을 가리지 않게 했어요.

## 걷다가 한 곳씩 들르기

[실제 서울 지도](https://seoul-walk-pink.vercel.app/?map=seoul)에서 청계천을 누르고 목적지를 잠실로 정하세요. **들를 곳**에서 을지 활판소를 고르면 322 m 앞에서 코스를 벗어나 한결이 있는 인쇄소까지 안내해요. 길을 다시 잇고 싶을 때는 위쪽의 **코스 복귀**를 누르세요.

| 출발 전 선택 | 활판소 앞 | 인쇄소 안 |
| --- | --- | --- |
| ![지도에서 고른 을지 활판소](waystops-plan.jpg) | ![판화가 걸린 창문과 한결](waystops-press.jpg) | ![활판소 안쪽의 인쇄기](waystops-inside.jpg) |

[서대문역에서 출발](https://seoul-walk-pink.vercel.app/?street=saemunan)해 지도에서 **서울역사박물관 앞**을 선택했어요. 키보드로 걷기 시작해 게임의 따라 걷기와 달리기를 켰어요. 돈의문을 지나 전차 앞에서 멈추고 사진 모드를 연 뒤 새문안길로 다시 걸어 나왔어요.

![서울역사박물관 앞에서 본 전차](waystops-tram.jpg)

### 홍대 공연장 29 m 앞

홍대에서 잠실 방면으로 출발해 **들를 곳 → 홍대 레드로드**를 선택했어요. 마지막 모퉁이의 유리벽에 기타 두 대와 중고 음반을 진열하고 공연장 방향을 표시했어요. 같은 건물 앞에서 찍은 화면이에요. 노을 음반사는 외관 전시예요.

| 바꾸기 전 | 왼쪽으로 꺾으면 공연장 |
| --- | --- |
| ![와우산로 골목 끝의 유리벽](redroad-turn-before.jpg) | ![노을 음반사와 레드로드 공연장 표지](redroad-turn.jpg) |

## 돈의문 골목과 서대문 사진관

[서대문역에서 광화문으로](https://seoul-walk-pink.vercel.app/?street=saemunan) 가는 길에 새문안극장과 삼거리이용원이 있어요. [광화문에서 서대문역으로](https://seoul-walk-pink.vercel.app/?street=saemunanback) 출발해도 좋아요. 홍대와 광화문 사이의 기존 길 중 2.12 km를 양쪽에서 시작할 수 있게 했어요.

[사진관까지 119m 걷기](https://seoul-walk-pink.vercel.app/?street=donuimun) · [사진관 앞에서 시작](https://seoul-walk-pink.vercel.app/?street=photostudio) · [경희궁 흥화문](https://seoul-walk-pink.vercel.app/?street=heunghwa) · [서울역사박물관 앞 전차](https://seoul-walk-pink.vercel.app/?street=tram381)

**사진관 구경하기 → 사진관에 들어가기**를 누르고 빨간 카펫으로 다가가세요. 필름을 고르면 사진사 정원과 함께 사진을 찍을 수 있어요. **혼자 찍기**로 바꿔도 돼요. 셔터를 한 번 누르면 네 가지 포즈가 한 장에 담겨요.

| 손채색 필름 | 은빛 흑백 | 세피아 |
|---|---|---|
| ![손채색](donui-print-0.jpg) | ![흑백](donui-print-1.jpg) | ![세피아](donui-print-2.jpg) |

| 따라 걷기 | 대화 이전 | 대화 수정 후 | 실내 | 다시 접속한 앨범 |
|---|---|---|---|---|
| ![극장](donui-theatre.jpg) | ![얼굴이 가려진 사진사](donui-host-before.jpg) | ![사진사 정원](donui-host.jpg) | ![촬영 공간](donui-inside.jpg) | ![앨범](donui-album.jpg) |

PC에서는 키보드로 출발한 뒤 게임의 달리기와 따라 걷기를 켜고 2.12 km를 양방향으로 완주했어요. 휴대폰 에뮬레이션에서는 119 m 골목 안내를 따라 사진관까지 이동하고, 실내와 재방문 때는 조이스틱으로 걸었어요. 아래 전후 사진은 시각과 위치, 카메라 방향을 지정해서 따로 찍은 비교 화면이에요.

| 장소 | 이전 | 수정 후 |
|---|---|---|
| 서울도시건축센터 옆 | ![골목 이전](donui-5462-before.jpg) | ![벽면 전시](donui-5462.jpg) |
| 새문안극장 | ![상점 이전](donui-5534-before.jpg) | ![극장](donui-5534.jpg) |
| 서대문 사진관 | ![사진관 이전](donui-5558-before.jpg) | ![사진관](donui-5558.jpg) |
| 경희궁 흥화문 | ![흥화문 이전](donui-gate-before.jpg) | ![흥화문](donui-gate.jpg) |
| 서울역사박물관 앞 | ![박물관 앞 이전](donui-tramnight-before.jpg) | ![전차 381호](donui-tramnight.jpg) |

OpenStreetMap에 기록된 도로·건물 윤곽과 전차 위치를 사용했어요. 외관과 실내, 상품, 사진사와 전차의 세부 모습은 게임용으로 재해석했어요.

## 연남동 철길 고양이 산책

[홍대에서 동진시장으로](https://seoul-walk-pink.vercel.app/?street=yeonnam) 걸으면 홍대입구역 3번 출구 근처에서 꽃이 핀 철길이 시작돼요. [시장 쪽에서 출발](https://seoul-walk-pink.vercel.app/?street=yeonnamback)해 선아의 가게에서 매듭을 하나 골라도 좋아요. 한 방향으로 1.49 km를 완주하면 수첩에 그 방향의 도장이 찍혀요.

| 코스 전체 | [귤이](https://seoul-walk-pink.vercel.app/?street=yeoncat) | [양말이](https://seoul-walk-pink.vercel.app/?street=railcat) | [보리](https://seoul-walk-pink.vercel.app/?street=marketcat) | 매듭 가게 | 여행 앨범 |
|---|---|---|---|---|---|
| ![지도](yeon-whole.jpg) | ![귤이 이야기](yeon-0-story.jpg) | ![양말이](yeon-1-portrait.jpg) | ![보리](yeon-2-portrait.jpg) | ![선아와 대화](yeon-greet.jpg) | ![앨범](yeon-album.jpg) |

세로 화면에서는 지도에서 세 장소를 각각 선택하고 조이스틱으로 다가갔어요. **이름 부르기 → 고양이 사진 찍기 → 셔터** 순서로 세 마리를 담으면 발자국 도장이 남아요. **앨범에 담기**로 저장한 사진 세 장은 다시 접속해 확인했어요.

| 경의선숲길을 걷는 중 | 동진시장 도착 |
|---|---|
| ![철길](yeon-park.jpg) | ![완주](yeon-market.jpg) |

PC에서는 키보드로 출발한 다음 게임의 달리기와 따라 걷기를 켜서 양방향을 끝까지 이동했어요. 아래 비교 사진은 같은 좌표에서 같은 방향과 시각을 지정해 따로 찍었어요.

| 위치 | 이전 | 수정 후 |
|---|---|---|
| 숲길의 저녁 | ![저녁 이전](yeon-800-before.jpg) | ![꽃과 철길](yeon-800.jpg) |
| 밤 산책 | ![밤 이전](yeon-1000-before.jpg) | ![고양이 조명](yeon-1000.jpg) |
| 동교로 골목 | ![창문](yeon-1150-before.jpg) | ![그림 전시](yeon-1150.jpg) |
| 시장 입구 | ![입구 이전](yeon-1486-before.jpg) | ![입구 조명](yeon-1486.jpg) |

도로와 건물 윤곽은 OpenStreetMap 자료를 사용했어요. 철길 장식, 고양이, 가게와 전시는 게임을 위해 창작했어요.

## 내 주변에서 길 찾기

[서울 지도](https://seoul-walk-pink.vercel.app/?map=seoul)에서 홍대를 선택해 거리에 들어가고, 지도를 다시 열어 **독립 서점**을 눌러 보세요. **방향만 보기**를 고르면 직접 걸어갈 수 있어요. **따라 걷기**를 켠 뒤에도 조이스틱을 움직이면 바로 직접 조작할 수 있어요. 카메라를 열면 길 위의 화살표와 별 핀이 사라집니다.

| 홍대 지도 이전 | 새 지도 | 길 미리 보기 | 서점에 다가가는 중 |
|---|---|---|---|
| ![이전](near-7-before.jpg) | ![주변](near-7-map.jpg) | ![미리 보기](near-7-preview.jpg) | ![길 안내](near-7-approach.jpg) |

| 독립 서점 앞에서 | 서진과 이야기하기 |
|---|---|
| ![서점 도착](near-7-arrival.jpg) | ![책갈피 선물](near-7-greet.jpg) |

청계천에서 잠실로 가는 코스를 선택한 뒤 물 위와 건너편을 차례로 눌러 봤어요. 물 위는 걸을 수 없다고 안내하고, 맞은편까지는 장통교를 거쳐 갑니다. 도중에 새로고침한 뒤 다시 출발해 반대편까지 걸었고, **주변 장소 → 걷던 코스**로 돌아와 원래 구간이 유지되는 것도 확인했어요.

| 물 위를 눌렀을 때 | 건너편까지의 길 | 장통교 위 | 석촌호수 도착 |
|---|---|---|---|
| ![물 위](near-river.jpg) | ![경로](near-across.jpg) | ![다리](near-bridge.jpg) | ![분수](near-laketower-arrival.jpg) |

[홍대 레드로드](https://seoul-walk-pink.vercel.app/?street=redroad)에서 공연을 고르면 캐릭터와 연주자가 모두 보이는 쪽으로 안내합니다. 같은 출발지에서 출발해 도착 위치를 바꿔 비교했습니다.

| 변경 전 | 변경 후 |
|---|---|
| ![무대 앞](near-stage-before.jpg) | ![거리 공연](near-stage.jpg) |

[뚝섬역](https://seoul-walk-pink.vercel.app/?street=ttukseom)에서는 역사 반대편 7번 출구까지 건물을 돌아 걸어요.

![뚝섬역 우회 경로](near-ttukseom-wide.jpg)
![뚝섬역 도착](near-ttukseom-arrival.jpg)

아래는 같은 위치와 시선으로 찍은 노점입니다. 비교 촬영에는 좌표를 지정했고 위의 도착 검사는 브라우저 터치와 게임의 따라 걷기를 사용했습니다.

| 노점 | 변경 전 | 변경 후 |
|---|---|---|
| 홍대 독립 서점 | ![이전](near-book-before.jpg) | ![책장](near-book.jpg) |
| 을지로 세운 소품 | ![이전](near-pot-before.jpg) | ![도자기](near-pot.jpg) |
| 청계천 다리 밑 사진전 | ![이전](near-photo-before.jpg) | ![사진전](near-photo.jpg) |

## 종로 달극장과 을지 활판소

[달극장 앞길](https://seoul-walk-pink.vercel.app/?street=jongnocinema)에서 은별을 찾아 영화를 보세요. 상영 중 카메라를 열면 그 장면에서 잠시 멈춰요. [을지 활판소](https://seoul-walk-pink.vercel.app/?street=euljiprint)에서 한결에게 말을 걸면 방금 찍은 장면에 문구와 잉크색을 더해 여행 엽서로 남길 수 있어요.

| 거리 | 이전 | 변경 후 |
|---|---|---|
| 종로 시계와 귀금속 가게 | ![이전](downtown-jongno-before.jpg) | ![종로](downtown-jongno.jpg) |
| 달극장 매표소 | ![이전](downtown-theater-before.jpg) | ![극장](downtown-theater.jpg) |
| 활판소로 가는 길 | ![이전](downtown-printlane-before.jpg) | ![을지로](downtown-printlane.jpg) |
| 을지로11길 빛마당 | ![이전](downtown-45-1060-before.jpg) | ![등불길](downtown-45-1060.jpg) |

위 비교 사진은 같은 좌표와 시각, 시선 방향을 지정해 찍었습니다. 별도 보행 검사에서는 PC 키보드와 게임의 ‘따라 걷기’로 익선동→청계천, 청계천→을지로, 익선동→을지로 세 코스 약 2.93 km를 끝까지 이동했습니다. 빛마당을 설치한 뒤 익선동→을지로를 한 번 더 걸었습니다.

| 22초 무성 단편 〈달을 따라가는 전차〉 | 을지 활판소 안 |
|---|---|
| ![영화](downtown-frame.jpg) | ![활판소](downtown-room.jpg) |

| 엽서 시안 | 수첩에 저장한 엽서 | [빛마당](https://seoul-walk-pink.vercel.app/?street=lightcourt)의 바다별 |
|---|---|---|
| ![시안](downtown-proof.jpg) | ![저장](downtown-saved.jpg) | ![바다별](downtown-portrait.jpg) |

아래는 터치 조이스틱으로 등불길을 걸은 뒤 별빛을 바꿔 촬영한 가로 화면입니다. PC와 터치 보행 검사에는 좌표 이동을 사용하지 않았습니다. 실제 지도에 맞춰 배치한 극장과 가게, 야시장, 작품은 게임을 위해 창작했습니다.

![빛마당](downtown-sea.jpg)

## 서울숲 꽃그늘길

[뚝섬역에서 출발](https://seoul-walk-pink.vercel.app/?street=forest) · [호수 다리에서 출발](https://seoul-walk-pink.vercel.app/?street=forestback) · [거울연못 바로 가기](https://seoul-walk-pink.vercel.app/?street=mirror)

| 산책 지도 | 밤에 지나가는 꽃그늘길 | 꽃사슴 가족 | 라일락빛 수련등 |
|---|---|---|---|
| ![코스 전체](forest-course.jpg) | ![호수에서 역으로 따라 걷기](forest-lights.jpg) | ![꽃밭의 두 사슴](forest-stag.jpg) | ![거울연못의 초승달](forest-violet.jpg) |

PC에서는 뚝섬역에서 키보드로 출발해 게임의 따라 걷기로 호수까지 이동했다. 터치 화면에서는 조이스틱으로 걸은 뒤 저장한 위치에서 다시 시작했다. 밤에는 반대 방향으로 걸으며 연못 앞에서 멈춰 수련등 색을 바꿨다. 사진은 꽃사슴 길과 연못, 호수 다리에서 각각 직접 카메라를 열어 촬영했다.

![호수 다리에서 바라본 오리 가족](forest-lake.jpg)

### 같은 위치에서 본 변화

아래 여섯 장은 로컬 비교용으로 카메라 위치와 시각을 고정했다. 위의 연속 보행 기록과 구분했다.

| 이전 | 변경 후 |
|---|---|
| ![거리를 가리던 큰 전시판](forest-alley-before.jpg) | ![서울숲4길의 작은 액자와 매장 조명](forest-alley.jpg) |
| ![잔디 사이 산책로](forest-arch-before.jpg) | ![꽃그늘과 낮은 화단](forest-arch.jpg) |
| ![거울연못 난간](forest-pond-before.jpg) | ![거울연못에 뜬 수련과 달](forest-pond.jpg) |

| 여름 저녁의 비 | 겨울밤의 눈 |
|---|---|
| ![빗속의 연못](forest-rain.jpg) | ![눈 내리는 연못](forest-snow.jpg) |

## 자양동에서 잠실역까지 노을버스 타기

[자양동에서 출발](https://seoul-walk-pink.vercel.app/?street=jaybus) · [잠실역에서 출발](https://seoul-walk-pink.vercel.app/?street=songpabus) · [전망쉼터 서편](https://seoul-walk-pink.vercel.app/?street=viewbus) · [전망쉼터 동편](https://seoul-walk-pink.vercel.app/?street=vieweast)

![잠실대교를 건너며 앞창으로 본 타워와 유람선](bus-tower-sign.jpg)

휴대폰 터치 에뮬레이션에서 조이스틱으로 자양동 정류장까지 걸어갔어요. **버스 타기 → 01 노을버스 → 잠실역까지 타기**를 누른 뒤 게임의 3배속으로 약 2.41km를 건너며 앞창과 옆창에서 사진을 찍었습니다. 돌아올 때는 **바로 도착**을 사용했어요.

| 정류장 | 창밖 풍경 |
| --- | --- |
| ![자양동에서 목적지 선택](bus-jaybus-board.jpg) | ![잠실대교 안내판과 택시](bus-bridge-sign.jpg) |
| ![동편 전망쉼터](bus-east-stop.jpg) | ![도로변 도시락 가게](bus-shops.jpg) |
| ![잠실역에 내려서](bus-west-arrival.jpg) | ![잠실에서 본 야경](bus-north-front.jpg) |
| ![자양동의 노을버스 지도](bus-south-map.jpg) | ![두 창에서 담은 사진](bus-album.jpg) |

<img src="bus-songpabus-stop.jpg" width="218" alt="야간 승차"> <img src="bus-portrait-front.jpg" width="218" alt="고양이가 있는 앞창"> <img src="bus-night.jpg" width="218" alt="자양동으로 돌아오는 길">

PC에서는 지도에 있는 네 출발점에서 각각 걸어 접근하고, 전망쉼터의 양쪽 승강장에서 내린 뒤 같은 방향의 다음 편을 선택할 수 있는지 확인했습니다. 이 검사에서는 도착 건너뛰기를 사용했어요. 정류장과 차도는 지도에 기반하고 버스 노선과 운행 시간은 게임에 맞게 꾸몄습니다.

### 정류장 앞과 큰길의 변화

카메라 위치·시선·시각을 고정한 비교예요. 자양동과 잠실역에서는 노점이 표지와 인물을 가려 승차 공간을 비웠습니다.

| 구간 | 이전 | 개선 후 |
| --- | --- | --- |
| 자양동 | ![자양동 이전](bus-before-bus0.jpg) | ![자양동 이후](bus-after-bus0.jpg) |
| 잠실역 | ![잠실역 이전](bus-before-bus3.jpg) | ![잠실역 이후](bus-after-bus3.jpg) |
| 잠실대교 북단 | ![잠실대교 북단 이전](bus-before-river.jpg) | ![잠실대교 북단 이후](bus-after-river.jpg) |
| 잠실대교 야경 | ![잠실대교 야경 이전](bus-before-bridge.jpg) | ![잠실대교 야경 이후](bus-after-bridge.jpg) |
| 퇴계로 | ![퇴계로 이전](bus-before-toegye.jpg) | ![퇴계로 이후](bus-after-toegye.jpg) |
| 왕십리로 | ![왕십리로 이전](bus-before-chung.jpg) | ![왕십리로 이후](bus-after-chung.jpg) |
| 서울숲 방면 | ![서울숲 방면 이전](bus-before-forest.jpg) | ![서울숲 방면 이후](bus-after-forest.jpg) |

### 도착지 지도가 늦게 올 때

도착지의 지도 요청을 일부러 끊어 보니 차창 밖 도로가 사라지고 수면에 차만 남았습니다. 이제 정류장의 지도가 올 때까지 현재 거리를 유지해요. 연결이 돌아오면 자동으로 하차하고, 그 전에 **원래 산책으로**를 누르면 마지막 승차 위치와 기존 수첩 기록이 남아요.

| 수정 전 | 수정 후 대기 중 | 연결 복구 후 |
| --- | --- | --- |
| ![도로가 사라진 차창](bus-lost-road.jpg) | ![차창 밖에 남은 거리](bus-road-held.jpg) | ![정류장에서 하차](bus-road-restored.jpg) |

## 동쪽 네 가게 산책

[퇴계로에서 걷기](https://seoul-walk-pink.vercel.app/?street=toegye) · [자양로에서 걷기](https://seoul-walk-pink.vercel.app/?street=jayangwalk)

신당 분식집에서는 떡볶이를 담고 행당동 공방에서는 판화를 찍었어요. 자양로에서 꽃다발을 묶은 뒤 잠실대교 북단에서 도시락까지 챙겼습니다. 네 가게에서 계산대 사진을 앨범에 담고 산책 수첩에서 내려받은 엽서입니다. 사진이 없으면 해당 칸에 가게 도장이 찍혀요.

![계산대에서 찍은 네 장의 사진을 모은 엽서](east-print.jpg)

지도에서 가게별 출발점을 선택한 뒤 키보드로 입구와 계산대까지 걸었습니다. 밖으로 나올 때 입장 직전 위치와 시선이 유지되는지도 확인했습니다.

| 가게 | 거리에서 | 안으로 들어가면 |
| --- | --- | --- |
| [달고추 분식](https://seoul-walk-pink.vercel.app/?street=sindang) | ![달고추 분식 앞](east-sindang-near.jpg) | ![달고추 분식 안](east-sindang-inside.jpg) |
| [종이별 작업실](https://seoul-walk-pink.vercel.app/?street=haengdang) | ![종이별 작업실 앞](east-haengdang-near.jpg) | ![종이별 작업실 안](east-haengdang-inside.jpg) |
| [자양 온실](https://seoul-walk-pink.vercel.app/?street=jayang) | ![자양 온실 앞](east-jayang-near.jpg) | ![자양 온실 안](east-jayang-inside.jpg) |
| [나루 도시락](https://seoul-walk-pink.vercel.app/?street=naru) | ![나루 도시락 앞](east-naru-near.jpg) | ![나루 도시락 안](east-naru-inside.jpg) |

휴대폰 세로·가로 화면은 Chromium 터치 에뮬레이션으로 확인했습니다. 조이스틱으로 신당과 자양로 두 가게에 들어가 주문하고 사진을 찍었습니다.

<img src="east-touch-entrance.jpg" width="220" alt="자양 온실 입구"> <img src="east-touch-flower.jpg" width="220" alt="꽃다발 고르기"> <img src="east-touch-portrait.jpg" width="220" alt="수빈과 기념 촬영">

![신당에서 가로 화면으로 기념 촬영](east-touch-snack-pose.jpg)

### 길에서 만난 가게

두 출발점에서 각각 Shift와 W를 누른 채 퇴계로 약 142m, 자양로 약 267m를 이동해 가게 주인과 대화를 시작했습니다. 자양로는 처음에 노점에 걸려 진행 방향이 틀어졌습니다. 보행 공간을 확보하고 같은 길을 다시 달려 꽃집에 도착했습니다.

| 퇴계로 밤거리 | 자양로 저녁 |
| --- | --- |
| ![신당으로 가는 길](east-toegye-walk.jpg) | ![자양 온실로 가는 길](east-jayang-walk.jpg) |

### 거리의 변화

아래는 이전 버전과 같은 위치·방향·시각으로 카메라를 옮겨 촬영한 비교 화면입니다. 실제 도로를 참고하고 상점과 주인은 게임에 맞게 만들었습니다.

| 위치 | 이전 | 개선 후 |
| --- | --- | --- |
| 퇴계로 골목 | ![퇴계로 골목 이전](east-before-toegye2988.jpg) | ![퇴계로 골목 이후](east-after-toegye2988.jpg) |
| 신당 저녁 | ![신당 저녁 이전](east-before-door3113.jpg) | ![신당 저녁 이후](east-after-door3113.jpg) |
| 한양대 앞 | ![한양대 앞 이전](east-before-hanyang5235.jpg) | ![한양대 앞 이후](east-after-hanyang5235.jpg) |
| 행당동 공방 | ![행당동 공방 이전](east-before-door5251.jpg) | ![행당동 공방 이후](east-after-door5251.jpg) |
| 자양로 밤거리 | ![자양로 밤거리 이전](east-before-jayang2755.jpg) | ![자양로 밤거리 이후](east-after-jayang2755.jpg) |
| 자양로 꽃집 | ![자양로 꽃집 이전](east-before-door3108.jpg) | ![자양로 꽃집 이후](east-after-door3108.jpg) |
| 잠실대교 북단 | ![잠실대교 북단 이전](east-before-jayang3434.jpg) | ![잠실대교 북단 이후](east-after-jayang3434.jpg) |

## 한강남자전거길을 따라 여의나루까지

[서강 나루에서 시작](https://seoul-walk-pink.vercel.app/?street=bikewest) · [물빛광장에서 시작](https://seoul-walk-pink.vercel.app/?street=bike) · [여의나루에서 시작](https://seoul-walk-pink.vercel.app/?street=bikeeast)

| 꽃바구니 자전거 | 반대편에서 찍은 사진 | 중간에 이어 타기 |
| --- | --- | --- |
| ![물빛 민트](ride-photo.jpg) | ![오른쪽](ride-other-side.jpg) | ![저장 복원](ride-restored.jpg) |

PC에서는 지도에서 서강 나루를 고른 뒤 키보드로 대여소까지 걸었다. 직접 출발한 뒤 게임의 따라 타기로 여의나루까지 약 1.32km를 이동해 기념표를 받았다. 휴대폰 에뮬레이션에서는 물빛광장에서 출발해 조이스틱으로 안내 주행을 중단하고 앨범에 사진을 저장했다. 새로 접속해 같은 위치에서 이어 달린 다음 반대 방향 중간 반납도 확인했다. 두 주행에는 좌표 이동을 쓰지 않았다.

| 서강 나루 출발 | 꽃길과 노점 |
| --- | --- |
| ![탑승](ride-ride.jpg) | ![노점](ride-remaining-980.jpg) |
| ![전체 코스](ride-route.jpg) | ![기념표](ride-arrival.jpg) |
| ![교량 하부의 밤 조명](ride-bridge-night.jpg) | ![여의나루 안내](ride-east-turn.jpg) |

같은 위치와 시간에 시야를 비교한 아래 정지 화면은 별도로 카메라 좌표를 지정해 찍었다.

| 위치 | 변경 전 | 변경 후 |
| --- | --- | --- |
| 서강 나루 | ![이전](ride-west-old.jpg) | ![이후](ride-west-new.jpg) |
| 물빛광장 | ![이전](ride-middle-old.jpg) | ![이후](ride-middle-new.jpg) |
| 여의나루 | ![이전](ride-east-old.jpg) | ![이후](ride-east-new.jpg) |
| 노을 꽃길 | ![이전](ride-lane7-old.jpg) | ![이후](ride-lane7-new.jpg) |
| 교량 진입 | ![이전](ride-lane24-old.jpg) | ![이후](ride-lane24-new.jpg) |
| 마포대교 아래 | ![이전](ride-lane25-old.jpg) | ![이후](ride-lane25-new.jpg) |
| 밤길 | ![이전](ride-lane30-old.jpg) | ![이후](ride-lane30-new.jpg) |

## 홍대에서 서강대교를 건너 여의도로

[물빛무대 불꽃놀이](https://seoul-walk-pink.vercel.app/?street=mulbit) · [상수 음반 골목](https://seoul-walk-pink.vercel.app/?street=sangsu) · [독막로 찻집](https://seoul-walk-pink.vercel.app/?street=dokmak) · [서강대교 북단](https://seoul-walk-pink.vercel.app/?street=sogang) · [여의도 소풍길](https://seoul-walk-pink.vercel.app/?street=yeouido) · [한강 야시장](https://seoul-walk-pink.vercel.app/?street=hangangmarket)

![물빛무대의 분홍 불꽃](mapo-fireworks.jpg)

| 세로로 본 하트 | 가로로 본 별비와 앨범 |
| --- | --- |
| <img width="220" src="mapo-sky.jpg" alt="세로 화면의 하트 불꽃"> | ![불꽃과 강변](mapo-star-group.jpg) ![앨범에서 다시 보기](mapo-album.jpg) |

Chromium 휴대폰 에뮬레이션의 조이스틱으로 공연장에 다가가 세 가지 불꽃을 촬영했습니다. 가로와 세로 화면을 바꾼 뒤 다시 접속해 앨범과 마지막 선택을 확인했습니다. 야시장에서는 단우에게 치즈 라면을 받고 사진을 남겼습니다.

| 밤에 만난 단우 | 무대에서 본 하트 |
| --- | --- |
| ![푸드트럭과 불꽃](mapo-ramen.jpg) | ![벚꽃 하늘](mapo-heart.jpg) |

### 가로등 뒤에 숨었던 찻집

PC에서는 각 출발점을 골라 키보드로 가게에 접근했습니다. 처음 찍은 독막로 사진에서 가로등이 두 사람 사이를 가렸습니다. 가게 앞을 비우고 다시 촬영했습니다. 소풍길에서는 먼저 나타나던 다른 노점도 옮겼습니다.

| 독막로 수정 전 | 수정 후 |
| --- | --- |
| ![시야를 가린 기둥](mapo-blocked.jpg) | ![찻집에서 보라와](mapo-dokmak-pose.jpg) |

| 상수 음반점 | 소풍 바구니 |
| --- | --- |
| ![윤재](mapo-sangsu-pose.jpg) | ![하나](mapo-lawn-pose.jpg) |
| 한강 라면 | 서강대교 북단 |
| ![단우](mapo-night-pose.jpg) | ![다리 사진](mapo-bridge.jpg) |

### 같은 위치에서 비교한 거리 풍경

표의 첫 세 장면은 같은 출발점과 시간으로 맞췄습니다. 거리 숫자가 붙은 장면은 홍대에서 한강까지 로컬 자동 보행의 이동 계산을 늘려 같은 누적 거리에서 촬영했습니다. 직접 걸어 본 구간은 위의 상점, 다리와 공연장 주변입니다.

| 위치 | 변경 전 | 변경 후 |
| --- | --- | --- |
| 상수 | ![변경 전](mapo-sangsu-before.jpg) | ![변경 후](mapo-sangsu-after.jpg) |
| 한강 야시장 | ![변경 전](mapo-night-before.jpg) | ![변경 후](mapo-night-after.jpg) |
| 여의도 물빛무대 | ![변경 전](mapo-mulbit-before.jpg) | ![변경 후](mapo-mulbit-after.jpg) |
| 727m | ![변경 전](mapo-727-before.jpg) | ![변경 후](mapo-727-after.jpg) |
| 930m | ![변경 전](mapo-930-before.jpg) | ![변경 후](mapo-930-after.jpg) |
| 999m | ![변경 전](mapo-999-before.jpg) | ![변경 후](mapo-999-after.jpg) |
| 1,057m | ![변경 전](mapo-1057-before.jpg) | ![변경 후](mapo-1057-after.jpg) |
| 1,433m | ![변경 전](mapo-1433-before.jpg) | ![변경 후](mapo-1433-after.jpg) |
| 3,473m | ![변경 전](mapo-3473-before.jpg) | ![변경 후](mapo-3473-after.jpg) |
| 4,103m | ![변경 전](mapo-4103-before.jpg) | ![변경 후](mapo-4103-after.jpg) |
| 4,420m | ![변경 전](mapo-4420-before.jpg) | ![변경 후](mapo-4420-after.jpg) |

## 노을 속 2호선 창가 여행

[성수역에서 출발](https://seoul-walk-pink.vercel.app/?street=seongsustation) · [뚝섬역](https://seoul-walk-pink.vercel.app/?street=ttukseom) · [건대입구역](https://seoul-walk-pink.vercel.app/?street=kkustation) · [구의역](https://seoul-walk-pink.vercel.app/?street=guui) · [고가길에서 사진 찍기](https://seoul-walk-pink.vercel.app/?street=greenline)

![아차산로 위를 달리는 초록 전동차](line2-rail-photo.jpg)

| 성수역 3번 출구 | 승강장 | 건대입구역 6번 출구 |
| --- | --- | --- |
| ![출발](line2-exit3.jpg) | ![창가](line2-train.jpg) | ![도착](line2-arrival.jpg) |

![앞창 너머로 보이는 아차산로](line2-tracks.jpg)

| 앞창 | 옆창 | 여행 앨범 |
| --- | --- | --- |
| ![앞창](line2-tall.jpg) | ![옆창](line2-tall-rolling.jpg) | ![저장한 사진](line2-album.jpg) |

Chromium 모바일 에뮬레이션에서 조이스틱으로 성수역까지 걸어간 뒤 건대입구역까지 약 1.26km를 게임의 3배속으로 탔습니다. 이동 중 화면을 세로로 돌리고 앞창 사진을 저장했습니다. 돌아올 때는 바로 도착을 사용했고, 다시 접속해서 산책 위치와 앨범을 확인했습니다. 승차권과 도보 완주 도장은 따로 기록됩니다.

| 비 오는 밤 뚝섬에서 성수로 | 눈 내리는 오후 건대입구에서 구의로 |
| --- | --- |
| ![비](line2-rain.jpg) | ![눈](line2-snow.jpg) |

키보드로 뚝섬역과 건대입구역 출구에 접근하고 구의역 출발점도 확인했습니다. 뚝섬에서 성수까지는 3배속으로 달렸고 나머지 세 번은 바로 도착을 사용했습니다. 아차산로 촬영 지점까지 걸어가 보니 나무가 열차를 가렸습니다. 시야를 비우고 열차가 다가오는 시간을 표시했습니다.

| 촬영 지점 수정 전 | 수정 후 |
| --- | --- |
| ![나무에 가린 철길](line2-blocked.jpg) | ![전동차 등장](line2-rail-photo.jpg) |

### 휴대폰 연결이 끊겼을 때

건대입구역 지도 요청을 일부러 차단하니 창밖의 역사가 사라지고 알림이 겹쳤습니다. 출구 지도가 준비될 때까지 승강장이 보이도록 고치고, 가로·세로 화면에서 역 이름과 알림이 겹치지 않는지 검사했습니다. 연결이 돌아오면 6번 출구에서 하차합니다. 그 전에 원래 산책으로 돌아가면 마지막 도보 위치를 유지합니다.

| 지연 화면 수정 전 | 수정 후 | 연결 복구 후 |
| --- | --- | --- |
| ![빈 창](line2-lost.jpg) | ![승강장에서 대기](line2-platform.jpg) | ![보도 복귀](line2-pavement.jpg) |

### 성수에서 잠실로 걷는 길

동일한 코스 거리에서 비교하기 위해 로컬 브라우저에서 자동 보행의 계산 횟수를 늘려 촬영했습니다. 거리 표시는 성수 출발점 기준입니다.

| 코스 거리 | 변경 전 | 변경 후 |
| --- | --- | --- |
| 48m | ![변경 전](line2-48-before.jpg) | ![변경 후](line2-48-after.jpg) |
| 176m | ![변경 전](line2-176-before.jpg) | ![변경 후](line2-176-after.jpg) |
| 246m | ![변경 전](line2-246-before.jpg) | ![변경 후](line2-246-after.jpg) |
| 525m | ![변경 전](line2-525-before.jpg) | ![변경 후](line2-525-after.jpg) |
| 1,240m | ![변경 전](line2-1240-before.jpg) | ![변경 후](line2-1240-after.jpg) |
| 1,414m | ![변경 전](line2-1414-before.jpg) | ![변경 후](line2-1414-after.jpg) |
| 1,610m | ![변경 전](line2-1610-before.jpg) | ![변경 후](line2-1610-after.jpg) |

## 홍대 공연에서 북아현 그림방까지

[거리 공연 듣기](https://seoul-walk-pink.vercel.app/?street=redroad) · [나리의 리본 가게](https://seoul-walk-pink.vercel.app/?street=ewha) · [유진의 그림방](https://seoul-walk-pink.vercel.app/?street=ahyeon)

![홍대 레드로드 노을](west-show.jpg)

| [공연 조명](west-portrait.jpg) | [사진 확대](west-zoomed.jpg) | [앨범에 담긴 무대](west-album.jpg) |
| --- | --- | --- |
| ![공연](west-portrait.jpg) | ![확대](west-zoomed.jpg) | ![앨범](west-album.jpg) |

휴대폰 터치 에뮬레이션에서 무대 쪽으로 걸어가 연주를 듣고 멈춘 다음 밤에 공연을 촬영했습니다. 연주자가 캐릭터 뒤에 가려져서 무대에 단을 놓고 촬영 방향을 조정했습니다. 줌 조작부도 오른쪽으로 옮겼습니다.

| 이대 앞에서 나리와 | 북아현에서 유진과 |
| --- | --- |
| ![배꽃 리본](west-ewha-pose.jpg) | ![수채화](west-studio-pose.jpg) |

PC에서는 각 골목의 출발점부터 키보드로 걸어가 상인에게 기념품을 받고 함께 사진을 찍었습니다. [배꽃 리본 가게 대화](west-ewha-dialog.jpg)와 [그림방 선물](west-studio-receipt.jpg)도 볼 수 있습니다.

아래는 홍대에서 광화문까지 6,963m 코스 중 같은 거리와 시각을 맞춰 찍은 비교 화면입니다. 로컬에서 따라 걷기의 렌더링 사이에 보행 계산을 추가했습니다. 길과 광장의 위치는 지도에 따르고 무대·노점·작은 주택과 상점은 게임을 위해 꾸몄습니다.

| 홍대부터 걸은 거리 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 415m · 광장 입구 | ![이전 광장 입구](west-415-before.jpg) | ![현재 광장 입구](west-415.jpg) |
| 420m · 홍대 무대 | ![이전 홍대 무대](west-420-before.jpg) | ![현재 홍대 무대](west-420.jpg) |
| 440m · 거리 음반전 | ![이전 거리 음반전](west-440-before.jpg) | ![현재 거리 음반전](west-440.jpg) |
| 460m · 종이꽃 가게 | ![이전 종이꽃 가게](west-460-before.jpg) | ![현재 종이꽃 가게](west-460.jpg) |
| 2,540m · 이대 앞 | ![이전 이대 앞](west-2540-before.jpg) | ![현재 이대 앞](west-2540.jpg) |
| 2,780m · 골목 주택 | ![이전 골목 주택](west-2780-before.jpg) | ![현재 골목 주택](west-2780.jpg) |
| 3,115m · 불 켜진 창가 | ![이전 불 켜진 창가](west-3115-before.jpg) | ![현재 불 켜진 창가](west-3115.jpg) |
| 3,650m · 북아현로14길 | ![이전 북아현로14길](west-3650-before.jpg) | ![현재 북아현로14길](west-3650.jpg) |
| 3,705m · 가게와 거리 전시 | ![이전 가게와 거리 전시](west-3705-before.jpg) | ![현재 가게와 거리 전시](west-3705.jpg) |
| 3,812m · 그림 골목 | ![이전 그림 골목](west-3812-before.jpg) | ![현재 그림 골목](west-3812.jpg) |

## 잠실대교에서 석촌호수까지

[달빛 분수](https://seoul-walk-pink.vercel.app/?street=jamsil) · [타워 전망길](https://seoul-walk-pink.vercel.app/?street=laketower) · [노을 사진관](https://seoul-walk-pink.vercel.app/?street=songpa) · [잠실대교](https://seoul-walk-pink.vercel.app/?street=jamsilbridge)

![석촌호수의 분홍빛 물줄기](seok-pink.jpg)

| [휴대폰에서 고른 비취빛](seok-mint-portrait.jpg) | [밤의 롯데월드타워](seok-tower-portrait.jpg) |
| --- | --- |
| ![달빛 분수 세로](seok-mint-portrait.jpg) | ![유리탑 야경](seok-tower-portrait.jpg) |

휴대폰 터치 에뮬레이션으로 물가까지 걷고 분수 빛을 고른 뒤, 다시 뒤로 물러서서 오른쪽으로 약 20m 걸어 타워를 찍었습니다. [원래 위치 복원](seok-restored.jpg)과 [앨범](seok-album.jpg)도 확인했습니다. PC에서는 [사진관 주인 여름](seok-shop.jpg)과 [대화](seok-dialog.jpg)해 노을 필름을 받았습니다.

아래는 성수에서 잠실로 가는 6,307m 코스를 로컬에서 가속 보행하고 같은 위치와 시각에서 비교한 화면입니다. 지도의 건물 윤곽과 교통섬에 게임 상점과 조형물을 더했습니다. 조명과 분수는 게임 연출입니다.

| 성수에서 걸은 거리 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 4,120m · 잠실대교 야경 | ![이전 잠실대교 야경](seok-4120-before.jpg) | ![현재 잠실대교 야경](seok-4120.jpg) |
| 4,850m · 한강 남단 | ![이전 한강 남단](seok-4850-before.jpg) | ![현재 한강 남단](seok-4850.jpg) |
| 5,150m · 나루 서점 | ![이전 나루 서점](seok-5150-before.jpg) | ![현재 나루 서점](seok-5150.jpg) |
| 5,450m · 송파대로 | ![이전 송파대로](seok-5450-before.jpg) | ![현재 송파대로](seok-5450.jpg) |
| 5,550m · 노을 사진관 | ![이전 노을 사진관](seok-5550-before.jpg) | ![현재 노을 사진관](seok-5550.jpg) |
| 5,750m · 잠실역 사거리 | ![이전 잠실역 사거리](seok-5750-before.jpg) | ![현재 잠실역 사거리](seok-5750.jpg) |
| 5,950m · 산책 엽서 | ![이전 산책 엽서](seok-5950-before.jpg) | ![현재 산책 엽서](seok-5950.jpg) |
| 6,285m · 송파나루길 | ![이전 송파나루길](seok-6285-before.jpg) | ![현재 송파나루길](seok-6285.jpg) |

## 남영역 철길과 용산 골목

[해방촌](https://seoul-walk-pink.vercel.app/?street=haebangchon) · [후암동](https://seoul-walk-pink.vercel.app/?street=huam) · [남영역](https://seoul-walk-pink.vercel.app/?street=namyeong) · [원효로](https://seoul-walk-pink.vercel.app/?street=wonhyo)

![남영역으로 들어오는 전동차와 열차 다방](yongsan-frame.jpg)

실제 서울 지도에서 **남산 → 용산 골목에서 자유 산책**을 골라 보세요. [해방촌 뜨개 골목](yongsan-haebangchon.jpg)과 [전자 골목](yongsan-wonhyo.jpg)은 키보드로 걸으며 찍었어요. 남영역은 휴대폰 조이스틱으로 다가가 [세로 사진](yongsan-portrait.jpg)을 찍고 [내 주변 지도](yongsan-map.jpg)와 [밤 풍경](yongsan-night.jpg)을 확인했어요. [1번 출구](yongsan-entrance.jpg)에서 [지하철로 한강에 이동](yongsan-ticket.jpg)해도 완주 도장은 주지 않아요.

아래는 남산에서 한강으로 가는 8,543m 코스의 같은 지점입니다. 로컬에서 따라 걷기 계산을 가속하고 같은 시각과 방향으로 멈춰 촬영했습니다. 도로, 역과 선로는 OpenStreetMap을 따르고 상호와 붉은색으로 표시되는 상가 건물은 게임을 위해 만들었습니다.

| 남산에서 걸은 거리 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 1,850m · 해방촌 밤거리 | ![이전 해방촌 밤거리](yongsan-1850-before.jpg) | ![현재 해방촌 밤거리](yongsan-1850.jpg) |
| 2,012m · 신흥로 | ![이전 신흥로](yongsan-2012-before.jpg) | ![현재 신흥로](yongsan-2012.jpg) |
| 2,275m · 후암동 | ![이전 후암동](yongsan-2275-before.jpg) | ![현재 후암동](yongsan-2275.jpg) |
| 4,050m · 원효로89길 | ![이전 원효로89길](yongsan-4050-before.jpg) | ![현재 원효로89길](yongsan-4050.jpg) |
| 4,340m · 백범로77길 | ![이전 백범로77길](yongsan-4340-before.jpg) | ![현재 백범로77길](yongsan-4340.jpg) |
| 4,820m · 원효로53길 | ![이전 원효로53길](yongsan-4820-before.jpg) | ![현재 원효로53길](yongsan-4820.jpg) |
| 5,350m · 원효로41길 | ![이전 원효로41길](yongsan-5350-before.jpg) | ![현재 원효로41길](yongsan-5350.jpg) |
| 5,650m · 원효로19길 | ![이전 원효로19길](yongsan-5650-before.jpg) | ![현재 원효로19길](yongsan-5650.jpg) |

## 남산의 두 사진 지점과 숲길

[남산에서 시작하기](https://seoul-walk-pink.vercel.app/?street=namsan) · [팔각정 세로 사진](summit-portrait.jpg) · [봉수대 사진](summit-beacon-frame.jpg) · [내 주변 지도](summit-map.jpg) · [산책 수첩](summit-journal.jpg) · [여행 앨범](summit-album.jpg)

시작하자마자 조이스틱을 아래로 1초 정도 당겨 보세요. **팔각정 사진 찍기**를 누르면 처마 위로 서울타워가 들어옵니다. 그 뒤에는 지도를 보고 북쪽으로 약 21m 걸어가세요. 봉수대 앞에서 두 번째 사진을 찍을 수 있어요.

![석양 속 팔각정과 서울타워](summit-sunset.jpg)

| 장소 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 남산 출발점 22시 | ![네모난 건물과 가로등](summit-night-before.jpg) | ![단청과 등불, 서울타워 야간 조명](summit-night.jpg) |
| 남산 출발점 18시 | ![상가로 보이던 팔각정](summit-sunset-before.jpg) | ![팔각정과 송신탑](summit-sunset.jpg) |
| 순성길 사진인증점 | ![캐릭터를 가리던 벤치와 상가](summit-beacon-before.jpg) | ![남산 봉수대와 자물쇠 가게](summit-beacon.jpg) |
| 을지로 → 남산 1,730m | ![필동 야간 길](summit-pildong-before.jpg) | ![꽃밭 사이 반딧불](summit-pildong.jpg) |
| 을지로 → 남산 2,150m | ![북측순환로](summit-north-before.jpg) | ![표지와 꽃길](summit-north.jpg) |
| 을지로 → 남산 2,450m | ![어두운 산책로](summit-moon-before.jpg) | ![달과 별 조명](summit-moon.jpg) |
| 을지로 → 남산 4,350m | ![빈 벽](summit-wall-before.jpg) | ![성돌과 여장](summit-wall.jpg) |
| 남산 → 한강 1,290m | ![잔디와 가로수](summit-trail-before.jpg) | ![은행잎이 떨어진 길](summit-trail.jpg) |
| 남산 → 한강 1,470m | ![어두운 내리막 구간](summit-south-before.jpg) | ![길 가장자리를 비추는 낮은 등](summit-south.jpg) |

수정 전은 `d6e972c`입니다. 출발점에서 봉수대까지는 조이스틱과 화면 드래그로 이동했습니다. 거리로 표시한 장면은 로컬 브라우저의 **따라 걷기**에서 이동 계산 횟수를 늘리고 같은 누적 거리에서 멈춰 촬영했습니다. 실제 지도의 길과 건물 위치를 사용하고 경사와 높이는 단순화했습니다.

## 청계천의 징검다리와 소원등

[청계천에서 시작하기](https://seoul-walk-pink.vercel.app/?street=cheonggyecheon) · [소원 적기](stream-write.jpg) · [세로 화면](stream-portrait.jpg) · [내 주변 지도](stream-map.jpg) · [수첩](stream-journal.jpg) · [앨범](stream-album.jpg)

청계천 출발점에서 **소원등 띄우기**를 누르고 살구빛, 달빛, 옥빛 중 하나를 고르세요. 가장 최근에 띄운 등이 수면에 남습니다. 소원 문구는 사진에 넣지 않고 이 브라우저의 수첩에만 기록합니다.

![청계천의 옥빛 연꽃등과 물결](stream-night.jpg)

서쪽으로 걸어가다 물가를 보면 지도에는 길이 있지만 막혀 있던 곳에 징검다리가 놓여 있습니다. [돌을 밟고 건너는 중](stream-middle.jpg) · [반대편에 도착한 모습](stream-across.jpg)

| 걸어 본 자리 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 청계천 출발점 서쪽 약 23m | ![수면에 막힌 길](stream-stones-before.jpg) | ![맞은편까지 이어지는 징검다리](stream-stones.jpg) |
| 청계천 남쪽 물가에서 동쪽을 본 모습 | ![시야를 가리는 나무](stream-bridge-before.jpg) | ![등불과 물결](stream-bridge.jpg) |
| 익선동 → 청계천 851m | ![비슷한 불빛의 창문](stream-shop-before.jpg) | ![관철동 사진실과 구둣가게](stream-shop.jpg) |
| 익선동 → 청계천 962m | ![이름 없는 보행교](stream-jangtong-before.jpg) | ![장통교와 한지등](stream-jangtong.jpg) |
| 익선동 → 을지로 954m | ![금속 난간뿐인 다리](stream-supyo-before.jpg) | ![나무 바닥과 수표교 표지](stream-supyo.jpg) |
| 광화문 → 청계천 1,096m | ![어두운 수변 보도](stream-water-before.jpg) | ![한지 물고기와 등불](stream-water.jpg) |
| 청계천 → 을지로 472m | ![기존 거리](stream-avenue-before.jpg) | ![을지로입구 조명과 상점 진열](stream-avenue.jpg) |

물가와 징검다리에서는 Chromium 터치 에뮬레이션으로 시점을 돌리고 조이스틱을 움직였습니다. 거리별 비교 사진은 내장 코스에서 이동 계산을 추가해 접근한 뒤 같은 누적 거리에 서서 찍었습니다. 지도에서 건너는 위치를 가져왔고, 조명 전시와 상호, 난간 디자인은 게임용으로 만들었습니다.

## 북촌에서 익선동까지, 율곡로6길의 작은 전시

북촌에서 **익선동**을 골라 1.23km쯤 걸으면 왼쪽 담장에 해와 달이 뜹니다. **병풍 사진 찍기**를 누르면 캐릭터가 멈추고 카메라가 여덟 폭의 그림을 향합니다. 건물 윤곽과 길은 지도 자료를 따릅니다. 전시와 상호, 공방 진열품은 이 게임을 위해 만들었습니다.

![노을이 비치는 율곡 골목 전시](yulgok-camera.jpg)

[세로로 촬영하기](yulgok-portrait.jpg) · [주변 지도](yulgok-map.jpg) · [다시 접속한 뒤 수첩](yulgok-journal.jpg) · [여행 앨범](yulgok-album.jpg)

| 북촌에서 걸은 거리 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 93m · 북촌로12길 | ![간판 뒤로 사라진 캐릭터](north-93-before.jpg) | ![진열창을 비켜 보는 시점](north-93.jpg) |
| 235m · 큰길 | ![평평한 건물 모서리](north-235-before.jpg) | ![기와와 창살이 보이는 한옥](north-235.jpg) |
| 290m · 골목 입구 | ![비슷한 쇼윈도](north-290-before.jpg) | ![등불과 천 가림막이 달린 상점](north-290.jpg) |
| 311m · 굽은 길 | ![시야를 막던 돌출 간판](north-311-before.jpg) | ![처마 아래로 보이는 골목](north-311.jpg) |
| 413m · 계동길 | ![비어 있던 유리창](north-413-before.jpg) | ![도자기와 책을 진열한 가게](north-413.jpg) |
| 1,230m · 율곡로6길 | ![창문이 반복된 벽](north-1230-before.jpg) | ![소나무와 파도를 그린 병풍과 다실](north-1230.jpg) |
| 1,480m · 익선동 | ![마주 본 두 필름 현상소](north-1480-before.jpg) | ![도예방과 길 건너 진열창](north-1480.jpg) |
| 1,625m · 익선동 | ![옛 골목 끝](north-1625-before.jpg) | ![처마 곡선과 빛이 새는 문살](north-1625.jpg) |

비교 사진은 로컬 Chromium의 가로 터치 화면에서 같은 코스를 따라가며 찍었습니다. 이동 계산을 더해 접근 시간을 단축했고 카메라가 안정된 뒤 촬영했습니다. [측정 과정과 방법](../../tools/SEOUL.md#북촌에서-익선동까지)은 따로 기록했습니다.

## 을지로에서 동대문과 성수를 지나 잠실까지

을지로에서 성수 쪽으로 2.14km쯤 가서 왼쪽을 돌아보면 **동대문디자인플라자**가 보입니다. 큰 건물이 여러 지도 블록에 걸쳐 있을 때 건물 중심을 지나면 외벽이 사라지던 문제를 고쳤습니다. [장충단로 건널목](east-west.jpg)에서부터 은빛 곡면이 보이고 밤에는 색이 천천히 바뀝니다.

![DDP 앞에서 찍은 야경](east-ddp-night.jpg)

[세로 화면](east-ddp-portrait.jpg) · [주변 지도](east-ddp-map.jpg) · [다시 접속한 뒤 수첩](east-ddp-journal.jpg) · [여행 앨범](east-ddp-album.jpg)

| 출발지와 누적 거리 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 을지로 274m · 충무로 | ![병을 진열하던 조명 가게](east-lamps-before.jpg) | ![갓과 전구가 달린 진열창](east-lamps.jpg) |
| 을지로 2,140m · 북쪽을 본 모습 | ![중심 블록이 사라진 DDP 자리](east-ddp-before.jpg) | ![동대문의 곡면 외벽](east-ddp.jpg) |
| 을지로 3,316m · 퇴계로 | ![벽이 이어진 인도](east-poster-before.jpg) | ![신당 골목 영화제 포스터](east-poster.jpg) |
| 성수 40m · 연무장7길 | ![인물을 가리는 차양](east-seongsu-before.jpg) | ![차양을 비켜 보는 카메라](east-seongsu.jpg) |
| 성수 1,414m · 아차산로 | ![주택처럼 보이던 역사](east-station-before.jpg) | ![건대입구역과 승강장 창문](east-station.jpg) |

[필름 가게](east-film.jpg) · [동대문 원단 가게](east-cloth.jpg) · [파라솔에 가려졌던 역 이름](east-sign.jpg)

위 비교 사진은 Chromium에서 정해진 거리를 걸을 때마다 멈춰 촬영했습니다. 동대문에서는 마우스로 시점을 북쪽으로 돌렸습니다. 접근 구간은 프레임 사이에 이동 계산을 더해 단축했고 캐릭터 좌표를 지정하지 않았습니다. 야경과 저장 확인에는 휴대폰 터치 에뮬레이션을 썼습니다. 지도에 담긴 건물 윤곽을 따르되 상호와 전시, 조명은 게임 속 연출입니다.

## 홍대에서 신촌과 서대문을 거쳐 광화문까지

신촌까지 왔는데도 홍대 간판과 똑같은 진열장이 이어지고, 통일로를 가로지를 때는 건널목이 보이지 않았습니다. 상점마다 유리창 안에 놓인 물건을 바꾸고 지도에 기록된 횡단보도와 정류장, 지하철 출구 표지를 배치했습니다.

| 홍대에서 출발한 뒤 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 1,310m · 신촌로 | ![같은 병이 놓인 음반점](transit-sinchon-before.jpg) | ![신촌 레코드 진열창과 버스 표지](transit-sinchon.jpg) |
| 1,595m · 연세로5길 | ![표시가 없던 건널목](transit-stripe-before.jpg) | ![횡단보도와 보행자 신호등](transit-stripe.jpg) |
| 4,130m · 경기대로9길 | ![반복되던 궁궐 앞 상점](transit-store-before.jpg) | ![기타와 옷을 진열한 골목 가게](transit-store.jpg) |

[신촌역로 상점](transit-ewha.jpg) · [밤 9시의 골목](transit-night.jpg) · [충정로 출구 표지](transit-exit.jpg)

같은 코스를 따라 이동 거리를 누적해 같은 위치에서 다시 촬영했습니다. 긴 접근 구간에는 프레임 사이에 보행 계산을 추가했습니다. 좌표를 직접 바꾸지 않았습니다.

### 버스와 지하철로 다른 동네에 가기

북촌에서 조이스틱으로 [지도에 표시된 정류장](transit-map.jpg)까지 걷고 [성수행 버스](transit-ride.jpg)를 골랐습니다. 취소하면 진행 중인 길 안내가 유지되고 실제로 이동한 뒤에는 새로고침해도 [수첩에 승차권](transit-ticket.jpg)이 남습니다.

[잠실 지하철 2-3번 출구](transit-subway.jpg) · [청계천행 선택](transit-train.jpg) · [을지로2가 승강장](transit-bus.jpg)

잠실과 청계천에서 시작한 두 구간은 터치로 달리기와 따라 걷기를 켰습니다. 세 승차 검사는 모두 브라우저의 휴대폰 에뮬레이션에서 시간 가속 없이 진행했습니다. 출입구와 정류장 위치는 실제 지도에 기반하고, 열 동네 사이 이동은 게임에서만 가능한 급행입니다.

## 한강 다리에서 만난 풍경

홍대에서 한강으로 걸어갈 때 밤섬 앞에 서강대교의 붉은 아치가 보입니다. 해가 지면 아치 아래 조명과 난간등이 켜져요. 성수에서 잠실로 가는 길에는 잠실대교의 청록색 난간 너머로 유람선이 지나갑니다.

| 위치 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 서강대교 북쪽 | ![아치가 없던 길](river-before.jpg) | ![붉은 아치와 가로등](river-arch.jpg) |
| 잠실대교에서 강 쪽을 본 모습 | ![기존 수면과 난간](river-water-before.jpg) | ![불이 켜진 선실과 물결](river-water.jpg) |
| 밤섬 위에서 오른쪽으로 달리기 | ![난간을 지나 섬에 내려간 모습](river-edge-before.jpg) | ![난간 앞에 멈춘 모습](river-edge.jpg) |

[서강대교 야경](river-night.jpg) · [원효대교에서 본 유람선](river-wonhyo.jpg) · [다리 사진 지점 지도](river-map.jpg) · [여행 앨범](river-album.jpg) · [세 다리 기록](river-journal.jpg)

서강대교에서 같은 위치와 방향으로 D 키를 0.81초 동안 누르자 수정 전에는 9.15m를 이동했습니다. 난간 충돌을 고친 뒤에는 약 0.84m에서 멈췄습니다. 세 다리로 접근할 때는 로컬 Chromium에서 **따라 걷기**에 보행 계산을 추가해 시간을 단축했습니다. 측면 이동과 카메라 회전에는 일반 키보드와 마우스 입력을 썼습니다. 캐릭터 좌표를 지정하지 않았습니다.

### 가로 화면에서 사진 남기기

공개판을 휴대폰 가로 화면으로 에뮬레이션해 [홍대에서 출발](river-start.jpg)한 뒤 [독막로](river-dokmak.jpg)를 지나 서강대교 사진 지점에 도착했습니다. 달리기와 따라 걷기를 터치하고 시간 가속 없이 약 169초 동안 이동했습니다. 사진을 저장한 뒤 새로고침해 [같은 코스와 위치](river-restore.jpg), 수첩과 앨범이 남는 것을 확인했습니다.

이 과정에서 가로등 기둥이 다리 이름을 가리고 사진 아래 저장 버튼이 화면 밖으로 밀리는 것을 발견했습니다. 표지판을 기둥 옆으로 옮기고 가로 화면에서는 사진 옆에 버튼을 배치했습니다. 수정 후에는 로컬에서 같은 방향으로 접근해 촬영했습니다. 이때는 접근 구간의 보행 계산을 가속했습니다.

| 가로 화면 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 도착 지점 | ![기둥에 가린 다리 이름](river-sign-before.jpg) | ![기둥 옆에 단 서강대교 표지판](river-sign.jpg) |
| 사진 저장 | ![화면 아래로 밀린 버튼](river-save-before.jpg) | ![사진 오른쪽으로 이동한 버튼](river-save.jpg) |

## 왕십리로와 골목 장터

을지로에서 성수로 향하는 길에 빈 보도와 차도 쪽으로 튀어나온 벤치가 보였습니다. 도로 폭을 반영해 가구 배치를 조정하고, 건물이 드문 구간에는 야외 서점과 작은 전시 매대, 파라솔 쉼터를 배치했습니다. 같은 길을 따라가며 같은 위치와 시선 방향에서 다시 촬영했습니다.

| 장소 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 성수 방향 보도 | ![넓은 포장 바닥](plaza-lane-before.jpg) | ![노천 서점과 그림 진열대](plaza-lane.jpg) |
| 왕십리로 | ![차도 가장자리 벤치](plaza-road-before.jpg) | ![가구를 옮긴 뒤](plaza-road.jpg) |
| 청계천 사진전 | ![처음 만든 매대의 빈 뒷벽](plaza-wall.jpg) | ![양쪽으로 열린 매대](plaza-photos.jpg) |

휴대폰 조작 화면에서 시야를 돌리고 조이스틱을 밀어 [청계천 사진전](plaza-photos.jpg), [을지로 공예점](plaza-clay.jpg), [홍대 서점](plaza-books.jpg)까지 걸었습니다. [상인과 대화](plaza-chat.jpg)한 뒤 기념품이 저장되는지도 확인했습니다. 상호와 장터는 게임을 위해 만든 설정입니다.

## 홍대에서 잠실까지

이전 지도에서는 홍대에서 한강이나 광화문까지만 안내를 받을 수 있었습니다. 지금은 **홍대 → 목적지 선택 → 잠실**을 누르면 다섯 구간을 한 번에 안내합니다. 12개 산책 코스 안에서 총거리가 짧은 조합을 고릅니다.

| 예전 홍대 출발 화면 | 잠실까지 23.65km | 직접 걸은 뒤 다음 경유지 |
| --- | --- | --- |
| ![두 개의 직접 연결](trip-before.jpg) | ![잠실까지 네 곳을 경유](trip-preview.jpg) | ![광화문까지 첫 구간](trip-progress.jpg) |

[가로 화면](trip-landscape.jpg) · [홍대에서 키보드로 출발](trip-walk.jpg) · [을지로 경유](trip-euljiro.jpg) · [성수 경유](trip-seongsu.jpg) · [잠실 도착](trip-jamsil.jpg)

홍대부터 잠실까지는 Chromium에서 키보드로 출발한 뒤 **따라 걷기**를 이용했습니다. 렌더링 사이에 보행 계산을 추가했고 좌표를 직접 바꾸지 않았습니다. 별도로 [청계천에서 을지로를 지나 성수로 연결되는 구간](trip-first-leg.jpg)은 휴대폰 가로 화면을 에뮬레이션하고 시간 가속 없이 달리기와 따라 걷기를 터치했습니다. 처음 741m를 약 66초에 통과한 뒤 새로고침해 성수 방향 안내와 첫 도장만 남은 것을 확인했습니다.

## 청계천에서 붕어빵 한 봉지

청계천에서 을지로로 가는 코스를 선택한 뒤 조이스틱으로 약 12m 걸었습니다. 처음에는 빈 노점에 같은 모양의 상품이 늘어서 있었어요. 가게마다 진열대를 다르게 만들고, 가까이 다가가면 주인이 손님을 바라보도록 바꿨습니다. 첫 버전에서 인물과 지도 출처를 가리던 버튼은 화면 오른쪽으로 옮겼습니다.

| 수정 전 | 수정 후 |
| --- | --- |
| ![주인 없는 노점](market-before.jpg) | ![붕어빵을 파는 미소](market-walk.jpg) |

[세로 화면](market-portrait.jpg) · [주인과 대화하기](market-dialog.jpg) · [팥 붕어빵 고르기](market-receipt.jpg) · [다시 접속한 뒤 산책 수첩](market-journal.jpg)

## 북촌에서 익선동으로 가는 첫 모퉁이

같은 북촌 출발점에서 지도를 열어 비교했습니다. 새 지도는 가로 240m 안의 골목과 건물을 보여 줍니다. 위쪽이 북쪽이고 파란 화살표가 카메라 방향입니다. 조이스틱을 앞으로 밀어 약 15m 걷자 첫 우회전까지 남은 거리가 37m에서 22m로 줄었습니다.

| 변경 전 | 내 주변 | 걸은 뒤 |
| --- | --- | --- |
| ![넓은 지도 위 작은 점](map-before.jpg) | ![북촌로11가길과 북촌로12길](map-nearby.jpg) | ![우회전 지점으로 이동한 화살표](map-walked.jpg) |

[걷는 동안 보이는 안내](turn-hud.jpg) · [코스 전체](map-course.jpg) · [가로 화면](map-landscape.jpg) · [청계천 수변 지도](map-stream.jpg)

## 터치로 걸어 본 익선동

| 수표로28길 첫 화면 | 골목의 등불과 작은 책방 | 비 오는 을지로 |
| --- | --- | --- |
| ![다희와 대화](mobile-chat.jpg) | ![조이스틱으로 골목을 걷는 중](touch-walk.jpg) | ![여름 저녁 인쇄 골목](mobile-rain.jpg) |

[출발지 선택 화면](mobile-map.jpg) · [가로 화면](landscape.jpg) · [숨은 사진 지점](photo-point.jpg) · [여행 앨범](album.jpg) · [새로고침 후 이어 걷기](resume.jpg) · [산책 수첩](journal.jpg) · [역 도착 안내](station-notice.jpg)

## 같은 구간을 수정 전후로 비교

실제 거리의 두 출발점은 첫 렌더링과 개선 후에 같은 카메라로 촬영했습니다. 익선동에는 낮은 기와 처마와 간판, 매달린 전구를 더했고 잠실은 수면 경계에 난간과 조명을 배치했습니다. 기존 산책 월드에서는 골목의 시야와 연결 상가를 바꿨습니다.

| 구간 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 익선동 | ![단순한 창살 벽](ikseon-before.jpg) | ![처마와 초롱](ikseon.jpg) |
| 석촌호수 | ![비어 있는 호안](jamsil-before.jpg) | ![난간과 가로등](jamsil.jpg) |
| 북촌 샛길 | ![나무에 가린 길](lane-before.jpg) | ![차양과 가게](lane.jpg) |
| 을지로에서 잠실 방향 | ![가게 뒷벽](shops-before.jpg) | ![거리로 열린 상점](shops.jpg) |

[익선동 작은 가게를 더하기 전](touch-before.jpg) · [같은 조이스틱 입력으로 다시 걷기](touch-walk.jpg) · [을지로 차양 아래](arcade.jpg)

## 이어 걷는 길

PC에서 각 코스를 선택하고 키보드로 출발한 뒤 게임의 **따라 걷기**로 도착까지 확인했습니다. 긴 구간에서는 렌더링 사이에 보행 계산을 추가해 시간을 단축했습니다. 열 출발점과 12개 코스가 연결되며, 중복 경로를 포함한 코스 길이의 합은 약 47.1km입니다.

| [북촌에서 익선동](route.jpg) | [홍대에서 여의도](bridge.jpg) |
| --- | --- |
| ![길 안내와 북촌 골목](route.jpg) | ![서강대교를 따라 한강 위 걷기](bridge.jpg) |
| [강변 산책로](riverside.jpg) | [성수에서 잠실](east-bridge.jpg) |
| ![여의도 가로수](riverside.jpg) | ![다리 너머 노을](east-bridge.jpg) |

[을지로에서 성수로 걷는 길](east.jpg) · [을지로의 비](euljiro-rain.jpg) · [익선동 밤 산책](lanterns.jpg) · [광화문에 내리는 눈](snow.jpg)

## 공개판에서 청계천부터 을지로까지

휴대폰 가로 화면을 에뮬레이션한 Chromium에서 공개 주소로 들어가 **달리기**와 **따라 걷기**를 터치했습니다. 별도의 시간 가속 없이 741m를 약 68초에 통과했고 산책 수첩에서 완주 도장을 확인했습니다.

| [청계천 출발](cheonggye-start.jpg) | [을지로 가게들](euljiro-stalls.jpg) | [도착 안내](euljiro-finish.jpg) |
| --- | --- | --- |
| ![남은 거리 688m](cheonggye-start.jpg) | ![남은 거리 202m](euljiro-stalls.jpg) | ![741m 완주](euljiro-finish.jpg) |

## 열 곳의 출발점

[북촌](bukchon.jpg) · [광화문](gwanghwamun.jpg) · [청계천](stream.jpg) · [남산](namsan.jpg) · [익선동](ikseon.jpg) · [을지로](euljiro.jpg) · [한강](yeouido.jpg) · [홍대](hongdae.jpg) · [성수](seongsu.jpg) · [잠실](jamsil.jpg)

실제 거리의 지도 데이터는 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)입니다. 건물 외관, 나무, 가게와 가로시설은 창작했습니다.
