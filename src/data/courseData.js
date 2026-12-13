export const COURSE_INFO = {
  title: 'FE class',
  program: 'Sem B.Tech-BT+MCE-SectionA5',
  subject: 'RCA (DC-I)',
  room: 'CY-202',
  instructor: 'Dr Harimurugan',
  listedItemsCount: 6,
  listedPeopleCount: 6,
  attendanceNote: 'No attendance recorded yet for this subject.',
};

export const TABS = [
  { id: 'Stream', label: 'Stream' },
  { id: 'Material', label: 'Material' },
  { id: 'Coding', label: 'Network Lab' },
  { id: 'Tutorials', label: 'Focus & Notes' },
  { id: 'Quizzes', label: 'Quizzes' },
  { id: 'Assignments', label: 'To-do' },
  { id: 'Shorts', label: 'Shorts' },
  { id: 'Forms', label: 'Forms' },
  { id: 'Grades', label: 'Grades' },
  { id: 'Forum', label: 'Forum' },
];

export const INITIAL_POSTS = [
  {
    id: 'post-1',
    author: 'Dr Harimurugan',
    initials: 'DH',
    role: 'Instructor',
    time: '4 months ago',
    pinned: true,
    body: 'Test to check the email notification',
    liked: false,
    bookmarked: false,
    comments: [],
    attachment: null,
  },
  {
    id: 'post-2',
    author: 'Mudit Golchha',
    initials: 'MG',
    role: 'Contributor',
    time: '2 months ago',
    pinned: false,
    body: 'Hello students this is todays class notes please go through them',
    liked: false,
    bookmarked: false,
    comments: [],
    attachment: {
      name: 'Two-Port Networks 30 9 26.pptx',
      kind: 'Slides',
      size: '12 MB',
      ext: 'PPT',
      note: 'Lecture slides from the course stream. Connect your institute storage server URL to enable direct file download.',
    },
  },
];

export const INITIAL_MATERIALS = [
  {
    id: 'mat-1',
    title: 'Two-Port Networks 30 9 26.pptx',
    category: 'Slides',
    meta: 'Slides · 12 MB',
    author: 'Mudit Golchha',
    added: '2 months ago',
    description: 'Primary slide deck shared in the FE class stream covering two-port network representations.',
  },
];

export const KNOWN_MEMBERS = [
  { initials: 'DH', name: 'Dr Harimurugan', role: 'Course instructor', tone: 'navy' },
  { initials: 'MG', name: 'Mudit Golchha', role: 'Shared class notes', tone: 'teal' },
];

export const TUFFY_TOPICS = [
  {
    id: 'z-params',
    title: 'Z-Parameters (Open-Circuit)',
    formula: 'V1 = Z11*I1 + Z12*I2,  V2 = Z21*I1 + Z22*I2',
    summary: 'Open-circuit impedance parameters measure voltage response when the opposite port current is set to zero (I2 = 0 for Z11 and Z21; I1 = 0 for Z12 and Z22).',
  },
  {
    id: 'y-params',
    title: 'Y-Parameters (Short-Circuit)',
    formula: 'I1 = Y11*V1 + Y12*V2,  I2 = Y21*V1 + Y22*V2',
    summary: 'Short-circuit admittance parameters relate port currents to port voltages by shorting the opposite port (V2 = 0 or V1 = 0). Useful for parallel-connected networks.',
  },
  {
    id: 'abcd',
    title: 'ABCD (Transmission) Matrix',
    formula: 'V1 = A*V2 - B*I2,  I1 = C*V2 - D*I2',
    summary: 'Transmission parameters cascade cleanly by matrix multiplication when two-port blocks are wired in series along a signal path.',
  },
  {
    id: 'reciprocity',
    title: 'Reciprocity & Symmetry',
    formula: 'Z12 = Z21 (reciprocal),  Z11 = Z22 (symmetric)',
    summary: 'A linear passive bilateral network is reciprocal when Z12 equals Z21 (equivalently AD - BC = 1). It is symmetric when port impedances match (Z11 = Z22, A = D).',
  },
];

export const PRACTICE_QUIZ = [
  {
    id: 'q1',
    question: 'Which condition is used to find Z11 and Z21 of a two-port network?',
    options: [
      'Port 2 is short-circuited (V2 = 0)',
      'Port 2 is open-circuited (I2 = 0)',
      'Port 1 is open-circuited (I1 = 0)',
      'Both ports are shorted simultaneously',
    ],
    answerIndex: 1,
    explanation: 'Setting I2 = 0 opens port 2 so Z11 = V1/I1 and Z21 = V2/I1.',
  },
  {
    id: 'q2',
    question: 'For a reciprocal two-port network expressed in ABCD parameters, what is AD - BC?',
    options: ['0', '-1', '1', 'Z11 / Z22'],
    answerIndex: 2,
    explanation: 'Reciprocity implies the determinant of the transmission matrix satisfies AD - BC = 1.',
  },
  {
    id: 'q3',
    question: 'Which parameter set simplifies analysis when two-port networks are connected in cascade?',
    options: ['Z-parameters', 'Y-parameters', 'ABCD parameters', 'None of the above'],
    answerIndex: 2,
    explanation: 'Cascaded networks multiply their individual ABCD matrices directly.',
  },
];
