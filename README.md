# 야단법석 반상회

폰 브라우저에서 바로 하는 최대 8인 파티 미니게임. https://eunyoungservice-hub.github.io/yadan-bansanghoe/

빌드 과정이 없는 정적 페이지다. 이 폴더를 아무 웹 서버로 열면 된다.

대기실에서 방장이 개인전이나 팀전(2~4팀)을 고르고, 빈자리를 봇으로 채울 수 있다. 팀 점수는 팀원 점수의 합이고, 팀 인원이 다르면 평균을 가장 큰 팀 인원에 맞춰 환산한다.

- `lang.js` 한국어와 영어 전환. 화면 글자는 `T(한국어, 영어)`로 쓴다
- `games.js`, `games2.js`, `games3.js` 미니게임 32개, `main.js` 방 진행과 화면, `net.js` 실시간 연결, `art.js` 그림, `sound.js` 소리, `demo.js` 시작 전 시범
- `qrcode.js` 는 [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT)
- 실시간 연결은 공개 MQTT 중계 서버(EMQX, HiveMQ)를 쓴다. 누구나 볼 수 있는 채널이니 본명 대신 별명을 쓴다.
