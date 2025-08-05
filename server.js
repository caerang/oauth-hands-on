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