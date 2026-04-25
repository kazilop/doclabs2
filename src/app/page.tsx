import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Shield,
  BarChart3,
  FileText,
  Users,
  Cpu,
  Building2,
  Zap,
  Clock,
  TrendingUp,
  Download,
  Search,
  Bell,
  ChevronRight,
  Star,
  Activity,
  Database,
  Globe,
  Lock,
  Layers,
  CalendarCheck,
  FileBarChart,
  RefreshCw,
  ArrowUpRight,
  BadgeCheck,
  Gauge,
} from "lucide-react";

export const dynamic = "force-dynamic";

const features = [
  {
    icon: Cpu,
    title: "Реестр средств измерения",
    desc: "Полный каталог КИП с техпаспортами, историей поверок, фотографиями и автоматическим контролем сроков.",
    color: "blue",
  },
  {
    icon: Users,
    title: "Специалисты и удостоверения",
    desc: "Кадровый состав с фото, привязка к лабораториям, контроль сроков удостоверений и развитие персонала.",
    color: "indigo",
  },
  {
    icon: CalendarCheck,
    title: "Контроль сроков",
    desc: "Автоматические уведомления о поверках и удостоверениях. Настраиваемый горизонт предупреждений — 30/60/90 дней.",
    color: "emerald",
  },
  {
    icon: FileBarChart,
    title: "Отчёты и экспорт",
    desc: "PDF и DOCX отчёты по лабораториям, СИ и специалистам. Паспорт лаборатории одной кнопкой.",
    color: "violet",
  },
  {
    icon: Shield,
    title: "RBAC и безопасность",
    desc: "4 уровня доступа: Суперадмин, Админ компании, Завлаб, Инженер. Данные каждой компании изолированы.",
    color: "rose",
  },
  {
    icon: Globe,
    title: "Интеграция с ФГИС «Аршин»",
    desc: "Импорт данных поверок прямо из государственного реестра. Автозаполнение карточек СИ.",
    color: "amber",
  },
  {
    icon: Layers,
    title: "Модули качества",
    desc: "CAPA, внутренние аудиты, управление документами, поставщики, оценка рисков по ISO/IEC 17025.",
    color: "cyan",
  },
  {
    icon: Database,
    title: "Мульти-тенантность",
    desc: "Единая платформа для нескольких компаний. Индивидуальные тарифные планы, лимиты и конфигурации.",
    color: "slate",
  },
  {
    icon: Activity,
    title: "Журнал движения СИ",
    desc: "Полная история выдачи, возврата, ремонта, консервации и списания с привязкой к специалисту и лаборатории.",
    color: "orange",
  },
];

const plans = [
  {
    name: "Старт",
    price: "0",
    period: "навсегда",
    description: "Для небольшой лаборатории или пробного запуска",
    labs: "3 лаборатории",
    devices: "50 СИ",
    engineers: "20 специалистов",
    features: ["PDF-отчёты", "Журнал движения", "Базовые фильтры", "Email-поддержка"],
    color: "border-gray-200",
    btnClass: "border border-gray-200 text-gray-700 hover:bg-gray-50",
    badge: null,
  },
  {
    name: "Базовый",
    price: "2 900",
    period: "мес",
    description: "Оптимален для большинства лабораторных служб",
    labs: "10 лабораторий",
    devices: "200 СИ",
    engineers: "100 специалистов",
    features: ["PDF + DOCX отчёты", "Интеграция ФГИС «Аршин»", "Модули качества", "Приоритетная поддержка"],
    color: "border-blue-500",
    btnClass: "bg-blue-600 text-white hover:bg-blue-700",
    badge: "Популярный",
    popular: true,
  },
  {
    name: "Профессиональный",
    price: "7 900",
    period: "мес",
    description: "Для крупных структур и испытательных центров",
    labs: "Без ограничений",
    devices: "Без ограничений",
    engineers: "Без ограничений",
    features: ["Всё из Базового", "Паспорта лабораторий", "Мульти-тенантность", "SLA и выделенный менеджер"],
    color: "border-violet-300",
    btnClass: "border border-violet-200 text-violet-700 hover:bg-violet-50",
    badge: null,
  },
];

const process = [
  { step: "01", title: "Создайте компанию", desc: "Зарегистрируйте организацию, пригласите пользователей, настройте роли." },
  { step: "02", title: "Загрузите лаборатории и СИ", desc: "Добавьте лаборатории, заполните реестр оборудования вручную или через ФГИС." },
  { step: "03", title: "Назначьте специалистов", desc: "Привяжите инженеров к лабораториям, выдайте им СИ, зафиксируйте удостоверения." },
  { step: "04", title: "Контролируйте сроки", desc: "Система сама напоминает о поверках и удостоверениях. Создавайте отчёты одним кликом." },
];

