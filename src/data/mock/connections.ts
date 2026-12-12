import { Connection } from '../../types';
import { MOCK_STUDENTS } from './students';

export const MOCK_CONNECTIONS: Connection[] = [
  {
    id: 'conn-1',
    studentId: 'student-8',
    student: MOCK_STUDENTS[7], // Priya Nair
    requesterId: 'student-1',
    recipientId: 'student-8',
    status: 'connected',
    connectedSince: 'Aug 04, 2026',
    createdAt: '2026-08-04T10:00:00.000Z',
    mutualConnectionsCount: 8,
    note: 'Connected after SIH 2026 team planning discussions.',
  },
  {
    id: 'conn-2',
    studentId: 'student-2',
    student: MOCK_STUDENTS[1], // Ananya Verma
    requesterId: 'student-1',
    recipientId: 'student-2',
    status: 'connected',
    connectedSince: 'Aug 08, 2026',
    createdAt: '2026-08-08T14:30:00.000Z',
    mutualConnectionsCount: 5,
    note: 'Collaborating on open-source AI evaluation benchmarks.',
  },
  {
    id: 'conn-3',
    studentId: 'student-3',
    student: MOCK_STUDENTS[2], // Rohan Gupta
    requesterId: 'student-1',
    recipientId: 'student-3',
    status: 'requested',
    createdAt: '2026-08-20T11:15:00.000Z',
    mutualConnectionsCount: 4,
    note: 'Sent connection request for UI/UX collaboration on mobile dashboard.',
  },
  {
    id: 'conn-4',
    studentId: 'student-6',
    student: MOCK_STUDENTS[5], // Sneha Kulkarni
    requesterId: 'student-6',
    recipientId: 'student-1',
    status: 'pending_approval',
    createdAt: '2026-08-22T09:45:00.000Z',
    mutualConnectionsCount: 7,
    note: 'Hey! Saw your project on CampusVault. Would love to connect about building the campus marketplace together.',
  },
  {
    id: 'conn-5',
    studentId: 'student-7',
    student: MOCK_STUDENTS[6], // Devansh Singh
    requesterId: 'student-1',
    recipientId: 'student-7',
    status: 'connected',
    connectedSince: 'July 15, 2026',
    createdAt: '2026-07-15T16:20:00.000Z',
    mutualConnectionsCount: 12,
    note: 'Cloud and infrastructure peer.',
  },
  {
    id: 'conn-6',
    studentId: 'student-4',
    student: MOCK_STUDENTS[3], // Ishita Patel
    requesterId: 'student-4',
    recipientId: 'student-2',
    status: 'pending_approval',
    createdAt: '2026-08-25T13:00:00.000Z',
    mutualConnectionsCount: 3,
    note: 'Hi Ananya! Would love to collaborate on computer vision research.',
  },
  {
    id: 'conn-7',
    studentId: 'student-5',
    student: MOCK_STUDENTS[4], // Kabir Mehta
    requesterId: 'student-2',
    recipientId: 'student-5',
    status: 'connected',
    connectedSince: 'Aug 01, 2026',
    createdAt: '2026-08-01T15:00:00.000Z',
    mutualConnectionsCount: 6,
    note: 'Robotics and embedded systems project team.',
  },
];
