// src/components/layout/Navbar.tsx
import type { NavbarProps } from "@/types/components/layout/layoutTypes";
import { LogOut, ShieldCheck, Radio, Truck } from "lucide-react";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "FM";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0).toUpperCase()}`;
}

export default function Navbar({
  title,
  subtitle = "Pemantauan Siklus Hidup Ban & Telematics IoT Hino Connect",
  isSidebarCollapsed,
  onToggleSidebar,
  actions,
  currentUser,
  onLogout,
  isLoggingOut = false,
}: NavbarProps) {
  const displayName = currentUser?.name || "FMS User";
  const displayRole = currentUser?.roleLabel || currentUser?.role || "Pool";
  const initials = getInitials(displayName);
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md px-8 py-3.5 shadow-2xs">
      <div className="max-w-full mx-auto flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {isSidebarCollapsed && (
            <button
              type="button"
              onClick={onToggleSidebar}
              title="Buka Sidebar"
              className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition">
              <Truck size={16} className="text-red-600" />
            </button>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold text-slate-900 tracking-tight">
                {title}
              </h1>
              <span className="rounded-md bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                PORTAL POOL
              </span>
            </div>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 ml-auto">
          {actions && <div className="flex items-center gap-3">{actions}</div>}

          {actions && <div className="hidden sm:block h-7 w-px bg-slate-200" />}

          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-2.5 py-1.5 text-xs">
            <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
              <Radio size={14} className="text-emerald-600 animate-pulse" />
              <span className="hidden md:inline text-[11px]">Hino</span>
            </div>
            <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-200/60 px-1.5 py-0.5 rounded">
              ONLINE
            </span>
          </div>

          {(currentUser || onLogout) && (
            <div className="hidden sm:block h-7 w-px bg-slate-200" />
          )}

          {(currentUser || onLogout) && (
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 py-1.5">
              {currentUser && (
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-slate-900 text-white flex items-center justify-center text-[11px] font-extrabold shrink-0">
                    {initials}
                  </div>
                  <div className="hidden sm:block leading-tight">
                    <p className="text-xs font-bold text-slate-800 truncate max-w-36">
                      {displayName}
                    </p>
                    <p className="text-[10px] font-semibold text-slate-500 flex items-center gap-1 truncate max-w-40">
                      <ShieldCheck
                        size={10}
                        className="text-emerald-600 shrink-0"
                      />
                      <span className="truncate">{displayRole}</span>
                    </p>
                  </div>
                </div>
              )}

              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  disabled={isLoggingOut}
                  title="Keluar dari akun"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-red-50 hover:text-red-700 hover:border-red-200 disabled:opacity-50 transition-colors">
                  <LogOut size={13} />
                  <span>{isLoggingOut ? "Keluar..." : "Keluar"}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
