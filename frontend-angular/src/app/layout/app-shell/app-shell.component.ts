import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { NzDropdownModule } from 'ng-zorro-antd/dropdown';
import { NzAvatarComponent } from 'ng-zorro-antd/avatar';
import { NzButtonComponent } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import { AuthService } from '../../core/auth/auth-service/auth.service';
import { AppInfo } from '../../core/auth/auth.models';

@Component({
  selector: 'app-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    NzDropdownModule,
    NzAvatarComponent,
    NzButtonComponent,
    NzIconModule,
    NzBreadCrumbModule,
  ],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.css',
})
export class AppShellComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly isCollapsed = signal<boolean>(false);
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

  readonly userInitials = computed(() => {
    const name = this.userDisplayName();
    if (!name) return 'U';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  });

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
    if (window.innerWidth < 1024) {
      this.mobileMenuOpen.update((open) => !open);
    } else {
      this.isCollapsed.update((collapsed) => !collapsed);
    }
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  onLogout(): void {
    this.authService.logout().subscribe();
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
