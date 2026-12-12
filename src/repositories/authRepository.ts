import { 
  AuthUser, 
  AuthSession, 
  AuthResponse, 
  College, 
  University, 
  LoginCredentials, 
  SignupPayload 
} from '../types';
import { MOCK_COLLEGES, MOCK_UNIVERSITIES } from '../data/mock/institutions';
import { MOCK_STUDENTS } from '../data/mock/students';
import { apiClient, isRemoteApiEnabled } from '../lib/api';

export interface IAuthRepository {
  getAllColleges(): Promise<College[]>;
  getCollegeById(id: string): Promise<College | null>;
  getAllUniversities(): Promise<University[]>;
  getUniversityById(id: string): Promise<University | null>;
  findUserById(id: string): Promise<AuthUser | null>;
  findUserByIdentifier(identifier: string): Promise<AuthUser | null>;
  login(credentials: LoginCredentials): Promise<AuthResponse>;
  signup(payload: SignupPayload): Promise<AuthResponse>;
  getSession(): AuthSession | null;
  saveSession(session: AuthSession): void;
  saveUser(user: AuthUser): void;
  clearSession(): void;
}

const STORAGE_SESSION_KEY = 'peerly_auth_session';
const STORAGE_USERS_KEY = 'peerly_mock_auth_users';

export class MockAuthRepository implements IAuthRepository {
  private initialSeedUsers: AuthUser[] = [
    {
      id: 'auth-user-1',
      studentId: 'student-1',
      fullName: 'Aarav Sharma',
      email: 'aarav.sharma@psit.edu',
      collegeId: 'college-psit',
      collegeName: 'Pranveer Singh Institute of Technology, Kanpur',
      universityId: 'univ-aktu',
      universityName: 'Dr. A.P.J. Abdul Kalam Technical University',
      collegeRollNumber: '2101640100012',
      universityRollNumber: 'AKTU-210164010',
      avatarSeed: 'aarav',
      avatarBgColor: '#1E293B',
      status: 'active',
      createdAt: '2024-09-01T00:00:00.000Z',
      lastLoginAt: new Date().toISOString(),
    },
    {
      id: 'auth-user-2',
      studentId: 'student-2',
      fullName: 'Ananya Verma',
      email: 'ananya.verma@psit.edu',
      collegeId: 'college-psit',
      collegeName: 'Pranveer Singh Institute of Technology, Kanpur',
      universityId: 'univ-aktu',
      universityName: 'Dr. A.P.J. Abdul Kalam Technical University',
      collegeRollNumber: '2101640130045',
      universityRollNumber: 'AKTU-210164013',
      avatarSeed: 'ananya',
      avatarBgColor: '#0F2B3C',
      status: 'active',
      createdAt: '2024-09-10T00:00:00.000Z',
      lastLoginAt: new Date().toISOString(),
    },
    {
      id: 'auth-user-3',
      studentId: 'student-3',
      fullName: 'Rohan Gupta',
      email: 'rohan.gupta@iitk.ac.in',
      collegeId: 'college-iitk',
      collegeName: 'Indian Institute of Technology Kanpur',
      universityId: 'univ-iitk',
      universityName: 'Indian Institute of Technology Kanpur (Autonomous)',
      collegeRollNumber: '210854',
      universityRollNumber: '210854',
      avatarSeed: 'rohan',
      avatarBgColor: '#1F2937',
      status: 'active',
      createdAt: '2024-08-15T00:00:00.000Z',
      lastLoginAt: new Date().toISOString(),
    },
    {
      id: 'auth-user-4',
      studentId: 'student-4',
      fullName: 'Ishita Patel',
      email: 'ishita.patel@dtu.ac.in',
      collegeId: 'college-dtu',
      collegeName: 'Delhi Technological University Main Campus',
      universityId: 'univ-dtu',
      universityName: 'Delhi Technological University',
      collegeRollNumber: '2K21/CO/120',
      universityRollNumber: '2K21/CO/120',
      avatarSeed: 'ishita',
      avatarBgColor: '#2A1B3D',
      status: 'active',
      createdAt: '2024-09-20T00:00:00.000Z',
      lastLoginAt: new Date().toISOString(),
    },
  ];

