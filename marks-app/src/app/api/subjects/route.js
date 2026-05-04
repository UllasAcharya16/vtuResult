import { NextResponse } from 'next/server';

const SUBJECTS = [
  { id: 1, name: 'Mathematics', maxMarks: 100 },
  { id: 2, name: 'Physics', maxMarks: 100 },
  { id: 3, name: 'Chemistry', maxMarks: 100 },
  { id: 4, name: 'Computer Science', maxMarks: 100 },
  { id: 5, name: 'Electronics', maxMarks: 100 },
  { id: 6, name: 'English', maxMarks: 100 },
];

export async function GET() {
  return NextResponse.json({ subjects: SUBJECTS });
}
