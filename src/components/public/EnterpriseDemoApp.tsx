import React, { useState } from 'react';
import { ShieldCheck, RotateCcw, Building2, Users } from 'lucide-react';
import { StaffWorkspace } from '../staff/StaffWorkspace';
import { PatientPortalView } from './PatientPortalView';
import { getDatabaseState, resetDatabaseToSeed } from '../../services/storageService';
import type { UserAccount } from '../../types/auth';

/**
 * Full existing ERP user interface, hosted ONLY on an independent demo origin.
 * This is deliberately not mounted on the operational hospital origin.
 * The dedicated demo container has no registry API and no DATABASE_URL.
 */
const roleChoices = [
  { label: 'Administrator', role: 'medical_director' },
  { label: 'Receptionist', role: 'front_desk_registration' },
  { label: 'Doctor', role: 'physician' },
  { label: 'Nurse', role: 'nurse_triage' },
  { label: 'Laboratory', role: 'lab_scientist' },
  { label: 'Pharmacist', role: 'pharmacist' },
  { label: 'Finance', role: 'cashier_billing' },
  { label: 'Patient', role: 'patient' },
] as const;

export default function EnterpriseDemoApp() {
  const db = getDatabaseState();
  const pick = (role: string): UserAccount => {
    const user = db.users.find(item => item.role === role);
    if (user) return user;
    // Some staging seeds omit reception. Generate a fictional, browser-only demo profile.
    const base = db.users.find(item => item.role === 'cashier_billing') || db.users[0];
    return {...base, id:'DEMO-'+role, username:'demo.'+role, fullName:'Demo '+role.replaceAll('_',' '), email:'demo@example.invalid', role:role as UserAccount['role'], department:'Fictional evaluation facility'};
  };
  const [activeRole, setActiveRole] = useState<(typeof roleChoices)[number]['label']>('Administrator');
  const [selectedUser, setSelectedUser] = useState<UserAccount>(() => pick('medical_director'));
  const [version, setVersion] = useState(0);
  const select = (choice: (typeof roleChoices)[number]) => {
    setActiveRole(choice.label);
    setSelectedUser(pick(choice.role));
  };
  const reset = () => {
    resetDatabaseToSeed();
    setVersion(value => value + 1);
    setSelectedUser(pick('medical_director'));
    setActiveRole('Administrator');
  };
  return <div className="min-h-screen bg-slate-50">
    <header className="bg-emerald-950 text-white border-t-4 border-orange-400 p-4 md:px-8">
      <div className="flex flex-wrap justify-between gap-3 items-center">
        <div><p className="text-xs uppercase tracking-widest text-emerald-200">TOTAG IT SERVICES · Product evaluation</p>
          <h1 className="text-2xl font-extrabold">TOTAG eHospital — Enterprise ERP Demo</h1></div>
        <button onClick={reset} className="rounded-lg px-4 py-2 bg-white text-emerald-950 font-bold flex items-center gap-2"><RotateCcw size={16}/> Reset fictional data</button>
      </div>
      <div className="mt-3 rounded-lg border border-amber-400 bg-amber-50 p-3 text-amber-950 text-sm flex items-start gap-2">
        <ShieldCheck size={19} className="shrink-0"/>
        <div><strong>PUBLIC SANDBOX — FICTIONAL DATA ONLY.</strong> Do not enter real patient or personal information. This isolated demo has no clinical database or live payment connection. Changes are local to this browser and may be cleared.</div>
      </div>
      <nav className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 mt-3" aria-label="Explore hospital workspaces">
        {roleChoices.map(choice=><button key={choice.label} aria-pressed={choice.label===activeRole} onClick={()=>select(choice)}
          className={'rounded-lg p-2 text-sm font-semibold '+(choice.label===activeRole?'bg-orange-400 text-emerald-950':'bg-emerald-900 hover:bg-emerald-800 text-white')}>
          {choice.label}</button>)}
      </nav>
    </header>
    <main>
      {activeRole==='Patient' ?
        <div key={'patient-'+version} className="max-w-7xl mx-auto p-3">
          <div className="bg-white rounded-xl border p-3 mb-3 flex items-center gap-2"><Users size={20}/><span className="font-semibold">Fictional patient portal — data from the demo workspace</span></div>
          <PatientPortalView onOpenAppointmentModal={()=>{}}/>
        </div> :
        <div key={version} className="relative">
          <div className="bg-emerald-50 border-y border-emerald-200 px-5 py-2 text-emerald-950 text-sm flex items-center gap-2"><Building2 size={16}/> Original J&J Memorial staff workspace UI · {activeRole} demonstration</div>
          <StaffWorkspace currentUser={selectedUser} onUserChange={user => {
            setSelectedUser(user);
            const choice=roleChoices.find(item=>item.role===user.role);
            if(choice)setActiveRole(choice.label);
          }} onBackToPublicSite={()=>{window.location.href='https://jjmemorial-staging.totag.network/';}}/>
        </div>}
    </main>
  </div>;
}
