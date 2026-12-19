import { useState } from "react";
import { X, Lock, Mail, User, ArrowRight } from "lucide-react";
import { apiRequest } from "../api/client";

export default function AuthModal({ initialMode = "login", onClose, onSuccess, addToast }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");

    if (mode === "register" && name.trim().length < 2) {
      setFormError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!email.includes("@")) {
      setFormError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setFormError("Password must be at least 8 characters long.");
      return;
    }
    if (mode === "register" && (password.match(/\d/g) || []).length < 3) {
      setFormError("Password must contain at least 3 digits.");
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === "register" ? "/auth/register/" : "/auth/login/";
      const payload =
        mode === "register" ? { name: name.trim(), email: email.trim(), password } : { email: email.trim(), password };
      const data = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
        skipAuth: true,
      });
      addToast(mode === "register" ? "Account created. You are now signed in." : "Signed in to CarePortal.", "success");
      onSuccess({
        user: data.user,
        access: data.access,
        refresh: data.refresh,
      });
    } catch (err) {
      setFormError(err.message);
      addToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#162130] border border-[#D6E3EC] dark:border-[#243447] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#D6E3EC] dark:border-[#243447] bg-[#F2F7FA] dark:bg-[#111B29]">
          <div>
            <p className="text-xs font-semibold text-[#2582A1] dark:text-[#4EA8C7]">
              {mode === "login" ? "Clinician Sign In" : "New Account"}
            </p>
            <h2 id="auth-modal-title" className="text-xl font-extrabold mt-0.5 text-[#1B365D] dark:text-[#ECF3F8]">
              {mode === "login" ? "Sign in to CarePortal" : "Create your CarePortal account"}
            </h2>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              aria-label="Close sign in dialog"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {formError && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 px-3.5 py-2.5 text-sm text-red-800 dark:text-red-200"
            >
              {formError}
            </div>
          )}

          {mode === "register" && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold text-[#4A607A] dark:text-[#9BB0C7] mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3.5 top-3.5 text-[#5D7A96]" aria-hidden="true" />
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dr. Sarah Jenkins"
                  required
                  className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] pl-10 pr-4 py-2.5 text-base sm:text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-[#4A607A] dark:text-[#9BB0C7] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-[#5D7A96]" aria-hidden="true" />
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@hospital.org"
                required
                className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] pl-10 pr-4 py-2.5 text-base sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-semibold text-[#4A607A] dark:text-[#9BB0C7] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-[#5D7A96]" aria-hidden="true" />
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                required
                className="w-full rounded-xl border border-[#D6E3EC] dark:border-[#243447] bg-white dark:bg-[#0D1520] pl-10 pr-4 py-2.5 text-base sm:text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-full bg-[#2582A1] hover:bg-[#1D6A85] disabled:opacity-60 text-white font-semibold py-2.5 px-5 text-sm transition-colors cursor-pointer"
          >
            {loading ? "Authenticating..." : mode === "login" ? "Log in to CarePortal" : "Create CarePortal Account"}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <div className="pt-2 text-center text-sm text-[#4A607A] dark:text-[#9BB0C7]">
            {mode === "login" ? (
              <>
                New to CarePortal?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setFormError("");
                  }}
                  className="font-semibold text-[#2582A1] dark:text-[#4EA8C7] hover:underline cursor-pointer"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setFormError("");
                  }}
                  className="font-semibold text-[#2582A1] dark:text-[#4EA8C7] hover:underline cursor-pointer"
                >
                  Log in
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
