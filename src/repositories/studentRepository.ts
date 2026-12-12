import { MOCK_STUDENTS } from '../data/mock/students';
import { StudentProfile } from '../types';
import { apiClient, isRemoteApiEnabled } from '../lib/api';

export interface IStudentRepository {
  getAll(): Promise<StudentProfile[]>;
  getById(id: string): Promise<StudentProfile | null>;
  search(query: string, branch?: string, year?: string): Promise<StudentProfile[]>;
  saveProfile(profile: StudentProfile): Promise<StudentProfile>;
}

export class MockStudentRepository implements IStudentRepository {
  private students: StudentProfile[];

  constructor() {
    this.students = [...MOCK_STUDENTS];
    // Check if custom student profile was saved in session
    try {
      const stored = sessionStorage.getItem('peerly_student_profile');
      if (stored) {
        const parsed: StudentProfile = JSON.parse(stored);
        const idx = this.students.findIndex((s) => s.id === parsed.id || s.name === parsed.name);
        if (idx >= 0) {
          this.students[idx] = parsed;
        } else {
          this.students.unshift(parsed);
        }
      }
    } catch {
      // safe fallback
    }
  }

  async getAll(): Promise<StudentProfile[]> {
    return [...this.students];
  }

  async getById(id: string): Promise<StudentProfile | null> {
    const student = this.students.find((s) => s.id === id);
    return student ? { ...student } : null;
  }

  async search(query: string, branch?: string, year?: string): Promise<StudentProfile[]> {
    const q = query.toLowerCase().trim();
    return this.students.filter((s) => {
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.branch.toLowerCase().includes(q) ||
        s.headline.toLowerCase().includes(q) ||
        s.skills.some((skill) => skill.toLowerCase().includes(q)) ||
        s.preferredRoles.some((role) => role.toLowerCase().includes(q));

      const matchesBranch = !branch || branch === 'All' || s.branch.toLowerCase().includes(branch.toLowerCase());
      const matchesYear = !year || year === 'All' || s.year === year;

      return matchesQuery && matchesBranch && matchesYear;
    });
  }

  async saveProfile(profile: StudentProfile): Promise<StudentProfile> {
    const idx = this.students.findIndex((s) => s.id === profile.id);
    if (idx >= 0) {
      this.students[idx] = { ...profile };
    } else {
      this.students.unshift({ ...profile });
    }
    try {
      sessionStorage.setItem('peerly_student_profile', JSON.stringify(profile));
    } catch {
      // safe fallback
    }
    return profile;
  }
}

export class ApiStudentRepository implements IStudentRepository {
  async getAll(): Promise<StudentProfile[]> {
    return apiClient.get<StudentProfile[]>('/students');
  }

  async getById(id: string): Promise<StudentProfile | null> {
    try {
      return await apiClient.get<StudentProfile>(`/students/${encodeURIComponent(id)}`);
    } catch {
      return null;
    }
  }

  async search(query: string, branch?: string, year?: string): Promise<StudentProfile[]> {
    return apiClient.get<StudentProfile[]>('/students', {
      query: { q: query, branch, year },
    });
  }

  async saveProfile(profile: StudentProfile): Promise<StudentProfile> {
    return apiClient.put<StudentProfile>(`/students/${encodeURIComponent(profile.id)}`, profile);
  }
}

export const studentRepository: IStudentRepository = isRemoteApiEnabled()
  ? new ApiStudentRepository()
  : new MockStudentRepository();
