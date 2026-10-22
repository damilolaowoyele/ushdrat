import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { FacilityMappingComponent } from './facility-mapping.component';
import { APP_ICONS } from '../../../core/icons';

describe('FacilityMappingComponent', () => {
  let component: FacilityMappingComponent;
  let fixture: ComponentFixture<FacilityMappingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FacilityMappingComponent],
      providers: [provideNzIcons(APP_ICONS)],
    }).compileComponents();

    fixture = TestBed.createComponent(FacilityMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
