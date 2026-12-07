if (typeof window === 'undefined') global.window = global;
/* 교사 설정: 값을 바꾸고 저장한 뒤 브라우저를 새로고침하세요. */
window.CONFIG = {
  // 학습 기록을 저장하는 이름입니다. 바꾸면 학생 기록이 처음부터 시작됩니다.
  storageKey: 'social4-2-3-34-regions-v1',

  // 우리 지역 이름입니다. 평창군·나주시와 비교할 때 이 이름으로 묻습니다.
  homeName: '부산광역시',

  // 카드 나누기에서 맞게 놓아야 하는 카드 수입니다. 0이면 그 지역 카드를 모두 놓아야 합니다.
  cardPassCount: 0,

  // 쓰기 칸(특징, 비교, 여행 계획)에 적어야 하는 가장 적은 글자 수입니다.
  minWriteLength: 5,

  // 정리 퀴즈 문항 수입니다.
  quizCount: 8,

  // 지역 영상 주소입니다. 비워 두면 '영상 보기' 단추가 보이지 않습니다.
  // 예) pyeongchang: 'https://www.youtube.com/watch?v=...'
  videos: {
    pyeongchang: '',
    naju: '',
    busan: ''
  },

  // 학생이 참고할 누리집 주소입니다. 수업 전에 열리는지 확인해 주세요.
  links: {
    kma: 'https://data.kma.go.kr/',
    pyeongchang: 'https://tour.pc.go.kr',
    naju: 'https://www.naju.go.kr/tour',
    busan: 'https://www.busan.go.kr/index'
  }
};
if (typeof module !== 'undefined') module.exports = window.CONFIG;
