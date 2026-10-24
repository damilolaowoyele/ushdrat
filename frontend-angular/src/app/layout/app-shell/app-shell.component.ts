import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { NzDropdownModule } from 'ng-zorro-antd/dropdown';
import { NzButtonComponent } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';
import { AuthService } from '../../core/auth/auth-service/auth.service';
import { AppInfo } from '../../core/auth/auth.models';

export const SIDEBAR_COLLAPSED_KEY = 'ushdrat_sidebar_collapsed';

@Component({
  selector: 'app-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    NzDropdownModule,
    NzButtonComponent,
    NzIconModule,
    NzBreadCrumbModule,
    NzTooltipModule,
  ],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.css',
})
export class AppShellComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly isDesktop = signal<boolean>(this.checkIsDesktop());
  readonly isCollapsed = signal<boolean>(this.readStoredCollapsedState());
  readonly mobileMenuOpen = signal<boolean>(false);
  readonly appInfo = signal<AppInfo | null>(null);
  readonly currentSection = signal<string>('Workspace Overview');

  readonly userDisplayName = computed(() => {
    const user = this.authService.currentUser();
    if (!user) return 'User';
    if (user.firstName || user.lastName) {
      return `${user.firstName || ''} ${user.lastName || ''}`.trim();
    }
    return user.username || user.email || 'User';
  });

  readonly userEmail = computed(() => {
    return this.authService.currentUser()?.email || '';
  });

  readonly userAvatarUrl = computed(() => {
    const user = this.authService.currentUser() as (Record<string, unknown> | null);
    return (user?.['avatarUrl'] as string) || (user?.['avatar_url'] as string) || null;
  });

  readonly userInitials = computed(() => {
    const user = this.authService.currentUser();
    if (user?.firstName && user?.lastName) {
      const f = user.firstName.trim();
      const l = user.lastName.trim();
      if (f && l) {
        return (f[0] + l[0]).toUpperCase();
      }
    }

    const name = this.userDisplayName()?.trim();
    if (name && name !== 'User') {
      const parts = name.split(/\s+/).filter(Boolean);
      if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
      }
      if (parts.length === 1 && parts[0].length >= 2) {
        return parts[0].slice(0, 2).toUpperCase();
      }
      if (parts.length === 1 && parts[0].length === 1) {
        return parts[0].toUpperCase();
      }
    }

    if (user?.email) {
      const prefix = user.email.split('@')[0].trim();
      if (prefix.length >= 2) {
        return prefix.slice(0, 2).toUpperCase();
      }
      if (prefix.length === 1) {
        return prefix.toUpperCase();
      }
    }

    if (user?.username) {
      const u = user.username.trim();
      if (u.length >= 2) {
        return u.slice(0, 2).toUpperCase();
      }
      if (u.length === 1) {
        return u.toUpperCase();
      }
    }

    return 'U';
  });

  @HostListener('window:resize')
  onWindowResize(): void {
    const desktop = this.checkIsDesktop();
    this.isDesktop.set(desktop);
    if (desktop && this.mobileMenuOpen()) {
      this.mobileMenuOpen.set(false);
    }
  }

  @HostListener('window:keydown.escape')
  handleEscape(): void {
    if (this.mobileMenuOpen()) {
      this.closeMobileMenu();
    }
  }

  ngOnInit(): void {
    this.authService.getAppInfo().subscribe({
      next: (info) => this.appInfo.set(info),
      error: () => this.appInfo.set({ name: 'USHDRAT', version: '1.0.0', description: 'Unified Data Repository' }),
    });

    this.updateCurrentSection(this.router.url);
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe((e) => {
      this.updateCurrentSection((e as NavigationEnd).urlAfterRedirects);
      this.mobileMenuOpen.set(false);
    });
  }

  toggleSidebar(): void {
    if (!this.isDesktop()) {
      this.mobileMenuOpen.update((open) => !open);
    } else {
      this.isCollapsed.update((collapsed) => {
        const next = !collapsed;
        this.persistCollapsedState(next);
        return next;
      });
    }
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  onLogout(): void {
    this.authService.logout().subscribe();
  }

  private checkIsDesktop(): boolean {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      try {
        return window.matchMedia('(min-width: 1024px)').matches;
      } catch {
        return window.innerWidth >= 1024;
      }
    }
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024;
    }
    return true;
  }

  private readStoredCollapsedState(): boolean {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const stored = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
        if (stored !== null) {
          return stored === 'true';
        }
      } catch {
        // Fallback to default expanded
      }
    }
    return false;
  }

  private persistCollapsedState(collapsed: boolean): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(collapsed));
      } catch {
        // Ignore storage write issues
      }
    }
  }

  private updateCurrentSection(url: string): void {
    if (url.includes('/workspace')) this.currentSection.set('Workspace Overview');
    else if (url.includes('/datasets')) this.currentSection.set('Dataset Catalog');
    else if (url.includes('/ingestion/file-upload')) this.currentSection.set('File Upload Ingestion');
    else if (url.includes('/ingestion/database')) this.currentSection.set('Database Import');
    else if (url.includes('/ingestion/dhis2')) this.currentSection.set('DHIS2 & Health Sync');
    else if (url.includes('/ingestion/facility-mapping')) this.currentSection.set('Facility Mapping');
    else if (url.includes('/ingestion/harmonized-upload')) this.currentSection.set('Harmonized Upload');
    else if (url.includes('/analytics/charts')) this.currentSection.set('Chart Studio');
    else if (url.includes('/analytics/dashboards')) this.currentSection.set('Dashboards');
    else if (url.includes('/analytics/indicators')) this.currentSection.set('Health Indicators');
    else if (url.includes('/analytics/facility-mart')) this.currentSection.set('Facility Analytics Mart');
    else if (url.includes('/operations/scheduler')) this.currentSection.set('Job Scheduler');
    else if (url.includes('/settings/teams')) this.currentSection.set('Teams & Access');
    else if (url.includes('/settings/profile')) this.currentSection.set('Profile & API Tokens');
    else this.currentSection.set('Workspace');
  }
}
