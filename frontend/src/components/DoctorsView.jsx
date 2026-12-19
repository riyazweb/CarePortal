import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Edit3, Trash2, Stethoscope, X, MapPin, Building2 } from "lucide-react";
import { apiRequest } from "../api/client";

const EMPTY_DOCTOR = {
  name: "",
  specialization: "",
  email: "",
  phone: "",
  experience_years: "5",
  city: "Bangalore",
  location: "",
  hospital: "",
  fees: "600",
  bio: "",
};

export default function DoctorsView({
  doctors,
  initialSearch = "",
  onClearInitialSearch,
  onRefresh,
  addToast,
}) {
  const [search, setSearch] = useState(initialSearch);
  const [cityFilter, setCityFilter] = useState("Bangalore");
  const [specialtyFilter, setSpecialtyFilter] = useState("All");
  const [sortBy, setSortBy] = useState("-experience_years");
  const [visibleCount, setVisibleCount] = useState(24);
  const [formOpen, setFormOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [formData, setFormData] = useState(EMPTY_DOCTOR);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialSearch) {
      setSearch(initialSearch);
      setCityFilter("All");
      onClearInitialSearch?.();
    }
  }, [initialSearch, onClearInitialSearch]);

  useEffect(() => {
    setVisibleCount(24);
  }, [search, cityFilter, specialtyFilter, sortBy]);

  const cities = useMemo(() => {
    const raw = Array.from(new Set(doctors.map((d) => d.city).filter(Boolean))).sort();
    const withoutBangalore = raw.filter((c) => c.toLowerCase() !== "bangalore");
    return ["Bangalore", "All", ...withoutBangalore];
  }, [doctors]);

  const specializations = useMemo(() => {
    const pool =
      cityFilter === "All"
        ? doctors
        : doctors.filter((d) => (d.city || "").toLowerCase() === cityFilter.toLowerCase());
    return ["All", ...Array.from(new Set(pool.map((d) => d.specialization))).sort()];
  }, [doctors, cityFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = doctors.filter((d) => {
      const matchesCity =
        cityFilter === "All" || (d.city || "").toLowerCase() === cityFilter.toLowerCase();
      const matchesSpec = specialtyFilter === "All" || d.specialization === specialtyFilter;
      const matchesQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.specialization.toLowerCase().includes(q) ||
        (d.hospital || "").toLowerCase().includes(q) ||
        (d.location || "").toLowerCase().includes(q) ||
        (d.city || "").toLowerCase().includes(q) ||
        d.email.toLowerCase().includes(q);
      return matchesCity && matchesSpec && matchesQuery;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "-experience_years") return b.experience_years - a.experience_years;
      if (sortBy === "fees") return Number(a.fees || 0) - Number(b.fees || 0);
      if (sortBy === "-fees") return Number(b.fees || 0) - Number(a.fees || 0);
      return new Date(b.created_at) - new Date(a.created_at);
    });
    return list;
  }, [doctors, search, cityFilter, specialtyFilter, sortBy]);

  const visibleDoctors = filtered.slice(0, visibleCount);

  function openCreate() {
    setEditingDoctor(null);
    setFormData({ ...EMPTY_DOCTOR, city: cityFilter === "All" ? "Bangalore" : cityFilter });
    setFormOpen(true);
  }

  function openEdit(doc) {
    setEditingDoctor(doc);
    setFormData({
      name: doc.name,
      specialization: doc.specialization,
      email: doc.email,
      phone: doc.phone || "",
      experience_years: String(doc.experience_years),
      city: doc.city || "Bangalore",
      location: doc.location || "",
      hospital: doc.hospital || "",
      fees: String(doc.fees || 0),
      bio: doc.bio || "",
    });
    setFormOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    const payload = {
      ...formData,
      experience_years: Number(formData.experience_years || 0),
      fees: Number(formData.fees || 0),
    };
    try {
      if (editingDoctor) {
        await apiRequest(`/doctors/${editingDoctor.id}/`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        addToast("Doctor profile updated.", "success");
      } else {
        await apiRequest("/doctors/", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        addToast("New doctor added to roster.", "success");
      }
      setFormOpen(false);
      await onRefresh();
    } catch (err) {
      addToast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(doc) {
    if (!window.confirm(`Remove Dr. ${doc.name} from the roster?`)) return;
    try {
      await apiRequest(`/doctors/${doc.id}/`, { method: "DELETE" });
      addToast("Doctor removed.", "info");
      await onRefresh();
    } catch (err) {
      addToast(err.message, "error");
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-[#F2F7FA] dark:bg-[#162130] border border-[#D6E3EC] dark:border-[#243447] overflow-hidden grid md:grid-cols-12 items-center">
        <div className="md:col-span-7 p-6 sm:p-8 space-y-4">
          <div>
            <p className="text-xs font-semibold text-[#2582A1] dark:text-[#4EA8C7]">Medical Roster</p>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#1B365D] dark:text-[#ECF3F8] mt-1">
              Doctors &amp; Specialists
            </h1>
            <p className="text-sm text-[#4A607A] dark:text-[#9BB0C7] mt-1 tabular-nums">
              Showing <strong>{filtered.length}</strong> specialists
              {cityFilter !== "All" ? ` in ${cityFilter}` : " across all cities"}.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-full bg-[#2582A1] hover:bg-[#1D6A85] text-white px-5 py-2 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add Doctor
          </button>
        </div>
        <div className="md:col-span-5 h-44 md:h-full">
          <img
            src="/images/doctors-banner.jpg"
            alt="Medical specialists and doctors illustration"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Search, Location Filter Buttons, Specialization Pills & Sort */}
      <div className="rounded-2xl bg-[#F2F7FA] dark:bg-[#162130] border border-[#D6E3EC] dark:border-[#243447] p-4 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="doctor-search" className="sr-only">
              Search doctors
            </label>
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#5D7A96]" aria-hidden="true" />
            <input
              id="doctor-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by doctor, hospital, area, or specialty..."
              className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] pl-10 pr-4 py-2 text-base sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="doctor-sort" className="sr-only">
              Sort doctors
            </label>
            <select
              id="doctor-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="min-h-[38px] rounded-full border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-4 py-2 text-xs font-semibold"
            >
              <option value="-experience_years">Most Experienced</option>
              <option value="fees">Fee (Low–High)</option>
              <option value="-fees">Fee (High–Low)</option>
              <option value="name">Name (A–Z)</option>
              <option value="-created_at">Newest added</option>
            </select>
          </div>
        </div>

        {/* Location Filter Buttons (Default: Bangalore) */}
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B365D] dark:text-[#ECF3F8]">
            <MapPin className="w-3.5 h-3.5 text-[#2582A1] dark:text-[#4EA8C7]" aria-hidden="true" />
            Location
          </span>
          <div className="flex flex-wrap gap-2">
            {cities.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => {
                  setCityFilter(city);
                  setSpecialtyFilter("All");
                }}
                className={`min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  cityFilter === city
                    ? "bg-[#1B365D] text-white dark:bg-[#2582A1]"
                    : "bg-white dark:bg-[#0D1520] border border-[#D6E3EC] dark:border-[#243447] hover:border-[#2582A1]"
                }`}
              >
                {city === "All" ? "All Cities" : city}
              </button>
            ))}
          </div>
        </div>

        {/* Specialization Filter Pills */}
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B365D] dark:text-[#ECF3F8]">
            <Stethoscope className="w-3.5 h-3.5 text-[#2582A1] dark:text-[#4EA8C7]" aria-hidden="true" />
            Specialization
          </span>
          <div className="flex flex-wrap gap-2">
            {specializations.slice(0, 14).map((spec) => (
              <button
                key={spec}
                type="button"
                onClick={() => setSpecialtyFilter(spec)}
                className={`min-h-[34px] rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  specialtyFilter === spec
                    ? "bg-[#2582A1] text-white"
                    : "bg-white dark:bg-[#0D1520] border border-[#D6E3EC] dark:border-[#243447] hover:border-[#2582A1]"
                }`}
              >
                {spec}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Doctors Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D6E3EC] dark:border-[#243447] p-12 text-center space-y-2">
          <p className="font-bold text-lg">No doctors found</p>
          <p className="text-sm text-[#4A607A] dark:text-[#9BB0C7]">
            Add a specialist or switch location/specialization filters.
          </p>
        </div>
      ) : (
        <>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleDoctors.map((doc) => (
              <div
                key={doc.id}
                className="rounded-3xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#162130] p-5 flex flex-col justify-between gap-4 hover:border-[#2582A1] dark:hover:border-[#4EA8C7] transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2582A1] dark:text-[#4EA8C7]">
                      <Stethoscope className="w-4 h-4 shrink-0" aria-hidden="true" />
                      {doc.specialization}
                    </span>
                    <span className="rounded-full bg-[#F2F7FA] dark:bg-[#0D1520] px-3 py-1 text-xs font-semibold tabular-nums shrink-0">
                      {doc.experience_years} yrs exp
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-extrabold text-[#1B365D] dark:text-[#ECF3F8]">
                      Dr. {doc.name}
                    </h3>
                    {doc.hospital && (
                      <p className="text-xs font-semibold text-[#132238] dark:text-[#ECF3F8] mt-1 flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-[#2582A1] shrink-0" aria-hidden="true" />
                        <span className="truncate">{doc.hospital}</span>
                      </p>
                    )}
                    {(doc.location || doc.city) && (
                      <p className="text-xs text-[#4A607A] dark:text-[#9BB0C7] mt-0.5 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#5D7A96] shrink-0" aria-hidden="true" />
                        <span className="truncate">{doc.location || doc.city}</span>
                      </p>
                    )}
                  </div>

                  {Number(doc.fees) > 0 && (
                    <p className="text-sm font-extrabold text-[#1B365D] dark:text-[#4EA8C7] tabular-nums">
                      ₹{Number(doc.fees).toFixed(0)}{" "}
                      <span className="text-xs font-normal text-[#4A607A] dark:text-[#9BB0C7]">
                        consultation fee
                      </span>
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#D6E3EC] dark:border-[#243447]">
                  <span className="text-xs font-semibold text-[#4A607A] dark:text-[#9BB0C7] tabular-nums">
                    {doc.assigned_patients_count || 0} assigned patients
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(doc)}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-[#F2F7FA] dark:hover:bg-[#0D1520] cursor-pointer"
                      aria-label={`Edit Dr. ${doc.name}`}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(doc)}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 cursor-pointer"
                      aria-label={`Delete Dr. ${doc.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filtered.length > visibleCount && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + 24)}
                className="min-h-[42px] rounded-full border border-[#1B365D] dark:border-[#4EA8C7] text-[#1B365D] dark:text-[#4EA8C7] hover:bg-[#1B365D] hover:text-white dark:hover:bg-[#2582A1] dark:hover:text-white px-6 py-2 text-xs font-semibold transition-colors cursor-pointer tabular-nums"
              >
                Load more doctors ({filtered.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      )}

      {/* Create / Edit Doctor Modal */}
      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="doctor-form-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#162130] border border-[#D6E3EC] dark:border-[#243447] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#D6E3EC] dark:border-[#243447] bg-[#F2F7FA] dark:bg-[#111B29]">
              <h2 id="doctor-form-title" className="text-lg font-extrabold text-[#1B365D] dark:text-[#ECF3F8]">
                {editingDoctor ? "Edit Doctor Profile" : "Add New Doctor"}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                aria-label="Close doctor form"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="d-name" className="block text-xs font-semibold mb-1">Full Name *</label>
                  <input
                    id="d-name"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Elena Vance"
                    className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3.5 py-2 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="d-spec" className="block text-xs font-semibold mb-1">Specialization *</label>
                  <input
                    id="d-spec"
                    required
                    value={formData.specialization}
                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                    placeholder="Cardiology"
                    className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3.5 py-2 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="d-email" className="block text-xs font-semibold mb-1">Email *</label>
                  <input
                    id="d-email"
                    required
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3.5 py-2 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="d-phone" className="block text-xs font-semibold mb-1">Phone</label>
                  <input
                    id="d-phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3.5 py-2 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="d-city" className="block text-xs font-semibold mb-1">City</label>
                  <input
                    id="d-city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="Bangalore"
                    className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3.5 py-2 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="d-hospital" className="block text-xs font-semibold mb-1">Hospital / Clinic</label>
                  <input
                    id="d-hospital"
                    value={formData.hospital}
                    onChange={(e) => setFormData({ ...formData, hospital: e.target.value })}
                    placeholder="Apollo Hospitals"
                    className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3.5 py-2 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="d-location" className="block text-xs font-semibold mb-1">Area / Location</label>
                  <input
                    id="d-location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Indiranagar, Bangalore"
                    className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3.5 py-2 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="d-fees" className="block text-xs font-semibold mb-1">Consultation Fee (₹)</label>
                  <input
                    id="d-fees"
                    type="number"
                    min="0"
                    value={formData.fees}
                    onChange={(e) => setFormData({ ...formData, fees: e.target.value })}
                    className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3.5 py-2 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="d-exp" className="block text-xs font-semibold mb-1">Experience (Years)</label>
                  <input
                    id="d-exp"
                    type="number"
                    min="0"
                    max="80"
                    value={formData.experience_years}
                    onChange={(e) => setFormData({ ...formData, experience_years: e.target.value })}
                    className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3.5 py-2 text-base sm:text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="d-bio" className="block text-xs font-semibold mb-1">Short Bio</label>
                  <textarea
                    id="d-bio"
                    rows={2}
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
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
                  {submitting ? "Saving..." : editingDoctor ? "Save Changes" : "Add Doctor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
