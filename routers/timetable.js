const express = require('express');
const router = express.Router();
const { Subject, MasterGroup, TimetableSlot } = require('../models/schema');

// 1. 전체 데이터 조회 (Initial Load 용)
// GET /api/timetable/all
router.get('/all', async (req, res) => {
    try {
        const subjects = await Subject.find({}, '-_id -__v');
        const groups = await MasterGroup.find({}, '-_id -__v');
        const slots = await TimetableSlot.find({}, '-_id -__v');

        // 프론트엔드 형식(Firebase 스타일)으로 데이터 가공
        const timetableData = {};
        slots.forEach(slot => {
            const key = `${slot.day}-${slot.period}`;
            if (slot.isGroup) {
                timetableData[key] = {
                    isGroup: true,
                    groupName: slot.slotName || "이동 수업",
                    subjects: slot.subjects
                };
            } else if (slot.subjects.length > 0) {
                timetableData[key] = slot.subjects[0];
            }
        });

        res.json({
            masterSubjects: subjects,
            masterGroups: groups,
            timetableData: timetableData
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "데이터 조회 중 오류 발생" });
    }
});

// 2. 새로운 과목 생성
// POST /api/subjects
router.post('/subjects', async (req, res) => {
    try {
        const newSubject = new Subject(req.body);
        await newSubject.save();
        res.status(201).json({ message: "과목 생성 완료" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. 시간표 슬롯 저장 (단일 과목 또는 그룹 배치)
// POST /api/timetable/slot
router.post('/slot', async (req, res) => {
    const { day, period, subjects, slotName, isGroup } = req.body;
    try {
        // 기존 해당 슬롯 업데이트 또는 생성 (upsert)
        await TimetableSlot.findOneAndUpdate(
            { day, period },
            { subjects, slotName, isGroup },
            { upsert: true, new: true }
        );
        res.json({ message: "시간표 저장 완료" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. 과목 삭제 및 관련 시간표 정리
// DELETE /api/subjects/:id
router.delete('/subjects/:id', async (req, res) => {
    const subjectId = req.params.id;
    try {
        // 1. 과목 삭제
        await Subject.findOneAndDelete({ id: subjectId });

        // 2. 시간표 슬롯에서 해당 과목 제거 (Cascade 효과)
        const slots = await TimetableSlot.find({ subjects: subjectId });
        for (const slot of slots) {
            slot.subjects = slot.subjects.filter(s => s !== subjectId);
            if (slot.subjects.length === 0) {
                await TimetableSlot.findByIdAndDelete(slot._id);
            } else {
                // 한 개만 남으면 그룹 해제 처리 등 필요에 따라 로직 추가
                if (slot.subjects.length === 1) slot.isGroup = false;
                await slot.save();
            }
        }

        res.json({ message: "과목 및 관련 데이터 정리 완료" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5. 마스터 그룹 생성
// POST /api/groups
router.post('/groups', async (req, res) => {
    try {
        const newGroup = new MasterGroup(req.body);
        await newGroup.save();
        res.status(201).json({ message: "그룹 생성 완료" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 6. 마스터 그룹 삭제
// DELETE /api/timetable/groups/:name
router.delete('/groups/:name', async (req, res) => {
    const groupName = req.params.name;
    try {
        await MasterGroup.findOneAndDelete({ groupName: groupName });
        res.json({ message: "그룹 삭제 완료" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
