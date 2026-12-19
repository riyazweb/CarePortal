import { useMemo, useState } from "react";
import { Search, Stethoscope, MapPin, Building2, Check, Sparkles } from "lucide-react";
import { matchSpecialtiesFromText } from "../utils/specialtyMatcher";

export default function DoctorPicker({
  doctors,
  selectedDoctorId,
  onSelect,
  recommendedIds = [],
  excludeIds = [],
  defaultCity = "Bangalore",
}) {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState(defaultCity);

  const queryMatchedSpecialties = useMemo(() => matchSpecialtiesFromText(query), [query]);

  const recommendedSet = useMemo(() => {
    const set = new Set(recommendedIds);
    if (queryMatchedSpecialties.length > 0) {
      const qSpecs = new Set(queryMatchedSpecialties.map((s) => s.toLowerCase()));
      for (const d of doctors) {
        if (qSpecs.has((d.specialization || "").toLowerCase())) {
          set.add(d.id);
        }
      }
    }
    return set;
  }, [recommendedIds, queryMatchedSpecialties, doctors]);

  const excludedSet = useMemo(() => new Set(excludeIds), [excludeIds]);

  const cities = useMemo(() => {
    const raw = Array.from(new Set(doctors.map((d) => d.city).filter(Boolean))).sort();
    const rest = raw.filter((c) => c.toLowerCase() !== "bangalore");
    return ["Bangalore", "All", ...rest.slice(0, 6)];
  }, [doctors]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const qSpecSet = new Set(queryMatchedSpecialties.map((s) => s.toLowerCase()));

    return doctors
      .filter((d) => !excludedSet.has(d.id))
      .filter((d) => {
        const matchesCity =
          city === "All" || (d.city || "").toLowerCase() === city.toLowerCase();
        const matchesText =
          !q ||
          d.name.toLowerCase().includes(q) ||
          d.specialization.toLowerCase().includes(q) ||
          (d.hospital || "").toLowerCase().includes(q) ||
          (d.location || "").toLowerCase().includes(q) ||
          qSpecSet.has((d.specialization || "").toLowerCase());
        return matchesCity && matchesText;
      })
      .sort((a, b) => {
        const aRec = recommendedSet.has(a.id) ? 1 : 0;
        const bRec = recommendedSet.has(b.id) ? 1 : 0;
        if (aRec !== bRec) return bRec - aRec;
        return b.experience_years - a.experience_years;
      });
  }, [doctors, excludedSet, city, query, queryMatchedSpecialties, recommendedSet]);

  return (
    <div className="space-y-3">
      {/* Quick Search Bar (supports doctor name, specialty, hospital, OR disease/symptoms) */}
      <div className="relative">
        <label htmlFor="doctor-picker-search" className="sr-only">
          Search doctors by name, specialty, hospital, or disease/symptom
        </label>
        <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#5D7A96]" aria-hidden="true" />
        <input
          id="doctor-picker-search"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search doctor, specialty, hospital, or symptom"
          className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] pl-10 pr-4 py-2 text-base sm:text-sm"
        />
      </div>

      {queryMatchedSpecialties.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-[#4A607A] dark:text-[#9BB0C7] font-medium">Matched specialties:</span>
          {queryMatchedSpecialties.map((s) => (
            <span
              key={s}
              className="rounded-full bg-[#2582A1]/10 text-[#1B365D] dark:bg-[#4EA8C7]/15 dark:text-[#8CCCE0] px-2.5 py-0.5 font-semibold"
            >
              {s}
            </span>
          ))}
        </div>
      )}

      {/* City Chips */}
      <div className="flex flex-wrap gap-1.5">
        {cities.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCity(c)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
              city === c
                ? "bg-[#1B365D] text-white dark:bg-[#2582A1]"
                : "bg-[#F2F7FA] dark:bg-[#0D1520] border border-[#D6E3EC] dark:border-[#243447] text-[#4A607A] dark:text-[#9BB0C7]"
            }`}
          >
            {c === "All" ? "All Cities" : c}
          </button>
        ))}
      </div>

      {/* Scrollable Doctor Cards */}
      <div className="max-h-60 overflow-y-auto divide-y divide-[#D6E3EC] dark:divide-[#243447] rounded-2xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520]">
        {filtered.length === 0 ? (
          <p className="p-4 text-xs text-center text-[#4A607A] dark:text-[#9BB0C7]">
            No matching doctors found. Try switching to All Cities.
          </p>
        ) : (
          filtered.slice(0, 30).map((doc) => {
            const selected = Number(selectedDoctorId) === doc.id;
            const isRec = recommendedSet.has(doc.id);
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => onSelect(doc)}
                className={`w-full text-left p-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  selected
                    ? "bg-[#2582A1]/10 dark:bg-[#2582A1]/20"
                    : "hover:bg-[#F2F7FA] dark:hover:bg-[#162130]"
                }`}
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-[#1B365D] dark:text-[#ECF3F8]">
                      Dr. {doc.name}
                    </span>
                    {isRec && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#2582A1] text-white px-2 py-0.5 text-[10px] font-bold">
                        <Sparkles className="w-2.5 h-2.5" aria-hidden="true" />
                        Recommended
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#2582A1] dark:text-[#4EA8C7] font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <Stethoscope className="w-3 h-3" aria-hidden="true" />
                      {doc.specialization}
                    </span>
                    <span className="text-[#4A607A] dark:text-[#9BB0C7] font-normal tabular-nums">
                      · {doc.experience_years} yrs
                    </span>
                    {Number(doc.fees) > 0 && (
                      <span className="text-[#1B365D] dark:text-[#ECF3F8] font-bold tabular-nums">
                        · ₹{Number(doc.fees).toFixed(0)}
                      </span>
                    )}
                  </div>
                  {(doc.hospital || doc.location) && (
                    <p className="text-[11px] text-[#4A607A] dark:text-[#9BB0C7] flex items-center gap-2 truncate">
                      {doc.hospital && (
                        <span className="inline-flex items-center gap-1 truncate">
                          <Building2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                          {doc.hospital}
                        </span>
                      )}
                      {doc.location && (
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                          {doc.location}
                        </span>
                      )}
                    </p>
                  )}
                </div>
                {selected && (
                  <span className="w-6 h-6 rounded-full bg-[#2582A1] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
