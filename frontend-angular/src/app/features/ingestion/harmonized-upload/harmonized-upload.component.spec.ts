import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { of } from 'rxjs';
import { describe, beforeEach, it, expect, vi } from 'vitest';
import { HarmonizedUploadComponent } from './harmonized-upload.component';
import { APP_ICONS } from '../../../core/icons';
import { DhisApiService } from '../../../core/services/dhis-api-service/dhis-api.service';
import {
  DataElement,
  FileDatasourceUploadPayload,
  OrganisationMapping,
  PaginatedResponse
} from '../../../core/api/models';

describe('HarmonizedUploadComponent', () => {
  let component: HarmonizedUploadComponent;
  let fixture: ComponentFixture<HarmonizedUploadComponent>;
  let mockDhisApi: {
    getOrganisationMappings: ReturnType<typeof vi.fn>;
    getDataElements: ReturnType<typeof vi.fn>;
    uploadFileDatasource: ReturnType<typeof vi.fn>;
  };

  const mockMappings: PaginatedResponse<OrganisationMapping> = {
    total: 1,
    page: 1,
    items: [
      {
        id: 7,
        name: 'National MFL Registry',
        column_definitions: [
          { name: 'facility_name', data_type: 'VARCHAR' },
          { name: 'facility_code', data_type: 'VARCHAR' }
        ]
      }
    ]
  };

  const mockDataElements: PaginatedResponse<DataElement> = {
    total: 2,
    page: 1,
    items: [
      { id: 101, name: 'ANC 1st Visit' },
      { id: 102, name: 'Total Deliveries' }
    ]
  };

  beforeEach(async () => {
    mockDhisApi = {
      getOrganisationMappings: vi.fn().mockReturnValue(of(mockMappings)),
      getDataElements: vi.fn().mockReturnValue(of(mockDataElements)),
      uploadFileDatasource: vi.fn().mockReturnValue(of({ status: 'success' }))
    };

    await TestBed.configureTestingModule({
      imports: [HarmonizedUploadComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideNzIcons(APP_ICONS),
        { provide: DhisApiService, useValue: mockDhisApi }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HarmonizedUploadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load mappings and data element lookups', () => {
    expect(component).toBeTruthy();
    expect(mockDhisApi.getOrganisationMappings).toHaveBeenCalled();
    expect(mockDhisApi.getDataElements).toHaveBeenCalled();
    expect(component.mappings().length).toBe(1);
    expect(component.dataElements().length).toBe(2);
  });

  it('should auto-populate mapping columns when an organisation mapping is selected', () => {
    component.onMappingChange(7);

    expect(component.selectedMappingId()).toBe(7);
    expect(component.mappingOrgColumn).toBe('facility_name');
    expect(component.masterFacilityIdColumn).toBe('facility_code');
  });

  it('should add and remove value column mapping rows', () => {
    expect(component.valueMappings().length).toBe(1);

    component.addValueMapping();
    expect(component.valueMappings().length).toBe(2);

    component.removeValueMapping(0);
    expect(component.valueMappings().length).toBe(1);
  });

  it('should submit harmonized file upload with mapped payload', () => {
    const testFile = new File(['data'], 'facility_report.csv');
    component.selectedFile.set(testFile);
    component.selectedMappingId.set(7);
    component.dataFileOrgColumn = 'health_facility';
    component.mappingOrgColumn = 'facility_name';
    component.masterFacilityIdColumn = 'facility_code';
    component.periodColumn = 'month_year';
    component.sheetName = 'Sheet1';
    component.valueMappings.set([
      { source_column_name: 'anc_1', data_element: 101 },
      { source_column_name: 'deliveries', data_element: 102 }
    ]);

    component.submitHarmonizedUpload();

    expect(mockDhisApi.uploadFileDatasource).toHaveBeenCalled();
    const [payload, file, sheetName] = mockDhisApi.uploadFileDatasource.mock.calls[0];
    expect(payload.mapping_id).toBe(7);
    expect(payload.data_file_org_column).toBe('health_facility');
    expect(payload.mapping_org_column).toBe('facility_name');
    expect(payload.master_facility_id_column).toBe('facility_code');
    expect(payload.period_column).toBe('month_year');
    expect(payload.mappings.length).toBe(2);
    expect(file).toBe(testFile);
    expect(sheetName).toBe('Sheet1');
    expect(component.submitSuccess()).toBe(true);
  });
});
