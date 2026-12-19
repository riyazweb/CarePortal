import { useMemo, useState } from "react";
import { GitMerge, Plus, Search, Trash2, Sparkles } from "lucide-react";
import { apiRequest } from "../api/client";
import DoctorPicker from "./DoctorPicker";
import { getRecommendedDoctorIds, matchSpecialtiesFromText } from "../utils/specialtyMatcher";

export default function MappingsView({ patients, doctors, mappings, onRefresh, addToast }) {
  const [patientId, setPatientId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [notes, setNotes] = useState("");
  const [search, setSearch] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === Number(patientId)) || null,
    [patients, patientId]
  );

  const recommendationText = useMemo(
    () => `${selectedPatient?.medical_history || ""} ${notes}`.trim(),
    [selectedPatient, notes]
  );

  const recommendedSpecialties = useMemo(
    () => matchSpecialtiesFromText(recommendationText),
    [recommendationText]
  );

  const recommendedDoctorIds = useMemo(
    () => getRecommendedDoctorIds(recommendationText, doctors),
    [recommendationText, doctors]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return mappings;
    return mappings.filter(
      (m) =>
        (m.patient_details?.name || "").toLowerCase().includes(q) ||
        (m.doctor_details?.name || "").toLowerCase().includes(q) ||
        (m.doctor_details?.specialization || "").toLowerCase().includes(q)
    );
  }, [mappings, search]);

  async function handleAssign(e) {
    e.preventDefault();
    if (!patientId || !doctorId) {
      addToast("Select both a patient and a doctor.", "error");
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest("/mappings/", {
        method: "POST",
        body: JSON.stringify({
          patient: Number(patientId),
          doctor: Number(doctorId),
          notes: notes.trim(),
        }),
      });
      addToast("Patient assigned to doctor.", "success");
      setNotes("");
      setDoctorId("");
      await onRefresh();
    } catch (err) {
      addToast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    try {
      await apiRequest(`/mappings/${id}/`, { method: "DELETE" });
      addToast("Mapping removed.", "info");
      await onRefresh();
    } catch (err) {
      addToast(err.message, "error");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#2582A1] dark:text-[#4EA8C7]">Care Coordination</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#1B365D] dark:text-[#ECF3F8]">
          Patient–Doctor Mappings
        </h1>
      </div>

      {/* Assign Card with Smart DoctorPicker */}
      <form
        onSubmit={handleAssign}
        className="rounded-3xl bg-[#F2F7FA] dark:bg-[#162130] border border-[#D6E3EC] dark:border-[#243447] p-6 space-y-4"
      >
        <h2 className="text-base font-extrabold flex items-center gap-2 text-[#1B365D] dark:text-[#ECF3F8]">
          <GitMerge className="w-4 h-4 text-[#2582A1] dark:text-[#4EA8C7]" aria-hidden="true" />
          Assign a Doctor to a Patient
        </h2>

        <div className="grid md:grid-cols-2 gap-3">
          <div>
            <label htmlFor="map-patient" className="block text-xs font-semibold text-[#4A607A] dark:text-[#9BB0C7] mb-1">
              1. Select Patient *
            </label>
            <select
              id="map-patient"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3.5 py-2.5 text-base sm:text-sm"
            >
              <option value="">Select Patient...</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.age}y, {p.gender})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="map-notes" className="block text-xs font-semibold text-[#4A607A] dark:text-[#9BB0C7] mb-1">
              Care Notes / Health Reason (optional)
            </label>
            <input
              id="map-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Back pain, gallstone follow-up, PCOS..."
              className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3.5 py-2.5 text-base sm:text-sm"
            />
          </div>
        </div>

        {selectedPatient?.medical_history && (
          <div className="rounded-2xl bg-white dark:bg-[#0D1520] border border-[#D6E3EC] dark:border-[#243447] px-4 py-3 text-xs space-y-1.5">
            <p className="text-[#4A607A] dark:text-[#9BB0C7]">
              <strong className="text-[#1B365D] dark:text-[#ECF3F8]">Medical History:</strong>{" "}
              {selectedPatient.medical_history}
            </p>
            {recommendedSpecialties.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 font-bold text-[#2582A1] dark:text-[#4EA8C7]">
                  <Sparkles className="w-3 h-3" aria-hidden="true" />
                  Recommended for this patient:
                </span>
                {recommendedSpecialties.map((s) => (
                  <span
                    key={s}
                    className="rounded-full bg-[#2582A1]/10 text-[#1B365D] dark:bg-[#4EA8C7]/15 dark:text-[#8CCCE0] px-2.5 py-0.5 font-semibold"
                  >
                    {s}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        <div>
          <span className="block text-xs font-semibold text-[#4A607A] dark:text-[#9BB0C7] mb-1.5">
            2. Search &amp; Select Doctor *
          </span>
          <DoctorPicker
            doctors={doctors}
            selectedDoctorId={doctorId}
            onSelect={(doc) => setDoctorId(String(doc.id))}
            recommendedIds={recommendedDoctorIds}
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting || !patientId || !doctorId}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full bg-[#2582A1] hover:bg-[#1D6A85] disabled:opacity-50 text-white px-6 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {submitting ? "Assigning..." : "Confirm Assignment"}
          </button>
        </div>
      </form>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <label htmlFor="mapping-search" className="sr-only">
          Filter mappings
        </label>
        <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#5D7A96]" aria-hidden="true" />
        <input
          id="mapping-search"
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter active mappings by patient, doctor, or specialty..."
          className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#162130] pl-10 pr-4 py-2 text-base sm:text-sm"
        />
      </div>

      {/* Mappings List */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D6E3EC] dark:border-[#243447] p-12 text-center">
          <p className="font-bold text-lg">No active mappings</p>
          <p className="text-sm text-[#4A607A] dark:text-[#9BB0C7] mt-1">
            Use the form above to pair a patient with a doctor.
          </p>
        </div>
      ) : (
        <div className="rounded-3xl border border-[#D6E3EC] dark:border-[#243447] overflow-hidden divide-y divide-[#D6E3EC] dark:divide-[#243447]">
          {filtered.map((m) => (
            <div
              key={m.id}
              className="p-5 bg-white dark:bg-[#162130] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-extrabold text-base text-[#1B365D] dark:text-[#ECF3F8]">
                    {m.patient_details?.name}
                  </span>
                  <span className="text-xs text-[#4A607A]" aria-hidden="true">→</span>
                  <span className="font-bold text-base text-[#2582A1] dark:text-[#4EA8C7]">
                    Dr. {m.doctor_details?.name}
                  </span>
                  <span className="rounded-full bg-[#F2F7FA] dark:bg-[#0D1520] px-2.5 py-0.5 text-xs font-semibold">
                    {m.doctor_details?.specialization}
                  </span>
                </div>
                {m.notes && (
                  <p className="text-sm text-[#4A607A] dark:text-[#9BB0C7]">{m.notes}</p>
                )}
                <p className="text-xs text-[#5D7A96] tabular-nums">
                  Assigned on {new Date(m.assigned_at).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(m.id)}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-full border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
