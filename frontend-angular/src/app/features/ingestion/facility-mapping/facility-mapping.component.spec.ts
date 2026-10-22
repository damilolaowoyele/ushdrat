import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { of } from 'rxjs';
import { describe, beforeEach, it, expect, vi } from 'vitest';
import { FacilityMappingComponent } from './facility-mapping.component';
import { APP_ICONS } from '../../../core/icons';
import { DhisApiService } from '../../../core/services/dhis-api-service/dhis-api.service';
import { OrganisationMapping, PaginatedResponse } from '../../../core/api/models';

describe('FacilityMappingComponent', () => {
  let component: FacilityMappingComponent;
  let fixture: ComponentFixture<FacilityMappingComponent>;
  let mockDhisApi: {
    getOrganisationMappings: ReturnType<typeof vi.fn>;
    uploadOrganisationMapping: ReturnType<typeof vi.fn>;
  };

  const mockMappings: PaginatedResponse<OrganisationMapping> = {
    total: 1,
    page: 1,
    items: [
      {
        id: 1,
        name: 'National MFL 2024',
        file_name: 'national_mfl_2024.xlsx',
        column_definitions: [
          { name: 'facility_code', data_type: 'VARCHAR' },
          { name: 'facility_name', data_type: 'VARCHAR' },
          { name: 'state', data_type: 'VARCHAR' },
          { name: 'lga', data_type: 'VARCHAR' }
        ],
        created_at: '2026-01-15'
      }
    ]
  };

  beforeEach(async () => {
    mockDhisApi = {
      getOrganisationMappings: vi.fn().mockReturnValue(of(mockMappings)),
      uploadOrganisationMapping: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [FacilityMappingComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideNzIcons(APP_ICONS),
        { provide: DhisApiService, useValue: mockDhisApi }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(FacilityMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load organisation mappings', () => {
    expect(component).toBeTruthy();
    expect(mockDhisApi.getOrganisationMappings).toHaveBeenCalled();
    expect(component.mappings().length).toBe(1);
    expect(component.selectedMapping()?.name).toBe('National MFL 2024');
    expect(component.selectedMapping()?.column_definitions?.length).toBe(4);
  });

  it('should select a mapping to inspect column definitions', () => {
    const secondMapping: OrganisationMapping = {
      id: 2,
      name: 'Regional Clinic Directory',
      column_definitions: [{ name: 'clinic_id', data_type: 'INTEGER' }]
    };
    component.selectMapping(secondMapping);

    expect(component.selectedMapping()).toEqual(secondMapping);
  });

  it('should open modal and upload new organisation mapping file', () => {
    const uploadedMapping: OrganisationMapping = {
      id: 3,
      name: 'State Hospital Registry',
      file_name: 'state_registry.csv',
      column_definitions: [{ name: 'id', data_type: 'INT' }]
    };
    mockDhisApi.uploadOrganisationMapping.mockReturnValue(of(uploadedMapping));

    component.openUploadModal();
    expect(component.isUploadModalVisible()).toBe(true);

    component.mappingName = 'State Hospital Registry';
    component.sheetName = 'Sheet1';
    component.selectedFile = new File(['content'], 'state_registry.csv');

    component.submitMappingUpload();

    expect(mockDhisApi.uploadOrganisationMapping).toHaveBeenCalledWith(
      'State Hospital Registry',
      expect.any(File),
      'Sheet1'
    );
    expect(component.isUploadModalVisible()).toBe(false);
    expect(component.mappings()[0].id).toBe(3);
    expect(component.selectedMapping()?.id).toBe(3);
  });
});