const stats = [
  { value: "ISO 17025", label: "совместимые модули качества" },
  { value: "ФГИС", label: "интеграция с реестром «Аршин»" },
  { value: "PDF/DOCX", label: "экспорт паспортов лабораторий" },
  { value: "4 роли", label: "гибкое разграничение доступа" },
];

const faqs = [
  {
    q: "Можно ли попробовать бесплатно?",
    a: "Да. Тариф «Старт» навсегда бесплатный. Вы получаете до 3 лабораторий, 50 СИ и 20 специалистов без каких-либо ограничений по времени.",
  },
  {
    q: "Как работает интеграция с ФГИС «Аршин»?",
    a: "По серийному номеру или наименованию СИ система запрашивает данные из государственного реестра и автоматически заполняет карточку поверки: номер сертификата, орган поверки, даты.",
  },
  {
    q: "Поддерживает ли система несколько организаций?",
    a: "Да. Платформа мульти-тенантная: каждая компания работает в полностью изолированном пространстве. Суперадмин может управлять всеми тенантами через единую панель.",
  },
  {
    q: "Какие форматы экспорта доступны?",
    a: "PDF и DOCX. Паспорт лаборатории, отчёты по поверкам, удостоверениям, журнал движения СИ — всё экспортируется с фирменным оформлением компании.",
  },
  {
    q: "Есть ли мобильная версия?",
    a: "Интерфейс адаптивный — работает на планшетах и смартфонах. Установка PWA поддерживается для быстрого доступа с домашнего экрана.",
  },
];

