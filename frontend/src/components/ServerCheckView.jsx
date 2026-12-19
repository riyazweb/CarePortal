import { useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { apiRequest } from "../api/client";

const GROUPS = [
  {
    name: "Authentication APIs",
    endpoints: [
      { method: "POST", path: "/api/auth/register/" },
      { method: "POST", path: "/api/auth/login/" },
    ],
  },
  {
    name: "Patient Management APIs",
    endpoints: [
      { method: "POST", path: "/api/patients/" },
      { method: "GET", path: "/api/patients/" },
      { method: "GET", path: "/api/patients/<id>/" },
      { method: "PUT", path: "/api/patients/<id>/" },
      { method: "DELETE", path: "/api/patients/<id>/" },
    ],
  },
  {
    name: "Doctor Management APIs",
    endpoints: [
      { method: "POST", path: "/api/doctors/" },
      { method: "GET", path: "/api/doctors/" },
      { method: "GET", path: "/api/doctors/<id>/" },
      { method: "PUT", path: "/api/doctors/<id>/" },
      { method: "DELETE", path: "/api/doctors/<id>/" },
    ],
  },
  {
    name: "Patient-Doctor Mapping APIs",
    endpoints: [
      { method: "POST", path: "/api/mappings/" },
      { method: "GET", path: "/api/mappings/" },
      { method: "GET", path: "/api/mappings/<patient_id>/" },
      { method: "DELETE", path: "/api/mappings/<id>/" },
    ],
  },
];

export default function ServerCheckView() {
  const [running, setRunning] = useState(true);
  const [checkedAt, setCheckedAt] = useState("");
  const [health, setHealth] = useState(null);
  const [results, setResults] = useState({});
  const hasRunRef = useRef(false);

  async function timedCall(key, fn) {
    const start = performance.now();
    try {
      const detail = await fn();
      const ms = Math.round(performance.now() - start);
      setResults((prev) => ({ ...prev, [key]: { ok: true, ms, detail } }));
    } catch (err) {
      const ms = Math.round(performance.now() - start);
      setResults((prev) => ({ ...prev, [key]: { ok: false, ms, detail: err.message } }));
    }
  }

  async function runAllChecks() {
    setRunning(true);
    setResults({});
    try {
      const healthData = await apiRequest("/health/", { skipAuth: true });
      setHealth(healthData);

      const tempEmail = `healthcheck.${Date.now()}@careportal.test`;
      let tempToken = null;

      await timedCall("POST /api/auth/register/", async () => {
        const reg = await apiRequest("/auth/register/", {
          method: "POST",
          body: JSON.stringify({ name: "Health Check", email: tempEmail, password: "TestPassword123!" }),
          skipAuth: true,
        });
        tempToken = reg.access;
        return "201 Created";
      });

      await timedCall("POST /api/auth/login/", async () => {
        const log = await apiRequest("/auth/login/", {
          method: "POST",
          body: JSON.stringify({ email: tempEmail, password: "TestPassword123!" }),
          skipAuth: true,
        });
        tempToken = log.access;
        return "200 OK";
      });

      const authHeaders = { Authorization: `Bearer ${tempToken}` };
      let patientId = null;

      await timedCall("POST /api/patients/", async () => {
        const p = await apiRequest("/patients/", {
          method: "POST",
          headers: authHeaders,
          skipAuth: true,
          body: JSON.stringify({ name: "Check Patient", age: 30, gender: "Male", phone: "555-0000" }),
        });
        patientId = p.id;
        return "201 Created";
      });

      await timedCall("GET /api/patients/", async () => {
        await apiRequest("/patients/", { headers: authHeaders, skipAuth: true });
        return "200 OK";
      });

      await timedCall("GET /api/patients/<id>/", async () => {
        await apiRequest(`/patients/${patientId}/`, { headers: authHeaders, skipAuth: true });
        return "200 OK";
      });

      await timedCall("PUT /api/patients/<id>/", async () => {
        await apiRequest(`/patients/${patientId}/`, {
          method: "PUT",
          headers: authHeaders,
          skipAuth: true,
          body: JSON.stringify({ name: "Check Patient Updated", age: 31, gender: "Male", phone: "555-0000" }),
        });
        return "200 OK";
      });

      let doctorId = null;
      await timedCall("POST /api/doctors/", async () => {
        const d = await apiRequest("/doctors/", {
          method: "POST",
          headers: authHeaders,
          skipAuth: true,
          body: JSON.stringify({
            name: "Check Doctor",
            specialization: "General Physician",
            email: `doc.${Date.now()}@careportal.test`,
            phone: "555-0001",
            experience_years: 5,
          }),
        });
        doctorId = d.id;
        return "201 Created";
      });

      await timedCall("GET /api/doctors/", async () => {
        await apiRequest("/doctors/", { headers: authHeaders, skipAuth: true });
        return "200 OK";
      });

      await timedCall("GET /api/doctors/<id>/", async () => {
        await apiRequest(`/doctors/${doctorId}/`, { headers: authHeaders, skipAuth: true });
        return "200 OK";
      });

      await timedCall("PUT /api/doctors/<id>/", async () => {
        await apiRequest(`/doctors/${doctorId}/`, {
          method: "PUT",
          headers: authHeaders,
          skipAuth: true,
          body: JSON.stringify({
            name: "Check Doctor Updated",
            specialization: "Internal Medicine",
            email: `doc.upd.${Date.now()}@careportal.test`,
            phone: "555-0001",
            experience_years: 6,
          }),
        });
        return "200 OK";
      });

      let mappingId = null;
      await timedCall("POST /api/mappings/", async () => {
        const m = await apiRequest("/mappings/", {
          method: "POST",
          headers: authHeaders,
          skipAuth: true,
          body: JSON.stringify({ patient: patientId, doctor: doctorId, notes: "Status check" }),
        });
        mappingId = m.id;
        return "201 Created";
      });

      await timedCall("GET /api/mappings/", async () => {
        await apiRequest("/mappings/", { headers: authHeaders, skipAuth: true });
        return "200 OK";
      });

      await timedCall("GET /api/mappings/<patient_id>/", async () => {
        await apiRequest(`/mappings/${patientId}/`, { headers: authHeaders, skipAuth: true });
        return "200 OK";
      });

      await timedCall("DELETE /api/mappings/<id>/", async () => {
        await apiRequest(`/mappings/${mappingId}/`, { method: "DELETE", headers: authHeaders, skipAuth: true });
        return "204 No Content";
      });

      await timedCall("DELETE /api/doctors/<id>/", async () => {
        await apiRequest(`/doctors/${doctorId}/`, { method: "DELETE", headers: authHeaders, skipAuth: true });
        return "204 No Content";
      });

      await timedCall("DELETE /api/patients/<id>/", async () => {
        await apiRequest(`/patients/${patientId}/`, { method: "DELETE", headers: authHeaders, skipAuth: true });
        return "204 No Content";
      });
    } catch {
      // Errors recorded per endpoint
    } finally {
      setCheckedAt(new Date().toLocaleString());
      setRunning(false);
    }
  }

  useEffect(() => {
    if (hasRunRef.current) return;
    hasRunRef.current = true;
    runAllChecks();
  }, []);

  const allKeys = GROUPS.flatMap((g) => g.endpoints.map((e) => `${e.method} ${e.path}`));
  const passedCount = allKeys.filter((k) => results[k]?.ok).length;
  const hasFailures = allKeys.some((k) => results[k] && !results[k].ok);
  const allPassed = !running && passedCount === allKeys.length;

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#1B2559] px-6 py-14">
      <div className="max-w-3xl mx-auto space-y-12">
        {/* Top Status Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-5">
            <span
              className={`w-9 h-9 rounded-full mt-1 shrink-0 ${
                running
                  ? "bg-amber-400 animate-pulse"
                  : allPassed
                  ? "bg-[#68D37E]"
                  : "bg-red-500"
              }`}
              aria-hidden="true"
            />
            <div>
              <h1 className="text-3xl font-normal tracking-tight text-[#1E2756]">
                {running
                  ? "Checking all services..."
                  : allPassed
                  ? "All services are online."
                  : hasFailures
                  ? "Some services reported issues."
                  : "Status check complete."}
              </h1>
              <p className="text-sm text-[#8F9BB3] mt-1.5 tabular-nums">
                {checkedAt ? `As of ${checkedAt}` : "Running live endpoint verification"}
                {health ? ` · ${health.database_engine}` : ""}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={runAllChecks}
            disabled={running}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE3EE] bg-white px-4 py-2 text-xs font-semibold text-[#1E2756] hover:border-[#1E2756] disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${running ? "animate-spin" : ""}`} aria-hidden="true" />
            Recheck
          </button>
        </div>

        {/* Service Uptime-Style Bars */}
        <div className="space-y-10">
          {GROUPS.map((group) => {
            const groupResults = group.endpoints.map((e) => results[`${e.method} ${e.path}`]);
            const groupOk = groupResults.filter((r) => r?.ok).length;
            const pct = groupResults.every(Boolean)
              ? ((groupOk / group.endpoints.length) * 100).toFixed(1)
              : running
              ? "..."
              : "0.0";

            return (
              <div key={group.name} className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-[#1E2756]">{group.name}</span>
                  <span className="text-[#8F9BB3] tabular-nums">
                    {groupOk}/{group.endpoints.length} endpoints operational ({pct}%)
                  </span>
                </div>

                {/* 40-segment bar strip matching status-page aesthetic */}
                <div className="grid grid-cols-20 sm:grid-cols-40 gap-1">
                  {Array.from({ length: 40 }).map((_, idx) => {
                    const epIndex = Math.floor((idx / 40) * group.endpoints.length);
                    const ep = group.endpoints[epIndex];
                    const res = results[`${ep.method} ${ep.path}`];
                    const color = !res
                      ? "bg-[#DCE3EE]"
                      : res.ok
                      ? "bg-[#8AE59A]"
                      : "bg-[#F68B72]";
                    return (
                      <div
                        key={idx}
                        title={`${ep.method} ${ep.path}${res ? ` — ${res.detail} (${res.ms}ms)` : ""}`}
                        className={`h-8 rounded-[2px] ${color} transition-colors`}
                      />
                    );
                  })}
                </div>

                {/* Compact Endpoint Pills */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {group.endpoints.map((ep) => {
                    const key = `${ep.method} ${ep.path}`;
                    const res = results[key];
                    return (
                      <span
                        key={key}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium border tabular-nums ${
                          !res
                            ? "bg-white border-[#DCE3EE] text-[#8F9BB3]"
                            : res.ok
                            ? "bg-white border-[#B9EBC2] text-[#1D6B35]"
                            : "bg-red-50 border-red-200 text-red-700"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            !res ? "bg-[#DCE3EE]" : res.ok ? "bg-[#68D37E]" : "bg-red-500"
                          }`}
                        />
                        {ep.method} {ep.path}
                        {res ? ` · ${res.ms}ms` : ""}
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
