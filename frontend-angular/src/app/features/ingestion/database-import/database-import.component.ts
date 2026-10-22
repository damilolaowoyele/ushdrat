import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ConnectionApiService } from '../../../core/services/connection-api-service/connection-api.service';
import { DatasetApiService } from '../../../core/services/dataset-api-service/dataset-api.service';
import {
  Category,
  CreateDbDatasetPayload,
  DatabaseConnection,
  FolderCategory,
  PaginatedResponse,
  TestConnectionPayload,
  TestConnectionResponse
} from '../../../core/api/models';

@Component({
  selector: 'app-database-import',
  imports: [
    ReactiveFormsModule,
    NzCardModule,
    NzButtonModule,
    NzTableModule,
    NzSelectModule,
    NzInputModule,
    NzInputNumberModule,
    NzModalModule,
    NzAlertModule,
    NzTagModule,
    NzIconModule,
    NzSpinModule,
    NzSwitchModule,
    NzEmptyModule,
  ],
  templateUrl: './database-import.component.html',
  styleUrl: './database-import.component.css'
})
export class DatabaseImportComponent implements OnInit {
  private readonly connectionApi = inject(ConnectionApiService);
  private readonly datasetApi = inject(DatasetApiService);
  private readonly router = inject(Router);
  private readonly message = inject(NzMessageService);

  readonly connections = signal<DatabaseConnection[]>([]);
  readonly loadingConnections = signal<boolean>(false);
  readonly selectedConnectionId = signal<number | null>(null);

  readonly tables = signal<string[]>([]);
  readonly loadingTables = signal<boolean>(false);
  readonly selectedTable = signal<string | null>(null);

  readonly tableColumns = signal<{ name: string; type: string }[]>([]);
  readonly loadingColumns = signal<boolean>(false);

  readonly categories = signal<Category[]>([]);
  readonly folderCategories = signal<FolderCategory[]>([]);

  readonly isSubmitting = signal<boolean>(false);
  readonly submitError = signal<string | null>(null);

  // New Connection Modal
  readonly isNewConnModalVisible = signal<boolean>(false);
  readonly isTestingConnection = signal<boolean>(false);
  readonly testConnectionResult = signal<TestConnectionResponse | null>(null);
  readonly isSavingConnection = signal<boolean>(false);

  readonly connectionForm = new FormGroup({
    name: new FormControl<string>('', { nonNullable: true }),
    dbType: new FormControl<number>(3, { nonNullable: true }),
    host: new FormControl<string>('localhost', { nonNullable: true }),
    port: new FormControl<number>(5432, { nonNullable: true }),
    username: new FormControl<string>('', { nonNullable: true }),
    password: new FormControl<string>('', { nonNullable: true }),
    database: new FormControl<string>('', { nonNullable: true })
  });

  get newConnName(): string {
    return this.connectionForm.controls.name.value;
  }
  set newConnName(val: string) {
    this.connectionForm.controls.name.setValue(val);
  }

  get newConnDbType(): number {
    return this.connectionForm.controls.dbType.value;
  }
  set newConnDbType(val: number) {
    if (this.connectionForm.controls.dbType.value !== val) {
      this.connectionForm.controls.dbType.setValue(val);
    }
  }

  get newConnHost(): string {
    return this.connectionForm.controls.host.value;
  }
  set newConnHost(val: string) {
    if (this.connectionForm.controls.host.value !== val) {
      this.connectionForm.controls.host.setValue(val);
    }
  }

  get newConnPort(): number {
    return this.connectionForm.controls.port.value;
  }
  set newConnPort(val: number) {
    if (this.connectionForm.controls.port.value !== val) {
      this.connectionForm.controls.port.setValue(val);
    }
  }

  get newConnUsername(): string {
    return this.connectionForm.controls.username.value;
  }
  set newConnUsername(val: string) {
    if (this.connectionForm.controls.username.value !== val) {
      this.connectionForm.controls.username.setValue(val);
    }
  }

