import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { Dhis2SyncComponent } from './dhis2-sync.component';
import { APP_ICONS } from '../../../core/icons';

describe('Dhis2SyncComponent', () => {
  let component: Dhis2SyncComponent;
  let fixture: ComponentFixture<Dhis2SyncComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dhis2SyncComponent],
      providers: [provideNzIcons(APP_ICONS)],
    }).compileComponents();

    fixture = TestBed.createComponent(Dhis2SyncComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
