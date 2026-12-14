import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, useCallback, type ReactNode } from "react";
import { motion, useInView, useScroll, useSpring, AnimatePresence } from "framer-motion";
import {
  Bot, Cpu, Sparkles, Rocket, Phone, Mail, ArrowRight, Check, Menu, X,
  Code2, Smartphone, Layers, Zap, Shield, Workflow, MessageSquare, LineChart,
  Compass, Search, PenTool, Wrench, TestTube2, CloudUpload, LifeBuoy, Brain,
  Building2, ShoppingCart, Users, Database, ChevronRight, Star, Loader2,
  Facebook, Instagram, Linkedin, Pin, BookOpen, Calendar, Tag
} from "lucide-react";
import { getPublishedPosts, type BlogPost } from "../lib/blog-store";
import { initEmailJS, sendContactEmail, sendLeadEmail } from "../lib/emailjs";

export const Route = createFileRoute("/")({
  component: VortelixaLanding,
});

/* ---------- Utility components ---------- */

function NeuralBg() {
  // deterministic pseudo-random points
  const nodes = useMemo(() => {
    const arr: { x: number; y: number; r: number; d: number }[] = [];
    for (let i = 0; i < 34; i++) {
      const x = (i * 97) % 100;
      const y = (i * 53) % 100;
      arr.push({ x, y, r: 1.2 + ((i * 13) % 5) * 0.3, d: (i % 6) * 0.4 });
    }
    return arr;
  }, []);
  const links = useMemo(() => {
    const l: [number, number][] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        if (Math.hypot(dx, dy) < 22) l.push([i, j]);
      }
    }
    return l;
  }, [nodes]);
  return (
    <svg className="absolute inset-0 h-full w-full opacity-60" viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <linearGradient id="ln" x1="0" x2="1">
          <stop offset="0" stopColor="#4F7FFF" stopOpacity="0.7" />
          <stop offset="1" stopColor="#2952CC" stopOpacity="0.7" />
        </linearGradient>
      </defs>
      {links.map(([a, b], i) => (
        <line
          key={i}
          x1={nodes[a].x} y1={nodes[a].y}
          x2={nodes[b].x} y2={nodes[b].y}
          stroke="url(#ln)" strokeWidth={0.08} opacity={0.35}
        />
      ))}
      {nodes.map((n, i) => (
        <circle key={i} cx={n.x} cy={n.y} r={n.r * 0.25} fill="#7FA8FF">
          <animate attributeName="opacity" values="0.3;1;0.3" dur={`${3 + (i % 4)}s`} begin={`${n.d}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </svg>
  );
}

function DataStreams() {
  const cols = 14;
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40">
      {Array.from({ length: cols }).map((_, i) => (
        <span
          key={i}
          className="absolute top-0 h-40 w-px"
          style={{
            left: `${(i / cols) * 100}%`,
            background: "linear-gradient(180deg, transparent, #4F7FFF, transparent)",
            animation: `stream ${5 + (i % 5)}s linear ${i * 0.4}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

function Section({ id, children, className = "" }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`relative py-24 sm:py-32 ${className}`}>
      {children}
    </section>
  );
}

function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    const dur = 1600;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.floor(to * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);
  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>;
}

/* ---------- Nav ---------- */

const NAV = [
  { href: "#services", label: "Services" },
  { href: "#pricing", label: "Pricing" },
  { href: "#portfolio", label: "Portfolio" },
  { href: "#team", label: "Team" },
  { href: "#process", label: "Process" },
  { href: "#blog", label: "Blog" },
  { href: "#contact", label: "Contact" },
];

function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all ${scrolled ? "py-3" : "py-5"}`}>
      <div className={`mx-auto max-w-7xl px-6`}>
        <div className={`flex items-center justify-between rounded-2xl px-4 py-3 transition-all ${scrolled ? "glass" : ""}`}>
          <a href="#top" className="flex items-center gap-2.5">
            <div className="leading-none">
              <div className="text-lg font-semibold text-gradient">Vortelixa Ai</div>
            </div>
          </a>
          <nav className="hidden md:flex items-center gap-8">
            {NAV.map(n => (
              <a key={n.href} href={n.href} className="text-sm text-white/70 hover:text-white transition-colors">
                {n.label}
              </a>
            ))}
          </nav>
          <div className="hidden md:flex items-center gap-3">
            <a href="#lead" className="text-sm px-4 py-2 rounded-lg glass hover:bg-white/10 transition">
              Start Project
            </a>
            <a href="#contact" className="text-sm px-4 py-2 rounded-lg bg-gradient-to-r from-[#4F7FFF] to-[#2952CC] text-white font-semibold hover:opacity-90 transition">
              Book Call
            </a>
          </div>
          <button className="md:hidden text-white" onClick={() => setOpen(v => !v)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="md:hidden mt-2 rounded-2xl glass p-4 flex flex-col gap-3"
            >
              {NAV.map(n => (
                <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="py-2 text-white/80">{n.label}</a>
              ))}
              <a href="#contact" onClick={() => setOpen(false)} className="mt-1 px-4 py-2 rounded-lg bg-gradient-to-r from-[#4F7FFF] to-[#2952CC] text-white font-semibold text-center">Book Call</a>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

/* ---------- Hero ---------- */

function Hero() {
  return (
    <section id="top" className="relative min-h-[100svh] pt-32 pb-20 overflow-hidden bg-hero-grad noise">
      <div className="absolute inset-0 grid-bg" />
      <NeuralBg />
      <DataStreams />
      {/* floating orbs */}
      <div className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-[#4F7FFF]/30 blur-3xl" style={{ animation: "float-slow 8s ease-in-out infinite" }} />
      <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-[#2952CC]/30 blur-3xl" style={{ animation: "float-slow 10s ease-in-out infinite" }} />

      <div className="relative mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs text-white/80">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7FA8FF]" style={{ animation: "pulse-glow 2s infinite" }} />
            Next Gen AI & Software Studio
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <h1 className="mt-6 text-5xl sm:text-7xl lg:text-8xl font-semibold leading-[0.95] max-w-5xl">
            Building <span className="text-gradient">Intelligent AI</span><br />
            Solutions For The Future
          </h1>
        </Reveal>

        <Reveal delay={0.2}>
          <p className="mt-8 max-w-2xl text-lg text-white/70 leading-relaxed">
            We build AI agents, intelligent automations, full-stack applications, mobile apps, and custom business systems that help businesses grow faster and operate smarter.
          </p>
        </Reveal>

        <Reveal delay={0.3}>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href="#lead" className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#4F7FFF] to-[#2952CC] text-white font-semibold glow-blue hover:scale-[1.02] transition">
              Start Your Project <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
            </a>
            <a href="#contact" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl glass text-white hover:bg-white/10 transition">
              <Phone className="h-4 w-4" /> Book Free Consultation
            </a>
            <a href="#services" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-white/80 hover:text-white transition">
              View Our Services <ChevronRight className="h-4 w-4" />
            </a>
          </div>
        </Reveal>

        {/* Trust counters */}
        <Reveal delay={0.4}>
          <div className="mt-20 grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { n: 100, s: "+", l: "Projects Delivered" },
              { n: 50, s: "+", l: "AI Solutions Built" },
              { n: 98, s: "%", l: "Client Satisfaction" },
              { n: 24, s: "/7", l: "Support" },
              { n: 12000, s: "+", l: "Hours Automated" },
            ].map((k, i) => (
              <div key={i} className="glass rounded-2xl p-5 relative overflow-hidden">
                <div className="text-3xl font-semibold text-gradient">
                  <Counter to={k.n} suffix={k.s} />
                </div>
                <div className="mt-1 text-xs uppercase tracking-widest text-white/60">{k.l}</div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Marquee ---------- */

function Marquee() {
  const tags = ["AI Agents", "Voice AI", "Automation", "SaaS", "CRM", "ERP", "Mobile Apps", "Enterprise", "LLM Integration", "Workflows", "Custom Software", "Lead Gen"];
  const doubled = [...tags, ...tags];
  return (
    <div className="relative py-10 border-y border-white/5 bg-black/40 overflow-hidden">
      <div className="flex gap-12 whitespace-nowrap" style={{ animation: "marquee 30s linear infinite", width: "max-content" }}>
        {doubled.map((t, i) => (
          <span key={i} className="text-xl md:text-2xl font-display text-white/30 flex items-center gap-12">
            {t} <span className="text-[#4F7FFF]">◆</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- About ---------- */

function About() {
  const pillars = [
    { icon: Brain, t: "AI First Engineering", d: "Every system we build is designed around intelligent automation, decision making, and continuous learning." },
    { icon: Shield, t: "Enterprise Grade Trust", d: "Secure architecture, compliant infrastructure, and rigorous QA baked into every delivery." },
    { icon: Rocket, t: "Ship Fast, Scale Faster", d: "Modern stacks and repeatable playbooks let us launch in weeks, not quarters." },
  ];
  return (
    <Section id="about">
      <div className="mx-auto max-w-7xl px-6 grid lg:grid-cols-2 gap-16 items-center">
        <Reveal>
          <div>
            <div className="text-xs tracking-[0.3em] text-[#4F7FFF] uppercase">About Vortelixa</div>
            <h2 className="mt-4 text-4xl sm:text-5xl font-semibold leading-tight">
              We transform businesses through <span className="text-gradient">AI, automation & modern engineering</span>.
            </h2>
            <p className="mt-6 text-white/70 leading-relaxed">
              At Vortelixa Ai, we build intelligent systems that increase productivity, automate operations, and accelerate business growth. From AI agents to enterprise platforms, we deliver end to end.
            </p>
            <div className="mt-8 grid sm:grid-cols-2 gap-4">
              {pillars.map((p, i) => (
                <div key={i} className="glass rounded-2xl p-5">
                  <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-[#4F7FFF]/30 to-[#2952CC]/30 grid place-items-center">
                    <p.icon className="h-4 w-4 text-[#7FA8FF]" />
                  </div>
                  <div className="mt-3 font-semibold">{p.t}</div>
                  <div className="mt-1 text-sm text-white/60">{p.d}</div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.15}>
          <div className="relative aspect-square">
            <div className="absolute inset-0 rounded-3xl glass overflow-hidden">
              <div className="absolute inset-0 grid-bg opacity-60" />
              <NeuralBg />
            </div>
            <div className="absolute inset-6 rounded-3xl border border-[#4F7FFF]/30" style={{ animation: "spin-slow 40s linear infinite" }} />
            <div className="absolute inset-14 rounded-3xl border border-[#2952CC]/30" style={{ animation: "spin-slow 25s linear infinite reverse" }} />
            <div className="absolute inset-0 grid place-items-center">
              <div className="glass rounded-2xl px-6 py-4 text-center glow-purple">
                <div className="text-xs text-white/60 tracking-widest">CORE ENGINE</div>
                <div className="mt-1 text-2xl font-semibold text-gradient">Vortelixa OS</div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}

/* ---------- Services ---------- */

const SERVICES = [
  {
    icon: Bot, title: "AI Agents",
    d: "Autonomous agents that talk, sell, book, and support, 24/7.",
    items: ["Customer Support AI", "Lead Generation Agents", "Sales AI Agents", "Voice AI Agents", "Appointment Booking AI", "AI Chatbots", "Workflow Automation", "AI Integrations"],
  },
  {
    icon: Code2, title: "Full Stack Development",
    d: "Beautiful, scalable web platforms engineered end to end.",
    items: ["Business Websites", "SaaS Platforms", "Enterprise Applications", "Admin Dashboards", "E Commerce Platforms", "CRM Systems", "ERP Systems", "Client Portals"],
  },
  {
    icon: Smartphone, title: "Mobile Applications",
    d: "Native quality apps for iOS, Android, and cross platform.",
    items: ["Android Applications", "iOS Applications", "Cross Platform Apps", "AI Powered Mobile Apps", "Business Apps", "Enterprise Apps"],
  },
  {
    icon: Layers, title: "Custom Software",
    d: "Purpose built systems tailored to your operations.",
    items: ["Business Automation Systems", "School Management Systems", "Hospital Systems", "Inventory Management", "Enterprise Platforms", "Client Specific Solutions"],
  },
];

function Services() {
  return (
    <Section id="services">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="max-w-3xl">
            <div className="text-xs tracking-[0.3em] text-[#4F7FFF] uppercase">What We Do</div>
            <h2 className="mt-4 text-4xl sm:text-5xl font-semibold leading-tight">
              Services engineered for <span className="text-gradient">the AI era</span>.
            </h2>
          </div>
        </Reveal>
        <div className="mt-14 grid md:grid-cols-2 gap-6">
          {SERVICES.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.05}>
              <div className="group relative rounded-3xl glass p-8 h-full overflow-hidden hover:border-[#4F7FFF]/40 transition">
                <div className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-[#4F7FFF]/10 blur-3xl group-hover:bg-[#4F7FFF]/25 transition" />
                <div className="absolute -bottom-24 -left-24 h-48 w-48 rounded-full bg-[#2952CC]/10 blur-3xl group-hover:bg-[#2952CC]/25 transition" />
                <div className="relative">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-[#4F7FFF] to-[#2952CC] grid place-items-center">
                    <s.icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="mt-5 text-2xl font-semibold">{s.title}</h3>
                  <p className="mt-2 text-white/70">{s.d}</p>
                  <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2">
                    {s.items.map(it => (
                      <li key={it} className="flex items-center gap-2 text-sm text-white/80">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#7FA8FF]" /> {it}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ---------- Pricing ---------- */

const PRICING: Record<string, { tier: string; price: number; feats: string[]; popular?: boolean }[]> = {
  "AI Agents": [
    { tier: "Starter", price: 80, feats: ["Basic AI Agent", "Standard Integration", "Basic Automation", "Support"] },
    { tier: "Professional", price: 150, feats: ["Advanced AI Agent", "Workflow Automation", "Multiple Integrations", "Priority Support"], popular: true },
    { tier: "Enterprise", price: 250, feats: ["Fully Customized AI Agent", "Advanced Automation", "Multi Platform Integration", "Premium Support"] },
  ],
  "Website Development": [
    { tier: "Starter", price: 90, feats: ["Professional Design", "Responsive Website", "Contact Forms", "SEO Setup"] },
    { tier: "Professional", price: 150, feats: ["Premium UI/UX", "Admin Dashboard", "Advanced Features", "SEO Optimization"], popular: true },
    { tier: "Enterprise", price: 250, feats: ["Full Custom Development", "API Integrations", "Database Systems", "Advanced Dashboard"] },
  ],
  "Mobile Applications": [
    { tier: "Starter", price: 300, feats: ["Android Application", "API Integration", "Basic Features"] },
    { tier: "Professional", price: 500, feats: ["Cross Platform App", "Backend Development", "Authentication"], popular: true },
    { tier: "Enterprise", price: 850, feats: ["Fully Customized App", "AI Integration", "Enterprise Features", "Admin Dashboard"] },
  ],
};

type PricingKey = keyof typeof PRICING;

function Pricing() {
  const cats = Object.keys(PRICING);
  const [cat, setCat] = useState<string>("AI Agents");
  return (
    <Section id="pricing" className="relative">
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />
      <div className="mx-auto max-w-7xl px-6 relative">
        <Reveal>
          <div className="text-center max-w-3xl mx-auto">
            <div className="text-xs tracking-[0.3em] text-[#4F7FFF] uppercase">Pricing</div>
            <h2 className="mt-4 text-4xl sm:text-5xl font-semibold">Transparent, scalable pricing</h2>
            <p className="mt-4 text-white/70">Simple starting points. Every engagement is tailored to your goals.</p>
          </div>
        </Reveal>

        <div className="mt-10 flex justify-center">
          <div className="glass rounded-full p-1 flex flex-wrap gap-1">
            {cats.map(c => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`px-5 py-2 rounded-full text-sm transition ${cat === c ? "bg-gradient-to-r from-[#4F7FFF] to-[#2952CC] text-white font-semibold" : "text-white/70 hover:text-white"}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <AnimatePresence mode="wait">
            {PRICING[cat].map((p, i) => (
              <motion.div
                key={cat + p.tier}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                className={`relative rounded-3xl p-8 ${p.popular ? "bg-gradient-to-b from-[#4F7FFF]/15 to-[#2952CC]/10 border border-[#4F7FFF]/40 glow-blue" : "glass"}`}
              >
                {p.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[10px] tracking-widest bg-gradient-to-r from-[#4F7FFF] to-[#2952CC] text-white font-bold">
                    MOST POPULAR
                  </div>
                )}
                <div className="text-sm text-white/60 uppercase tracking-widest">{p.tier}</div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-5xl font-semibold text-gradient">${p.price}</span>
                  <span className="text-white/50 text-sm">/ starting</span>
                </div>
                <ul className="mt-6 space-y-3">
                  {p.feats.map(f => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 mt-0.5 text-[#7FA8FF]" /> <span className="text-white/85">{f}</span>
                    </li>
                  ))}
                </ul>
                <a href="#lead" className={`mt-8 inline-flex w-full justify-center items-center gap-2 py-3 rounded-xl transition ${p.popular ? "bg-gradient-to-r from-[#4F7FFF] to-[#2952CC] text-white font-semibold" : "glass hover:bg-white/10"}`}>
                  Get Started <ArrowRight className="h-4 w-4" />
                </a>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </Section>
  );
}

/* ---------- Portfolio ---------- */

const PROJECTS = [
  { cat: "AI Agents", t: "Nova Voice Sales Agent", d: "Handles inbound sales calls, qualifies leads, books meetings.", icon: MessageSquare },
  { cat: "SaaS", t: "PulseCRM", d: "AI-powered CRM with lead scoring and pipeline forecasting.", icon: LineChart },
  { cat: "Mobile", t: "MediTrack iOS", d: "Patient tracking app with AI vitals anomaly detection.", icon: Smartphone },
  { cat: "AI Agents", t: "SupportOne", d: "Multichannel support agent with 92% resolution rate.", icon: Bot },
  { cat: "Enterprise", t: "OrbitERP", d: "Modular ERP for manufacturing with real-time OEE.", icon: Building2 },
  { cat: "SaaS", t: "CartMind", d: "E-commerce optimization SaaS with predictive merchandising.", icon: ShoppingCart },
];

function Portfolio() {
  const cats = ["All", "AI Agents", "SaaS", "Mobile", "Enterprise"] as const;
  const [active, setActive] = useState<(typeof cats)[number]>("All");
  const filtered = PROJECTS.filter(p => active === "All" || p.cat === active);
  return (
    <Section id="portfolio">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <div className="text-xs tracking-[0.3em] text-[#4F7FFF] uppercase">Portfolio</div>
              <h2 className="mt-4 text-4xl sm:text-5xl font-semibold">Recent work, real results</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {cats.map(c => (
                <button key={c} onClick={() => setActive(c)}
                  className={`px-4 py-2 rounded-full text-sm transition ${active === c ? "bg-white text-[#03082B]" : "glass hover:bg-white/10 text-white/70"}`}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filtered.map((p, i) => (
              <motion.div
                key={p.t}
                layout
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                transition={{ delay: i * 0.05 }}
                className="group relative rounded-3xl glass overflow-hidden hover:border-[#2952CC]/40 transition"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#4F7FFF]/25 via-transparent to-[#2952CC]/25" />
                  <div className="absolute inset-0 grid-bg opacity-60" />
                  <div className="absolute inset-0 grid place-items-center">
                    <div className="h-20 w-20 rounded-2xl glass grid place-items-center glow-blue group-hover:scale-110 transition">
                      <p.icon className="h-8 w-8 text-[#7FA8FF]" />
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="text-[10px] tracking-widest text-[#4F7FFF] uppercase">{p.cat}</div>
                  <div className="mt-2 text-lg font-semibold">{p.t}</div>
                  <div className="mt-1 text-sm text-white/60">{p.d}</div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </Section>
  );
}

/* ---------- Team ---------- */

const TEAM_MEMBERS = [
  {
    id: 1,
    name: "Syed Shayan Ali",
    designation: "Founder | Technology Leadership | Full Stack AI Engineer",
    headline: "Artificial Intelligence & Autonomous AI Systems | Technology Entrepreneur",
    description:
      "Focused on building intelligent software solutions that solve real-world problems. Leading technological innovation, AI-driven product development, autonomous systems, and full-stack engineering with a multinational vision.",
    linkedin: "https://www.linkedin.com/in/syed-shayan-ali-12b069373",
    email: "shayansyedali87@gmail.com",
    photo: "/team/shayan.jpg",
    accent: "from-[#4F7FFF] via-[#7B61FF] to-[#2952CC]",
    glow: "rgba(79,127,255,0.45)",
    tag: "FOUNDER",
    objectPosition: "center 65%",
  },
  {
    id: 4,
    name: "Sajjal Mughal",
    designation: "Founder | Marketing Lead | Digital Growth Strategist",
    headline: "Passionate about helping businesses grow through strategic online marketing, digital advertising, and innovative brand-building strategies.",
    description:
      "Focused on developing impactful marketing campaigns, strengthening brand presence, optimizing search visibility, and building meaningful customer relationships. Experienced in social media marketing, SEO, Facebook advertising, campaign management, and digital marketing innovations.",
    linkedin: "https://www.linkedin.com/in/sajjal-mughal/",
    email: "Sajjalmughalofficial@gmail.com",
    photo: "/team/sajjal.jpg",
    accent: "from-[#2952CC] via-[#4F7FFF] to-[#7B61FF]",
    glow: "rgba(79,127,255,0.45)",
    tag: "FOUNDER",
    objectPosition: "center 20%",
  },
  {
    id: 2,
    name: "Masooma Batool",
    designation: "Local SEO Content Writer & Technical SEO Expert",
    headline: "Helping Small Businesses Get Found Online With Clear, Search-Friendly Content.",
    description:
      "Specializing in local SEO, technical SEO, search-friendly content development, content optimization, and strategies that help businesses improve their online visibility and reach their target audiences.",
    linkedin: "https://www.linkedin.com/in/masooma-batool-438349361/",
    email: "batool924009@gmail.com",
    photo: "/team/masooma.jpg",
    accent: "from-[#7B61FF] via-[#4F7FFF] to-[#00C6FF]",
    glow: "rgba(123,97,255,0.45)",
    tag: "SEO & CONTENT",
    objectPosition: "center 15%",
  },
  {
    id: 3,
    name: "Urooba Maryam Qureshi",
    designation: "Social Media Creative & Content Specialist",
    headline: "Creative Content | Social Media Management | AI-Assisted Video Editing | Digital Growth",
    description:
      "Social media post designing through Canva and AI tools. Creative designs using existing themes and original concepts. Content optimization, SEO, engaging captions, lead generation, video editing, and exploring AI agents for creative content production.",
    linkedin: "https://www.linkedin.com/in/urooba-maryam-qureshi-ba365a409/",
    email: "umqureshi.official112@gmail.com",
    photo: "/team/urooba.jpg",
    accent: "from-[#00C6FF] via-[#7B61FF] to-[#4F7FFF]",
    glow: "rgba(0,198,255,0.4)",
    tag: "CREATIVE & MEDIA",
    objectPosition: "center 8%",
  },
];

function TeamMemberCard({
  member,
  index,
}: {
  member: (typeof TEAM_MEMBERS)[number];
  index: number;
}) {
  const [imgErr, setImgErr] = useState(false);

  return (
    <Reveal delay={index * 0.12}>
      <div className="group relative rounded-3xl overflow-hidden" style={{ contain: "layout style" }}>
        {/* animated gradient border shell */}
        <div
          className="absolute inset-0 rounded-3xl opacity-70 group-hover:opacity-100 transition-opacity duration-700"
          style={{
            padding: "1.5px",
            background: `conic-gradient(from var(--border-angle, 0deg), #4F7FFF, #7B61FF, #00C6FF, #2952CC, #4F7FFF)`,
            animation: "border-spin 4s linear infinite",
            WebkitMask:
              "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
          }}
        />

        {/* card body */}
        <div className="relative rounded-3xl glass overflow-hidden">
          {/* background glow */}
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
            style={{
              background: `radial-gradient(ellipse 60% 60% at 80% 50%, ${member.glow}, transparent)`,
            }}
          />
          <div className="absolute inset-0 opacity-20 pointer-events-none" style={{
            background: `radial-gradient(ellipse 40% 50% at 20% 50%, ${member.glow}, transparent)`,
          }} />

          <div className="relative flex flex-col lg:flex-row items-center lg:items-stretch gap-0">
            {/* ── LEFT: text content ── */}
            <div className="flex-1 p-8 sm:p-10 flex flex-col justify-center order-2 lg:order-1">
              {/* tag */}
              <div className="inline-flex w-fit items-center gap-2 mb-5">
                <span
                  className={`text-[10px] tracking-[0.25em] font-bold uppercase px-3 py-1 rounded-full bg-gradient-to-r ${member.accent} text-white`}
                >
                  {member.tag}
                </span>
              </div>

              {/* name */}
              <h3 className="text-2xl sm:text-3xl font-semibold leading-tight">
                {member.name}
              </h3>

              {/* designation */}
              <p className="mt-2 text-sm font-medium text-[#7FA8FF]">
                {member.designation}
              </p>

              {/* divider */}
              <div className={`mt-4 h-px w-16 bg-gradient-to-r ${member.accent}`} />

              {/* headline */}
              <p className="mt-4 text-white/80 text-sm leading-relaxed italic">
                "{member.headline}"
              </p>

              {/* description */}
              <p className="mt-4 text-white/60 text-sm leading-relaxed">
                {member.description}
              </p>

              {/* contact links */}
              <div className="mt-6 flex items-center gap-3">
                <a
                  href={member.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${member.name} on LinkedIn`}
                  className="group/btn flex items-center gap-2 px-4 py-2.5 rounded-xl glass hover:bg-white/10 transition text-sm font-medium"
                >
                  <Linkedin className="h-4 w-4 text-[#7FA8FF] group-hover/btn:text-white transition" />
                  <span className="text-white/70 group-hover/btn:text-white transition">LinkedIn</span>
                </a>
                <a
                  href={`mailto:${member.email}`}
                  aria-label={`Email ${member.name}`}
                  className="group/btn flex items-center gap-2 px-4 py-2.5 rounded-xl glass hover:bg-white/10 transition text-sm font-medium"
                >
                  <Mail className="h-4 w-4 text-[#7FA8FF] group-hover/btn:text-white transition" />
                  <span className="text-white/70 group-hover/btn:text-white transition hidden sm:inline">
                    {member.email}
                  </span>
                  <span className="text-white/70 group-hover/btn:text-white transition sm:hidden">
                    Email
                  </span>
                </a>
              </div>
            </div>

            {/* ── RIGHT: photo ── */}
            <div className="relative shrink-0 w-full lg:w-72 xl:w-80 flex items-center justify-center order-1 lg:order-2 pt-10 pb-6 lg:py-10 px-8 lg:px-6">
              {/* ambient glow behind photo */}
              <div
                className="absolute inset-0 opacity-50 pointer-events-none"
                style={{
                  background: `radial-gradient(ellipse 70% 70% at 50% 50%, ${member.glow}, transparent)`,
                }}
              />

              {/* portrait wrapper */}
              <div className="relative group/photo">
                {/* spinning gradient ring */}
                <div
                  className="absolute -inset-[3px] rounded-full opacity-80 group-hover/photo:opacity-100 transition-opacity duration-500"
                  style={{
                    background: `conic-gradient(from 0deg, #4F7FFF, #7B61FF, #00C6FF, #2952CC, #4F7FFF)`,
                    animation: "border-spin 3s linear infinite",
                  }}
                />
                {/* soft glow ring */}
                <div
                  className="absolute -inset-2 rounded-full blur-xl opacity-50 group-hover/photo:opacity-80 transition-opacity duration-500"
                  style={{
                    background: `conic-gradient(from 0deg, #4F7FFF, #7B61FF, #00C6FF, #2952CC, #4F7FFF)`,
                    animation: "border-spin 3s linear infinite",
                  }}
                />

                {/* photo itself */}
                <div className="relative h-52 w-52 sm:h-64 sm:w-64 rounded-full overflow-hidden group-hover/photo:scale-[1.03] transition-transform duration-500 ease-out">
                  {!imgErr ? (
                    <img
                      src={member.photo}
                      alt={`${member.name} — ${member.designation}`}
                      className="h-full w-full object-cover"
                      style={{ objectPosition: member.objectPosition }}
                      onError={() => setImgErr(true)}
                      loading="lazy"
                    />
                  ) : (
                    /* styled placeholder when photo not yet uploaded */
                    <div
                      className={`h-full w-full bg-gradient-to-br ${member.accent} flex flex-col items-center justify-center gap-2`}
                    >
                      <Users className="h-14 w-14 text-white/70" />
                      <span className="text-xs text-white/60 text-center px-3 leading-tight">
                        {member.name.split(" ")[0]}
                      </span>
                    </div>
                  )}
                  {/* inner vignette */}
                  <div className="absolute inset-0 rounded-full shadow-[inset_0_0_30px_rgba(0,0,0,0.5)]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

function Team() {
  return (
    <Section id="team" className="relative">
      {/* subtle background grid */}
      <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none" />

      {/* large ambient orbs */}
      <div className="absolute top-0 left-1/4 h-96 w-96 rounded-full bg-[#4F7FFF]/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-[#7B61FF]/10 blur-[120px] pointer-events-none" />

      <div className="relative mx-auto max-w-5xl px-6">
        {/* heading */}
        <Reveal>
          <div className="text-center max-w-3xl mx-auto">
            <div className="text-xs tracking-[0.3em] text-[#4F7FFF] uppercase">The Team</div>
            <h2 className="mt-4 text-4xl sm:text-5xl font-semibold leading-tight">
              Meet the minds behind{" "}
              <span className="text-gradient">Vortelixa AI</span>
            </h2>
            <p className="mt-5 text-white/60 max-w-xl mx-auto leading-relaxed">
              Driven by innovation. Powered by intelligence. Building technology for tomorrow.
            </p>
          </div>
        </Reveal>

        {/* member cards */}
        <div className="mt-16 flex flex-col gap-8">
          {TEAM_MEMBERS.map((member, i) => (
            <TeamMemberCard key={member.id} member={member} index={i} />
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ---------- Process ---------- */

const PROCESS = [
  { icon: Compass, t: "Discovery" }, { icon: Phone, t: "Consultation" }, { icon: Search, t: "Research" },
  { icon: PenTool, t: "Design" }, { icon: Code2, t: "Development" }, { icon: Cpu, t: "AI Integration" },
  { icon: TestTube2, t: "Testing" }, { icon: CloudUpload, t: "Deployment" }, { icon: LifeBuoy, t: "Support" },
];

function Process() {
  return (
    <Section id="process" className="relative">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="max-w-3xl">
            <div className="text-xs tracking-[0.3em] text-[#4F7FFF] uppercase">Process</div>
            <h2 className="mt-4 text-4xl sm:text-5xl font-semibold">A proven 9-step delivery framework</h2>
          </div>
        </Reveal>
        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {PROCESS.map((p, i) => (
            <Reveal key={p.t} delay={i * 0.04}>
              <div className="glass rounded-2xl p-6 relative overflow-hidden group hover:border-[#4F7FFF]/40 transition">
                <div className="absolute top-4 right-5 text-6xl font-semibold text-white/5 group-hover:text-[#4F7FFF]/20 transition">{String(i + 1).padStart(2, "0")}</div>
                <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-[#4F7FFF]/30 to-[#2952CC]/30 grid place-items-center">
                  <p.icon className="h-5 w-5 text-[#7FA8FF]" />
                </div>
                <div className="mt-4 text-lg font-semibold">{p.t}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ---------- Testimonials ---------- */

const TESTIMONIALS = [
  { n: "Amelia Chen", r: "CEO, Northwind Retail", q: "Vortelixa's AI agent replaced our entire tier-1 support in 6 weeks. ROI in month two." },
  { n: "Rahul Verma", r: "COO, Skyline Health", q: "Their team shipped our patient portal and mobile app faster than anyone we've worked with." },
  { n: "Sofia Martins", r: "Founder, LumenSaaS", q: "The pricing AI they built lifted trial-to-paid conversion by 34%. Genuinely elite." },
  { n: "David Park", r: "VP Ops, Vector Logistics", q: "Automation flows saved us 1,800 hours in Q1. Feels like we've hired a second engineering team." },
  { n: "Nadia Al-Farsi", r: "Product Lead, HelioBank", q: "Enterprise-grade quality with startup speed. Rare combination." },
];

function Testimonials() {
  const doubled = [...TESTIMONIALS, ...TESTIMONIALS];
  return (
    <Section className="overflow-hidden">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="text-center max-w-3xl mx-auto">
            <div className="text-xs tracking-[0.3em] text-[#4F7FFF] uppercase">Testimonials</div>
            <h2 className="mt-4 text-4xl sm:text-5xl font-semibold">Loved by ambitious teams</h2>
          </div>
        </Reveal>
      </div>
      <div className="mt-14 relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#03082B] to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#03082B] to-transparent z-10" />
        <div className="flex gap-6" style={{ animation: "marquee 45s linear infinite", width: "max-content" }}>
          {doubled.map((t, i) => (
            <div key={i} className="w-[360px] shrink-0 rounded-3xl glass p-6">
              <div className="flex gap-0.5 text-[#7FA8FF]">
                {Array.from({ length: 5 }).map((_, k) => <Star key={k} className="h-4 w-4 fill-current" />)}
              </div>
              <p className="mt-4 text-white/85 leading-relaxed">"{t.q}"</p>
              <div className="mt-5 flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#4F7FFF] to-[#2952CC]" />
                <div>
                  <div className="text-sm font-semibold">{t.n}</div>
                  <div className="text-xs text-white/60">{t.r}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ---------- Lead form ---------- */

const PACKAGE_MAP: Record<string, { name: string; price: number }[]> = {
  "AI Agents": [{ name: "Starter", price: 80 }, { name: "Professional", price: 150 }, { name: "Enterprise", price: 250 }],
  "Website Development": [{ name: "Starter", price: 90 }, { name: "Professional", price: 150 }, { name: "Enterprise", price: 250 }],
  "Mobile Apps": [{ name: "Starter", price: 300 }, { name: "Professional", price: 500 }, { name: "Enterprise", price: 850 }],
  "Custom Software": [{ name: "Discovery", price: 0 }],
};

function LeadForm() {
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string>("");
  const [data, setData] = useState({
    name: "", company: "", email: "", whatsapp: "", country: "",
    service: "", pkg: "", budget: "", timeline: "", description: "", features: "", notes: "",
  });
  const steps = ["About You", "Service", "Package", "Project Details"];
  const canNext = () => {
    if (step === 0) return data.name.trim() && data.email.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) && data.whatsapp.trim() && data.country.trim();
    if (step === 1) return data.service;
    if (step === 2) return data.pkg;
    return true;
  };
  
  const submit = async () => {
    setStatus('loading');
    setError("");

    const result = await sendLeadEmail(data);
    
    if (result.success) {
      setStatus('success');
    } else {
      setError(result.message);
      setStatus('error');
    }
  };

  const update = (k: keyof typeof data, v: string) => setData(d => ({ ...d, [k]: v }));
  const pkgs = data.service ? PACKAGE_MAP[data.service] || [] : [];

  return (
    <Section id="lead" className="relative">
      <div className="mx-auto max-w-5xl px-6">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto">
            <div className="text-xs tracking-[0.3em] text-[#4F7FFF] uppercase">Start Your Project</div>
            <h2 className="mt-4 text-4xl sm:text-5xl font-semibold">Tell us about your vision</h2>
            <p className="mt-4 text-white/70">Four quick steps. We'll respond within one business day.</p>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-12 rounded-3xl glass p-6 sm:p-10 glow-purple">
            {/* progress */}
            <div className="flex items-center gap-2">
              {steps.map((s, i) => (
                <div key={s} className="flex-1">
                  <div className="flex items-center gap-2">
                    <div className={`h-8 w-8 rounded-full grid place-items-center text-xs font-semibold ${i <= step ? "bg-gradient-to-br from-[#4F7FFF] to-[#2952CC] text-white" : "bg-white/5 text-white/50"}`}>
                      {i + 1}
                    </div>
                    <div className={`hidden sm:block text-xs ${i <= step ? "text-white" : "text-white/40"}`}>{s}</div>
                  </div>
                  {i < steps.length - 1 && (
                    <div className="h-0.5 mt-3 bg-white/5 relative overflow-hidden rounded-full">
                      <div className={`absolute inset-y-0 left-0 bg-gradient-to-r from-[#4F7FFF] to-[#2952CC] transition-all`} style={{ width: i < step ? "100%" : "0%" }} />
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-10 min-h-[280px]">
              <AnimatePresence mode="wait">
                {status === 'success' ? (
                  <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-16">
                    <div className="mx-auto h-20 w-20 rounded-full bg-gradient-to-br from-[#4F7FFF] to-[#2952CC] grid place-items-center glow-blue">
                      <Check className="h-10 w-10 text-white" />
                    </div>
                    <h3 className="mt-6 text-2xl font-semibold">Request received</h3>
                    <p className="mt-2 text-white/70">Our team will reach out within one business day.</p>
                  </motion.div>
                ) : (
                  <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
                    {status === 'error' && step === steps.length - 1 && (
                      <div className="mb-4 text-red-400 text-sm bg-red-950/30 p-3 rounded-xl border border-red-800/50">
                        {error}
                      </div>
                    )}
                    {step === 0 && (
                      <div className="grid sm:grid-cols-2 gap-4">
                        <Field label="Full Name" val={data.name} onChange={v => update("name", v)} />
                        <Field label="Company Name" val={data.company} onChange={v => update("company", v)} />
                        <Field label="Email" type="email" val={data.email} onChange={v => update("email", v)} />
                        <Field label="WhatsApp Number" val={data.whatsapp} onChange={v => update("whatsapp", v)} />
                        <Field label="Country" val={data.country} onChange={v => update("country", v)} className="sm:col-span-2" />
                      </div>
                    )}
                    {step === 1 && (
                      <div className="grid sm:grid-cols-2 gap-3">
                        {Object.keys(PACKAGE_MAP).map(s => (
                          <button key={s} onClick={() => { update("service", s); update("pkg", ""); }}
                            className={`text-left rounded-2xl p-5 border transition ${data.service === s ? "border-[#4F7FFF] bg-[#4F7FFF]/10" : "border-white/10 hover:border-white/30"}`}>
                            <div className="font-semibold">{s}</div>
                            <div className="text-xs text-white/60 mt-1">Tailored engagement</div>
                          </button>
                        ))}
                      </div>
                    )}
                    {step === 2 && (
                      <div className="grid sm:grid-cols-3 gap-3">
                        {pkgs.map(p => (
                          <button key={p.name} onClick={() => update("pkg", p.name)}
                            className={`rounded-2xl p-5 border transition text-left ${data.pkg === p.name ? "border-[#4F7FFF] bg-[#4F7FFF]/10" : "border-white/10 hover:border-white/30"}`}>
                            <div className="text-sm text-white/60">{p.name}</div>
                            <div className="mt-2 text-2xl font-semibold text-gradient">{p.price ? `$${p.price}` : "Custom"}</div>
                          </button>
                        ))}
                      </div>
                    )}
                    {step === 3 && (
                      <div className="grid sm:grid-cols-2 gap-4">
                        <Field label="Budget" val={data.budget} onChange={v => update("budget", v)} />
                        <Field label="Timeline" val={data.timeline} onChange={v => update("timeline", v)} />
                        <Field label="Project Description" val={data.description} onChange={v => update("description", v)} textarea className="sm:col-span-2" />
                        <Field label="Features Required" val={data.features} onChange={v => update("features", v)} textarea className="sm:col-span-2" />
                        <Field label="Additional Notes" val={data.notes} onChange={v => update("notes", v)} textarea className="sm:col-span-2" />
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {status !== 'success' && (
              <div className="mt-8 flex items-center justify-between">
                <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0 || status === 'loading'}
                  className="px-5 py-2.5 rounded-xl glass disabled:opacity-30 hover:bg-white/10 transition">Back</button>
                {step < steps.length - 1 ? (
                  <button onClick={() => canNext() && setStep(s => s + 1)} disabled={!canNext() || status === 'loading'}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#4F7FFF] to-[#2952CC] text-white font-semibold disabled:opacity-40 flex items-center gap-2">
                    Continue <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button onClick={submit} disabled={status === 'loading'}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#4F7FFF] to-[#2952CC] text-white font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                    {status === 'loading' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
                      </>
                    ) : (
                      <>
                        Submit Request <Rocket className="h-4 w-4" />
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </Section>
  );
}

function Field({ label, val, onChange, type = "text", textarea = false, className = "" }: {
  label: string; val: string; onChange: (v: string) => void; type?: string; textarea?: boolean; className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="text-xs uppercase tracking-widest text-white/60">{label}</span>
      {textarea ? (
        <textarea value={val} onChange={e => onChange(e.target.value)} rows={3}
          className="mt-2 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-white/30 focus:border-[#4F7FFF] focus:outline-none focus:ring-2 focus:ring-[#4F7FFF]/30 transition" />
      ) : (
        <input type={type} value={val} onChange={e => onChange(e.target.value)}
          className="mt-2 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-white/30 focus:border-[#4F7FFF] focus:outline-none focus:ring-2 focus:ring-[#4F7FFF]/30 transition" />
      )}
    </label>
  );
}

/* ---------- Contact ---------- */

function Contact() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [form, setForm] = useState({ name: "", whatsapp: "", email: "", message: "" });
  const [error, setError] = useState<string>("");

  // Basic validation
  const validateForm = () => {
    if (!form.name.trim()) return "Please enter your full name";
    if (!form.whatsapp.trim()) return "Please enter your WhatsApp number";
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return "Please enter a valid email address";
    if (!form.message.trim()) return "Please enter a message";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      setStatus('error');
      return;
    }

    setStatus('loading');
    setError("");

    const result = await sendContactEmail(form);
    
    if (result.success) {
      setStatus('success');
      // Reset form after 3 seconds
      setTimeout(() => {
        setForm({ name: "", whatsapp: "", email: "", message: "" });
        setStatus('idle');
      }, 5000);
    } else {
      setError(result.message);
      setStatus('error');
    }
  };

  return (
    <Section id="contact" className="relative">
      <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none" />
      <div className="mx-auto max-w-7xl px-6 grid lg:grid-cols-2 gap-12 items-center relative">
        <Reveal>
          <div>
            <div className="text-xs tracking-[0.3em] text-[#4F7FFF] uppercase">Contact</div>
            <h2 className="mt-4 text-4xl sm:text-5xl font-semibold leading-tight">
              Let's turn your ideas <span className="text-gradient">into reality</span>.
            </h2>
            <p className="mt-5 text-white/70 max-w-md">
              Ready to build your next AI solution? Contact Vortelixa AI today and let's turn your ideas into reality.
            </p>
            <div className="mt-8 space-y-3">
              <a href="mailto:vortelixaai@gmail.com" className="flex items-center gap-3 glass rounded-2xl px-5 py-4 hover:bg-white/10 transition">
                <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-[#4F7FFF] to-[#2952CC] grid place-items-center">
                  <Mail className="h-5 w-5 text-white" />
                </div>
                <div>
                  <div className="text-xs text-white/60 uppercase tracking-widest">Email</div>
                  <div className="font-semibold">vortelixaai@gmail.com</div>
                </div>
              </a>
              <div className="flex items-center gap-3 glass rounded-2xl px-5 py-4">
                <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-[#2952CC] to-[#4F7FFF] grid place-items-center">
                  <Zap className="h-5 w-5 text-white" />
                </div>
                <div>
                  <div className="text-xs text-white/60 uppercase tracking-widest">Response Time</div>
                  <div className="font-semibold">Within 1 business day</div>
                </div>
              </div>
              <div className="mt-6">
                <div className="text-xs text-white/60 uppercase tracking-widest mb-3">Follow Us</div>
                <div className="flex gap-3">
                  <a href="https://www.facebook.com/vortelixaai/" target="_blank" rel="noopener noreferrer" className="h-11 w-11 rounded-xl glass grid place-items-center hover:bg-white/10 transition">
                    <Facebook className="h-5 w-5" />
                  </a>
                  <a href="https://www.instagram.com/vortelixaai/" target="_blank" rel="noopener noreferrer" className="h-11 w-11 rounded-xl glass grid place-items-center hover:bg-white/10 transition">
                    <Instagram className="h-5 w-5" />
                  </a>
                  <a href="https://www.linkedin.com/company/135245977/" target="_blank" rel="noopener noreferrer" className="h-11 w-11 rounded-xl glass grid place-items-center hover:bg-white/10 transition">
                    <Linkedin className="h-5 w-5" />
                  </a>
                  <a href="https://www.pinterest.com/vortelixaai/" target="_blank" rel="noopener noreferrer" className="h-11 w-11 rounded-xl glass grid place-items-center hover:bg-white/10 transition">
                    <Pin className="h-5 w-5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl glass p-8 glow-blue"
          >
            <AnimatePresence mode="wait">
              {status === 'success' ? (
                <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-10">
                  <div className="mx-auto h-16 w-16 rounded-full bg-gradient-to-br from-[#4F7FFF] to-[#2952CC] grid place-items-center">
                    <Check className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="mt-5 text-xl font-semibold">Message sent</h3>
                  <p className="mt-1 text-white/70 text-sm">We'll get back to you shortly.</p>
                </motion.div>
              ) : (
                <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid gap-4">
                  {status === 'error' && (
                    <div className="text-red-400 text-sm bg-red-950/30 p-3 rounded-xl border border-red-800/50">
                      {error}
                    </div>
                  )}
                  <Field label="Full Name" val={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} />
                  <Field label="WhatsApp Number" val={form.whatsapp} onChange={v => setForm(f => ({ ...f, whatsapp: v }))} />
                  <Field label="Email Address" type="email" val={form.email} onChange={v => setForm(f => ({ ...f, email: v }))} />
                  <Field label="Message" val={form.message} onChange={v => setForm(f => ({ ...f, message: v }))} textarea />
                  <button 
                    type="submit" 
                    disabled={status === 'loading'}
                    className="mt-2 inline-flex justify-center items-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-[#4F7FFF] to-[#2952CC] text-white font-semibold hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {status === 'loading' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Sending...
                      </>
                    ) : (
                      <>
                        Send Message <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </Reveal>
      </div>
    </Section>
  );
}

/* ---------- Footer ---------- */

function Footer() {
  return (
    <footer className="relative border-t border-white/5 bg-[#020619]/80">
      <div className="mx-auto max-w-7xl px-6 py-14 grid md:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="text-sm font-semibold text-gradient">Vortelixa Ai</div>
          </div>
          <p className="mt-4 text-sm text-white/60 max-w-xs">Intelligent AI solutions, automation, and custom software for ambitious businesses.</p>
          <div className="mt-4 flex gap-3">
            <a href="https://www.facebook.com/vortelixaai/" target="_blank" rel="noopener noreferrer" className="h-9 w-9 rounded-lg glass grid place-items-center hover:bg-white/10 transition">
              <Facebook className="h-4 w-4" />
            </a>
            <a href="https://www.instagram.com/vortelixaai/" target="_blank" rel="noopener noreferrer" className="h-9 w-9 rounded-lg glass grid place-items-center hover:bg-white/10 transition">
              <Instagram className="h-4 w-4" />
            </a>
            <a href="https://www.linkedin.com/company/135245977/" target="_blank" rel="noopener noreferrer" className="h-9 w-9 rounded-lg glass grid place-items-center hover:bg-white/10 transition">
              <Linkedin className="h-4 w-4" />
            </a>
            <a href="https://www.pinterest.com/vortelixaai/" target="_blank" rel="noopener noreferrer" className="h-9 w-9 rounded-lg glass grid place-items-center hover:bg-white/10 transition">
              <Pin className="h-4 w-4" />
            </a>
          </div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-white/50">Services</div>
          <ul className="mt-4 space-y-2 text-sm text-white/75">
            <li>AI Agents</li><li>Automation</li><li>Web Development</li><li>Mobile Apps</li><li>Custom Software</li>
          </ul>
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-white/50">Company</div>
          <ul className="mt-4 space-y-2 text-sm text-white/75">
            <li><a href="#about" className="hover:text-white">About</a></li>
            <li><a href="#portfolio" className="hover:text-white">Portfolio</a></li>
            <li><a href="#process" className="hover:text-white">Process</a></li>
            <li><a href="#pricing" className="hover:text-white">Pricing</a></li>
            <li><a href="#blog" className="hover:text-white">Blog</a></li>
          </ul>
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-white/50">Contact</div>
          <ul className="mt-4 space-y-2 text-sm text-white/75">
            <li><a href="mailto:vortelixaai@gmail.com" className="hover:text-white">vortelixaai@gmail.com</a></li>
            <li>24/7 Support</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5 py-5 text-center text-xs text-white/40">
        © {new Date().getFullYear()} Vortelixa Ai. All rights reserved.
      </div>
    </footer>
  );
}

/* ---------- Scroll progress ---------- */

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const w = useSpring(scrollYProgress, { stiffness: 120, damping: 20 });
  return (
    <motion.div style={{ scaleX: w, transformOrigin: "0 50%" }} className="fixed top-0 inset-x-0 z-[60] h-0.5 bg-gradient-to-r from-[#4F7FFF] via-[#7FA8FF] to-[#2952CC]" />
  );
}

/* ---------- Cursor glow ---------- */

function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onMove = (e: MouseEvent) => {
      el.style.transform = `translate(${e.clientX - 200}px, ${e.clientY - 200}px)`;
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);
  return (
    <div ref={ref} className="pointer-events-none fixed top-0 left-0 z-0 h-[400px] w-[400px] rounded-full opacity-40 blur-3xl hidden md:block"
      style={{ background: "radial-gradient(circle, rgba(70,120,255,0.35), transparent 60%)" }} />
  );
}

/* ---------- Blog Section ---------- */

function BlogCard({ post }: { post: BlogPost }) {
  return (
    <Link
      to="/blog/$id"
      params={{ id: post.id }}
      className="group block glass rounded-3xl overflow-hidden hover:border-[#4F7FFF]/40 transition"
    >
      {/* Cover */}
      <div className="relative aspect-[16/9] overflow-hidden bg-white/5">
        {post.coverImage ? (
          <img
            src={post.coverImage}
            alt={post.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          />
        ) : (
          <div className="absolute inset-0 grid-bg opacity-60 flex items-center justify-center">
            <BookOpen className="h-10 w-10 text-white/10" />
          </div>
        )}
        {post.category && (
          <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold bg-[#4F7FFF]/80 text-white backdrop-blur-sm">
            {post.category}
          </span>
        )}
      </div>
      {/* Body */}
      <div className="p-6">
        <div className="flex items-center gap-3 text-xs text-white/40 mb-3">
          <span className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {new Date(post.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </span>
          {post.tags.length > 0 && (
            <span className="flex items-center gap-1">
              <Tag className="h-3.5 w-3.5" />
              {post.tags.slice(0, 2).join(", ")}
            </span>
          )}
        </div>
        <h3 className="text-lg font-semibold text-white leading-snug group-hover:text-[#7FA8FF] transition line-clamp-2">
          {post.title}
        </h3>
        {post.excerpt && (
          <p className="mt-2 text-sm text-white/55 line-clamp-2">{post.excerpt}</p>
        )}
        <div className="mt-4 flex items-center gap-1.5 text-sm text-[#4F7FFF] font-medium">
          Read more <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition" />
        </div>
      </div>
    </Link>
  );
}

function BlogSection() {
  const [posts, setPosts] = useState<BlogPost[]>([]);

  const refresh = useCallback(async () => {
    try { setPosts(await getPublishedPosts()); } catch { /* silent */ }
  }, []);

  useEffect(() => {
    refresh();
    // Re-fetch when tab becomes visible (user switches back from admin)
    const onVisible = () => { if (document.visibilityState === "visible") refresh(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refresh]);

  if (posts.length === 0) return null;

  return (
    <Section id="blog">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-14">
            <div>
              <div className="text-xs tracking-[0.3em] text-[#4F7FFF] uppercase">Blog</div>
              <h2 className="mt-4 text-4xl sm:text-5xl font-semibold">
                Insights &amp; updates
              </h2>
              <p className="mt-3 text-white/60 max-w-xl">
                Ideas, guides, and news from the Vortelixa Ai team.
              </p>
            </div>
          </div>
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post, i) => (
            <Reveal key={post.id} delay={i * 0.07}>
              <BlogCard post={post} />
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ---------- Page ---------- */

export function VortelixaLanding() {
  useEffect(() => {
    initEmailJS();
  }, []);

  return (
    <div className="relative min-h-screen bg-[#03082B] text-white">
      <ScrollProgress />
      <CursorGlow />
      <Nav />
      <main className="relative z-10">
        <Hero />
        <Marquee />
        <About />
        <Services />
        <Pricing />
        <Portfolio />
        <Team />
        <Process />
        <Testimonials />
        <BlogSection />
        <LeadForm />
        <Contact />
      </main>
      <Footer />
      {/* Floating action */}
      <a href="#lead" className="fixed bottom-6 right-6 z-50 md:hidden inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-[#4F7FFF] to-[#2952CC] text-white font-semibold shadow-2xl glow-blue">
        <Rocket className="h-4 w-4" /> Start
      </a>
    </div>
  );
}
