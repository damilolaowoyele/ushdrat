import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { HarmonizedUploadComponent } from './harmonized-upload.component';
import { APP_ICONS } from '../../../core/icons';

describe('HarmonizedUploadComponent', () => {
  let component: HarmonizedUploadComponent;
  let fixture: ComponentFixture<HarmonizedUploadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HarmonizedUploadComponent],
      providers: [provideNzIcons(APP_ICONS)],
    }).compileComponents();

    fixture = TestBed.createComponent(HarmonizedUploadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
