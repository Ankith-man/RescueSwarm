import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Activity, AlertTriangle, Ambulance, ArrowRight, BadgeCheck, BarChart3, BellRing, Bike,
  Boxes, CheckCircle2, ChevronRight, ClipboardCheck, CloudRain, Command, Compass, Cpu,
  Crosshair, Database, Droplets, X, Eye, EyeOff, Flame, GitBranch, HeartPulse, Package,
  PackageCheck, Plane, Radio, RefreshCw, RotateCcw, Route as RouteIcon, Send, ShieldCheck,
  Siren, Sparkles, Target, Timer, Truck, Waves, Wind, ZoomIn, ZoomOut, MessageSquare,
  LifeBuoy, Wrench, Lock, User, Mail, MapPin, Layers, LogOut, Rocket, TrendingUp, Clock,
} from 'lucide-react';

/* ============================================================
   THEME + CONSTANTS
   ============================================================ */
const C = {
  bg: '#050B18',
  card: '#0B1426',
  cyan: '#22D3EE',
  blue: '#38BDF8',
  emerald: '#34D399',
  red: '#F87171',
  amber: '#FBBF24',
  slate: '#94A3B8',
};

const AGENTS = {
  WTH: { id: 'WTH-AI', name: 'Weather Intelligence Agent', icon: CloudRain, color: C.blue },
  SUP: { id: 'SUP-AI', name: 'Supply Management Agent', icon: Boxes, color: C.emerald },
  RTE: { id: 'RTE-AI', name: 'Route Optimization Agent', icon: RouteIcon, color: C.amber },
  REQ: { id: 'REQ-AI', name: 'Emergency Request Agent', icon: Siren, color: C.red },
  LOG: { id: 'LOG-AI', name: 'Logistics Coordinator Agent', icon: Compass, color: C.cyan },
};

const SUPPLY_CATEGORIES = [
  { id: 'water',   name: 'Drinking Water',       icon: Droplets,  unit: 'crates', wh: { 'WH-01': 4200, 'WH-02': 3100 }, required: 9000 },
  { id: 'food',    name: 'Food Packages',        icon: Package,   unit: 'kits',   wh: { 'WH-01': 3600, 'WH-02': 2400 }, required: 7500 },
  { id: 'aid',     name: 'First-Aid Kits',       icon: HeartPulse, unit: 'kits',  wh: { 'WH-01': 850,  'WH-02': 600 },  required: 1600 },
  { id: 'meds',    name: 'Essential Medicines',  icon: ClipboardCheck, unit: 'units', wh: { 'WH-01': 1200, 'WH-02': 900 }, required: 1800 },
  { id: 'blanket', name: 'Blankets',             icon: Layers,    unit: 'units',  wh: { 'WH-01': 2200, 'WH-02': 1500 }, required: 4200 },
  { id: 'equip',   name: 'Emergency Equipment',  icon: Wrench,    unit: 'sets',   wh: { 'WH-01': 400,  'WH-02': 350 },  required: 900 },
];

const INITIAL_SECTORS = [
  { id: 'S1', name: 'Deccan Flood Sector',  severity: 'CRITICAL', x: 30, y: 35, rainfall: 214, wind: 68,  population: 42000, waterLevel: '2.4m above danger' },
  { id: 'S2', name: 'Kukatpally Lowlands',  severity: 'CRITICAL', x: 55, y: 22, rainfall: 187, wind: 61,  population: 28500, waterLevel: '1.9m above danger' },
  { id: 'S3', name: 'Miyapur Corridor',     severity: 'WARNING',  x: 72, y: 48, rainfall: 96,  wind: 44,  population: 15800, waterLevel: '0.8m above danger' },
  { id: 'S4', name: 'Gachibowli Ridge',     severity: 'SAFE',     x: 18, y: 66, rainfall: 22,  wind: 18,  population: 9200,  waterLevel: 'below danger' },
  { id: 'S5', name: 'Begumpet Basin',       severity: 'WARNING',  x: 47, y: 58, rainfall: 118, wind: 52,  population: 21000, waterLevel: '1.1m above danger' },
  { id: 'S6', name: 'Charminar Old City',   severity: 'WARNING',  x: 38, y: 80, rainfall: 84,  wind: 39,  population: 33400, waterLevel: '0.6m above danger' },
];

const FACILITIES = [
  { id: 'WH-01', name: 'WH-01 Central Logistics Hub', kind: 'WAREHOUSE', x: 14, y: 14, capacity: '12,000 units' },
  { id: 'WH-02', name: 'WH-02 Eastern Depot',         kind: 'WAREHOUSE', x: 86, y: 18, capacity: '9,500 units' },
  { id: 'RC-1',  name: 'RC-1 Relief Center North',    kind: 'RELIEF CENTER', x: 62, y: 76, capacity: '2,400 sheltered' },
  { id: 'RC-2',  name: 'RC-2 Relief Center South',    kind: 'RELIEF CENTER', x: 24, y: 50, capacity: '1,800 sheltered' },
];

const INITIAL_VEHICLES = [
  { id: 'RV-01', name: 'Ambulance Alpha',    type: 'AMBULANCE',    x: 14, y: 14, status: 'AVAILABLE', hub: 'WH-01', target: null, mission: null },
  { id: 'RV-02', name: 'Rescue Truck Bravo', type: 'RESCUE TRUCK', x: 40, y: 26, status: 'IN_TRANSIT', hub: 'WH-01', target: { x: 55, y: 22 }, mission: 'SOS-1002' },
  { id: 'RV-03', name: 'Supply Lorry Charlie', type: 'SUPPLY LORRY', x: 86, y: 18, status: 'AVAILABLE', hub: 'WH-02', target: null, mission: null },
  { id: 'RV-04', name: 'Swift Rescue Boat',  type: 'RESCUE BOAT',  x: 14, y: 14, status: 'AVAILABLE', hub: 'WH-01', target: null, mission: null },
  { id: 'RV-05', name: 'Ambulance Echo',     type: 'AMBULANCE',    x: 86, y: 18, status: 'AVAILABLE', hub: 'WH-02', target: null, mission: null },
  { id: 'RV-06', name: 'Drone Unit Foxtrot', type: 'DRONE UNIT',   x: 62, y: 76, status: 'AVAILABLE', hub: 'RC-1', target: null, mission: null },
  { id: 'RV-07', name: 'Heavy Rescue Golf',  type: 'RESCUE TRUCK', x: 86, y: 18, status: 'MAINTENANCE', hub: 'WH-02', target: null, mission: null },
  { id: 'RV-08', name: 'Water Purifier Unit', type: 'PURIFIER UNIT', x: 62, y: 76, status: 'AVAILABLE', hub: 'RC-1', target: null, mission: null },
];

const INITIAL_SOS = [
  { id: 'SOS-1001', requester: 'Akshaya Colony Ward Officer', sector: 'S1', location: 'Akshaya Colony, near canal bank', x: 33, y: 39,
    type: 'FLOOD STRANDING', people: 42, supplies: { water: 120, food: 80, meds: 30 }, priority: 'CRITICAL', status: 'TRIAGE', createdAt: Date.now() - 1000 * 60 * 34 },
  { id: 'SOS-1002', requester: 'Kukatpally Relief NGO', sector: 'S2', location: 'Kukatpally Housing Board', x: 57, y: 26,
    type: 'SUPPLY DROP', people: 120, supplies: { food: 150, blanket: 100 }, priority: 'HIGH', status: 'DISPATCHED', createdAt: Date.now() - 1000 * 60 * 78 },
  { id: 'SOS-1003', requester: 'Begumpet Clinic', sector: 'S5', location: 'Begumpet Basin Health Post', x: 49, y: 61,
    type: 'MEDICAL EVAC', people: 18, supplies: { aid: 25 }, priority: 'MEDIUM', status: 'DELIVERED', createdAt: Date.now() - 1000 * 60 * 140 },
];

const ROUTES = [
  { id: 'R-01', name: 'WH-01 to Akshaya Colony',   from: 'WH-01', to: { x: 33, y: 39 }, status: 'VERIFIED_SAFE',      distance: '8.2 km', waypoints: [[14, 14], [22, 24], [33, 39]] },
  { id: 'R-02', name: 'WH-01 to Kukatpally',       from: 'WH-01', to: { x: 57, y: 26 }, status: 'BLOCKED_FLOODED',   distance: '11.6 km', waypoints: [[14, 14], [34, 20], [57, 26]] },
  { id: 'R-03', name: 'WH-02 to Miyapur Corridor', from: 'WH-02', to: { x: 72, y: 48 }, status: 'UNVERIFIED_CAUTION', distance: '9.4 km', waypoints: [[86, 18], [80, 33], [72, 48]] },
  { id: 'R-04', name: 'WH-02 to RC-1 Relief',      from: 'WH-02', to: { x: 62, y: 76 }, status: 'VERIFIED_SAFE',      distance: '14.1 km', waypoints: [[86, 18], [76, 48], [62, 76]] },
  { id: 'R-05', name: 'RC-1 to Charminar Old City', from: 'RC-1', to: { x: 38, y: 80 }, status: 'UNVERIFIED_CAUTION', distance: '7.8 km', waypoints: [[62, 76], [50, 79], [38, 80]] },
];

const ROUTE_STYLE = {
  VERIFIED_SAFE: { color: C.emerald, label: 'VERIFIED SAFE' },
  BLOCKED_FLOODED: { color: C.red, label: 'BLOCKED / FLOODED' },
  UNVERIFIED_CAUTION: { color: C.amber, label: 'UNVERIFIED / CAUTION' },
};

const SEVERITY_STYLE = {
  CRITICAL: { color: C.red, label: 'CRITICAL' },
  WARNING: { color: C.amber, label: 'WARNING' },
  SAFE: { color: C.emerald, label: 'SAFE' },
};

const EMERGENCY_TYPES = ['FLOOD STRANDING', 'MEDICAL EVAC', 'SUPPLY DROP', 'FIRE', 'STRUCTURAL COLLAPSE', 'SEARCH & RESCUE'];
const PRIORITIES = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];

const ANALYTICS_TREND = [
  { t: '00:00', response: 24, target: 18 }, { t: '02:00', response: 22, target: 18 },
  { t: '04:00', response: 19, target: 18 }, { t: '06:00', response: 26, target: 18 },
  { t: '08:00', response: 31, target: 18 }, { t: '10:00', response: 28, target: 18 },
  { t: '12:00', response: 23, target: 18 }, { t: '14:00', response: 20, target: 18 },
  { t: '16:00', response: 17, target: 18 }, { t: '18:00', response: 15, target: 18 },
  { t: '20:00', response: 16, target: 18 }, { t: '22:00', response: 18, target: 18 },
];
const ANALYTICS_VOLUME = [
  { day: 'Mon', requests: 14, dispatches: 12 }, { day: 'Tue', requests: 19, dispatches: 17 },
  { day: 'Wed', requests: 23, dispatches: 20 }, { day: 'Thu', requests: 17, dispatches: 17 },
  { day: 'Fri', requests: 26, dispatches: 22 }, { day: 'Sat', requests: 31, dispatches: 28 },
  { day: 'Sun', requests: 24, dispatches: 21 },
];

