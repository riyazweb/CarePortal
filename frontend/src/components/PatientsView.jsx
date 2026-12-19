import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Download,
  Printer,
  Edit3,
  Trash2,
  Stethoscope,
  X,
} from "lucide-react";
import { apiRequest } from "../api/client";
import PatientAssignmentModal from "./PatientAssignmentModal";

const EMPTY_FORM = {
  name: "",
  age: "",
  gender: "Male",
  phone: "",
  email: "",
  address: "",
  medical_history: "",
};

export default function PatientsView({ patients, doctors, onRefresh, addToast }) {
  const [search, setSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState("All");
  const [sortBy, setSortBy] = useState("-created_at");
  const [formOpen, setFormOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [assignPatient, setAssignPatient] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = patients.filter((p) => {
      const matchesGender = genderFilter === "All" || p.gender === genderFilter;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        (p.medical_history || "").toLowerCase().includes(q);
      return matchesGender && matchesQuery;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "-name") return b.name.localeCompare(a.name);
      if (sortBy === "age") return a.age - b.age;
      if (sortBy === "-age") return b.age - a.age;
      return new Date(b.created_at) - new Date(a.created_at);
    });
    return list;
  }, [patients, search, genderFilter, sortBy]);

  function openCreate() {
    setEditingPatient(null);
    setFormData(EMPTY_FORM);
    setFormOpen(true);
  }

  function openEdit(patient) {
    setEditingPatient(patient);
    setFormData({
      name: patient.name,
      age: String(patient.age),
      gender: patient.gender,
      phone: patient.phone,
      email: patient.email || "",
      address: patient.address || "",
      medical_history: patient.medical_history || "",
    });
    setFormOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    const payload = {
      ...formData,
      age: Number(formData.age),
    };
    try {
      if (editingPatient) {
        await apiRequest(`/patients/${editingPatient.id}/`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        addToast("Patient record updated.", "success");
      } else {
        await apiRequest("/patients/", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        addToast("New patient added.", "success");
      }
      setFormOpen(false);
      await onRefresh();
    } catch (err) {
      addToast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(patient) {
    if (!window.confirm(`Delete patient record for ${patient.name}?`)) return;
    try {
      await apiRequest(`/patients/${patient.id}/`, { method: "DELETE" });
      addToast("Patient deleted.", "info");
      await onRefresh();
    } catch (err) {
      addToast(err.message, "error");
    }
  }

  function handleExportCSV() {
    const headers = ["ID", "Name", "Age", "Gender", "Phone", "Email", "Address", "Medical History"];
    const rows = filtered.map((p) => [
      p.id,
      `"${(p.name || "").replace(/"/g, '""')}"`,
      p.age,
      p.gender,
      `"${(p.phone || "").replace(/"/g, '""')}"`,
      `"${(p.email || "").replace(/"/g, '""')}"`,
      `"${(p.address || "").replace(/"/g, '""')}"`,
      `"${(p.medical_history || "").replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "patients-summary.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    addToast("Exported patients CSV.", "success");
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-[#F2F7FA] dark:bg-[#162130] border border-[#D6E3EC] dark:border-[#243447] overflow-hidden grid md:grid-cols-12 items-center">
        <div className="md:col-span-7 p-6 sm:p-8 space-y-4">
          <div>
            <p className="text-xs font-semibold text-[#2582A1] dark:text-[#4EA8C7]">Patient Records</p>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#1B365D] dark:text-[#ECF3F8] mt-1">
              Your Patients
            </h1>
            <p className="text-sm text-[#4A607A] dark:text-[#9BB0C7] mt-1">
              Add patient profiles, track medical history, export summaries, and assign specialists.
            </p>
          </div>
          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCSV}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-[#0D1520] border border-[#D6E3EC] dark:border-[#243447] px-4 py-2 text-xs font-semibold hover:border-[#2582A1] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-[#0D1520] border border-[#D6E3EC] dark:border-[#243447] px-4 py-2 text-xs font-semibold hover:border-[#2582A1] transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              Print
            </button>
            <button
              type="button"
              onClick={openCreate}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-full bg-[#2582A1] hover:bg-[#1D6A85] text-white px-5 py-2 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add Patient
            </button>
          </div>
        </div>
        <div className="no-print md:col-span-5 h-44 md:h-full">
          <img
            src="/images/patients-banner.jpg"
            alt="Patient care and clinical records illustration"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Search, Filter Pills & Sort */}
      <div className="no-print rounded-2xl bg-[#F2F7FA] dark:bg-[#162130] border border-[#D6E3EC] dark:border-[#243447] p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="patient-search" className="sr-only">
            Search patients
          </label>
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#5D7A96]" aria-hidden="true" />
          <input
            id="patient-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, or medical history..."
            className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] pl-10 pr-4 py-2 text-base sm:text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {["All", "Male", "Female", "Other"].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGenderFilter(g)}
              className={`min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                genderFilter === g
                  ? "bg-[#1B365D] text-white dark:bg-[#2582A1]"
                  : "bg-white dark:bg-[#0D1520] border border-[#D6E3EC] dark:border-[#243447]"
              }`}
            >
              {g}
            </button>
          ))}

          <label htmlFor="patient-sort" className="sr-only">
            Sort patients
          </label>
          <select
            id="patient-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="min-h-[36px] rounded-full border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3.5 py-1.5 text-xs font-semibold"
          >
            <option value="-created_at">Newest first</option>
            <option value="name">Name (A–Z)</option>
            <option value="-name">Name (Z–A)</option>
            <option value="age">Age (Low–High)</option>
            <option value="-age">Age (High–Low)</option>
          </select>
        </div>
      </div>

      {/* Patient Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D6E3EC] dark:border-[#243447] p-12 text-center space-y-2">
          <p className="font-bold text-lg">No matching patients found</p>
          <p className="text-sm text-[#4A607A] dark:text-[#9BB0C7]">
            Add a new patient record or adjust your search/filter criteria.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="rounded-3xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#162130] p-5 flex flex-col justify-between gap-4 hover:border-[#2582A1] dark:hover:border-[#4EA8C7] transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-extrabold text-[#1B365D] dark:text-[#ECF3F8]">{p.name}</h3>
                    <p className="text-xs text-[#4A607A] dark:text-[#9BB0C7] tabular-nums">
                      {p.age} yrs · {p.gender} · {p.phone}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#F2F7FA] dark:bg-[#0D1520] px-3 py-1 text-xs font-semibold tabular-nums">
                    {p.assigned_doctors_count || 0} doctors
                  </span>
                </div>
                {p.medical_history && (
                  <p className="text-sm text-[#4A607A] dark:text-[#9BB0C7] line-clamp-2">
                    {p.medical_history}
                  </p>
                )}
              </div>

              <div className="no-print flex items-center justify-between pt-3 border-t border-[#D6E3EC] dark:border-[#243447]">
                <button
                  type="button"
                  onClick={() => setAssignPatient(p)}
                  className="min-h-[36px] inline-flex items-center gap-1.5 rounded-full bg-[#F2F7FA] dark:bg-[#0D1520] hover:bg-[#2582A1] hover:text-white px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Stethoscope className="w-3.5 h-3.5" aria-hidden="true" />
                  Manage Doctors
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-[#F2F7FA] dark:hover:bg-[#0D1520] cursor-pointer"
                    aria-label={`Edit ${p.name}`}
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p)}
                    className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 cursor-pointer"
                    aria-label={`Delete ${p.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Patient Modal */}
      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="patient-form-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#162130] border border-[#D6E3EC] dark:border-[#243447] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#D6E3EC] dark:border-[#243447] bg-[#F2F7FA] dark:bg-[#111B29]">
              <h2 id="patient-form-title" className="text-lg font-extrabold text-[#1B365D] dark:text-[#ECF3F8]">
                {editingPatient ? "Edit Patient Record" : "Add New Patient"}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                aria-label="Close patient form"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto">
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="p-name" className="block text-xs font-semibold mb-1">Full Name *</label>
                  <input
                    id="p-name"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3.5 py-2 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="p-age" className="block text-xs font-semibold mb-1">Age *</label>
                  <input
                    id="p-age"
                    required
                    type="number"
                    min="0"
                    max="130"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3.5 py-2 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="p-gender" className="block text-xs font-semibold mb-1">Gender *</label>
                  <select
                    id="p-gender"
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3.5 py-2 text-base sm:text-sm"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="p-phone" className="block text-xs font-semibold mb-1">Phone *</label>
                  <input
                    id="p-phone"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3.5 py-2 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="p-email" className="block text-xs font-semibold mb-1">Email</label>
                  <input
                    id="p-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3.5 py-2 text-base sm:text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="p-address" className="block text-xs font-semibold mb-1">Address</label>
                  <input
                    id="p-address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3.5 py-2 text-base sm:text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="p-history" className="block text-xs font-semibold mb-1">Medical History</label>
                  <textarea
                    id="p-history"
                    rows={3}
                    value={formData.medical_history}
                    onChange={(e) => setFormData({ ...formData, medical_history: e.target.value })}
                    className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3.5 py-2 text-base sm:text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="min-h-[40px] rounded-full border border-[#D6E3EC] dark:border-[#243447] px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[40px] rounded-full bg-[#2582A1] hover:bg-[#1D6A85] text-white px-5 py-2 text-xs font-semibold cursor-pointer"
                >
                  {submitting ? "Saving..." : editingPatient ? "Save Changes" : "Create Patient"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {assignPatient && (
        <PatientAssignmentModal
          patient={assignPatient}
          doctors={doctors}
          onClose={() => setAssignPatient(null)}
          onUpdated={onRefresh}
          addToast={addToast}
        />
      )}
    </div>
  );
}
