if (typeof window === 'undefined') global.window = global;
/*
 * 1단계 '지난 시간 떠올리기' 확인 문제
 * answer: natural(자연환경) | human(인문환경)
 */
window.REVIEW = [
  { id: 'r1', name: '산', emoji: '⛰️', answer: 'natural', explain: '산은 자연 그대로의 환경이에요.' },
  { id: 'r2', name: '아파트', emoji: '🏢', answer: 'human', explain: '아파트는 사람들이 살려고 지은 환경이에요.' },
  { id: 'r3', name: '비와 바람', emoji: '🌧️', answer: 'natural', explain: '비와 바람 같은 날씨도 자연환경이에요.' },
  { id: 'r4', name: '논', emoji: '🌾', answer: 'human', explain: '논은 사람들이 벼를 기르려고 만든 인문환경이에요.' }
];

/*
 * 6단계 '내용 정리' 빈칸. answer는 words 중 하나와 글자까지 똑같아야 합니다.
 */
window.BLANKS = {
  words: ['고랭지', '들', '바다', '항구', '사막', '공항'],
  items: [
    { id: 'b1', scene: 'mountain', title: '높은 산이 있는 지역',
      before: '풍력 발전기, 소나 양을 기르는 목장, 여름에도 서늘한 기후를 이용해 농사짓는 (', after: ') 밭을 볼 수 있어요.',
      answer: '고랭지', hint: '높고 서늘한 땅을 뜻하는 말이에요. 평창군에서 배추를 기르던 밭이에요.' },
    { id: 'b2', scene: 'plain', title: '',
      before: '넓은 (', after: ')이/가 있는 지역: 논이 넓게 펼쳐져 있어 농사를 짓고, 넓은 평야에 아파트와 건물 등을 지어요.',
      answer: '들', hint: '나주시처럼 넓고 평평한 땅을 무엇이라고 했나요?' },
    { id: 'b3', scene: 'sea', title: '',
      before: '(', after: ')과/와 접한 지역: 넓은 모래사장과 배가 오가는 모습을 볼 수 있어요.',
      answer: '바다', hint: '부산광역시는 무엇과 접해 있었나요?' },
    { id: 'b4', scene: 'sea', title: '',
      before: '배가 오고 가는 (', after: '), 물고기를 잡는 모습 등을 볼 수 있어요.',
      answer: '항구', hint: '배가 드나들 수 있게 만든 곳을 무엇이라고 할까요?' }
  ]
};

/*
 * 6단계 정리 퀴즈 문제 모음. 이 중에서 config.js의 quizCount만큼 골라 냅니다.
 * answer는 choices 중 하나와 글자까지 똑같아야 합니다.
 */
window.QUIZ = [
  { id: 'q1', question: '스키장, 풍력 발전기, 고랭지 밭이 있는 곳은 어디일까요?', choices: ['평창군', '나주시', '부산광역시'], answer: '평창군',
    explain: '평창군은 높은 산이 많아 스키장, 풍력 발전기, 고랭지 밭이 있어요.' },
  { id: 'q2', question: '넓은 들에 논과 비닐하우스가 많고, 새로 만든 혁신도시가 있는 곳은 어디일까요?', choices: ['평창군', '나주시', '부산광역시'], answer: '나주시',
    explain: '나주시는 넓은 들과 영산강이 있어 논이 많고, 넓은 땅에 혁신도시를 만들었어요.' },
  { id: 'q3', question: '항구, 해수욕장, 바다 위의 큰 다리가 있는 곳은 어디일까요?', choices: ['평창군', '나주시', '부산광역시'], answer: '부산광역시',
    explain: '부산광역시는 바다와 접해 있어 항구와 해수욕장, 다리가 있어요.' },
  { id: 'q4', question: '여름에도 시원해서 배추나 감자 농사를 짓는 곳은 어디일까요?', choices: ['평창군', '나주시', '부산광역시'], answer: '평창군',
    explain: '평창군은 높은 산에 있어 여름에도 서늘해요. 그래서 고랭지 밭이 있어요.' },
  { id: 'q5', question: '겨울에도 기온이 영하로 잘 내려가지 않고 눈이 잘 오지 않는 곳은 어디일까요?', choices: ['평창군', '나주시', '부산광역시'], answer: '부산광역시',
    explain: '부산광역시는 겨울에도 따뜻한 편이라 눈 온 날이 일 년에 몇 번 안 돼요.' },
  { id: 'q6', question: '스키장은 자연환경일까요, 인문환경일까요?', choices: ['자연환경', '인문환경'], answer: '인문환경',
    explain: '스키장은 사람들이 눈 덮인 산에 만든 시설이라 인문환경이에요.' },
  { id: 'q7', question: '영산강은 자연환경일까요, 인문환경일까요?', choices: ['자연환경', '인문환경'], answer: '자연환경',
    explain: '영산강은 자연이 만든 강이라 자연환경이에요.' },
  { id: 'q8', question: '"겨울에 눈이 많이 와요."는 어떤 환경일까요?', choices: ['자연환경', '인문환경'], answer: '자연환경',
    explain: '눈, 비, 바람, 기온 같은 날씨도 자연환경이에요.' },
  { id: 'q9', question: '바람이 세게 부는 산 위에 사람들이 세운 것은 무엇일까요?', choices: ['풍력 발전기', '비닐하우스', '해수욕장'], answer: '풍력 발전기',
    explain: '풍력 발전기는 바람으로 전기를 만들어요. 바람이 센 곳에 세워요.' },
  { id: 'q10', question: '평창군에 스키장이 생긴 까닭으로 알맞은 것은 무엇일까요?', choices: ['높은 산이 많고 눈이 많이 와서', '바다와 접해 있어서', '넓은 들이 펼쳐져 있어서'], answer: '높은 산이 많고 눈이 많이 와서',
    explain: '인문환경은 자연환경의 영향을 받아요. 높은 산과 많은 눈 덕분에 스키장이 생겼어요.' },
  { id: 'q11', question: '부산과 태안은 모두 바다와 접해 있어요. 두 지역의 환경은 어떨까요?', choices: ['모두 똑같아요', '다르게 나타나기도 해요'], answer: '다르게 나타나기도 해요',
    explain: '똑같이 바다에 접해 있어도 부산에는 높은 건물과 큰 항구가, 태안에는 넓은 갯벌이 있어요.' },
  { id: 'q12', question: '나주호는 사람들이 둑을 쌓아 만든 호수예요. 어떤 환경일까요?', choices: ['자연환경', '인문환경'], answer: '인문환경',
    explain: '사람이 둑을 쌓아 만든 호수는 인문환경이에요.' }
];
if (typeof module !== 'undefined') module.exports = { REVIEW: window.REVIEW, BLANKS: window.BLANKS, QUIZ: window.QUIZ };
