export type Artwork = {
  src: string
  label: string
  alt: string
  focus: number
}

function painting(id: string, label: string, alt: string, focus = 50): Artwork {
  return { src: `/explorer/${id}-pd.webp`, label, alt, focus }
}

function illustration(id: string, alt: string): Artwork {
  return { src: `/explorer/${id}.webp`, label: '질문을 그린 AI 상상화', alt, focus: 50 }
}

export const art = {
  kiss: painting('klimt-kiss', '클림트, 〈키스〉', '금빛 옷을 두르고 서로를 껴안은 두 사람', 0),
  sunrise: painting('monet-sunrise', '모네, 〈인상, 해돋이〉', '안개 낀 항구에 떠오른 붉은 해와 작은 배', 29),
  hay: painting('constable-hay', '컨스터블, 〈건초 마차〉', '구름 아래 잔잔한 물을 건너는 마차', 69),
  ship: painting('theseus-ship', '워터하우스, 〈율리시스와 세이렌〉', '세이렌에게 둘러싸인 항해자들'),
  wanderer: painting('friedrich-wanderer', '프리드리히, 〈안개 바다 위의 방랑자〉', '바위 위에서 안개 낀 산을 내려다보는 여행자', 49),
  temeraire: painting('turner-temeraire', '터너, 〈전함 테메레르〉', '노을을 등지고 마지막 항해를 하는 배', 57),
  night: painting('vangogh-night', '반 고흐, 〈별이 빛나는 밤〉', '마을 위로 빛나는 별과 소용돌이치는 밤하늘', 30),
  table: illustration('aristotle-scene-v2', '탁자 양편에서 서로를 향한 두 사람의 손'),
  friends: illustration('academy-scene-v1', '나무 그늘에서 나란히 걷는 두 사람'),
  distance: illustration('academy-scene-v2', '멀리 물가를 바라보며 걸어가는 두 사람'),
  window: illustration('descartes-scene-v2', '빈 의자와 탁자에 비치는 창가의 빛'),
  discussion: illustration('aristotle-scene-v1', '나무 아래 모여 대화하는 세 사람'),
  cave: illustration('plato-scene-v1', '불빛과 그림자가 어른거리는 동굴'),
  shadow: illustration('plato-scene-v2', '벽에 드리운 항아리의 커다란 그림자'),
}
