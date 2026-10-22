import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { authGuard } from './auth.guard';
import { AuthService } from '../auth-service/auth.service';
import { User } from '../auth.models';

describe('authGuard', () => {
  let authService: AuthService;
  let router: Router;

  const mockUser: User = {
    id: 1,
    username: 'test',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    roles: [],
  };

  const dummyRoute = {} as ActivatedRouteSnapshot;
  const dummyState = { url: '/analytics/dashboards' } as RouterStateSnapshot;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'auth/login', component: class {} }]),
        AuthService,
      ],
    });

    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  it('should allow access when user is authenticated', () => {
    authService.setSession('valid-token', mockUser);

    const result = TestBed.runInInjectionContext(() => authGuard(dummyRoute, dummyState));
    expect(result).toBe(true);
  });

  it('should redirect to /auth/login with returnUrl query parameter when unauthenticated', () => {
    authService.clearSession();

    const result = TestBed.runInInjectionContext(() => authGuard(dummyRoute, dummyState));
    expect(result instanceof UrlTree).toBe(true);

    const urlTree = result as UrlTree;
    expect(urlTree.root.children['primary']?.segments[0]?.path).toBe('auth');
    expect(urlTree.root.children['primary']?.segments[1]?.path).toBe('login');
    expect(urlTree.queryParams['returnUrl']).toBe('/analytics/dashboards');
  });
});
