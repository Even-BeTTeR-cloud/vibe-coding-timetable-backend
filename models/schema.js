const mongoose = require('mongoose');

// 1. 과목 스키마 (Subjects)
const subjectSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true }, // 'subj-12345' 형식
    name: { type: String, required: true },
    teacher: String,
    room: String,
    color: String,
    createdAt: { type: Date, default: Date.now }
});

// 2. 마스터 그룹 스키마 (Master Groups)
const masterGroupSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true }, // 'group-12345' 형식
    name: { type: String, required: true },
    subjects: [String], // Subject id 들의 배열
    createdAt: { type: Date, default: Date.now }
});

// 3. 시간표 슬롯 스키마 (Timetable Slots)
const timetableSlotSchema = new mongoose.Schema({
    day: { type: Number, required: true }, // 0-4 (월-금)
    period: { type: Number, required: true }, // 1-7 (교시)
    slotName: String, // 이동 수업 시 그룹 이름
    isGroup: { type: Boolean, default: false },
    subjects: [String] // 포함된 과목 id 들 (단일 과목이면 배열에 1개)
});

// 복합 인덱스 (특정 요일/교시는 유니크해야 함)
timetableSlotSchema.index({ day: 1, period: 1 }, { unique: true });

const Subject = mongoose.model('Subject', subjectSchema);
const MasterGroup = mongoose.model('MasterGroup', masterGroupSchema);
const TimetableSlot = mongoose.model('TimetableSlot', timetableSlotSchema);

module.exports = { Subject, MasterGroup, TimetableSlot };