const cls = (...xs) => xs.filter(Boolean).join(' ');
const nowTime = () => new Date().toLocaleTimeString('en-GB', { hour12: false });
const uid = (p) => `${p}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

function Pill({ tone = 'slate', children, className }) {
  const tones = {
    cyan: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
    emerald: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    red: 'bg-red-500/10 text-red-300 border-red-500/30',
    amber: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    blue: 'bg-blue-500/10 text-blue-300 border-blue-500/30',
    slate: 'bg-slate-500/10 text-slate-300 border-slate-500/30',
  };
  return (
    <span className={cls('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wider', tones[tone], className)}>
      {children}
    </span>
  );
}

function Card({ children, className, onClick }) {
  return (
    <div
      onClick={onClick}
      className={cls('rounded-xl border border-slate-700/50 bg-[#0B1426]/80 backdrop-blur-xl shadow-sm shadow-black/20', className)}
    >
      {children}
    </div>
  );
}

/* ============================================================
   ERROR BOUNDARY
   ============================================================ */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error('RESCUE SWARM error:', error, info); }
  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#050B18] p-6">
          <Card className="max-w-lg p-8 text-center">
            <AlertTriangle className="mx-auto h-12 w-12 text-red-400" />
            <h2 className="mt-4 font-mono text-lg font-bold text-slate-100">SWARM CONTROL FAULT DETECTED</h2>
            <p className="mt-2 text-sm text-slate-400">
              A subsystem encountered an unrecoverable error. The incident has been logged. You can attempt to recover the command console.
            </p>
            <p className="mt-3 rounded-lg bg-slate-900/60 p-3 text-left font-mono text-xs text-red-300">{String(this.state.error?.message || this.state.error)}</p>
            <button
              onClick={() => this.setState({ error: null })}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-400"
            >
              <RotateCcw className="h-4 w-4" /> RECOVER CONSOLE
            </button>
          </Card>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ============================================================
   LOGIN
   ============================================================ */
function LoginScreen({ onLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [passcode, setPasscode] = useState('');
  const [err, setErr] = useState('');
  const [showForm, setShowForm] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !passcode.trim()) { setErr('All fields are required for command access.'); return; }
    onLogin(name.trim(), email.trim());
  };

  const demo = () => onLogin('Demo Commander', 'demo@rescueswarm.gov');

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050B18] p-4">
      <div className="pointer-events-none absolute inset-0 opacity-40"
        style={{ backgroundImage: 'radial-gradient(circle at 25% 25%, rgba(34,211,238,.12), transparent 40%), radial-gradient(circle at 75% 70%, rgba(56,189,248,.10), transparent 45%)' }} />
      <Card className="relative w-full max-w-md p-8">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-cyan-500/15 p-3 ring-1 ring-cyan-500/40">
            <LifeBuoy className="h-7 w-7 text-cyan-300" />
          </div>
          <div>
            <h1 className="font-mono text-xl font-black tracking-widest text-slate-100">RESCUE SWARM</h1>
            <p className="text-xs text-slate-400">Autonomous Emergency Response & Supply Chain Logistics</p>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/5 px-3 py-2">
          <ShieldCheck className="h-4 w-4 text-amber-300" />
          <p className="text-[11px] font-semibold tracking-wider text-amber-300">HUMAN APPROVAL GATE ACTIVE — SIMULATED MISSION ENVIRONMENT</p>
        </div>

        <button onClick={demo}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 py-4 text-sm font-black tracking-widest text-slate-950 shadow-[0_0_30px_rgba(34,211,238,0.35)] transition hover:bg-cyan-400">
          <Rocket className="h-5 w-5" /> ENTER DEMO DASHBOARD
        </button>
        <p className="mt-2 text-center text-[11px] text-slate-400">
          No sign-in needed — jump straight into the live command console.
        </p>

        {!showForm ? (
          <button onClick={() => setShowForm(true)}
            className="mx-auto mt-5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-500 transition hover:text-cyan-300">
            <ChevronRight className="h-3.5 w-3.5" /> Sign in with commander credentials instead
          </button>
        ) : (
          <>
            <div className="my-5 flex items-center gap-3 text-[10px] tracking-widest text-slate-500">
              <div className="h-px flex-1 bg-slate-700/60" /> COMMANDER CREDENTIALS <div className="h-px flex-1 bg-slate-700/60" />
            </div>
            <form onSubmit={submit} className="space-y-4">
              <label className="block">
                <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-400"><User className="h-3.5 w-3.5" /> COMMANDER NAME</span>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Cmdr. A. Sharma"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20" />
              </label>
              <label className="block">
                <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-400"><Mail className="h-3.5 w-3.5" /> EMAIL</span>
                <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="commander@rescueswarm.gov"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20" />
              </label>
              <label className="block">
                <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-400"><Lock className="h-3.5 w-3.5" /> PASSCODE</span>
                <input value={passcode} onChange={(e) => setPasscode(e.target.value)} type="password" placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20" />
              </label>

              {err && <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{err}</p>}

              <button type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-800/60 py-3 text-sm font-black tracking-widest text-slate-100 transition hover:bg-slate-700/60">
                <ShieldCheck className="h-4 w-4" /> AUTHENTICATE
              </button>
            </form>
          </>
        )}

        <p className="mt-5 text-center text-[10px] tracking-wider text-slate-500">
          SIMULATED ENVIRONMENT — CYCLONE VAYU / DECCAN FLOOD SECTOR TRAINING THEATER
        </p>
      </Card>
    </div>
  );
}

/* ============================================================
   TELEMETRY BANNER + KPIs
   ============================================================ */
function TelemetryBanner({ tick }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-slate-700/50 bg-slate-900/60 px-4 py-2 text-[10px] tracking-wide">
      <span className="flex items-center gap-1.5 text-red-300">
        <Radio className="h-3.5 w-3.5 animate-pulse" />
        SIMULATED DISASTER TELEMETRY: CYCLONE VAYU / DECCAN FLOOD SECTOR
      </span>
      <span className="hidden text-slate-600 md:inline">|</span>
      <span className="text-slate-400">LIVE MULTI-AGENT WORKFLOW: <span className="text-cyan-300">5 AGENTS ONLINE</span></span>
      <span className="hidden text-slate-600 md:inline">|</span>
      <span className="flex items-center gap-1.5 font-bold text-amber-300">
        <ShieldCheck className="h-3.5 w-3.5" /> HUMAN APPROVAL GATE ACTIVE
      </span>
      <span className="ml-auto hidden text-slate-500 lg:inline">UPLINK T+{String(tick % 1000).padStart(4, '0')}s · GRID SYNC OK</span>
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, sub, tone = 'cyan' }) {
  const tones = {
    cyan: 'text-cyan-300 bg-cyan-500/10 ring-cyan-500/30',
    emerald: 'text-emerald-300 bg-emerald-500/10 ring-emerald-500/30',
    red: 'text-red-300 bg-red-500/10 ring-red-500/30',
    amber: 'text-amber-300 bg-amber-500/10 ring-amber-500/30',
    blue: 'text-blue-300 bg-blue-500/10 ring-blue-500/30',
  };
  return (
    <Card className="flex items-center gap-3 p-4 transition hover:border-slate-600">
      <div className={cls('rounded-xl p-2.5 ring-1', tones[tone])}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold tracking-wide text-slate-500">{label}</p>
        <p className="font-mono text-xl font-black leading-tight text-slate-100">{value}</p>
        {sub && <p className="truncate text-[10px] text-slate-500">{sub}</p>}
      </div>
    </Card>
  );
}

/* ============================================================
   TACTICAL MAP (Tab 1)
   ============================================================ */
function TacticalMap({ sectors, facilities, vehicles, sosRequests, routes, layers, onInspect, selected }) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef({ dragging: false, sx: 0, sy: 0, ox: 0, oy: 0, moved: false });

  const onDown = (e) => {
    dragRef.current = { dragging: true, sx: e.clientX, sy: e.clientY, ox: pan.x, oy: pan.y, moved: false };
  };
  const onMove = (e) => {
    const d = dragRef.current;
    if (!d.dragging) return;
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
    if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true;
    setPan({ x: d.ox + dx, y: d.oy + dy });
  };
  const onUp = () => { dragRef.current.dragging = false; };
  const guard = (fn) => (e) => { e.stopPropagation(); if (!dragRef.current.moved) fn(); };

  const zoomBy = (f) => setZoom((z) => Math.min(4, Math.max(0.6, +(z * f).toFixed(2))));
  const reset = () => { setZoom(1); setPan({ x: 0, y: 0 }); };

  const routePath = (r) => {
    const w = r.waypoints;
    let d = `M ${w[0][0]} ${w[0][1]}`;
    for (let i = 1; i < w.length; i++) {
      const [px, py] = w[i - 1], [cx, cy] = w[i];
      const mx = (px + cx) / 2 + (i % 2 ? 3 : -3);
      const my = (py + cy) / 2 + (i % 2 ? -3 : 3);
      d += ` Q ${mx} ${my} ${cx} ${cy}`;
    }
    return d;
  };

  const ring = (sev) => SEVERITY_STYLE[sev].color;

  const sel = (type, id) => cls('cursor-pointer transition-opacity hover:opacity-80',
    selected?.type === type && selected?.id === id && 'drop-shadow-[0_0_6px_rgba(34,211,238,0.9)]');

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-700/50 px-3 py-2">
        <Crosshair className="h-4 w-4 text-cyan-300" />
        <span className="font-mono text-xs font-bold tracking-wide text-slate-300">TACTICAL GRID — DECCAN SECTOR</span>
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          {[
            ['weather', 'Weather Zones', CloudRain],
            ['routes', 'Routes', RouteIcon],
            ['hubs', 'Hubs & Shelters', Boxes],
            ['vehicles', 'Vehicles', Truck],
            ['sos', 'SOS Pins', Siren],
          ].map(([key, label, Icon]) => (
            <button key={key} onClick={() => onInspect({ __toggle: key })}
              className={cls('flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-semibold tracking-wider transition',
                layers[key] ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300' : 'border-slate-700 bg-slate-900/60 text-slate-500')}>
              <Icon className="h-3 w-3" /> {label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative h-[440px] select-none bg-[#060D1D]">
        <svg
          className="h-full w-full cursor-grab active:cursor-grabbing"
          onMouseDown={onDown} onMouseMove={onMove} onMouseUp={onUp} onMouseLeave={onUp}
          viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <pattern id="grid" width="5" height="5" patternUnits="userSpaceOnUse">
              <path d="M 5 0 L 0 0 0 5" fill="none" stroke="#0E2038" strokeWidth="0.2" />
            </pattern>
            <radialGradient id="flood" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={C.red} stopOpacity="0.35" />
              <stop offset="100%" stopColor={C.red} stopOpacity="0" />
            </radialGradient>
            <radialGradient id="warn" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={C.amber} stopOpacity="0.28" />
              <stop offset="100%" stopColor={C.amber} stopOpacity="0" />
            </radialGradient>
          </defs>

          <g transform={`translate(${pan.x} ${pan.y}) scale(${zoom}) translate(-50 -50)`} >
            <rect x="-20" y="-20" width="140" height="140" fill="url(#grid)" />
            <path d="M 0 45 Q 30 40 50 48 T 100 42" fill="none" stroke="#12305A" strokeWidth="1.4" opacity="0.7" />
            <path d="M 10 100 Q 25 70 20 45" fill="none" stroke="#12305A" strokeWidth="1" opacity="0.5" />

            {layers.weather && sectors.map((s) => (
              <g key={s.id} onClick={guard(() => onInspect({ type: 'sector', id: s.id }))} className={sel('sector', s.id)}>
                <circle cx={s.x} cy={s.y} r={s.severity === 'CRITICAL' ? 16 : 12}
                  fill={s.severity === 'CRITICAL' ? 'url(#flood)' : s.severity === 'WARNING' ? 'url(#warn)' : 'transparent'} />
                <circle cx={s.x} cy={s.y} r={s.severity === 'CRITICAL' ? 16 : 12} fill="none"
                  stroke={ring(s.severity)} strokeWidth="0.3" strokeDasharray="2 1.4" opacity="0.8">
                  {s.severity === 'CRITICAL' && <animate attributeName="r" values={`${16};17.5;16`} dur="2.4s" repeatCount="indefinite" />}
                </circle>
                <text x={s.x} y={s.y - (s.severity === 'CRITICAL' ? 18 : 14)} textAnchor="middle" fill={ring(s.severity)} fontSize="2.6" fontFamily="monospace" fontWeight="bold">{s.id} · {s.name.toUpperCase()}</text>
                <circle cx={s.x} cy={s.y} r="1.4" fill={ring(s.severity)} />
              </g>
            ))}

            {layers.routes && routes.map((r) => {
              const st = ROUTE_STYLE[r.status];
              const active = selected?.type === 'route' && selected?.id === r.id;
              return (
                <g key={r.id} onClick={guard(() => onInspect({ type: 'route', id: r.id }))} className="cursor-pointer">
                  <path d={routePath(r)} fill="none" stroke="transparent" strokeWidth="3" />
                  <path d={routePath(r)} fill="none" stroke={st.color} strokeWidth={active ? '1.1' : '0.7'}
                    strokeDasharray={r.status === 'VERIFIED_SAFE' ? 'none' : '2 1.5'} opacity={active ? 1 : 0.85} strokeLinecap="round" />
                  {r.status !== 'VERIFIED_SAFE' && (
                    <circle r="0.9" fill={st.color}>
                      <animateMotion dur="3s" repeatCount="indefinite" path={routePath(r)} />
                    </circle>
                  )}
                </g>
              );
            })}

            {layers.hubs && FACILITIES.map((f) => {
              const isWh = f.kind === 'WAREHOUSE';
              return (
                <g key={f.id} transform={`translate(${f.x} ${f.y})`} onClick={guard(() => onInspect({ type: 'facility', id: f.id }))} className={sel('facility', f.id)}>
                  <rect x="-2.6" y="-2.6" width="5.2" height="5.2" rx="0.8" fill="#0B1426" stroke={isWh ? C.cyan : C.emerald} strokeWidth="0.4" />
                  {isWh
                    ? <path d="M-1.4 0.6 h2.8 M-1.4 -0.4 h2.8 M0 -1.6 l1.6 1.2 h-3.2 z" fill="none" stroke={C.cyan} strokeWidth="0.35" />
                    : <path d="M0 -1.5 l1.4 1 v2 l-1.4 1 -1.4 -1 v-2 z" fill="none" stroke={C.emerald} strokeWidth="0.35" />}
                  <text x="0" y="4.6" textAnchor="middle" fill={isWh ? C.cyan : C.emerald} fontSize="2" fontFamily="monospace">{f.id}</text>
                </g>
              );
            })}

            {layers.sos && sosRequests.filter((s) => s.status !== 'DELIVERED').map((s) => (
              <g key={s.id} transform={`translate(${s.x} ${s.y})`} onClick={guard(() => onInspect({ type: 'sos', id: s.id }))} className={sel('sos', s.id)}>
                {s.priority === 'CRITICAL' && (
                  <circle r="3" fill="none" stroke={C.red} strokeWidth="0.3">
                    <animate attributeName="r" values="1.5;4.5;1.5" dur="1.8s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="1;0;1" dur="1.8s" repeatCount="indefinite" />
                  </circle>
                )}
                <path d="M0 2.4 C -2.4 -0.6 -1.8 -3.4 0 -3.4 C 1.8 -3.4 2.4 -0.6 0 2.4 Z" fill={s.priority === 'CRITICAL' ? C.red : s.priority === 'HIGH' ? '#FB923C' : C.amber} transform="rotate(180)" />
                <circle cx="0" cy="-0.9" r="0.7" fill="#050B18" />
                <text x="0" y="5" textAnchor="middle" fill={C.red} fontSize="2" fontFamily="monospace">{s.id}</text>
              </g>
            ))}

            {layers.vehicles && vehicles.map((v) => {
              const color = v.status === 'IN_TRANSIT' ? C.blue : v.status === 'MAINTENANCE' ? C.slate : C.emerald;
              return (
                <g key={v.id} transform={`translate(${v.x} ${v.y})`} onClick={guard(() => onInspect({ type: 'vehicle', id: v.id }))} className={sel('vehicle', v.id)}>
                  {v.status === 'IN_TRANSIT' && (
                    <circle r="2.6" fill="none" stroke={C.blue} strokeWidth="0.3" opacity="0.7">
                      <animate attributeName="r" values="1.4;3.4;1.4" dur="1.4s" repeatCount="indefinite" />
                    </circle>
                  )}
                  <rect x="-1.7" y="-1.2" width="3.4" height="2.4" rx="0.5" fill="#0B1426" stroke={color} strokeWidth="0.4" />
                  <circle cx="-0.8" cy="1.3" r="0.45" fill={color} />
                  <circle cx="0.8" cy="1.3" r="0.45" fill={color} />
                  <text x="0" y="-2.4" textAnchor="middle" fill={color} fontSize="2" fontFamily="monospace">{v.id}</text>
                </g>
              );
            })}
          </g>
        </svg>

        <div className="absolute right-3 top-3 flex flex-col gap-1.5">
          <button onClick={() => zoomBy(1.25)} title="Zoom In" className="rounded-lg border border-slate-700 bg-slate-900/80 p-2 text-slate-300 backdrop-blur transition hover:border-cyan-500/50 hover:text-cyan-300"><ZoomIn className="h-4 w-4" /></button>
          <button onClick={() => zoomBy(0.8)} title="Zoom Out" className="rounded-lg border border-slate-700 bg-slate-900/80 p-2 text-slate-300 backdrop-blur transition hover:border-cyan-500/50 hover:text-cyan-300"><ZoomOut className="h-4 w-4" /></button>
          <button onClick={reset} title="Reset View" className="rounded-lg border border-slate-700 bg-slate-900/80 p-2 text-slate-300 backdrop-blur transition hover:border-cyan-500/50 hover:text-cyan-300"><RotateCcw className="h-4 w-4" /></button>
        </div>

        <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap gap-3 rounded-lg border border-slate-700/60 bg-slate-950/70 px-3 py-2 font-mono text-[10px] tracking-wider text-slate-400 backdrop-blur">
          <span className="flex items-center gap-1"><i className="h-1.5 w-1.5 rounded-full" style={{ background: C.emerald }} /> VERIFIED SAFE</span>
          <span className="flex items-center gap-1"><i className="h-1.5 w-1.5 rounded-full" style={{ background: C.red }} /> BLOCKED</span>
          <span className="flex items-center gap-1"><i className="h-1.5 w-1.5 rounded-full" style={{ background: C.amber }} /> UNVERIFIED</span>
          <span className="hidden sm:inline">· ZOOM ×{zoom.toFixed(1)}</span>
        </div>
      </div>
    </Card>
  );
}

function TacticalInspector({ selection, data, onClose, onCompleteDelivery }) {
  const { sectors, facilities, vehicles, sosRequests, routes, supplies } = data;
  let body = null;

  if (selection?.type === 'sector') {
    const s = sectors.find((x) => x.id === selection.id);
    body = s && (
      <>
        <p className="font-mono text-sm font-bold text-slate-100">{s.id} — {s.name}</p>
        <div className="mt-2 flex gap-2"><Pill tone={s.severity === 'CRITICAL' ? 'red' : s.severity === 'WARNING' ? 'amber' : 'emerald'}>{s.severity}</Pill><Pill tone="blue">POP {s.population.toLocaleString()}</Pill></div>
        <dl className="mt-3 space-y-1.5 text-xs text-slate-400">
          <div className="flex justify-between"><dt>Rainfall (24h)</dt><dd className="font-mono text-slate-200">{s.rainfall} mm</dd></div>
          <div className="flex justify-between"><dt>Wind Speed</dt><dd className="font-mono text-slate-200">{s.wind} km/h</dd></div>
          <div className="flex justify-between"><dt>Water Level</dt><dd className="font-mono text-slate-200">{s.waterLevel}</dd></div>
        </dl>
      </>
    );
  } else if (selection?.type === 'facility') {
    const f = facilities.find((x) => x.id === selection.id);
    body = f && (
      <>
        <p className="font-mono text-sm font-bold text-slate-100">{f.name}</p>
        <div className="mt-2 flex gap-2"><Pill tone={f.kind === 'WAREHOUSE' ? 'cyan' : 'emerald'}>{f.kind}</Pill><Pill tone="slate">{f.capacity}</Pill></div>
        <p className="mt-3 text-xs text-slate-400">Grid position {f.x.toFixed(0)}N / {f.y.toFixed(0)}E. Stock levels are managed in the Supply Chain tab.</p>
      </>
    );
  } else if (selection?.type === 'vehicle') {
    const v = vehicles.find((x) => x.id === selection.id);
    body = v && (
      <>
        <p className="font-mono text-sm font-bold text-slate-100">{v.id} — {v.name}</p>
        <div className="mt-2 flex gap-2">
          <Pill tone={v.status === 'IN_TRANSIT' ? 'blue' : v.status === 'AVAILABLE' ? 'emerald' : 'slate'}>{v.status.replace('_', ' ')}</Pill>
          <Pill tone="slate">{v.type}</Pill>
        </div>
        {v.mission && <p className="mt-3 text-xs text-slate-400">Assigned mission: <span className="font-mono text-cyan-300">{v.mission}</span></p>}
        <p className="mt-2 text-xs text-slate-400">Home hub: {v.hub}</p>
      </>
    );
  } else if (selection?.type === 'sos') {
    const s = sosRequests.find((x) => x.id === selection.id);
    body = s && (
      <>
        <p className="font-mono text-sm font-bold text-slate-100">{s.id} — {s.location}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Pill tone={s.priority === 'CRITICAL' ? 'red' : s.priority === 'HIGH' ? 'amber' : 'slate'}>{s.priority}</Pill>
          <Pill tone={s.status === 'DELIVERED' ? 'emerald' : s.status === 'DISPATCHED' ? 'blue' : 'amber'}>{s.status.replace('_', ' ')}</Pill>
          <Pill tone="slate">{s.type}</Pill>
        </div>
        <p className="mt-3 text-xs text-slate-400">Requested by {s.requester} · {s.people} people affected</p>
        <ul className="mt-2 space-y-1 text-xs">
          {Object.entries(s.supplies).map(([cid, qty]) => {
            const cat = supplies.find((c) => c.id === cid);
            return <li key={cid} className="flex justify-between rounded bg-slate-900/60 px-2 py-1"><span className="text-slate-300">{cat?.name || cid}</span><span className="font-mono text-cyan-300">{qty} {cat?.unit}</span></li>;
          })}
        </ul>
        {s.status === 'DISPATCHED' && <CompleteDeliveryButton onCompleteDelivery={onCompleteDelivery} sosId={s.id} />}
      </>
    );
  } else if (selection?.type === 'route') {
    const r = routes.find((x) => x.id === selection.id);
    body = r && (
      <>
        <p className="font-mono text-sm font-bold text-slate-100">{r.id} — {r.name}</p>
        <div className="mt-2 flex gap-2">
          <Pill tone={r.status === 'VERIFIED_SAFE' ? 'emerald' : r.status === 'BLOCKED_FLOODED' ? 'red' : 'amber'}>{ROUTE_STYLE[r.status].label}</Pill>
          <Pill tone="slate">{r.distance}</Pill>
        </div>
        <p className="mt-3 text-xs text-slate-400">
          {r.status === 'VERIFIED_SAFE'
            ? 'RTE-AI has ground-verified this corridor. Cleared for dispatch.'
            : r.status === 'BLOCKED_FLOODED'
              ? 'RTE-AI reports this corridor is submerged. Dispatch is prohibited on this route.'
              : 'RTE-AI has NOT verified this corridor. Awaiting ground-team confirmation before dispatch.'}
        </p>
      </>
    );
  }

  if (!selection || !body) return null;
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between">
        <span className="font-mono text-[10px] font-bold tracking-widest text-cyan-300">TACTICAL INSPECTOR</span>
        <button onClick={onClose} className="text-slate-500 transition hover:text-slate-200"><X className="h-4 w-4" /></button>
      </div>
      <div className="mt-2">{body}</div>
    </Card>
  );
}

function CompleteDeliveryButton({ onCompleteDelivery, sosId }) {
  return (
    <button onClick={() => onCompleteDelivery(sosId)}
      className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-black tracking-widest text-slate-950 transition hover:bg-emerald-400">
      <PackageCheck className="h-4 w-4" /> MARK DELIVERY COMPLETE
    </button>
  );
}

/* ============================================================
   AGENT FEED + SWARM + APPROVAL QUEUE
   ============================================================ */
function AgentFeed({ feed, runningAgent }) {
  const boxRef = useRef(null);
  useEffect(() => { boxRef.current?.scrollTo({ top: 0 }); }, [feed.length]);
  return (
    <Card className="flex h-[440px] flex-col overflow-hidden">
      <div className="flex items-center gap-2 border-b border-slate-700/50 px-4 py-3">
        <Cpu className="h-4 w-4 text-cyan-300" />
        <span className="font-mono text-xs font-bold tracking-widest text-slate-300">LIVE AGENT TELEMETRY</span>
        <span className="ml-auto flex items-center gap-1.5 text-[10px] text-emerald-300"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> STREAMING</span>
      </div>
      <div ref={boxRef} className="flex-1 space-y-2 overflow-y-auto p-3 font-mono text-[11px]">
        {feed.length === 0 && <p className="text-slate-500">Awaiting agent activity…</p>}
        {feed.map((f) => {
          const agent = Object.values(AGENTS).find((a) => a.id === f.agent);
          const Icon = agent?.icon || Radio;
          return (
            <div key={f.id} className={cls('rounded-lg border px-3 py-2', runningAgent === f.agent ? 'border-cyan-500/50 bg-cyan-500/5' : 'border-slate-700/50 bg-slate-900/40')}>
              <div className="flex items-center gap-1.5">
                <Icon className="h-3 w-3" style={{ color: agent?.color || C.slate }} />
                <span className="font-bold" style={{ color: agent?.color || C.slate }}>{f.agent}</span>
                <span className="ml-auto text-slate-600">{f.time}</span>
              </div>
              <p className="mt-1 leading-relaxed text-slate-300">{f.msg}</p>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function ApprovalQueue({ proposals, sosRequests, vehicles, routes, onApprove, onReject, onReroute, onCompleteDelivery }) {
  const pending = proposals.filter((p) => p.status === 'PENDING');
  const active = proposals.filter((p) => p.status === 'APPROVED');

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-2 border-b border-slate-700/50 px-4 py-3">
        <ShieldCheck className="h-4 w-4 text-amber-300" />
        <span className="font-mono text-xs font-bold tracking-widest text-slate-300">HUMAN-IN-THE-LOOP DISPATCH APPROVAL</span>
        {pending.length > 0 && <Pill tone="amber" className="ml-auto">{pending.length} AWAITING COMMANDER</Pill>}
      </div>

      <div className="space-y-3 p-3">
        {pending.length === 0 && active.length === 0 && (
          <p className="rounded-lg border border-slate-700/50 bg-slate-900/40 p-4 text-center text-xs text-slate-500">
            No dispatch proposals in the queue. Run a Swarm Triage or submit an SOS request to generate one.
          </p>
        )}

        {pending.map((p) => {
          const sos = sosRequests.find((s) => s.id === p.sosId);
          const veh = vehicles.find((v) => v.id === p.vehicleId);
          const rte = routes.find((r) => r.id === p.routeId);
          const safe = rte?.status === 'VERIFIED_SAFE';
          return (
            <div key={p.id} className="rounded-xl border border-amber-500/25 bg-amber-500/[0.03] p-3">
              <div className="flex flex-wrap items-center gap-2">
                <Pill tone="amber">PROPOSAL {p.id}</Pill>
                <Pill tone="slate">{sos?.id} · {sos?.location}</Pill>
                <Pill tone="blue">{veh?.id}</Pill>
                <Pill tone={safe ? 'emerald' : 'red'}>{rte ? ROUTE_STYLE[rte.status].label : 'NO ROUTE'}</Pill>
                <Pill tone="slate">SRC: {p.whId}</Pill>
              </div>
              <ul className="mt-2 grid grid-cols-2 gap-1 text-[11px] sm:grid-cols-3">
                {p.items.map((it) => {
                  const cat = SUPPLY_CATEGORIES.find((c) => c.id === it.catId);
                  return <li key={it.catId} className="flex justify-between rounded bg-slate-900/60 px-2 py-1"><span className="text-slate-300">{cat?.name}</span><span className="font-mono text-cyan-300">{it.qty} {cat?.unit}</span></li>;
                })}
              </ul>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
                <span className="font-mono font-bold text-cyan-300">{p.agent}:</span> {p.notes}
              </p>
              {!safe && (
                <p className="mt-2 flex items-start gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-[11px] text-red-300">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  Route is not ground-verified. Approving requires Commander override, or request a re-route.
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => onApprove(p.id)} className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-[11px] font-black tracking-wider text-slate-950 transition hover:bg-emerald-400">
                  <BadgeCheck className="h-3.5 w-3.5" /> APPROVE DISPATCH
                </button>
                <button onClick={() => onReroute(p.id)} className="flex items-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-500/10 px-3.5 py-2 text-[11px] font-bold tracking-wider text-amber-300 transition hover:bg-amber-500/20">
                  <RouteIcon className="h-3.5 w-3.5" /> REQUEST RE-ROUTE
                </button>
                <button onClick={() => onReject(p.id)} className="flex items-center gap-1.5 rounded-lg border border-red-500/50 bg-red-500/10 px-3.5 py-2 text-[11px] font-bold tracking-wider text-red-300 transition hover:bg-red-500/20">
                  <X className="h-3.5 w-3.5" /> REJECT
                </button>
              </div>
            </div>
          );
        })}

        {active.map((p) => {
          const sos = sosRequests.find((s) => s.id === p.sosId);
          const veh = vehicles.find((v) => v.id === p.vehicleId);
          return (
            <div key={p.id} className="rounded-xl border border-blue-500/25 bg-blue-500/[0.04] p-3">
              <div className="flex flex-wrap items-center gap-2">
                <Pill tone="blue">MISSION ACTIVE · {p.id}</Pill>
                <Pill tone="slate">{sos?.id} · {sos?.location}</Pill>
                <Pill tone="blue">{veh?.id} IN TRANSIT</Pill>
              </div>
              <button onClick={() => onCompleteDelivery(p.sosId)} className="mt-3 flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-[11px] font-black tracking-wider text-slate-950 transition hover:bg-emerald-400">
                <PackageCheck className="h-3.5 w-3.5" /> SIMULATE DELIVERY COMPLETION
              </button>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

/* ============================================================
   TAB: SUPPLY CHAIN
   ============================================================ */
function SupplyTab({ supplies, onAirlift, feed }) {
  const [filter, setFilter] = useState('ALL');
  const [q, setQ] = useState('');

  const rows = supplies
    .filter((s) => (filter === 'ALL' ? true : (filter === 'SHORTAGE' ? s.wh['WH-01'] + s.wh['WH-02'] < s.required : s.id === filter)))
    .filter((s) => s.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <h2 className="font-mono text-sm font-black tracking-widest text-slate-100">SUPPLY CHAIN MANAGEMENT</h2>
            <p className="text-xs text-slate-400">6 essential relief categories · 2 active warehouses</p>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search categories…"
                className="w-48 rounded-xl border border-slate-700 bg-slate-900/70 py-2 pl-9 pr-3 text-xs text-slate-100 outline-none focus:border-cyan-500/60" />
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['ALL', 'SHORTAGE', ...SUPPLY_CATEGORIES.map((c) => c.id)].map((f) => {
              const label = f === 'ALL' ? 'ALL' : f === 'SHORTAGE' ? 'SHORTAGES' : SUPPLY_CATEGORIES.find((c) => c.id === f)?.name.split(' ')[0].toUpperCase();
              return (
                <button key={f} onClick={() => setFilter(f)}
                  className={cls('rounded-lg border px-2.5 py-1.5 text-[10px] font-bold tracking-wider transition',
                    filter === f ? 'border-cyan-500/50 bg-cyan-500/10 text-cyan-300' : 'border-slate-700 bg-slate-900/60 text-slate-400 hover:text-slate-200')}>
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((s) => {
          const total = s.wh['WH-01'] + s.wh['WH-02'];
          const deficit = Math.max(0, s.required - total);
          const pct = Math.min(100, Math.round((total / s.required) * 100));
          const short = deficit > 0;
          const Icon = s.icon;
          return (
            <Card key={s.id} className={cls('p-4 transition', short ? 'border-red-500/30' : 'border-emerald-500/20')}>
              <div className="flex items-center gap-3">
                <div className={cls('rounded-xl p-2.5 ring-1', short ? 'bg-red-500/10 text-red-300 ring-red-500/30' : 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/30')}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-100">{s.name}</p>
                  <p className="text-[11px] text-slate-500">Required: <span className="font-mono">{s.required.toLocaleString()} {s.unit}</span></p>
                </div>
                <Pill tone={short ? 'red' : 'emerald'} className="ml-auto">{short ? `SHORT ${deficit.toLocaleString()}` : 'OK'}</Pill>
              </div>

              <div className="mt-3 flex items-end justify-between font-mono">
                <span className="text-2xl font-black text-slate-100">{total.toLocaleString()}<span className="ml-1 text-xs text-slate-500">{s.unit}</span></span>
                <span className="text-xs text-slate-500">{pct}% of required</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-800">
                <div className={cls('h-full rounded-full transition-all duration-700', short ? 'bg-gradient-to-r from-red-500 to-amber-400' : 'bg-gradient-to-r from-emerald-500 to-cyan-400')} style={{ width: `${pct}%` }} />
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-lg bg-slate-900/60 px-2.5 py-1.5"><p className="text-slate-500">WH-01 Central</p><p className="font-mono font-bold text-cyan-300">{s.wh['WH-01'].toLocaleString()} {s.unit}</p></div>
                <div className="rounded-lg bg-slate-900/60 px-2.5 py-1.5"><p className="text-slate-500">WH-02 Eastern</p><p className="font-mono font-bold text-cyan-300">{s.wh['WH-02'].toLocaleString()} {s.unit}</p></div>
              </div>

              <button onClick={() => onAirlift(s.id)}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 py-2.5 text-[11px] font-black tracking-widest text-cyan-300 transition hover:bg-cyan-500/20">
                <Plane className="h-4 w-4" /> EMERGENCY AIRLIFT RESTOCK
              </button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================
   TAB: SOS INTAKE
   ============================================================ */
const EMPTY_SOS = { requester: '', sector: 'S1', location: '', x: '', y: '', type: 'FLOOD STRANDING', people: 10, priority: 'HIGH', supplies: { water: 0, food: 0, aid: 0, meds: 0, blanket: 0, equip: 0 } };

function SosTab({ sosRequests, onSubmit }) {
  const [form, setForm] = useState(EMPTY_SOS);
  const [ok, setOk] = useState('');
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setSup = (k, v) => setForm((f) => ({ ...f, supplies: { ...f.supplies, [k]: Number(v) || 0 } }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.requester.trim() || !form.location.trim()) { setOk(''); return; }
    onSubmit(form);
    setForm(EMPTY_SOS);
    setOk('SOS logged. Agents triaged the request and queued a dispatch proposal for Commander approval.');
    setTimeout(() => setOk(''), 6000);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <Card className="p-5 lg:col-span-3">
        <div className="flex items-center gap-2">
          <Siren className="h-5 w-5 text-red-400" />
          <h2 className="font-mono text-sm font-black tracking-widest text-slate-100">EMERGENCY SOS REQUEST INTAKE</h2>
        </div>
        <p className="mt-1 text-xs text-slate-400">Submitting automatically adds a map pin, triggers multi-agent triage, and queues a dispatch proposal for human approval.</p>

        <form onSubmit={submit} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs font-semibold tracking-wider text-slate-400">REQUESTER NAME / ORGANIZATION *</span>
            <input value={form.requester} onChange={(e) => set('requester', e.target.value)} placeholder="e.g. Ward Officer, Relief NGO…"
              className="w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-red-500/60" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold tracking-wider text-slate-400">SECTOR</span>
            <select value={form.sector} onChange={(e) => set('sector', e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-red-500/60">
              {INITIAL_SECTORS.map((s) => <option key={s.id} value={s.id}>{s.id} — {s.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold tracking-wider text-slate-400">LOCATION NAME *</span>
            <input value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="e.g. Canal Bank Ward 12"
              className="w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-red-500/60" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold tracking-wider text-slate-400">COORDINATE X (optional, 0–100)</span>
            <input value={form.x} onChange={(e) => set('x', e.target.value)} type="number" min="0" max="100" placeholder="auto"
              className="w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-red-500/60" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold tracking-wider text-slate-400">COORDINATE Y (optional, 0–100)</span>
            <input value={form.y} onChange={(e) => set('y', e.target.value)} type="number" min="0" max="100" placeholder="auto"
              className="w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-red-500/60" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold tracking-wider text-slate-400">EMERGENCY TYPE</span>
            <select value={form.type} onChange={(e) => set('type', e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-red-500/60">
              {EMERGENCY_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold tracking-wider text-slate-400">PEOPLE AFFECTED</span>
            <input value={form.people} onChange={(e) => set('people', Number(e.target.value) || 0)} type="number" min="0"
              className="w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-red-500/60" />
          </label>

          <div className="sm:col-span-2">
            <span className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-400">REQUIRED SUPPLIES (QUANTITIES)</span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {SUPPLY_CATEGORIES.map((c) => (
                <label key={c.id} className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2">
                  <c.icon className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  <span className="flex-1 truncate text-[11px] text-slate-300">{c.name}</span>
                  <input value={form.supplies[c.id]} onChange={(e) => setSup(c.id, e.target.value)} type="number" min="0"
                    className="w-16 rounded-lg border border-slate-700 bg-slate-950/70 px-2 py-1 text-right font-mono text-xs text-cyan-300 outline-none focus:border-cyan-500/60" />
                </label>
              ))}
            </div>
          </div>

          <div className="sm:col-span-2">
            <span className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-400">PRIORITY LEVEL</span>
            <div className="flex flex-wrap gap-2">
              {PRIORITIES.map((p) => (
                <button type="button" key={p} onClick={() => set('priority', p)}
                  className={cls('rounded-xl border px-4 py-2 text-xs font-black tracking-wider transition',
                    form.priority === p
                      ? p === 'CRITICAL' ? 'border-red-500 bg-red-500/20 text-red-300'
                        : p === 'HIGH' ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                          : 'border-cyan-500 bg-cyan-500/20 text-cyan-300'
                      : 'border-slate-700 bg-slate-900/60 text-slate-400')}>
                  {p}
                </button>
              ))}
            </div>
          </div>

          {ok && <p className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-xs text-emerald-300 sm:col-span-2"><CheckCircle2 className="h-4 w-4 shrink-0" /> {ok}</p>}

          <button type="submit" className="flex items-center justify-center gap-2 rounded-xl bg-red-500 py-3 text-sm font-black tracking-widest text-slate-950 transition hover:bg-red-400 sm:col-span-2">
            <BellRing className="h-4 w-4" /> TRANSMIT SOS REQUEST
          </button>
        </form>
      </Card>

      <Card className="p-4 lg:col-span-2">
        <div className="flex items-center gap-2">
          <ClipboardList />
          <span className="font-mono text-xs font-bold tracking-widest text-slate-300">REQUEST LOG ({sosRequests.length})</span>
        </div>
        <div className="mt-3 max-h-[560px] space-y-2 overflow-y-auto pr-1">
          {[...sosRequests].reverse().map((s) => (
            <div key={s.id} className="rounded-xl border border-slate-700/50 bg-slate-900/40 p-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-xs font-bold text-slate-100">{s.id}</span>
                <Pill tone={s.priority === 'CRITICAL' ? 'red' : s.priority === 'HIGH' ? 'amber' : 'slate'}>{s.priority}</Pill>
                <Pill tone={s.status === 'DELIVERED' ? 'emerald' : s.status === 'DISPATCHED' ? 'blue' : 'amber'}>{s.status.replace('_', ' ')}</Pill>
              </div>
              <p className="mt-1.5 text-xs text-slate-300">{s.location}</p>
              <p className="text-[11px] text-slate-500">{s.requester} · {s.type} · {s.people} people</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function ClipboardList() { return <ClipboardCheck className="h-5 w-5 text-cyan-300" />; }

/* ============================================================
   TAB: AI COMMAND COPILOT
   ============================================================ */
const QUICK_PROMPTS = [
  'Show emergency locations',
  'Check available food supplies',
  'Find areas with water shortages',
  'Show available vehicles',
  'Generate a relief distribution plan',
];

function buildStateSnapshot(state) {
  const { supplies, sectors, vehicles, sosRequests, proposals } = state;
  return {
    supplies: supplies.map((s) => ({ name: s.name, available: s.wh['WH-01'] + s.wh['WH-02'], required: s.required, unit: s.unit })),
    sectors: sectors.map((s) => ({ id: s.id, name: s.name, severity: s.severity, rainfall: s.rainfall, population: s.population })),
    vehicles: vehicles.map((v) => ({ id: v.id, type: v.type, status: v.status })),
    sos: sosRequests.map((s) => ({ id: s.id, location: s.location, sector: s.sector, priority: s.priority, status: s.status, people: s.people, supplies: s.supplies })),
    pendingProposals: proposals.filter((p) => p.status === 'PENDING').length,
  };
}

function localAgentAnswer(q, state) {
  const { supplies, sectors, vehicles, sosRequests, proposals } = state;
  const t = q.toLowerCase();
  const fmt = (n) => n.toLocaleString();

  if (t.includes('emergency') && (t.includes('location') || t.includes('where'))) {
    const active = sosRequests.filter((s) => s.status !== 'DELIVERED');
    if (!active.length) return 'No active emergency locations. All SOS requests have been fulfilled.';
    return `There ${active.length === 1 ? 'is' : 'are'} ${active.length} active emergency location${active.length > 1 ? 's' : ''}:\n` +
      active.map((s) => {
        const sec = sectors.find((x) => x.id === s.sector);
        return `• ${s.id} — ${s.location} (${sec?.name}, ${sec?.severity}) · ${s.people} people affected · priority ${s.priority} · status ${s.status.replace('_', ' ')}`;
      }).join('\n');
  }
  if (t.includes('food')) {
    const f = supplies.find((s) => s.id === 'food');
    const total = f.wh['WH-01'] + f.wh['WH-02'];
    return `Food Packages: ${fmt(total)} ${f.unit} available across warehouses (WH-01: ${fmt(f.wh['WH-01'])}, WH-02: ${fmt(f.wh['WH-02'])}). Required target is ${fmt(f.required)} ${f.unit}, leaving a ${fmt(Math.max(0, f.required - total))} ${f.unit} ${total < f.required ? 'shortage' : 'surplus'}.`;
  }
  if (t.includes('water') && (t.includes('short') || t.includes('area'))) {
    const w = supplies.find((s) => s.id === 'water');
    const deficit = Math.max(0, w.required - (w.wh['WH-01'] + w.wh['WH-02']));
    const critical = sectors.filter((s) => s.severity === 'CRITICAL');
    return `Water shortage picture:\n• Stock deficit: ${fmt(deficit)} ${w.unit} against a ${fmt(w.required)} ${w.unit} requirement.\n• Highest-risk areas: ${critical.map((s) => `${s.name} (${s.rainfall}mm rainfall, ${fmt(s.population)} residents)`).join('; ')}.\n• Recommend Emergency Airlift Restock for Drinking Water and priority dispatch to ${critical[0]?.name || 'critical sectors'}.`;
  }
  if (t.includes('vehicle')) {
    const avail = vehicles.filter((v) => v.status === 'AVAILABLE');
    const transit = vehicles.filter((v) => v.status === 'IN_TRANSIT');
    return `Fleet status: ${avail.length} available, ${transit.length} in transit, ${vehicles.filter((v) => v.status === 'MAINTENANCE').length} in maintenance.\n` +
      avail.map((v) => `• ${v.id} ${v.name} (${v.type}) staged at ${v.hub}`).join('\n');
  }
  if (t.includes('plan') || t.includes('distribut')) {
    const pending = proposals.filter((p) => p.status === 'PENDING');
    const critical = sectors.filter((s) => s.severity === 'CRITICAL');
    const shortages = supplies.filter((s) => s.wh['WH-01'] + s.wh['WH-02'] < s.required);
    let plan = `RELIEF DISTRIBUTION PLAN (drafted by LOG-AI):\n`;
    plan += `1. Prioritize ${critical.length} critical sector${critical.length !== 1 ? 's' : ''}: ${critical.map((s) => s.name).join(', ') || 'none'}.\n`;
    plan += `2. ${pending.length} dispatch proposal${pending.length === 1 ? '' : 's'} await your approval in the Human Approval Gate on the Tactical Map tab.\n`;
    if (shortages.length) plan += `3. Restock ${shortages.length} shortfall categor${shortages.length === 1 ? 'y' : 'ies'} (${shortages.map((s) => s.name).join(', ')}) via Emergency Airlift from WH-01.\n`;
    else plan += `3. Inventory levels meet requirements across all 6 categories.\n`;
    plan += `4. Keep at least one ambulance and one rescue boat on standby at WH-01 for new SOS events. All dispatches require your explicit approval before vehicles roll.`;
    return plan;
  }
  if (t.includes('shortage') || t.includes('stock')) {
    const shortages = supplies.filter((s) => s.wh['WH-01'] + s.wh['WH-02'] < s.required);
    if (!shortages.length) return 'All 6 supply categories currently meet their required stock thresholds.';
    return `Current supply shortages:\n` + shortages.map((s) => {
      const total = s.wh['WH-01'] + s.wh['WH-02'];
      return `• ${s.name}: ${fmt(s.required - total)} ${s.unit} short (${fmt(total)}/${fmt(s.required)})`;
    }).join('\n');
  }
  const open = sosRequests.filter((s) => s.status !== 'DELIVERED').length;
  return `Live operational summary: ${open} active emergencies, ${vehicles.filter((v) => v.status === 'AVAILABLE').length} vehicles available, ${fmt(supplies.reduce((a, s) => a + s.wh['WH-01'] + s.wh['WH-02'], 0))} total inventory units, and ${proposals.filter((p) => p.status === 'PENDING').length} dispatch proposal(s) awaiting your approval. Ask about emergency locations, food or water supplies, vehicles, shortages, or a relief distribution plan.`;
}

async function askGemini(q, state) {
  const key = import.meta.env.VITE_GEMINI_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `You are the RESCUE SWARM command copilot. Answer briefly using ONLY this live operational state JSON:\n${JSON.stringify(buildStateSnapshot(state))}\n\nCommander question: ${q}` }] }],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return text || null;
  } catch {
    return null;
  }
}

function CommandTab({ state }) {
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'RESCUE SWARM Copilot online. I answer from the live operational picture — emergency locations, supplies, fleet status, and distribution planning. All dispatch actions still require your approval at the Human Gate.' },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [engine, setEngine] = useState(null);
  const endRef = useRef(null);
  const geminiKey = Boolean(import.meta.env.VITE_GEMINI_API_KEY);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, busy]);

  const send = async (text) => {
    const q = (text ?? input).trim();
    if (!q || busy) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setBusy(true);
    let answer = await askGemini(q, state);
    setEngine(answer ? 'gemini-2.5-flash' : 'local-swarm-engine');
    if (!answer) answer = localAgentAnswer(q, state);
    setMessages((m) => [...m, { role: 'ai', text: answer }]);
    setBusy(false);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="flex h-[600px] flex-col overflow-hidden lg:col-span-2">
        <div className="flex items-center gap-2 border-b border-slate-700/50 px-4 py-3">
          <MessageSquare className="h-4 w-4 text-cyan-300" />
          <span className="font-mono text-xs font-bold tracking-widest text-slate-300">AI COMMAND CENTER — COPILOT</span>
          <Pill tone={geminiKey ? 'cyan' : 'slate'} className="ml-auto">{geminiKey ? 'GEMINI LINKED' : 'LOCAL SWARM ENGINE'}</Pill>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.map((m, i) => (
            <div key={i} className={cls('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
              <div className={cls('max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
                m.role === 'user' ? 'rounded-br-sm bg-cyan-500/15 text-cyan-100 ring-1 ring-cyan-500/30' : 'rounded-bl-sm bg-slate-900/70 text-slate-200 ring-1 ring-slate-700/60')}>
                {m.text}
              </div>
            </div>
          ))}
          {busy && (
            <div className="flex justify-start">
              <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm bg-slate-900/70 px-4 py-2.5 text-xs text-slate-400 ring-1 ring-slate-700/60">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Consulting live swarm state…
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>
        <div className="border-t border-slate-700/50 p-3">
          <div className="flex gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder="Ask the copilot about the live operation…"
              className="flex-1 rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-2.5 text-sm text-slate-100 outline-none focus:border-cyan-500/60" />
            <button onClick={() => send()} disabled={busy}
              className="flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-black tracking-widest text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50">
              <Send className="h-4 w-4" /> SEND
            </button>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        <Card className="p-4">
          <span className="font-mono text-xs font-bold tracking-widest text-slate-300">QUICK PROMPTS</span>
          <div className="mt-3 space-y-2">
            {QUICK_PROMPTS.map((p) => (
              <button key={p} onClick={() => send(p)} disabled={busy}
                className="flex w-full items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/50 px-3 py-2.5 text-left text-xs text-slate-300 transition hover:border-cyan-500/50 hover:text-cyan-300 disabled:opacity-50">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-cyan-400" /> {p}
                <ChevronRight className="ml-auto h-3.5 w-3.5 text-slate-600" />
              </button>
            ))}
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-emerald-300" />
            <span className="font-mono text-xs font-bold tracking-widest text-slate-300">REASONING ENGINE</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            {engine === 'gemini-2.5-flash' || (engine === null && geminiKey)
              ? 'Gemini 2.5 Flash is answering against a live snapshot of operational state.'
              : 'Running the local multi-agent reasoning engine, grounded in the current live React state. Set VITE_GEMINI_API_KEY to route answers through Gemini 2.5 Flash, with automatic fallback to this engine.'}
          </p>
        </Card>
      </div>
    </div>
  );
}

/* ============================================================
   TAB: ANALYTICS
   ============================================================ */
const tooltipStyle = { backgroundColor: '#0B1426', border: '1px solid #334155', borderRadius: 12, fontSize: 12, color: '#e2e8f0' };

function AnalyticsTab({ supplies, sosRequests, proposals }) {
  const delivered = sosRequests.filter((s) => s.status === 'DELIVERED').length;
  const invData = supplies.map((s) => ({
    name: s.name.replace(' Packages', '').replace(' Kits', '').replace('Essential ', ''),
    Available: s.wh['WH-01'] + s.wh['WH-02'],
    Required: s.required,
  }));

  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <Timer className="h-4 w-4 text-cyan-300" />
            <span className="font-mono text-xs font-bold tracking-widest text-slate-300">RESPONSE TIME TREND (MINUTES)</span>
            <Pill tone="emerald" className="ml-auto">18M AVG / 94.2% ON-TARGET</Pill>
          </div>
          <div className="mt-3 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ANALYTICS_TREND} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="gResp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={C.cyan} stopOpacity={0.5} />
                    <stop offset="100%" stopColor={C.cyan} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1E293B" strokeDasharray="3 3" />
                <XAxis dataKey="t" stroke="#64748B" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="response" name="Avg response (min)" stroke={C.cyan} strokeWidth={2} fill="url(#gResp)" />
                <Area type="monotone" dataKey="target" name="SLA target" stroke={C.emerald} strokeWidth={1.5} strokeDasharray="5 4" fill="none" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-blue-300" />
            <span className="font-mono text-xs font-bold tracking-widest text-slate-300">REQUESTS vs DISPATCHES (7-DAY)</span>
          </div>
          <div className="mt-3 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ANALYTICS_VOLUME} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid stroke="#1E293B" strokeDasharray="3 3" />
                <XAxis dataKey="day" stroke="#64748B" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="requests" name="SOS requests" fill={C.red} radius={[4, 4, 0, 0]} />
                <Bar dataKey="dispatches" name="Dispatches" fill={C.cyan} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card className="p-4">
        <div className="flex items-center gap-2">
          <Boxes className="h-4 w-4 text-emerald-300" />
          <span className="font-mono text-xs font-bold tracking-widest text-slate-300">INVENTORY: AVAILABLE vs REQUIRED (6 CATEGORIES)</span>
          <Pill tone="slate" className="ml-auto">{delivered} DELIVERIES LOGGED</Pill>
        </div>
        <div className="mt-3 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={invData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid stroke="#1E293B" strokeDasharray="3 3" />
              <XAxis dataKey="name" stroke="#64748B" fontSize={10} tickLine={false} interval={0} angle={-12} dy={8} height={44} />
              <YAxis stroke="#64748B" fontSize={10} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="Available" fill={C.emerald} radius={[4, 4, 0, 0]} />
              <Bar dataKey="Required" fill="#475569" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

/* ============================================================
   GIT & VERCEL MODAL
   ============================================================ */
function GitVercelModal({ onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <Card className="max-h-[85vh] w-full max-w-2xl overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2">
          <GitBranch className="h-5 w-5 text-cyan-300" />
          <h2 className="font-mono text-sm font-black tracking-widest text-slate-100">GIT PUSH & VERCEL DEPLOYMENT</h2>
          <button onClick={onClose} className="ml-auto text-slate-500 transition hover:text-slate-200"><X className="h-5 w-5" /></button>
        </div>

        <section className="mt-5">
          <h3 className="flex items-center gap-2 text-xs font-bold tracking-widest text-cyan-300"><GitBranch className="h-3.5 w-3.5" /> STEP 1 — PUSH TO GITHUB</h3>
          {[
            'git init',
            'git add .',
            'git commit -m "RESCUE SWARM: autonomous emergency response dashboard"',
            'git branch -M main',
            'git remote add origin https://github.com/<your-username>/rescue-swarm.git',
            'git push -u origin main',
          ].map((cmd) => (
            <pre key={cmd} className="mt-2 overflow-x-auto rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 font-mono text-xs text-emerald-300">$ {cmd}</pre>
          ))}
        </section>

        <section className="mt-6">
          <h3 className="flex items-center gap-2 text-xs font-bold tracking-widest text-cyan-300"><Rocket className="h-3.5 w-3.5" /> STEP 2 — DEPLOY ON VERCEL</h3>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-slate-300">
            <li>Go to <span className="font-mono text-cyan-300">vercel.com/new</span> and sign in with GitHub.</li>
            <li>Import the <span className="font-mono text-cyan-300">rescue-swarm</span> repository.</li>
            <li>Vercel auto-detects Vite. Framework Preset: <span className="font-mono text-cyan-300">Vite</span>; Build Command: <span className="font-mono text-cyan-300">npm run build</span>; Output Dir: <span className="font-mono text-cyan-300">dist</span>.</li>
            <li>Optional: add environment variable <span className="font-mono text-cyan-300">VITE_GEMINI_API_KEY</span> under Project Settings → Environment Variables to link the Gemini copilot.</li>
            <li>Click <span className="font-bold text-slate-100">Deploy</span>. Every future <span className="font-mono text-cyan-300">git push</span> to main triggers an automatic redeploy.</li>
          </ol>
          <p className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-[11px] text-amber-300">
            Terminal alternative: run <span className="font-mono font-bold">npm i -g vercel</span>, then <span className="font-mono font-bold">vercel --prod</span> from the project root.
          </p>
        </section>
      </Card>
    </div>
  );
}

/* ============================================================
   MAIN APP
   ============================================================ */
const TABS = [
  { id: 'map', label: 'Tactical Map & Swarm', icon: Crosshair },
  { id: 'supply', label: 'Supply Chain', icon: Boxes },
  { id: 'sos', label: 'Emergency SOS', icon: Siren },
  { id: 'command', label: 'AI Command Center', icon: Cpu },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

function Dashboard({ commander, onLogout }) {
  const [tab, setTab] = useState('map');
  const [showGit, setShowGit] = useState(false);
  const [tick, setTick] = useState(0);

  const [sectors, setSectors] = useState(INITIAL_SECTORS);
  const [vehicles, setVehicles] = useState(INITIAL_VEHICLES);
  const [supplies, setSupplies] = useState(SUPPLY_CATEGORIES);
  const [sosRequests, setSosRequests] = useState(INITIAL_SOS);
  const [routes, setRoutes] = useState(ROUTES);
  const [proposals, setProposals] = useState([
    { id: 'PRP-4401', sosId: 'SOS-1001', vehicleId: 'RV-01', routeId: 'R-01', whId: 'WH-01', status: 'PENDING', agent: 'LOG-AI',
      items: [{ catId: 'water', qty: 120 }, { catId: 'food', qty: 80 }, { catId: 'meds', qty: 30 }],
      notes: 'Akshaya Colony stranding confirmed. RV-01 staged at WH-01; corridor R-01 ground-verified safe. 120 water, 80 food, 30 medicines recommended.' },
  ]);
  const [feed, setFeed] = useState([
    { id: uid('f'), agent: 'WTH-AI', msg: 'Cyclone Vayu landfall track stable. Deccan sector rainfall 214mm/24h, winds 68 km/h.', time: nowTime() },
    { id: uid('f'), agent: 'LOG-AI', msg: 'Human Approval Gate engaged. Proposal PRP-4401 awaiting Commander authorization.', time: nowTime() },
  ]);
  const [layers, setLayers] = useState({ weather: true, routes: true, hubs: true, vehicles: true, sos: true });
  const [selection, setSelection] = useState(null);
  const [runningAgent, setRunningAgent] = useState(null);
  const [swarmRunning, setSwarmRunning] = useState(false);
  const feedIdRef = useRef(0);

  const logFeed = useCallback((agent, msg) => {
    feedIdRef.current += 1;
    setFeed((f) => [{ id: uid('f'), agent, msg, time: nowTime() }, ...f].slice(0, 60));
  }, []);

  /* Ambient telemetry: sector jitter + clock */
  useEffect(() => {
    const t = setInterval(() => {
      setTick((x) => x + 1);
      setSectors((prev) => prev.map((s) => ({
        ...s,
        rainfall: Math.max(0, s.rainfall + Math.round((Math.random() - 0.5) * 6)),
        wind: Math.max(5, s.wind + Math.round((Math.random() - 0.5) * 3)),
      })));
    }, 4000);
    return () => clearInterval(t);
  }, []);

  /* Ambient agent chatter */
  useEffect(() => {
    const chatter = [
      ['WTH-AI', 'Weather scan complete — no new cyclone cells detected in adjacent grids.'],
      ['RTE-AI', 'Corridor sweep: R-02 remains BLOCKED_FLOODED. No safe-passage claim issued.'],
      ['REQ-AI', 'Listening post active. No new SOS signals on emergency frequencies.'],
      ['SUP-AI', 'Warehouse cycle count reconciled. Discrepancy 0.0%.'],
      ['LOG-AI', 'Swarm heartbeat OK. All 5 agents reporting nominal.'],
    ];
    let i = 0;
    const t = setInterval(() => {
      const [a, m] = chatter[i % chatter.length];
      logFeed(a, m);
      i += 1;
    }, 9000);
    return () => clearInterval(t);
  }, [logFeed]);

  /* Vehicle movement */
  useEffect(() => {
    const t = setInterval(() => {
      setVehicles((prev) => prev.map((v) => {
        if (v.status !== 'IN_TRANSIT' || !v.target) return v;
        const dx = v.target.x - v.x, dy = v.target.y - v.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.9) {
          if (!v.onSite) {
            logFeed('LOG-AI', `${v.id} on site at mission ${v.mission || 'target'}. Awaiting delivery confirmation from ground team.`);
            return { ...v, x: v.target.x, y: v.target.y, onSite: true };
          }
          return v;
        }
        const step = 1.1;
        return { ...v, x: v.x + (dx / dist) * step, y: v.y + (dy / dist) * step, onSite: false };
      }));
    }, 900);
    return () => clearInterval(t);
  }, [logFeed]);

  /* ---- Actions ---- */
  const nextSosNum = useRef(1004);
  const nextProposal = useRef(4402);

  const assignProposal = useCallback((sos) => {
    const vehicle = vehicles.find((v) => v.status === 'AVAILABLE');
    const safeRoute = routes.find((r) => r.status === 'VERIFIED_SAFE' && Math.hypot(r.to.x - sos.x, r.to.y - sos.y) < 18);
    const anyRoute = routes.find((r) => Math.hypot(r.to.x - sos.x, r.to.y - sos.y) < 22);
    const route = safeRoute || anyRoute || null;
    const items = Object.entries(sos.supplies).filter(([, q]) => q > 0).map(([catId, qty]) => ({ catId, qty }));
    const proposal = {
      id: `PRP-${nextProposal.current++}`,
      sosId: sos.id, vehicleId: vehicle?.id || null, routeId: route?.id || null,
      whId: safeRoute?.from || 'WH-01', status: 'PENDING', agent: 'LOG-AI', items,
      notes: `Auto-triage for ${sos.id} (${sos.priority}). ${vehicle ? `${vehicle.id} assigned.` : 'No vehicle available — manual assignment required.'} ${route ? `Route ${route.id} proposed (${ROUTE_STYLE[route.status].label}).` : 'No mapped corridor — route must be plotted.'}`,
    };
    setProposals((p) => [proposal, ...p]);
    logFeed('REQ-AI', `SOS ${sos.id} triaged: ${sos.type} in sector ${sos.sector}, ${sos.people} people affected, priority ${sos.priority}.`);
    logFeed('RTE-AI', route
      ? `Corridor ${route.id} proposed for ${sos.id} — status ${ROUTE_STYLE[route.status].label}${route.status !== 'VERIFIED_SAFE' ? '. Safety NOT verified; Commander override required.' : '.'}`
      : `No verified corridor to ${sos.location}. Route plotting required before dispatch.`);
    logFeed('LOG-AI', `Dispatch proposal ${proposal.id} queued for human approval at the Gate.`);
  }, [vehicles, routes, logFeed]);

  const submitSos = (form) => {
    const sector = sectors.find((s) => s.id === form.sector);
    const sos = {
      id: `SOS-${nextSosNum.current++}`,
      requester: form.requester, sector: form.sector, location: form.location,
      x: form.x !== '' ? Math.min(100, Math.max(0, Number(form.x))) : sector.x + (Math.random() * 6 - 3),
      y: form.y !== '' ? Math.min(100, Math.max(0, Number(form.y))) : sector.y + (Math.random() * 6 - 3),
      type: form.type, people: form.people, supplies: form.supplies, priority: form.priority,
      status: 'TRIAGE', createdAt: Date.now(),
    };
    setSosRequests((prev) => [...prev, sos]);
    logFeed('WTH-AI', `New SOS at ${sos.location}: local conditions — rainfall ${sector.rainfall}mm/24h, wind ${sector.wind} km/h, sector ${sector.severity}.`);
    assignProposal(sos);
  };

  const approveProposal = (pid) => {
    const p = proposals.find((x) => x.id === pid);
    if (!p) return;
    const sos = sosRequests.find((s) => s.id === p.sosId);
    const route = routes.find((r) => r.id === p.routeId);
    if (!route || route.status !== 'VERIFIED_SAFE') {
      logFeed('RTE-AI', `Commander override logged for ${p.id}: proceeding on ${route ? ROUTE_STYLE[route.status].label : 'unmapped'} corridor. Safety caveat recorded.`);
    }
    setSupplies((prev) => prev.map((s) => {
      const item = p.items.find((i) => i.catId === s.id);
      if (!item) return s;
      const wh = { ...s.wh };
      const take = Math.min(wh[p.whId] ?? 0, item.qty);
      wh[p.whId] = Math.max(0, wh[p.whId] - take);
      return { ...s, wh };
    }));
    setVehicles((prev) => prev.map((v) => v.id === p.vehicleId
      ? { ...v, status: 'IN_TRANSIT', target: sos ? { x: sos.x, y: sos.y } : v.target, mission: p.sosId, onSite: false, x: v.x ?? FACILITIES.find((f) => f.id === v.hub)?.x, y: v.y ?? FACILITIES.find((f) => f.id === v.hub)?.y }
      : v));
    if (sos) setSosRequests((prev) => prev.map((s) => s.id === sos.id ? { ...s, status: 'DISPATCHED' } : s));
    setProposals((prev) => prev.map((x) => x.id === pid ? { ...x, status: 'APPROVED' } : x));
    logFeed('LOG-AI', `Commander APPROVED ${p.id}. Stock deducted from ${p.whId}; ${p.vehicleId} rolling to ${sos?.location}.`);
    logFeed('SUP-AI', `Inventory committed: ${p.items.map((i) => `${i.qty} ${SUPPLY_CATEGORIES.find((c) => c.id === i.catId)?.name}`).join(', ')} out of ${p.whId}.`);
  };

  const rejectProposal = (pid) => {
    const p = proposals.find((x) => x.id === pid);
    setProposals((prev) => prev.map((x) => x.id === pid ? { ...x, status: 'REJECTED' } : x));
    if (p) setSosRequests((prev) => prev.map((s) => s.id === p.sosId ? { ...s, status: 'TRIAGE' } : s));
    logFeed('LOG-AI', `Commander REJECTED ${p.id}. Vehicle recalled to ${p.whId ? 'staging' : 'hub'}; ${p.sosId} returned to triage.`);
  };

  const rerouteProposal = (pid) => {
    const p = proposals.find((x) => x.id === pid);
    if (!p) return;
    const sos = sosRequests.find((s) => s.id === p.sosId);
    const safeAlt = routes.find((r) => r.id !== p.routeId && r.status === 'VERIFIED_SAFE' && sos && Math.hypot(r.to.x - sos.x, r.to.y - sos.y) < 25);
    if (safeAlt) {
      setProposals((prev) => prev.map((x) => x.id === pid ? { ...x, routeId: safeAlt.id, status: 'PENDING', whId: safeAlt.from, notes: `Re-route by Commander. RTE-AI reassigned corridor ${safeAlt.id} (VERIFIED_SAFE) from ${safeAlt.from}.` } : x));
      logFeed('RTE-AI', `Re-route complete for ${p.id}: corridor ${safeAlt.id} is ground-verified safe. Proposal returned to the approval queue.`);
    } else {
      setProposals((prev) => prev.map((x) => x.id === pid ? { ...x, status: 'PENDING', notes: 'Re-route requested. RTE-AI has no verified corridor; ground team verification dispatched.' } : x));
      logFeed('RTE-AI', `Re-route requested for ${p.id}. No VERIFIED_SAFE corridor available — ground verification team dispatched. RTE-AI will not claim safety without verification.`);
    }
  };

  const completeDelivery = (sosId) => {
    const p = proposals.find((x) => x.sosId === sosId && x.status === 'APPROVED');
    setSosRequests((prev) => prev.map((s) => s.id === sosId ? { ...s, status: 'DELIVERED' } : s));
    if (p) {
      setVehicles((prev) => prev.map((v) => v.id === p.vehicleId
        ? { ...v, status: 'AVAILABLE', mission: null, target: null, onSite: false }
        : v));
      setProposals((prev) => prev.map((x) => x.id === p.id ? { ...x, status: 'COMPLETED' } : x));
      logFeed('LOG-AI', `Delivery confirmed for ${sosId}. ${p.vehicleId} released back to available fleet.`);
    }
    logFeed('REQ-AI', `SOS ${sosId} marked DELIVERED by Commander. Request closed.`);
  };

  const airliftRestock = (catId) => {
    setSupplies((prev) => prev.map((s) => s.id === catId
      ? { ...s, wh: { ...s.wh, 'WH-01': s.wh['WH-01'] + 800, 'WH-02': s.wh['WH-02'] + 500 } } : s));
    const cat = supplies.find((s) => s.id === catId);
    logFeed('SUP-AI', `Emergency airlift inbound: +800 ${cat.unit} to WH-01, +500 ${cat.unit} to WH-02 (${cat.name}). ETA 45 min.`);
  };

  /* ---- Swarm triage ---- */
  const runSwarmTriage = () => {
    if (swarmRunning) return;
    setSwarmRunning(true);
    const candidate = sosRequests.find((s) => s.status === 'TRIAGE' && !proposals.some((p) => p.sosId === s.id && p.status === 'PENDING'))
      || sosRequests.filter((s) => s.status !== 'DELIVERED').sort((a, b) => PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority))[0];
    const steps = [
      ['WTH', `Full-grid weather sweep initiated. Cyclone Vayu outer bands persist over Deccan sector; ${sectors.filter((s) => s.severity === 'CRITICAL').length} critical zones flagged.`],
      ['SUP', `Inventory sweep: ${supplies.reduce((a, s) => a + s.wh['WH-01'] + s.wh['WH-02'], 0).toLocaleString()} units on hand across 6 categories; ${supplies.filter((s) => s.wh['WH-01'] + s.wh['WH-02'] < s.required).length} categories below requirement.`],
      ['RTE', candidate ? `Route mesh re-validated toward ${candidate.location}. Only VERIFIED_SAFE corridors will be proposed for dispatch.` : 'Route mesh re-validated across all mapped corridors.'],
      ['REQ', candidate ? `Triage consolidated: ${candidate.id} (${candidate.priority}) at ${candidate.location} — ${candidate.people} people affected — selected as top dispatch priority.` : 'No outstanding SOS requests. Standing by.'],
    ];
    steps.forEach(([agent, msg], i) => {
      setTimeout(() => { setRunningAgent(`${agent}-AI`); logFeed(`${agent}-AI`, msg); }, i * 1100);
    });
    setTimeout(() => {
      setRunningAgent('LOG-AI');
      if (candidate) {
        assignProposal(candidate);
        logFeed('LOG-AI', `Swarm triage complete. Dispatch proposal queued for ${candidate.id} — Commander authorization required at the Human Gate.`);
      } else {
        logFeed('LOG-AI', 'Swarm triage complete. No dispatch required — all requests fulfilled. Standing by.');
      }
      setRunningAgent(null);
      setSwarmRunning(false);
    }, steps.length * 1100 + 400);
  };

  const handleMapClick = (sel) => {
    if (sel.__toggle) { setLayers((l) => ({ ...l, [sel.__toggle]: !l[sel.__toggle] })); return; }
    setSelection((s) => (s?.type === sel.type && s?.id === sel.id ? null : sel));
  };

  /* ---- KPIs ---- */
  const kpi = useMemo(() => {
    const active = sosRequests.filter((s) => s.status !== 'DELIVERED');
    const avail = vehicles.filter((v) => v.status === 'AVAILABLE');
    const transit = vehicles.filter((v) => v.status === 'IN_TRANSIT');
    const totalInv = supplies.reduce((a, s) => a + s.wh['WH-01'] + s.wh['WH-02'], 0);
    const pendingProps = proposals.filter((p) => p.status === 'PENDING');
    const activeMissions = proposals.filter((p) => p.status === 'APPROVED');
    const completed = sosRequests.filter((s) => s.status === 'DELIVERED').length;
    const shortages = supplies.filter((s) => s.wh['WH-01'] + s.wh['WH-02'] < s.required).length;
    return { active, avail, transit, totalInv, pendingProps, activeMissions, completed, shortages };
  }, [sosRequests, vehicles, supplies, proposals]);

  const stateSnapshot = { supplies, sectors, vehicles, sosRequests, proposals };

  return (
    <div className="dashboard-shell min-h-screen bg-[#050B18] text-slate-200">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-700/50 bg-[#050B18]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-cyan-500/15 p-2 ring-1 ring-cyan-500/40">
              <LifeBuoy className="h-5 w-5 text-cyan-300" />
            </div>
            <div>
              <h1 className="font-mono text-sm font-black tracking-[0.12em] text-slate-100">RESCUE SWARM</h1>
              <p className="text-[10px] tracking-wider text-slate-500">AUTONOMOUS EMERGENCY RESPONSE & SUPPLY CHAIN LOGISTICS</p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2 text-[11px] font-semibold tracking-wider text-slate-300 md:flex">
              <BadgeCheck className="h-3.5 w-3.5 text-emerald-400" /> {commander.name.toUpperCase()}
            </span>
            <button onClick={() => setShowGit(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2 text-[11px] font-bold tracking-wider text-slate-300 transition hover:border-cyan-500/50 hover:text-cyan-300">
              <GitBranch className="h-3.5 w-3.5" /> GIT & VERCEL
            </button>
            <button onClick={onLogout}
              className="flex items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-[11px] font-bold tracking-wider text-red-300 transition hover:bg-red-500/20">
              <LogOut className="h-3.5 w-3.5" /> LOGOUT
            </button>
          </div>
        </div>
        <TelemetryBanner tick={tick} />
      </header>

      <main className="mx-auto max-w-[1440px] space-y-5 p-4 sm:p-6">
        {/* KPI strip */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
          <KpiCard icon={Siren} tone="red" label="ACTIVE EMERGENCIES" value={kpi.active.length} sub={`${sosRequests.length} total logged`} />
          <KpiCard icon={Truck} tone="emerald" label="AVAILABLE VEHICLES" value={kpi.avail.length} sub={`${kpi.transit.length} in transit`} />
          <KpiCard icon={Boxes} tone="cyan" label="TOTAL INVENTORY" value={kpi.totalInv.toLocaleString()} sub="units · 6 classes" />
          <KpiCard icon={Package} tone="blue" label="PENDING DELIVERIES" value={kpi.activeMissions.length} sub={`${kpi.pendingProps.length} pending approval`} />
          <KpiCard icon={PackageCheck} tone="emerald" label="COMPLETED DROPS" value={kpi.completed} sub="confirmed by ground team" />
          <KpiCard icon={AlertTriangle} tone="amber" label="SUPPLY SHORTAGES" value={kpi.shortages} sub="categories below target" />
          <KpiCard icon={Timer} tone="cyan" label="RESPONSE SLA" value="18m Avg" sub="94.2% on-target" />
        </div>

        {/* Tabs */}
        <nav className="flex flex-wrap gap-2 border-b border-slate-800/80 pb-1">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={cls('flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition',
                tab === t.id
                  ? 'border-cyan-500/50 bg-cyan-500/10 text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.15)]'
                  : 'border-slate-700 bg-slate-900/50 text-slate-400 hover:border-slate-600 hover:text-slate-200')}>
              <t.icon className="h-4 w-4" /> {t.label}
              {t.id === 'map' && kpi.pendingProps.length > 0 && (
                <span className="rounded-full bg-amber-500 px-1.5 text-[9px] font-black text-slate-950">{kpi.pendingProps.length}</span>
              )}
            </button>
          ))}
        </nav>

        {/* Tab content */}
        {tab === 'map' && (
          <div className="space-y-4">
            <Card className="flex flex-wrap items-center gap-3 p-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-cyan-300" />
                <div>
                  <p className="font-mono text-xs font-black tracking-wide text-slate-100">MULTI-AGENT SWARM CONTROL</p>
                  <p className="text-[11px] text-slate-500">WTH-AI · SUP-AI · RTE-AI · REQ-AI · LOG-AI — sequential triage scan</p>
                </div>
              </div>
              <div className="ml-auto flex flex-wrap gap-1.5">
                {Object.values(AGENTS).map((a) => (
                  <span key={a.id} className={cls('flex items-center gap-1 rounded-lg border px-2 py-1 font-mono text-[10px] font-bold transition',
                    runningAgent === a.id ? 'animate-pulse border-cyan-500/60 bg-cyan-500/15 text-cyan-300' : 'border-slate-700 bg-slate-900/50 text-slate-400')}>
                    <a.icon className="h-3 w-3" style={{ color: a.color }} /> {a.id}
                  </span>
                ))}
              </div>
              <button onClick={runSwarmTriage} disabled={swarmRunning}
                className="flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-xs font-black tracking-widest text-slate-950 transition hover:bg-cyan-400 disabled:opacity-60">
                {swarmRunning ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Target className="h-4 w-4" />}
                {swarmRunning ? 'SWARM TRIAGE RUNNING…' : 'RUN FULL SWARM TRIAGE'}
              </button>
            </Card>

            <div className="grid gap-5 xl:grid-cols-3">
              <div className="space-y-4 xl:col-span-2">
                <TacticalMap
                  sectors={sectors} facilities={FACILITIES} vehicles={vehicles} sosRequests={sosRequests}
                  routes={routes} layers={layers} onInspect={handleMapClick} selected={selection}
                />
                <TacticalInspector
                  selection={selection} onClose={() => setSelection(null)} onCompleteDelivery={completeDelivery}
                  data={{ sectors, facilities: FACILITIES, vehicles, sosRequests, routes, supplies }}
                />
                <ApprovalQueue
                  proposals={proposals} sosRequests={sosRequests} vehicles={vehicles} routes={routes}
                  onApprove={approveProposal} onReject={rejectProposal} onReroute={rerouteProposal} onCompleteDelivery={completeDelivery}
                />
              </div>
              <AgentFeed feed={feed} runningAgent={runningAgent} />
            </div>
          </div>
        )}

        {tab === 'supply' && <SupplyTab supplies={supplies} onAirlift={airliftRestock} feed={feed} />}
        {tab === 'sos' && <SosTab sosRequests={sosRequests} onSubmit={submitSos} />}
        {tab === 'command' && <CommandTab state={stateSnapshot} />}
        {tab === 'analytics' && <AnalyticsTab supplies={supplies} sosRequests={sosRequests} proposals={proposals} />}

        <footer className="flex flex-wrap items-center gap-2 py-5 text-[10px] tracking-wide text-slate-600">
          <span>RESCUE SWARM v2.4.0</span>
          <span>·</span>
          <span>SIMULATED TRAINING ENVIRONMENT — NOT FOR REAL-WORLD EMERGENCY USE</span>
          <span className="ml-auto flex items-center gap-1.5"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> ALL SYSTEMS NOMINAL</span>
        </footer>
      </main>

      {showGit && <GitVercelModal onClose={() => setShowGit(false)} />}
    </div>
  );
}

export default function App() {
  const [commander, setCommander] = useState(null);
  return (
    <ErrorBoundary>
      {commander
        ? <Dashboard commander={commander} onLogout={() => setCommander(null)} />
        : <LoginScreen onLogin={(name, email) => setCommander({ name, email })} />}
    </ErrorBoundary>
  );
}
