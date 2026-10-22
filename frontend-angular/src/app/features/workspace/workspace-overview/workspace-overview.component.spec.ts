import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { WorkspaceOverviewComponent } from './workspace-overview.component';
import { APP_ICONS } from '../../../core/icons';

describe('WorkspaceOverviewComponent', () => {
  let component: WorkspaceOverviewComponent;
  let fixture: ComponentFixture<WorkspaceOverviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkspaceOverviewComponent],
      providers: [provideNzIcons(APP_ICONS)],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkspaceOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
