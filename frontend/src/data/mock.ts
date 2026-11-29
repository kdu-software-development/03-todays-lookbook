import { seasonOrder, hairOptions, lipOptions, blushOptions, eyeOptions, curatedOutfits } from './curation.ts'
import type {
  Budget,
  PersonalColor,
  Season,
  StyleReport,
} from "../types/lookbook";

export const seasons: Record<Season, PersonalColor> = {
  spring: {
    season: "spring",
    label: "봄 웜",
    english: "SPRING WARM",
    description:
      "밝고 따뜻한 색으로 생기를 더하는 팔레트. 코럴과 부드러운 그린을 가볍게 조합해 보세요.",
    colors: [
      { name: "피치 코럴", hex: "#EBA18C" },
      { name: "버터 옐로", hex: "#E8D793" },
      { name: "리프 그린", hex: "#9DAE83" },
      { name: "웜 크림", hex: "#EEE4D1" },
      { name: "카멜", hex: "#B28E67" },
    ],
  },
  summer: {
    season: "summer",
    label: "여름 쿨",
    english: "SUMMER COOL",
    description:
      "차분한 블루와 은은한 로즈가 어우러지는 팔레트. 부드러운 채도의 색을 겹쳐 편안한 균형을 만들어 보세요.",
    colors: [
      { name: "더스티 블루", hex: "#91A6BD" },
      { name: "모브 로즈", hex: "#BA919F" },
      { name: "라벤더", hex: "#B0A8C9" },
      { name: "쿨 그레이", hex: "#ACAFB8" },
      { name: "소프트 화이트", hex: "#E8E9EB" },
    ],
  },
  autumn: {
    season: "autumn",
    label: "가을 웜",
    english: "AUTUMN WARM",
    description:
      "깊이 있는 브라운과 올리브가 중심이 되는 팔레트. 질감 있는 소재와 톤온톤 조합으로 무드를 완성해 보세요.",
    colors: [
      { name: "테라코타", hex: "#B47760" },
      { name: "올리브", hex: "#85886A" },
      { name: "초콜릿", hex: "#655044" },
      { name: "샌드", hex: "#C2AD8C" },
      { name: "머스터드", hex: "#B69A56" },
    ],
  },
  winter: {
    season: "winter",
    label: "겨울 쿨",
    english: "WINTER COOL",
    description:
      "선명한 대비와 깊은 색감이 돋보이는 팔레트. 블랙과 화이트를 중심으로 또렷한 포인트를 더해 보세요.",
    colors: [
      { name: "코발트", hex: "#4E68B8" },
      { name: "베리", hex: "#A95477" },
      { name: "차콜", hex: "#41444D" },
      { name: "아이시 블루", hex: "#C3D8E4" },
      { name: "퓨어 화이트", hex: "#F1F1F3" },
    ],
  },
};
export const seasonKeys = Object.keys(seasons) as Season[];
export const styles = [
  "미니멀",
  "캐주얼",
  "스트리트",
  "클래식",
  "로맨틱",
  "스포티",
];
export const occasions = [
  "데일리",
  "출근 / 등교",
  "데이트",
  "특별한 날",
  "여행",
];

export const budgets: Record<Budget, string> = {
  any: "예산 제한 없음",
  "50000": "5만 원 이하",
  "100000": "10만 원 이하",
  "200000": "20만 원 이하",
  "300000": "30만 원 이하",
};
export const budgetKeys = Object.keys(budgets) as Budget[];

