import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { DatabaseImportComponent } from './database-import.component';
import { APP_ICONS } from '../../../core/icons';

describe('DatabaseImportComponent', () => {
  let component: DatabaseImportComponent;
  let fixture: ComponentFixture<DatabaseImportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DatabaseImportComponent],
      providers: [provideNzIcons(APP_ICONS)],
    }).compileComponents();

    fixture = TestBed.createComponent(DatabaseImportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
