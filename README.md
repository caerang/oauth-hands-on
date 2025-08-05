# OAuth 로그인 구현 (Google + 카카오)

이 프로젝트는 Google OAuth 2.0과 카카오 OAuth를 사용하여 멀티 로그인 기능을 구현한 예제입니다.

## 🚀 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. Google OAuth 설정

#### Google Cloud Console에서 OAuth 2.0 설정

1. [Google Cloud Console](https://console.cloud.google.com/)에 접속
2. 새 프로젝트를 생성하거나 기존 프로젝트 선택
3. **API 및 서비스 > 사용자 인증 정보**로 이동
4. **사용자 인증 정보 만들기 > OAuth 2.0 클라이언트 ID** 선택
5. 애플리케이션 유형: **웹 애플리케이션**
6. 승인된 리디렉션 URI에 추가: `http://localhost:3000/auth/google/callback`
7. 클라이언트 ID와 클라이언트 시크릿을 복사

### 3. 카카오 OAuth 설정

#### 카카오 개발자 콘솔에서 OAuth 2.0 설정

1. [카카오 개발자 콘솔](https://developers.kakao.com/)에 접속하여 로그인
2. **내 애플리케이션 > 애플리케이션 추가하기** 클릭
3. 앱 이름과 사업자명 입력 후 저장
4. **제품 설정 > 카카오 로그인** 메뉴로 이동
5. **카카오 로그인 활성화** 설정을 ON으로 변경
6. **Redirect URI** 설정: `http://localhost:3000/auth/kakao/callback`
7. **동의항목** 설정에서 다음 항목들을 설정:
   - **닉네임**: 필수 동의
   - **이메일**: 선택 동의 (이메일 수집 시)
   - **프로필 사진**: 선택 동의
8. **앱 설정 > 앱 키**에서 **REST API 키**를 복사
9. **제품 설정 > 카카오 로그인 > 보안**에서 **Client Secret** 생성 및 복사

#### 환경 변수 설정

1. `env.example` 파일을 복사하여 `.env` 파일 생성:
   ```bash
   copy env.example .env
   ```

2. `.env` 파일에 OAuth 정보 입력:
   ```
   # Google OAuth 설정
   GOOGLE_CLIENT_ID=여기에_구글_클라이언트_ID_입력
   GOOGLE_CLIENT_SECRET=여기에_구글_클라이언트_시크릿_입력
   
   # 카카오 OAuth 설정
   KAKAO_CLIENT_ID=여기에_카카오_REST_API_키_입력
   KAKAO_CLIENT_SECRET=여기에_카카오_클라이언트_시크릿_입력
   
   # 세션 설정
   SESSION_SECRET=여기에_랜덤한_문자열_입력
   PORT=3000
   ```

### 3. 서버 실행

```bash
npm start
```

또는 개발 모드로 실행 (nodemon 사용):

```bash
npm run dev
```

### 4. 브라우저에서 확인

브라우저에서 `http://localhost:3000`으로 접속하여 Google 로그인을 테스트해보세요.

## 📁 프로젝트 구조

```
oauth-hands-on/
├── server.js              # Express 서버 및 OAuth 설정
├── package.json           # 프로젝트 의존성
├── .env                   # 환경 변수 (생성 필요)
├── env.example            # 환경 변수 예제
├── public/
│   ├── login.html         # 로그인 페이지
│   └── dashboard.html     # 대시보드 페이지
└── README.md              # 프로젝트 설명서
```

## 🔧 주요 기능

- ✅ Google OAuth 2.0 인증
- ✅ 카카오 OAuth 인증
- ✅ 멀티 OAuth 제공자 지원
- ✅ 세션 관리
- ✅ 사용자 정보 표시
- ✅ 로그아웃 기능
- ✅ 인증 미들웨어
- ✅ 반응형 UI

## 🛡️ 보안 고려사항

- 세션 시크릿은 복잡한 랜덤 문자열을 사용하세요
- 프로덕션 환경에서는 HTTPS를 사용하세요
- `.env` 파일을 git에 커밋하지 마세요
- 정기적으로 OAuth 키를 갱신하세요

## 📝 API 엔드포인트

- `GET /` - 홈페이지 (로그인 페이지 또는 대시보드로 리다이렉트)
- `GET /auth/google` - Google OAuth 인증 시작
- `GET /auth/google/callback` - Google OAuth 콜백
- `GET /auth/kakao` - 카카오 OAuth 인증 시작
- `GET /auth/kakao/callback` - 카카오 OAuth 콜백
- `GET /dashboard` - 대시보드 (인증 필요)
- `GET /api/user` - 현재 사용자 정보 (JSON)
- `GET /logout` - 로그아웃

## 🐛 문제 해결

### 자주 발생하는 오류

#### Google OAuth 관련
1. **redirect_uri_mismatch**: Google Cloud Console에서 설정한 리다이렉션 URI가 일치하지 않음
2. **invalid_client**: 클라이언트 ID 또는 시크릿이 올바르지 않음
3. **Access blocked**: OAuth 동의 화면이 올바르게 설정되지 않음

#### 카카오 OAuth 관련
1. **KOE006**: 카카오 개발자 콘솔에서 설정한 Redirect URI가 일치하지 않음
2. **KOE101**: 잘못된 앱 키 또는 Client Secret
3. **KOE320**: 카카오 로그인이 활성화되지 않음
4. **KOE322**: 동의항목이 올바르게 설정되지 않음

### 해결 방법

1. **Google/카카오 개발자 콘솔**에서 OAuth 설정을 다시 확인
2. **Redirect URI**가 정확히 일치하는지 확인:
   - Google: `http://localhost:3000/auth/google/callback`
   - 카카오: `http://localhost:3000/auth/kakao/callback`
3. `.env` 파일의 값들이 올바른지 확인
4. 서버를 재시작하고 다시 시도

## 📚 추가 학습 자료

- [Google OAuth 2.0 문서](https://developers.google.com/identity/protocols/oauth2)
- [카카오 로그인 API 문서](https://developers.kakao.com/docs/latest/ko/kakaologin/common)
- [Passport.js 문서](http://www.passportjs.org/)
- [Express.js 세션 가이드](https://github.com/expressjs/session)

## 🤝 기여하기

이 프로젝트는 학습 목적으로 만들어졌습니다. 개선사항이나 버그 리포트는 언제든 환영합니다!