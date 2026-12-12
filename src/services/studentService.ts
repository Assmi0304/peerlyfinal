import { studentRepository, IStudentRepository } from '../repositories/studentRepository';
import { StudentProfile } from '../types';

export class StudentService {
  constructor(private repo: IStudentRepository = studentRepository) {}

  async getFeaturedStudents(): Promise<StudentProfile[]> {
    const all = await this.repo.getAll();
    return all.slice(0, 3);
  }

  async getAllStudents(): Promise<StudentProfile[]> {
    return this.repo.getAll();
  }

  async getStudentById(id: string): Promise<StudentProfile | null> {
    return this.repo.getById(id);
  }

  async searchStudents(query: string, branch?: string, year?: string): Promise<StudentProfile[]> {
    return this.repo.search(query, branch, year);
  }
}

export const studentService = new StudentService();
