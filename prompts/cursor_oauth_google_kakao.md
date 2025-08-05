# 구글 oauth로 로그인 기능 구현
_Exported on 8/5/2025 at 15:20:27 GMT+9 from Cursor (1.3.9)_

---

**User**

google oauth를 사용해서 로그인 기능을 구현해줘

---

**Cursor**

Google OAuth를 사용한 로그인 기능을 구현해드리겠습니다. 먼저 현재 프로젝트 상태를 확인하고 구현해보겠습니다.

현재 프로젝트가 비어있는 상태이므로, Google OAuth 로그인 기능을 처음부터 구현하겠습니다. Node.js와 Express를 사용해서 백엔드를 만들고, 간단한 프론트엔드와 함께 구현하겠습니다.

```json
{
  "name": "oauth-hands-on",
  "version": "1.0.0",
  "description": "Google OAuth login implementation tutorial",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "keywords": ["oauth", "google", "authentication", "express", "nodejs"],
  "author": "",
  "license": "MIT",
  "dependencies": {
    "express": "^4.18.2",
    "express-session": "^1.17.3",
    "passport": "^0.7.0",
    "passport-google-oauth20": "^2.0.0",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "nodemon": "^3.0.2"
  }
}
```

이제 Express 서버와 Google OAuth 설정을 구현하겠습니다.

```javascript
const express = require('express');
const session = require('express-session');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// 세션 설정
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // HTTPS를 사용할 경우 true로 설정
    maxAge: 24 * 60 * 60 * 1000 // 24시간
  }
}));

// Passport 초기화
app.use(passport.initialize());
app.use(passport.session());

// Google OAuth 전략 설정
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: "/auth/google/callback"
}, async (accessToken, refreshToken, profile, done) => {
  try {
    // 실제 애플리케이션에서는 데이터베이스에 사용자 정보를 저장
    const user = {
      id: profile.id,
      displayName: profile.displayName,
      email: profile.emails[0].value,
      photo: profile.photos[0].value
    };
    return done(null, user);
  } catch (error) {
    return done(error, null);
  }
}));

// 세션에 사용자 정보 저장/복원
passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});

// 정적 파일 제공
app.use(express.static('public'));

// 인증 확인 미들웨어
function isAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/');
}

// 라우트 설정
app.get('/', (req, res) => {
  if (req.isAuthenticated()) {
    res.redirect('/dashboard');
  } else {
    res.sendFile(__dirname + '/public/login.html');
  }
});

// Google OAuth 인증 시작
app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

// Google OAuth 콜백
app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/' }),
  (req, res) => {
    res.redirect('/dashboard');
  }
);

// 대시보드 (인증 필요)
app.get('/dashboard', isAuthenticated, (req, res) => {
  res.sendFile(__dirname + '/public/dashboard.html');
});

// 사용자 정보 API
app.get('/api/user', isAuthenticated, (req, res) => {
  res.json(req.user);
});

// 로그아웃
app.get('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: '로그아웃 중 오류가 발생했습니다.' });
    }
    res.redirect('/');
  });
});

app.listen(PORT, () => {
  console.log(`서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
});
```

이제 프론트엔드 HTML 페이지들을 생성하겠습니다.

```html
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>OAuth 로그인</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
        }
        
        .login-container {
            background: white;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 15px 30px rgba(0, 0, 0, 0.1);
            text-align: center;
            max-width: 400px;
            width: 100%;
        }
        
        h1 {
            color: #333;
            margin-bottom: 30px;
            font-size: 2em;
        }
        
        .google-btn {
            background-color: #4285f4;
            color: white;
            border: none;
            padding: 15px 30px;
            border-radius: 5px;
            font-size: 16px;
            cursor: pointer;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 10px;
            transition: background-color 0.3s;
        }
        
        .google-btn:hover {
            background-color: #3367d6;
        }
        
        .google-icon {
            width: 20px;
            height: 20px;
            background: white;
            border-radius: 2px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            color: #4285f4;
        }
        
        .description {
            margin-bottom: 30px;
            color: #666;
            line-height: 1.6;
        }
    </style>
</head>
<body>
    <div class="login-container">
        <h1>OAuth 로그인</h1>
        <p class="description">
            Google 계정을 사용하여 안전하게 로그인하세요.<br>
            간편하고 빠른 인증을 제공합니다.
        </p>
        <a href="/auth/google" class="google-btn">
            <span class="google-icon">G</span>
            Google로 로그인
        </a>
    </div>
