import { Component, signal, computed, inject, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MemoryCellComponent } from './memory-cell.component';
import { MemoryStreamService, MEMORY_CONFIG } from '../services/memory-stream.service';
import { StatsService } from '../services/stats.service';
import { Subscription } from 'rxjs';

/**
 * Represents a memory cell with its value and locked state
 */
interface MemoryCell {
  value: number;
  isLocked: boolean;
}

/**
 * Main grid component that displays all 4,096 memory cells.
 * Subscribes to the memory stream and updates cell values in real-time.
 */
@Component({
  selector: 'app-memory-grid',
  imports: [CommonModule, MemoryCellComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './memory-grid.component.html',
  styleUrl: './memory-grid.component.css'
})
export class MemoryGridComponent implements OnInit, OnDestroy {
  private memoryStreamService = inject(MemoryStreamService);
  private statsService = inject(StatsService);
  private subscription?: Subscription;

  memoryCells = signal<MemoryCell[]>(
    Array.from({ length: MEMORY_CONFIG.TOTAL_BYTES }, () => ({
      value: 0,
      isLocked: false
    }))
  );

  readonly renderCells = computed(() => {
    this.statsService.recordCalculation();
    return this.memoryCells();
  });

  averageValue = signal(0);
  maxValue = signal(0);
  lockedCount = signal(0);
  gridHealth = signal(0);
  gridFilter = signal('brightness(0.9)');

  gridTemplate = `repeat(${MEMORY_CONFIG.GRID_SIZE}, minmax(0, 1fr))`;

  ngOnInit(): void {
    this.updateGridStats(this.memoryCells());
    this.subscription = this.memoryStreamService.memoryStream$.subscribe(data => {
      this.updateMemory(data);
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  /**
   * Updates memory cells with new data from the stream.
   * Locked cells are not updated.
   */
  private updateMemory(data: number[]): void {
    const currentCells = this.memoryCells();
    const newCells = data.map((value, index) => ({
      value: currentCells[index].isLocked ? currentCells[index].value : value,
      isLocked: currentCells[index].isLocked
    }));

    this.memoryCells.set(newCells);
    this.updateGridStats(newCells);
  }

  /**
   * Toggles the locked state of a memory cell.
   * Locked cells ignore stream updates and turn red.
   */
  toggleLock(index: number): void {
    this.memoryCells.update(cells => {
      const newCells = [...cells];
      newCells[index] = {
        ...newCells[index],
        isLocked: !newCells[index].isLocked
      };
      this.updateGridStats(newCells);
      return newCells;
    });
  }

  /**
   * Updates aggregate grid statistics.
   */
  private updateGridStats(cells: MemoryCell[]): void {
    this.statsService.recordCalculation();

    let sum = 0;
    let max = 0;
    let locked = 0;

    for (const cell of cells) {
      sum += cell.value;
      if (cell.value > max) {
        max = cell.value;
      }
      if (cell.isLocked) {
        locked++;
      }
    }

    const avgValue = Math.round(sum / cells.length);
    const lockedRatio = locked / cells.length;
    const gridHealth = Math.round((avgValue / 255) * 50 + (1 - lockedRatio) * 50);
    const brightness = 0.9 + (avgValue / 255) * 0.2;

    this.averageValue.set(avgValue);
    this.maxValue.set(max);
    this.lockedCount.set(locked);
    this.gridHealth.set(gridHealth);
    this.gridFilter.set(`brightness(${brightness})`);
  }

}
