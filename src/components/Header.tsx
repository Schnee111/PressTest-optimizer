type HeaderProps = {
  onOptimize: () => void;
  onPrint: () => void;
  onReset: () => void;
  validationCount: number;
  statusLabel: string;
};

export function Header({ onOptimize, onPrint, onReset, validationCount, statusLabel }: HeaderProps) {
  return (
    <header className="rounded-lg border border-line bg-panel p-5 shadow-panel print-card">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-3xl min-w-0">
          <div className="mb-3 flex flex-wrap gap-2">
            <span className="inline-flex items-center rounded-full border border-signal/25 bg-signal/10 px-3 py-1 text-xs font-semibold text-signal">
              Linear Programming / Simplex Method
            </span>
            <span className="inline-flex items-center rounded-full border border-line bg-field px-3 py-1 text-xs font-semibold text-steel">
              Data simulatif akademik
            </span>
          </div>
          <h1 className="text-balance text-3xl font-semibold tracking-normal text-ink sm:text-4xl" translate="no">PressTest Optimizer</h1>
          <p className="mt-2 max-w-2xl text-pretty text-base leading-7 text-steel">
            Optimasi penjadwalan pengujian elastomeric bearing pad berbasis Linear Programming.
          </p>
        </div>

        <div className="no-print flex w-full flex-col gap-3 lg:w-auto lg:min-w-80">
          <div className="rounded-lg border border-line bg-field px-4 py-3">
            <p className="text-xs font-semibold text-steel">Status optimasi</p>
            <p className="mt-1 text-sm font-semibold text-ink">{statusLabel}</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row lg:justify-end">
            <button
              type="button"
              onClick={onOptimize}
              className="rounded-md bg-ink px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
              aria-describedby={validationCount > 0 ? "optimization-validation-hint" : undefined}
            >
              Jalankan Optimasi
            </button>
            <button
              type="button"
              onClick={onPrint}
              className="rounded-md border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-press hover:text-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-press focus-visible:ring-offset-2"
            >
              Cetak Laporan
            </button>
            <button
              type="button"
              onClick={onReset}
              className="rounded-md border border-line bg-field px-4 py-2.5 text-sm font-semibold text-steel transition hover:border-caution hover:text-caution focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caution focus-visible:ring-offset-2"
            >
              Reset Data
            </button>
          </div>
          {validationCount > 0 && (
            <p id="optimization-validation-hint" className="text-sm font-medium text-red-700 lg:text-right">
              {validationCount} input perlu diperiksa.
            </p>
          )}
        </div>
      </div>
    </header>
  );
}
