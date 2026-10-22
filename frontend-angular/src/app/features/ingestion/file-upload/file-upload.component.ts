import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NzStepsModule } from 'ng-zorro-antd/steps';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzUploadFile, NzUploadModule } from 'ng-zorro-antd/upload';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzMessageService } from 'ng-zorro-antd/message';
import { DatasetApiService } from '../../../core/services/dataset-api-service/dataset-api.service';
import {
  Category,
  CreateFileDatasetPayload,
  DatasetColumn,
  FolderCategory,
  PaginatedResponse,
  UploadStagingResponse
} from '../../../core/api/models';

@Component({
  selector: 'app-file-upload',
  standalone: true,
  imports: [
    FormsModule,
    NzStepsModule,
    NzCardModule,
    NzButtonModule,
    NzUploadModule,
    NzTableModule,
    NzInputModule,
    NzSelectModule,
    NzSwitchModule,
    NzAlertModule,
    NzSpinModule,
    NzTagModule,
    NzIconModule,
  ],
  templateUrl: './file-upload.component.html',
  styleUrl: './file-upload.component.css'
})
export class FileUploadComponent implements OnInit {
  private readonly datasetApi = inject(DatasetApiService);
  private readonly router = inject(Router);
  private readonly message = inject(NzMessageService);

  readonly currentStep = signal<number>(0);
  readonly selectedFile = signal<File | null>(null);
  readonly isStaging = signal<boolean>(false);
  readonly stagingError = signal<string | null>(null);

  readonly stagedData = signal<UploadStagingResponse | null>(null);
  readonly columns = signal<DatasetColumn[]>([]);
  readonly rowCount = signal<number>(0);

  readonly categories = signal<Category[]>([]);
  readonly folderCategories = signal<FolderCategory[]>([]);

  readonly isSubmitting = signal<boolean>(false);
  readonly submitError = signal<string | null>(null);

  // Form Model
  datasetName = '';
  datasetDescription = '';
  selectedCategoryId: number | null = null;
  selectedFolderId: number | null = null;
  versionCode = 'v1';
  source = '';
  isPublic = false;

  readonly acceptedExtensions = '.csv,.xls,.xlsx,.json,.parquet,.sas7bdat,.dta,.sav,.tsv';

  ngOnInit(): void {
    this.loadLookups();
  }

  loadLookups(): void {
    this.datasetApi.getCategories({ paging: 'false' }).subscribe({
      next: (res) => {
        if (Array.isArray(res)) {
          this.categories.set(res);
        } else if (res && Array.isArray((res as PaginatedResponse<Category>).items)) {
          this.categories.set((res as PaginatedResponse<Category>).items);
        }
      },
      error: () => {
        // Fallback or leave empty
      }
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

  beforeUpload = (file: NzUploadFile): boolean => {
    // Cast to native File object
    const nativeFile = file as unknown as File;
    this.selectedFile.set(nativeFile);
    this.stagingError.set(null);
    return false; // Prevent automatic ng-zorro upload
  };

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile.set(input.files[0]);
      this.stagingError.set(null);
    }
  }

  stageSelectedFile(): void {
    const file = this.selectedFile();
    if (!file) {
      this.stagingError.set('Please select a file to upload.');
      return;
    }

    this.isStaging.set(true);
    this.stagingError.set(null);

    this.datasetApi.uploadStagingFile(file).subscribe({
      next: (res) => {
        this.isStaging.set(false);
        this.stagedData.set(res);
        this.rowCount.set(res.rows || 0);

        const cols: DatasetColumn[] = (res.file_schema || []).map((c) => ({
          name: c.name,
          data_type: c.data_type,
          description: c.description || ''
        }));
        this.columns.set(cols);

        // Prepopulate dataset name from file name without extension
        if (!this.datasetName) {
          const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
          this.datasetName = baseName.replace(/[-_]/g, ' ');
        }

        this.currentStep.set(1);
      },
      error: (err) => {
        this.isStaging.set(false);
        const errorMsg =
          err?.error?.message || err?.message || 'Failed to process file and extract schema.';
        this.stagingError.set(errorMsg);
      }
    });
  }

  updateColumnDescription(index: number, newDesc: string): void {
    this.columns.update((cols) => {
      const updated = [...cols];
      updated[index] = { ...updated[index], description: newDesc };
      return updated;
    });
  }

  goToStep(step: number): void {
    this.currentStep.set(step);
  }

  submitDataset(): void {
    if (!this.datasetName.trim()) {
      this.submitError.set('Dataset name is required.');
      return;
    }
    if (!this.selectedCategoryId) {
      this.submitError.set('Please select a category.');
      return;
    }

    const staged = this.stagedData();
    if (!staged) {
      this.submitError.set('No staged file information found. Please re-upload.');
      return;
    }

    this.isSubmitting.set(true);
    this.submitError.set(null);

    // Backend expects is_public serialized as string "true" | "false"
    const payload: CreateFileDatasetPayload = {
      name: this.datasetName.trim(),
      description: this.datasetDescription.trim() || undefined,
      category_id: this.selectedCategoryId,
      folder_id: this.selectedFolderId ?? undefined,
      is_public: this.isPublic ? 'true' : 'false',
      file_name: staged.file_path,
      rows: this.rowCount(),
      version_code: this.versionCode || 'v1',
      columns: this.columns(),
      tags: []
    };

    this.datasetApi.createDataset(payload).subscribe({
      next: (created) => {
        this.isSubmitting.set(false);
        this.message.success('Dataset published successfully!');
        const dest = created?.slug || created?.id;
        this.router.navigate(['/datasets', dest]);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        const errorMsg =
          err?.error?.message || err?.message || 'Failed to publish dataset. Please try again.';
        this.submitError.set(errorMsg);
      }
    });
  }
}
