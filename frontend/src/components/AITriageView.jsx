import { useEffect, useRef, useState } from "react";
import { Bot, Send, RotateCcw, Plus, Stethoscope, UserPlus, Activity } from "lucide-react";
import { apiRequest } from "../api/client";
import DoctorPicker from "./DoctorPicker";

function InlineAssignWidget({ patients, doctors, recommendedIds = [], initialPatientId = "", onDone, addToast }) {
  const [patientId, setPatientId] = useState(initialPatientId || (patients[0]?.id ? String(patients[0].id) : ""));
  const [doctorId, setDoctorId] = useState(recommendedIds[0] ? String(recommendedIds[0]) : "");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleAssign(e) {
    e.preventDefault();
    if (!patientId || !doctorId) {
      addToast("Select both a patient and a doctor.", "error");
      return;
    }
    setSaving(true);
    try {
      await apiRequest("/mappings/", {
        method: "POST",
        body: JSON.stringify({
          patient: Number(patientId),
          doctor: Number(doctorId),
          notes: notes.trim(),
        }),
      });
      setSaved(true);
      addToast("Doctor assigned to patient.", "success");
      await onDone();
    } catch (err) {
      addToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  if (saved) {
    const pName = patients.find((p) => p.id === Number(patientId))?.name || "Patient";
    const dName = doctors.find((d) => d.id === Number(doctorId))?.name || "Doctor";
    return (
      <div className="mt-3 rounded-2xl bg-[#2582A1]/10 border border-[#2582A1]/30 px-4 py-3 text-xs font-semibold text-[#1B365D] dark:text-[#ECF3F8]">
        Assigned Dr. {dName} to {pName}.
      </div>
    );
  }

  return (
    <form onSubmit={handleAssign} className="mt-3 rounded-2xl bg-white dark:bg-[#162130] border border-[#D6E3EC] dark:border-[#243447] p-4 space-y-3">
      <div>
        <label htmlFor="chat-assign-patient" className="block text-xs font-semibold text-[#4A607A] dark:text-[#9BB0C7] mb-1">
          1. Select Patient
        </label>
        <select
          id="chat-assign-patient"
          value={patientId}
          onChange={(e) => setPatientId(e.target.value)}
          className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-[#F2F7FA]/50 dark:bg-[#0D1520] px-3 py-2 text-sm"
        >
          <option value="">Choose a patient...</option>
          {patients.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.age}y, {p.gender})
            </option>
          ))}
        </select>
      </div>

      <div>
        <span className="block text-xs font-semibold text-[#4A607A] dark:text-[#9BB0C7] mb-1.5">
          2. Search &amp; Select Doctor
        </span>
        <DoctorPicker
          doctors={doctors}
          selectedDoctorId={doctorId}
          onSelect={(doc) => setDoctorId(String(doc.id))}
          recommendedIds={recommendedIds}
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-2 pt-1">
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Care notes (optional)"
          aria-label="Care notes"
          className="flex-1 rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-[#F2F7FA]/50 dark:bg-[#0D1520] px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={saving || !patientId || !doctorId}
          className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-full bg-[#2582A1] hover:bg-[#1D6A85] disabled:opacity-50 text-white text-xs font-semibold px-5 py-2 transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          {saving ? "Assigning..." : "Confirm Assignment"}
        </button>
      </div>
    </form>
  );
}

