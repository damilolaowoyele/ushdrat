import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzMessageService } from 'ng-zorro-antd/message';
import { DhisApiService } from '../../../core/services/dhis-api-service/dhis-api.service';
import {
  DataElement,
  FileDatasourceUploadPayload,
  OrganisationMapping,
  ValueColumnMapping
} from '../../../core/api/models';

@Component({
  selector: 'app-harmonized-upload',
  standalone: true,
  imports: [
    FormsModule,
    NzCardModule,
    NzButtonModule,
    NzInputModule,
    NzSelectModule,
    NzAlertModule,
    NzIconModule,
    NzTagModule,
  ],
  templateUrl: './harmonized-upload.component.html',
  styleUrl: './harmonized-upload.component.css'
})
export class HarmonizedUploadComponent implements OnInit {
  private readonly dhisApi = inject(DhisApiService);
  private readonly message = inject(NzMessageService);

  readonly mappings = signal<OrganisationMapping[]>([]);
  readonly dataElements = signal<DataElement[]>([]);
  readonly loadingLookups = signal<boolean>(false);

  readonly selectedMappingId = signal<number | null>(null);
  readonly selectedFile = signal<File | null>(null);

  sheetName = '';
  dataFileOrgColumn = '';
  mappingOrgColumn = '';
  masterFacilityIdColumn = '';
  periodColumn = '';

  readonly valueMappings = signal<ValueColumnMapping[]>([
    { source_column_name: '', data_element: undefined }
  ]);

  readonly isSubmitting = signal<boolean>(false);
  readonly submitError = signal<string | null>(null);
  readonly submitSuccess = signal<boolean>(false);

  ngOnInit(): void {
    this.loadLookups();
  }

  loadLookups(): void {
    this.loadingLookups.set(true);
    this.dhisApi.getOrganisationMappings({ paging: 'false' }).subscribe({
      next: (res) => {
        if (res && Array.isArray(res.items)) {
          this.mappings.set(res.items);
        }
      },
      error: () => {}
    });

    this.dhisApi.getDataElements({ paging: 'false' }).subscribe({
      next: (res) => {
        this.loadingLookups.set(false);
        if (res && Array.isArray(res.items)) {
          this.dataElements.set(res.items);
        }
      },
      error: () => {
        this.loadingLookups.set(false);
      }
    });
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile.set(input.files[0]);
    }
  }

  onMappingChange(id: number | null): void {
    this.selectedMappingId.set(id);
    const chosen = this.mappings().find((m) => m.id === id);
    if (chosen && chosen.column_definitions && chosen.column_definitions.length > 0) {
      // Intelligently hint common facility columns if present
      const names = chosen.column_definitions.map((c) => c.name.toLowerCase());
      const facilityCol = chosen.column_definitions.find((c) =>
        c.name.toLowerCase().includes('facility') || c.name.toLowerCase().includes('name')
      );
      const codeCol = chosen.column_definitions.find((c) =>
        c.name.toLowerCase().includes('id') || c.name.toLowerCase().includes('code')
      );

      if (facilityCol && !this.mappingOrgColumn) {
        this.mappingOrgColumn = facilityCol.name;
      }
      if (codeCol && !this.masterFacilityIdColumn) {
        this.masterFacilityIdColumn = codeCol.name;
      }
    }
  }

  addValueMapping(): void {
    this.valueMappings.update((list) => [
      ...list,
      { source_column_name: '', data_element: undefined }
    ]);
  }

  removeValueMapping(index: number): void {
    this.valueMappings.update((list) => {
      const updated = [...list];
      updated.splice(index, 1);
      return updated.length > 0 ? updated : [{ source_column_name: '', data_element: undefined }];
    });
  }

  submitHarmonizedUpload(): void {
    const file = this.selectedFile();
    const mappingId = this.selectedMappingId();

    if (!file) {
      this.submitError.set('Please select a facility data file.');
      return;
    }
    if (!mappingId) {
      this.submitError.set('Please select an Organisation Mapping.');
      return;
    }
    if (!this.dataFileOrgColumn.trim() || !this.mappingOrgColumn.trim()) {
      this.submitError.set('Both data file org column and mapping org column are required.');
      return;
    }
    if (!this.masterFacilityIdColumn.trim() || !this.periodColumn.trim()) {
      this.submitError.set('Master facility ID column and period column are required.');
      return;
    }

    // Filter valid value mappings
    const validMappings = this.valueMappings().filter(
      (m) => m.source_column_name.trim() && m.data_element
    );

    this.isSubmitting.set(true);
    this.submitError.set(null);
    this.submitSuccess.set(false);

    const payload: FileDatasourceUploadPayload = {
      mapping_id: mappingId,
      data_file_org_column: this.dataFileOrgColumn.trim(),
      mapping_org_column: this.mappingOrgColumn.trim(),
      master_facility_id_column: this.masterFacilityIdColumn.trim(),
      period_column: this.periodColumn.trim(),
      mappings: validMappings
    };

    this.dhisApi.uploadFileDatasource(payload, file, this.sheetName.trim() || undefined).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.submitSuccess.set(true);
        this.message.success('Harmonized facility file uploaded and staged successfully!');
      },
      error: (err) => {
        this.isSubmitting.set(false);
        const errorMsg =
          err?.error?.message || err?.message || 'Failed to process harmonized file upload.';
        this.submitError.set(errorMsg);
      }
    });
  }

  resetForm(): void {
    this.selectedFile.set(null);
    this.selectedMappingId.set(null);
    this.dataFileOrgColumn = '';
    this.mappingOrgColumn = '';
    this.masterFacilityIdColumn = '';
    this.periodColumn = '';
    this.sheetName = '';
    this.valueMappings.set([{ source_column_name: '', data_element: undefined }]);
    this.submitSuccess.set(false);
    this.submitError.set(null);
  }
}
