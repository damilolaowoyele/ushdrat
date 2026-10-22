import { Component } from '@angular/core';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';

@Component({
  selector: 'app-database-import',
  standalone: true,
  imports: [NzCardModule, NzIconModule, NzTagModule],
  templateUrl: './database-import.component.html',
  styleUrl: './database-import.component.css',
})
export class DatabaseImportComponent {}
