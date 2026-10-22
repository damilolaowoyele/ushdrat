import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { NzMessageService } from 'ng-zorro-antd/message';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { IndicatorsComponent } from './indicators.component';
import { AnalyticsApiService } from '../../../core/services/analytics-api-service/analytics-api.service';
import { DhisApiService } from '../../../core/services/dhis-api-service/dhis-api.service';
import { APP_ICONS } from '../../../core/icons';
import { DataElement, Indicator, PaginatedResponse } from '../../../core/api/models';

describe('IndicatorsComponent', () => {
  let component: IndicatorsComponent;
  let fixture: ComponentFixture<IndicatorsComponent>;
  let mockAnalyticsApi: {
    getIndicators: ReturnType<typeof vi.fn>;
    createIndicator: ReturnType<typeof vi.fn>;
    updateIndicator: ReturnType<typeof vi.fn>;
    deleteIndicator: ReturnType<typeof vi.fn>;
  };
  let mockDhisApi: {
    getDataElements: ReturnType<typeof vi.fn>;
  };
  let mockMessageService: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
    warning: ReturnType<typeof vi.fn>;
  };

  const mockIndicators: PaginatedResponse<Indicator> = {
    total: 1,
    page: 1,
    items: [
      {
        id: 1,
        name: 'ANC 1st Visit Coverage',
        code: 'ANC_1_COV',
        factor: 100,
        numerator: [
          { type: 'element', value: 10, label: 'ANC 1st Visits' },
        ],
        denominator: [
          { type: 'element', value: 11, label: 'Total Pregnant Women' },
        ],
        status: 'Active',
      },
    ],
  };

  const mockDataElements: PaginatedResponse<DataElement> = {
    total: 2,
    page: 1,
    items: [
      { id: 10, name: 'ANC 1st Visits' },
      { id: 11, name: 'Total Pregnant Women' },
    ],
  };

  beforeEach(async () => {
    mockAnalyticsApi = {
      getIndicators: vi.fn().mockReturnValue(of(mockIndicators)),
      createIndicator: vi.fn(),
      updateIndicator: vi.fn(),
      deleteIndicator: vi.fn(),
    };
    mockDhisApi = {
      getDataElements: vi.fn().mockReturnValue(of(mockDataElements)),
    };
    mockMessageService = {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [IndicatorsComponent],
      providers: [
        provideNoopAnimations(),
        provideNzIcons(APP_ICONS),
        { provide: AnalyticsApiService, useValue: mockAnalyticsApi },
        { provide: DhisApiService, useValue: mockDhisApi },
        { provide: NzMessageService, useValue: mockMessageService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(IndicatorsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load indicators and data elements on init', () => {
    expect(component).toBeTruthy();
    expect(mockAnalyticsApi.getIndicators).toHaveBeenCalled();
    expect(mockDhisApi.getDataElements).toHaveBeenCalled();
    expect(component.indicators().length).toBe(1);
    expect(component.dataElements().length).toBe(2);
  });

  it('should open create modal and reset controls', () => {
    component.openCreateModal();
    expect(component.modalVisible()).toBe(true);
    expect(component.editingIndicatorId()).toBeNull();
    expect(component.numeratorBlocks().length).toBe(0);
    expect(component.denominatorBlocks().length).toBe(0);
  });

  it('should append tokens to numerator and denominator', () => {
    component.openCreateModal();

    // Active target is numerator
    component.selectedDataElementId.setValue(10);
    component.addDataElementToken();
    expect(component.numeratorBlocks().length).toBe(1);
    expect(component.numeratorBlocks()[0].label).toBe('ANC 1st Visits');

    component.addOperatorToken('+');
    expect(component.numeratorBlocks().length).toBe(2);

    // Switch to denominator
    component.activeTarget.set('denominator');
    component.selectedDataElementId.setValue(11);
    component.addDataElementToken();
    expect(component.denominatorBlocks().length).toBe(1);
    expect(component.denominatorBlocks()[0].label).toBe('Total Pregnant Women');

    // Formula preview check
    expect(component.formulaPreview()).toContain('ANC 1st Visits');
    expect(component.formulaPreview()).toContain('Total Pregnant Women');
  });

  it('should save a new indicator via analyticsApi.createIndicator', () => {
    component.openCreateModal();
    component.nameControl.setValue('Immunization Rate');
    component.codeControl.setValue('IMM_RATE');
    component.factorControl.setValue(100);

    // Add numerator block
    component.selectedDataElementId.setValue(10);
    component.addDataElementToken();

    mockAnalyticsApi.createIndicator.mockReturnValue(
      of({ id: 2, name: 'Immunization Rate' } as Indicator)
    );

    component.saveIndicator();

    expect(mockAnalyticsApi.createIndicator).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Immunization Rate',
        code: 'IMM_RATE',
        factor: 100,
        numerator: expect.any(Array),
      })
    );
    expect(mockMessageService.success).toHaveBeenCalled();
    expect(component.modalVisible()).toBe(false);
  });

  it('should delete an indicator via analyticsApi.deleteIndicator', () => {
    mockAnalyticsApi.deleteIndicator.mockReturnValue(of(undefined));

    component.deleteIndicator(1);

    expect(mockAnalyticsApi.deleteIndicator).toHaveBeenCalledWith(1);
    expect(component.indicators().length).toBe(0);
    expect(mockMessageService.success).toHaveBeenCalledWith('Indicator deleted.');
  });
});
