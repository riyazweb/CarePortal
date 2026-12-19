import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed top-20 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none"
    >
      {toasts.map((toast) => {
        const isError = toast.type === "error";
        const isInfo = toast.type === "info";
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-md transition-colors ${
              isError
                ? "bg-red-50 border-red-200 text-red-900 dark:bg-red-950 dark:border-red-800 dark:text-red-100"
                : isInfo
                ? "bg-[#F2F7FA] border-[#D6E3EC] text-[#132238] dark:bg-[#162130] dark:border-[#243447] dark:text-[#ECF3F8]"
                : "bg-white border-[#D6E3EC] text-[#132238] dark:bg-[#162130] dark:border-[#243447] dark:text-[#ECF3F8]"
            }`}
          >
            {isError ? (
              <AlertCircle className="w-5 h-5 text-red-700 dark:text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
            ) : isInfo ? (
              <Info className="w-5 h-5 text-[#2582A1] dark:text-[#4EA8C7] shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-[#2582A1] dark:text-[#4EA8C7] shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <p className="text-sm font-medium leading-snug flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="min-w-[28px] min-h-[28px] flex items-center justify-center rounded-full text-[#4A607A] hover:text-[#1B365D] dark:text-[#9BB0C7] dark:hover:text-white cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
