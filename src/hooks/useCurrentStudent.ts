import { useMemo } from 'react';
import { useAuth } from './useAuth';
import { StudentProfile, YearOfStudy, AvailabilityStatus } from '../types';
import { MOCK_STUDENTS } from '../data/mock/students';
import { AuthorIdentity } from '../services/postService';

export function useCurrentStudent(): {
  currentStudent: StudentProfile | null;
  studentId: string | null;
  authorIdentity: AuthorIdentity | null;
  isAuthenticated: boolean;
} {
  const { user, isAuthenticated } = useAuth();

  const currentStudent = useMemo<StudentProfile | null>(() => {
    if (!user && !isAuthenticated) {
      return null;
    }

    // 1. Check if user has an active customized profile saved in session
    try {
      const saved = sessionStorage.getItem('peerly_student_profile');
      if (saved) {
        const parsed = JSON.parse(saved) as StudentProfile;
        if (parsed && parsed.id) {
          // Keep user names/colleges aligned if authenticated user exists
          if (user) {
            return {
              ...parsed,
              id: parsed.id || user.studentId || user.id,
              name: parsed.name || user.fullName,
              college: parsed.college || (user.collegeName ? user.collegeName.split(',')[0].trim() : 'PSIT Kanpur'),
              avatarSeed: parsed.avatarSeed || user.avatarSeed || 'student',
              avatarBgColor: parsed.avatarBgColor || user.avatarBgColor || '#0B0D10',
              weeklyAvailability: parsed.weeklyAvailability || {
                hoursPerWeek: '10-20',
                slots: ['Weekday Evenings', 'Weekends'],
              },
              workStyleProfile: parsed.workStyleProfile || {
                collaborationMode: 'Hybrid',
                communicationCadence: 'Daily Standups',
                decisionStyle: 'Structured Sprint',
                deadlinePace: 'Early Finisher',
              },
              womenOnlyTeamOptIn: Boolean(parsed.womenOnlyTeamOptIn),
            };
          }
          return parsed;
        }
      }
    } catch {
      // safe fallback
    }

    // 2. If user is linked to an existing mock student (e.g. Aarav, Ananya, Rohan, Ishita)
    if (user?.studentId) {
      const foundMock = MOCK_STUDENTS.find((s) => s.id === user.studentId);
      if (foundMock) {
        return {
          ...foundMock,
          avatarSeed: user.avatarSeed || foundMock.avatarSeed,
          avatarBgColor: user.avatarBgColor || foundMock.avatarBgColor,
        };
      }
    }

    // 3. Construct canonical student identity from authenticated user
    if (user) {
      return {
        id: user.studentId || user.id,
        name: user.fullName,
        avatarSeed: user.avatarSeed || user.fullName.toLowerCase().replace(/\s+/g, '-'),
        avatarBgColor: user.avatarBgColor || '#0B0D10',
        college: user.collegeName ? user.collegeName.split(',')[0].trim() : 'PSIT Kanpur',
        branch: 'Computer Science & Engineering',
        year: '3rd Year' as YearOfStudy,
        rollNumber: user.collegeRollNumber,
        universityRollNumber: user.universityRollNumber,
        headline: 'Student Innovator & Engineer',
        bio: 'Passionate student builder eager to collaborate on hackathons, engineering research, and impactful technology products.',
        skills: ['React', 'TypeScript', 'Node.js', 'Python', 'Tailwind CSS'],
        interests: ['Hackathons', 'Open Source', 'System Design', 'Web Development'],
        goals: ['Collaborate on ambitious college projects', 'Build production-grade software'],
        experienceLevel: 'Intermediate',
        availability: 'Actively Looking' as AvailabilityStatus,
        preferredRoles: ['Full-Stack Developer', 'Frontend Engineer'],
        hackathonsCount: 2,
        projectsCount: 2,
        endorsementsCount: 15,
        status: 'online',
        joinedDate: 'September 2024',
        weeklyAvailability: {
          hoursPerWeek: '10-20',
          slots: ['Weekday Evenings', 'Weekends'],
        },
        workStyleProfile: {
          collaborationMode: 'Hybrid',
          communicationCadence: 'Daily Standups',
          decisionStyle: 'Structured Sprint',
          deadlinePace: 'Early Finisher',
        },
        womenOnlyTeamOptIn: false,
      };
    }

    return null;
  }, [user, isAuthenticated]);

  const studentId = currentStudent ? currentStudent.id : null;

  const authorIdentity = useMemo<AuthorIdentity | null>(() => {
    if (!currentStudent) return null;
    return {
      id: currentStudent.id,
      name: currentStudent.name,
      avatarSeed: currentStudent.avatarSeed,
      avatarBgColor: currentStudent.avatarBgColor,
      college: currentStudent.college,
      branch: `${currentStudent.branch} • ${currentStudent.year}`,
    };
  }, [currentStudent]);

  return {
    currentStudent,
    studentId,
    authorIdentity,
    isAuthenticated,
  };
}
