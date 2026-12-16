import React, { useState } from 'react';
import { Activity, ArrowLeft, CalendarDays, CheckCircle2, ClipboardList, CreditCard, FlaskConical, HeartPulse, Hospital, Mail, Pill, ShieldCheck, Stethoscope, Users } from 'lucide-react';

/**
 * Public client-acquisition walkthrough. Fictional, in-memory records ONLY.
 * Never mount a live hospital workstation or call a hospital API from this route.
 */
type Role = 'Administrator' | 'Receptionist' | 'Doctor' | 'Nurse' | 'Laboratory' | 'Pharmacist' | 'Finance' | 'Patient';
type DemoPatient = { id: string; name: string; age: number; complaint: string; triage: string; lab: string; prescription: string; bill: number; paid: boolean };
const starter: DemoPatient[] = [
  { id: 'DEMO-1001', name: 'Alex Sample', age: 34, complaint: 'Routine consultation', triage: 'Waiting', lab: 'Not ordered', prescription: 'Not issued', bill: 25, paid: false },
  { id: 'DEMO-1002', name: 'Jordan Example', age: 42, complaint: 'Follow-up consultation', triage: 'Completed', lab: 'Sample result ready', prescription: 'Sample medication', bill: 45, paid: false },
];
const roles: { name: Role; text: string }[] = [
  { name: 'Administrator', text: 'Operational overview' }, { name: 'Receptionist', text: 'Register patients' },
  { name: 'Doctor', text: 'Clinical encounter' }, { name: 'Nurse', text: 'Triage and vital signs' },
  { name: 'Laboratory', text: 'Diagnostic results' }, { name: 'Pharmacist', text: 'Prescription dispensing' },
  { name: 'Finance', text: 'Billing and receipts' }, { name: 'Patient', text: 'Patient experience' },
];
const roleInstructions: Record<Role, string> = {
  Administrator: 'View the overview and track activity across clinical and administrative modules.',
  Receptionist: 'Register a fictional patient and see the new record appear immediately.',
  Doctor: 'Select a fictional patient and enter a sample clinical prescription.',
  Nurse: 'Update a fictional patient triage status.',
  Laboratory: 'Record a simulated laboratory result.',
  Pharmacist: 'Update a sample prescription dispensing status.',
  Finance: 'Mark a simulated invoice as paid; no actual money is collected.',
  Patient: 'Browse a sample care journey and visit history.',
};
const formatMoney = (amount: number) => 'US$' + amount.toFixed(2);

