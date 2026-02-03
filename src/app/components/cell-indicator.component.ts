import { Component, input, inject, computed, ChangeDetectionStrategy } from '@angular/core';
import { StatsService } from '../services/stats.service';

/**
 * Visual indicator component for memory cells.
 * Displays a small colored dot showing cell intensity.
 */
@Component({
  selector: 'app-cell-indicator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cell-indicator.component.html',
  styleUrl: './cell-indicator.component.css'
})
export class CellIndicatorComponent {
  value = input.required<number>();
  isLocked = input.required<boolean>();

  private statsService = inject(StatsService);

  readonly indicatorColor = computed(() => {
    this.statsService.recordCalculation();

    if (this.isLocked()) {
      return '#ff0000';
    }

    const val = this.value();
    if (val > 200) {
      return '#00ff00';
    } else if (val > 100) {
      return '#ffff00';
    }
    return '#ff6600';
  });

  readonly indicatorTransform = computed(() => {
    this.statsService.recordCalculation();

    const val = this.value();
    return val > 200 ? 'scale(1.5)' : 'scale(1)';
  });

  readonly indicatorTooltip = computed(() => {
    this.statsService.recordCalculation();

    const val = this.value();
    if (val > 200) {
      return 'High intensity';
    } else if (val > 100) {
      return 'Medium intensity';
    }
    return 'Low intensity';
  });
}
