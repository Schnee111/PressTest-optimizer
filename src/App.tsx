import { useEffect, useMemo, useState } from "react";
import { Header } from "./components/Header";
import { MathModel } from "./components/MathModel";
import { OptimizationAction } from "./components/OptimizationAction";
import { OptimizationResult } from "./components/OptimizationResult";
import { ReportPreview } from "./components/ReportPreview";
import { ResourceChart } from "./components/ResourceChart";
import { ResourceForm } from "./components/ResourceForm";
import { SampleTable } from "./components/SampleTable";
import { SimplexResultPanel } from "./components/SimplexResultPanel";
import { SummaryCards } from "./components/SummaryCards";
import { WorkflowStep } from "./components/WorkflowStep";
import { defaultCapacity, defaultSamples, STORAGE_KEYS } from "./data/defaultData";
import { generatedDateLabel } from "./lib/formatter";
import { optimizeSchedule } from "./lib/optimizer";
import { solveSimplexRelaxation } from "./lib/simplex";
import { validateCapacity, validateInputs, validateSamples } from "./lib/validation";
import type { OptimizationResult as ResultType, ResourceCapacity, SampleType } from "./types";

type OptimizationStatus = "idle" | "dirty" | "completed";

const statusLabels: Record<OptimizationStatus, string> = {
  idle: "Siap dihitung",
  dirty: "Input berubah - hasil perlu diperbarui",
  completed: "Optimasi selesai",
};

