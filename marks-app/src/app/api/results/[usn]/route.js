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

// GET /api/results/:usn
export async function GET(request, { params }) {
  const { usn } = await params;
  await connectDB();

  const student = await Student.findOne({ usn: usn.toUpperCase().trim() });
  if (!student) {
    return NextResponse.json({ error: 'No result found for this USN.' }, { status: 404 });
  }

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

  return NextResponse.json({
    usn: student.usn,
    name: student.name,
    rows,
    summary: student.summary,
  });
}

// DELETE /api/results/:usn
export async function DELETE(request, { params }) {
  const { usn } = await params;
  await connectDB();
  const deleted = await Student.findOneAndDelete({ usn: usn.toUpperCase().trim() });
  if (!deleted) {
    return NextResponse.json({ error: 'Student not found.' }, { status: 404 });
  }
  return NextResponse.json({ success: true, message: `Deleted record for ${usn.toUpperCase()}` });
}
