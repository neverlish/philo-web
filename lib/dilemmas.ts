import { art, type Artwork } from './dilemma-art'

export type Choice = 0 | 1
type Pair = readonly [string, string]

type Dilemma = {
  slug: string
  theme: string
  art: Artwork
  followupArt: Artwork
  question: string
  options: Pair
  followups: Pair
  reflection: string
  // First answer chooses the row, second answer chooses the column.
  insights: readonly [Pair, Pair]
  conversation: string
}

// Keep the same two options when the circumstances change. Only the
// follow-up depends on the first answer, never a score or personality label.
export const DILEMMAS: readonly Dilemma[] = [
  {
    slug: 'truth', theme: '진실과 배려',
    art: art.kiss,
    followupArt: art.table,
    question: '연인의 마음이 떠났다면,\n지금 알고 싶나요?',
    options: ['지금 바로 듣고 싶어요', '조금 뒤에 듣고 싶어요'],
    followups: [
      '내일 아침에 일 년간 준비한 면접이 있다면, 언제 듣고 싶나요?',
      '내일 둘이 살 집의 계약금을 내야 한다면, 언제 듣고 싶나요?',
    ],
    reflection: '진실을 말할 의무와 때를 고를 배려는 어디서 갈라질까요? 입장이 바뀌어도 같은 때를 고를지 생각해 보세요.',
    insights: [
      ['중요한 면접을 앞두고도 진실을 바로 듣는 쪽을 택했어요.', '바로 듣고 싶던 소식도 면접 전날만큼은 미루고 싶었어요.'],
      ['함께 살 집에 돈을 걸어야 하자, 기다리기보다 지금 알기를 택했어요.', '계약금이 걸려 있어도 마음을 들을 시간을 더 두었어요.'],
    ],
    conversation: '내가 힘든 얘기를 꺼내야 할 때, 너는 언제 듣고 싶어?',
  },
  {
    slug: 'fairness', theme: '우정과 공정함',
    art: art.friends,
    followupArt: art.distance,
    question: '막차를 기다리는 내게 친구가\n줄에 끼워 달라고 한다면?',
    options: ['내 앞에 세워 줘요', '맨 뒤로 가라고 해요'],
    followups: [
      '친구를 받아 주면 맨 끝 한 명은 막차를 못 타요. 어떻게 할까요?',
      '친구가 모두를 위해 물을 사 오느라 잠깐 자리를 비웠다면요?',
    ],
    reflection: '먼저 온 순서도, 서로를 위해 들인 수고도 공정함의 기준이 될 수 있어요. 줄 끝에 선 사람에게는 어떻게 설명할까요?',
    insights: [
      ['줄 끝의 누군가가 못 타더라도 친구에게 자리를 내줬어요.', '누군가 막차를 놓치게 되자 친구에게도 순서를 지켜 달라고 했어요.'],
      ['모두를 위해 자리를 비운 친구라면 원래 순서를 인정했어요.', '친구가 모두를 위해 다녀왔어도 다시 줄을 서는 편을 택했어요.'],
    ],
    conversation: '만약 우리 둘이 줄 맨 끝에 있었다면, 어떤 예외까지 받아들일 수 있을까?',
  },
  {
    slug: 'memory', theme: '기억과 나',
    art: art.sunrise,
    followupArt: art.window,
    question: '가장 아픈 기억 하나를\n지울 수 있다면요?',
    options: ['그 기억을 지워요', '그대로 간직해요'],
    followups: [
      '그날 내 곁을 지켜 준 사람에 대한 기억도 함께 사라진다면요?',
      '사건과 배운 점은 남고, 매번 되살아나는 아픔만 지울 수 있다면요?',
    ],
    reflection: '기억을 간직하는 일과 아픔을 견디는 일은 같을까요? 과거의 무엇이 지금의 나를 만들었는지 떠올려 보세요.',
    insights: [
      ['위로받은 기억도 함께 사라지지만 아픈 날을 지우기로 했어요.', '곁에 있어 준 사람까지 잊게 된다면 아픈 기억도 남기기로 했어요.'],
      ['그날 배운 것을 지킬 수 있게 되자 아픔만은 놓아주기로 했어요.', '배운 점만 남길 수 있어도 아픔까지 온전히 간직하기로 했어요.'],
    ],
    conversation: '힘들었던 날에서 한 장면만 남길 수 있다면 어떤 순간이었으면 좋겠어?',
  },
  {
    slug: 'generosity', theme: '명예와 선의',
    art: art.discussion,
    followupArt: art.cave,
    question: '큰돈을 기부한다면\n이름을 밝힐 건가요?',
    options: ['이름을 공개해요', '익명으로 남아요'],
    followups: [
      '이름을 밝히면 도움을 받는 친구의 사정까지 알려질 수 있다면요?',
      '이름을 밝히면 다른 두 사람도 같은 금액을 기부하겠다고 한다면요?',
    ],
    reflection: '좋은 일의 가치는 마음먹은 이유에 있을까요, 실제로 달라진 결과에 있을까요? 두 가지가 어긋나는 순간이 있어요.',
    insights: [
      ['친구의 사정이 알려질 수도 있지만 이름을 밝히는 쪽을 택했어요.', '친구의 사정이 드러날 수 있자 내 이름을 남기지 않기로 했어요.'],
      ['두 사람이 더 기부할 수 있다면 이름을 공개하기로 했어요.', '기부가 세 배로 늘어날 수 있어도 익명으로 남고 싶었어요.'],
    ],
    conversation: '다른 사람도 따라 하게 하려면 내가 한 좋은 일을 어떻게 알리는 게 좋을까?',
  },
  {
    slug: 'work', theme: '자유와 안정',
    art: art.wanderer,
    followupArt: art.hay,
    question: '월급이 절반으로 줄어도\n좋아하는 일을 할까요?',
    options: ['좋아하는 일로 옮겨요', '지금 일에 남아요'],
    followups: [
      '당분간 가족의 생활비까지 혼자 책임져야 한다면요?',
      '일 년 뒤에 같은 조건으로 지금 회사에 돌아올 수 있다면요?',
    ],
    reflection: '하고 싶은 일의 매력과 감당할 수 있는 위험은 별개예요. 선택할 자유를 넓히려면 어떤 조건이 필요할까요?',
    insights: [
      ['가족의 생활비를 책임지는 상황에서도 좋아하는 일로 옮기고 싶었어요.', '가족의 생활비가 걸리자 이직보다 지금의 수입을 지키기로 했어요.'],
      ['돌아올 자리가 생기자 월급이 줄어도 좋아하는 일을 택했어요.', '돌아올 수 있다는 약속보다 지금의 일자리를 택했어요.'],
    ],
    conversation: '돈 걱정 없이 딱 일 년을 쓸 수 있다면, 무슨 일을 해보고 싶어?',
  },
  {
    slug: 'promise', theme: '약속과 책임',
    art: art.ship,
    followupArt: art.temeraire,
    question: '여행을 떠나는 날에 친구가\n이사를 도와 달라고 한다면?',
    options: ['여행을 미루고 도와줘요', '예정대로 떠나요'],
    followups: [
      '함께 떠날 사람에게도 이번이 몇 년 만에 얻은 휴가라면요?',
      '내가 먼저 이사를 돕기로 한 걸 깜빡하고 여행을 잡았다면요?',
    ],
    reflection: '누군가를 돕고 싶은 마음과 이미 한 약속은 나를 서로 다른 방향으로 이끌어요. 어느 쪽에 먼저 이유를 설명하고 싶나요?',
    insights: [
      ['동행에게도 귀한 휴가였지만 친구의 이사를 먼저 돕기로 했어요.', '함께 떠날 사람의 기다림을 알자 원래 여행 계획을 지키기로 했어요.'],
      ['먼저 한 약속을 떠올리자 여행을 미루고 친구를 돕기로 했어요.', '먼저 한 약속이 떠올라도 여행을 예정대로 떠나기로 했어요.'],
    ],
    conversation: '우리 약속을 미뤄야 할 때, 어떤 말부터 해주면 좋겠어?',
  },
  {
    slug: 'dream', theme: '행복과 현실',
    art: art.night,
    followupArt: art.shadow,
    question: '원하는 삶을 꿈속에서\n평생 살 수 있다면요?',
    options: ['꿈속의 삶을 택해요', '현실에서 살아가요'],
    followups: [
      '꿈에서 만나는 사람들은 내가 한 일을 전혀 기억하지 못한다면요?',
      '소중한 사람도 동의해서 같은 꿈을 함께 살아갈 수 있다면요?',
    ],
    reflection: '행복을 느끼는 것만으로 충분할까요? 그 행복이 실제로 누군가와 나눈 시간이어야 하는지도 생각해 보세요.',
    insights: [
      ['남들이 기억하지 못해도 원하는 삶을 꿈에서 누리고 싶었어요.', '함께한 일을 상대가 기억하지 못한다면 현실로 돌아오고 싶었어요.'],
      ['소중한 사람과 함께할 수 있게 되자 꿈속의 삶을 선택했어요.', '소중한 사람과 같은 꿈을 꿀 수 있어도 현실에 남기로 했어요.'],
    ],
    conversation: '우리가 함께한 시간 중 꿈에서라도 다시 살고 싶은 하루가 있어?',
  },
]