</body>
</html>
```

```html
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>대시보드</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 0;
            background-color: #f5f5f5;
            min-height: 100vh;
        }
        
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px 0;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }
        
        .header-content {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        
        .user-info {
            display: flex;
            align-items: center;
            gap: 15px;
        }
        
        .user-avatar {
            width: 50px;
            height: 50px;
            border-radius: 50%;
            border: 2px solid white;
        }
        
        .user-details h2 {
            margin: 0;
            font-size: 1.2em;
        }
        
        .user-details p {
            margin: 5px 0 0;
            opacity: 0.9;
            font-size: 0.9em;
        }
        
        .logout-btn {
            background: rgba(255, 255, 255, 0.2);
            color: white;
            border: 1px solid rgba(255, 255, 255, 0.3);
            padding: 10px 20px;
            border-radius: 5px;
            text-decoration: none;
            transition: background-color 0.3s;
        }
        
        .logout-btn:hover {
            background: rgba(255, 255, 255, 0.3);
        }
        
        .container {
            max-width: 1200px;
            margin: 40px auto;
            padding: 0 20px;
        }
        
        .welcome-card {
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
            margin-bottom: 30px;
        }
        
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-top: 30px;
        }
        
        .stat-card {
            background: white;
            padding: 25px;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
            text-align: center;
        }
        
        .stat-card h3 {
            margin: 0 0 10px;
            color: #667eea;
            font-size: 1.1em;
        }
        
        .stat-card p {
            margin: 0;
            color: #666;
            font-size: 2em;
            font-weight: bold;
        }
        
        .loading {
            text-align: center;
            color: #666;
            font-style: italic;
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="header-content">
            <div class="user-info">
                <img id="userAvatar" class="user-avatar" src="" alt="User Avatar">
                <div class="user-details">
                    <h2 id="userName">로딩 중...</h2>
                    <p id="userEmail">로딩 중...</p>
                </div>
            </div>
            <a href="/logout" class="logout-btn">로그아웃</a>
        </div>
    </div>
    
    <div class="container">
        <div class="welcome-card">
            <h1>환영합니다! 🎉</h1>
            <p>Google OAuth를 통해 성공적으로 로그인되었습니다. 이 대시보드에서 사용자 정보를 확인할 수 있습니다.</p>
        </div>
        
        <div class="stats-grid">
            <div class="stat-card">
                <h3>로그인 방법</h3>
                <p>Google OAuth</p>
            </div>
            <div class="stat-card">
                <h3>세션 상태</h3>
                <p>활성</p>
            </div>
            <div class="stat-card">
                <h3>보안 수준</h3>
                <p>높음</p>
            </div>
        </div>
    </div>

    <script>
        // 사용자 정보 로드
        async function loadUserInfo() {
            try {
                const response = await fetch('/api/user');
                if (response.ok) {
                    const user = await response.json();
                    document.getElementById('userName').textContent = user.displayName;
                    document.getElementById('userEmail').textContent = user.email;
                    document.getElementById('userAvatar').src = user.photo;
                } else {
                    console.error('사용자 정보를 불러올 수 없습니다.');
                }
            } catch (error) {
                console.error('오류 발생:', error);
            }
        }

        // 페이지 로드 시 사용자 정보 로드
        document.addEventListener('DOMContentLoaded', loadUserInfo);
    </script>
</body>
</html>
```

마지막으로 환경 변수 설정 파일과 설정 가이드를 생성하겠습니다.

```markdown
# Google OAuth 로그인 구현

이 프로젝트는 Google OAuth 2.0을 사용하여 로그인 기능을 구현한 예제입니다.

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

#### 환경 변수 설정

1. `.env.example` 파일을 복사하여 `.env` 파일 생성:
   ```bash
   copy .env.example .env
   ```

2. `.env` 파일에 Google OAuth 정보 입력:
   ```
   GOOGLE_CLIENT_ID=여기에_클라이언트_ID_입력
   GOOGLE_CLIENT_SECRET=여기에_클라이언트_시크릿_입력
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
├── .env.example           # 환경 변수 예제
├── public/
│   ├── login.html         # 로그인 페이지
│   └── dashboard.html     # 대시보드 페이지
└── README.md              # 프로젝트 설명서
```

## 🔧 주요 기능

- ✅ Google OAuth 2.0 인증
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
- `GET /dashboard` - 대시보드 (인증 필요)
- `GET /api/user` - 현재 사용자 정보 (JSON)
- `GET /logout` - 로그아웃

## 🐛 문제 해결

### 자주 발생하는 오류

1. **redirect_uri_mismatch**: Google Cloud Console에서 설정한 리다이렉션 URI가 일치하지 않음
2. **invalid_client**: 클라이언트 ID 또는 시크릿이 올바르지 않음
3. **Access blocked**: OAuth 동의 화면이 올바르게 설정되지 않음

### 해결 방법

1. Google Cloud Console에서 OAuth 설정을 다시 확인
2. `.env` 파일의 값들이 올바른지 확인
3. 서버를 재시작하고 다시 시도

## 📚 추가 학습 자료

- [Google OAuth 2.0 문서](https://developers.google.com/identity/protocols/oauth2)
- [Passport.js 문서](http://www.passportjs.org/)
- [Express.js 세션 가이드](https://github.com/expressjs/session)

## 🤝 기여하기

이 프로젝트는 학습 목적으로 만들어졌습니다. 개선사항이나 버그 리포트는 언제든 환영합니다!
```

```ignore
# 환경 변수 파일
.env

# 의존성
node_modules/

# 로그 파일
*.log

# OS 생성 파일
.DS_Store
Thumbs.db

# IDE/에디터 파일
.vscode/
.idea/
*.swp
*.swo

# 임시 파일
*.tmp
*.temp
```

```plaintext
# Google OAuth 설정
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# 세션 시크릿 키 (프로덕션에서는 랜덤한 복잡한 문자열을 사용하세요)
SESSION_SECRET=your_secret_session_key_here

# 포트 설정
PORT=3000
```

완료되었습니다! 프로젝트 구조를 확인해보겠습니다.

🎉 **Google OAuth 로그인 기능이 성공적으로 구현되었습니다!**

## 📋 구현된 기능들

✅ **완전한 OAuth 2.0 인증 플로우**
- Google OAuth를 통한 안전한 로그인
- 세션 관리 및 사용자 정보 저장
- 자동 로그아웃 기능

✅ **사용자 친화적인 UI**
- 깔끔한 로그인 페이지
- 사용자 정보를 표시하는 대시보드
- 반응형 디자인

✅ **보안 기능**
- 인증 미들웨어로 보호된 라우트
- 세션 기반 인증
- 안전한 환경 변수 관리

## 🚀 다음 단계 (Google OAuth 설정)

애플리케이션을 실행하기 전에 Google OAuth 설정이 필요합니다:

### 1. Google Cloud Console 설정
1. [Google Cloud Console](https://console.cloud.google.com/)에서 프로젝트 생성
2. **API 및 서비스 > 사용자 인증 정보**에서 OAuth 2.0 클라이언트 ID 생성
3. 승인된 리디렉션 URI: `http://localhost:3000/auth/google/callback`

### 2. 환경 변수 파일 생성
```bash
copy env.example .env
```

그 후 `.env` 파일에 Google OAuth 정보를 입력하세요:
```
GOOGLE_CLIENT_ID=여기에_클라이언트_ID_입력
GOOGLE_CLIENT_SECRET=여기에_클라이언트_시크릿_입력
SESSION_SECRET=복잡한_랜덤_문자열
PORT=3000
```

### 3. 서버 실행
```bash
npm start
```

### 4. 테스트
브라우저에서 `http://localhost:3000`으로 접속하여 Google 로그인을 테스트해보세요!

## 📁 생성된 파일들

- `server.js` - Express 서버 및 OAuth 설정
- `package.json` - 프로젝트 의존성
- `public/login.html` - 로그인 페이지  
- `public/dashboard.html` - 대시보드 페이지
- `env.example` - 환경 변수 예제
- `README.md` - 상세한 설정 가이드
- `.gitignore` - Git 무시 파일 설정

자세한 설정 방법은 `README.md` 파일을 참조하세요. 추가 질문이 있으시면 언제든 말씀해주세요! 😊

```shellscript
copy env.example .env
```

```plaintext
GOOGLE_CLIENT_ID=여기에_클라이언트_ID_입력
GOOGLE_CLIENT_SECRET=여기에_클라이언트_시크릿_입력
SESSION_SECRET=복잡한_랜덤_문자열
PORT=3000
```

```shellscript
npm start
```

---

**User**

오류 원인이 뭐야? 어떻게 해결해야 해?

---

**Cursor**

이 오류는 **redirect_uri_mismatch** 오류로, Google Cloud Console에서 설정한 리디렉션 URI와 실제 애플리케이션에서 사용하는 URI가 일치하지 않아서 발생합니다.

현재 코드를 확인해보겠습니다:

## 🚨 오류 원인: redirect_uri_mismatch

이 오류는 Google Cloud Console에서 설정한 **승인된 리디렉션 URI**와 애플리케이션에서 사용하는 URI가 일치하지 않기 때문입니다.

## 🔧 해결 방법

### 1. Google Cloud Console에서 리디렉션 URI 확인/수정

1. [Google Cloud Console](https://console.cloud.google.com/)에 로그인
2. **API 및 서비스 > 사용자 인증 정보**로 이동
3. 생성한 OAuth 2.0 클라이언트 ID를 클릭
4. **승인된 리디렉션 URI** 섹션에서 다음 URI가 **정확히** 추가되어 있는지 확인:

```
http://localhost:3000/auth/google/callback
```

⚠️ **주의사항:**
- `http://` (HTTPS가 아님)
- `localhost` (127.0.0.1이 아님)  
- `:3000` (포트 번호 포함)
- `/auth/google/callback` (정확한 경로)

### 2. 코드 수정 (더 명확한 설정)

현재 코드를 더 명확하게 수정해보겠습니다:

```plaintext
http://localhost:3000/auth/google/callback
```

```javascript:server.js
// Google OAuth 전략 설정
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: "http://localhost:3000/auth/google/callback"  // 전체 URL로 명시
}, async (accessToken, refreshToken, profile, done) => {
// ... existing code ...
```

### 3. 환경 변수 파일 생성 및 확인

환경 변수 파일이 올바르게 설정되어 있는지 확인하세요:

```javascript
// Google OAuth 전략 설정
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: "http://localhost:3000/auth/google/callback"  // 전체 URL로 명시
}, async (accessToken, refreshToken, profile, done) => {
// ... existing code ...
```

```plaintext

### 3. 환경 변수 파일 생성 및 확인

환경 변수 파일이 올바르게 설정되어 있는지 확인하세요:
```

---

**User**

카카오 로그인도 추가하고 싶어. 무엇을 어떤 단계로 해야 할까? 해야 할 일을 단계 별로 작업 계획을 수립해줘

---

**Cursor**

카카오 로그인을 추가하기 위한 단계별 작업 계획을 수립해드리겠습니다! 

## 📋 카카오 로그인 추가 작업 계획

### **1단계: 카카오 개발자 콘솔 설정**
🎯 **목표**: 카카오 앱 생성 및 OAuth 설정
- [ ] [카카오 개발자 콘솔](https://developers.kakao.com/) 가입/로그인
- [ ] 새 애플리케이션 생성
- [ ] 플랫폼 설정에서 Web 플랫폼 추가
- [ ] 사이트 도메인: `http://localhost:3000`
- [ ] Redirect URI: `http://localhost:3000/auth/kakao/callback`
- [ ] 카카오 로그인 활성화
- [ ] 동의항목 설정 (닉네임, 이메일, 프로필 이미지)

### **2단계: 패키지 설치 및 환경 설정**
🎯 **목표**: 필요한 의존성 추가
- [ ] `passport-kakao` 패키지 설치
- [ ] 환경 변수에 카카오 설정 추가
- [ ] `.env.example` 파일 업데이트

### **3단계: 백엔드 서버 수정**
🎯 **목표**: 카카오 OAuth 전략 구현
- [ ] 카카오 Passport 전략 추가
- [ ] 카카오 인증 라우트 생성
- [ ] 사용자 정보 통합 처리 로직 구현
- [ ] 세션 관리 로직 수정

### **4단계: 프론트엔드 UI 수정**
🎯 **목표**: 카카오 로그인 버튼 추가
- [ ] 로그인 페이지에 카카오 버튼 추가
- [ ] 대시보드에서 로그인 제공자 표시
- [ ] 카카오 브랜딩 가이드라인 적용

### **5단계: 테스트 및 문서화**
🎯 **목표**: 통합 테스트 및 문서 업데이트
- [ ] Google + 카카오 로그인 기능 테스트
- [ ] 오류 처리 및 예외 상황 테스트
- [ ] README.md 카카오 설정 가이드 추가
- [ ] 설정 트러블슈팅 가이드 작성

---

## 🚀 지금 시작할까요?

**첫 번째 단계부터 시작하겠습니다:**

1. **passport-kakao 패키지 설치**
2. **환경 변수 설정 업데이트**  
3. **서버 코드에 카카오 전략 추가**

어떤 단계부터 시작하시겠습니까? 

- 🔥 **바로 구현 시작** → "구현해줘"
- 📖 **카카오 개발자 콘솔 설정 가이드 먼저** → "카카오 콘솔 설정 방법 알려줘"
- 🎨 **UI 디자인 먼저 보기** → "카카오 로그인 버튼 디자인 보여줘"

원하시는 방향으로 진행하겠습니다! 😊

---

**User**

첫 번째 단계부터 시작해줘

---

**Cursor**

네! 카카오 로그인 추가를 첫 번째 단계부터 시작하겠습니다. 먼저 필요한 패키지를 설치하고 환경 설정을 업데이트하겠습니다.

## 🚀 **1단계: passport-kakao 패키지 설치**

## 🔧 **2단계: 환경 변수 설정 업데이트**

현재 환경 변수 예제 파일을 확인하고 카카오 설정을 추가하겠습니다.

환경 변수 예제 파일이 없어서 새로 생성하겠습니다. 카카오 OAuth 설정을 포함해서 만들겠습니다.

```plaintext
# Google OAuth 설정
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# 카카오 OAuth 설정
KAKAO_CLIENT_ID=your_kakao_rest_api_key_here
KAKAO_CLIENT_SECRET=your_kakao_client_secret_here

# 세션 시크릿 키 (프로덕션에서는 랜덤한 복잡한 문자열을 사용하세요)
SESSION_SECRET=your_secret_session_key_here

# 포트 설정
PORT=3000
```

## ⚙️ **3단계: 서버에 카카오 OAuth 전략 추가**

현재 server.js 파일을 확인하고 카카오 OAuth 전략을 추가하겠습니다.

이제 서버에 카카오 OAuth 전략을 추가하겠습니다. 먼저 imports와 전략 설정을 추가하겠습니다.

```javascript
const express = require('express');
const session = require('express-session');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const KakaoStrategy = require('passport-kakao').Strategy;
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// 세션 설정
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // HTTPS를 사용할 경우 true로 설정
    maxAge: 24 * 60 * 60 * 1000 // 24시간
  }
}));

// Passport 초기화
app.use(passport.initialize());
app.use(passport.session());

// Google OAuth 전략 설정
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: "/auth/google/callback"
}, async (accessToken, refreshToken, profile, done) => {
  try {
    // 실제 애플리케이션에서는 데이터베이스에 사용자 정보를 저장
    const user = {
      id: profile.id,
      displayName: profile.displayName,
      email: profile.emails[0].value,
      photo: profile.photos[0].value
    };
    return done(null, user);
  } catch (error) {
    return done(error, null);
  }
}));

// 세션에 사용자 정보 저장/복원
passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});

// 정적 파일 제공
app.use(express.static('public'));

// 인증 확인 미들웨어
function isAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/');
}

// 라우트 설정
app.get('/', (req, res) => {
  if (req.isAuthenticated()) {
    res.redirect('/dashboard');
  } else {
    res.sendFile(__dirname + '/public/login.html');
  }
});

// Google OAuth 인증 시작
app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

// Google OAuth 콜백
app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/' }),
  (req, res) => {
    res.redirect('/dashboard');
  }
);

// 대시보드 (인증 필요)
app.get('/dashboard', isAuthenticated, (req, res) => {
  res.sendFile(__dirname + '/public/dashboard.html');
});

// 사용자 정보 API
app.get('/api/user', isAuthenticated, (req, res) => {
  res.json(req.user);
});

// 로그아웃
app.get('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: '로그아웃 중 오류가 발생했습니다.' });
    }
    res.redirect('/');
  });
});

app.listen(PORT, () => {
  console.log(`서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
});
```

이제 Google OAuth 전략 다음에 카카오 OAuth 전략을 추가하겠습니다.

Google OAuth 전략 다음에 카카오 OAuth 전략을 추가하겠습니다.

```javascript
const express = require('express');
const session = require('express-session');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const KakaoStrategy = require('passport-kakao').Strategy;
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// 세션 설정
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // HTTPS를 사용할 경우 true로 설정
    maxAge: 24 * 60 * 60 * 1000 // 24시간
  }
}));

