# Changes Log

## 2026-02-03
- Split inline templates and styles into separate files for:
  - `CellIndicatorComponent`
  - `MemoryCellComponent`
  - `MemoryGridComponent`
- Updated component metadata to use `templateUrl`/`styleUrl` for the above.
- Replaced `getSortedCells()` with a memoized `renderCells` computed signal in `MemoryGridComponent`.
- Precomputed grid stats in `MemoryGridComponent` (`averageValue`, `maxValue`, `lockedCount`, `gridHealth`, `gridFilter`) and bound them directly in the template.
- Converted per-cell template methods to memoized computed signals in:
  - `MemoryCellComponent`
  - `CellIndicatorComponent`
- Replaced `App` power draw subscription with `toSignal()` for automatic teardown.
- Added `takeUntilDestroyed()` to `PerformanceMonitorService` zone subscription.
- Added ESLint configuration via `angular-eslint` and fixed initial lint errors.