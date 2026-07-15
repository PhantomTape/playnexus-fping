"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Points, PointMaterial } from "@react-three/drei";
import { Activity, Waves, RadioTower } from "lucide-react";

type ScanStatus = "idle" | "running" | "completed" | "error";

interface PingHostClient {
  id: string;
  ip: string;
  hostname?: string;
  status: "alive" | "dead" | "unreachable";
  avgTime?: number;
  minTime?: number;
  maxTime?: number;
  packetLoss?: number;
  timestamp: string;
}

interface FpingResultClient {
  id: string;
  targets: string[];
  startTime: string;
  endTime?: string;
  duration?: number;
  hosts: PingHostClient[];
  status: ScanStatus;
  progress: number;
  error?: string;
}

interface FormState {
  targets: string;
  count: number;
  interval: number;
  timeout: number;
  size: number;
  verbose: boolean;
}

function usePulseCursor() {
  const [core, setCore] = useState({ x: 0, y: 0 });
  const [trail, setTrail] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const move = (e: MouseEvent) => {
      setCore({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTrail((prev) => ({
        x: prev.x + (core.x - prev.x) * 0.14,
        y: prev.y + (core.y - prev.y) * 0.14,
      }));
    }, 16);
    return () => window.clearInterval(id);
  }, [core.x, core.y]);

  return { core, trail };
}

function PulsePointField() {
  const points = useMemo(
    () =>
      new Float32Array(
        Array.from({ length: 2200 }).flatMap(() => {
          const r = 1.1 + Math.random() * 0.9;
          const theta = Math.random() * Math.PI * 2;
          const y = (Math.random() - 0.5) * 0.9;
          const x = r * Math.cos(theta);
          const z = r * Math.sin(theta);
          return [x, y, z];
        }),
      ),
    [],
  );

  return (
    <group>
      <Points positions={points} stride={3}>
        <PointMaterial
          transparent
          color="#22d3ee"
          size={0.012}
          sizeAttenuation
          depthWrite={false}
        />
      </Points>
    </group>
  );
}

async function runScan(form: FormState): Promise<FpingResultClient> {
  const targets = form.targets
    .split("\n")
    .map((t) => t.trim())
    .filter(Boolean);

  const res = await fetch("/api/scan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      targets,
      count: form.count,
      interval: form.interval,
      timeout: form.timeout,
      size: form.size,
      verbose: form.verbose,
    }),
  });

  const json = await res.json();
  if (!json.ok) {
    throw new Error(json.error ?? "fping scan failed");
  }
  return json.result as FpingResultClient;
}

