import { 
  AuthUser, 
  AuthSession, 
  AuthResponse, 
  College, 
  University, 
  LoginCredentials, 
  SignupPayload, 
  ValidationResult 
} from '../types';
import { IAuthRepository, authRepository } from '../repositories/authRepository';

export class AuthService {
  private repository: IAuthRepository;

  constructor(repository: IAuthRepository = authRepository) {
    this.repository = repository;
  }

  async getParticipatingColleges(): Promise<College[]> {
    return this.repository.getAllColleges();
  }

  async getCollege(id: string): Promise<College | null> {
    return this.repository.getCollegeById(id);
  }

  async getUniversity(id: string): Promise<University | null> {
    return this.repository.getUniversityById(id);
  }

  /**
   * Structural format validation for College Roll Numbers.
   * Note: Client-side validation verifies syntactic compliance; formal enrollment verification
   * is reserved for Phase 21 institutional APIs.
   */
  validateCollegeRollNumber(rollNumber: string, college: College | null): ValidationResult {
    const clean = rollNumber.trim();
    if (!clean) {
      return {
        isValid: false,
        error: 'College roll number is required.',
      };
    }

    if (!college) {
      // Generic fallback validation
      if (clean.length < 4 || clean.length > 20) {
        return {
          isValid: false,
          error: 'Roll number must be between 4 and 20 characters.',
        };
      }
      return { isValid: true, hint: 'Format looks good.' };
    }

    try {
      const regex = new RegExp(college.rollNumberPattern);
      if (!regex.test(clean)) {
        return {
          isValid: false,
          error: `Invalid format for ${college.shortName}. Expected format: ${college.rollNumberHelpText}`,
          hint: `Example: ${college.rollNumberPlaceholder}`,
        };
      }
      return {
        isValid: true,
        hint: `Format verified for ${college.shortName}.`,
      };
    } catch {
      // If regex pattern fails to compile
      return { isValid: true };
    }
  }

  /**
   * Structural validation for University-Linked Roll Numbers (e.g. AKTU, HBTU).
   */
  validateUniversityRollNumber(rollNumber: string, university: University | null): ValidationResult {
    const clean = rollNumber.trim();
    if (!clean) {
      return { isValid: true }; // Optional field in foundation phase
    }

    if (!university || !university.rollNumberPattern) {
      if (clean.length < 4 || clean.length > 24) {
        return {
          isValid: false,
          error: 'University roll number must be between 4 and 24 characters.',
        };
      }
      return { isValid: true };
    }

    try {
      const regex = new RegExp(university.rollNumberPattern);
      if (!regex.test(clean)) {
        return {
          isValid: false,
          error: `Invalid format for ${university.shortName}. ${university.rollNumberHelpText || ''}`,
          hint: university.rollNumberPlaceholder ? `Example: ${university.rollNumberPlaceholder}` : undefined,
        };
      }
      return {
        isValid: true,
        hint: `Format verified for ${university.shortName}.`,
      };
    } catch {
      return { isValid: true };
    }
  }

  /**
   * Validates student email address.
   */
  validateEmail(email: string, college?: College | null): ValidationResult {
    const clean = email.trim().toLowerCase();
    if (!clean) {
      return {
        isValid: false,
        error: 'Email address is required.',
      };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(clean)) {
      return {
        isValid: false,
        error: 'Please enter a valid email address.',
      };
    }

    // Informational domain match check (if college has institutional domain)
    if (college?.emailDomain && clean.endsWith(`@${college.emailDomain}`)) {
      return {
        isValid: true,
        hint: `Verified institutional domain (@${college.emailDomain}).`,
      };
    }

    return {
      isValid: true,
      hint: 'Valid email address format.',
    };
  }

  /**
   * Validates full name.
   */
  validateFullName(name: string): ValidationResult {
    const clean = name.trim();
    if (!clean) {
      return { isValid: false, error: 'Full name is required.' };
    }
    if (clean.length < 2) {
      return { isValid: false, error: 'Name must be at least 2 characters long.' };
    }
    if (!/^[a-zA-Z\s.'-]+$/.test(clean)) {
      return { isValid: false, error: 'Name can only contain letters and standard characters.' };
    }
    return { isValid: true };
  }

  /**
   * Validates password requirement.
   */
  validatePassword(password: string): ValidationResult {
    if (!password) {
      return { isValid: false, error: 'Password is required.' };
    }
    if (password.length < 6) {
      return { isValid: false, error: 'Password must be at least 6 characters.' };
    }
    return { isValid: true, hint: 'Password strength: Good.' };
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    return this.repository.login(credentials);
  }

  async signup(payload: SignupPayload): Promise<AuthResponse> {
    return this.repository.signup(payload);
  }

  async getCurrentUser(): Promise<AuthUser | null> {
    const session = this.repository.getSession();
    if (!session || !session.authenticated) {
      return null;
    }
    return this.repository.findUserById(session.userId);
  }

  logout(): void {
    this.repository.clearSession();
  }
}

export const authService = new AuthService();
