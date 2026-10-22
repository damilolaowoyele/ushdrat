import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from './auth.service';
import { LoginRequest, LoginResponse, User } from '../auth.models';

describe('AuthService', () => {
  let service: AuthService;
  let httpTesting: HttpTestingController;

  const mockUser: User = {
    id: 1,
    username: 'testuser',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    roles: [{ id: 1, name: 'user' }],
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'auth/login', component: class {} }]),
        AuthService,
      ],
    });

    service = TestBed.inject(AuthService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
    localStorage.clear();
  });

  it('should be created and start unauthenticated when storage is empty', () => {
    expect(service).toBeTruthy();
    expect(service.token()).toBeNull();
    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
  });

  it('should set session and compute isAuthenticated as true', () => {
    service.setSession('test-token-123', mockUser);

    expect(service.token()).toBe('test-token-123');
    expect(service.currentUser()?.email).toBe('test@example.com');
    expect(service.isAuthenticated()).toBe(true);
    expect(localStorage.getItem('xaccessToken')).toBe('test-token-123');
  });

  it('should clear session and compute isAuthenticated as false', () => {
    service.setSession('test-token-123', mockUser);
    expect(service.isAuthenticated()).toBe(true);

    service.clearSession();
    expect(service.token()).toBeNull();
    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('xaccessToken')).toBeNull();
  });

  it('should handle login call and update state on success', () => {
    const creds: LoginRequest = { email: 'test@example.com', password: 'secretpassword' };
    const mockRes: LoginResponse = { token: 'jwt-abc-123', user: mockUser };

    service.login(creds).subscribe((res) => {
      expect(res.token).toBe('jwt-abc-123');
      expect(service.token()).toBe('jwt-abc-123');
      expect(service.isAuthenticated()).toBe(true);
    });

    const req = httpTesting.expectOne('/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(creds);
    req.flush(mockRes);
  });

  it('should handle logout call and clear local session', () => {
    service.setSession('token-to-clear', mockUser);

    service.logout().subscribe((res) => {
      expect(res).toBe('Logged out');
      expect(service.isAuthenticated()).toBe(false);
    });

    const req = httpTesting.expectOne('/logout');
    expect(req.request.method).toBe('POST');
    req.flush('Logged out');
  });
});
