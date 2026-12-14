# 바람결 호수

**Astra 6.3** · 브라우저에서 탐험하는 3D 세계

고래를 가까이서 찍고 싶은 너구리 **초점**과 피아노를 좋아하는 토끼 **소리**가 호수 위에 풍선차를 띄웁니다. 여우 **나루**가 둘을 차에 태워 친구 집에 데려가면, 호숫가에 핀 수련이 마을 축제의 등불로 이어집니다.

[최신 코드와 사용법](https://github.com/jovinus302/playcexAstra/tree/codex/drift-atlas#readme) · [실행 방법](#내-컴퓨터에서-실행하기) · [실험과 검증 기록](https://github.com/jovinus302/playcexAstra/blob/codex/drift-atlas/docs/drift-autonomy.md)

![언덕에서 고래를 발견한 세 동행](https://raw.githubusercontent.com/jovinus302/playcexAstra/4000630574f058109f44f9ac56aec25517a56653/docs/lake/arrival.jpg)

## 첫 여행은 약 100초입니다

PC에서 WebGL 2를 지원하는 브라우저로 열어 보세요. 처음 방문하면 카메라가 자동으로 일행을 따라갑니다. 동작 줄이기를 사용 중이면 **동행 → 나루 따라가기**를 선택하세요.

| 장면 | 해볼 일 |
| --- | --- |
| 바람 언덕 | 동물이 모이면 한 마리를 눌러 인사하세요. 초점은 카메라를 꺼내고 소리는 건반을 펼칩니다. |
| 하늘길 | 움직이는 풍선차를 누르면 객실에서 계곡을 볼 수 있습니다. 드래그하거나 **자유 탐색**을 눌러 시점을 바꿉니다. |
| 유나의 집 | 호수에 핀 수련 한 송이를 고르세요. 초점이 그 색을 기억합니다. |
| 노을 빌리지 | 등롱이 고른 꽃빛으로 물드는지 확인하세요. 같은 색의 수련을 다시 누르면 원래 배색으로 돌아갑니다. |

| 동행과 함께 달리는 호숫길 | 마을의 색을 정하는 수련 |
| --- | --- |
| ![세 동행이 함께 탄 스포츠카](https://raw.githubusercontent.com/jovinus302/playcexAstra/4000630574f058109f44f9ac56aec25517a56653/docs/lake/road.jpg) | ![직접 고를 수 있는 수련](https://raw.githubusercontent.com/jovinus302/playcexAstra/4000630574f058109f44f9ac56aec25517a56653/docs/lake/lilies.jpg) |

**놓친 장면은 동행에서 다시 볼 수 있습니다.** 수련이나 등불의 **결과 보기**로 돌아가세요. 첫 활동부터 반복하려면 **고래 하늘길 → 후속 작업까지 되돌리기 → 다시 시작**을 누르고 **나루 따라가기**를 선택합니다.

가상의 동행들이 가진 기록과 호수에서 생긴 사건을 기기 안의 규칙으로 결합합니다. 실제 친구에게 초대가 전송되거나 외부 AI가 실행되지는 않습니다. 활동은 화면을 보고 있을 때 진행됩니다. 같은 주소에서 브라우저가 저장을 허용하면 다음 방문에도 여정이 이어집니다.

## 내 컴퓨터에서 실행하기

Node.js 24와 Chrome에서 확인했습니다. 이 저장소의 기본 브랜치에는 초기 수중 실험 코드가 있습니다. 아래 명령은 바람결 호수를 구현한 `codex/drift-atlas` 브랜치를 가져옵니다.

```sh
git clone --branch codex/drift-atlas https://github.com/jovinus302/playcexAstra.git
cd playcexAstra
npm ci
npm run dev -- --host 127.0.0.1 --port 5185 --strictPort
```

[로컬에서 열기](http://127.0.0.1:5185/) · `npm run build`로 만든 `dist/Drift.html`은 서버나 API 키 없이 파일 하나로 실행됩니다. 약 19.6MB이며 랩과 로컬 파일의 저장 공간은 분리될 수 있습니다.

## 나만의 장소 남기기

**기억 더하기**에서 정원이나 여행 코스를 추가해 보세요. 앞서 만든 장소가 같은 계곡에 남습니다. **사진 잇기**로 현장에서 찍은 사진을 천문대에 가져가면 소리가 정한 음의 간격과 초점이 찾은 사진의 색이 별자리로 남습니다.

[키보드 조작과 데이터 형식](https://github.com/jovinus302/playcexAstra/tree/codex/drift-atlas#조작법) · [앞선 수중 실험의 실행법](https://github.com/jovinus302/playcexAstra/tree/983ae885fe00ce84694f637d067dc01964b3ce47#readme)
