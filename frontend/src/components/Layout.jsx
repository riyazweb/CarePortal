import {
  Home,
  Users,
  Stethoscope,
  GitMerge,
  Activity,
  Sun,
  Moon,
  LogOut,
  WifiOff,
  Compass,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "overview", label: "Home", icon: Home },
  { id: "patients", label: "Patients", icon: Users },
  { id: "doctors", label: "Doctors", icon: Stethoscope },
  { id: "mappings", label: "Mappings", icon: GitMerge },
  { id: "ai", label: "Triage", icon: Activity },
];

export default function Layout({
  activeTab,
  onTabChange,
  darkMode,
  onToggleDark,
  onStartTour,
  tourHighlighted = false,
  isOnline,
  user,
  onOpenAuth,
  onLogout,
  children,
}) {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0D1520] text-[#132238] dark:text-[#ECF3F8] transition-colors">
      {/* Top Bar */}
      <header className="no-print sticky top-0 z-40 h-14 sm:h-16 border-b border-[#D6E3EC] dark:border-[#243447] bg-white/95 dark:bg-[#0D1520]/95 backdrop-blur-sm px-3 sm:px-4 lg:px-8 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 shrink-0" data-tour="brand">
          <button
            type="button"
            onClick={() => onTabChange("overview")}
            className="flex items-center gap-2 min-h-[40px] cursor-pointer"
          >
            <img
              src="/images/logo.jpg"
              alt="CarePortal logo"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover border border-[#D6E3EC] dark:border-[#243447]"
            />
            <span className="font-extrabold text-base sm:text-lg tracking-tight text-[#1B365D] dark:text-[#ECF3F8]">
              Care<span className="text-[#2582A1] dark:text-[#4EA8C7]">Portal</span>
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5" data-tour="auth-controls">
          <button
            type="button"
            onClick={onStartTour}
            aria-label="Quick Tour"
            className={`inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-[40px] text-xs font-semibold px-2.5 sm:px-3.5 py-2 rounded-full border transition-colors cursor-pointer ${
              tourHighlighted
                ? "bg-[#2582A1] text-white border-[#2582A1] ring-4 ring-[#2582A1]/30 animate-pulse"
                : "text-[#2582A1] dark:text-[#4EA8C7] hover:bg-[#F2F7FA] dark:hover:bg-[#162130] border-[#D6E3EC] dark:border-[#243447]"
            }`}
          >
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Quick Tour</span>
          </button>

          <button
            type="button"
            onClick={onToggleDark}
            className="inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-[40px] text-xs font-semibold text-[#1B365D] dark:text-[#ECF3F8] hover:bg-[#F2F7FA] dark:hover:bg-[#162130] px-2.5 sm:px-3.5 py-2 rounded-full border border-transparent hover:border-[#D6E3EC] dark:hover:border-[#243447] transition-colors cursor-pointer"
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-[#4EA8C7]" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 text-[#1B365D]" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">Appearance</span>
          </button>

          {user ? (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="hidden md:flex items-center gap-2 rounded-full bg-[#F2F7FA] dark:bg-[#162130] border border-[#D6E3EC] dark:border-[#243447] pl-2 pr-3.5 py-1.5">
                <div className="w-6 h-6 rounded-full bg-[#1B365D] text-white text-xs font-bold flex items-center justify-center">
                  {user.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <span className="text-xs font-semibold truncate max-w-[140px]">{user.name}</span>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-[40px] rounded-full bg-[#2582A1] hover:bg-[#1D6A85] text-white text-xs font-semibold px-3 sm:px-4 py-2 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden xs:inline sm:inline">Log out</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth("login")}
              className="min-h-[38px] sm:min-h-[40px] rounded-full bg-[#2582A1] hover:bg-[#1D6A85] text-white text-xs font-semibold px-4 sm:px-5 py-2 transition-colors cursor-pointer"
            >
              Log in
            </button>
          )}
        </div>
      </header>

      {!isOnline && (
        <div
          role="alert"
          className="no-print bg-amber-50 dark:bg-amber-950 border-b border-amber-200 dark:border-amber-800 px-4 py-2.5 text-xs font-semibold text-amber-900 dark:text-amber-100 flex items-center justify-center gap-2"
        >
          <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>You appear to be offline. Changes cannot be saved until your connection returns.</span>
        </div>
      )}

      <div className="flex flex-1">
        {/* Left Icon Rail (Desktop) */}
        <aside
          aria-label="Primary sections"
          className="no-print hidden md:flex flex-col items-center w-20 shrink-0 border-r border-[#D6E3EC] dark:border-[#243447] py-5 gap-2.5 bg-white dark:bg-[#0D1520]"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                aria-current={active ? "page" : undefined}
                className={`w-16 min-h-[52px] py-2 rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  active
                    ? "bg-[#F2F7FA] dark:bg-[#162130] text-[#1B365D] dark:text-[#4EA8C7] font-bold"
                    : "text-[#4A607A] dark:text-[#9BB0C7] hover:bg-[#F2F7FA]/70 dark:hover:bg-[#162130]/70"
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? "text-[#2582A1] dark:text-[#4EA8C7]" : ""}`} aria-hidden="true" />
                <span className="text-[11px] leading-none">{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Secondary Horizontal Sub-Nav (Desktop & Tablet) */}
          <nav
            data-tour="nav-tabs"
            aria-label="Section tabs"
            className="no-print hidden md:flex border-b border-[#D6E3EC] dark:border-[#243447] px-4 lg:px-10 py-2.5 items-center gap-2 overflow-x-auto bg-white dark:bg-[#0D1520]"
          >
            <span className="font-bold text-sm mr-3 shrink-0 text-[#1B365D] dark:text-[#ECF3F8]">
              Clinic Hub
            </span>
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`min-h-[36px] px-4 py-1.5 rounded-full text-sm transition-colors shrink-0 cursor-pointer ${
                    active
                      ? "bg-[#1B365D] text-white dark:bg-[#2582A1] font-semibold"
                      : "text-[#4A607A] dark:text-[#9BB0C7] hover:bg-[#F2F7FA] dark:hover:bg-[#162130]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <main className="flex-1 px-4 lg:px-10 py-6 sm:py-8 pb-24 md:pb-8 max-w-6xl w-full mx-auto">{children}</main>

          {/* Footer */}
          <footer className="no-print mt-12 mb-16 md:mb-0 border-t border-[#D6E3EC] dark:border-[#243447] bg-[#F2F7FA] dark:bg-[#111B29] px-4 lg:px-10 py-10">
            <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8 text-xs text-[#4A607A] dark:text-[#9BB0C7]">
              <div>
                <p className="font-extrabold text-sm text-[#1B365D] dark:text-[#ECF3F8] mb-2">
                  Care<span className="text-[#2582A1] dark:text-[#4EA8C7]">Portal</span>
                </p>
                <p className="leading-relaxed">
                  Patient records, specialist roster, and care-team coordination in one clinical workspace.
                </p>
              </div>
              <div>
                <p className="font-bold text-[#1B365D] dark:text-[#ECF3F8] mb-2">Records</p>
                <ul className="space-y-1.5">
                  <li>
                    <button type="button" onClick={() => onTabChange("patients")} className="hover:underline cursor-pointer">
                      Patient Directory
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onTabChange("doctors")} className="hover:underline cursor-pointer">
                      Doctor Roster
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onTabChange("mappings")} className="hover:underline cursor-pointer">
                      Care Mappings
                    </button>
                  </li>
                </ul>
              </div>
              <div>
                <p className="font-bold text-[#1B365D] dark:text-[#ECF3F8] mb-2">Clinical Tools</p>
                <ul className="space-y-1.5">
                  <li>
                    <button type="button" onClick={() => onTabChange("ai")} className="hover:underline cursor-pointer">
                      Triage Assistant
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={onToggleDark} className="hover:underline cursor-pointer">
                      Toggle Appearance
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#D6E3EC] dark:border-[#243447] bg-white/95 dark:bg-[#0D1520]/95 backdrop-blur-sm px-2 py-1.5 grid grid-cols-5 gap-1"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              aria-current={active ? "page" : undefined}
              className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                active
                  ? "bg-[#F2F7FA] dark:bg-[#162130] text-[#2582A1] dark:text-[#4EA8C7] font-bold"
                  : "text-[#4A607A] dark:text-[#9BB0C7]"
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span className="text-[10px] leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
