if (typeof window === 'undefined') global.window = global;
/*
 * 세 여행지의 자료입니다. 문장은 교과서를 옮기지 않고 이 앱을 위해 새로 썼습니다.
 *
 * places  그림 지도에 ○/△를 표시할 곳
 *   type: natural(자연환경 ○) | human(인문환경 △)
 *   x, y: 그림 위 이름표 위치(가로 0~1000, 세로 0~620). 그림(js/art.js)과 맞춰 두었으니 바꾸지 않는 것이 좋습니다.
 *   reason: 맞혔을 때 보여 줄 까닭, hint: 처음 틀렸을 때 보여 줄 질문
 * cards   카드 나누기(학습지 표)에 나오는 카드. image에 사진 주소를 넣으면 emoji 대신 사진이 보입니다.
 * climate 기후 그래프 값. 교사 PPT에 실린 기상자료개방포털 평년값(1991~2020년) 그래프를 읽어 어림한 값입니다.
 *   rain: 월 강수량(mm), tmin/tavg/tmax: 월 최저·평균·최고 기온(℃), 1월부터 12월까지
 * climateQ 기후 그래프를 보고 푸는 질문
 * causes  특징 정리: 자연환경(natural)에 알맞은 인문환경(answer)을 choices에서 고릅니다.
 */
