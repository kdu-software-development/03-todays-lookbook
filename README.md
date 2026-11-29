# Render 무료 시연 배포

이 구성은 Free 웹 서비스 1개를 사용하며 유료 영구 디스크를 생성하지 않습니다.
SQLite 계정·저장 룩은 /tmp/lookbook에 임시 저장됩니다. 재시작·재배포·절전 후에는 사라질 수 있습니다.
15분간 요청이 없으면 절전되며, 다음 접속 시 서버가 다시 시작되는 데 약 1분 걸릴 수 있습니다.
발표 전 미리 URL을 열고 로그인·추천·저장을 확인하세요. 다른 PC는 같은 URL을 열 수 있지만 PC의 로컬 계정 데이터는 자동 이전되지 않습니다.
Gemini API의 이용 요금과 한도는 Render Free와 별개이며, 사용하는 Google 계정의 무료 할당량과 결제 설정을 확인하세요.

배포: Render 카드 입력창 Cancel → Blueprint 생성 화면 재접속 → main 및 render.yaml 선택 → Free 설정 확인 → GEMINI_API_KEY 입력 → 배포.
키는 Render 환경변수에만 입력하세요. 아래 문서는 과거 유료 디스크 구성 안내로 현재 무료 설정과 다릅니다.

---
# 오늘의 룩북 Render 배포 안내

2026-11-26 배포 준비본입니다. 공개 URL은 Render 배포가 완료된 뒤 발급됩니다. 현재는 계정 생성·결제·외부 게시를 하지 않았습니다.

## 구성

Docker가 React 프론트엔드를 빌드하고 Python Waitress 서버가 정적 파일과 Flask API를 같은 주소에서 제공합니다. 따라서 /api를 별도 서버 주소로 바꾸거나 CORS를 열 필요가 없습니다. Render가 HTTPS 인증서를 처리합니다.

데이터 경로는 /var/data/lookbook입니다. SQLite 계정·룩북 DB와 세션 키를 영구 디스크에 보존합니다. 새 서버는 빈 계정 DB로 시작합니다. 개인 백업의 API 키·계정·저장 룩은 업로드하지 않습니다. 의류 상품 데이터는 배포용 JSON으로 초기 제공하고, 공개 뷰티 상품 DB는 소스에 포함합니다. 공개 상품 DB와 개인 계정 DB는 서로 다릅니다.

## 먼저 준비할 것

1. GitHub 계정과 빈 비공개 저장소.
2. Render 계정과 GitHub 저장소 연결.
3. 본인 Gemini API 키 및 해당 모델 접근 권한.

GitHub 또는 Render가 표시하는 이용약관 동의·결제는 사용자가 직접 확인하고 진행합니다.

## 비용 확인

render.yaml은 Starter 웹 서비스와 1GB 영구 디스크를 선언합니다. 유료 서비스입니다. 실제 금액은 Render 생성 화면의 견적과 https://render.com/pricing 에서 확인한 후 진행합니다.

무료 웹 서비스의 로컬 파일은 재시작·재배포·절전 때 사라지고 영구 디스크를 붙일 수 없습니다. 기존 SQLite를 그대로 사용하는 이번 구성에서 무료 서비스로 바꾸면 계정·저장 룩의 보존을 보장할 수 없습니다.

공식 근거: https://render.com/docs/free 및 https://render.com/docs/disks

## 배포 단계

1. 배포용 ZIP을 풀고, Dockerfile·render.yaml·frontend·backend가 저장소 최상위에 오도록 GitHub 비공개 저장소에 올립니다. ZIP 파일 자체를 저장소에 올리지 않습니다. 원래 PRIVATE-FULL.zip은 사용하지 않습니다.
2. Render에서 New → Blueprint를 선택하고 해당 저장소를 연결합니다.
3. render.yaml의 서비스·디스크·유료 견적을 검토합니다. GEMINI_API_KEY에는 본인 키를 비공개 환경변수로 입력합니다. 키를 소스 파일에 쓰지 않습니다.
4. SECRET_KEY는 Render가 새로 생성합니다. LOOKBOOK_HTTPS=true, LOOKBOOK_DATA_DIR=/var/data/lookbook을 유지합니다.
5. 생성·배포 후 상태가 Live가 되는지 확인합니다. Health check는 /api/health입니다.
6. Render가 표시하는 https://서비스이름.onrender.com 주소를 사용합니다. 실제 주소는 아직 발급되지 않았습니다.

자동 재배포는 off입니다. 수정한 소스를 push한 뒤 Render에서 수동 배포합니다. 디스크가 있는 서비스는 단일 인스턴스로 사용합니다. 재배포 시 짧은 중단이 있을 수 있습니다.

## 공개 후 확인

- /api/health: status=ok.
- 홈·스타일 찾기·룩북 화면과 상품 이미지가 로드되는지 확인.
- 새 계정 생성 → 로그인 → 조건 선택 → 추천 → 저장 → 다시 로그인하여 보존 확인.
- 세션 쿠키의 Secure·HttpOnly·SameSite 속성 확인.
- 테스트 룩을 저장한 후 Render 재시작 → 같은 계정으로 로그인하여 저장본 유지 확인.
- 다른 컴퓨터에서 동일 URL로 접속해 시연.
- 실제 사진 분석은 화면 동의 후 사용자가 요청. Gemini 한도·모델 권한·503 오류는 별도 확인.

카탈로그 가격에는 유효기간이 있습니다. 발표 전 가격 갱신 후 새 소스를 빌드·배포해야 하며, 이번 구성에 주기적 가격 수집 작업은 포함하지 않았습니다. 가격을 갱신하지 않으면 가격 확인 조건을 만족하는 추천이 줄어들 수 있습니다.

## 로컬에서 배포 서버 시험

```powershell
npm --prefix frontend ci
npm --prefix frontend run build
.\backend\.venv\Scripts\python.exe -m pip install -r backend/requirements-production.txt
$env:LOOKBOOK_FRONTEND_DIST=(Resolve-Path frontend/dist).Path
$env:LOOKBOOK_DATA_DIR=Join-Path $env:TEMP 'lookbook-production-test'
$env:LOOKBOOK_HTTPS='false'
$env:PORT='10000'
.\backend\.venv\Scripts\python.exe backend/serve.py
```

접속 주소는 http://localhost:10000/ 입니다. 이 시험용 DB는 원래 로컬 룩북과 분리됩니다. Render에서는 LOOKBOOK_HTTPS=true를 유지합니다. 종료는 Ctrl+C입니다.

## 검증 범위

로컬 자동 검사로 단일 주소의 화면·API 연결, 잘못된 API 경로 404, 정적 경로 이탈 차단, HTML 캐시 방지, Secure 쿠키와 영구 경로 DB 재열기를 검사합니다. Render의 실제 Linux 컨테이너 빌드·공개 URL·외부 PC 시연은 Render 계정 준비 후 확인할 단계입니다.

Docker 참고: https://render.com/docs/docker
Blueprint 참고: https://render.com/docs/blueprint-spec