// Passport 초기화
app.use(passport.initialize());
app.use(passport.session());

// Google OAuth 전략 설정
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: "/auth/google/callback"
}, async (accessToken, refreshToken, profile, done) => {
  try {
    // 실제 애플리케이션에서는 데이터베이스에 사용자 정보를 저장
    const user = {
      id: profile.id,
      displayName: profile.displayName,
      email: profile.emails[0].value,
      photo: profile.photos[0].value
    };
    return done(null, user);
  } catch (error) {
    return done(error, null);
  }
}));

// 카카오 OAuth 전략 설정
passport.use(new KakaoStrategy({
  clientID: process.env.KAKAO_CLIENT_ID,
  clientSecret: process.env.KAKAO_CLIENT_SECRET,
  callbackURL: "/auth/kakao/callback"
}, async (accessToken, refreshToken, profile, done) => {
  try {
    // 카카오에서 받은 사용자 정보를 Google과 동일한 형식으로 변환
    const user = {
      id: profile.id,
      displayName: profile.displayName || profile.username,
      email: profile._json.kakao_account?.email || '',
      photo: profile._json.kakao_account?.profile?.profile_image_url || '',
      provider: 'kakao'
    };
    return done(null, user);
  } catch (error) {
    return done(error, null);
  }
}));

// 세션에 사용자 정보 저장/복원
passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});

// 정적 파일 제공
app.use(express.static('public'));

// 인증 확인 미들웨어
function isAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/');
}

// 라우트 설정
app.get('/', (req, res) => {
  if (req.isAuthenticated()) {
    res.redirect('/dashboard');
  } else {
    res.sendFile(__dirname + '/public/login.html');
  }
});

// Google OAuth 인증 시작
app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

// Google OAuth 콜백
app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/' }),
  (req, res) => {
    res.redirect('/dashboard');
  }
);

// 대시보드 (인증 필요)
app.get('/dashboard', isAuthenticated, (req, res) => {
  res.sendFile(__dirname + '/public/dashboard.html');
});

// 사용자 정보 API
app.get('/api/user', isAuthenticated, (req, res) => {
  res.json(req.user);
});