window.REGIONS = [
  {
    id: 'pyeongchang', name: '평창군', full: '강원특별자치도 평창군', theme: '높은 산에 있는',
    order: '첫 번째 여행지', emoji: '⛰️',
    intro: '평창군은 높은 산이 많은 곳이에요. 기차를 타고 산골짜기로 들어가 봐요.',
    sightTip: '평창군에는 산이 정말 많아요. 산 덕분에 어떤 시설이 생겼을까요?',
    places: [
      { id: 'mountain', name: '산', type: 'natural', x: 170, y: 70,
        reason: '산은 오랜 세월 자연이 만든 땅의 생김새예요.', hint: '산을 사람이 쌓아서 만들었을까요?' },
      { id: 'river', name: '강', type: 'natural', x: 640, y: 560,
        reason: '평창강은 산에서 흘러내린 물이 모여 흐르는 자연환경이에요.', hint: '강물은 사람이 길을 내서 흐르게 했을까요?' },
      { id: 'highland', name: '고랭지 밭', type: 'human', x: 190, y: 330,
        reason: '고랭지 밭은 높은 산의 서늘한 날씨를 이용해 사람들이 일군 밭이에요.', hint: '밭에 배추를 심은 것은 누구일까요?' },
      { id: 'ski', name: '스키장', type: 'human', x: 760, y: 300,
        reason: '스키장은 눈이 많이 오는 높은 산에 사람들이 만든 시설이에요.', hint: '스키를 타는 길과 리프트는 누가 만들었을까요?' },
      { id: 'wind', name: '풍력 발전기', type: 'human', x: 500, y: 70,
        reason: '풍력 발전기는 바람이 센 산 위에 사람들이 세운 시설이에요.', hint: '바람개비처럼 생긴 큰 기계는 저절로 생겼을까요?' },
      { id: 'ranch', name: '목장', type: 'human', x: 860, y: 110,
        reason: '목장은 풀밭이 넓은 곳에 사람들이 소나 양을 기르려고 만든 곳이에요.', hint: '울타리를 치고 양을 기르는 것은 누구일까요?' },
      { id: 'bus', name: '버스 터미널', type: 'human', x: 450, y: 330,
        reason: '버스 터미널은 다른 지역으로 오가려고 사람들이 만든 시설이에요.', hint: '버스가 서는 건물은 누가 지었을까요?' },
      { id: 'station', name: '기차역', type: 'human', x: 250, y: 545,
        reason: '기차역은 기차를 타고 내리려고 사람들이 만든 시설이에요.', hint: '기찻길과 역은 누가 만들었을까요?' }
    ],
    cards: [
      { id: 'pc-mountain', name: '높은 산 (청옥산, 장암산 등)', type: 'natural', emoji: '⛰️', image: '', reason: '산은 자연 그대로의 땅의 생김새예요.' },
      { id: 'pc-river', name: '평창강', type: 'natural', emoji: '🏞️', image: '', reason: '강은 자연이 만든 물길이에요.' },
      { id: 'pc-cool', name: '여름에도 시원한 날씨', type: 'natural', emoji: '🌡️', image: '', reason: '날씨와 기온도 자연환경이에요.' },
      { id: 'pc-snow', name: '겨울에 많이 오는 눈', type: 'natural', emoji: '❄️', image: '', reason: '눈은 날씨예요. 날씨도 자연환경이에요.' },
      { id: 'pc-wind', name: '세게 부는 바람', type: 'natural', emoji: '🍃', image: '', reason: '바람도 날씨예요. 자연환경이에요.' },
      { id: 'pc-ski', name: '스키장', type: 'human', emoji: '⛷️', image: '', reason: '스키장은 사람들이 눈 덮인 산에 만든 시설이에요.' },
      { id: 'pc-highland', name: '고랭지 밭', type: 'human', emoji: '🥬', image: '', reason: '고랭지 밭은 사람들이 서늘한 날씨를 이용해 일군 밭이에요.' },
      { id: 'pc-windmill', name: '풍력 발전기', type: 'human', emoji: '🌬️', image: '', reason: '풍력 발전기는 사람들이 바람으로 전기를 만들려고 세웠어요.' },
      { id: 'pc-ranch', name: '목장', type: 'human', emoji: '🐑', image: '', reason: '목장은 사람들이 가축을 기르려고 만든 곳이에요.' },
      { id: 'pc-forest', name: '삼림욕장', type: 'human', emoji: '🌲', image: '', reason: '삼림욕장은 숲에서 쉴 수 있게 사람들이 길과 쉼터를 꾸민 곳이에요.' },
      { id: 'pc-station', name: '기차역', type: 'human', emoji: '🚉', image: '', reason: '기차역은 사람들이 오가려고 만든 시설이에요.' },
      { id: 'pc-bus', name: '버스 터미널', type: 'human', emoji: '🚌', image: '', reason: '버스 터미널은 사람들이 오가려고 만든 시설이에요.' }
    ],
    climate: {
      station: '평창',
      rain: [24, 20, 37, 69, 77, 133, 300, 250, 131, 43, 29, 16],
      tmin: [-11.2, -9.0, -3.6, 2.6, 8.4, 13.6, 18.2, 18.4, 12.4, 4.6, -2.0, -8.6],
      tavg: [-5.6, -3.4, 1.8, 8.6, 14.2, 18.6, 21.6, 21.8, 16.4, 9.6, 3.0, -3.6],
      tmax: [1.2, 3.6, 8.6, 15.6, 20.8, 24.4, 26.4, 27.2, 22.4, 16.4, 9.2, 2.4]
    },
    climateQ: {
      question: '평창군의 7~8월 평균 기온(초록 선)은 부산광역시와 비교하면 어떤가요?',
      tip: '"부산과 겹쳐 보기"를 눌러 두 초록 선을 비교해 봐요.',
      choices: ['부산보다 낮아서 여름에 시원해요', '부산보다 높아서 여름에 더워요', '부산과 똑같아요'],
      answer: '부산보다 낮아서 여름에 시원해요',
      hint: '7월과 8월에서 평창 선이 부산 선보다 위에 있나요, 아래에 있나요?',
      explain: '평창군은 높은 산에 있어서 여름에도 부산보다 기온이 낮고 시원해요.'
    },
    causes: [
      { id: 'c1', natural: '높은 산이 많고 겨울에 눈이 많이 와요.', answer: '스키장', choices: ['스키장', '해수욕장', '항구'] },
      { id: 'c2', natural: '산 위에 바람이 세게 불어요.', answer: '풍력 발전기', choices: ['비닐하우스', '풍력 발전기', '백화점'] },
      { id: 'c3', natural: '여름에도 서늘해요.', answer: '고랭지 밭', choices: ['고랭지 밭', '전시회장', '다리'] },
      { id: 'c4', natural: '높은 곳에 넓은 풀밭이 있어요.', answer: '목장', choices: ['항구', '목장', '아파트 단지'] }
    ],
    featureFrame: '예) 높은 산이 많고 눈이 많이 와서 스키장이 있어요.',
    summary: '높은 산이 많아 스키장과 삼림욕장이 있고, 바람이 세서 풍력 발전기가 있어요. 여름에도 서늘해서 고랭지 밭과 목장이 많아요.'
  },
  {
    id: 'naju', name: '나주시', full: '전라남도 나주시', theme: '넓은 들이 있는',
    order: '두 번째 여행지', emoji: '🌾',
    intro: '나주시에는 넓은 들과 큰 강이 있어요. 창밖으로 끝없이 펼쳐진 들을 살펴봐요.',
    sightTip: '나주시에는 넓은 들과 강이 있어요. 넓은 들에는 무엇이 있을까요?',
    places: [
      { id: 'mountain', name: '산', type: 'natural', x: 120, y: 80,
        reason: '산은 자연이 만든 땅의 생김새예요.', hint: '산을 사람이 쌓아서 만들었을까요?' },
      { id: 'river', name: '영산강', type: 'natural', x: 470, y: 150,
        reason: '영산강은 자연이 만든 큰 강이에요.', hint: '큰 강은 사람이 땅을 파서 만들었을까요?' },
      { id: 'plain', name: '들', type: 'natural', x: 340, y: 400,
        reason: '들은 넓고 평평하게 펼쳐진 땅의 생김새예요. 자연환경이에요.', hint: '넓고 평평한 땅의 생김새는 누가 만들었을까요?' },
      { id: 'paddy', name: '논', type: 'human', x: 560, y: 520,
        reason: '논은 사람들이 벼를 기르려고 들에 만든 곳이에요.', hint: '논에 물을 대고 벼를 심은 것은 누구일까요?' },
      { id: 'greenhouse', name: '비닐하우스', type: 'human', x: 760, y: 390,
        reason: '비닐하우스는 사람들이 채소나 과일을 기르려고 만든 시설이에요.', hint: '하얀 비닐 지붕은 저절로 생겼을까요?' },
      { id: 'city', name: '혁신도시', type: 'human', x: 820, y: 110,
        reason: '광주전남공동혁신도시는 넓은 들에 사람들이 새로 만든 도시예요. 공공기관과 아파트, 편의 시설이 있어요.', hint: '높은 건물이 모인 도시는 누가 만들었을까요?' },
      { id: 'station', name: '나주역', type: 'human', x: 170, y: 290,
        reason: '나주역은 다른 지역으로 오가려고 사람들이 만든 시설이에요.', hint: '기차가 서는 역은 누가 지었을까요?' },
      { id: 'lake', name: '나주호', type: 'human', x: 880, y: 550,
        reason: '나주호는 사람들이 둑을 쌓아 물을 모아 만든 호수예요. 그래서 인문환경이에요.', hint: '호수 끝에 있는 둑은 누가 쌓았을까요?' }
    ],
    cards: [
      { id: 'nj-mountain', name: '산 (별봉산, 가야산 등)', type: 'natural', emoji: '⛰️', image: '', reason: '산은 자연 그대로의 땅의 생김새예요.' },
      { id: 'nj-river', name: '영산강', type: 'natural', emoji: '🏞️', image: '', reason: '강은 자연이 만든 물길이에요.' },
      { id: 'nj-plain', name: '넓은 들 (나주평야)', type: 'natural', emoji: '🌄', image: '', reason: '들은 넓고 평평한 땅의 생김새예요.' },
      { id: 'nj-rain', name: '7~8월에 많이 오는 비', type: 'natural', emoji: '🌧️', image: '', reason: '비는 날씨예요. 날씨도 자연환경이에요.' },
      { id: 'nj-paddy', name: '논', type: 'human', emoji: '🌾', image: '', reason: '논은 사람들이 벼를 기르려고 만든 곳이에요.' },
      { id: 'nj-greenhouse', name: '비닐하우스', type: 'human', emoji: '🏕️', image: '', reason: '비닐하우스는 사람들이 작물을 기르려고 만든 시설이에요.' },
      { id: 'nj-lake', name: '나주호', type: 'human', emoji: '💧', image: '', reason: '나주호는 사람들이 둑을 쌓아 만든 호수예요.' },
      { id: 'nj-park', name: '빛가람 호수공원', type: 'human', emoji: '⛲', image: '', reason: '호수공원은 사람들이 쉬려고 꾸민 곳이에요.' },
      { id: 'nj-tower', name: '전망대', type: 'human', emoji: '🗼', image: '', reason: '전망대는 사람들이 멀리 보려고 지은 시설이에요.' },
      { id: 'nj-station', name: '나주역', type: 'human', emoji: '🚉', image: '', reason: '나주역은 사람들이 오가려고 만든 시설이에요.' },
      { id: 'nj-kepco', name: '한국전력공사', type: 'human', emoji: '🏢', image: '', reason: '공공기관 건물은 사람들이 지었어요.' }
    ],
    climate: {
      station: '나주',
      rain: [30, 40, 62, 88, 105, 160, 277, 266, 141, 62, 45, 32],
      tmin: [-3.8, -2.6, 1.2, 6.4, 12.4, 17.8, 22.2, 22.4, 17.4, 9.4, 3.4, -1.8],
      tavg: [0.8, 2.6, 7.2, 12.9, 18.3, 22.6, 26.0, 26.5, 22.0, 15.4, 8.9, 2.6],
      tmax: [6.6, 9.0, 14.0, 20.0, 25.2, 28.4, 30.4, 31.4, 28.0, 22.6, 15.6, 9.0]
    },
    climateQ: {
      question: '나주시에서 강수량(파란 막대)이 가장 많은 때는 언제인가요?',
      tip: '막대가 가장 높은 달을 찾아봐요.',
      choices: ['1~2월', '7~8월', '11~12월'],
      answer: '7~8월',
      hint: '가장 높은 파란 막대 아래에 적힌 숫자는 몇 월인가요?',
      explain: '나주시는 7~8월에 비가 가장 많이 와요. 큰 강과 넓은 들이 있어 벼농사를 짓기 좋아요.'
    },
    causes: [
      { id: 'c1', natural: '넓은 들과 큰 강이 있어요.', answer: '논 (쌀농사)', choices: ['스키장', '논 (쌀농사)', '항구'] },
      { id: 'c2', natural: '넓고 평평한 땅이 있어요.', answer: '새로 만든 도시 (혁신도시)', choices: ['새로 만든 도시 (혁신도시)', '풍력 발전기', '해수욕장'] },
      { id: 'c3', natural: '들이 넓게 펼쳐져 있어요.', answer: '비닐하우스', choices: ['목장', '다리', '비닐하우스'] }
    ],
    featureFrame: '예) 넓은 들과 큰 강이 있어서 논이 많아요.',
    summary: '넓은 들과 영산강이 있어 논과 비닐하우스가 많아요. 넓은 땅에 새로운 도시(혁신도시)를 만들어 공공기관과 편의 시설이 있어요.'
  },
  {
    id: 'busan', name: '부산광역시', full: '부산광역시', theme: '바다와 접한',
    order: '마지막 여행지', emoji: '🌊',
    intro: '부산광역시는 바다와 접해 있어요. 바다 가까이에 무엇이 있는지 찾아봐요.',
    sightTip: '부산광역시는 바다에 접해 있어요. 바다 덕분에 어떤 시설이 생겼을까요?',
    places: [
      { id: 'mountain', name: '산', type: 'natural', x: 480, y: 60,
        reason: '황령산 같은 산은 자연이 만든 땅의 생김새예요.', hint: '산을 사람이 쌓아서 만들었을까요?' },
      { id: 'sea', name: '바다', type: 'natural', x: 470, y: 570,
        reason: '바다는 자연 그대로의 환경이에요.', hint: '바다를 사람이 만들었을까요?' },
      { id: 'port', name: '항구', type: 'human', x: 150, y: 430,
        reason: '항구는 배가 드나들 수 있게 사람들이 만든 시설이에요.', hint: '배가 서는 곳과 큰 기중기는 누가 만들었을까요?' },
      { id: 'bridge', name: '다리', type: 'human', x: 500, y: 405,
        reason: '광안대교는 바다 위를 건너려고 사람들이 만든 다리예요.', hint: '바다 위의 다리는 누가 놓았을까요?' },
      { id: 'beach', name: '해수욕장', type: 'human', x: 830, y: 470,
        reason: '해수욕장은 모래사장에 사람들이 놀고 쉴 수 있게 시설을 꾸민 곳이에요.', hint: '파라솔과 탈의실, 안전 요원 시설은 누가 마련했을까요?' },
      { id: 'expo', name: '전시회장', type: 'human', x: 830, y: 190,
        reason: '전시회장(벡스코)은 행사를 열려고 사람들이 지은 건물이에요.', hint: '커다란 건물은 누가 지었을까요?' },
      { id: 'dept', name: '백화점', type: 'human', x: 640, y: 270,
        reason: '백화점은 물건을 사고팔려고 사람들이 지은 편의 시설이에요.', hint: '가게가 모인 건물은 누가 지었을까요?' },
      { id: 'apt', name: '아파트', type: 'human', x: 340, y: 250,
        reason: '아파트는 사람들이 살려고 지은 건물이에요.', hint: '높은 아파트는 누가 지었을까요?' },
      { id: 'station', name: '부산역', type: 'human', x: 130, y: 200,
        reason: '부산역은 다른 지역으로 오가려고 사람들이 만든 시설이에요.', hint: '기차가 서는 역은 누가 지었을까요?' }
    ],
    cards: [
      { id: 'bs-mountain', name: '산 (황령산 등)', type: 'natural', emoji: '⛰️', image: '', reason: '산은 자연 그대로의 땅의 생김새예요.' },
      { id: 'bs-sea', name: '바다 (남해, 동해)', type: 'natural', emoji: '🌊', image: '', reason: '바다는 자연 그대로의 환경이에요.' },
      { id: 'bs-warm', name: '겨울에도 영하로 잘 내려가지 않는 기온', type: 'natural', emoji: '🌡️', image: '', reason: '기온은 날씨예요. 날씨도 자연환경이에요.' },
      { id: 'bs-nosnow', name: '잘 내리지 않는 눈', type: 'natural', emoji: '☃️', image: '', reason: '눈은 날씨예요. 날씨도 자연환경이에요.' },
      { id: 'bs-beach', name: '해수욕장', type: 'human', emoji: '🏖️', image: '', reason: '해수욕장은 사람들이 놀 수 있게 꾸민 곳이에요.' },
      { id: 'bs-port', name: '항구', type: 'human', emoji: '⚓', image: '', reason: '항구는 사람들이 배가 드나들게 만든 시설이에요.' },
      { id: 'bs-station', name: '부산역', type: 'human', emoji: '🚉', image: '', reason: '부산역은 사람들이 오가려고 만든 시설이에요.' },
      { id: 'bs-bridge', name: '다리 (광안대교)', type: 'human', emoji: '🌉', image: '', reason: '다리는 사람들이 바다를 건너려고 만들었어요.' },
      { id: 'bs-dept', name: '백화점', type: 'human', emoji: '🛍️', image: '', reason: '백화점은 사람들이 지은 편의 시설이에요.' },
      { id: 'bs-expo', name: '전시회장', type: 'human', emoji: '🏛️', image: '', reason: '전시회장은 사람들이 행사를 열려고 지은 건물이에요.' },
      { id: 'bs-apt', name: '아파트', type: 'human', emoji: '🏢', image: '', reason: '아파트는 사람들이 살려고 지은 건물이에요.' }
    ],
    climate: {
      station: '부산',
      rain: [34, 50, 88, 143, 156, 190, 326, 265, 160, 82, 51, 34],
      tmin: [0.2, 1.6, 5.4, 10.0, 14.6, 18.6, 22.2, 23.8, 20.0, 14.6, 8.0, 2.0],
      tavg: [3.8, 5.4, 9.2, 13.8, 17.9, 21.0, 24.4, 26.0, 22.6, 18.0, 12.0, 6.0],
      tmax: [8.4, 10.4, 14.0, 18.2, 22.0, 24.8, 27.6, 29.6, 26.4, 22.6, 16.4, 10.6]
    },
    climateQ: {
      question: '부산광역시의 1월과 12월 최저 기온(파란 선)은 0℃보다 낮게 내려가나요?',
      tip: '0℃ 가로선과 1월, 12월의 파란 점을 비교해 봐요.',
      choices: ['0℃보다 아래로 많이 내려가요', '0℃ 아래로 내려가지 않아요'],
      answer: '0℃ 아래로 내려가지 않아요',
      hint: '1월의 파란 점이 0℃ 선보다 위에 있나요, 아래에 있나요?',
      explain: '부산광역시는 바다 가까이에 있어 겨울에도 기온이 영하로 잘 내려가지 않아요.'
    },
    causes: [
      { id: 'c1', natural: '바다와 접해 있어 배가 오가기 좋아요.', answer: '항구', choices: ['고랭지 밭', '항구', '목장'] },
      { id: 'c2', natural: '바닷가에 넓은 모래사장이 있어요.', answer: '해수욕장', choices: ['해수욕장', '스키장', '논'] },
      { id: 'c3', natural: '바다 건너편으로 가야 해요.', answer: '다리 (광안대교)', choices: ['비닐하우스', '풍력 발전기', '다리 (광안대교)'] }
    ],
    featureFrame: '예) 바다와 접해 있어서 항구와 해수욕장이 있어요.',
    summary: '바다와 접해 있어 해수욕장, 다리, 항구가 있어요. 백화점, 전시회장 같은 편의 시설과 아파트가 많고, 겨울에도 영하로 잘 내려가지 않아 눈이 잘 오지 않아요.'
  }
];

