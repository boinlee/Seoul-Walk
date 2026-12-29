# 서울 거리 산책 기록

[게임 열기](https://seoul-walk-pink.vercel.app/?map=seoul) · [지도와 코스 재현 방법](../../tools/SEOUL.md)

모든 이미지는 Chromium에서 촬영한 게임 화면입니다. 세로·가로 터치 화면은 휴대폰을 에뮬레이션했습니다. 직접 움직인 화면, 자동 보행 중의 화면과 출발지에서 시야를 비교하기 위해 같은 장소로 이동해 찍은 화면을 구분했습니다.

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
