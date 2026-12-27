import { art, type Artwork } from './dilemma-art'

type Detail = {
  name: string
  x: number
  y: number
  observation: string
  question: string
}

export type GalleryWork = {
  slug: string
  image: Artwork
  year: string
  width: number
  height: number
  exhibition: { title: string; line: string; question: string }
  details: [Detail, Detail, Detail]
}

// Coordinates are percentages of the uncropped painting, not the viewport.
export const gallery: GalleryWork[] = [
  {
    slug: 'night', image: art.night, year: '1889', width: 1231, height: 972,
    exhibition: {
      title: '잠들지 않는 마음',
      line: '마을이 잠든 뒤에야 하늘은 마음껏 소용돌이친다.',
      question: '밤이 깊을수록 또렷해지는 생각은 무엇인가요?',
    },
    details: [
      { name: '소용돌이', x: 49, y: 31, observation: '붓질이 한곳을 맴돌다 오른쪽으로 길게 뻗어요.', question: '자꾸 되돌아오는 생각이 있다면, 그 생각은 어디까지 이어질까요?' },
      { name: '불 켜진 마을', x: 67, y: 86, observation: '크게 일렁이는 하늘 아래, 작은 창마다 노란 불빛이 남아 있어요.', question: '마음이 어수선한 저녁에도 돌아가고 싶은 곳은 어디인가요?' },
      { name: '사이프러스', x: 22, y: 57, observation: '어두운 나무 한 그루가 마을과 별 사이를 가로질러요.', question: '혼자 있고 싶을 때도 누군가와 이어져 있다고 느끼는 순간이 있나요?' },
    ],
  },
  {
    slug: 'sunrise', image: art.sunrise, year: '1872', width: 1280, height: 993,
    exhibition: {
      title: '아직 이름 없는 아침',
      line: '안개가 걷히기 전에 작은 배 한 척이 먼저 나아간다.',
      question: '확신이 없어도 시작하고 싶은 일이 있나요?',
    },
    details: [
      { name: '붉은 해', x: 61, y: 31, observation: '흐릿한 항구에서 해의 윤곽만 유난히 또렷해요.', question: '앞날이 잘 보이지 않는 지금도 확실히 아는 한 가지는 뭔가요?' },
      { name: '작은 배', x: 48, y: 72, observation: '가장 가까운 배도 어디로 향하는지는 선명하지 않아요.', question: '목적지가 정해지기 전에 먼저 출발해도 괜찮을까요?' },
      { name: '먼 항구', x: 22, y: 38, observation: '돛대와 굴뚝이 안개 속에서 서로 닮아 보여요.', question: '조금 더 기다리면 다르게 보일 것 같은 일이 있나요?' },
    ],
  },
  {
    slug: 'wanderer', image: art.wanderer, year: '1818년경', width: 1280, height: 1639,
    exhibition: {
      title: '멀리 보기 위해 멈춘 곳',
      line: '한참 걸어온 사람이 바위 끝에 두 발을 붙이고 선다.',
      question: '잠시 멈추면 무엇이 더 잘 보일까요?',
    },
    details: [
      { name: '뒷모습', x: 50, y: 46, observation: '산 위에 선 사람은 보이지만, 그 얼굴은 보이지 않아요.', question: '내가 부러워하는 사람의 삶에서 아직 보지 못한 부분은 뭘까요?' },
      { name: '안개', x: 78, y: 63, observation: '봉우리 사이의 길은 안개에 잠겨 있어요.', question: '모르는 채로 남겨두어도 되는 일이 하나 있다면요?' },
      { name: '바위', x: 34, y: 76, observation: '멀리 펼쳐진 풍경 앞에서 발밑의 바위만 짙고 단단해요.', question: '멀리 가고 싶을수록 곁에 두고 싶은 것은 무엇인가요?' },
    ],
  },
  {
    slug: 'kiss', image: art.kiss, year: '1907–1908', width: 1280, height: 1284,
    exhibition: {
      title: '두 사람만의 온도',
      line: '서로 다른 무늬가 한 사람의 품 안에서 만난다.',
      question: '오늘 누구의 곁에 조금 더 머물고 싶나요?',
    },
    details: [
      { name: '감은 눈', x: 59, y: 15, observation: '두 얼굴이 맞닿은 곳에 눈을 감은 옆얼굴이 보여요.', question: '가까운 사람의 마음을 이미 안다고 생각해 묻지 않은 말이 있나요?' },
      { name: '옷의 무늬', x: 39, y: 42, observation: '같은 금빛 안에 각진 네모와 둥근 꽃무늬가 나란히 있어요.', question: '사랑하는 사람과 달라서 오히려 좋은 점은 무엇인가요?' },
      { name: '꽃밭 끝', x: 77, y: 79, observation: '꽃으로 가득한 땅은 두 사람의 발끝에서 뚝 끊겨요.', question: '둘이 함께일 때도 나만의 공간으로 남기고 싶은 건 뭔가요?' },
    ],
  },
  {
    slug: 'hay', image: art.hay, year: '1821', width: 1280, height: 890,
    exhibition: {
      title: '느리게 건너는 하루',
      line: '마차 바퀴가 물에 잠긴 동안 구름은 제 갈 길을 간다.',
      question: '내 속도로 보내는 하루는 어떤 모습인가요?',
    },
    details: [
      { name: '물가의 집', x: 15, y: 55, observation: '큰 나무 밑으로 붉은 지붕과 작은 창문이 보여요.', question: '좋은 집을 떠올릴 때 건물보다 먼저 생각나는 장면이 있나요?' },
      { name: '마차', x: 60, y: 76, observation: '마차 바퀴가 물에 잠겨 있어요. 잠깐 멈춘 걸까요, 건너는 중일까요?', question: '지금 쉬고 있는 시간도 앞으로 가는 과정일 수 있을까요?' },
      { name: '구름', x: 77, y: 23, observation: '흰 구름 가장자리에 어두운 그늘이 번져 있어요.', question: '계획대로 되지 않은 하루에 뜻밖에 좋았던 순간은 언제였나요?' },
    ],
  },
  {
    slug: 'ship', image: art.ship, year: '1891', width: 1296, height: 641,
    exhibition: {
      title: '마음을 당기는 노래',
      line: '노랫소리가 배를 에워싸도 노는 계속 물을 가른다.',
      question: '다른 목소리들 사이에서 어떤 소리에 귀를 기울일까요?',
    },
    details: [
      { name: '돛대', x: 66, y: 46, observation: '율리시스는 노래를 듣되 따라가지 않도록 몸을 묶어 두었어요.', question: '미리 정해 둔 제약이 오히려 나를 자유롭게 해 준 적 있나요?' },
      { name: '세이렌', x: 31, y: 31, observation: '날개를 펼친 세이렌들이 배 가까이까지 내려왔어요.', question: '위험을 알면서도 꼭 한 번 경험해 보고 싶은 것이 있나요?' },
      { name: '노 젓는 사람', x: 43, y: 73, observation: '돛대 아래에서는 선원들이 배를 앞으로 움직이고 있어요.', question: '내가 모험을 하는 동안 누가 대신 수고하고 있나요?' },
    ],
  },
  {
    slug: 'temeraire', image: art.temeraire, year: '1839', width: 1280, height: 951,
    exhibition: {
      title: '저녁에 남은 빛',
      line: '큰 배가 물러나는 자리로 노을이 천천히 번진다.',
      question: '끝이 난 뒤에도 간직하고 싶은 것은 무엇인가요?',
    },
    details: [
      { name: '큰 범선', x: 22, y: 46, observation: '거대한 선체가 하늘과 비슷한 빛으로 희미해져요.', question: '예전만큼 잘하지 못해도 여전히 나답다고 느끼는 일이 있나요?' },
      { name: '증기선', x: 38, y: 71, observation: '큰 배의 마지막 항해를 앞에서 이끄는 건 훨씬 작은 배예요.', question: '도움을 받는 일이 누군가를 돕는 것보다 어려웠던 적이 있나요?' },
      { name: '저무는 해', x: 78, y: 67, observation: '배가 지나간 뒤에도 남을 빛이 수면에 길게 번져요.', question: '어떤 일이 끝나더라도 오래 남았으면 하는 것은 무엇인가요?' },
    ],
  },
]

export function galleryPath(work: GalleryWork) {
  return `/gallery/${work.slug}`
}
