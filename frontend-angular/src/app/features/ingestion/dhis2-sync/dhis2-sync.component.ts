import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzMessageService } from 'ng-zorro-antd/message';
import { DhisApiService } from '../../../core/services/dhis-api-service/dhis-api.service';
import { ConnectionApiService } from '../../../core/services/connection-api-service/connection-api.service';
import { DatasetApiService } from '../../../core/services/dataset-api-service/dataset-api.service';
import {
  ApiConnection,
  Category,
  ConnectionLog,
  DhisFetchStructurePayload,
  DhisLoginPayload,
  DhisLoginResponse,
  DhisSyncNowPayload,
  OrganisationMapping,
  PaginatedResponse,
  PeriodType
} from '../../../core/api/models';

@Component({
  selector: 'app-dhis2-sync',
  imports: [
    ReactiveFormsModule,
    NzTabsModule,
    NzCardModule,
    NzButtonModule,
    NzInputModule,
    NzSelectModule,
    NzTableModule,
    NzTagModule,
    NzAlertModule,
    NzIconModule,
    NzSpinModule,
    NzRadioModule,
  ],
  templateUrl: './dhis2-sync.component.html',
  styleUrl: './dhis2-sync.component.css'
})
export class Dhis2SyncComponent implements OnInit {
  private readonly dhisApi = inject(DhisApiService);
  private readonly connectionApi = inject(ConnectionApiService);
  private readonly datasetApi = inject(DatasetApiService);
  private readonly router = inject(Router);
  private readonly message = inject(NzMessageService);

  // Forms
  readonly authForm = new FormGroup({
    serverUrl: new FormControl('', { nonNullable: true }),
    username: new FormControl('', { nonNullable: true }),
    password: new FormControl('', { nonNullable: true })
  });

  readonly actionTypeControl = new FormControl<'harmonized' | 'dataset'>('harmonized', { nonNullable: true });

  readonly harmonizedForm = new FormGroup({
    selectedDx: new FormControl('', { nonNullable: true }),
    selectedOu: new FormControl('', { nonNullable: true }),
    startDate: new FormControl('', { nonNullable: true }),
    selectedPeriodType: new FormControl('', { nonNullable: true }),
    selectedMappingId: new FormControl<number | null>(null),
    mappingOrgColumn: new FormControl('', { nonNullable: true })
  });

  readonly datasetForm = new FormGroup({
    datasetName: new FormControl('', { nonNullable: true }),
    datasetDescription: new FormControl('', { nonNullable: true }),
    selectedCategoryId: new FormControl<number | null>(null)
  });

  // Getters / Setters for seamless test and template interaction
  get serverUrl(): string { return this.authForm.controls.serverUrl.value; }
  set serverUrl(val: string) { this.authForm.controls.serverUrl.setValue(val ?? ''); }

  get username(): string { return this.authForm.controls.username.value; }
  set username(val: string) { this.authForm.controls.username.setValue(val ?? ''); }

  get password(): string { return this.authForm.controls.password.value; }
  set password(val: string) { this.authForm.controls.password.setValue(val ?? ''); }

  get actionType(): 'harmonized' | 'dataset' { return this.actionTypeControl.value; }
  set actionType(val: 'harmonized' | 'dataset') { this.actionTypeControl.setValue(val); }

  get selectedDx(): string { return this.harmonizedForm.controls.selectedDx.value; }
  set selectedDx(val: string) { this.harmonizedForm.controls.selectedDx.setValue(val ?? ''); }

  get selectedOu(): string { return this.harmonizedForm.controls.selectedOu.value; }
  set selectedOu(val: string) { this.harmonizedForm.controls.selectedOu.setValue(val ?? ''); }

  get startDate(): string { return this.harmonizedForm.controls.startDate.value; }
  set startDate(val: string) { this.harmonizedForm.controls.startDate.setValue(val ?? ''); }

  get selectedPeriodType(): string { return this.harmonizedForm.controls.selectedPeriodType.value; }
  set selectedPeriodType(val: string) { this.harmonizedForm.controls.selectedPeriodType.setValue(val ?? ''); }

