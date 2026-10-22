import { Component } from '@angular/core';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';

@Component({
  selector: 'app-workspace-overview',
  standalone: true,
  imports: [NzCardModule, NzIconModule, NzTagModule],
  templateUrl: './workspace-overview.component.html',
  styleUrl: './workspace-overview.component.css',
})
export class WorkspaceOverviewComponent {}