export default function PublicDemoShowcase() {
  const [role, setRole] = useState<Role>('Administrator');
  const [patients, setPatients] = useState<DemoPatient[]>(starter);
  const [selected, setSelected] = useState(starter[0].id);
  const [name, setName] = useState('');
  const [notice, setNotice] = useState('');
  const person = patients.find(p => p.id === selected) || patients[0];
  const update = (patch: Partial<DemoPatient>) => {
    setPatients(all => all.map(p => p.id === selected ? { ...p, ...patch } : p));
    setNotice('Sample record updated in this browser session.');
  };
  const addPatient = (event: React.FormEvent) => {
    event.preventDefault();
    const clean = name.trim().slice(0, 80);
    if (!clean) return;
    const id = 'DEMO-' + String(Date.now()).slice(-7);
    setPatients(p => [...p, { id, name: clean, age: 30, complaint: 'Demo registration', triage: 'Waiting', lab: 'Not ordered', prescription: 'Not issued', bill: 20, paid: false }]);
    setSelected(id);
    setName('');
    setNotice('Fictional patient registered in your demo session.');
  };
  const reset = () => { setPatients(starter); setSelected(starter[0].id); setNotice('Demo records restored to their original examples.'); };
  const moduleAction: Partial<Record<Role, { label: string; act: () => void }>> = {
    Doctor: { label: 'Issue sample prescription', act: () => update({ prescription: 'Sample medication ordered' }) },
    Nurse: { label: 'Complete sample triage', act: () => update({ triage: 'Completed' }) },
    Laboratory: { label: 'Release simulated result', act: () => update({ lab: 'Sample result ready' }) },
    Pharmacist: { label: 'Dispense sample prescription', act: () => update({ prescription: 'Sample medication dispensed' }) },
    Finance: { label: 'Mark sample invoice paid', act: () => update({ paid: true }) },
  };
  const action = moduleAction[role];
  const buttons = [Users, ClipboardList, Stethoscope, HeartPulse, FlaskConical, Pill, CreditCard, CalendarDays];
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-emerald-950 text-white border-t-4 border-orange-400">
        <div className="max-w-6xl mx-auto px-5 py-6 flex flex-wrap items-center justify-between gap-4">
          <div><p className="text-sm font-semibold tracking-widest text-emerald-200">TOTAG IT SERVICES</p><h1 className="text-3xl font-extrabold">TOTAG eHospital</h1><p className="text-emerald-100">Interactive Healthcare Management Showcase</p></div>
          <a href="/" className="inline-flex items-center gap-2 rounded-lg border border-emerald-300 px-4 py-2 text-sm hover:bg-emerald-900"><ArrowLeft size={16}/> Hospital website</a>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-5 py-7 space-y-6">
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-950 flex gap-3"><ShieldCheck className="shrink-0" size={22}/><div><strong>PUBLIC DEMONSTRATION — FICTIONAL DATA ONLY</strong><p>This is a self-contained product showcase, not a medical system or actual patient portal. No real patient information, clinical decisions, payments, or hospital records are used. Changes exist only in this browser session and reset on refresh.</p></div></div>
        <section><h2 className="text-xl font-bold mb-1">Explore by healthcare role</h2><p className="text-slate-600 text-sm mb-4">No account or approval required. Select any role to interact with example workflows.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{roles.map((item, i) => { const Icon = buttons[i]; return <button key={item.name} onClick={() => { setRole(item.name); setNotice(''); }} className={`text-left rounded-xl border p-4 transition ${role === item.name ? 'bg-emerald-900 text-white border-emerald-900 shadow-lg' : 'bg-white border-slate-200 hover:border-emerald-600'}`}><Icon size={21}/><div className="font-bold mt-2">{item.name}</div><div className={`text-xs mt-1 ${role === item.name ? 'text-emerald-100' : 'text-slate-500'}`}>{item.text}</div></button>; })}</div>
        </section>
        <section className="grid lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 rounded-xl bg-white border border-slate-200 p-5 shadow-sm">
            <div className="flex flex-wrap justify-between items-center gap-3"><div><p className="text-xs font-bold text-emerald-700 uppercase">Current workspace</p><h2 className="text-2xl font-bold">{role}</h2></div><button onClick={reset} className="rounded-lg border px-3 py-2 text-sm hover:bg-slate-50">Reset example records</button></div>
            <p className="text-slate-600 mt-2 text-sm">{roleInstructions[role]}</p>
            <div className="mt-5"><label htmlFor="patient-select" className="block font-semibold text-sm mb-2">Choose fictional patient</label><select id="patient-select" className="w-full rounded-lg border border-slate-300 p-3 bg-white" value={selected} onChange={e=>{setSelected(e.target.value);setNotice('');}}>{patients.map(p=><option key={p.id} value={p.id}>{p.name} — {p.id}</option>)}</select></div>
            <div className="grid sm:grid-cols-2 gap-3 mt-4 text-sm">{[
              ['Patient ID', person.id], ['Visit reason', person.complaint], ['Triage', person.triage],
              ['Laboratory', person.lab], ['Medication', person.prescription], ['Billing', formatMoney(person.bill) + (person.paid ? ' • paid (simulation)' : ' • unpaid (simulation)')]
            ].map(([label,value])=><div key={label} className="p-3 bg-slate-50 rounded-lg border border-slate-100"><div className="text-xs text-slate-500">{label}</div><div className="font-semibold mt-1">{value}</div></div>)}</div>
            {role === 'Receptionist' && <form onSubmit={addPatient} className="mt-5 flex flex-wrap gap-2"><input aria-label="Fictional patient name" required value={name} onChange={e=>setName(e.target.value)} placeholder="Enter fictional patient name" className="flex-1 min-w-44 rounded-lg border border-slate-300 p-3"/><button className="bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg px-5 py-3 font-bold">Register sample patient</button></form>}
            {action && <button onClick={action.act} className="mt-5 bg-emerald-800 hover:bg-emerald-900 text-white px-5 py-3 rounded-lg font-semibold">{action.label}</button>}
            {notice && <p role="status" className="mt-4 flex items-center gap-2 text-emerald-800 text-sm"><CheckCircle2 size={17}/>{notice}</p>}
          </div>
          <aside className="space-y-4">
            <div className="rounded-xl bg-emerald-950 text-white p-5"><Hospital size={25}/><h3 className="font-bold text-lg mt-2">Sample facility overview</h3><div className="mt-4 grid grid-cols-2 gap-3">{[['Demo patients', patients.length],['Sample invoices', patients.length],['Triage completed', patients.filter(p=>p.triage==='Completed').length],['Paid examples',patients.filter(p=>p.paid).length]].map(([label,value])=><div key={label} className="bg-emerald-900 rounded-lg p-3"><div className="text-2xl font-bold">{value}</div><div className="text-xs text-emerald-100">{label}</div></div>)}</div></div>
            <div className="rounded-xl border bg-white p-5"><Activity className="text-emerald-700"/><h3 className="font-bold mt-2">Built for connected operations</h3><p className="text-sm text-slate-600 mt-2">Explore role-aware patient journeys, clinical coordination, diagnostic results, pharmacy workflows and billing concepts.</p><p className="text-xs text-slate-500 mt-2">This lightweight preview does not verify the full production modules.</p></div>
          </aside>
        </section>
        <section className="bg-white rounded-xl border p-6 flex flex-wrap gap-4 items-center justify-between"><div><h2 className="text-xl font-bold">Want this solution for your institution?</h2><p className="text-sm text-slate-600">Request a guided consultation, implementation scope or commercial proposal.</p><p className="text-sm mt-2">TOTAG IT Services · Monrovia, Liberia · +231 777 666 999</p></div><a className="inline-flex items-center gap-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white px-5 py-3 font-bold" href="mailto:info@totaggroup.com?subject=TOTAG%20eHospital%20Institutional%20Demo%20Inquiry"><Mail size={18}/> Contact TOTAG IT Services</a></section>
      </main>
    </div>
  );
}
