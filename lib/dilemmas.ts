export type Choice = 0 | 1
type Pair = readonly [string, string]

type Dilemma = {
  theme: string
  art: string
  credit?: string
  question: string
  options: Pair
  followups: Pair
  reflection: string
}

// Keep the same two options when the circumstances change. Only the
// follow-up depends on the first answer, never a score or personality label.
export const DILEMMAS: readonly Dilemma[] = [
  {
    theme: '진실과 배려',
    art: 'aristotle-scene-v2',
    question: '연인의 마음이 변했다면,\n바로 알고 싶나요?',
    options: ['지금 바로 듣고 싶어요', '조금 뒤에 듣고 싶어요'],
    followups: [
      '내일 아침에 일 년간 준비한 면접이 있다면, 언제 듣고 싶나요?',
      '내일 둘이 살 집의 계약금을 내야 한다면, 언제 듣고 싶나요?',
    ],
    reflection: '진실을 말할 의무와 때를 고를 배려는 어디서 갈라질까요? 입장이 바뀌어도 같은 때를 고를지 생각해 보세요.',
  },
  {
    theme: '우정과 공정함',
    art: 'academy-scene-v1',
    question: '막차를 기다리는 내게 친구가\n줄에 끼워 달라고 한다면?',
    options: ['내 앞에 세워 줘요', '맨 뒤로 가라고 해요'],
    followups: [
      '친구를 받아 주면 맨 끝 한 명은 막차를 못 타요. 어떻게 할까요?',
      '친구가 모두를 위해 물을 사 오느라 잠깐 자리를 비웠다면요?',
    ],
    reflection: '먼저 온 순서도, 서로를 위해 들인 수고도 공정함의 기준이 될 수 있어요. 줄 끝에 선 사람에게는 어떻게 설명할까요?',
  },
  {
    theme: '기억과 나',
    art: 'descartes-scene-v2',
    question: '가장 아픈 기억 하나를\n지울 수 있다면요?',
    options: ['그 기억을 지워요', '그대로 간직해요'],
    followups: [
      '그날 내 곁을 지켜 준 사람에 대한 기억도 함께 사라진다면요?',
      '사건과 배운 점은 남고, 매번 되살아나는 아픔만 지울 수 있다면요?',
    ],
    reflection: '기억을 간직하는 일과 아픔을 견디는 일은 같을까요? 과거의 무엇이 지금의 나를 만들었는지 떠올려 보세요.',
  },
  {
    theme: '명예와 선의',
    art: 'plato-scene-v1',
    question: '큰돈을 기부한다면\n이름을 밝힐 건가요?',
    options: ['이름을 공개해요', '익명으로 남아요'],
    followups: [
      '이름을 밝히면 도움을 받는 친구의 사정까지 알려질 수 있다면요?',
      '이름을 밝히면 다른 두 사람도 같은 금액을 기부하겠다고 한다면요?',
    ],
    reflection: '좋은 일의 가치는 마음먹은 이유에 있을까요, 실제로 달라진 결과에 있을까요? 두 가지가 어긋나는 순간이 있어요.',
  },
  {
    theme: '자유와 안정',
    art: 'friedrich-wanderer-pd',
    credit: '프리드리히, 〈안개 바다 위의 방랑자〉 일부 · 공개 저작물',
    question: '월급이 절반으로 줄어도\n좋아하는 일을 할까요?',
    options: ['좋아하는 일로 옮겨요', '지금 일에 남아요'],
    followups: [
      '당분간 가족의 생활비까지 혼자 책임져야 한다면요?',
      '일 년 뒤에 같은 조건으로 지금 회사에 돌아올 수 있다면요?',
    ],
    reflection: '하고 싶은 일의 매력과 감당할 수 있는 위험은 별개예요. 선택할 자유를 넓히려면 어떤 조건이 필요할까요?',
  },
  {
    theme: '약속과 책임',
    art: 'theseus-ship-pd',
    credit: '워터하우스, 〈율리시스와 세이렌〉 일부 · 공개 저작물',
    question: '여행을 떠나는 날에 친구가\n이사를 도와 달라고 한다면?',
    options: ['여행을 미루고 도와줘요', '예정대로 떠나요'],
    followups: [
      '함께 떠날 사람에게도 이번이 몇 년 만에 얻은 휴가라면요?',
      '내가 먼저 이사를 돕기로 한 걸 깜빡하고 여행을 잡았다면요?',
    ],
    reflection: '누군가를 돕고 싶은 마음과 이미 한 약속은 나를 서로 다른 방향으로 이끌어요. 어느 쪽에 먼저 이유를 설명하고 싶나요?',
  },
  {
    theme: '행복과 현실',
    art: 'plato-scene-v2',
    question: '원하는 삶을 꿈속에서\n평생 살 수 있다면요?',
    options: ['꿈속의 삶을 택해요', '현실에서 살아가요'],
    followups: [
      '꿈에서 만나는 사람들은 내가 한 일을 전혀 기억하지 못한다면요?',
      '소중한 사람도 동의해서 같은 꿈을 함께 살아갈 수 있다면요?',
    ],
    reflection: '행복을 느끼는 것만으로 충분할까요? 그 행복이 실제로 누군가와 나눈 시간이어야 하는지도 생각해 보세요.',
  },
]
