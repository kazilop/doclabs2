"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Zap,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Building2,
  CheckCircle2,
  ArrowLeft,
  BadgeCheck,
  Users,
  Cpu,
  FileBarChart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const highlights = [
  { icon: Cpu, text: "Учёт СИ с контролем сроков поверки" },
  { icon: Users, text: "Специалисты, удостоверения, выдача" },
  { icon: FileBarChart, text: "PDF/DOCX отчёты и паспорта лабораторий" },
  { icon: BadgeCheck, text: "Интеграция с ФГИС «Аршин»" },
];

export default function SignInClient() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError("Неверный email или пароль");
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <div className="min-h-screen flex">
      {/* ── Left panel (brand) ──────────────────────────── */}
      <div className="hidden lg:flex lg:w-[52%] xl:w-[56%] relative overflow-hidden flex-col">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950" />
        {/* Orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-indigo-600/20 rounded-full blur-[100px]" />
        {/* Grid */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)`,
            backgroundSize: "50px 50px",
          }}
        />

        <div className="relative z-10 flex flex-col h-full p-10 xl:p-14">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 w-fit group">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/50">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold text-white tracking-tight">DocLabs</span>
              <span className="text-sm text-blue-400 font-medium">.ru</span>
            </div>
          </Link>

          {/* Main content */}
          <div className="flex-1 flex flex-col justify-center max-w-lg mt-16">
            <div className="inline-flex items-center gap-2 bg-emerald-500/15 border border-emerald-400/20 rounded-full px-4 py-1.5 text-sm text-emerald-300 font-medium mb-8 w-fit">
              <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
              Система работает в штатном режиме
            </div>

            <h1 className="text-4xl xl:text-5xl font-bold text-white leading-tight mb-5">
              Профессиональное
              <br />
              <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                управление
              </span>
              <br />
              лабораторией
            </h1>

            <p className="text-blue-100/60 text-lg leading-relaxed mb-10">
              Учёт СИ, поверок, специалистов и удостоверений в единой защищённой платформе.
            </p>

            <div className="space-y-4">
              {highlights.map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-white/8 border border-white/10 rounded-xl flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-blue-300" />
                  </div>
                  <span className="text-sm text-blue-100/70">{text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom stats */}
          <div className="flex gap-8 pt-8 border-t border-white/8">
            {[
              { value: "ФГИС", label: "«Аршин»" },
              { value: "ISO", label: "17025 модули" },
              { value: "RBAC", label: "4 уровня доступа" },
            ].map(({ value, label }) => (
              <div key={label}>
                <div className="text-lg font-bold text-white">{value}</div>
                <div className="text-xs text-blue-300/50">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right panel (form) ──────────────────────────── */}
      <div className="flex-1 flex flex-col bg-white">
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          {/* Mobile logo */}
          <Link href="/" className="lg:hidden flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900">DocLabs</span>
          </Link>
          <div className="hidden lg:block" />

          <Button variant="ghost" size="sm" asChild className="text-gray-500 hover:text-gray-700">
            <Link href="/">
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              На главную
            </Link>
          </Button>
        </div>

        {/* Form area */}
        <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-sm">
            <div className="mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Вход в кабинет</h2>
              <p className="text-gray-500 text-sm">
                Используйте корпоративную учётную запись
              </p>
            </div>

            {error && (
              <div className="flex items-center gap-2.5 p-3.5 bg-red-50 border border-red-100 rounded-xl text-red-700 text-sm mb-5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-gray-700 font-medium">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="h-11 border-gray-200 focus:border-blue-400 focus:ring-blue-400/20"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-gray-700 font-medium">
                  Пароль
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPass ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="h-11 pr-10 border-gray-200 focus:border-blue-400 focus:ring-blue-400/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    tabIndex={-1}
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-11 text-base font-semibold bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-200 hover:shadow-blue-300 transition-all"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Входим...
                  </>
                ) : (
                  "Войти"
                )}
              </Button>
            </form>

            {/* Trust info */}
            <div className="mt-6 grid gap-3 grid-cols-2">
              <div className="flex items-start gap-2.5 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-slate-700">Безопасность</p>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    RBAC-роли и изоляция данных по компании
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                <Building2 className="w-4 h-4 shrink-0 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-slate-700">Нет доступа?</p>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    Обратитесь к администратору компании
                  </p>
                </div>
              </div>
            </div>

            <p className="text-center text-gray-400 text-xs mt-8">
              © 2026 DocLabs.ru
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
