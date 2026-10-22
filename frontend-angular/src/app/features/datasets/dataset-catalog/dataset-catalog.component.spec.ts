import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { DatasetCatalogComponent } from './dataset-catalog.component';
import { APP_ICONS } from '../../../core/icons';

describe('DatasetCatalogComponent', () => {
  let component: DatasetCatalogComponent;
  let fixture: ComponentFixture<DatasetCatalogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DatasetCatalogComponent],
      providers: [provideNzIcons(APP_ICONS)],
    }).compileComponents();

    fixture = TestBed.createComponent(DatasetCatalogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