// 로그아웃
app.get('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: '로그아웃 중 오류가 발생했습니다.' });
    }
    res.redirect('/');
  });
});

app.listen(PORT, () => {
  console.log(`서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
});
```

Google OAuth 전략에도 provider 정보를 추가해서 일관성을 맞추겠습니다.

```javascript
const express = require('express');
const session = require('express-session');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const KakaoStrategy = require('passport-kakao').Strategy;
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// 세션 설정
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // HTTPS를 사용할 경우 true로 설정
    maxAge: 24 * 60 * 60 * 1000 // 24시간
  }
}));

// Passport 초기화
app.use(passport.initialize());
app.use(passport.session());

// Google OAuth 전략 설정
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: "/auth/google/callback"
}, async (accessToken, refreshToken, profile, done) => {
  try {
    // 실제 애플리케이션에서는 데이터베이스에 사용자 정보를 저장
    const user = {
      id: profile.id,
      displayName: profile.displayName,
      email: profile.emails[0].value,
      photo: profile.photos[0].value,
      provider: 'google'
    };
    return done(null, user);
  } catch (error) {
    return done(error, null);
  }
}));

// 카카오 OAuth 전략 설정
passport.use(new KakaoStrategy({
  clientID: process.env.KAKAO_CLIENT_ID,
  clientSecret: process.env.KAKAO_CLIENT_SECRET,
  callbackURL: "/auth/kakao/callback"
}, async (accessToken, refreshToken, profile, done) => {
  try {
    // 카카오에서 받은 사용자 정보를 Google과 동일한 형식으로 변환
    const user = {
      id: profile.id,
      displayName: profile.displayName || profile.username,
      email: profile._json.kakao_account?.email || '',
      photo: profile._json.kakao_account?.profile?.profile_image_url || '',
      provider: 'kakao'
    };
    return done(null, user);
  } catch (error) {
    return done(error, null);
  }
}));

// 세션에 사용자 정보 저장/복원
passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});

// 정적 파일 제공
app.use(express.static('public'));

// 인증 확인 미들웨어
function isAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/');
}

// 라우트 설정
app.get('/', (req, res) => {
  if (req.isAuthenticated()) {
    res.redirect('/dashboard');
  } else {
    res.sendFile(__dirname + '/public/login.html');
  }
});

// Google OAuth 인증 시작
app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

// Google OAuth 콜백
app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/' }),
  (req, res) => {
    res.redirect('/dashboard');
  }
);

// 대시보드 (인증 필요)
app.get('/dashboard', isAuthenticated, (req, res) => {
  res.sendFile(__dirname + '/public/dashboard.html');
});

// 사용자 정보 API
app.get('/api/user', isAuthenticated, (req, res) => {
  res.json(req.user);
});

// 로그아웃
app.get('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: '로그아웃 중 오류가 발생했습니다.' });
    }
    res.redirect('/');
  });
});

app.listen(PORT, () => {
  console.log(`서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
});
```

## 🛣️ **4단계: 카카오 인증 라우트 추가**

현재 Google 로그인 라우트가 어디에 있는지 확인하고 카카오 라우트를 추가하겠습니다.

Google 인증 라우트 부분을 확인하고 카카오 라우트를 추가하겠습니다.

Google OAuth 라우트 다음에 카카오 OAuth 라우트를 추가하겠습니다.

```javascript
const express = require('express');
const session = require('express-session');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const KakaoStrategy = require('passport-kakao').Strategy;
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// 세션 설정
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // HTTPS를 사용할 경우 true로 설정
    maxAge: 24 * 60 * 60 * 1000 // 24시간
  }
}));

// Passport 초기화
app.use(passport.initialize());
app.use(passport.session());

// Google OAuth 전략 설정
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: "/auth/google/callback"
}, async (accessToken, refreshToken, profile, done) => {
  try {
    // 실제 애플리케이션에서는 데이터베이스에 사용자 정보를 저장
    const user = {
      id: profile.id,
      displayName: profile.displayName,
      email: profile.emails[0].value,
      photo: profile.photos[0].value,
      provider: 'google'
    };
    return done(null, user);
  } catch (error) {
    return done(error, null);
  }
}));

// 카카오 OAuth 전략 설정
passport.use(new KakaoStrategy({
  clientID: process.env.KAKAO_CLIENT_ID,
  clientSecret: process.env.KAKAO_CLIENT_SECRET,
  callbackURL: "/auth/kakao/callback"
}, async (accessToken, refreshToken, profile, done) => {
  try {
    // 카카오에서 받은 사용자 정보를 Google과 동일한 형식으로 변환
    const user = {
      id: profile.id,
      displayName: profile.displayName || profile.username,
      email: profile._json.kakao_account?.email || '',
      photo: profile._json.kakao_account?.profile?.profile_image_url || '',
      provider: 'kakao'
    };
    return done(null, user);
  } catch (error) {
    return done(error, null);
  }
}));

// 세션에 사용자 정보 저장/복원
passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});

// 정적 파일 제공
app.use(express.static('public'));

// 인증 확인 미들웨어
function isAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/');
}

// 라우트 설정
app.get('/', (req, res) => {
  if (req.isAuthenticated()) {
    res.redirect('/dashboard');
  } else {
    res.sendFile(__dirname + '/public/login.html');
  }
});

// Google OAuth 인증 시작
app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

// Google OAuth 콜백
app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/' }),
  (req, res) => {
    res.redirect('/dashboard');
  }
);

// 카카오 OAuth 인증 시작
app.get('/auth/kakao',
  passport.authenticate('kakao')
);

// 카카오 OAuth 콜백
app.get('/auth/kakao/callback',
  passport.authenticate('kakao', { failureRedirect: '/' }),
  (req, res) => {
    res.redirect('/dashboard');
  }
);

// 대시보드 (인증 필요)
app.get('/dashboard', isAuthenticated, (req, res) => {
  res.sendFile(__dirname + '/public/dashboard.html');
});

// 사용자 정보 API
app.get('/api/user', isAuthenticated, (req, res) => {
  res.json(req.user);
});

// 로그아웃
app.get('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: '로그아웃 중 오류가 발생했습니다.' });
    }
    res.redirect('/');
  });
});

