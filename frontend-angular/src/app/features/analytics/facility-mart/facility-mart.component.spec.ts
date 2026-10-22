import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { FacilityMartComponent } from './facility-mart.component';
import { APP_ICONS } from '../../../core/icons';

describe('FacilityMartComponent', () => {
  let component: FacilityMartComponent;
  let fixture: ComponentFixture<FacilityMartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FacilityMartComponent],
      providers: [provideNzIcons(APP_ICONS)],
    }).compileComponents();

    fixture = TestBed.createComponent(FacilityMartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