  get selectedMappingId(): number | null { return this.harmonizedForm.controls.selectedMappingId.value; }
  set selectedMappingId(val: number | null) { this.harmonizedForm.controls.selectedMappingId.setValue(val); }

  get mappingOrgColumn(): string { return this.harmonizedForm.controls.mappingOrgColumn.value; }
  set mappingOrgColumn(val: string) { this.harmonizedForm.controls.mappingOrgColumn.setValue(val ?? ''); }

  get datasetName(): string { return this.datasetForm.controls.datasetName.value; }
  set datasetName(val: string) { this.datasetForm.controls.datasetName.setValue(val ?? ''); }

  get datasetDescription(): string { return this.datasetForm.controls.datasetDescription.value; }
  set datasetDescription(val: string) { this.datasetForm.controls.datasetDescription.setValue(val ?? ''); }

  get selectedCategoryId(): number | null { return this.datasetForm.controls.selectedCategoryId.value; }
  set selectedCategoryId(val: number | null) { this.datasetForm.controls.selectedCategoryId.setValue(val); }

  // Tab 1: Live Explorer state
  readonly isLoggingIn = signal<boolean>(false);
  readonly loginError = signal<string | null>(null);
  readonly dhisData = signal<DhisLoginResponse | null>(null);

  // Harmonized Pull state
  readonly isTriggeringPull = signal<boolean>(false);
  readonly pullResult = signal<{ success: boolean; message: string } | null>(null);

  // Standalone Dataset Creation state
  readonly isCreatingDataset = signal<boolean>(false);
  readonly datasetError = signal<string | null>(null);

  // Tab 2: Saved Connections & Logs state
  readonly savedConnections = signal<ApiConnection[]>([]);
  readonly loadingConnections = signal<boolean>(false);
  readonly syncLogs = signal<ConnectionLog[]>([]);
  readonly loadingLogs = signal<boolean>(false);
  readonly syncingId = signal<number | null>(null);

  // Lookups
  readonly mappings = signal<OrganisationMapping[]>([]);
  readonly periodTypes = signal<PeriodType[]>([]);
  readonly categories = signal<Category[]>([]);

  ngOnInit(): void {
    this.loadLookups();
    this.loadSavedConnections();
    this.loadConnectionLogs();
  }

  loadLookups(): void {
    this.dhisApi.getOrganisationMappings({ paging: 'false' }).subscribe({
      next: (res) => {
        if (res && Array.isArray(res.items)) {
          this.mappings.set(res.items);
        }
      },
      error: () => {}
    });

    this.dhisApi.getPeriodTypes({ paging: 'false' }).subscribe({
      next: (res) => {
        if (res && Array.isArray(res.items)) {
          this.periodTypes.set(res.items);
        }
      },
      error: () => {}
    });

    this.datasetApi.getCategories({ paging: 'false' }).subscribe({
      next: (res) => {
        if (Array.isArray(res)) {
          this.categories.set(res);
        } else if (res && Array.isArray((res as PaginatedResponse<Category>).items)) {
          this.categories.set((res as PaginatedResponse<Category>).items);
        }
      },
      error: () => {}
    });
  }

  loginToDhis(): void {
    if (!this.serverUrl.trim() || !this.username.trim() || !this.password.trim()) {
      this.loginError.set('Server URL, username, and password are required.');
      return;
    }

    this.isLoggingIn.set(true);
    this.loginError.set(null);
    this.pullResult.set(null);

    const payload: DhisLoginPayload = {
      type_of_process: 'login',
      url: this.serverUrl.trim(),
      username: this.username.trim(),
      password: this.password.trim()
    };

    this.dhisApi.loginDhis(payload).subscribe({
      next: (res) => {
        this.isLoggingIn.set(false);
        if (res.error) {
          this.loginError.set(res.error);
        } else {
          this.dhisData.set(res);
          this.selectedOu = res.org_unit || '';
          this.message.success('Connected to DHIS2 instance successfully!');
        }
      },
      error: (err) => {
        this.isLoggingIn.set(false);
        this.loginError.set(err?.error?.message || err?.message || 'Failed to authenticate with DHIS2.');
      }
    });
  }

