import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { AppShellComponent, SIDEBAR_COLLAPSED_KEY } from './app-shell.component';
import { AuthService } from '../../core/auth/auth-service/auth.service';
import { APP_ICONS } from '../../core/icons';
import { User } from '../../core/auth/auth.models';

describe('AppShellComponent', () => {
  let component: AppShellComponent;
  let fixture: ComponentFixture<AppShellComponent>;
  let authService: AuthService;

  beforeEach(async () => {
    localStorage.removeItem(SIDEBAR_COLLAPSED_KEY);

    await TestBed.configureTestingModule({
      imports: [AppShellComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideNoopAnimations(),
        provideNzIcons(APP_ICONS),
        AuthService,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.removeItem(SIDEBAR_COLLAPSED_KEY);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should default to expanded sidebar on desktop when localStorage is empty', () => {
    component.isDesktop.set(true);
    expect(component.isCollapsed()).toBe(false);
  });

  it('should toggle sidebar state and persist to localStorage on desktop', () => {
    component.isDesktop.set(true);
    component.isCollapsed.set(false);

    component.toggleSidebar();
    expect(component.isCollapsed()).toBe(true);
    expect(localStorage.getItem(SIDEBAR_COLLAPSED_KEY)).toBe('true');

    component.toggleSidebar();
    expect(component.isCollapsed()).toBe(false);
    expect(localStorage.getItem(SIDEBAR_COLLAPSED_KEY)).toBe('false');
  });

  it('should restore collapsed state from localStorage on init', () => {
    localStorage.setItem(SIDEBAR_COLLAPSED_KEY, 'true');
    const newFixture = TestBed.createComponent(AppShellComponent);
    const newComponent = newFixture.componentInstance;
    newFixture.detectChanges();

    expect(newComponent.isCollapsed()).toBe(true);
  });

  it('should compute initials accurately for two-part names (Demo User -> DU)', () => {
    const mockUser: User = {
      id: 1,
      firstName: 'Demo',
      lastName: 'User',
      username: 'demouser',
      email: 'demo@ushdrat.org',
      roles: [],
    };
    authService.currentUser.set(mockUser);
    expect(component.userInitials()).toBe('DU');
  });

  it('should compute initials for single-part names (Admin -> AD)', () => {
    const mockUser: User = {
      id: 2,
      firstName: null,
      lastName: null,
      username: 'Admin',
      email: null,
      roles: [],
    };
    authService.currentUser.set(mockUser);
    expect(component.userInitials()).toBe('AD');
  });

  it('should compute initials from email fallback (test@example.com -> TE)', () => {
    const mockUser: User = {
      id: 3,
      firstName: null,
      lastName: null,
      username: null,
      email: 'test@example.com',
      roles: [],
    };
    authService.currentUser.set(mockUser);
    expect(component.userInitials()).toBe('TE');
  });

  it('should close mobile menu on escape key', () => {
    component.mobileMenuOpen.set(true);
    component.handleEscape();
    expect(component.mobileMenuOpen()).toBe(false);
  });

  it('should toggle mobile menu when toggleSidebar is called on mobile/tablet (< 1024px)', () => {
    component.isDesktop.set(false);
    component.mobileMenuOpen.set(false);

    component.toggleSidebar();
    expect(component.mobileMenuOpen()).toBe(true);

    component.toggleSidebar();
    expect(component.mobileMenuOpen()).toBe(false);
  });
});