function InlinePatientFormWidget({ onDone, addToast }) {
  const [form, setForm] = useState({ name: "", age: "", gender: "Male", phone: "", medical_history: "" });
  const [saving, setSaving] = useState(false);
  const [savedName, setSavedName] = useState("");

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await apiRequest("/patients/", {
        method: "POST",
        body: JSON.stringify({ ...form, age: Number(form.age) }),
      });
      setSavedName(created.name);
      addToast(`Patient ${created.name} created.`, "success");
      await onDone();
    } catch (err) {
      addToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  if (savedName) {
    return (
      <div className="mt-3 rounded-2xl bg-[#2582A1]/10 border border-[#2582A1]/30 px-4 py-3 text-xs font-semibold text-[#1B365D] dark:text-[#ECF3F8]">
        Created patient record for {savedName}.
      </div>
    );
  }

  return (
    <form onSubmit={handleCreate} className="mt-3 rounded-2xl bg-white dark:bg-[#162130] border border-[#D6E3EC] dark:border-[#243447] p-4 space-y-3">
      <div className="grid sm:grid-cols-2 gap-2.5">
        <input
          required
          placeholder="Full Name *"
          aria-label="Patient full name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="sm:col-span-2 rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-[#F2F7FA]/50 dark:bg-[#0D1520] px-3 py-2 text-sm"
        />
        <input
          required
          type="number"
          min="0"
          max="130"
          placeholder="Age *"
          aria-label="Patient age"
          value={form.age}
          onChange={(e) => setForm({ ...form, age: e.target.value })}
          className="rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-[#F2F7FA]/50 dark:bg-[#0D1520] px-3 py-2 text-sm"
        />
        <select
          aria-label="Patient gender"
          value={form.gender}
          onChange={(e) => setForm({ ...form, gender: e.target.value })}
          className="rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-[#F2F7FA]/50 dark:bg-[#0D1520] px-3 py-2 text-sm"
        >
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
        <input
          required
          placeholder="Phone *"
          aria-label="Patient phone"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          className="sm:col-span-2 rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-[#F2F7FA]/50 dark:bg-[#0D1520] px-3 py-2 text-sm"
        />
        <input
          placeholder="Medical history (optional)"
          aria-label="Medical history"
          value={form.medical_history}
          onChange={(e) => setForm({ ...form, medical_history: e.target.value })}
          className="sm:col-span-2 rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-[#F2F7FA]/50 dark:bg-[#0D1520] px-3 py-2 text-sm"
        />
      </div>
      <button
        type="submit"
        disabled={saving}
        className="min-h-[40px] rounded-full bg-[#2582A1] hover:bg-[#1D6A85] text-white text-xs font-semibold px-5 py-2 transition-colors cursor-pointer"
      >
        {saving ? "Saving..." : "Save Patient"}
      </button>
    </form>
  );
}

const INITIAL_MESSAGE = {
  id: "welcome",
  role: "assistant",
  text: "Hi, I'm Bytes ai — your CarePortal AI assistant. Ask any question, describe symptoms for specialist recommendations, or pick a quick action below to open an interactive form.",
  followUps: ["Find & assign a doctor", "Add a new patient", "Check chest pain symptoms", "Summarize my clinic"],
};

export default function AITriageView({ patients, doctors, onRefresh, addToast }) {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  async function sendPrompt(text) {
    const clean = text.trim();
    if (!clean) return;

    const userMsg = { id: Date.now() + "-u", role: "user", text: clean };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    const lower = clean.toLowerCase();

    // Interactive form triggers
    if (lower.includes("add a new patient") || lower === "add patient" || lower.includes("create patient form")) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + "-a",
          role: "assistant",
          text: "Sure — fill in the patient details below and click Save Patient:",
          widget: "create_patient",
        },
      ]);
      return;
    }

    if (
      lower.includes("find & assign") ||
      lower.includes("assign a doctor") ||
      lower.includes("select doctor") ||
      lower.includes("book doctor")
    ) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + "-a",
          role: "assistant",
          text: "Let's pair a patient with a specialist. Search by name, specialty, or hospital below (Bangalore is selected by default):",
          widget: "assign_doctor",
          recommendedIds: doctors.slice(0, 3).map((d) => d.id),
        },
      ]);
      return;
    }

    // Symptom / triage queries -> /api/ai/recommend/
    const symptomHints = ["pain", "symptom", "triage", "fever", "migraine", "cough", "rash", "chest", "dizzy", "headache"];
    if (symptomHints.some((kw) => lower.includes(kw))) {
      setThinking(true);
      try {
        const res = await apiRequest("/ai/recommend/", {
          method: "POST",
          body: JSON.stringify({ symptoms: clean }),
        });
        const recIds = (res.recommended_doctors || []).map((d) => d.id);
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + "-a",
            role: "assistant",
            text: `${res.summary}\n\nRecommended specialties: ${(res.recommended_specialties || []).join(", ")}. You can assign a recommended specialist directly below:`,
            widget: "assign_doctor",
            recommendedIds: recIds,
          },
        ]);
      } catch (err) {
        addToast(err.message, "error");
      } finally {
        setThinking(false);
      }
      return;
    }

    // General / database-wide Gemini 3.8 Flash query -> /api/ai/search/
    setThinking(true);
    try {
      const res = await apiRequest("/ai/search/", {
        method: "POST",
        body: JSON.stringify({ query: clean }),
      });
      const recIds = (res.doctors || []).map((d) => d.id);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + "-a",
          role: "assistant",
          text: res.summary,
          widget: recIds.length > 0 ? "assign_doctor" : null,
          recommendedIds: recIds,
          followUps: res.follow_up_prompts || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + "-a", role: "assistant", text: `Could not process request: ${err.message}` },
      ]);
    } finally {
      setThinking(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendPrompt(input);
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100dvh-10.5rem)] md:h-[calc(100vh-14rem)] min-h-[420px] rounded-2xl sm:rounded-3xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#162130] overflow-hidden">
      {/* Chat Header */}
      <div className="px-5 py-3.5 border-b border-[#D6E3EC] dark:border-[#243447] bg-[#F2F7FA] dark:bg-[#111B29] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#1B365D] dark:bg-[#2582A1] text-white flex items-center justify-center">
            <Bot className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-sm font-extrabold text-[#1B365D] dark:text-[#ECF3F8]">
              CarePortal Clinical Assistant
            </h1>
            <p className="text-[11px] text-[#4A607A] dark:text-[#9BB0C7]">
              Interactive triage, doctor search &amp; care forms
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMessages([INITIAL_MESSAGE])}
          className="min-h-[34px] inline-flex items-center gap-1.5 rounded-full border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] px-3 py-1 text-xs font-semibold hover:border-[#2582A1] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          New Chat
        </button>
      </div>

      {/* Scrollable Chat Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div key={msg.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[90%] sm:max-w-[82%] rounded-3xl px-4 py-3.5 text-sm leading-relaxed ${
                  isUser
                    ? "bg-[#1B365D] dark:bg-[#2582A1] text-white"
                    : "bg-[#F2F7FA] dark:bg-[#0D1520] text-[#132238] dark:text-[#ECF3F8]"
                }`}
              >
                <p className="whitespace-pre-line">{msg.text}</p>

                {msg.widget === "assign_doctor" && (
                  <InlineAssignWidget
                    patients={patients}
                    doctors={doctors}
                    recommendedIds={msg.recommendedIds || []}
                    onDone={onRefresh}
                    addToast={addToast}
                  />
                )}

                {msg.widget === "create_patient" && (
                  <InlinePatientFormWidget onDone={onRefresh} addToast={addToast} />
                )}

                {Array.isArray(msg.followUps) && msg.followUps.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {msg.followUps.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendPrompt(q)}
                        className="rounded-full bg-white dark:bg-[#162130] border border-[#D6E3EC] dark:border-[#243447] hover:border-[#2582A1] px-3 py-1 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {thinking && (
          <div className="flex justify-start">
            <div className="rounded-3xl bg-[#F2F7FA] dark:bg-[#0D1520] px-4 py-3 text-xs font-semibold text-[#4A607A] dark:text-[#9BB0C7] animate-pulse">
              Bytes ai is thinking...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Bottom Sticky ChatGPT-style Composer */}
      <div className="p-4 border-t border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#162130] space-y-2.5">
        <div className="flex flex-wrap gap-2">
          {[
            { label: "Find & assign doctor", icon: Stethoscope, prompt: "Find & assign a doctor" },
            { label: "Add patient form", icon: UserPlus, prompt: "Add a new patient" },
            { label: "Check symptoms", icon: Activity, prompt: "Check chest pain symptoms" },
          ].map((chip) => {
            const Icon = chip.icon;
            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => sendPrompt(chip.prompt)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F7FA] dark:bg-[#0D1520] border border-[#D6E3EC] dark:border-[#243447] hover:border-[#2582A1] px-3 py-1 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Icon className="w-3 h-3 text-[#2582A1]" aria-hidden="true" />
                {chip.label}
              </button>
            );
          })}
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-full bg-[#F2F7FA] dark:bg-[#0D1520] border border-[#D6E3EC] dark:border-[#243447] focus-within:border-[#2582A1] focus-within:ring-2 focus-within:ring-[#2582A1]/30 p-1.5 pl-4 flex items-center gap-2"
        >
          <label htmlFor="chatgpt-input" className="sr-only">
            Message Bytes ai
          </label>
          <input
            id="chatgpt-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a clinical question, describe symptoms, or request a form"
            className="flex-1 bg-transparent text-base sm:text-sm py-2 focus:outline-none!"
          />
          <button
            type="submit"
            disabled={thinking || !input.trim()}
            className="min-w-[40px] min-h-[40px] rounded-full bg-[#2582A1] hover:bg-[#1D6A85] disabled:opacity-50 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
