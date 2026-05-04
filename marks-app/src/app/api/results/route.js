import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Student from '@/models/Student';

const SUBJECTS = [
  { id: 1, name: 'Mathematics', maxMarks: 100 },
  { id: 2, name: 'Physics', maxMarks: 100 },
  { id: 3, name: 'Chemistry', maxMarks: 100 },
  { id: 4, name: 'Computer Science', maxMarks: 100 },
  { id: 5, name: 'Electronics', maxMarks: 100 },
  { id: 6, name: 'English', maxMarks: 100 },
];

// ── GET /api/results?usn=XXX  (student view)
// ── GET /api/results           (all students – faculty list)
export async function GET(request) {
  await connectDB();
  const { searchParams } = new URL(request.url);
  const usn = searchParams.get('usn');

  if (usn) {
    const student = await Student.findOne({ usn: usn.toUpperCase().trim() });
    if (!student) {
      return NextResponse.json({ error: 'No result found for this USN.' }, { status: 404 });
    }

    // Build rows (merge DB marks with subject list)
    const rows = SUBJECTS.map((sub) => {
      const dbMark = student.marks.find((m) => m.subjectId === sub.id);
      const obtained = dbMark?.obtainedMarks ?? null;
      let result = 'N/A';
      let grade = 'N/A';
      if (obtained !== null) {
        const pct = (obtained / sub.maxMarks) * 100;
        result = pct >= 40 ? 'PASS' : 'FAIL';
        if (pct >= 90) grade = 'O';
        else if (pct >= 80) grade = 'A+';
        else if (pct >= 70) grade = 'A';
        else if (pct >= 60) grade = 'B+';
        else if (pct >= 50) grade = 'B';
        else if (pct >= 40) grade = 'C';
        else grade = 'F';
      }
      return { subjectId: sub.id, subjectName: sub.name, maxMarks: sub.maxMarks, obtainedMarks: obtained, result, grade };
    });

    const summary = student.summary;
    return NextResponse.json({
      usn: student.usn,
      name: student.name,
      rows,
      summary,
    });
  }

  // Return all students list
  const all = await Student.find({}, 'usn name marks createdAt').sort({ createdAt: -1 });
  const students = all.map((s) => ({
    usn: s.usn,
    name: s.name,
    marksEntered: s.marks.filter((m) => m.obtainedMarks !== null).length,
    createdAt: s.createdAt,
  }));
  return NextResponse.json({ students });
}

// ── POST /api/results — faculty submits/updates marks
export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();
    const { usn, studentName, marks } = body;

    if (!usn || !studentName || !marks) {
      return NextResponse.json({ error: 'Missing required fields: usn, studentName, marks' }, { status: 400 });
    }

    // Validate marks
    const marksArray = [];
    for (const sub of SUBJECTS) {
      const val = marks[sub.id];
      if (val !== undefined && val !== '') {
        const num = Number(val);
        if (isNaN(num) || num < 0 || num > sub.maxMarks) {
          return NextResponse.json(
            { error: `Invalid marks for ${sub.name}. Must be between 0 and ${sub.maxMarks}.` },
            { status: 400 }
          );
        }
        marksArray.push({ subjectId: sub.id, subjectName: sub.name, maxMarks: sub.maxMarks, obtainedMarks: num });
      }
    }

    // Upsert: update if exists, create if not
    const existing = await Student.findOne({ usn: usn.toUpperCase().trim() });

    if (existing) {
      // Update name and merge marks
      existing.name = studentName.trim();
      for (const newMark of marksArray) {
        const idx = existing.marks.findIndex((m) => m.subjectId === newMark.subjectId);
        if (idx >= 0) {
          existing.marks[idx] = newMark;
        } else {
          existing.marks.push(newMark);
        }
      }
      await existing.save();
      return NextResponse.json({ success: true, message: 'Marks updated successfully.', data: existing });
    } else {
      const student = await Student.create({
        usn: usn.toUpperCase().trim(),
        name: studentName.trim(),
        marks: marksArray,
      });
      return NextResponse.json({ success: true, message: 'Marks saved successfully.', data: student }, { status: 201 });
    }
  } catch (err) {
    if (err.code === 11000) {
      return NextResponse.json({ error: 'A student with this USN already exists.' }, { status: 409 });
    }
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