  get newConnPassword(): string {
    return this.connectionForm.controls.password.value;
  }
  set newConnPassword(val: string) {
    if (this.connectionForm.controls.password.value !== val) {
      this.connectionForm.controls.password.setValue(val);
    }
  }

  get newConnDatabase(): string {
    return this.connectionForm.controls.database.value;
  }
  set newConnDatabase(val: string) {
    if (this.connectionForm.controls.database.value !== val) {
      this.connectionForm.controls.database.setValue(val);
    }
  }

  // Dataset Config Form
  readonly datasetForm = new FormGroup({
    name: new FormControl<string>('', { nonNullable: true }),
    description: new FormControl<string>('', { nonNullable: true }),
    categoryId: new FormControl<number | null>(null),
    folderId: new FormControl<number | null>(null),
    isPublic: new FormControl<boolean>(false, { nonNullable: true })
  });

  get datasetName(): string {
    return this.datasetForm.controls.name.value;
  }
  set datasetName(val: string) {
    this.datasetForm.controls.name.setValue(val);
  }

  get datasetDescription(): string {
    return this.datasetForm.controls.description.value;
  }
  set datasetDescription(val: string) {
    this.datasetForm.controls.description.setValue(val);
  }

  get selectedCategoryId(): number | null {
    return this.datasetForm.controls.categoryId.value;
  }
  set selectedCategoryId(val: number | null) {
    this.datasetForm.controls.categoryId.setValue(val);
  }

  get selectedFolderId(): number | null {
    return this.datasetForm.controls.folderId.value;
  }
  set selectedFolderId(val: number | null) {
    this.datasetForm.controls.folderId.setValue(val);
  }

  get isPublic(): boolean {
    return this.datasetForm.controls.isPublic.value;
  }
  set isPublic(val: boolean) {
    this.datasetForm.controls.isPublic.setValue(val);
  }

  ngOnInit(): void {
    this.connectionForm.controls.dbType.valueChanges.subscribe((t) => this.onDbTypeChange(t));
    this.loadConnections();
    this.loadCategories();
  }

  loadConnections(): void {
    this.loadingConnections.set(true);
    this.connectionApi.getDatabaseConnections({ paging: 'false' }).subscribe({
      next: (res) => {
        this.loadingConnections.set(false);
        if (res && Array.isArray(res.items)) {
          this.connections.set(res.items);
        }
      },
      error: () => {
        this.loadingConnections.set(false);
      }
    });
  }

  loadCategories(): void {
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

    this.datasetApi.getFolderCategories({ paging: 'false' }).subscribe({
      next: (res) => {
        if (res && Array.isArray(res.items)) {
          this.folderCategories.set(res.items);
        }
      },
      error: () => {}
    });
  }

  onSelectConnection(connId: number | null): void {
    this.selectedConnectionId.set(connId);
    this.selectedTable.set(null);
    this.tables.set([]);
    this.tableColumns.set([]);

    if (!connId) return;

    this.loadingTables.set(true);
    this.connectionApi.getConnectionTables(connId).subscribe({
      next: (res) => {
        this.loadingTables.set(false);
        this.tables.set(res?.tables || []);
      },
      error: () => {
        this.loadingTables.set(false);
        this.message.error('Failed to load tables from database connection.');
      }
    });
  }

  onSelectTable(tableName: string): void {
    this.selectedTable.set(tableName);
    const connId = this.selectedConnectionId();
    if (!connId || !tableName) return;

    if (!this.datasetName) {
      this.datasetName = tableName.replace(/[-_]/g, ' ');
    }

    this.loadingColumns.set(true);
    this.connectionApi.getTableColumns(connId, tableName).subscribe({
      next: (res) => {
        this.loadingColumns.set(false);
        this.tableColumns.set(res?.columns || []);
      },
      error: () => {
        this.loadingColumns.set(false);
        this.message.error('Failed to introspect table columns.');
      }
    });
  }

