import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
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
  imports: [
    ReactiveFormsModule,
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

  readonly harmonizedForm = new FormGroup({
    mappingId: new FormControl<number | null>(null),
    sheetName: new FormControl<string>('', { nonNullable: true }),
    dataFileOrgColumn: new FormControl<string>('', { nonNullable: true }),
    mappingOrgColumn: new FormControl<string>('', { nonNullable: true }),
    masterFacilityIdColumn: new FormControl<string>('', { nonNullable: true }),
    periodColumn: new FormControl<string>('', { nonNullable: true })
  });

  get sheetName(): string {
    return this.harmonizedForm.controls.sheetName.value;
  }
  set sheetName(val: string) {
    this.harmonizedForm.controls.sheetName.setValue(val);
  }

  get dataFileOrgColumn(): string {
    return this.harmonizedForm.controls.dataFileOrgColumn.value;
  }
  set dataFileOrgColumn(val: string) {
    this.harmonizedForm.controls.dataFileOrgColumn.setValue(val);
  }

  get mappingOrgColumn(): string {
    return this.harmonizedForm.controls.mappingOrgColumn.value;
  }
  set mappingOrgColumn(val: string) {
    this.harmonizedForm.controls.mappingOrgColumn.setValue(val);
  }

  get masterFacilityIdColumn(): string {
    return this.harmonizedForm.controls.masterFacilityIdColumn.value;
  }
  set masterFacilityIdColumn(val: string) {
    this.harmonizedForm.controls.masterFacilityIdColumn.setValue(val);
  }

  get periodColumn(): string {
    return this.harmonizedForm.controls.periodColumn.value;
  }
  set periodColumn(val: string) {
    this.harmonizedForm.controls.periodColumn.setValue(val);
  }

  readonly valueMappings = signal<ValueColumnMapping[]>([
    { source_column_name: '', data_element: undefined }
  ]);

  private readonly elementControls: FormControl<number | string | undefined>[] = [];

  readonly isSubmitting = signal<boolean>(false);
  readonly submitError = signal<string | null>(null);
  readonly submitSuccess = signal<boolean>(false);

  ngOnInit(): void {
    this.harmonizedForm.controls.mappingId.valueChanges.subscribe((id) => {
      this.selectedMappingId.set(id);
      this.onMappingChange(id);
    });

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
    if (this.harmonizedForm.controls.mappingId.value !== id) {
      this.harmonizedForm.controls.mappingId.setValue(id, { emitEvent: false });
    }
    const chosen = this.mappings().find((m) => m.id === id);
    if (chosen && chosen.column_definitions && chosen.column_definitions.length > 0) {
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

  getElementControl(index: number): FormControl<number | string | undefined> {
    while (this.elementControls.length <= index) {
      const idx = this.elementControls.length;
      const initialVal = this.valueMappings()[idx]?.data_element;
      const ctrl = new FormControl<number | string | undefined>(initialVal, { nonNullable: true });
      ctrl.valueChanges.subscribe((val) => {
        this.valueMappings.update((list) => {
          if (list[idx]) {
            const next = [...list];
            next[idx] = { ...next[idx], data_element: val };
            return next;
          }
          return list;
        });
      });
      this.elementControls.push(ctrl);
    }
    return this.elementControls[index];
  }

  updateSourceColumnName(index: number, name: string): void {
    this.valueMappings.update((list) => {
      const next = [...list];
      if (next[index]) {
        next[index] = { ...next[index], source_column_name: name };
      }
      return next;
    });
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
    if (index < this.elementControls.length) {
      this.elementControls.splice(index, 1);
    }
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
    this.harmonizedForm.reset({
      mappingId: null,
      sheetName: '',
      dataFileOrgColumn: '',
      mappingOrgColumn: '',
      masterFacilityIdColumn: '',
      periodColumn: ''
    });
    this.elementControls.length = 0;
    this.valueMappings.set([{ source_column_name: '', data_element: undefined }]);
    this.submitSuccess.set(false);
    this.submitError.set(null);
  }
}
