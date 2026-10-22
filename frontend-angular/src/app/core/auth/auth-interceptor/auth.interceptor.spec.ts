import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { apiErrorInterceptor, authInterceptor } from './auth.interceptor';
import { AuthService } from '../auth-service/auth.service';
import { User } from '../auth.models';

describe('authInterceptor', () => {
  let httpClient: HttpClient;
  let httpTesting: HttpTestingController;
  let authService: AuthService;

  const mockUser: User = {
    id: 1,
    username: 'test',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    roles: [],
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor, apiErrorInterceptor])),
        provideHttpClientTesting(),
        provideRouter([{ path: 'auth/login', component: class {} }]),
        AuthService,
      ],
    });

    httpClient = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
  });

  afterEach(() => {
    httpTesting.verify();
    localStorage.clear();
  });

  it('should set withCredentials to true and not attach Authorization header when token is null', () => {
    authService.clearSession();

    httpClient.get('/api/app-info').subscribe();

    const req = httpTesting.expectOne('/api/app-info');
    expect(req.request.withCredentials).toBe(true);
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({ name: 'App' });
  });

  it('should attach Authorization Bearer header when token exists', () => {
    authService.setSession('token-xyz-789', mockUser);

    httpClient.get('/api/v1/datasets').subscribe();

    const req = httpTesting.expectOne('/api/v1/datasets');
    expect(req.request.withCredentials).toBe(true);
    expect(req.request.headers.get('Authorization')).toBe('Bearer token-xyz-789');
    expect(req.request.headers.get('x-access-token')).toBe('token-xyz-789');
    req.flush([]);
  });

  it('should clear auth session on 401 Unauthorized response', () => {
    authService.setSession('expired-token', mockUser);
    expect(authService.isAuthenticated()).toBe(true);

    httpClient.get('/api/v1/user_tokens').subscribe({
      next: () => expect.fail('should have failed with 401'),
      error: (error: HttpErrorResponse) => {
        expect(error.status).toBe(401);
        expect(authService.isAuthenticated()).toBe(false);
      },
    });

    const req = httpTesting.expectOne('/api/v1/user_tokens');
    req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });
  });
});
