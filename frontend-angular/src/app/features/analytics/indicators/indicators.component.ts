import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';
import { DataElement, Indicator, IndicatorBlock } from '../../../core/api/models';
import { AnalyticsApiService } from '../../../core/services/analytics-api-service/analytics-api.service';
import { DhisApiService } from '../../../core/services/dhis-api-service/dhis-api.service';

@Component({
  selector: 'app-indicators',
  imports: [
    ReactiveFormsModule,
    NzCardModule,
    NzIconModule,
    NzTagModule,
    NzButtonModule,
    NzInputModule,
    NzInputNumberModule,
    NzSelectModule,
    NzModalModule,
    NzPopconfirmModule,
    NzEmptyModule,
    NzSpinModule,
    NzTableModule,
    NzBadgeModule,
    NzTooltipModule,
    NzRadioModule,
  ],
  templateUrl: './indicators.component.html',
  styleUrl: './indicators.component.css',
})
export class IndicatorsComponent implements OnInit {
  private readonly analyticsApi = inject(AnalyticsApiService);
  private readonly dhisApi = inject(DhisApiService);
  private readonly message = inject(NzMessageService);

  readonly loading = signal<boolean>(false);
  readonly saving = signal<boolean>(false);
  readonly indicators = signal<Indicator[]>([]);
  readonly dataElements = signal<DataElement[]>([]);

  // Modal & Builder state
  readonly modalVisible = signal<boolean>(false);
  readonly editingIndicatorId = signal<number | null>(null);
  readonly activeTarget = signal<'numerator' | 'denominator'>('numerator');

  // Formula blocks
  readonly numeratorBlocks = signal<IndicatorBlock[]>([]);
  readonly denominatorBlocks = signal<IndicatorBlock[]>([]);

