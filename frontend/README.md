# LOOKBOOK. Frontend

React + TypeScript + Vite + Tailwind CSS 기반 모바일 우선 UI 데모입니다.

- 실행: `npm.cmd run dev`
- 타입 검사 및 빌드: `npm.cmd run build`
- 정적 검사: `npm.cmd run lint`
- 상세 안내: [프로젝트 README](../README.md)
- 검증 및 상태: [UI 검증 기록](../docs/ui-verification.md)

`src/types/lookbook.ts`는 결과 타입, `src/services/mock.ts`는 교체 가능한 비동기 Mock 경계,
`src/services/storage.ts`는 룩북 저장, `src/data/mock.ts`는 예시 콘텐츠를 담당합니다.
`src/components/ui.tsx`에 공통 컴포넌트, `src/index.css`에 디자인 토큰과 반응형 스타일이 있습니다.

실제 사진·키·결과를 외부로 보내지 않습니다. Gemini 연결은 아직 구현하지 않았습니다.

통합 리포트는 `src/components/StyleReportView.tsx`, 확인된 외부 검색 URL은 `src/services/shopping.ts`에 있습니다.
코디 선택과 상세/조건 변경/로딩/오류 시트, 스타일링 탭은 리포트 컴포넌트가 담당합니다.
App은 라우팅·프로필·비동기 추천·룩북 상태를 유지합니다. 실제 상품 카탈로그나 Gemini를 호출하지 않습니다.
