import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { ChartStudioComponent } from './chart-studio.component';
import { APP_ICONS } from '../../../core/icons';

describe('ChartStudioComponent', () => {
  let component: ChartStudioComponent;
  let fixture: ComponentFixture<ChartStudioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChartStudioComponent],
      providers: [provideNzIcons(APP_ICONS)],
    }).compileComponents();

    fixture = TestBed.createComponent(ChartStudioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