  private getUsers(): AuthUser[] {
    try {
      const stored = sessionStorage.getItem(STORAGE_USERS_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // Fallback to in-memory seed if storage is blocked
    }
    return this.initialSeedUsers;
  }

  private saveUsers(users: AuthUser[]): void {
    try {
      sessionStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
    } catch {
      // Non-blocking fallback
    }
  }

  async getAllColleges(): Promise<College[]> {
    return MOCK_COLLEGES.filter((c) => c.active);
  }

  async getCollegeById(id: string): Promise<College | null> {
    const found = MOCK_COLLEGES.find((c) => c.id === id);
    return found || null;
  }

  async getAllUniversities(): Promise<University[]> {
    return MOCK_UNIVERSITIES;
  }

  async getUniversityById(id: string): Promise<University | null> {
    const found = MOCK_UNIVERSITIES.find((u) => u.id === id);
    return found || null;
  }

  async findUserById(id: string): Promise<AuthUser | null> {
    const users = this.getUsers();
    const user = users.find((u) => u.id === id);
    return user || null;
  }

  async findUserByIdentifier(identifier: string): Promise<AuthUser | null> {
    const cleanId = identifier.trim().toLowerCase();
    const users = this.getUsers();
    
    const user = users.find((u) => 
      u.email.toLowerCase() === cleanId ||
      u.collegeRollNumber.toLowerCase() === cleanId ||
      (u.universityRollNumber && u.universityRollNumber.toLowerCase() === cleanId)
    );

    return user || null;
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    // Artificial latency for realistic async behavior (250ms)
    await new Promise((res) => setTimeout(res, 250));

    const cleanIdentifier = credentials.identifier.trim();
    if (!cleanIdentifier) {
      return { success: false, error: 'Please enter your registered email or college roll number.' };
    }

    const user = await this.findUserByIdentifier(cleanIdentifier);
    if (!user) {
      return { 
        success: false, 
        error: 'No active student account found matching this identifier. Please verify your roll number or sign up.' 
      };
    }

    // Note for Phase 21: Real bcrypt password comparison will occur in backend Express auth route
    const now = new Date();
    const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const session: AuthSession = {
      userId: user.id,
      token: `mock_jwt_session_${user.id}_${Date.now()}`,
      authenticated: true,
      createdAt: now.toISOString(),
      expiresAt: expires.toISOString(),
    };

    this.saveSession(session);

    return {
      success: true,
      user,
      session,
    };
  }

  async signup(payload: SignupPayload): Promise<AuthResponse> {
    await new Promise((res) => setTimeout(res, 350));

    const college = await this.getCollegeById(payload.collegeId);
    if (!college) {
      return { success: false, error: 'Invalid institution selected. Please choose a participating college.' };
    }

    const university = await this.getUniversityById(college.universityId);
    const universityName = university ? university.name : 'Affiliated University';

    // Check if account already exists
    const existing = await this.findUserByIdentifier(payload.collegeRollNumber);
    if (existing) {
      return { 
        success: false, 
        error: `An account already exists for roll number ${payload.collegeRollNumber}. Please log in.` 
      };
    }

    const existingEmail = await this.findUserByIdentifier(payload.email);
    if (existingEmail) {
      return { 
        success: false, 
        error: `An account is already registered with email ${payload.email}. Please log in.` 
      };
    }

    const userId = `auth-user-${Date.now()}`;
    const avatarSeed = payload.fullName.toLowerCase().replace(/\s+/g, '-');
    const now = new Date().toISOString();

    // Check if there is an existing matching mock student profile to link
    const matchedStudent = MOCK_STUDENTS.find((s) => 
      s.rollNumber === payload.collegeRollNumber || 
      s.name.toLowerCase() === payload.fullName.toLowerCase()
    );

    const newUser: AuthUser = {
      id: userId,
      studentId: matchedStudent ? matchedStudent.id : undefined,
      fullName: payload.fullName.trim(),
      email: payload.email.trim().toLowerCase(),
      collegeId: college.id,
      collegeName: college.name,
      universityId: college.universityId,
      universityName,
      collegeRollNumber: payload.collegeRollNumber.trim(),
      universityRollNumber: payload.universityRollNumber?.trim() || undefined,
      avatarSeed,
      avatarBgColor: '#1E293B',
      status: 'active',
      createdAt: now,
      lastLoginAt: now,
    };

    const users = this.getUsers();
    users.push(newUser);
    this.saveUsers(users);

    const session: AuthSession = {
      userId: newUser.id,
      token: `mock_jwt_session_${newUser.id}_${Date.now()}`,
      authenticated: true,
      createdAt: now,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    };

    this.saveSession(session);

    return {
      success: true,
      user: newUser,
      session,
    };
  }

  getSession(): AuthSession | null {
    try {
      const stored = sessionStorage.getItem(STORAGE_SESSION_KEY);
      if (stored) {
        const session: AuthSession = JSON.parse(stored);
        if (new Date(session.expiresAt) > new Date()) {
          return session;
        } else {
          this.clearSession();
        }
      }
    } catch {
      // Storage unavailable or corrupted
    }
    return null;
  }

  saveSession(session: AuthSession): void {
    try {
      sessionStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(session));
    } catch {
      // Storage unavailable
    }
  }

