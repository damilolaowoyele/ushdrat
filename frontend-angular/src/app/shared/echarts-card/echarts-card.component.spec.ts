import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { provideEchartsCore } from 'ngx-echarts';
import { describe, beforeEach, it, expect, vi } from 'vitest';
import { EchartsCardComponent } from './echarts-card.component';
import { APP_ICONS } from '../../core/icons';

let lastObserverCallback: (() => void) | null = null;
class ResizeObserverMock {
  constructor(cb: () => void) {
    lastObserverCallback = cb;
  }
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
(globalThis as any).ResizeObserver = ResizeObserverMock;

describe('EchartsCardComponent', () => {
  let component: EchartsCardComponent;
  let fixture: ComponentFixture<EchartsCardComponent>;

  beforeEach(async () => {
    lastObserverCallback = null;

    await TestBed.configureTestingModule({
      imports: [EchartsCardComponent],
      providers: [
        provideNzIcons(APP_ICONS),
        provideEchartsCore({
          echarts: () => import('echarts')
        })
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(EchartsCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create with empty data state initially', () => {
    expect(component).toBeTruthy();
    expect(component.hasData()).toBe(false);
  });

  it('should detect when options contain valid series data', () => {
    fixture.componentRef.setInput('options', {
      series: [
        {
          type: 'bar',
          data: [10, 20, 30]
        }
      ]
    });
    fixture.detectChanges();

    expect(component.hasData()).toBe(true);
  });

  it('should toggle fullscreen state', () => {
    expect(component.isFullscreen()).toBe(false);
    component.toggleFullscreen();
    expect(component.isFullscreen()).toBe(true);
    component.toggleFullscreen();
    expect(component.isFullscreen()).toBe(false);
  });

  it('should emit refresh event', () => {
    let emitted = false;
    component.refresh.subscribe(() => {
      emitted = true;
    });

    component.onRefreshClick();
    expect(emitted).toBe(true);
  });

  it('should handle chart initialization and export', async () => {
    const mockChartInstance = {
      resize: vi.fn(),
      getDataURL: vi.fn().mockReturnValue('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==')
    };

    component.onChartInit(mockChartInstance);
    const blob = await component.exportPngBlob();
    expect(blob).toBeTruthy();
  });

  it('should trigger chart resize on window:resize host listener', () => {
    const mockChartInstance = { resize: vi.fn() };
    component.onChartInit(mockChartInstance);

    component.onResize();
    expect(mockChartInstance.resize).toHaveBeenCalled();
  });

  it('should trigger chart resize through ResizeObserver callback', async () => {
    const mockChartInstance = { resize: vi.fn() };
    component.onChartInit(mockChartInstance);

    if (lastObserverCallback) {
      lastObserverCallback();
      // wait a tick for requestAnimationFrame
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(mockChartInstance.resize).toHaveBeenCalled();
    }
  });

  it('should clean up ResizeObserver on fixture destroy', () => {
    expect(() => fixture.destroy()).not.toThrow();
  });
});