function FeatureColorMap(color: string) {
  const map: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    indigo: "bg-indigo-50 text-indigo-600",
    emerald: "bg-emerald-50 text-emerald-600",
    violet: "bg-violet-50 text-violet-600",
    rose: "bg-rose-50 text-rose-600",
    amber: "bg-amber-50 text-amber-600",
    cyan: "bg-cyan-50 text-cyan-600",
    slate: "bg-slate-100 text-slate-600",
    orange: "bg-orange-50 text-orange-600",
  };
  return map[color] ?? "bg-blue-50 text-blue-600";
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-white/96 backdrop-blur-xl border-b border-gray-100 shadow-sm shadow-gray-100/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center shadow-md shadow-blue-200">
                <Zap className="w-4.5 h-4.5 text-white" />
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-bold text-gray-900 tracking-tight">DocLabs</span>
                <span className="text-xs text-gray-400 font-medium">.ru</span>
              </div>
            </div>
            <nav className="hidden md:flex items-center gap-1">
              {[
                { href: "#features", label: "Возможности" },
                { href: "#how", label: "Как работает" },
                { href: "#pricing", label: "Тарифы" },
                { href: "#faq", label: "FAQ" },
              ].map(({ href, label }) => (
                <a
                  key={href}
                  href={href}
                  className="px-3 py-2 text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                >
                  {label}
                </a>
              ))}
            </nav>
            <div className="flex items-center gap-3">
              <Link
                href="/sign-in"
                className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors px-3 py-2"
              >
                Войти
              </Link>
              <Link
                href="/sign-in"
                className="inline-flex items-center gap-1.5 bg-blue-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-700 transition-all shadow-md shadow-blue-200 hover:shadow-blue-300 hover:scale-[1.02] active:scale-[0.98]"
              >
                Начать бесплатно
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ── Hero ───────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950" />
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-blue-500 rounded-full blur-[120px] opacity-20" />
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-indigo-600 rounded-full blur-[100px] opacity-20" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-blue-700 rounded-full blur-[150px] opacity-10" />
        </div>
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)`,
            backgroundSize: "60px 60px",
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-32 lg:pt-32 lg:pb-40">
          <div className="max-w-3xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-blue-500/15 border border-blue-400/25 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm text-blue-200 mb-8">
              <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
              Платформа для метрологических и электролабораторий
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.08] tracking-tight text-white mb-6">
              Управление
              <br />
              <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                лабораторией
              </span>
              <br />
              без Excel
            </h1>

            <p className="text-lg sm:text-xl text-blue-100/70 mb-10 max-w-2xl leading-relaxed">
              DocLabs — профессиональная система учёта СИ, поверок, специалистов и удостоверений.
              Интеграция с ФГИС «Аршин», PDF-отчёты, паспорта лабораторий и ISO-совместимые модули качества.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mb-14">
              <Link
                href="/sign-in"
                className="inline-flex items-center justify-center gap-2 bg-white text-blue-950 font-bold px-8 py-3.5 rounded-xl hover:bg-blue-50 transition-all shadow-xl shadow-blue-950/30 hover:scale-[1.02] active:scale-[0.98] text-base"
              >
                Начать бесплатно
                <ArrowRight className="w-5 h-5" />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center justify-center gap-2 border border-white/15 text-white font-medium px-8 py-3.5 rounded-xl hover:bg-white/8 transition-all text-base"
              >
                Посмотреть возможности
              </a>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap gap-6">
              {[
                "ФГИС «Аршин» интеграция",
                "ISO/IEC 17025 модули",
                "PDF + DOCX отчёты",
                "Мульти-тенантность",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2 text-sm text-blue-100/60">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Dashboard mockup */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mb-20">
          <div className="bg-white/8 backdrop-blur-md border border-white/10 rounded-2xl p-1.5 shadow-2xl shadow-blue-950/60 mx-auto max-w-5xl">
            {/* Browser chrome */}
            <div className="bg-slate-900/80 rounded-xl overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5">
                <div className="w-3 h-3 rounded-full bg-red-500/70" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
                <div className="flex-1 mx-4 bg-white/5 rounded-md h-6 flex items-center px-3">
                  <span className="text-xs text-white/30 font-mono">app.doclabs.ru/dashboard</span>
                </div>
              </div>
              {/* Mock dashboard content */}
              <div className="flex" style={{ minHeight: 260 }}>
                {/* Sidebar */}
                <div className="w-52 bg-white/3 border-r border-white/5 p-3 shrink-0">
                  <div className="text-xs font-semibold text-white/20 mb-3 px-2">DocLabs</div>
                  {[
                    { label: "Панель", active: true },
                    { label: "Лаборатории", active: false },
                    { label: "Ср. измерения", active: false },
                    { label: "Специалисты", active: false },
                    { label: "Качество", active: false },
                    { label: "Отчёты", active: false },
                  ].map(({ label, active }) => (
                    <div
                      key={label}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg mb-0.5 text-xs ${active ? "bg-blue-500/20 text-blue-300" : "text-white/25"}`}
                    >
                      <div className={`w-3 h-3 rounded-sm ${active ? "bg-blue-400/40" : "bg-white/10"}`} />
                      {label}
                    </div>
                  ))}
                </div>
                {/* Main area */}
                <div className="flex-1 p-5">
                  {/* Hero card */}
                  <div className="bg-gradient-to-br from-blue-600/30 to-indigo-700/30 rounded-xl p-4 mb-4 border border-blue-400/10">
                    <div className="text-xs text-blue-300/60 mb-1">Администратор компании</div>
                    <div className="text-sm font-semibold text-white/80">ООО «ТехноСерт»</div>
                    <div className="flex gap-2 mt-3">
                      {["14 лаб.", "247 СИ", "38 спец."].map((t) => (
                        <span key={t} className="text-xs bg-white/8 text-white/50 px-2 py-0.5 rounded-md">{t}</span>
                      ))}
                    </div>
                  </div>
                  {/* Stat cards */}
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {[
                      { label: "Поверки ≤ 30д.", value: "7", color: "bg-amber-500/15 border-amber-400/20 text-amber-300" },
                      { label: "Удостоверения", value: "3", color: "bg-rose-500/15 border-rose-400/20 text-rose-300" },
                      { label: "Движения", value: "42", color: "bg-emerald-500/15 border-emerald-400/20 text-emerald-300" },
                    ].map(({ label, value, color }) => (
                      <div key={label} className={`rounded-lg border p-3 ${color}`}>
                        <div className="text-lg font-bold">{value}</div>
                        <div className="text-xs opacity-70">{label}</div>
                      </div>
                    ))}
                  </div>
                  {/* Table */}
                  <div className="bg-white/4 rounded-lg overflow-hidden border border-white/5">
                    <div className="flex items-center px-3 py-2 border-b border-white/5">
                      <span className="text-xs text-white/30 font-medium">Истекающие поверки</span>
                    </div>
                    {[
                      { name: "Мультиметр Fluke 117", serial: "FL-00293", date: "25 апр" },
                      { name: "Манометр МТ-160", serial: "МТ-01847", date: "02 мая" },
                      { name: "Термометр ТЦМ-9410", serial: "ТЦМ-0056", date: "14 мая" },
                    ].map(({ name, serial, date }) => (
                      <div key={serial} className="flex items-center justify-between px-3 py-1.5 text-xs border-b border-white/3">
                        <span className="text-white/50 truncate max-w-[120px]">{name}</span>
                        <span className="text-white/25 shrink-0">{serial}</span>
                        <span className="text-amber-300/70 shrink-0">{date}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" className="w-full fill-white" preserveAspectRatio="none">
            <path d="M0,60 C480,10 960,50 1440,20 L1440,60 Z" />
          </svg>
        </div>
      </section>

      {/* ── Stats bar ──────────────────────────────────────────────── */}
      <section className="pt-32 pb-16 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-blue-600 mb-1">{value}</div>
                <div className="text-sm text-gray-500 leading-snug">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ───────────────────────────────────────────────── */}
      <section id="features" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-full px-4 py-1.5 text-sm text-blue-600 font-medium mb-6">
              <Gauge className="w-4 h-4" />
              Возможности платформы
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Всё для профессионального управления лабораторией
            </h2>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">
              От учёта поверок до модулей качества по ISO/IEC 17025 — в единой системе с ролевым доступом и аудит-трейлом.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map(({ icon: Icon, title, desc, color }) => (
              <div
                key={title}
                className="group bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-gray-200 hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${FeatureColorMap(color)}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2 text-base">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ───────────────────────────────────────────── */}
      <section id="how" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-full px-4 py-1.5 text-sm text-emerald-600 font-medium mb-6">
              <RefreshCw className="w-4 h-4" />
              Как работает
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Запустите систему за 30 минут</h2>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">
              Без долгого внедрения. Зарегистрируйтесь, добавьте данные и сразу начните контролировать сроки.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {process.map(({ step, title, desc }, i) => (
              <div key={step} className="relative">
                {i < process.length - 1 && (
                  <div className="hidden lg:block absolute top-10 left-full w-full h-px bg-gradient-to-r from-blue-200 to-transparent z-0 -translate-x-6" />
                )}
                <div className="relative z-10">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 flex items-center justify-center mb-4 shadow-sm">
                    <span className="text-xl font-bold text-blue-600">{step}</span>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FGIS highlight ─────────────────────────────────────────── */}
      <section className="py-20 bg-gradient-to-br from-slate-50 to-blue-50 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-100 rounded-full px-4 py-1.5 text-sm text-amber-700 font-medium mb-6">
                <BadgeCheck className="w-4 h-4" />
                Государственный реестр
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
                Интеграция с ФГИС «Аршин»
              </h2>
              <p className="text-gray-500 mb-6 leading-relaxed">
                Вместо ручного ввода данных поверок — один запрос к государственному реестру. Система автоматически
                заполняет номер сертификата, организацию-поверителя, даты начала и окончания действия.
              </p>
              <ul className="space-y-3">
                {[
                  "Поиск по серийному номеру или наименованию",
                  "Автозаполнение карточки поверки",
                  "Сохранение скриншота из реестра",
                  "Массовый импорт для целого парка СИ",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-gray-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <div className="flex items-center gap-3 mb-5 pb-4 border-b border-gray-100">
                <div className="w-9 h-9 bg-amber-50 rounded-xl flex items-center justify-center">
                  <Search className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Импорт из ФГИС «Аршин»</p>
                  <p className="text-xs text-gray-500">Автозаполнение поверки</p>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-gray-500 font-medium">Серийный номер СИ</label>
                  <div className="mt-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 font-mono">
                    FL-00293
                  </div>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="text-xs font-semibold text-emerald-700">Данные получены из ФГИС</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    {[
                      { label: "Поверитель", value: "ФГУП «ВНИИМС», Москва" },
                      { label: "Сертификат №", value: "С-МСЦ/62-04-2025" },
                      { label: "Дата поверки", value: "10 апреля 2025" },
                      { label: "Действителен до", value: "10 апреля 2026" },
                    ].map(({ label, value }) => (
                      <div key={label} className="flex justify-between">
                        <span className="text-gray-500">{label}</span>
                        <span className="text-gray-800 font-medium">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Pricing ────────────────────────────────────────────────── */}
      <section id="pricing" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-violet-50 border border-violet-100 rounded-full px-4 py-1.5 text-sm text-violet-600 font-medium mb-6">
              <TrendingUp className="w-4 h-4" />
              Тарифные планы
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Прозрачные цены</h2>
            <p className="text-lg text-gray-500">Подберите объём под текущую нагрузку. Смените план в любой момент.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`relative rounded-2xl border-2 ${plan.color} p-8 ${plan.popular ? "shadow-xl" : "shadow-sm"} bg-white`}
              >
                {plan.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-xs font-bold px-4 py-1 rounded-full shadow-md shadow-blue-200">
                    {plan.badge}
                  </div>
                )}
                <div className="mb-5">
                  <h3 className="font-bold text-gray-900 text-lg">{plan.name}</h3>
                  <p className="text-xs text-gray-500 mt-1 leading-snug">{plan.description}</p>
                </div>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                  {plan.price !== "0" && <span className="text-gray-500 font-medium">₽</span>}
                  <span className="text-gray-400 text-sm">/{plan.period}</span>
                </div>
                <div className="space-y-2 mb-6 pb-6 border-b border-gray-100">
                  {[plan.labs, plan.devices, plan.engineers].map((item) => (
                    <div key={item} className="flex items-center gap-2 text-sm text-gray-700">
                      <div className="w-1.5 h-1.5 bg-blue-400 rounded-full shrink-0" />
                      {item}
                    </div>
                  ))}
                </div>
                <ul className="space-y-2 mb-8">
                  {plan.features.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/sign-in"
                  className={`block text-center py-2.5 px-4 rounded-xl font-semibold text-sm transition-all ${plan.btnClass}`}
                >
                  {plan.price === "0" ? "Начать бесплатно" : "Выбрать план"}
                </Link>
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-gray-400 mt-8">
            Нужен корпоративный договор или индивидуальные условия?{" "}
            <a href="mailto:sales@doclabs.ru" className="text-blue-600 hover:underline">
              Напишите нам
            </a>
          </p>
        </div>
      </section>

      {/* ── FAQ ────────────────────────────────────────────────────── */}
      <section id="faq" className="py-24 bg-slate-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Часто задаваемые вопросы</h2>
            <p className="text-gray-500">Остались вопросы? Напишите на support@doclabs.ru</p>
          </div>
          <div className="space-y-4">
            {faqs.map(({ q, a }) => (
              <div key={q} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-start gap-3">
                  <ChevronRight className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                  {q}
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed ml-8">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────────────── */}
      <section className="py-24 bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-950 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-1/3 w-80 h-80 bg-blue-500 rounded-full blur-[100px]" />
          <div className="absolute bottom-0 right-1/3 w-80 h-80 bg-indigo-600 rounded-full blur-[100px]" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-4 py-1.5 text-sm text-white/70 mb-8">
            <Star className="w-4 h-4 text-amber-400" />
            Бесплатно навсегда на тарифе «Старт»
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4 leading-tight">
            Готовы навести порядок в лаборатории?
          </h2>
          <p className="text-blue-100/70 text-lg mb-10 max-w-xl mx-auto leading-relaxed">
            Перейдите в кабинет, настройте компанию, начните вести учёт СИ, лабораторий и специалистов в единой системе.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/sign-in"
              className="inline-flex items-center justify-center gap-2 bg-white text-blue-950 font-bold px-8 py-3.5 rounded-xl hover:bg-blue-50 transition-all shadow-xl shadow-blue-950/40 hover:scale-[1.02] active:scale-[0.98] text-base"
            >
              Начать бесплатно
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/sign-in"
              className="inline-flex items-center justify-center gap-2 border border-white/20 text-white font-medium px-8 py-3.5 rounded-xl hover:bg-white/8 transition-all text-base"
            >
              Войти в кабинет
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────────── */}
      <footer className="bg-slate-950 text-gray-400 text-sm py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-10">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Zap className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold text-white text-lg tracking-tight">DocLabs.ru</span>
              </div>
              <p className="text-gray-500 text-sm leading-relaxed max-w-xs">
                Профессиональная система управления метрологическими и электрическими лабораториями.
              </p>
            </div>
            <div>
              <p className="text-white font-semibold mb-3 text-xs uppercase tracking-wider">Продукт</p>
              <div className="space-y-2">
                {["Возможности", "Тарифы", "Интеграции", "Безопасность"].map((l) => (
                  <a key={l} href="#features" className="block hover:text-white transition-colors">{l}</a>
                ))}
              </div>
            </div>
            <div>
              <p className="text-white font-semibold mb-3 text-xs uppercase tracking-wider">Компания</p>
              <div className="space-y-2">
                {[
                  { label: "О нас", href: "#about" },
                  { label: "Тарифы", href: "#pricing" },
                  { label: "FAQ", href: "#faq" },
                  { label: "Поддержка", href: "mailto:support@doclabs.ru" },
                ].map(({ label, href }) => (
                  <a key={label} href={href} className="block hover:text-white transition-colors">{label}</a>
                ))}
              </div>
            </div>
          </div>
          <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p>© 2026 DocLabs. Система управления лабораториями.</p>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-xs">
                <Lock className="w-3 h-3" /> Защищённое соединение
              </span>
              <span className="flex items-center gap-1.5 text-xs">
                <Shield className="w-3 h-3" /> RBAC и изоляция данных
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