app.listen(PORT, () => {
  console.log(`서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
});
```

## 🎨 **5단계: 로그인 페이지에 카카오 로그인 버튼 추가**

현재 로그인 페이지를 확인하고 카카오 로그인 버튼을 추가하겠습니다.

로그인 페이지에 카카오 로그인 버튼을 추가하겠습니다. 카카오 브랜딩 가이드라인에 맞춰 노란색 버튼으로 만들겠습니다.

```html
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>OAuth 로그인</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
        }
        
        .login-container {
            background: white;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 15px 30px rgba(0, 0, 0, 0.1);
            text-align: center;
            max-width: 400px;
            width: 100%;
        }
        
        h1 {
            color: #333;
            margin-bottom: 30px;
            font-size: 2em;
        }
        
        .google-btn {
            background-color: #4285f4;
            color: white;
            border: none;
            padding: 15px 30px;
            border-radius: 5px;
            font-size: 16px;
            cursor: pointer;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 10px;
            transition: background-color 0.3s;
        }
        
        .google-btn:hover {
            background-color: #3367d6;
        }
        
        .google-icon {
            width: 20px;
            height: 20px;
            background: white;
            border-radius: 2px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            color: #4285f4;
        }
        
        .description {
            margin-bottom: 30px;
            color: #666;
            line-height: 1.6;
        }

        .login-buttons {
            display: flex;
            flex-direction: column;
            gap: 15px;
            align-items: center;
        }

        .kakao-btn {
            background-color: #FEE500;
            color: #191919;
            border: none;
            padding: 15px 30px;
            border-radius: 5px;
            font-size: 16px;
            cursor: pointer;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 10px;
            transition: background-color 0.3s;
            font-weight: 600;
        }

        .kakao-btn:hover {
            background-color: #FDD835;
        }

        .kakao-icon {
            width: 20px;
            height: 20px;
            background: #191919;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            color: #FEE500;
            font-size: 12px;
        }
    </style>
</head>
<body>
    <div class="login-container">
        <h1>OAuth 로그인</h1>
        <p class="description">
            Google 계정을 사용하여 안전하게 로그인하세요.<br>
            간편하고 빠른 인증을 제공합니다.
        </p>
        <a href="/auth/google" class="google-btn">
            <span class="google-icon">G</span>
            Google로 로그인
        </a>
    </div>
</body>
</html>
```

이제 HTML 부분에서 설명 텍스트를 업데이트하고 카카오 로그인 버튼을 추가하겠습니다.

```html
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>OAuth 로그인</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
        }
        
        .login-container {
            background: white;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 15px 30px rgba(0, 0, 0, 0.1);
            text-align: center;
            max-width: 400px;
            width: 100%;
        }
        
        h1 {
            color: #333;
            margin-bottom: 30px;
            font-size: 2em;
        }
        
        .google-btn {
            background-color: #4285f4;
            color: white;
            border: none;
            padding: 15px 30px;
            border-radius: 5px;
            font-size: 16px;
            cursor: pointer;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 10px;
            transition: background-color 0.3s;
        }
        
        .google-btn:hover {
            background-color: #3367d6;
        }
        
        .google-icon {
            width: 20px;
            height: 20px;
            background: white;
            border-radius: 2px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            color: #4285f4;
        }
        
        .description {
            margin-bottom: 30px;
            color: #666;
            line-height: 1.6;
        }

        .login-buttons {
            display: flex;
            flex-direction: column;
            gap: 15px;
            align-items: center;
        }

        .kakao-btn {
            background-color: #FEE500;
            color: #191919;
            border: none;
            padding: 15px 30px;
            border-radius: 5px;
            font-size: 16px;
            cursor: pointer;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 10px;
            transition: background-color 0.3s;
            font-weight: 600;
        }

        .kakao-btn:hover {
            background-color: #FDD835;
        }

        .kakao-icon {
            width: 20px;
            height: 20px;
            background: #191919;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            color: #FEE500;
            font-size: 12px;
        }
    </style>
</head>
<body>
    <div class="login-container">
        <h1>OAuth 로그인</h1>
        <p class="description">
            Google 또는 카카오 계정을 사용하여 안전하게 로그인하세요.<br>
            간편하고 빠른 인증을 제공합니다.
        </p>
        <div class="login-buttons">
            <a href="/auth/google" class="google-btn">
                <span class="google-icon">G</span>
                Google로 로그인
            </a>
            <a href="/auth/kakao" class="kakao-btn">
                <span class="kakao-icon">K</span>
                카카오로 로그인
            </a>
        </div>
    </div>
</body>
</html>
```

## 📊 **6단계: 대시보드에서 로그인 제공자 표시**

대시보드 페이지에서 어떤 로그인 제공자(Google/카카오)를 사용했는지 표시하도록 업데이트하겠습니다.

대시보드의 "로그인 방법" 부분을 동적으로 업데이트하도록 JavaScript를 수정하겠습니다.

```html
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>대시보드</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 0;
            background-color: #f5f5f5;
            min-height: 100vh;
        }
        
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px 0;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }
        
        .header-content {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        
        .user-info {
            display: flex;
            align-items: center;
            gap: 15px;
        }
        
        .user-avatar {
            width: 50px;
            height: 50px;
            border-radius: 50%;
            border: 2px solid white;
        }
        
        .user-details h2 {
            margin: 0;
            font-size: 1.2em;
        }
        
        .user-details p {
            margin: 5px 0 0;
            opacity: 0.9;
            font-size: 0.9em;
        }
        
        .logout-btn {
            background: rgba(255, 255, 255, 0.2);
            color: white;
            border: 1px solid rgba(255, 255, 255, 0.3);
            padding: 10px 20px;
            border-radius: 5px;
            text-decoration: none;
            transition: background-color 0.3s;
        }
        
        .logout-btn:hover {
            background: rgba(255, 255, 255, 0.3);
        }
        
        .container {
            max-width: 1200px;
            margin: 40px auto;
            padding: 0 20px;
        }
        
        .welcome-card {
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
            margin-bottom: 30px;
        }
        
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-top: 30px;
        }
        
        .stat-card {
            background: white;
            padding: 25px;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
            text-align: center;
        }
        
        .stat-card h3 {
            margin: 0 0 10px;
            color: #667eea;
            font-size: 1.1em;
        }
        
        .stat-card p {
            margin: 0;
            color: #666;
            font-size: 2em;
            font-weight: bold;
        }
        
        .loading {
            text-align: center;
            color: #666;
            font-style: italic;
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="header-content">
            <div class="user-info">
                <img id="userAvatar" class="user-avatar" src="" alt="User Avatar">
                <div class="user-details">
                    <h2 id="userName">로딩 중...</h2>
                    <p id="userEmail">로딩 중...</p>
                </div>
            </div>
            <a href="/logout" class="logout-btn">로그아웃</a>
        </div>
    </div>
    
    <div class="container">
        <div class="welcome-card">
            <h1>환영합니다! 🎉</h1>
            <p>Google OAuth를 통해 성공적으로 로그인되었습니다. 이 대시보드에서 사용자 정보를 확인할 수 있습니다.</p>
        </div>
        
        <div class="stats-grid">
            <div class="stat-card">
                <h3>로그인 방법</h3>
                <p id="loginProvider">로딩 중...</p>
            </div>
            <div class="stat-card">
                <h3>세션 상태</h3>
                <p>활성</p>
            </div>
            <div class="stat-card">
                <h3>보안 수준</h3>
                <p>높음</p>
            </div>
        </div>
    </div>

    <script>
        // 사용자 정보 로드
        async function loadUserInfo() {
            try {
                const response = await fetch('/api/user');
                if (response.ok) {
                    const user = await response.json();
                    document.getElementById('userName').textContent = user.displayName;
                    document.getElementById('userEmail').textContent = user.email;
                    document.getElementById('userAvatar').src = user.photo;
                } else {
                    console.error('사용자 정보를 불러올 수 없습니다.');
                }
            } catch (error) {
                console.error('오류 발생:', error);
            }
        }

        // 페이지 로드 시 사용자 정보 로드
        document.addEventListener('DOMContentLoaded', loadUserInfo);
    </script>
</body>
</html>
```

환영 메시지를 더 일반적으로 수정하고, JavaScript에서 로그인 제공자 정보를 업데이트하도록 수정하겠습니다.

```html
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>대시보드</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 0;
            background-color: #f5f5f5;
            min-height: 100vh;
        }
        
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px 0;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }
        
        .header-content {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        
        .user-info {
            display: flex;
            align-items: center;
            gap: 15px;
        }
        
        .user-avatar {
            width: 50px;
            height: 50px;
            border-radius: 50%;
            border: 2px solid white;
        }
        
        .user-details h2 {
            margin: 0;
            font-size: 1.2em;
        }
        
        .user-details p {
            margin: 5px 0 0;
            opacity: 0.9;
            font-size: 0.9em;
        }
        
        .logout-btn {
            background: rgba(255, 255, 255, 0.2);
            color: white;
            border: 1px solid rgba(255, 255, 255, 0.3);
            padding: 10px 20px;
            border-radius: 5px;
            text-decoration: none;
            transition: background-color 0.3s;
        }
        
        .logout-btn:hover {
            background: rgba(255, 255, 255, 0.3);
        }
        
        .container {
            max-width: 1200px;
            margin: 40px auto;
            padding: 0 20px;
        }
        
        .welcome-card {
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
            margin-bottom: 30px;
        }
        
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-top: 30px;
        }
        
        .stat-card {
            background: white;
            padding: 25px;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
            text-align: center;
        }
        
        .stat-card h3 {
            margin: 0 0 10px;
            color: #667eea;
            font-size: 1.1em;
        }
        
        .stat-card p {
            margin: 0;
            color: #666;
            font-size: 2em;
            font-weight: bold;
        }
        
        .loading {
            text-align: center;
            color: #666;
            font-style: italic;
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="header-content">
            <div class="user-info">
                <img id="userAvatar" class="user-avatar" src="" alt="User Avatar">
                <div class="user-details">
                    <h2 id="userName">로딩 중...</h2>
                    <p id="userEmail">로딩 중...</p>
                </div>
            </div>
            <a href="/logout" class="logout-btn">로그아웃</a>
        </div>
    </div>
    
    <div class="container">
        <div class="welcome-card">
            <h1>환영합니다! 🎉</h1>
            <p>OAuth를 통해 성공적으로 로그인되었습니다. 이 대시보드에서 사용자 정보를 확인할 수 있습니다.</p>
        </div>
        
        <div class="stats-grid">
            <div class="stat-card">
                <h3>로그인 방법</h3>
                <p id="loginProvider">로딩 중...</p>
            </div>
            <div class="stat-card">
                <h3>세션 상태</h3>
                <p>활성</p>
            </div>
            <div class="stat-card">
                <h3>보안 수준</h3>
                <p>높음</p>
            </div>
        </div>
    </div>

    <script>
        // 사용자 정보 로드
        async function loadUserInfo() {
            try {
                const response = await fetch('/api/user');
                if (response.ok) {
                    const user = await response.json();
                    document.getElementById('userName').textContent = user.displayName;
                    document.getElementById('userEmail').textContent = user.email;
                    document.getElementById('userAvatar').src = user.photo;
                } else {
                    console.error('사용자 정보를 불러올 수 없습니다.');
                }
            } catch (error) {
                console.error('오류 발생:', error);
            }
        }

        // 페이지 로드 시 사용자 정보 로드
        document.addEventListener('DOMContentLoaded', loadUserInfo);
    </script>
</body>
</html>
```

이제 JavaScript 부분에서 로그인 제공자 정보를 표시하도록 수정하겠습니다.

```html
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>대시보드</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 0;
            background-color: #f5f5f5;
            min-height: 100vh;
        }
        
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px 0;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }
        
        .header-content {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        
        .user-info {
            display: flex;
            align-items: center;
            gap: 15px;
        }
        
        .user-avatar {
            width: 50px;
            height: 50px;
            border-radius: 50%;
            border: 2px solid white;
        }
        
        .user-details h2 {
            margin: 0;
            font-size: 1.2em;
        }
        
        .user-details p {
            margin: 5px 0 0;
            opacity: 0.9;
            font-size: 0.9em;
        }
        
        .logout-btn {
            background: rgba(255, 255, 255, 0.2);
            color: white;
            border: 1px solid rgba(255, 255, 255, 0.3);
            padding: 10px 20px;
            border-radius: 5px;
            text-decoration: none;
            transition: background-color 0.3s;
        }
        
        .logout-btn:hover {
            background: rgba(255, 255, 255, 0.3);
        }
        
        .container {
            max-width: 1200px;
            margin: 40px auto;
            padding: 0 20px;
        }
        
        .welcome-card {
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
            margin-bottom: 30px;
        }
        
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-top: 30px;
        }
        
        .stat-card {
            background: white;
            padding: 25px;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
            text-align: center;
        }
        
        .stat-card h3 {
            margin: 0 0 10px;
            color: #667eea;
            font-size: 1.1em;
        }
        
        .stat-card p {
            margin: 0;
            color: #666;
            font-size: 2em;
            font-weight: bold;
        }
        
        .loading {
            text-align: center;
            color: #666;
            font-style: italic;
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="header-content">
            <div class="user-info">
                <img id="userAvatar" class="user-avatar" src="" alt="User Avatar">
                <div class="user-details">
                    <h2 id="userName">로딩 중...</h2>
                    <p id="userEmail">로딩 중...</p>
                </div>
            </div>
            <a href="/logout" class="logout-btn">로그아웃</a>
        </div>
    </div>
    
    <div class="container">
        <div class="welcome-card">
            <h1>환영합니다! 🎉</h1>
            <p>OAuth를 통해 성공적으로 로그인되었습니다. 이 대시보드에서 사용자 정보를 확인할 수 있습니다.</p>
        </div>
        
        <div class="stats-grid">
            <div class="stat-card">
                <h3>로그인 방법</h3>
                <p id="loginProvider">로딩 중...</p>
            </div>
            <div class="stat-card">
                <h3>세션 상태</h3>
                <p>활성</p>
            </div>
            <div class="stat-card">
                <h3>보안 수준</h3>
                <p>높음</p>
            </div>
        </div>
    </div>

    <script>
        // 사용자 정보 로드
        async function loadUserInfo() {
            try {
                const response = await fetch('/api/user');
                if (response.ok) {
                    const user = await response.json();
                    document.getElementById('userName').textContent = user.displayName;
                    document.getElementById('userEmail').textContent = user.email;
                    document.getElementById('userAvatar').src = user.photo;
                    
                    // 로그인 제공자 표시
                    const providerName = user.provider === 'google' ? 'Google OAuth' : 
                                        user.provider === 'kakao' ? '카카오 OAuth' : 'OAuth';
                    document.getElementById('loginProvider').textContent = providerName;
                } else {
                    console.error('사용자 정보를 불러올 수 없습니다.');
                }
            } catch (error) {
                console.error('오류 발생:', error);
            }
        }

        // 페이지 로드 시 사용자 정보 로드
        document.addEventListener('DOMContentLoaded', loadUserInfo);
    </script>
</body>
</html>
```

## 📖 **7단계: README.md 업데이트 (카카오 설정 가이드 추가)**

README.md 파일을 업데이트해서 카카오 OAuth 설정 가이드를 추가하겠습니다.

README.md 파일을 업데이트해서 멀티 OAuth 지원과 카카오 설정 가이드를 추가하겠습니다.

```markdown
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

#### 환경 변수 설정

1. `.env.example` 파일을 복사하여 `.env` 파일 생성:
   ```bash
   copy .env.example .env
   ```

2. `.env` 파일에 Google OAuth 정보 입력:
   ```
   GOOGLE_CLIENT_ID=여기에_클라이언트_ID_입력
   GOOGLE_CLIENT_SECRET=여기에_클라이언트_시크릿_입력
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
├── .env.example           # 환경 변수 예제
├── public/
│   ├── login.html         # 로그인 페이지
│   └── dashboard.html     # 대시보드 페이지
└── README.md              # 프로젝트 설명서
```

## 🔧 주요 기능

- ✅ Google OAuth 2.0 인증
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
- `GET /dashboard` - 대시보드 (인증 필요)
- `GET /api/user` - 현재 사용자 정보 (JSON)
- `GET /logout` - 로그아웃

## 🐛 문제 해결

### 자주 발생하는 오류

1. **redirect_uri_mismatch**: Google Cloud Console에서 설정한 리다이렉션 URI가 일치하지 않음
2. **invalid_client**: 클라이언트 ID 또는 시크릿이 올바르지 않음
3. **Access blocked**: OAuth 동의 화면이 올바르게 설정되지 않음

### 해결 방법

1. Google Cloud Console에서 OAuth 설정을 다시 확인
2. `.env` 파일의 값들이 올바른지 확인
3. 서버를 재시작하고 다시 시도

## 📚 추가 학습 자료

- [Google OAuth 2.0 문서](https://developers.google.com/identity/protocols/oauth2)
- [Passport.js 문서](http://www.passportjs.org/)
- [Express.js 세션 가이드](https://github.com/expressjs/session)

## 🤝 기여하기

이 프로젝트는 학습 목적으로 만들어졌습니다. 개선사항이나 버그 리포트는 언제든 환영합니다!
```

Google OAuth 설정 다음에 카카오 OAuth 설정 가이드를 추가하겠습니다.

```markdown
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

1. `.env.example` 파일을 복사하여 `.env` 파일 생성:
   ```bash
   copy .env.example .env
   ```

2. `.env` 파일에 Google OAuth 정보 입력:
   ```
   GOOGLE_CLIENT_ID=여기에_클라이언트_ID_입력
   GOOGLE_CLIENT_SECRET=여기에_클라이언트_시크릿_입력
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
├── .env.example           # 환경 변수 예제
├── public/
│   ├── login.html         # 로그인 페이지
│   └── dashboard.html     # 대시보드 페이지
└── README.md              # 프로젝트 설명서
```

## 🔧 주요 기능

- ✅ Google OAuth 2.0 인증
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
- `GET /dashboard` - 대시보드 (인증 필요)
- `GET /api/user` - 현재 사용자 정보 (JSON)
- `GET /logout` - 로그아웃

## 🐛 문제 해결

### 자주 발생하는 오류

1. **redirect_uri_mismatch**: Google Cloud Console에서 설정한 리다이렉션 URI가 일치하지 않음
2. **invalid_client**: 클라이언트 ID 또는 시크릿이 올바르지 않음
3. **Access blocked**: OAuth 동의 화면이 올바르게 설정되지 않음

### 해결 방법

1. Google Cloud Console에서 OAuth 설정을 다시 확인
2. `.env` 파일의 값들이 올바른지 확인
3. 서버를 재시작하고 다시 시도

## 📚 추가 학습 자료

- [Google OAuth 2.0 문서](https://developers.google.com/identity/protocols/oauth2)
- [Passport.js 문서](http://www.passportjs.org/)
- [Express.js 세션 가이드](https://github.com/expressjs/session)

## 🤝 기여하기

이 프로젝트는 학습 목적으로 만들어졌습니다. 개선사항이나 버그 리포트는 언제든 환영합니다!
```

환경 변수 설정 부분을 업데이트해서 카카오 설정도 포함하도록 수정하겠습니다.

```markdown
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
├── .env.example           # 환경 변수 예제
├── public/
│   ├── login.html         # 로그인 페이지
│   └── dashboard.html     # 대시보드 페이지
└── README.md              # 프로젝트 설명서
```

## 🔧 주요 기능

- ✅ Google OAuth 2.0 인증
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
- `GET /dashboard` - 대시보드 (인증 필요)
- `GET /api/user` - 현재 사용자 정보 (JSON)
- `GET /logout` - 로그아웃

## 🐛 문제 해결

### 자주 발생하는 오류

1. **redirect_uri_mismatch**: Google Cloud Console에서 설정한 리다이렉션 URI가 일치하지 않음
2. **invalid_client**: 클라이언트 ID 또는 시크릿이 올바르지 않음
3. **Access blocked**: OAuth 동의 화면이 올바르게 설정되지 않음

### 해결 방법

1. Google Cloud Console에서 OAuth 설정을 다시 확인
2. `.env` 파일의 값들이 올바른지 확인
3. 서버를 재시작하고 다시 시도

## 📚 추가 학습 자료

- [Google OAuth 2.0 문서](https://developers.google.com/identity/protocols/oauth2)
- [Passport.js 문서](http://www.passportjs.org/)
- [Express.js 세션 가이드](https://github.com/expressjs/session)

## 🤝 기여하기

이 프로젝트는 학습 목적으로 만들어졌습니다. 개선사항이나 버그 리포트는 언제든 환영합니다!
```

주요 기능과 API 엔드포인트 섹션도 업데이트하겠습니다.

주요 기능 부분을 업데이트하고 환경 변수 파일명을 수정하겠습니다.

```markdown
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
- `GET /dashboard` - 대시보드 (인증 필요)
- `GET /api/user` - 현재 사용자 정보 (JSON)
- `GET /logout` - 로그아웃

## 🐛 문제 해결

### 자주 발생하는 오류

1. **redirect_uri_mismatch**: Google Cloud Console에서 설정한 리다이렉션 URI가 일치하지 않음
2. **invalid_client**: 클라이언트 ID 또는 시크릿이 올바르지 않음
3. **Access blocked**: OAuth 동의 화면이 올바르게 설정되지 않음

### 해결 방법

1. Google Cloud Console에서 OAuth 설정을 다시 확인
2. `.env` 파일의 값들이 올바른지 확인
3. 서버를 재시작하고 다시 시도

## 📚 추가 학습 자료

- [Google OAuth 2.0 문서](https://developers.google.com/identity/protocols/oauth2)
- [Passport.js 문서](http://www.passportjs.org/)
- [Express.js 세션 가이드](https://github.com/expressjs/session)

## 🤝 기여하기

이 프로젝트는 학습 목적으로 만들어졌습니다. 개선사항이나 버그 리포트는 언제든 환영합니다!
```

```markdown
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
- `GET /dashboard` - 대시보드 (인증 필요)
- `GET /api/user` - 현재 사용자 정보 (JSON)
- `GET /logout` - 로그아웃

## 🐛 문제 해결

### 자주 발생하는 오류

1. **redirect_uri_mismatch**: Google Cloud Console에서 설정한 리다이렉션 URI가 일치하지 않음
2. **invalid_client**: 클라이언트 ID 또는 시크릿이 올바르지 않음
3. **Access blocked**: OAuth 동의 화면이 올바르게 설정되지 않음

### 해결 방법

1. Google Cloud Console에서 OAuth 설정을 다시 확인
2. `.env` 파일의 값들이 올바른지 확인
3. 서버를 재시작하고 다시 시도

## 📚 추가 학습 자료

- [Google OAuth 2.0 문서](https://developers.google.com/identity/protocols/oauth2)
- [Passport.js 문서](http://www.passportjs.org/)
- [Express.js 세션 가이드](https://github.com/expressjs/session)

## 🤝 기여하기

이 프로젝트는 학습 목적으로 만들어졌습니다. 개선사항이나 버그 리포트는 언제든 환영합니다!
```

API 엔드포인트 부분도 업데이트하겠습니다.

```markdown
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

1. **redirect_uri_mismatch**: Google Cloud Console에서 설정한 리다이렉션 URI가 일치하지 않음
2. **invalid_client**: 클라이언트 ID 또는 시크릿이 올바르지 않음
3. **Access blocked**: OAuth 동의 화면이 올바르게 설정되지 않음

### 해결 방법

1. Google Cloud Console에서 OAuth 설정을 다시 확인
2. `.env` 파일의 값들이 올바른지 확인
3. 서버를 재시작하고 다시 시도

## 📚 추가 학습 자료

- [Google OAuth 2.0 문서](https://developers.google.com/identity/protocols/oauth2)
- [Passport.js 문서](http://www.passportjs.org/)
- [Express.js 세션 가이드](https://github.com/expressjs/session)

## 🤝 기여하기

이 프로젝트는 학습 목적으로 만들어졌습니다. 개선사항이나 버그 리포트는 언제든 환영합니다!
```

문제 해결 부분에 카카오 관련 오류들도 추가하겠습니다.

```markdown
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
- [Passport.js 문서](http://www.passportjs.org/)
- [Express.js 세션 가이드](https://github.com/expressjs/session)

## 🤝 기여하기

이 프로젝트는 학습 목적으로 만들어졌습니다. 개선사항이나 버그 리포트는 언제든 환영합니다!
```

마지막으로 추가 학습 자료에 카카오 관련 문서도 추가하겠습니다.

```markdown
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
```

## ✅ **카카오 로그인 추가 완료!**

모든 단계가 성공적으로 완료되었습니다! 프로젝트 구조를 확인해보겠습니다.

## 🎉 **카카오 로그인 통합 완료!**

### ✅ **완료된 작업들**

1. ✅ **passport-kakao 패키지 설치**
2. ✅ **환경 변수 설정 업데이트** (`env.example`에 카카오 OAuth 키 추가)
3. ✅ **서버에 카카오 OAuth 전략 추가** (`server.js`)
4. ✅ **카카오 인증 라우트 추가** (`/auth/kakao`, `/auth/kakao/callback`)
5. ✅ **로그인 페이지에 카카오 버튼 추가** (노란색 카카오 브랜딩)
6. ✅ **대시보드에서 로그인 제공자 표시** (Google/카카오 구분)
7. ✅ **README.md 카카오 설정 가이드 추가**

### 🚀 **다음 단계 (테스트를 위한 설정)**

#### 1. 카카오 개발자 콘솔 설정
1. [카카오 개발자 콘솔](https://developers.kakao.com/)에서 앱 생성
2. **카카오 로그인 활성화**
3. **Redirect URI**: `http://localhost:3000/auth/kakao/callback`
4. **동의항목** 설정 (닉네임, 이메일, 프로필 사진)
5. **REST API 키**와 **Client Secret** 복사

#### 2. 환경 변수 파일 생성
```bash
copy env.example .env
```

#### 3. `.env` 파일 수정
```
# Google OAuth 설정
GOOGLE_CLIENT_ID=구글_클라이언트_ID
GOOGLE_CLIENT_SECRET=구글_클라이언트_시크릿

# 카카오 OAuth 설정  
KAKAO_CLIENT_ID=카카오_REST_API_키
KAKAO_CLIENT_SECRET=카카오_클라이언트_시크릿

SESSION_SECRET=랜덤한_문자열
PORT=3000
```

#### 4. 서버 실행 및 테스트
```bash
npm start
```

브라우저에서 `http://localhost:3000`으로 접속하면:
- 🔵 **Google로 로그인** 버튼
- 🟡 **카카오로 로그인** 버튼

둘 다 보이고, 각각 테스트할 수 있습니다!

### 🎯 **구현된 주요 기능**
- ✅ **멀티 OAuth 제공자** (Google + 카카오)
- ✅ **통합 사용자 정보 처리**
- ✅ **로그인 제공자 표시**
- ✅ **카카오 브랜딩 가이드라인 준수**
- ✅ **상세한 설정 가이드**

혹시 테스트 중 문제가 발생하면 README.md의 "문제 해결" 섹션을 참고하시거나 언제든 질문해주세요! 😊

```shellscript
copy env.example .env
```

```plaintext
# Google OAuth 설정
GOOGLE_CLIENT_ID=구글_클라이언트_ID
GOOGLE_CLIENT_SECRET=구글_클라이언트_시크릿

# 카카오 OAuth 설정  
KAKAO_CLIENT_ID=카카오_REST_API_키
KAKAO_CLIENT_SECRET=카카오_클라이언트_시크릿

SESSION_SECRET=랜덤한_문자열
PORT=3000
```

```shellscript
npm start
```

---

**User**

카카오 OAuth 로그인 계정 연동을 하려면 무엇을 해야 하니?

---

**Cursor**

카카오 OAuth 로그인 계정 연동을 위해서는 **카카오 개발자 콘솔**에서 앱을 생성하고 설정해야 합니다. 단계별로 안내해드리겠습니다!

## 🔧 **카카오 개발자 콘솔 설정 단계**

### **1단계: 카카오 개발자 계정 생성 및 로그인**
1. [카카오 개발자 콘솔](https://developers.kakao.com/) 접속
2. 카카오 계정으로 로그인 (없으면 회원가입)

### **2단계: 애플리케이션 생성**
1. **내 애플리케이션** 페이지에서 **애플리케이션 추가하기** 클릭
2. 다음 정보 입력:
   - **앱 이름**: `OAuth 테스트 앱` (원하는 이름)
   - **사업자명**: 개인 개발자 이름 또는 회사명
3. **저장** 클릭

### **3단계: 플랫폼 설정**
1. 생성된 앱 클릭 → **앱 설정** → **플랫폼** 메뉴
2. **Web 플랫폼 등록** 클릭
3. **사이트 도메인** 입력: `http://localhost:3000`
4. **저장** 클릭

### **4단계: 카카오 로그인 활성화**
1. **제품 설정** → **카카오 로그인** 메뉴로 이동
2. **카카오 로그인 활성화** 스위치를 **ON**으로 변경
3. **OpenID Connect 활성화** 스위치도 **ON**으로 변경 (선택사항)

### **5단계: Redirect URI 설정**
1. **카카오 로그인** 페이지에서 **Redirect URI** 섹션 찾기
2. **Redirect URI 등록** 클릭
3. 다음 URI 입력: `http://localhost:3000/auth/kakao/callback`
4. **저장** 클릭

### **6단계: 동의항목 설정**
1. **제품 설정** → **카카오 로그인** → **동의항목** 메뉴
2. 다음 항목들을 설정:
   - **닉네임**: **필수 동의**로 설정
   - **프로필 사진**: **선택 동의**로 설정
   - **카카오계정(이메일)**: **선택 동의**로 설정 (이메일이 필요한 경우)

### **7단계: 앱 키 및 시크릿 발급**
1. **앱 설정** → **앱 키** 메뉴로 이동
2. **REST API 키** 복사 (이게 `KAKAO_CLIENT_ID`입니다)
3. **제품 설정** → **카카오 로그인** → **보안** 메뉴로 이동
4. **Client Secret** 코드 생성 및 **활성화** 설정
5. **Client Secret** 복사 (이게 `KAKAO_CLIENT_SECRET`입니다)

## 📝 **환경 변수 설정**

발급받은 키들을 `.env` 파일에 설정합니다:

```bash
# 1. env.example을 복사해서 .env 파일 생성
copy env.example .env
```

```env
# Google OAuth 설정 (기존)
GOOGLE_CLIENT_ID=구글_클라이언트_ID
GOOGLE_CLIENT_SECRET=구글_클라이언트_시크릿

# 카카오 OAuth 설정 (새로 추가)
KAKAO_CLIENT_ID=여기에_REST_API_키_붙여넣기
KAKAO_CLIENT_SECRET=여기에_Client_Secret_붙여넣기

# 세션 설정
SESSION_SECRET=복잡한_랜덤_문자열
PORT=3000
```

## 🚀 **테스트 실행**

설정이 완료되면:

```bash
npm start
```

브라우저에서 `http://localhost:3000`으로 접속해서 **카카오로 로그인** 버튼을 클릭하면 카카오 로그인 페이지로 리다이렉트됩니다.

## ⚠️ **주의사항**

1. **개발 단계**: 현재는 개발 환경이므로 `http://localhost:3000` 사용
2. **운영 단계**: 실제 서비스 시에는 HTTPS 도메인으로 변경 필요
3. **비즈 앱 전환**: 더 많은 사용자가 이용하려면 비즈 앱으로 전환 필요
4. **개인정보처리방침**: 실제 서비스 시 개인정보처리방침 등록 필요

## 🔍 **설정 확인 체크리스트**

- [ ] 카카오 개발자 콘솔에서 앱 생성
- [ ] Web 플랫폼에 `http://localhost:3000` 등록
- [ ] 카카오 로그인 활성화
- [ ] Redirect URI: `http://localhost:3000/auth/kakao/callback` 등록
- [ ] 동의항목 설정 (닉네임, 프로필 사진, 이메일)
- [ ] REST API 키 복사
- [ ] Client Secret 생성 및 복사
- [ ] `.env` 파일에 키 설정
- [ ] 서버 재시작

설정 중 막히는 부분이 있으면 언제든 질문해주세요! 😊

```shellscript
# 1. env.example을 복사해서 .env 파일 생성
copy env.example .env
```

```plaintext
# Google OAuth 설정 (기존)
GOOGLE_CLIENT_ID=구글_클라이언트_ID
GOOGLE_CLIENT_SECRET=구글_클라이언트_시크릿

# 카카오 OAuth 설정 (새로 추가)
KAKAO_CLIENT_ID=여기에_REST_API_키_붙여넣기
KAKAO_CLIENT_SECRET=여기에_Client_Secret_붙여넣기

# 세션 설정
SESSION_SECRET=복잡한_랜덤_문자열
PORT=3000
```

```shellscript
npm start
```

