import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { routes } from './app.routes';
import { provideNzI18n, en_US } from 'ng-zorro-antd/i18n';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { provideEchartsCore } from 'ngx-echarts';
import {
  DashboardOutline,
  UserOutline,
  LockOutline,
  PlusOutline,
  EditOutline,
  DeleteOutline,
  SearchOutline,
  LogoutOutline,
  TeamOutline,
  SettingOutline,
  DatabaseOutline,
  BarChartOutline,
  TableOutline,
  FolderOutline,
  CloudUploadOutline,
  CheckOutline,
  CloseOutline,
} from '@ant-design/icons-angular/icons';

const icons = [
  DashboardOutline,
  UserOutline,
  LockOutline,
  PlusOutline,
  EditOutline,
  DeleteOutline,
  SearchOutline,
  LogoutOutline,
  TeamOutline,
  SettingOutline,
  DatabaseOutline,
  BarChartOutline,
  TableOutline,
  FolderOutline,
  CloudUploadOutline,
  CheckOutline,
  CloseOutline,
];

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withFetch()),
    provideAnimationsAsync(),
    provideNzI18n(en_US),
    provideNzIcons(icons),
    provideEchartsCore({
      echarts: () => import('echarts'),
    }),
  ],
};
