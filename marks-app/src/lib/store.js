// In-memory data store (resets on server restart)
// In production, replace with a real database like MongoDB/PostgreSQL

const SUBJECTS = [
  { id: 1, name: 'Mathematics', maxMarks: 100 },
  { id: 2, name: 'Physics', maxMarks: 100 },
  { id: 3, name: 'Chemistry', maxMarks: 100 },
  { id: 4, name: 'Computer Science', maxMarks: 100 },
  { id: 5, name: 'Electronics', maxMarks: 100 },
  { id: 6, name: 'English', maxMarks: 100 },
];

// Global marks store: { [usn]: { name: string, marks: { [subjectId]: number } } }
const marksStore = {};

export function getSubjects() {
  return SUBJECTS;
}

export function getStudentData(usn) {
  const key = usn.toUpperCase().trim();
  return marksStore[key] || null;
}

export function upsertStudentMarks(usn, studentName, marksMap) {
  const key = usn.toUpperCase().trim();
  if (!marksStore[key]) {
    marksStore[key] = { name: studentName, marks: {} };
  } else {
    marksStore[key].name = studentName;
  }
  marksStore[key].marks = { ...marksStore[key].marks, ...marksMap };
  return marksStore[key];
}

export function getAllStudents() {
  return Object.entries(marksStore).map(([usn, data]) => ({
    usn,
    name: data.name,
    marksEntered: Object.keys(data.marks).length,
  }));
}
