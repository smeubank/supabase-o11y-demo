"use client";

import { useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient";

type DemoRow = {
  id: number;
  created_at: string;
  payload: string | null;
};

export default function Page() {
  const [lastInsertId, setLastInsertId] = useState<number | null>(null);
  const [rowCount, setRowCount] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<string[]>([]);

  const canRun = useMemo(() => !busy, [busy]);

  function pushLog(line: string) {
    setLog((prev) => [line, ...prev].slice(0, 20));
  }

  async function insertOne() {
    setBusy(true);
    try {
      const payload = `demo-${Date.now()}`;
      const { data, error } = await supabase
        .from("metrics_demo")
        .insert({ payload })
        .select("id")
        .single();
      if (error) throw error;

      setLastInsertId(data.id);
      pushLog(`insert: ok (id=${data.id})`);
    } catch (e: any) {
      pushLog(`insert: error (${e?.message ?? String(e)})`);
    } finally {
      setBusy(false);
    }
  }

  async function countRows() {
    setBusy(true);
    try {
      const { count, error } = await supabase
        .from("metrics_demo")
        .select("*", { count: "exact", head: true });
      if (error) throw error;

      setRowCount(count ?? 0);
      pushLog(`count: ok (${count ?? 0})`);
    } catch (e: any) {
      pushLog(`count: error (${e?.message ?? String(e)})`);
    } finally {
      setBusy(false);
    }
  }

  async function burst(n = 25) {
    setBusy(true);
    const started = Date.now();
    try {
      // Alternate inserts and counts to generate a mix of traffic.
      for (let i = 0; i < n; i++) {
        // Insert
        const payload = `burst-${started}-${i}`;
        const { error: insertErr } = await supabase.from("metrics_demo").insert({ payload });
        if (insertErr) throw insertErr;

        // Select (count head)
        const { error: countErr } = await supabase
          .from("metrics_demo")
          .select("*", { count: "exact", head: true });
        if (countErr) throw countErr;
      }
      pushLog(`burst: ok (${n} iterations)`);
    } catch (e: any) {
      pushLog(`burst: error (${e?.message ?? String(e)})`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Supabase Metrics Demo</h1>
      <p>
        This app generates simple database traffic (insert/select) so you can validate that the
        Grafana dashboards in <code>../metrics_core.json</code> / <code>../metrics.json</code> show
        meaningful changes.
      </p>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 16 }}>
        <button onClick={insertOne} disabled={!canRun}>
          Insert 1 row
        </button>
        <button onClick={countRows} disabled={!canRun}>
          Count rows
        </button>
        <button onClick={() => burst(50)} disabled={!canRun}>
          Burst (50x)
        </button>
      </div>

      <div style={{ marginTop: 16 }}>
        <div>
          <strong>Last insert id:</strong> {lastInsertId ?? "—"}
        </div>
        <div>
          <strong>Row count:</strong> {rowCount ?? "—"}
        </div>
        <div>
          <strong>Status:</strong> {busy ? "running…" : "idle"}
        </div>
      </div>

      <h2 style={{ marginTop: 24 }}>Recent actions</h2>
      <ul>
        {log.map((l, idx) => (
          <li key={idx}>
            <code>{l}</code>
          </li>
        ))}
      </ul>
    </>
  );
}