export default function FpingPulsePage() {
  const [form, setForm] = useState<FormState>({
    targets: "192.168.1.1\n192.168.1.2\n192.168.1.3",
    count: 3,
    interval: 100,
    timeout: 1000,
    size: 56,
    verbose: false,
  });
  const [status, setStatus] = useState<ScanStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<FpingResultClient | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { core, trail } = usePulseCursor();

  const aliveCount = useMemo(
    () => result?.hosts.filter((h) => h.status === "alive").length ?? 0,
    [result],
  );
  const deadCount = useMemo(
    () => result?.hosts.filter((h) => h.status === "dead").length ?? 0,
    [result],
  );
  const unreachableCount = useMemo(
    () => result?.hosts.filter((h) => h.status === "unreachable").length ?? 0,
    [result],
  );

  const handleChange = <K extends keyof FormState>(
    key: K,
    value: FormState[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    if (!form.targets.trim()) return;
    setStatus("running");
    setProgress(5);
    setError(null);
    setResult(null);

    try {
      const r = await runScan(form);
      setResult({
        ...r,
        startTime: String(r.startTime),
        endTime: r.endTime ? String(r.endTime) : undefined,
        hosts: r.hosts.map((h) => ({
          ...h,
          timestamp: String(h.timestamp),
        })),
      });
      setProgress(r.progress ?? 100);
      setStatus(r.status);
    } catch (err: any) {
      setError(err.message ?? "Scan failed");
      setStatus("error");
      setProgress(0);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,_#020617,_#020617_55%)] text-slate-50">
      <div className="pointer-events-none fixed inset-[-20%] opacity-85">
        <div className="pulse-orbit absolute inset-[16%] animate-pulse-float" />
        <div className="pulse-orbit-inner absolute inset-[26%]" />
      </div>
      <div className="pulse-noise" />

      <div className="pointer-events-none absolute inset-0 opacity-90">
        <Canvas
          camera={{ position: [0, 0, 3.1], fov: 60 }}
          className="h-full w-full"
        >
          <color attach="background" args={["#020617"]} />
          <ambientLight intensity={0.25} />
          <pointLight
            position={[4, 8, 10]}
            intensity={1.4}
            color="#22d3ee"
          />
          <PulsePointField />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate
            autoRotateSpeed={0.55}
          />
        </Canvas>
      </div>

      <div className="relative z-10 flex min-h-screen flex-col px-4 py-6 sm:px-6 lg:px-12">
        <header className="mb-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-slate-900/80 p-[2px] shadow-pulse-soft backdrop-blur-xl">
              <div className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400/85 via-sky-400/85 to-pink-400/85 px-4 py-1.5 text-[0.7rem] font-semibold tracking-[0.32em] text-slate-950">
                <Waves className="h-4 w-4" />
                <span>PLAY NEXUS · FPING PULSE</span>
              </div>
            </div>
            <div className="hidden flex-col sm:flex">
              <span className="pulse-holo-text text-[0.7rem]">
                LATENCY HEARTBEAT GRID
              </span>
              <span className="mt-1 text-xs text-cyan-100/85">
                Watch each host throb on a luminous ping line as replies
                arrive.
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs text-cyan-100/80">
            <div className="hidden items-center gap-2 rounded-full bg-slate-900/75 px-3 py-1 backdrop-blur-xl sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.9)]" />
              <span className="text-[0.65rem] uppercase tracking-[0.26em]">
                PULSE ONLINE
              </span>
            </div>
            <div className="flex items-center gap-1 rounded-full bg-sky-500/20 px-3 py-1 text-[0.65rem] uppercase tracking-[0.26em] text-sky-100">
              <RadioTower className="h-3 w-3" />
              <span>ICMP GRID</span>
            </div>
          </div>
        </header>

        <div className="relative flex flex-1 flex-col gap-5 lg:flex-row">
          {/* Left configuration and pulse controls */}
          <section className="pulse-glass relative flex w-full flex-col gap-5 overflow-hidden rounded-3xl border-cyan-200/35 bg-slate-900/60 p-4 shadow-pulse-soft backdrop-blur-3xl sm:p-6 lg:w-[40%]">
            <div className="pulse-grid" />
            <div className="pulse-glare" />

            <div className="relative flex items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="pulse-badge">
                  <span className="pulse-badge-dot" />
                  <span>fping Burst</span>
                </div>
                <h1 className="text-xl font-semibold tracking-tight text-cyan-100 sm:text-2xl">
                  Define your heartbeat sources
                </h1>
                <p className="max-w-md text-xs text-sky-100/80">
                  List IPs or hostnames; this console will fire rhythmic ICMP
                  pulses and turn responses into a live pulse grid.
                </p>
              </div>
              <div className="hidden h-20 w-20 items-center justify-center rounded-2xl border border-cyan-200/45 bg-slate-900/80 text-cyan-100 shadow-pulse-soft backdrop-blur-xl sm:flex">
                <Activity className="h-9 w-9 animate-pulse" />
              </div>
            </div>

            <div className="relative mt-2 space-y-3 text-xs">
              <div>
                <label className="mb-1 block text-[0.7rem] uppercase tracking-[0.3em] text-cyan-100/85">
                  Targets (one per line)
                </label>
                <textarea
                  value={form.targets}
                  onChange={(e) => handleChange("targets", e.target.value)}
                  rows={5}
                  className="w-full rounded-xl border border-cyan-200/45 bg-slate-900/85 px-3 py-2 text-xs text-slate-50 shadow-pulse-soft outline-none backdrop-blur-xl placeholder:text-slate-400 focus:border-cyan-200/80"
                  style={{ fontFamily: "monospace" }}
                  disabled={status === "running"}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[0.7rem] uppercase tracking-[0.3em] text-cyan-100/85">
                    Count: {form.count}
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={100}
                    value={form.count}
                    onChange={(e) =>
                      handleChange("count", Number(e.target.value) || 1)
                    }
                    className="w-full"
                    disabled={status === "running"}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[0.7rem] uppercase tracking-[0.3em] text-cyan-100/85">
                    Interval: {form.interval}ms
                  </label>
                  <input
                    type="range"
                    min={10}
                    max={1000}
                    value={form.interval}
                    onChange={(e) =>
                      handleChange("interval", Number(e.target.value) || 10)
                    }
                    className="w-full"
                    disabled={status === "running"}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[0.7rem] uppercase tracking-[0.3em] text-cyan-100/85">
                    Timeout: {form.timeout}ms
                  </label>
                  <input
                    type="range"
                    min={100}
                    max={5000}
                    value={form.timeout}
                    onChange={(e) =>
                      handleChange("timeout", Number(e.target.value) || 1000)
                    }
                    className="w-full"
                    disabled={status === "running"}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[0.7rem] uppercase tracking-[0.3em] text-cyan-100/85">
                    Packet size: {form.size} bytes
                  </label>
                  <input
                    type="range"
                    min={32}
                    max={512}
                    value={form.size}
                    onChange={(e) =>
                      handleChange("size", Number(e.target.value) || 56)
                    }
                    className="w-full"
                    disabled={status === "running"}
                  />
                </div>
              </div>

              <div className="mt-1 flex items-center justify-between rounded-2xl border border-slate-600/70 bg-slate-900/80 px-3 py-2 text-[0.7rem] text-cyan-100/85 backdrop-blur-2xl">
                <div className="flex items-center gap-2">
                  <Activity className="h-3.5 w-3.5 text-cyan-200" />
                  <span className="text-[0.7rem] uppercase tracking-[0.28em]">
                    Verbose echo
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleChange("verbose", !form.verbose)}
                  className={`flex items-center rounded-full border px-2 py-0.5 text-[0.7rem] transition ${
                    form.verbose
                      ? "border-emerald-300/60 bg-emerald-500/20 text-emerald-100"
                      : "border-slate-600/80 bg-slate-800/80 text-slate-300"
                  }`}
                  disabled={status === "running"}
                >
                  {form.verbose ? "Enabled" : "Muted"}
                </button>
              </div>
            </div>

            <div className="mt-2 flex items-center justify-between gap-3">
              <div className="flex flex-col gap-1 text-[0.7rem] text-cyan-100/85">
                <span className="uppercase tracking-[0.3em]">
                  Status:{" "}
                  <span className="text-emerald-300">
                    {status === "idle"
                      ? "Awaiting pulse"
                      : status === "running"
                        ? "Emitting pings"
                        : status === "completed"
                          ? "Grid stabilized"
                          : "Disruption"}
                  </span>
                </span>
                <span className="text-[0.65rem] text-cyan-200/85">
                  Alive: {aliveCount} · Dead: {deadCount} · Unreachable:{" "}
                  {unreachableCount}
                </span>
              </div>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={status === "running" || !form.targets.trim()}
                className="group inline-flex items-center gap-2 rounded-2xl border border-cyan-200/75 bg-gradient-to-br from-cyan-400/95 via-sky-400/95 to-pink-500/95 px-5 py-2 text-xs font-semibold uppercase tracking-[0.34em] text-slate-950 shadow-[0_0_32px_rgba(56,189,248,0.95)] transition hover:scale-[1.03] hover:shadow-[0_0_40px_rgba(56,189,248,1)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Waves className="h-3.5 w-3.5" />
                <span>
                  {status === "running" ? "Pulsing…" : "Emit pulses"}
                </span>
              </button>
            </div>
          </section>

          {/* Right pulse grid visualization */}
          <section className="relative flex-1 space-y-4 overflow-hidden rounded-3xl border border-cyan-200/35 bg-slate-950/75 p-4 shadow-pulse-soft backdrop-blur-3xl sm:p-6">
            <div className="pulse-waveband animate-pulse-wave" />

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="pulse-holo-text text-[0.7rem]">
                  PULSE LATENCY GRID
                </p>
                <p className="mt-1 text-xs text-sky-100/85">
                  Each row is a host; color and amplitude reflect status and
                  round-trip time.
                </p>
              </div>
              <div className="flex items-center gap-2 text-[0.7rem] text-cyan-100/85">
                <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-emerald-200">
                  {aliveCount} alive
                </span>
                <span className="rounded-full bg-rose-500/20 px-3 py-1 text-rose-200">
                  {deadCount} dead
                </span>
              </div>
            </div>

            <div className="relative mt-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/80">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-pink-500 shadow-[0_0_20px_rgba(56,189,248,0.9)]"
                  initial={{ width: "0%" }}
                  animate={{
                    width:
                      status === "running"
                        ? `${Math.max(progress, 10)}%`
                        : status === "completed"
                          ? "100%"
                          : `${progress}%`,
                  }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                />
              </div>
              <div className="mt-1 flex items-center justify-between text-[0.65rem] text-slate-300/85">
                <span>
                  Progress:{" "}
                  <span className="text-cyan-200">
                    {Math.round(progress)}%
                  </span>
                </span>
                <span>
                  {result?.duration
                    ? `${(result.duration / 1000).toFixed(2)}s`
                    : status === "running"
                      ? "Streaming ICMP pulses…"
                      : ""}
                </span>
              </div>
            </div>

            <div className="relative mt-3 grid max-h-[60vh] grid-cols-1 gap-4 overflow-hidden lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
              <div className="relative overflow-hidden rounded-2xl border border-cyan-200/35 bg-slate-900/80 p-3 text-xs backdrop-blur-2xl">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[0.7rem] uppercase tracking-[0.3em] text-cyan-100/85">
                    Host pulse lines
                  </span>
                  <span className="rounded-full bg-slate-800/90 px-2 py-1 text-[0.65rem] text-slate-200">
                    Sorted by status and latency
                  </span>
                </div>

                <div className="mt-2 h-[260px] overflow-auto pr-1">
                  <AnimatePresence initial={false}>
                    {(result?.hosts ?? []).length ? (
                      result!.hosts.map((host) => (
                        <motion.div
                          key={host.id}
                          layout
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.25 }}
                          className="mb-2 rounded-2xl border border-slate-700/70 bg-slate-950/85 px-2.5 py-2 text-[0.7rem] text-slate-100 shadow-sm"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex flex-col">
                              <span className="font-mono text-[0.7rem] text-cyan-100">
                                {host.ip}
                              </span>
                              <span className="text-[0.65rem] text-slate-400">
                                {host.hostname ?? "—"}
                              </span>
                            </div>
                            <div className="flex flex-col items-end gap-0.5 text-[0.65rem]">
                              <span
                                className={`rounded-full px-2 py-0.5 ${
                                  host.status === "alive"
                                    ? "bg-emerald-500/20 text-emerald-200"
                                    : host.status === "dead"
                                      ? "bg-rose-500/20 text-rose-200"
                                      : "bg-amber-500/20 text-amber-200"
                                }`}
                              >
                                {host.status.toUpperCase()}
                              </span>
                              <span className="text-slate-300">
                                {host.avgTime !== undefined
                                  ? `${host.avgTime} ms`
                                  : "N/A"}
                              </span>
                            </div>
                          </div>
                          <div className="mt-1 flex items-center gap-2">
                            <div className="relative h-3 flex-1 overflow-hidden rounded-full bg-slate-800/80">
                              <div
                                className="absolute inset-y-0 left-0 bg-gradient-to-r from-emerald-400 via-sky-400 to-pink-400"
                                style={{
                                  width:
                                    host.avgTime !== undefined
                                      ? `${Math.min(
                                          100,
                                          (host.avgTime / 200) * 100,
                                        )}%`
                                      : "5%",
                                  opacity:
                                    host.status === "alive"
                                      ? 0.95
                                      : host.status === "unreachable"
                                        ? 0.5
                                        : 0.2,
                                }}
                              />
                            </div>
                            <span className="text-[0.65rem] text-slate-400">
                              {host.packetLoss !== undefined
                                ? `${host.packetLoss.toFixed(1)}% loss`
                                : ""}
                            </span>
                          </div>
                        </motion.div>
                      ))
                    ) : (
                      <div className="flex h-full items-center justify-center text-[0.7rem] text-slate-400">
                        No pulses captured yet. Emit an fping burst to populate
                        this grid.
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="flex flex-col gap-3 text-[0.7rem]">
                <div className="relative flex-1 rounded-2xl border border-lime-400/50 bg-slate-900/80 p-3 backdrop-blur-2xl">
                  <p className="text-[0.7rem] uppercase tracking-[0.3em] text-lime-100/85">
                    Summary
                  </p>
                  <div className="mt-2 space-y-1.5 text-slate-200">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Total hosts</span>
                      <span className="text-cyan-100">
                        {result?.hosts.length ?? 0}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Alive</span>
                      <span className="text-emerald-200">{aliveCount}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Dead</span>
                      <span className="text-rose-200">{deadCount}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Unreachable</span>
                      <span className="text-amber-200">
                        {unreachableCount}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 rounded-xl border border-slate-700/70 bg-slate-950/90 p-2 text-[0.65rem] text-slate-300">
                    <p className="mb-1 text-[0.65rem] uppercase tracking-[0.3em] text-slate-400">
                      Parameters
                    </p>
                    <ul className="space-y-1">
                      <li>
                        <span className="text-slate-400">Count</span>{" "}
                        <span className="text-slate-100">{form.count}</span>
                      </li>
                      <li>
                        <span className="text-slate-400">Interval</span>{" "}
                        <span className="text-slate-100">
                          {form.interval} ms
                        </span>
                      </li>
                      <li>
                        <span className="text-slate-400">Timeout</span>{" "}
                        <span className="text-slate-100">
                          {form.timeout} ms
                        </span>
                      </li>
                      <li>
                        <span className="text-slate-400">Packet size</span>{" "}
                        <span className="text-slate-100">{form.size} bytes</span>
                      </li>
                      <li>
                        <span className="text-slate-400">Verbose</span>{" "}
                        <span className="text-slate-100">
                          {form.verbose ? "Enabled" : "Disabled"}
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="relative rounded-2xl border border-rose-400/55 bg-slate-900/80 p-3 text-[0.65rem] text-rose-100 backdrop-blur-2xl">
                  <p className="mb-1 text-[0.7rem] uppercase tracking-[0.3em] text-rose-100/85">
                    Telemetry & anomalies
                  </p>
                  <div className="max-h-24 overflow-auto pr-1 text-rose-200">
                    {error ? (
                      <p>{error}</p>
                    ) : (
                      <p className="text-rose-100/80">
                        No anomalies surfaced. fping pulses are traversing the
                        grid cleanly.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      <div className="pulse-cursor">
        <div
          className="pulse-cursor-trail"
          style={{
            transform: `translate3d(${trail.x - 65}px, ${trail.y - 65}px, 0)`,
          }}
        />
        <div
          className="pulse-cursor-core"
          style={{
            transform: `translate3d(${core.x - 15}px, ${core.y - 15}px, 0)`,
          }}
        />
      </div>
    </main>
  );
}