  saveUser(user: AuthUser): void {
    try {
      const users = this.getUsers();
      const existingIndex = users.findIndex((u) => u.id === user.id);
      if (existingIndex >= 0) {
        users[existingIndex] = user;
      } else {
        users.push(user);
      }
      this.saveUsers(users);
    } catch {
      // Storage unavailable
    }
  }

  clearSession(): void {
    try {
      sessionStorage.removeItem(STORAGE_SESSION_KEY);
    } catch {
      // Storage unavailable
    }
  }
}

export class ApiAuthRepository implements IAuthRepository {
  private sessionFallback = new MockAuthRepository();

  async getAllColleges(): Promise<College[]> {
    return apiClient.get<College[]>('/institutions/colleges');
  }

  async getCollegeById(id: string): Promise<College | null> {
    return apiClient.get<College | null>(`/institutions/colleges/${encodeURIComponent(id)}`);
  }

  async getAllUniversities(): Promise<University[]> {
    return apiClient.get<University[]>('/institutions/universities');
  }

  async getUniversityById(id: string): Promise<University | null> {
    return apiClient.get<University | null>(`/institutions/universities/${encodeURIComponent(id)}`);
  }

  async findUserById(id: string): Promise<AuthUser | null> {
    return apiClient.get<AuthUser | null>(`/auth/users/${encodeURIComponent(id)}`);
  }

  async findUserByIdentifier(identifier: string): Promise<AuthUser | null> {
    return apiClient.get<AuthUser | null>('/auth/users/lookup', {
      query: { identifier },
    });
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const res = await apiClient.post<AuthResponse>('/auth/login', credentials);
    if (res.success && res.session) {
      this.saveSession(res.session);
    }
    return res;
  }

  async signup(payload: SignupPayload): Promise<AuthResponse> {
    const res = await apiClient.post<AuthResponse>('/auth/signup', payload);
    if (res.success && res.session) {
      this.saveSession(res.session);
    }
    return res;
  }

  getSession(): AuthSession | null {
    return this.sessionFallback.getSession();
  }

  saveSession(session: AuthSession): void {
    this.sessionFallback.saveSession(session);
  }

  saveUser(user: AuthUser): void {
    this.sessionFallback.saveUser(user);
  }

  clearSession(): void {
    this.sessionFallback.clearSession();
  }
}

export const authRepository: IAuthRepository = isRemoteApiEnabled()
  ? new ApiAuthRepository()
  : new MockAuthRepository();
