// src/views/LoginView.tsx
import { useState, type SubmitEvent } from "react";
import {
  AlertCircle,
  ClipboardCheck,
  Disc,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  Link2,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { Badge, Button, FormInput } from "@/components/common";
import { useLoginMutation } from "@/hooks/mutations";
import { useAuth, useLoginCooldown } from "@/hooks/auth";
import { mapApiFieldErrors } from "@/lib/api-client";
import { formatCountdown } from "@/utils/auth/formatCountdown";

interface LoginViewProps {
  onLoginSuccess?: (userName: string, roleLabel: string) => void;
}

const DEMO_ACCOUNTS: { email: string; label: string }[] = [
  { email: "agus.supriyadi@fms.local", label: "Kepala Mekanik" },
  { email: "eko.wahyudi@fms.local", label: "Surveyor" },
  { email: "dewi.lestari@fms.local", label: "Admin Gudang" },
  { email: "rudi.hermawan@fms.local", label: "Finance" },
  { email: "viewer@fms.local", label: "Manajemen" },
];

const APP_HIGHLIGHTS = [
  {
    icon: Disc,
    title: "Digital Twin Armada & ATMS",
    description:
      "Pantau kondisi fisik tapak, batasan vulkanisir gandar steer (R0/R1), masa kedaluwarsa, hingga pelacakan tambalan ban real-time.",
  },
  {
    icon: Link2,
    title: "Drop & Hook Sasis Mandiri",
    description:
      "Aset ban trailer mengikuti sasisnya dengan kalkulasi KM virtual lintas tractor head dan sinkronisasi odometer IoT.",
  },
  {
    icon: ClipboardCheck,
    title: "Audit Bulanan 2-in-1 & BAP Digital",
    description:
      "Penjadwalan audit 30 hari terpadu antara inspeksi ban dan Form Walkaround Surveyor 64 item lengkap dengan bukti foto.",
  },
];

export default function LoginView({ onLoginSuccess }: LoginViewProps) {
  const { setAuthSession } = useAuth();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const { isLocked, remaining, startCooldown } = useLoginCooldown();

  const loginMutation = useLoginMutation({
    onSuccess: (response) => {
      setAuthSession(response);
      if (onLoginSuccess) {
        onLoginSuccess(response.user.name, response.user.role);
      }
    },
    onError: (err) => {
      if (err.status === 429) {
        startCooldown(err.retryAfterSeconds);
        setFormError(null);
        return;
      }
      setFormError(err.message);
      setFieldErrors(mapApiFieldErrors(err));
    },
  });

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLocked) {
      return;
    }
    setFormError(null);
    setFieldErrors({});
    loginMutation.mutate({
      email: email.trim().toLowerCase(),
      password,
    });
  };

  const displayedError = isLocked
    ? `Terlalu banyak percobaan login. Coba lagi dalam ${formatCountdown(remaining)}`
    : formError;

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 animate-in fade-in duration-200">
      {/* Grid 1 (Kiri Full-Height): Keterangan Aplikasi & Identitas Perusahaan */}
      <section className="lg:col-span-7 bg-slate-900 text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between relative overflow-hidden">
        {/* Dekorasi Latar Halus */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-red-600/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-blue-600/15 blur-3xl"
        />

        <div className="relative z-10 max-w-2xl space-y-8 my-auto py-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-white p-2 shadow-lg flex items-center justify-center shrink-0">
              <img
                src="/armadaLogo.png"
                alt="Logo PT Armada Lintas Nusantara"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xl font-black tracking-tight text-white">
                  Fleet Maintenance System
                </span>
                <Badge variant="danger">PORTAL POOL</Badge>
              </div>
              <p className="text-xs text-slate-300 mt-0.5 font-medium">
                PT Armada Lintas Nusantara • Integrated Fleet &amp; Tire
                Lifecycle Platform
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl xl:text-4xl font-black tracking-tight leading-tight text-white">
              Kontrol Kelaikan Armada &amp; Siklus Hidup Ban dalam Satu Platform
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
              Sistem operasional bengkel pool untuk memantau kesiapan jalan truk
              (Fit to Dispatch), manajemen sasis trailer, hingga pencegahan ban
              kritis berbasis SOP keselamatan.
            </p>
          </div>

          <div className="space-y-3.5 pt-2">
            {APP_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xs p-4">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-red-600 text-white shrink-0 shadow-xs">
                    <Icon size={18} />
                  </div>
                  <div className="space-y-0.5">
                    <h2 className="text-sm font-extrabold text-white">
                      {item.title}
                    </h2>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 mt-8 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400">
            <ShieldCheck size={15} />
            Autentikasi Aman &amp; Hak Akses Berbasis Role
          </span>
          <span>Pool Cakung • Operational Standard PT ALN</span>
        </div>
      </section>

      {/* Grid 2 (Kanan Full-Height): Form Login Operasional */}
      <section className="lg:col-span-5 bg-white flex items-center justify-center p-6 sm:p-10 lg:p-14 border-t lg:border-t-0 lg:border-l border-slate-200">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-1.5 border-b border-slate-100 pb-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                Masuk ke Akun
              </h2>
              <Badge variant="info">v2.3</Badge>
            </div>
            <p className="text-xs text-slate-500">
              Gunakan email dan password resmi sesuai peran operasional Anda.
            </p>
          </div>

          {displayedError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
              <AlertCircle
                size={16}
                className="shrink-0 text-rose-600 mt-0.5"
              />
              <span className="font-semibold leading-relaxed">
                {displayedError}
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormInput
              label="Email Akun"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="nama@fms.local"
              icon={Mail}
              value={email}
              error={fieldErrors.email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: "" }));
                }
              }}
              required
            />

            <div className="space-y-1.5">
              <FormInput
                label="Password"
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                placeholder="Masukkan password"
                icon={KeyRound}
                value={password}
                error={fieldErrors.password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: "" }));
                  }
                }}
                required
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 cursor-pointer">
                  {showPassword ? <EyeOff size={12} /> : <Eye size={12} />}
                  <span>
                    {showPassword ? "Sembunyikan" : "Tampilkan"} password
                  </span>
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              icon={LogIn}
              isLoading={loginMutation.isPending}
              disabled={isLocked || !email.trim() || !password}
              className="w-full">
              {isLocked
                ? `Coba lagi dalam ${formatCountdown(remaining)}`
                : "Masuk ke Sistem"}
            </Button>
          </form>

          {import.meta.env.DEV && (
            <div className="border-t border-slate-100 pt-4 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <ShieldCheck size={12} className="text-blue-600" />
                Isi Cepat Email Akun Demo (Dev)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setFormError(null);
                      setFieldErrors({});
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-[10px] font-bold transition cursor-pointer ${
                      email === acc.email
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                    }`}>
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
