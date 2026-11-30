import { useState } from "react";

type Precision = { label: string; bytes: number };

const PRECISIONS: Precision[] = [
  { label: "FP16 / BF16 (2 B)", bytes: 2 },
  { label: "FP8 (1 B)", bytes: 1 },
  { label: "INT4 (0.5 B)", bytes: 0.5 },
];

export default function KvCacheCalculator() {
  const [layers, setLayers] = useState(32);
  const [kvHeads, setKvHeads] = useState(8);
  const [headDim, setHeadDim] = useState(128);
  const [seqLen, setSeqLen] = useState(8192);
  const [batchSize, setBatchSize] = useState(1);
  const [bytesPerParam, setBytesPerParam] = useState(2);

  const totalBytes = 2 * layers * kvHeads * headDim * seqLen * batchSize * bytesPerParam;
  const gb = totalBytes / 1024 ** 3;
  const mb = totalBytes / 1024 ** 2;

  return (
    <div className="not-prose my-6 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border)] pb-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Interactive Island · React
          </p>
          <h4 className="mt-0.5 text-sm font-semibold text-[var(--text)]">
            KV-Cache Memory Estimator
          </h4>
        </div>
        <div className="text-right font-mono">
          <span className="text-lg font-bold text-[var(--accent)]">
            {gb >= 1 ? `${gb.toFixed(2)} GiB` : `${mb.toFixed(1)} MiB`}
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block text-xs">
          <div className="flex justify-between text-[var(--text-muted)]">
            <span>Layers</span>
            <span className="font-mono text-[var(--text)]">{layers}</span>
          </div>
          <input
            type="range"
            min={8}
            max={128}
            step={4}
            value={layers}
            onChange={(e) => setLayers(Number(e.target.value))}
            className="mt-1.5 w-full accent-[var(--accent)]"
          />
        </label>

        <label className="block text-xs">
          <div className="flex justify-between text-[var(--text-muted)]">
            <span>KV Heads (GQA)</span>
            <span className="font-mono text-[var(--text)]">{kvHeads}</span>
          </div>
          <input
            type="range"
            min={1}
            max={64}
            step={1}
            value={kvHeads}
            onChange={(e) => setKvHeads(Number(e.target.value))}
            className="mt-1.5 w-full accent-[var(--accent)]"
          />
        </label>

        <label className="block text-xs">
          <div className="flex justify-between text-[var(--text-muted)]">
            <span>Context Length</span>
            <span className="font-mono text-[var(--text)]">{seqLen.toLocaleString()}</span>
          </div>
          <input
            type="range"
            min={1024}
            max={131072}
            step={1024}
            value={seqLen}
            onChange={(e) => setSeqLen(Number(e.target.value))}
            className="mt-1.5 w-full accent-[var(--accent)]"
          />
        </label>

        <label className="block text-xs">
          <div className="flex justify-between text-[var(--text-muted)]">
            <span>Batch Size</span>
            <span className="font-mono text-[var(--text)]">{batchSize}</span>
          </div>
          <input
            type="range"
            min={1}
            max={64}
            step={1}
            value={batchSize}
            onChange={(e) => setBatchSize(Number(e.target.value))}
            className="mt-1.5 w-full accent-[var(--accent)]"
          />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {PRECISIONS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setBytesPerParam(p.bytes)}
              className={
                bytesPerParam === p.bytes
                  ? "rounded-md border border-[var(--accent)] bg-[var(--bg)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--accent)]"
                  : "rounded-md border border-[var(--border)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-muted)] hover:text-[var(--text)]"
              }
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-[var(--text-muted)]">
          <span>Head dim:</span>
          {[64, 128, 256].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setHeadDim(d)}
              className={
                headDim === d
                  ? "rounded border border-[var(--accent)] px-2 py-0.5 font-mono text-[11px] text-[var(--accent)]"
                  : "rounded border border-[var(--border)] px-2 py-0.5 font-mono text-[11px] hover:text-[var(--text)]"
              }
            >
              {d}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