  openNewConnectionModal(): void {
    this.connectionForm.reset({
      name: '',
      dbType: 3,
      host: 'localhost',
      port: 5432,
      username: '',
      password: '',
      database: ''
    });
    this.testConnectionResult.set(null);
    this.isNewConnModalVisible.set(true);
  }

  closeNewConnectionModal(): void {
    this.isNewConnModalVisible.set(false);
  }

  onDbTypeChange(type: number): void {
    if (this.connectionForm.controls.dbType.value !== type) {
      this.connectionForm.controls.dbType.setValue(type, { emitEvent: false });
    }
    if (type === 3) {
      this.newConnPort = 5432;
    } else if (type === 4) {
      this.newConnPort = 3306;
    } else if (type === 5) {
      this.newConnPort = 0;
    }
  }

  testConnection(): void {
    const payload: TestConnectionPayload = {
      db_type: this.newConnDbType,
      host: this.newConnHost,
      port: this.newConnPort,
      username: this.newConnUsername,
      password: this.newConnPassword,
      database: this.newConnDatabase
    };

    this.isTestingConnection.set(true);
    this.testConnectionResult.set(null);

    this.connectionApi.testConnection(payload).subscribe({
      next: (res) => {
        this.isTestingConnection.set(false);
        this.testConnectionResult.set(res);
      },
      error: (err) => {
        this.isTestingConnection.set(false);
        this.testConnectionResult.set({
          connected: false,
          message: err?.error?.message || err?.message || 'Connection test failed.'
        });
      }
    });
  }

  saveConnection(): void {
    if (!this.newConnName.trim() || !this.newConnDatabase.trim()) {
      this.message.warning('Connection name and database name are required.');
      return;
    }

    this.isSavingConnection.set(true);

    const payload: Partial<DatabaseConnection> = {
      name: this.newConnName.trim(),
      db_type: this.newConnDbType,
      host: this.newConnHost,
      port: this.newConnPort,
      username: this.newConnUsername,
      password: this.newConnPassword,
      database: this.newConnDatabase
    };

    this.connectionApi.createDatabaseConnection(payload).subscribe({
      next: (saved) => {
        this.isSavingConnection.set(false);
        this.isNewConnModalVisible.set(false);
        this.message.success('Database connection saved successfully!');
        this.connections.update((list) => [saved, ...list]);
        this.onSelectConnection(saved.id);
      },
      error: (err) => {
        this.isSavingConnection.set(false);
        this.message.error(err?.error?.message || 'Failed to save database connection.');
      }
    });
  }

  getDbTypeName(dbType: number): string {
    switch (dbType) {
      case 3:
        return 'PostgreSQL';
      case 4:
        return 'MySQL';
      case 5:
        return 'SQLite';
      default:
        return 'Database';
    }
  }

  publishDataset(): void {
    const connId = this.selectedConnectionId();
    const tableName = this.selectedTable();
    const name = this.datasetName.trim();
    const categoryId = this.selectedCategoryId;

    if (!connId || !tableName) {
      this.submitError.set('Please select a connection and a database table.');
      return;
    }
    if (!name) {
      this.submitError.set('Dataset name is required.');
      return;
    }
    if (!categoryId) {
      this.submitError.set('Please select a category.');
      return;
    }

    this.isSubmitting.set(true);
    this.submitError.set(null);

    const payload: CreateDbDatasetPayload = {
      name: name,
      description: this.datasetDescription.trim() || undefined,
      category_id: categoryId,
      connection_id: connId,
      table_name: tableName,
      folder_id: this.selectedFolderId ?? undefined,
      is_public: this.isPublic ? 'true' : 'false'
    };

    this.connectionApi.createDatasetFromDb(payload).subscribe({
      next: (created) => {
        this.isSubmitting.set(false);
        this.message.success('Database table imported successfully!');
        const dest = created?.slug || created?.id;
        this.router.navigate(['/datasets', dest]);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        const errorMsg =
          err?.error?.message || err?.message || 'Failed to import table as dataset.';
        this.submitError.set(errorMsg);
      }
    });
  }
}
