import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { NzMessageService } from 'ng-zorro-antd/message';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { FacilityMartComponent } from './facility-mart.component';
import { AnalyticsApiService } from '../../../core/services/analytics-api-service/analytics-api.service';
import { DhisApiService } from '../../../core/services/dhis-api-service/dhis-api.service';
import { APP_ICONS } from '../../../core/icons';
import { FacilityMartResponse, OrganisationUnitNode, PaginatedResponse } from '../../../core/api/models';

describe('FacilityMartComponent', () => {
  let component: FacilityMartComponent;
  let fixture: ComponentFixture<FacilityMartComponent>;
  let mockAnalyticsApi: {
    getDataSetCreatorData: ReturnType<typeof vi.fn>;
    generateDataSetCreatorData: ReturnType<typeof vi.fn>;
  };
  let mockDhisApi: {
    getOrganisationUnits: ReturnType<typeof vi.fn>;
  };
  let mockMessageService: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
    warning: ReturnType<typeof vi.fn>;
  };

  const mockMartResponse: FacilityMartResponse = {
    total: 2,
    data: [
      {
        facility_id: 1001,
        facility_name: 'Central General Hospital',
        Ward: 'Central Ward',
        LGA: 'Ikeja',
        State: 'Lagos',
        period: '202401',
        anc_1_visits: 120,
        anc_4_visits: 85,
        penta_3_doses: 98,
      },
      {
        facility_id: 1002,
        facility_name: 'North Primary Health Clinic',
        Ward: 'North Ward',
        LGA: 'Ikeja',
        State: 'Lagos',
        period: '202401',
        anc_1_visits: 45,
        anc_4_visits: 30,
        penta_3_doses: 40,
      },
    ],
  };

  const mockOrgUnits: PaginatedResponse<OrganisationUnitNode> = {
    total: 1,
    page: 1,
    items: [
      {
        id: 1,
        name: 'Nigeria',
        level: 1,
        children: [
          {
            id: 2,
            name: 'Lagos State',
            level: 2,
            parent_id: 1,
            children: [
              {
                id: 3,
                name: 'Ikeja LGA',
                level: 3,
                parent_id: 2,
                children: [],
              },
            ],
          },
        ],
      },
    ],
  };

  beforeEach(async () => {
    mockAnalyticsApi = {
      getDataSetCreatorData: vi.fn().mockReturnValue(of(mockMartResponse)),
      generateDataSetCreatorData: vi.fn(),
    };
    mockDhisApi = {
      getOrganisationUnits: vi.fn().mockReturnValue(of(mockOrgUnits)),
    };
    mockMessageService = {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [FacilityMartComponent],
      providers: [
        provideNoopAnimations(),
        provideNzIcons(APP_ICONS),
        { provide: AnalyticsApiService, useValue: mockAnalyticsApi },
        { provide: DhisApiService, useValue: mockDhisApi },
        { provide: NzMessageService, useValue: mockMessageService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FacilityMartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load pivoted data on init', () => {
    expect(component).toBeTruthy();
    expect(mockAnalyticsApi.getDataSetCreatorData).toHaveBeenCalledWith(1, 20);
    expect(component.tableData().length).toBe(2);
    expect(component.total()).toBe(2);
    expect(component.dynamicMetricColumns()).toEqual([
      'anc_1_visits',
      'anc_4_visits',
      'penta_3_doses',
    ]);
  });

  it('should change page index and page size', () => {
    component.onPageIndexChange(2);
    expect(mockAnalyticsApi.getDataSetCreatorData).toHaveBeenCalledWith(2, 20);

    component.onPageSizeChange(50);
    expect(component.pageIndex()).toBe(1);
    expect(mockAnalyticsApi.getDataSetCreatorData).toHaveBeenCalledWith(1, 50);
  });

  it('should trigger DuckDB dataset rebuild', () => {
    mockAnalyticsApi.generateDataSetCreatorData.mockReturnValue(of({ message: 'Success' }));

    component.rebuildMart();

    expect(mockAnalyticsApi.generateDataSetCreatorData).toHaveBeenCalled();
    expect(mockMessageService.success).toHaveBeenCalledWith(
      'DuckDB pivot job completed. Parquet mart rebuilt.'
    );
  });

  it('should open org unit hierarchy drawer and load tree', () => {
    component.openOrgUnitDrawer();
    expect(component.drawerVisible()).toBe(true);
    expect(mockDhisApi.getOrganisationUnits).toHaveBeenCalled();
    expect(component.orgUnitNodes().length).toBe(1);
    expect(component.orgUnitNodes()[0].title).toContain('Nigeria');
    expect(component.orgUnitNodes()[0].children?.length).toBe(1);
  });

  it('should compute responsive drawerWidth', () => {
    expect(component.drawerWidth()).toBeDefined();
    expect(typeof component.drawerWidth()).toBe('string');
  });
});
