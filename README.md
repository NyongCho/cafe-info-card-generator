# 카페 요약 이미지 생성기

카페의 편의 정보와 분위기 요소를 골라서, 블로그나 소개 페이지에 바로 사용할 수 있는 요약 이미지를 만드는 React 기반 웹 앱입니다.

와이파이, 콘센트, 주차, 화장실 같은 기본 항목을 빠르게 켜고 끌 수 있고, 아이콘과 항목 순서를 직접 조정한 뒤 PNG로 저장할 수 있습니다.

## 주요 기능

- 카페 정보 항목 선택 및 비활성 항목 접기/펼치기
- 그리드 행/열 수 조절
- 배경색 / 전경색 변경
- 아이콘 크기 / 글자 크기 조절
- 공용 아이콘 피커를 통한 아이콘 변경
- 항목 추가 / 삭제
- CONTENT 리스트와 PREVIEW 화면 모두에서 드래그 정렬
- 결과 화면을 PNG로 저장
- Docker 기반 실행 지원

## 기술 스택

- React 18
- Vite 5
- Vitest
- Testing Library
- Phosphor Icons Web
- html2canvas

## 로컬 실행

### 1. 의존성 설치

```bash
npm install
```

### 2. 개발 서버 실행

```bash
npm run dev
```

기본적으로 Vite 개발 서버가 실행되고, 브라우저에서 안내된 주소로 접속하면 됩니다.

## 테스트 및 빌드

### 테스트 실행

```bash
npm test
```

### 테스트 + 빌드 한 번에 확인

```bash
npm run check
```

### 프로덕션 빌드

```bash
npm run build
```

## Docker 실행

이 프로젝트는 멀티 스테이지 Docker 빌드를 사용합니다. Node 환경에서 앱을 빌드한 뒤, nginx가 정적 파일을 서빙합니다.

### 실행

```bash
docker compose up --build -d
```

### 종료

```bash
docker compose down
```

기본 포트는 `8080`이며, 실행 후 `http://localhost:8080`으로 접속할 수 있습니다.

## 배포 아이디어

- 가장 단순한 방식은 서버에서 `docker compose up --build -d`로 실행하는 방법입니다.
- 외부에 공개할 때는 Cloudflare Tunnel로 `localhost:8080`을 연결하는 방식도 잘 맞습니다.
- 정적 호스팅으로 옮기고 싶다면 `npm run build` 결과물인 `dist/`를 별도 플랫폼에 배포할 수도 있습니다.

## 프로젝트 구조

```text
src/
  components/   UI 컴포넌트
  lib/          그리드, 아이콘, 정렬, PNG 저장 등 로직
  test/         테스트 코드
docker/
  default.conf  nginx 설정
```

## 참고 사항

- PNG 저장은 `html2canvas`를 사용합니다.
- 기본 폰트는 `Pretendard Variable`, 제목용 폰트는 `Sora`를 사용합니다.
- 아이콘은 `Phosphor Icons` 기반으로 구성되어 있습니다.

## 폰트 라이선스

- Pretendard Variable: SIL Open Font License 1.1
- Sora: SIL Open Font License 1.1

## 프로젝트 라이선스

이 프로젝트는 [MIT License](./LICENSE)를 따릅니다.
