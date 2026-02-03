import { Component, input, output, computed, ChangeDetectionStrategy } from '@angular/core';
import { StatsService } from '../services/stats.service';
import { inject } from '@angular/core';
import { CellIndicatorComponent } from './cell-indicator.component';
import { FormatBytePipe } from '../pipes/format-byte.pipe';

/**
 * Represents a single memory cell in the visualization grid.
 * Displays the byte value with color-coded background.
 */
@Component({
  selector: 'app-memory-cell',
  imports: [CellIndicatorComponent, FormatBytePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './memory-cell.component.html',
  styleUrl: './memory-cell.component.css'
})
export class MemoryCellComponent {
  value = input.required<number>();
  isLocked = input.required<boolean>();
  cellClicked = output<void>();

  private statsService = inject(StatsService);

  readonly hexValue = computed(() => {
    this.statsService.recordCalculation();
    return this.value().toString(16).toUpperCase().padStart(2, '0');
  });

  readonly hexColor = computed(() => {
    this.statsService.recordCalculation();

    if (this.isLocked()) {
      return '#ff0000';
    }

    const val = this.value();
    const r = Math.floor((val / 255) * 100 + 50);
    const g = Math.floor(Math.sin(val * 0.1) * 50 + 100);
    const b = Math.floor((1 - val / 255) * 155 + 100);

    return `rgb(${r}, ${g}, ${b})`;
  });

  readonly borderColor = computed(() => {
    this.statsService.recordCalculation();

    if (this.isLocked()) {
      return '#ff6666';
    }

    const val = this.value();
    const intensity = val / 255;
    return intensity > 0.7 ? '#00ffff' : 'rgba(0, 0, 0, 0.1)';
  });

  readonly borderWidth = computed(() => {
    this.statsService.recordCalculation();

    if (this.isLocked()) {
      return '2px';
    }

    const val = this.value();
    return val > 200 ? '2px' : '1px';
  });

  readonly opacity = computed(() => {
    this.statsService.recordCalculation();

    if (this.isLocked()) {
      return 1;
    }

    const val = this.value();
    return 0.7 + (val / 255) * 0.3;
  });

  readonly boxShadow = computed(() => {
    this.statsService.recordCalculation();

    if (this.isLocked()) {
      return '0 0 8px rgba(255, 0, 0, 0.5)';
    }

    const val = this.value();
    if (val > 220) {
      return '0 0 6px rgba(0, 255, 255, 0.4)';
    }
    return 'none';
  });

  readonly cellClass = computed(() => {
    this.statsService.recordCalculation();

    const val = this.value();
    if (val > 200) {
      return 'memory-cell high-intensity';
    } else if (val > 100) {
      return 'memory-cell medium-intensity';
    }
    return 'memory-cell low-intensity';
  });

  readonly textShadow = computed(() => {
    this.statsService.recordCalculation();

    const val = this.value();
    const shadowIntensity = val / 255;
    return `0 0 ${2 + shadowIntensity * 2}px rgba(0, 0, 0, ${0.5 + shadowIntensity * 0.3})`;
  });

  readonly textColor = computed(() => {
    this.statsService.recordCalculation();

    if (this.isLocked()) {
      return 'rgba(255, 255, 255, 0.95)';
    }

    const val = this.value();
    return val > 150
      ? 'rgba(255, 255, 255, 0.95)'
      : 'rgba(255, 255, 255, 0.85)';
  });

  readonly ariaLabel = computed(() => {
    this.statsService.recordCalculation();

    const hexValue = this.hexValue();
    const decValue = this.value();
    const status = this.isLocked() ? 'locked' : 'unlocked';

    return `Memory cell: hex ${hexValue}, decimal ${decValue}, ${status}`;
  });

  readonly tooltip = computed(() => {
    this.statsService.recordCalculation();

    const hexValue = this.hexValue();
    const decValue = this.value();

    if (this.isLocked()) {
      return `LOCKED - Hex: 0x${hexValue} | Dec: ${decValue} | Click to unlock`;
    }

    return `Hex: 0x${hexValue} | Dec: ${decValue} | Click to lock`;
  });
}
