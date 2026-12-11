# 파일 확장자 차단 관리

**학습 과제** · 고정·커스텀 확장자 관리와 파일 업로드 차단 검사를 제공하는 웹 서비스

파일 확장자에 따라 특정 형식의 파일이 서버에 업로드되거나 실행되는 것을 방지하기 위한 웹 애플리케이션입니다.

고정 확장자와 커스텀 확장자를 관리할 수 있으며, 실제 파일을 업로드해 차단 여부도 확인할 수 있습니다.

---

## 기술 스택

### Frontend

- React
- Vite
- JavaScript
- CSS

### Backend

- Node.js
- Express
- Multer

### Database

- MySQL
- mysql2/promise

---

## 프로젝트 구조

```text
extension-block-project/
├─ frontend/
│  └─ src/
│     ├─ App.jsx
│     ├─ App.css
│     ├─ api/
│     │  └─ extensionApi.js
│     └─ components/
│        └─ FileUploadTest.jsx
│
├─ backend/
│  └─ src/
│     ├─ config/
│     │  └─ db.js
│     ├─ controllers/
│     │  └─ extensionController.js
│     ├─ services/
│     │  └─ extensionService.js
│     ├─ repositories/
│     │  └─ extensionRepository.js
│     ├─ routes/
│     │  └─ extensionRoutes.js
│     ├─ middleware/
│     │  └─ errorHandler.js
│     ├─ errors/
│     │  └─ AppError.js
│     ├─ app.js
│     └─ server.js
│
└─ database/
```

---

## 애플리케이션 흐름

```text
React
  ↓
Express Route
  ↓
Controller
  ↓
Service
  ↓
Repository
  ↓
MySQL
```

각 계층의 역할을 분리하여 유지보수하기 쉽도록 구성했습니다.

---

## 주요 기능

### 고정 확장자 관리

기본 고정 확장자는 다음과 같습니다.

```text
bat, cmd, com, cpl, exe, scr, js
```

- 기본 체크 상태로 표시
- 체크 또는 체크 해제 시 DB 저장
- 새로고침 후에도 상태 유지
- 수정 요청 중 체크박스 비활성화
- 서버 요청 실패 시 기존 상태 유지

---

### 커스텀 확장자 관리

- 커스텀 확장자 추가 및 삭제
- 최대 20자 입력
- 영문과 숫자만 허용
- 최대 200개까지 등록
- 현재 등록 개수 표시
- 200개 도달 시 추가 버튼 비활성화
- 각 확장자 옆 `×` 버튼으로 개별 삭제
- 입력창에 확장자를 직접 입력해 삭제
- 존재하지 않는 확장자 삭제 시 알림 표시

---

### 입력값 정규화

입력값의 앞뒤 공백과 앞쪽 마침표를 제거하고 소문자로 변환합니다.

```text
sh
SH
Sh
sH
.sh
```

위 값들은 모두 `sh`로 처리됩니다.

---

### 중복 등록 방지

중복 확장자는 여러 단계에서 검사합니다.

1. 프론트엔드에서 입력값 정규화
2. 백엔드에서 중복 여부 확인
3. MySQL `UNIQUE` 제약조건으로 최종 차단

---

### 확장자 검색 및 강조

커스텀 확장자가 많아졌을 때 입력한 확장자를 쉽게 찾을 수 있도록 구현했습니다.

- 입력값과 정확히 일치하는 항목 검색
- 해당 항목으로 자동 스크롤
- 일치한 항목에 강조 색상 표시
- 대소문자와 앞쪽 마침표 무시
- 일부 문자열은 검색 결과로 처리하지 않음

```text
pages   → 검색
PAGES   → 검색
.pages  → 검색
pag     → 검색하지 않음
```

---

### 파일 차단 검사

실제 파일을 선택하여 현재 설정된 확장자에 따라 차단 여부를 확인할 수 있습니다.

- 파일을 `FormData`로 서버에 전송
- 고정 확장자와 커스텀 확장자 검사
- 허용, 차단, 오류 결과를 구분해 표시

---

## API

| Method | URL | 설명 |
|---|---|---|
| GET | `/api/extensions` | 고정·커스텀 확장자 목록 조회 |
| PATCH | `/api/extensions/fixed/:id` | 고정 확장자 차단 상태 변경 |
| POST | `/api/extensions/custom` | 커스텀 확장자 추가 |
| DELETE | `/api/extensions/custom/:id` | 커스텀 확장자 삭제 |
| POST | `/api/files/validate` | 업로드 파일 차단 여부 검사 |

---

## 데이터베이스

데이터베이스 이름:

```text
extension_block_db
```

### `fixed_extensions`

| 컬럼 | 설명 |
|---|---|
| `id` | 고정 확장자 ID |
| `extension` | 확장자 이름 |
| `is_blocked` | 차단 여부 |
| `display_order` | 출력 순서 |
| `created_at` | 생성 일시 |
| `updated_at` | 수정 일시 |

### `custom_extensions`

| 컬럼 | 설명 |
|---|---|
| `id` | 커스텀 확장자 ID |
| `extension` | 확장자 이름 |
| `created_at` | 생성 일시 |

`extension` 컬럼에는 `UNIQUE` 제약조건을 적용하여 중복 저장을 방지했습니다.

---

## 환경변수

프론트엔드 API 주소는 환경변수로 관리합니다.

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

환경변수가 설정되지 않은 경우 다음 주소를 기본값으로 사용합니다.

```text
http://localhost:5000/api
```

---

## 추가 고려 사항

- 추가·수정·삭제 요청 중 중복 클릭 방지
- DB 작업 성공 후에만 화면 상태 변경
- 작업 성공 후 입력창 초기화
- 데이터 로딩 상태 표시
- API 오류 메시지 안내
- 등록된 확장자가 없을 때 안내 문구 표시
- 커스텀 확장자 목록 내부 스크롤 적용
- PC와 모바일 반응형 화면 구성
- 입력창 숨김 라벨 및 삭제 버튼 `aria-label` 적용
- JSON 요청과 파일 업로드 요청을 구분해 처리