  triggerHarmonizedPull(): void {
    if (!this.selectedDx || !this.startDate) {
      this.message.warning('Please select data element / dataset and start date.');
      return;
    }

    this.isTriggeringPull.set(true);
    this.pullResult.set(null);

    const payload: DhisFetchStructurePayload = {
      type_of_process: 'fetch_data_structure',
      url: this.serverUrl.trim(),
      username: this.username.trim(),
      password: this.password.trim(),
      dx: this.selectedDx,
      ou: this.selectedOu,
      start_date: this.startDate,
      period_type: this.selectedPeriodType || undefined,
      mapping_id: this.selectedMappingId ?? undefined,
      mapping_org_column: this.mappingOrgColumn.trim() || undefined
    };

    this.dhisApi.fetchDataStructure(payload).subscribe({
      next: (res) => {
        this.isTriggeringPull.set(false);
        this.pullResult.set({
          success: true,
          message: res?.message || 'Harmonized data fetch scheduled successfully.'
        });
        this.message.success('DHIS2 data fetch scheduled!');
        this.loadConnectionLogs();
      },
      error: (err) => {
        this.isTriggeringPull.set(false);
        this.pullResult.set({
          success: false,
          message: err?.error?.message || err?.message || 'Failed to trigger data fetch.'
        });
      }
    });
  }

  createDatasetDirectly(): void {
    if (!this.datasetName.trim() || !this.selectedCategoryId) {
      this.datasetError.set('Dataset name and category are required.');
      return;
    }

    this.isCreatingDataset.set(true);
    this.datasetError.set(null);

    const payload = {
      name: this.datasetName.trim(),
      description: this.datasetDescription.trim() || undefined,
      category_id: this.selectedCategoryId,
      url: this.serverUrl.trim(),
      username: this.username.trim(),
      password: this.password.trim(),
      dx: this.selectedDx,
      ou: this.selectedOu,
      is_public: 'false'
    };

    this.dhisApi.createDatasetFromDhis(payload).subscribe({
      next: (created) => {
        this.isCreatingDataset.set(false);
        this.message.success('Parquet dataset generated directly from DHIS2!');
        const dest = created?.slug || created?.id;
        this.router.navigate(['/datasets', dest]);
      },
      error: (err) => {
        this.isCreatingDataset.set(false);
        this.datasetError.set(err?.error?.message || err?.message || 'Failed to create dataset.');
      }
    });
  }

  loadSavedConnections(): void {
    this.loadingConnections.set(true);
    this.connectionApi.getApiConnections({ paging: 'false' }).subscribe({
      next: (res) => {
        this.loadingConnections.set(false);
        if (res && Array.isArray(res.items)) {
          this.savedConnections.set(res.items);
        }
      },
      error: () => {
        this.loadingConnections.set(false);
      }
    });
  }

  syncConnectionNow(connId: number): void {
    this.syncingId.set(connId);

    const payload: DhisSyncNowPayload = {
      connection_id: connId,
      type_of_process: 'sync_now'
    };

    this.dhisApi.syncNow(payload).subscribe({
      next: (res) => {
        this.syncingId.set(null);
        this.message.success(res?.message || 'Sync job triggered successfully.');
        this.loadConnectionLogs();
      },
      error: (err) => {
        this.syncingId.set(null);
        this.message.error(err?.error?.message || 'Failed to trigger sync job.');
      }
    });
  }

  loadConnectionLogs(): void {
    this.loadingLogs.set(true);
    this.connectionApi.getConnectionLogs({ pagesize: 20, paging: 'true' }).subscribe({
      next: (res) => {
        this.loadingLogs.set(false);
        if (res && Array.isArray(res.items)) {
          this.syncLogs.set(res.items);
        }
      },
      error: () => {
        this.loadingLogs.set(false);
      }
    });
  }

  getLogStatusBadge(status?: string | number): { color: string; label: string } {
    const s = String(status || '').toUpperCase();
    if (s === 'COMPLETED' || s === 'SUCCESS' || s === '1') {
      return { color: 'green', label: 'COMPLETED' };
    }
    if (s === 'FAILED' || s === 'ERROR' || s === '3') {
      return { color: 'red', label: 'FAILED' };
    }
    return { color: 'blue', label: s || 'STARTED' };
  }
}