// Keep these out of the versioned seven-question quiz and portrait.
export const SPOTLIGHT = [
  {
    slug: 'love', theme: '사랑의 이름', art: art.kiss, followupArt: art.distance,
    question: '나를 가장 사랑한 사람,\n누군지 확인할 건가요?',
    options: ['이름을 확인할래요', '모르는 채로 둘래요'],
    followups: [
      '내가 가장 사랑한 사람은 아니라는 걸 미리 안다면요?',
      '오늘이 그 사람에게 고맙다고 말할 마지막 기회라면요?',
    ],
    insights: [
      ['내가 사랑한 사람과 다른 이름이어도, 내가 받은 사랑을 알고 싶었어요.', '떠올린 그 이름이 아니라면, 굳이 확인하지 않기로 했어요.'],
      ['이름은 몰라도 괜찮았지만, 고맙다는 말을 전할 기회는 놓치고 싶지 않았어요.', '마지막 기회여도 이름을 열어 보지 않았어요. 대신 지금 떠오르는 사람은 누구인가요?'],
    ],
    conversation: '그 이름을 확인하기 전에, 누구였으면 좋겠다고 생각했어?',
  },
  {
    slug: 'billion', theme: '기억의 값', art: art.night, followupArt: art.sunrise,
    question: '가장 행복한 기억을\n10억 원에 팔겠어요?',
    options: ['기억을 지우고 10억을 받아요', '그 기억을 간직해요'],
    followups: [
      '그날을 함께한 사람도 그 기억을 잃게 된다면요?',
      '그 돈으로 사랑하는 사람의 수술비를 마련할 수 있다면요?',
    ],
    insights: [
      ['둘 다 그날을 잊어도 돈을 택했어요. 함께 만든 기억을 혼자 팔 수 있을까요?', '내 기억은 팔 수 있어도, 함께한 사람의 몫까지 지우지는 않기로 했어요.'],
      ['10억 원만으로는 마음이 움직이지 않았지만, 그 돈으로 누군가를 도울 수 있다면 달랐어요.', '수술비를 마련할 수 있어도 그날을 간직하기로 했어요. 그 기억은 지금도 내게 어떤 힘을 주나요?'],
    ],
    conversation: '우리 둘만 기억하는 일 중에 절대 잊고 싶지 않은 날이 있어?',
  },
  {
    slug: 'ten', theme: '다시 열 살', art: art.hay, followupArt: art.wanderer,
    question: '지금의 기억 그대로\n열 살로 돌아갈까요?',
    options: ['열 살로 돌아갈래요', '지금에 남을래요'],
    followups: [
      '지금 가장 소중한 사람과는 다시 만날 수 없다면요?',
      '그때 딱 하루만 보내고 지금으로 돌아올 수 있다면요?',
    ],
    insights: [
      ['소중한 사람과 다시 만나지 못해도 새로 시작하고 싶었어요. 열 살의 나에게 어떤 선택을 돌려주고 싶나요?', '다시 살 기회보다 지금 곁에 있는 사람과의 시간을 택했어요.'],
      ['인생을 다시 쓰고 싶진 않아도, 하루쯤 돌아가 보고 싶은 순간은 있었어요.', '하루만 다녀올 수 있어도 지금에 남기로 했어요. 오늘의 어떤 순간이 훗날 그리워질까요?'],
    ],
    conversation: '열 살의 너를 딱 한 번 만난다면, 무슨 말을 해 주고 싶어?',
  },
] as const satisfies readonly Omit<Dilemma, 'reflection'>[]

export const QUESTIONS = [...DILEMMAS, ...SPOTLIGHT]