// UI fixture only. These values are not generated from a face or an AI model.
export function buildMockReport(
  season: Season,
  style: string,
  occasion: string,
  budget: Budget = "200000",
  variant = 0,
  reference:'man'|'woman'|'unisex'='unisex',
): StyleReport {
  const palette = seasons[season].colors;
  const report: StyleReport = {
    budget,
    reference,
    variant,
    version: 1,
    source: "mock",
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    season,
    style,
    occasion,
    outfits: [
      {
        title: `${style} 에센셜`,
        subtitle: "THE EVERYDAY EDIT",
        image: "/images/minimal.jpg",
        pieces: [
          { label: "상의", value: `${palette[0].name} 니트` },
          { label: "하의", value: "차콜 와이드 팬츠" },
          { label: "아우터", value: "라이트 그레이 재킷" },
          { label: "신발", value: "화이트 스니커즈" },
        ],
        reason: `${palette[0].name}를 포인트로, 나머지는 차분하게. ${occasion}에 활용하기 좋은 기본 조합 예시입니다.`,
      },
      {
        title: "시티 레이어",
        subtitle: "A QUIET STATEMENT",
        image: "/images/editorial.jpg",
        pieces: [
          { label: "상의", value: "소프트 화이트 셔츠" },
          { label: "하의", value: "스트레이트 데님" },
          { label: "아우터", value: `${palette[3].name} 블레이저` },
          { label: "신발", value: "블랙 로퍼" },
        ],
        reason:
          "구조적인 재킷과 편안한 데님의 대비. 단정한 실루엣에 가벼운 변화를 주는 조합입니다.",
      },
      {
        title: "위켄드 무드",
        subtitle: "OFF-DUTY UNIFORM",
        image: "/images/city.jpg",
        pieces: [
          { label: "상의", value: `${palette[1].name} 티셔츠` },
          { label: "하의", value: "다크 데님" },
          { label: "아우터", value: "차콜 카디건" },
          { label: "신발", value: "그레이 스니커즈" },
        ],
        reason:
          "부드러운 컬러 한 가지와 여유 있는 핏. 가볍게 나서는 날을 위한 스타일링 예시입니다.",
      },
    ],
    details: [
      {
        title: "헤어",
        english: "HAIR COLOR",
        description:
          "은은한 채도의 브라운으로 전체 팔레트와 자연스럽게 연결해 보세요.",
        colors: [
          { name: "애쉬 브라운", hex: "#756B65" },
          { name: "다크 브라운", hex: "#49413F" },
          { name: "소프트 브라운", hex: "#998579" },
        ],
        items: [
          { label: "추천 컬러", value: "애쉬 브라운 · 다크 브라운" },
          {
            label: "스타일 노트",
            value: "실제 염색 결과는 모발 상태에 따라 달라집니다.",
          },
        ],
      },
      {
        title: "메이크업",
        english: "MAKEUP PALETTE",
        description:
          "립, 치크, 아이의 농도를 달리하면 과하지 않은 통일감을 만들 수 있어요.",
        colors: [palette[1], palette[2], palette[0]],
        items: [
          { label: "립스틱", value: `${palette[1].name} 계열의 시어 립` },
          { label: "블러셔", value: `${palette[1].name} 계열의 은은한 치크` },
          { label: "아이섀도", value: `${palette[2].name} 계열의 포인트` },
        ],
      },
      {
        title: "안경",
        english: "EYEWEAR",
        description:
          "얼굴형을 분석한 추천이 아닌 색상과 소재의 참고 조합입니다.",
        colors: [
          { name: "실버", hex: "#B7B9BD" },
          { name: "스모크", hex: "#60656B" },
        ],
        items: [
          { label: "안경테", value: "실버 메탈 · 스모크 그레이" },
          {
            label: "소재 / 스타일",
            value: "얇은 메탈 또는 반투명 아세테이트 · 보스턴 프레임",
          },
        ],
      },
      {
        title: "액세서리",
        english: "THE FINISHING TOUCH",
        description:
          "작은 금속 포인트와 절제된 가방으로 룩의 균형을 마무리하세요.",
        colors: [
          { name: "실버", hex: "#B7B9BD" },
          { name: "그라파이트", hex: "#4E5054" },
          palette[3],
        ],
        items: [
          { label: "귀걸이 / 목걸이", value: "실버 스터드 · 얇은 체인" },
          { label: "시계", value: "메탈 스트랩 · 미니멀 다이얼" },
          { label: "가방", value: `${palette[3].name} 숄더백` },
        ],
      },
    ],
  };


  const warm = season === "spring" || season === "autumn";
  report.outfits = curatedOutfits(season,style,occasion,variant,reference);
  report.details[0].colors = warm
    ? [
        { name: "초콜릿 브라운", hex: "#715446" },
        { name: "웜 브라운", hex: "#9D785F" },
        { name: "다크 브라운", hex: "#49413F" },
      ]
    : report.details[0].colors;
  report.details[0].items.push({label:"헤어스타일",value:"내추럴 스트레이트 · 부드러운 레이어드 (스타일 참고)"});
  report.details[0].items[0].value = warm
    ? "초콜릿 브라운 · 웜 브라운"
    : "애쉬 브라운 · 다크 브라운";
  report.details[2].items[0].value = warm
    ? "샴페인 골드 메탈 · 브라운"
    : "실버 메탈 · 스모크 그레이";
  if (warm) {
    report.details[2].colors = [
      { name: "샴페인 골드", hex: "#BEA880" },
      { name: "브라운", hex: "#715446" },
    ];
    report.details[3].colors[0] = { name: "샴페인 골드", hex: "#BEA880" };
    report.details[3].items[0].value = "골드 스터드 · 얇은 체인";
  }
  const family=seasonOrder.indexOf(season);
  report.details[0]={...report.details[0],description:hairOptions[family].note,colors:[hairOptions[family].color],items:[{label:'헤어 컬러',value:hairOptions[family].name},{label:'헤어스타일',value:'내추럴 스트레이트 · 스타일 변경은 설명용'}]};
  report.details[1]={...report.details[1],description:'립·블러셔·아이섀도를 각각 선택하는 생성 참고입니다.',colors:[lipOptions[family].color,blushOptions[family].color,eyeOptions[family].color],items:[{label:'립',value:lipOptions[family].name},{label:'블러셔',value:blushOptions[family].name},{label:'아이섀도',value:eyeOptions[family].name}]};
  return report;
}
