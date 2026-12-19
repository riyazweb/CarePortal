import { useState } from "react";
import {
  Search,
  Users,
  Stethoscope,
  GitMerge,
  Activity,
  ArrowRight,
  RefreshCw,
  Bot,
  X,
} from "lucide-react";
import { apiRequest } from "../api/client";

export default function OverviewDashboard({
  user,
  patients,
  doctors,
  mappings,
  loading,
  loadError,
  onRetry,
  onNavigate,
  onQuickSearchDoctor,
  onOpenAuth,
}) {
  const [aiQuery, setAiQuery] = useState("");
  const [aiSearching, setAiSearching] = useState(false);
  const [aiResults, setAiResults] = useState(null);
  const [aiError, setAiError] = useState("");
  const [heroQuery, setHeroQuery] = useState("");
  const [specialtyQuery, setSpecialtyQuery] = useState("");

  const specializations = Array.from(new Set(doctors.map((d) => d.specialization))).slice(0, 8);
  const unassignedPatients = patients.filter((p) => (p.assigned_doctors_count || 0) === 0).length;

  async function runWhatbytesSearch(queryText) {
    const q = queryText.trim();
    if (q.length < 2) return;
    if (!user) {
      onOpenAuth("login");
      return;
    }
    setAiSearching(true);
    setAiError("");
    try {
      const data = await apiRequest("/ai/search/", {
        method: "POST",
        body: JSON.stringify({ query: q }),
      });
      setAiResults(data);
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiSearching(false);
    }
  }

  function handleWhatbytesSubmit(e) {
    e.preventDefault();
    runWhatbytesSearch(aiQuery);
  }

  function handleHeroSearch(e) {
    e.preventDefault();
    if (specialtyQuery.trim()) {
      onQuickSearchDoctor(specialtyQuery.trim());
    } else if (heroQuery.trim()) {
      onQuickSearchDoctor(heroQuery.trim());
    } else {
      onNavigate("doctors");
    }
  }

  return (
    <div className="space-y-10">
      {loadError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/60 px-5 py-4 flex flex-wrap items-center justify-between gap-3"
        >
          <p className="text-sm font-medium text-red-900 dark:text-red-100">
            Could not load clinical records: {loadError}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-full bg-red-700 hover:bg-red-800 text-white text-xs font-semibold px-4 py-2 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {/* Top Smooth 1080p Fast-Start Video Banner */}
      <div className="rounded-2xl sm:rounded-3xl overflow-hidden border border-[#D6E3EC] dark:border-[#243447] bg-[#F2F7FA] dark:bg-[#162130]">
        <video
          src="/images/top-banner-opt.mp4?v=2"
          poster="/images/poster-hd.jpg"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-label="Physician reviewing care plan with patient in CarePortal"
          className="w-full h-auto block"
        />
      </div>

      {/* Hero Section (Symmetrical Centered Entry) */}
      <section className="space-y-5 sm:space-y-6">
        <div className="text-center space-y-2 max-w-3xl mx-auto pt-1 sm:pt-2">
          <p className="text-xs sm:text-sm font-semibold text-[#4A607A] dark:text-[#9BB0C7]">
            Clinical care begins here
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-[#1B365D] dark:text-[#ECF3F8]">
            Coordinate patients, doctors,
            <br className="hidden sm:inline" />{" "}
            and care at <span className="text-[#2582A1] dark:text-[#4EA8C7]">CarePortal.</span>
          </h1>
        </div>

        {/* 2. Bytes ai Smart Search Bar */}
        <div data-tour="ai-search" aria-label="Bytes ai Search" className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-[#2582A1] dark:text-[#4EA8C7]" aria-hidden="true" />
                <span className="text-sm font-extrabold tracking-tight text-[#1B365D] dark:text-[#ECF3F8]">
                  Bytes ai
                </span>
              </div>
              <span className="text-xs text-[#4A607A] dark:text-[#9BB0C7]">
                Ask anything or search your clinic database
              </span>
            </div>

            <form
              onSubmit={handleWhatbytesSubmit}
              className="rounded-2xl sm:rounded-full bg-[#F2F7FA] dark:bg-[#162130] border border-[#D6E3EC] dark:border-[#243447] focus-within:border-[#2582A1] focus-within:ring-2 focus-within:ring-[#2582A1]/40 p-2 sm:p-1.5 sm:pl-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 transition-colors"
            >
              <div className="flex items-center gap-2 flex-1 min-w-0 px-2 sm:px-0">
                <Search className="w-4 h-4 text-[#2582A1] dark:text-[#4EA8C7] shrink-0" aria-hidden="true" />
                <label htmlFor="whatbytes-ai-search" className="sr-only">
                  Ask Bytes ai to search your database or answer a question
                </label>
                <input
                  id="whatbytes-ai-search"
                  type="text"
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  placeholder="Search patients, doctors, or ask a clinical question"
                  className="flex-1 min-w-0 bg-transparent text-base sm:text-sm text-[#132238] dark:text-[#ECF3F8] placeholder:text-[#5D7A96] py-2 focus:outline-none!"
                />
                {aiResults && (
                  <button
                    type="button"
                    onClick={() => {
                      setAiResults(null);
                      setAiQuery("");
                    }}
                    className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full text-[#4A607A] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
                    aria-label="Clear Bytes ai results"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                disabled={aiSearching || aiQuery.trim().length < 2}
                className="min-h-[42px] sm:min-h-[40px] rounded-xl sm:rounded-full bg-[#1B365D] hover:bg-[#142947] dark:bg-[#2582A1] dark:hover:bg-[#1D6A85] disabled:opacity-50 text-white text-xs font-semibold px-5 py-2 transition-colors cursor-pointer shrink-0"
              >
                {aiSearching ? "Thinking..." : "Ask Bytes ai"}
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#4A607A] dark:text-[#9BB0C7]">Quick queries:</span>
              {["Show all records", "Unassigned patients", "Cardiology"].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setAiQuery(preset);
                    runWhatbytesSearch(preset);
                  }}
                  className="rounded-full bg-[#F2F7FA] dark:bg-[#162130] border border-[#D6E3EC] dark:border-[#243447] hover:border-[#2582A1] px-3 py-1 text-xs font-medium transition-colors cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {aiError && (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/60 px-4 py-3 text-sm text-red-900 dark:text-red-100"
            >
              {aiError}
            </div>
          )}

          {aiSearching && (
            <div className="rounded-3xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#162130] p-6 space-y-3 animate-pulse">
              <div className="h-3 w-36 rounded bg-[#D6E3EC] dark:bg-[#243447]" />
              <div className="h-4 w-3/4 rounded bg-[#D6E3EC] dark:bg-[#243447]" />
              <div className="h-4 w-1/2 rounded bg-[#D6E3EC] dark:bg-[#243447]" />
            </div>
          )}

          {!aiSearching && aiResults && (() => {
            const sectionsCount =
              (aiResults.patients.length > 0 ? 1 : 0) +
              (aiResults.doctors.length > 0 ? 1 : 0) +
              (aiResults.mappings.length > 0 ? 1 : 0);
            const gridClass =
              sectionsCount === 3
                ? "grid md:grid-cols-3 gap-6"
                : sectionsCount === 2
                ? "grid md:grid-cols-2 gap-6"
                : "grid grid-cols-1 gap-6";

            return (
              <div className="rounded-3xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#162130] p-6 space-y-5">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2582A1] dark:text-[#4EA8C7]">
                      <Bot className="w-3.5 h-3.5" aria-hidden="true" />
                      Bytes ai
                    </span>
                    <span className="rounded-full bg-[#F2F7FA] dark:bg-[#0D1520] px-2.5 py-0.5 text-[11px] font-semibold text-[#4A607A] dark:text-[#9BB0C7]">
                      Bytes ai
                    </span>
                  </div>
                  <p className="text-sm sm:text-base font-medium leading-relaxed text-[#132238] dark:text-[#ECF3F8]">
                    {aiResults.summary}
                  </p>
                </div>

                {sectionsCount > 0 && (
                  <div className={`pt-4 border-t border-[#D6E3EC] dark:border-[#243447] ${gridClass}`}>
                    {aiResults.patients.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-bold text-[#1B365D] dark:text-[#ECF3F8] flex items-center gap-1.5 tabular-nums">
                            <Users className="w-3.5 h-3.5 text-[#2582A1]" aria-hidden="true" />
                            Patients ({aiResults.patients.length})
                          </h3>
                          <button
                            type="button"
                            onClick={() => onNavigate("patients")}
                            className="text-xs font-semibold text-[#2582A1] hover:underline cursor-pointer"
                          >
                            View all
                          </button>
                        </div>
                        <div className="divide-y divide-[#D6E3EC] dark:divide-[#243447]">
                          {aiResults.patients.slice(0, 5).map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => onNavigate("patients")}
                              className="w-full text-left py-2 hover:bg-[#F2F7FA]/60 dark:hover:bg-[#0D1520]/60 rounded-xl px-2 transition-colors cursor-pointer"
                            >
                              <p className="text-sm font-bold text-[#1B365D] dark:text-[#ECF3F8]">{p.name}</p>
                              <p className="text-xs text-[#4A607A] dark:text-[#9BB0C7] tabular-nums">
                                {p.age}y · {p.gender} · {p.phone}
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {aiResults.doctors.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-bold text-[#1B365D] dark:text-[#ECF3F8] flex items-center gap-1.5 tabular-nums">
                            <Stethoscope className="w-3.5 h-3.5 text-[#2582A1]" aria-hidden="true" />
                            Doctors ({aiResults.doctors.length})
                          </h3>
                          <button
                            type="button"
                            onClick={() => onNavigate("doctors")}
                            className="text-xs font-semibold text-[#2582A1] hover:underline cursor-pointer"
                          >
                            View all
                          </button>
                        </div>
                        <div className="divide-y divide-[#D6E3EC] dark:divide-[#243447]">
                          {aiResults.doctors.slice(0, 5).map((d) => (
                            <button
                              key={d.id}
                              type="button"
                              onClick={() => onQuickSearchDoctor(d.specialization)}
                              className="w-full text-left py-2 hover:bg-[#F2F7FA]/60 dark:hover:bg-[#0D1520]/60 rounded-xl px-2 transition-colors cursor-pointer"
                            >
                              <p className="text-sm font-bold text-[#1B365D] dark:text-[#ECF3F8]">Dr. {d.name}</p>
                              <p className="text-xs text-[#2582A1] dark:text-[#4EA8C7] font-semibold tabular-nums">
                                {d.specialization} · {d.experience_years} yrs
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {aiResults.mappings.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-bold text-[#1B365D] dark:text-[#ECF3F8] flex items-center gap-1.5 tabular-nums">
                            <GitMerge className="w-3.5 h-3.5 text-[#2582A1]" aria-hidden="true" />
                            Mappings ({aiResults.mappings.length})
                          </h3>
                          <button
                            type="button"
                            onClick={() => onNavigate("mappings")}
                            className="text-xs font-semibold text-[#2582A1] hover:underline cursor-pointer"
                          >
                            View all
                          </button>
                        </div>
                        <div className="divide-y divide-[#D6E3EC] dark:divide-[#243447]">
                          {aiResults.mappings.slice(0, 5).map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => onNavigate("mappings")}
                              className="w-full text-left py-2 hover:bg-[#F2F7FA]/60 dark:hover:bg-[#0D1520]/60 rounded-xl px-2 transition-colors cursor-pointer"
                            >
                              <p className="text-sm font-bold text-[#1B365D] dark:text-[#ECF3F8]">
                                {m.patient_details?.name} → Dr. {m.doctor_details?.name}
                              </p>
                              <p className="text-xs text-[#4A607A] dark:text-[#9BB0C7]">
                                {m.doctor_details?.specialization}
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {Array.isArray(aiResults.follow_up_prompts) && aiResults.follow_up_prompts.length > 0 && (
                  <div className="pt-3 border-t border-[#D6E3EC] dark:border-[#243447] flex flex-wrap items-center gap-2">
                    <span className="text-xs text-[#4A607A] dark:text-[#9BB0C7]">Suggested:</span>
                    {aiResults.follow_up_prompts.map((fp) => (
                      <button
                        key={fp}
                        type="button"
                        onClick={() => {
                          setAiQuery(fp);
                          runWhatbytesSearch(fp);
                        }}
                        className="rounded-full bg-[#F2F7FA] dark:bg-[#0D1520] border border-[#D6E3EC] dark:border-[#243447] hover:border-[#2582A1] px-3 py-1 text-xs font-medium transition-colors cursor-pointer"
                      >
                        {fp}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Clinic Doctor & Specialty Quick Search (Single Clean Row) */}
          <form data-tour="doctor-search" onSubmit={handleHeroSearch} className="grid sm:grid-cols-12 gap-2.5 pt-2">
            <div className="relative sm:col-span-6">
              <label htmlFor="hero-doctor-search" className="sr-only">
                Search doctors by name, hospital, or keyword
              </label>
              <Search className="w-4 h-4 absolute left-4 top-3.5 text-[#5D7A96]" aria-hidden="true" />
              <input
                id="hero-doctor-search"
                type="text"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="Search doctors by name, hospital, or keyword"
                className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#162130] pl-11 pr-4 py-2.5 text-base sm:text-sm"
              />
            </div>
            <div className="relative sm:col-span-4">
              <label htmlFor="hero-specialty-search" className="sr-only">
                Filter by specialization
              </label>
              <Stethoscope className="w-4 h-4 absolute left-4 top-3.5 text-[#5D7A96]" aria-hidden="true" />
              <input
                id="hero-specialty-search"
                type="text"
                value={specialtyQuery}
                onChange={(e) => setSpecialtyQuery(e.target.value)}
                placeholder="Specialization (e.g. Cardiology)"
                className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#162130] pl-11 pr-4 py-2.5 text-base sm:text-sm"
              />
            </div>
            <button
              type="submit"
              className="sm:col-span-2 min-h-[44px] rounded-xl bg-[#2582A1] hover:bg-[#1D6A85] text-white px-4 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Find Doctors</span>
            </button>
          </form>

          {specializations.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#4A607A] dark:text-[#9BB0C7]">Try searching for:</span>
              {specializations.slice(0, 4).map((spec) => (
                <button
                  key={spec}
                  type="button"
                  onClick={() => onQuickSearchDoctor(spec)}
                  className="text-xs font-semibold px-3.5 py-1.5 rounded-full border border-[#D6E3EC] dark:border-[#243447] hover:border-[#2582A1] dark:hover:border-[#4EA8C7] transition-colors cursor-pointer"
                >
                  {spec}
                </button>
              ))}
            </div>
          )}
      </section>

      {/* Stats Grid */}
      <section data-tour="stats-grid" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading && user
          ? Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#D6E3EC] dark:border-[#243447] bg-[#F2F7FA] dark:bg-[#162130] p-5 space-y-3 animate-pulse"
              >
                <div className="h-3 w-24 rounded bg-[#D6E3EC] dark:bg-[#243447]" />
                <div className="h-8 w-12 rounded bg-[#D6E3EC] dark:bg-[#243447]" />
                <div className="h-3 w-28 rounded bg-[#D6E3EC] dark:bg-[#243447]" />
              </div>
            ))
          : [
              {
                label: "Your Patients",
                value: patients.length,
                sub: "Owned clinical records",
                icon: Users,
                tab: "patients",
              },
              {
                label: "Available Doctors",
                value: doctors.length,
                sub: `${specializations.length} specialties`,
                icon: Stethoscope,
                tab: "doctors",
              },
              {
                label: "Active Mappings",
                value: mappings.length,
                sub: "Doctor-patient pairs",
                icon: GitMerge,
                tab: "mappings",
              },
              {
                label: "Unassigned Patients",
                value: unassignedPatients,
                sub: "Needs specialist care",
                icon: Activity,
                tab: "patients",
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <button
                  key={stat.label}
                  type="button"
                  onClick={() => onNavigate(stat.tab)}
                  className="text-left rounded-2xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#162130] p-5 hover:border-[#2582A1] dark:hover:border-[#4EA8C7] transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-[#4A607A] dark:text-[#9BB0C7]">{stat.label}</span>
                    <Icon className="w-4 h-4 text-[#2582A1] dark:text-[#4EA8C7]" aria-hidden="true" />
                  </div>
                  <p className="text-3xl font-extrabold text-[#1B365D] dark:text-[#ECF3F8] tabular-nums">{stat.value}</p>
                  <p className="text-xs text-[#4A607A] dark:text-[#9BB0C7] mt-1 flex items-center justify-between">
                    <span>{stat.sub}</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-[#2582A1]" aria-hidden="true" />
                  </p>
                </button>
              );
            })}
      </section>

      {/* Clinical Triage Banner */}
      <section data-tour="triage-banner" className="rounded-3xl bg-[#F2F7FA] dark:bg-[#162130] border border-[#D6E3EC] dark:border-[#243447] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-xl">
          <p className="text-xs font-bold text-[#2582A1] dark:text-[#4EA8C7]">Clinical Triage Assistant</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1B365D] dark:text-[#ECF3F8]">
            Match symptoms to the right specialist
          </h2>
          <p className="text-sm text-[#4A607A] dark:text-[#9BB0C7]">
            Enter patient symptoms or clinical notes to get specialty recommendations and matching doctors from your roster.
          </p>
          <button
            type="button"
            onClick={() => onNavigate("ai")}
            className="mt-2 min-h-[44px] inline-flex items-center gap-2 rounded-full bg-[#1B365D] hover:bg-[#142947] dark:bg-[#2582A1] dark:hover:bg-[#1D6A85] text-white text-sm font-semibold px-6 py-2.5 transition-colors cursor-pointer"
          >
            <Activity className="w-4 h-4" aria-hidden="true" />
            Open Triage Assistant
          </button>
        </div>

        <div className="w-full md:w-72 border-t md:border-t-0 md:border-l border-[#D6E3EC] dark:border-[#243447] pt-4 md:pt-0 md:pl-6 space-y-2 text-xs">
          <p className="font-bold text-[#1B365D] dark:text-[#ECF3F8]">Example Triage Flow</p>
          <p className="text-[#4A607A] dark:text-[#9BB0C7]">
            1. Select a patient &amp; enter symptoms
          </p>
          <p className="text-[#4A607A] dark:text-[#9BB0C7]">
            2. Review recommended specialty &amp; doctors
          </p>
          <p className="text-[#2582A1] dark:text-[#4EA8C7] font-semibold">
            3. Assign the specialist in one click
          </p>
        </div>
      </section>

      {/* Explore by Specialization */}
      <section className="rounded-3xl border border-[#D6E3EC] dark:border-[#243447] bg-[#F2F7FA]/70 dark:bg-[#162130]/70 p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xl font-extrabold text-[#1B365D] dark:text-[#ECF3F8]">Explore by specialization</h3>
            <p className="text-sm text-[#4A607A] dark:text-[#9BB0C7]">
              Jump straight to doctors filtered by medical department.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("doctors")}
            className="text-sm font-semibold text-[#2582A1] dark:text-[#4EA8C7] underline underline-offset-4 cursor-pointer"
          >
            View all doctors
          </button>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {(specializations.length > 0
            ? specializations
            : ["Cardiology", "Pediatrics", "Neurology", "Dermatology", "Orthopedics", "General Medicine"]
          ).map((spec) => (
            <button
              key={spec}
              type="button"
              onClick={() => onQuickSearchDoctor(spec)}
              className="min-h-[36px] rounded-full bg-white dark:bg-[#0D1520] border border-[#D6E3EC] dark:border-[#243447] hover:border-[#2582A1] dark:hover:border-[#4EA8C7] px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
            >
              {spec}
            </button>
          ))}
        </div>
      </section>

      {/* Recent Activity */}
      {user && (
        <section className="grid md:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-[#D6E3EC] dark:border-[#243447] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#1B365D] dark:text-[#ECF3F8]">Recent Patients</h3>
              <button
                type="button"
                onClick={() => onNavigate("patients")}
                className="text-xs font-semibold text-[#2582A1] dark:text-[#4EA8C7] hover:underline cursor-pointer"
              >
                See all
              </button>
            </div>
            {patients.length === 0 ? (
              <p className="text-sm text-[#4A607A] dark:text-[#9BB0C7]">No patients added yet.</p>
            ) : (
              <div className="divide-y divide-[#D6E3EC] dark:divide-[#243447]">
                {patients.slice(0, 4).map((p) => (
                  <div key={p.id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold">{p.name}</p>
                      <p className="text-xs text-[#4A607A] dark:text-[#9BB0C7] tabular-nums">
                        {p.age} yrs · {p.gender} · {p.phone}
                      </p>
                    </div>
                    <span className="text-xs px-3 py-1 rounded-full bg-[#F2F7FA] dark:bg-[#162130] font-semibold tabular-nums">
                      {p.assigned_doctors_count || 0} doctors
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-[#D6E3EC] dark:border-[#243447] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#1B365D] dark:text-[#ECF3F8]">Recent Assignments</h3>
              <button
                type="button"
                onClick={() => onNavigate("mappings")}
                className="text-xs font-semibold text-[#2582A1] dark:text-[#4EA8C7] hover:underline cursor-pointer"
              >
                Manage
              </button>
            </div>
            {mappings.length === 0 ? (
              <p className="text-sm text-[#4A607A] dark:text-[#9BB0C7]">No doctor-patient mappings yet.</p>
            ) : (
              <div className="divide-y divide-[#D6E3EC] dark:divide-[#243447]">
                {mappings.slice(0, 4).map((m) => (
                  <div key={m.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold">{m.patient_details?.name}</p>
                      <p className="text-xs text-[#4A607A] dark:text-[#9BB0C7]">
                        Assigned to Dr. {m.doctor_details?.name} ({m.doctor_details?.specialization})
                      </p>
                    </div>
                    <span className="text-[11px] font-medium text-[#4A607A] dark:text-[#9BB0C7] shrink-0 tabular-nums">
                      {new Date(m.assigned_at).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
