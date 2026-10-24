import {
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  afterNextRender,
  inject,
  input,
  output,
  signal,
  viewChild
} from '@angular/core';
import { NgxEchartsDirective } from 'ngx-echarts';
import type { EChartsOption } from 'echarts';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzTooltipDirective } from 'ng-zorro-antd/tooltip';

@Component({
  selector: 'app-echarts-card',
  imports: [
    NgxEchartsDirective,
    NzCardModule,
    NzButtonModule,
    NzIconModule,
    NzSpinModule,
    NzEmptyModule,
    NzModalModule,
    NzAlertModule,
    NzTooltipDirective
  ],
  templateUrl: './echarts-card.component.html',
  styleUrl: './echarts-card.component.css'
})
export class EchartsCardComponent {
  private readonly destroyRef = inject(DestroyRef);

  readonly options = input<EChartsOption | null>(null);
  readonly loading = input<boolean>(false);
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly height = input<string>('360px');
  readonly errorMessage = input<string | null>(null);
  readonly showControls = input<boolean>(true);

  readonly refresh = output<void>();

  readonly chartContainer = viewChild<ElementRef<HTMLDivElement>>('chartRef');

  readonly isFullscreen = signal<boolean>(false);
  private chartInstance: any = null;
  private resizeObserver: ResizeObserver | null = null;
  private resizeRafId: number | null = null;

  constructor() {
    afterNextRender(() => {
      this.initResizeObserver();
    });

    this.destroyRef.onDestroy(() => {
      this.teardownResizeObserver();
    });
  }

  @HostListener('window:resize')
  onResize(): void {
    if (this.chartInstance) {
      this.chartInstance.resize();
    }
  }

  onChartInit(ec: any): void {
    this.chartInstance = ec;
    if (!this.resizeObserver) {
      this.initResizeObserver();
    }
    setTimeout(() => {
      if (this.chartInstance) {
        this.chartInstance.resize();
      }
    }, 100);
  }

  hasData(): boolean {
    const opts = this.options();
    if (!opts) return false;
    const series = opts.series;
    if (!series || !Array.isArray(series) || series.length === 0) return false;

    // Check if at least one series has values
    return series.some((s: any) => {
      if (Array.isArray(s.data)) {
        return s.data.length > 0;
      }
      return false;
    });
  }

  toggleFullscreen(): void {
    this.isFullscreen.update((v) => !v);
    setTimeout(() => {
      if (this.chartInstance) {
        this.chartInstance.resize();
      }
    }, 200);
  }

  onRefreshClick(): void {
    this.refresh.emit();
  }

  /**
   * Captures the rendered ECharts canvas as a PNG Blob.
   * Useful for attaching thumbnails to SavedChart/Dashboard payloads.
   */
  async exportPngBlob(): Promise<Blob | null> {
    if (!this.chartInstance) {
      return null;
    }
    const dataUrl: string = this.chartInstance.getDataURL({
      type: 'png',
      pixelRatio: 2,
      backgroundColor: '#ffffff'
    });

    if (!dataUrl || !dataUrl.startsWith('data:image/png')) {
      return null;
    }

    try {
      const res = await fetch(dataUrl);
      return await res.blob();
    } catch {
      return null;
    }
  }

  private initResizeObserver(): void {
    if (typeof window === 'undefined' || typeof ResizeObserver === 'undefined') {
      return;
    }

    const element = this.chartContainer()?.nativeElement;
    if (!element) {
      return;
    }

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }

    const safeRaf = typeof requestAnimationFrame === 'function'
      ? requestAnimationFrame
      : (cb: FrameRequestCallback) => setTimeout(cb, 16) as unknown as number;

    const safeCancelRaf = typeof cancelAnimationFrame === 'function'
      ? cancelAnimationFrame
      : (id: number) => clearTimeout(id);

    this.resizeObserver = new ResizeObserver(() => {
      if (this.resizeRafId !== null) {
        safeCancelRaf(this.resizeRafId);
      }
      this.resizeRafId = safeRaf(() => {
        if (this.chartInstance) {
          this.chartInstance.resize();
        }
      });
    });

    this.resizeObserver.observe(element);
  }

  private teardownResizeObserver(): void {
    const safeCancelRaf = typeof cancelAnimationFrame === 'function'
      ? cancelAnimationFrame
      : (id: number) => clearTimeout(id);

    if (this.resizeRafId !== null) {
      safeCancelRaf(this.resizeRafId);
      this.resizeRafId = null;
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
  }
}

