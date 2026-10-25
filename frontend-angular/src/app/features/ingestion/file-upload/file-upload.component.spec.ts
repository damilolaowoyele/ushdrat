import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { of, throwError } from 'rxjs';
import { describe, beforeEach, it, expect, vi } from 'vitest';
import { FileUploadComponent } from './file-upload.component';
import { APP_ICONS } from '../../../core/icons';
import { DatasetApiService } from '../../../core/services/dataset-api-service/dataset-api.service';
import {
  Category,
  CreateFileDatasetPayload,
  Dataset,
  FolderCategory,
  PaginatedResponse,
  UploadStagingResponse
} from '../../../core/api/models';

describe('FileUploadComponent', () => {
  let component: FileUploadComponent;
  let fixture: ComponentFixture<FileUploadComponent>;
  let mockDatasetApi: {
    getCategories: ReturnType<typeof vi.fn>;
    getFolderCategories: ReturnType<typeof vi.fn>;
    uploadStagingFile: ReturnType<typeof vi.fn>;
    createDataset: ReturnType<typeof vi.fn>;
  };
  let router: Router;

  const mockCategories: Category[] = [
    { id: 1, name: 'Health Surveys' },
    { id: 2, name: 'Demographics' }
  ];

  const mockFolderCategories: PaginatedResponse<FolderCategory> = {
    total: 1,
    page: 1,
    items: [{ id: 10, name: 'Surveys 2024' }]
  };

  const mockStagingResponse: UploadStagingResponse = {
    file_path: '/tmp/staged_data.parquet',
    rows: 1500,
    file_schema: [
      { name: 'facility_id', data_type: 'VARCHAR', description: 'Facility unique ID' },
      { name: 'patients_seen', data_type: 'INTEGER', description: '' }
    ]
  };

  const mockCreatedDataset: Dataset = {
    id: 99,
    name: 'Facility Survey 2024',
    slug: 'facility-survey-2024',
    uid: 'ds-uid-99',
    category_id: 1,
    is_public: false,
    created_at: '2026-01-01',
    user_id: 100
  };

  beforeEach(async () => {
    mockDatasetApi = {
      getCategories: vi.fn().mockReturnValue(of(mockCategories)),
      getFolderCategories: vi.fn().mockReturnValue(of(mockFolderCategories)),
      uploadStagingFile: vi.fn().mockReturnValue(of(mockStagingResponse)),
      createDataset: vi.fn().mockReturnValue(of(mockCreatedDataset))
    };

    await TestBed.configureTestingModule({
      imports: [FileUploadComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideNzIcons(APP_ICONS),
        { provide: DatasetApiService, useValue: mockDatasetApi }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate');

    fixture = TestBed.createComponent(FileUploadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load category lookups', () => {
    expect(component).toBeTruthy();
    expect(mockDatasetApi.getCategories).toHaveBeenCalled();
    expect(mockDatasetApi.getFolderCategories).toHaveBeenCalled();
    expect(component.categories().length).toBe(2);
    expect(component.folderCategories().length).toBe(1);
    expect(component.currentStep()).toBe(0);
  });

  it('should stage file and advance to step 1 with schema and row counts', () => {
    const testFile = new File(['col1,col2\nval1,val2'], 'test_survey.csv', { type: 'text/csv' });
    component.selectedFile.set(testFile);

    component.stageSelectedFile();

    expect(mockDatasetApi.uploadStagingFile).toHaveBeenCalledWith(testFile);
    expect(component.currentStep()).toBe(1);
    expect(component.rowCount()).toBe(1500);
    expect(component.columns().length).toBe(2);
    expect(component.columns()[0].name).toBe('facility_id');
    expect(component.datasetName).toBe('test survey');
  });

  it('should handle staging error gracefully', () => {
    mockDatasetApi.uploadStagingFile.mockReturnValue(throwError(() => new Error('Corrupt CSV file')));
    const testFile = new File(['invalid'], 'corrupt.csv');
    component.selectedFile.set(testFile);

    component.stageSelectedFile();

    expect(component.isStaging()).toBe(false);
    expect(component.stagingError()).toBe('Corrupt CSV file');
    expect(component.currentStep()).toBe(0);
  });

  it('should update column descriptions in step 1', () => {
    component.columns.set([
      { name: 'colA', data_type: 'VARCHAR', description: '' }
    ]);
    component.updateColumnDescription(0, 'Updated description');

    expect(component.columns()[0].description).toBe('Updated description');
  });

  it('should validate form and submit dataset with stringified boolean is_public', () => {
    component.stagedData.set(mockStagingResponse);
    component.rowCount.set(1500);
    component.columns.set([
      { name: 'facility_id', data_type: 'VARCHAR', description: 'Facility unique ID' }
    ]);
    component.datasetName = 'Facility Survey 2024';
    component.selectedCategoryId = 1;
    component.selectedFolderId = 10;
    component.isPublic = true;
    component.versionCode = 'v1';

    component.submitDataset();

    expect(mockDatasetApi.createDataset).toHaveBeenCalled();
    const passedPayload = mockDatasetApi.createDataset.mock.calls[0][0] as CreateFileDatasetPayload;
    expect(passedPayload.name).toBe('Facility Survey 2024');
    expect(passedPayload.category_id).toBe(1);
    expect(passedPayload.folder_id).toBe(10);
    expect(passedPayload.is_public).toBe('true');
    expect(passedPayload.file_name).toBe('/tmp/staged_data.parquet');
    expect(passedPayload.rows).toBe(1500);
    expect('tags' in passedPayload).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(['/datasets', 'facility-survey-2024']);
  });
});
