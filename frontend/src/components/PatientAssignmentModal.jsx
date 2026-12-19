import { useEffect, useMemo, useState } from "react";
import { X, Stethoscope, Trash2, Plus, Printer } from "lucide-react";
import { apiRequest } from "../api/client";
import DoctorPicker from "./DoctorPicker";
import { getRecommendedDoctorIds } from "../utils/specialtyMatcher";

export default function PatientAssignmentModal({
  patient,
  doctors,
  onClose,
  onUpdated,
  addToast,
}) {
  const [mappings, setMappings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function loadPatientMappings() {
    setLoading(true);
    try {
      const data = await apiRequest(`/mappings/${patient.id}/`);
      setMappings(data);
    } catch (err) {
      addToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPatientMappings();
  }, [patient.id]);

  const assignedDoctorIds = new Set(mappings.map((m) => m.doctor));
  const recommendedIds = useMemo(
    () => getRecommendedDoctorIds(patient.medical_history, doctors),
    [patient.medical_history, doctors]
  );

  async function handleAssign(e) {
    e.preventDefault();
    if (!selectedDoctorId) {
      addToast("Please select a doctor to assign.", "error");
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest("/mappings/", {
        method: "POST",
        body: JSON.stringify({
          patient: patient.id,
          doctor: Number(selectedDoctorId),
          notes: notes.trim(),
        }),
      });
      addToast("Doctor assigned to patient.", "success");
      setSelectedDoctorId("");
      setNotes("");
      await loadPatientMappings();
      onUpdated();
    } catch (err) {
      addToast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRemove(mappingId) {
    try {
      await apiRequest(`/mappings/${mappingId}/`, { method: "DELETE" });
      addToast("Doctor removed from patient.", "info");
      await loadPatientMappings();
      onUpdated();
    } catch (err) {
      addToast(err.message, "error");
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="assignment-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-2xl rounded-3xl bg-white dark:bg-[#162130] border border-[#D6E3EC] dark:border-[#243447] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#D6E3EC] dark:border-[#243447] bg-[#F2F7FA] dark:bg-[#111B29]">
          <div>
            <p className="text-xs font-semibold text-[#2582A1] dark:text-[#4EA8C7]">
              Patient Care Team
            </p>
            <h2 id="assignment-modal-title" className="text-xl font-extrabold mt-0.5 text-[#1B365D] dark:text-[#ECF3F8] tabular-nums">
              {patient.name} · {patient.age} yrs ({patient.gender})
            </h2>
          </div>
          <div className="flex items-center gap-2 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[36px] inline-flex items-center gap-1.5 rounded-full border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3.5 py-1.5 text-xs font-semibold hover:border-[#2582A1] transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              Print
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              aria-label="Close care team dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          <div className="rounded-2xl bg-[#F2F7FA] dark:bg-[#0D1520] p-4 grid sm:grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-xs font-semibold text-[#4A607A] dark:text-[#9BB0C7]">Phone</span>
              <p className="font-semibold tabular-nums">{patient.phone}</p>
            </div>
            <div>
              <span className="text-xs font-semibold text-[#4A607A] dark:text-[#9BB0C7]">Email</span>
              <p className="font-semibold">{patient.email || "—"}</p>
            </div>
            <div className="sm:col-span-2">
              <span className="text-xs font-semibold text-[#4A607A] dark:text-[#9BB0C7]">Address</span>
              <p className="text-sm">{patient.address || "No address recorded"}</p>
            </div>
            <div className="sm:col-span-2">
              <span className="text-xs font-semibold text-[#4A607A] dark:text-[#9BB0C7]">Medical History</span>
              <p className="text-sm">{patient.medical_history || "No medical history recorded"}</p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-[#1B365D] dark:text-[#ECF3F8] tabular-nums">
              Assigned Doctors ({mappings.length})
            </h3>
            {loading ? (
              <p className="text-sm text-[#4A607A]">Loading assigned doctors...</p>
            ) : mappings.length === 0 ? (
              <p className="text-sm text-[#4A607A] dark:text-[#9BB0C7] py-4 border-y border-[#D6E3EC] dark:border-[#243447]">
                No doctors assigned to this patient yet.
              </p>
            ) : (
              <div className="divide-y divide-[#D6E3EC] dark:divide-[#243447] border-y border-[#D6E3EC] dark:border-[#243447]">
                {mappings.map((m) => (
                  <div key={m.id} className="flex items-center justify-between gap-4 py-3.5">
                    <div className="flex items-start gap-3">
                      <Stethoscope className="w-4 h-4 text-[#2582A1] dark:text-[#4EA8C7] mt-1 shrink-0" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-bold">
                          Dr. {m.doctor_details?.name}{" "}
                          <span className="text-xs font-semibold text-[#2582A1] dark:text-[#4EA8C7]">
                            · {m.doctor_details?.specialization}
                          </span>
                        </p>
                        {m.notes && (
                          <p className="text-xs text-[#4A607A] dark:text-[#9BB0C7] mt-0.5">{m.notes}</p>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemove(m.id)}
                      className="no-print min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                      aria-label={`Remove Dr. ${m.doctor_details?.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleAssign} className="no-print space-y-3 pt-1">
            <h3 className="text-sm font-extrabold text-[#1B365D] dark:text-[#ECF3F8]">
              Assign a Doctor
            </h3>
            <DoctorPicker
              doctors={doctors}
              selectedDoctorId={selectedDoctorId}
              onSelect={(doc) => setSelectedDoctorId(String(doc.id))}
              recommendedIds={recommendedIds}
              excludeIds={Array.from(assignedDoctorIds)}
            />
            <div className="flex flex-col sm:flex-row gap-2">
              <label htmlFor="modal-assignment-notes" className="sr-only">
                Assignment notes
              </label>
              <input
                id="modal-assignment-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Assignment notes (optional)"
                className="flex-1 rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3.5 py-2.5 text-base sm:text-sm"
              />
              <button
                type="submit"
                disabled={submitting || !selectedDoctorId}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-[#2582A1] hover:bg-[#1D6A85] disabled:opacity-50 text-white text-xs font-semibold px-6 py-2.5 transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                {submitting ? "Assigning..." : "Assign Doctor"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