/* 부산광역시 눈 온 날 수 (교사 PPT의 기상자료개방포털 자료, 2020~2024년) */
window.SNOW = {
  years: [2020, 2021, 2022, 2023, 2024],
  busan: [1, 2, 2, 3, 0],
  seoul: [21, 24, 31, 25, 31]
};

/* 부산과 태안 비교: where = busan | taean | both */
window.COASTS = [
  { id: 'k1', text: '바다와 접해 있어요.', where: 'both', explain: '두 지역 모두 바다와 접해 있어요.' },
  { id: 'k2', text: '높은 아파트와 건물이 많아요.', where: 'busan', explain: '부산 바닷가에는 높은 건물이 많아요.' },
  { id: 'k3', text: '바닷물이 빠지면 넓은 갯벌이 드러나요.', where: 'taean', explain: '태안 바닷가에는 넓은 갯벌이 펼쳐져 있어요.' },
  { id: 'k4', text: '큰 배가 드나드는 커다란 항구가 있어요.', where: 'busan', explain: '부산항에는 큰 배와 기중기가 많아요.' },
  { id: 'k5', text: '작은 고깃배가 쉬어 가는 항구와 소나무 숲이 있어요.', where: 'taean', explain: '태안에는 작은 항구와 바닷가 숲이 있어요.' },
  { id: 'k6', text: '모래사장이 있는 해수욕장이 있어요.', where: 'both', explain: '두 지역 모두 해수욕장이 있어요.' }
];
if (typeof module !== 'undefined') module.exports = { REGIONS: window.REGIONS, SNOW: window.SNOW, COASTS: window.COASTS };
