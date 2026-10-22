import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzMessageService } from 'ng-zorro-antd/message';
import { DhisApiService } from '../../../core/services/dhis-api-service/dhis-api.service';
import { OrganisationMapping, PaginatedResponse } from '../../../core/api/models';

@Component({
  selector: 'app-facility-mapping',
  imports: [
    ReactiveFormsModule,
    NzCardModule,
    NzButtonModule,
    NzTableModule,
    NzModalModule,
    NzInputModule,
    NzAlertModule,
    NzTagModule,
    NzIconModule,
    NzSpinModule,
    NzEmptyModule,
  ],
  templateUrl: './facility-mapping.component.html',
  styleUrl: './facility-mapping.component.css'
})
export class FacilityMappingComponent implements OnInit {
  private readonly dhisApi = inject(DhisApiService);
  private readonly message = inject(NzMessageService);

  readonly mappings = signal<OrganisationMapping[]>([]);
  readonly loading = signal<boolean>(false);
  readonly selectedMapping = signal<OrganisationMapping | null>(null);

  // Upload Modal
  readonly isUploadModalVisible = signal<boolean>(false);
  readonly isUploading = signal<boolean>(false);
  readonly uploadError = signal<string | null>(null);

  readonly uploadForm = new FormGroup({
    mappingName: new FormControl<string>('', { nonNullable: true }),
    sheetName: new FormControl<string>('', { nonNullable: true })
  });

  get mappingName(): string {
    return this.uploadForm.controls.mappingName.value;
  }
  set mappingName(val: string) {
    this.uploadForm.controls.mappingName.setValue(val);
  }

  get sheetName(): string {
    return this.uploadForm.controls.sheetName.value;
  }
  set sheetName(val: string) {
    this.uploadForm.controls.sheetName.setValue(val);
  }

  selectedFile: File | null = null;

  ngOnInit(): void {
    this.loadMappings();
  }

  loadMappings(): void {
    this.loading.set(true);
    this.dhisApi.getOrganisationMappings({ paging: 'false' }).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res && Array.isArray(res.items)) {
          this.mappings.set(res.items);
          if (res.items.length > 0 && !this.selectedMapping()) {
            this.selectedMapping.set(res.items[0]);
          }
        }
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  selectMapping(item: OrganisationMapping): void {
    this.selectedMapping.set(item);
  }

  openUploadModal(): void {
    this.uploadForm.reset({ mappingName: '', sheetName: '' });
    this.selectedFile = null;
    this.uploadError.set(null);
    this.isUploadModalVisible.set(true);
  }

  closeUploadModal(): void {
    this.isUploadModalVisible.set(false);
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
      if (!this.mappingName) {
        const baseName = input.files[0].name.substring(0, input.files[0].name.lastIndexOf('.')) || input.files[0].name;
        this.mappingName = baseName.replace(/[-_]/g, ' ');
      }
    }
  }

  submitMappingUpload(): void {
    const name = this.mappingName.trim();
    if (!name) {
      this.uploadError.set('Mapping definition name is required.');
      return;
    }
    if (!this.selectedFile) {
      this.uploadError.set('Please select an Excel or CSV mapping file.');
      return;
    }

    this.isUploading.set(true);
    this.uploadError.set(null);

    this.dhisApi
      .uploadOrganisationMapping(
        name,
        this.selectedFile,
        this.sheetName.trim() || undefined
      )
      .subscribe({
        next: (saved) => {
          this.isUploading.set(false);
          this.isUploadModalVisible.set(false);
          this.message.success('Master Facility Mapping uploaded successfully!');
          this.mappings.update((list) => [saved, ...list]);
          this.selectedMapping.set(saved);
        },
        error: (err) => {
          this.isUploading.set(false);
          const errorMsg =
            err?.error?.message || err?.message || 'Failed to upload organisation mapping.';
          this.uploadError.set(errorMsg);
        }
      });
  }
}