  // Form controls
  readonly nameControl = new FormControl<string>('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(3)],
  });
  readonly codeControl = new FormControl<string>('', { nonNullable: true });
  readonly descriptionControl = new FormControl<string>('', { nonNullable: true });
  readonly factorControl = new FormControl<number>(100, {
    nonNullable: true,
    validators: [Validators.required, Validators.min(1)],
  });
  readonly statusControl = new FormControl<'Active' | 'Inactive'>('Active', {
    nonNullable: true,
  });

  // Expression token pickers
  readonly selectedDataElementId = new FormControl<number | null>(null);
  readonly customNumberValue = new FormControl<number | null>(null);

  readonly operators = ['+', '-', '*', '/', '(', ')'] as const;

  readonly factorOptions = [
    { value: 100, label: '% Per 100' },
    { value: 1000, label: 'Per 1,000' },
    { value: 10000, label: 'Per 10,000' },
    { value: 1, label: 'Unit Ratio 1' },
  ] as const;

  readonly searchRegistry = new FormControl<string>('', { nonNullable: true });

  readonly filteredIndicators = computed(() => {
    const query = this.searchRegistry.value.trim().toLowerCase();
    const list = this.indicators();
    if (!query) return list;
    return list.filter(
      (ind) =>
        ind.name.toLowerCase().includes(query) ||
        (ind.code && ind.code.toLowerCase().includes(query)) ||
        (ind.description && ind.description.toLowerCase().includes(query))
    );
  });

  readonly formulaPreview = computed(() => {
    const numStr = this.renderBlocksString(this.numeratorBlocks());
    const denStr = this.renderBlocksString(this.denominatorBlocks());
    const factor = this.factorControl.value || 100;

    if (!numStr && !denStr) {
      return '(Numerator / Denominator) * Factor';
    }

    if (!denStr) {
      return `( ${numStr || '0'} ) * ${factor}`;
    }

    return `( ( ${numStr || '0'} ) / ( ${denStr} ) ) * ${factor}`;
  });

  ngOnInit(): void {
    this.loadIndicators();
    this.loadDataElements();
  }

  loadIndicators(): void {
    this.loading.set(true);
    this.analyticsApi.getIndicators().subscribe({
      next: (res) => {
        const items = Array.isArray(res)
          ? res
          : res.items || ((res as unknown as { data?: Indicator[] }).data ?? []);
        this.indicators.set(items);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.message.error('Failed to load indicators.');
      },
    });
  }

  loadDataElements(): void {
    this.dhisApi.getDataElements().subscribe({
      next: (res) => {
        const elements = Array.isArray(res)
          ? res
          : res.items || ((res as unknown as { data?: DataElement[] }).data ?? []);
        this.dataElements.set(elements);
      },
    });
  }

  openCreateModal(): void {
    this.editingIndicatorId.set(null);
    this.nameControl.reset('');
    this.codeControl.reset('');
    this.descriptionControl.reset('');
    this.factorControl.reset(100);
    this.statusControl.reset('Active');
    this.numeratorBlocks.set([]);
    this.denominatorBlocks.set([]);
    this.activeTarget.set('numerator');
    this.modalVisible.set(true);
  }

  openEditModal(indicator: Indicator): void {
    this.editingIndicatorId.set(indicator.id ?? null);
    this.nameControl.setValue(indicator.name || '');
    this.codeControl.setValue(indicator.code || '');
    this.descriptionControl.setValue(indicator.description || '');
    this.factorControl.setValue(indicator.factor ?? 100);
    this.statusControl.setValue(
      indicator.status === 'Inactive' ? 'Inactive' : 'Active'
    );

    this.numeratorBlocks.set(this.parseBlocks(indicator.numerator));
    this.denominatorBlocks.set(this.parseBlocks(indicator.denominator));
    this.activeTarget.set('numerator');
    this.modalVisible.set(true);
  }

  closeModal(): void {
    this.modalVisible.set(false);
  }

  // ---------------------------------------------------------------------------
  // Expression Token Actions
  // ---------------------------------------------------------------------------

  addDataElementToken(): void {
    const elemId = this.selectedDataElementId.value;
    if (!elemId) return;

    const element = this.dataElements().find((e) => e.id === elemId);
    if (!element) return;

    this.appendBlock({
      type: 'element',
      value: element.id,
      label: element.name,
    });
    this.selectedDataElementId.reset(null);
  }

  addOperatorToken(op: string): void {
    this.appendBlock({
      type: 'operator',
      value: op,
      label: op,
    });
  }

  addNumberToken(): void {
    const val = this.customNumberValue.value;
    if (val === null || val === undefined || isNaN(val)) return;

    this.appendBlock({
      type: 'number',
      value: val,
      label: String(val),
    });
    this.customNumberValue.reset(null);
  }

  removeBlock(target: 'numerator' | 'denominator', index: number): void {
    if (target === 'numerator') {
      this.numeratorBlocks.update((blocks) => blocks.filter((_, i) => i !== index));
    } else {
      this.denominatorBlocks.update((blocks) => blocks.filter((_, i) => i !== index));
    }
  }

  clearBlocks(target: 'numerator' | 'denominator'): void {
    if (target === 'numerator') {
      this.numeratorBlocks.set([]);
    } else {
      this.denominatorBlocks.set([]);
    }
  }

  private appendBlock(block: IndicatorBlock): void {
    if (this.activeTarget() === 'numerator') {
      this.numeratorBlocks.update((list) => [...list, block]);
    } else {
      this.denominatorBlocks.update((list) => [...list, block]);
    }
  }

  // ---------------------------------------------------------------------------
  // Save & Delete
  // ---------------------------------------------------------------------------

  saveIndicator(): void {
    if (this.nameControl.invalid) {
      this.nameControl.markAsTouched();
      return;
    }

    if (this.numeratorBlocks().length === 0) {
      this.message.warning('Please add at least one token to the numerator expression.');
      return;
    }

    const payload: Partial<Indicator> = {
      name: this.nameControl.value.trim(),
      code: this.codeControl.value.trim() || undefined,
      description: this.descriptionControl.value.trim() || undefined,
      factor: this.factorControl.value,
      status: this.statusControl.value,
      numerator: this.numeratorBlocks(),
      denominator: this.denominatorBlocks(),
    };

    const id = this.editingIndicatorId();
    this.saving.set(true);

    const request$ = id
      ? this.analyticsApi.updateIndicator(id, payload)
      : this.analyticsApi.createIndicator(payload);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.modalVisible.set(false);
        this.message.success(
          id ? 'Indicator updated successfully.' : 'Indicator created successfully.'
        );
        this.loadIndicators();
      },
      error: () => {
        this.saving.set(false);
        this.message.error('Failed to save indicator.');
      },
    });
  }

  deleteIndicator(id: number | undefined): void {
    if (!id) return;
    this.analyticsApi.deleteIndicator(id).subscribe({
      next: () => {
        this.message.success('Indicator deleted.');
        this.indicators.update((list) => list.filter((i) => i.id !== id));
      },
      error: () => {
        this.message.error('Failed to delete indicator.');
      },
    });
  }

  // ---------------------------------------------------------------------------
  // Parsing & Formatting Helpers
  // ---------------------------------------------------------------------------

  parseBlocks(raw: unknown): IndicatorBlock[] {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw as IndicatorBlock[];
    if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed as IndicatorBlock[];
      } catch {
        return [];
      }
    }
    return [];
  }

  renderBlocksString(blocks: IndicatorBlock[]): string {
    return blocks.map((b) => b.label).join(' ');
  }

  getFormulaDisplay(indicator: Indicator): string {
    const num = this.parseBlocks(indicator.numerator);
    const den = this.parseBlocks(indicator.denominator);
    const numStr = this.renderBlocksString(num);
    const denStr = this.renderBlocksString(den);
    const factor = indicator.factor ?? 100;

    if (!numStr && !denStr) {
      return 'N/A';
    }
    if (!denStr) {
      return `( ${numStr} ) * ${factor}`;
    }
    return `( ( ${numStr} ) / ( ${denStr} ) ) * ${factor}`;
  }
}