function App() {
  const [samples, setSamples] = useState<SampleType[]>(() => readStored(STORAGE_KEYS.samples, defaultSamples));
  const [capacity, setCapacity] = useState<ResourceCapacity>(() => readStored(STORAGE_KEYS.capacity, defaultCapacity));
  const [generatedAt, setGeneratedAt] = useState(() => new Date());
  const [status, setStatus] = useState<OptimizationStatus>("idle");
  const validationErrors = useMemo(() => validateInputs(samples, capacity), [samples, capacity]);
  const sampleErrors = useMemo(() => validateSamples(samples), [samples]);
  const capacityErrors = useMemo(() => validateCapacity(capacity), [capacity]);
  const simplexResult = useMemo(() => {
    return validationErrors.length === 0 ? solveSimplexRelaxation(samples, capacity) : null;
  }, [samples, capacity, validationErrors.length]);
  const [result, setResult] = useState<ResultType | null>(null);
  const [lastRunSamples, setLastRunSamples] = useState<SampleType[] | null>(null);
  const [lastRunCapacity, setLastRunCapacity] = useState<ResourceCapacity | null>(null);
  const isOutdated = status === "dirty" && result !== null;
  const resultSamples = lastRunSamples ?? samples;
  const resultCapacity = lastRunCapacity ?? capacity;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.samples, JSON.stringify(samples));
  }, [samples]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.capacity, JSON.stringify(capacity));
  }, [capacity]);

  function handleSamplesChange(nextSamples: SampleType[]) {
    setSamples(nextSamples);
    setStatus(result ? "dirty" : "idle");
  }

  function handleCapacityChange(nextCapacity: ResourceCapacity) {
    setCapacity(nextCapacity);
    setStatus(result ? "dirty" : "idle");
  }

  function handleOptimize() {
    if (validationErrors.length > 0) {
      const firstIssue = document.getElementById("validation-summary");
      firstIssue?.focus();
      return;
    }

    const nextResult = optimizeSchedule(samples, capacity);
    setResult(nextResult);
    setLastRunSamples(cloneSamples(samples));
    setLastRunCapacity({ ...capacity });
    setStatus("completed");
    setGeneratedAt(new Date());
  }

  function handlePrint() {
    window.print();
  }

  function handleReset() {
    const confirmed = window.confirm("Reset semua input sampel dan kapasitas ke data simulatif awal?");
    if (!confirmed) {
      return;
    }

    localStorage.removeItem(STORAGE_KEYS.samples);
    localStorage.removeItem(STORAGE_KEYS.capacity);
    setSamples(defaultSamples);
    setCapacity(defaultCapacity);
    setResult(null);
    setLastRunSamples(null);
    setLastRunCapacity(null);
    setStatus("idle");
    setGeneratedAt(new Date());
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Lewati ke konten utama
      </a>
      <main id="main-content" className="min-h-screen overflow-x-hidden bg-[#edf2f6]">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8">
          <Header
            onOptimize={handleOptimize}
            onPrint={handlePrint}
            onReset={handleReset}
            validationCount={validationErrors.length}
            statusLabel={statusLabels[status]}
          />

          <WorkflowStep
            step="Langkah 1"
            title="Konfigurasi Sampel Pengujian"
            description="Atur tipe sampel, kebutuhan waktu, skor prioritas, dan batas permintaan."
          >
            <SampleTable samples={samples} setSamples={handleSamplesChange} errors={sampleErrors} />
          </WorkflowStep>

          <WorkflowStep
            step="Langkah 2"
            title="Kapasitas Sumber Daya"
            description="Masukkan kapasitas menit yang tersedia untuk periode kerja."
          >
            <ResourceForm capacity={capacity} setCapacity={handleCapacityChange} errors={capacityErrors} />
          </WorkflowStep>

          <WorkflowStep
            step="Langkah 3"
            title="Jalankan Optimasi"
            description="Hitung rekomendasi berdasarkan input saat ini. Hasil tidak berubah sebelum tombol ini dijalankan."
          >
            <OptimizationAction
              status={status}
              validationErrors={validationErrors}
              onOptimize={handleOptimize}
              hasResult={result !== null}
              samples={samples}
              capacity={capacity}
            />
          </WorkflowStep>

          <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
            <WorkflowStep
              step="Langkah 4"
              title="Jadwal Integer Praktis"
              description="Rekomendasi sampel utuh dari enumerasi integer terakhir."
            >
              {result && (
                <div className="mb-4">
                  <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-steel">
                      <span className="font-semibold text-ink">Proses Terakhir:</span> {generatedDateLabel(generatedAt)}
                    </p>
                    <p className="text-xs font-semibold uppercase tracking-wide text-signal">Data simulatif akademik</p>
                  </div>
                  <SummaryCards result={result} />
                </div>
              )}
              <OptimizationResult
                samples={resultSamples}
                capacity={resultCapacity}
                result={result}
                isOutdated={isOutdated}
              />
            </WorkflowStep>

            <WorkflowStep
              step="Langkah 5"
              title="Utilisasi Sumber Daya"
              description="Bandingkan penggunaan resource dari optimasi terakhir."
            >
              <ResourceChart result={result} isOutdated={isOutdated} />
            </WorkflowStep>
          </div>

          <WorkflowStep
            step="Langkah 6"
            title="Model Matematis"
            description="Model LP dan relaksasi Simplex mengikuti input terbaru, walaupun jadwal integer belum dijalankan ulang."
          >
            <div className="space-y-4">
              <MathModel samples={samples} capacity={capacity} />
              <SimplexResultPanel samples={samples} result={simplexResult} />
            </div>
          </WorkflowStep>

          <WorkflowStep
            step="Langkah 7"
            title="Analisis Bottleneck Otomatis"
            description="Interpretasi singkat untuk laporan dan demo."
          >
            {result ? (
              <div className="rounded-lg border border-line bg-field p-4">
                <p className="text-sm leading-7 text-steel">
                  {isOutdated
                    ? "Catatan: analisis ini berdasarkan hasil optimasi terakhir dan belum mencerminkan perubahan input terbaru. "
                    : ""}
                  {result.analysis}
                </p>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-line bg-field p-5 text-center text-sm text-steel">
                Analisis akan muncul setelah optimasi pertama berhasil dijalankan.
              </div>
            )}
          </WorkflowStep>
        </div>
      </main>

      <ReportPreview
        samples={samples}
        capacity={capacity}
        resultSamples={resultSamples}
        resultCapacity={resultCapacity}
        result={result}
        generatedAt={generatedAt}
        isOutdated={isOutdated}
        statusLabel={statusLabels[status]}
        simplexResult={simplexResult}
      />
    </>
  );
}

function readStored<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch {
    return fallback;
  }
}

function cloneSamples(samples: SampleType[]): SampleType[] {
  return samples.map((sample) => ({ ...sample }));
}

export default App;
