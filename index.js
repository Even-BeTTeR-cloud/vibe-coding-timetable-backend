const dns = require('dns');
// some ISPs in Korea (like KT) have issues resolving MongoDB SRV records in Node.js
dns.setServers(['8.8.8.8', '8.8.4.4']); 


const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const timetableRouter = require('./routers/timetable');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// 미들웨어 설정
app.use(cors());
app.use(express.json());

// MongoDB 연결 설정
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/timetable_db";

mongoose.connect(MONGODB_URI)
  .then(() => console.log('MongoDB 연결 성공 (timetable_db)'))
  .catch((err) => console.error('MongoDB 연결 에러:', err));

// 라우터 연결
app.use('/api/timetable', timetableRouter);

// 기본 루트 라우트
app.get('/', (req, res) => {
  res.send('Timetable MongoDB Backend Server is running!');
});

// 서버 실행
app.listen(PORT, () => {
  console.log(`서버가 포트 ${PORT}번에서 실행 중입니다.`);
  console.log(`CORS 허용: http://127.0.0.1:5500`);
});


