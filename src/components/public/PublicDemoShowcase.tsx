import React, { useState } from 'react';
import { openDemoReceiptPdf } from './demoReceiptPdf';
import { RoleDashboard } from '../staff/RoleDashboard';
import { ExecutiveCommandCenter } from '../staff/ExecutiveCommandCenter';
import { TriageNursingWorkstation } from '../staff/TriageNursingWorkstation';
import { LaboratoryWorkstation } from '../staff/LaboratoryWorkstation';
import { ClinicalWorkstation } from '../staff/ClinicalWorkstation';
import { PharmacyWorkstation } from '../staff/PharmacyWorkstation';
import { BillingCashierWorkstation } from '../staff/BillingCashierWorkstation';
import { PatientRegistrationModal } from '../staff/PatientRegistrationModal';
import { MyHealthDashboard } from '../patient/MyHealthDashboard';
import type { AppDatabaseState } from '../../services/storageService';
import type { UserAccount, UserRole } from '../../types/auth';
import { Activity, ArrowLeft, CalendarDays, CheckCircle2, ClipboardList, CreditCard, FlaskConical, HeartPulse, Hospital, Mail, Pill, RotateCcw, ShieldCheck, Stethoscope, Users } from 'lucide-react';

/**
 * PUBLIC, FICTIONAL-DATA-ONLY PRODUCT TOUR.
 * Never import real staff workspaces, patient registry services, authentication, storage,
 * or network APIs. All mutations are limited to component memory and reset on refresh.
 */
type Role = 'Administrator' | 'Receptionist' | 'Doctor' | 'Nurse' | 'Laboratory' | 'Pharmacist' | 'Finance' | 'Patient';
type Stage = 'Registered' | 'Checked in' | 'Triaged' | 'Consulted' | 'Lab ordered' | 'Result released' | 'Prescription issued' | 'Dispensed' | 'Completed';
type Visit = {
  id: string; name: string; age: string; reason: string; date: string; stage: Stage;
  appointment: string; priority: string; temperature: string; pulse: string; bp: string; spo2: string;
  clinicalNote: string; assessment: string; test: string; labResult: string; labApproved?: boolean; events?: {id:string; at:string; source:Role; action:string; destination:string}[];
  medication: string; dosage: string; dispensed: boolean; charge: number; paid: boolean; receiptNumber?: string; paidAt?: string; paidAmount?: number;
};
const initial: Visit[] = [
  { id:'DEMO-1001', name:'Alex Sample', age:'34', reason:'Routine consultation', date:'2026-12-16', stage:'Registered', appointment:'09:30', priority:'Routine', temperature:'', pulse:'', bp:'', spo2:'', clinicalNote:'', assessment:'', test:'', labResult:'', medication:'', dosage:'', dispensed:false, charge:25, paid:false },
  { id:'DEMO-1002', name:'Jordan Example', age:'42', reason:'Follow-up consultation', date:'2026-12-16', stage:'Result released', appointment:'11:00', priority:'Routine', temperature:'36.8', pulse:'76', bp:'120/80', spo2:'98', clinicalNote:'Example follow-up note — fictional case.', assessment:'Sample follow-up assessment', test:'Demo blood count', labResult:'Example result: within mock reference range', medication:'', dosage:'', dispensed:false, charge:45, paid:false }
];
const roles: {name:Role;subtitle:string; icon:React.ComponentType<{size?:number}>}[] = [
  {name:'Administrator',subtitle:'Facility dashboard and workflow oversight',icon:Hospital},
  {name:'Receptionist',subtitle:'Registration, appointments and check-in',icon:ClipboardList},
  {name:'Doctor',subtitle:'Consultation and orders',icon:Stethoscope},
  {name:'Nurse',subtitle:'Triage and vital signs',icon:HeartPulse},
  {name:'Laboratory',subtitle:'Test requests and results',icon:FlaskConical},
  {name:'Pharmacist',subtitle:'Prescription and dispensing',icon:Pill},
  {name:'Finance',subtitle:'Billing and sample receipts',icon:CreditCard},
  {name:'Patient',subtitle:'Personal appointments and visit timeline',icon:CalendarDays}
];
const demoRoleMap: Record<Role, UserRole> = {
  Administrator:'executive_ceo', Receptionist:'front_desk_registration', Doctor:'physician',
  Nurse:'nurse_triage', Laboratory:'lab_scientist', Pharmacist:'pharmacist',
  Finance:'cashier_billing', Patient:'patient'
};
/**
 * The upgraded production dashboards accept this in-memory, synthetic snapshot.
 * Never import the original seed-data records into the public showcase.
 */
function toDemoDashboardState(visits: Visit[]): AppDatabaseState {
  return {
    patients: visits.map(p=>({id:p.id,mrn:p.id,firstName:p.name.split(' ')[0],lastName:p.name.split(' ').slice(1).join(' '),dateOfBirth:`${Math.max(1900,new Date().getFullYear()-(Number(p.age)||30))}-01-01`,gender:'F',bloodGroup:'N/A',phone:'Fictional — no phone',address:{community:'Sample Community',city:'Monrovia',county:'Montserrado',country:'Liberia'},allergies:[]})),
    queue: visits.filter(p=>p.stage!=='Completed').map(p=>({id:'Q-'+p.id,patientId:p.id,patientName:p.name,patientMrn:p.id,tokenNumber:'Q-'+p.id,priority:p.priority==='Emergency'?'EMERGENCY':p.priority==='Urgent'?'URGENT':'ROUTINE',status:p.stage==='Registered'?'WAITING':'IN_SERVICE'})),
    appointments: visits.map(p=>({id:'APT-'+p.id,patientId:p.id,patientName:p.name,department:'OPD',clinicianName:'Demo Doctor',reason:p.reason,date:p.date,timeSlot:p.appointment,status:p.stage==='Registered'?'PENDING_CONFIRMATION':'CHECKED_IN'})),
    encounters: visits.filter(p=>!!p.clinicalNote).map(p=>({id:'ENC-'+p.id,patientId:p.id,patientName:p.name,patientMrn:p.id,chiefComplaint:p.reason,diagnoses:[{code:'DEMO',title:p.assessment||'Fictional assessment'}],status:'SIGNED_OFF',createdAt:new Date().toISOString()})),
    labOrders: visits.filter(p=>!!p.test).map(p=>({id:'LAB-'+p.id,patientId:p.id,patientName:p.name,patientMrn:p.id,accessionNumber:'ACC-'+p.id,testName:p.test,category:'Sample Diagnostics',sampleType:'Fictional specimen',status:p.labResult?'RELEASED':'PENDING_VALIDATION',releasedToPatientPortal:!!p.labApproved,results:{value:p.labResult||'',unit:'demo',referenceRange:'sample only',isCritical:false,isAbnormal:false,comments:'Fictional result'}})),
    vitals: visits.filter(p=>!!p.temperature).map(p=>({id:'VIT-'+p.id,patientId:p.id,recordedAt:new Date().toISOString(),recordedBy:'Demo Nurse',triageAcuity:'GREEN_STANDARD',alerts:[],temperatureC:Number(p.temperature),heartRateBpm:Number(p.pulse),systolicBpMmHg:Number(p.bp.split('/')[0]),diastolicBpMmHg:Number(p.bp.split('/')[1]),oxygenSaturationPercent:Number(p.spo2)})),
    invoices: visits.map(p=>({id:'INV-'+p.id,invoiceNumber:'INV-'+p.id,patientId:p.id,patientMrn:p.id,patientName:p.name,date:p.date,createdAt:p.date,createdBy:'Demo Finance',status:p.paid?'PAID':'POSTED',totalUSD:p.charge,subtotalUSD:p.charge,totalLRD:p.charge*195,subtotalLRD:p.charge*195,amountPaidUSD:p.paid?p.charge:0,amountPaidLRD:0,balanceUSD:p.paid?0:p.charge,balanceLRD:p.paid?0:p.charge*195,items:[{id:'LINE-'+p.id,chargeItemId:'DEMO-SERVICE',description:'Fictional consultation',category:'CONSULTATION',quantity:1,unitPriceUSD:p.charge,totalUSD:p.charge,totalLRD:p.charge*195}]})),
    receipts: visits.filter(p=>p.paid).map(p=>({id:p.receiptNumber||'DEMO',receiptNumber:p.receiptNumber||'DEMO',invoiceNumber:'INV-'+p.id,patientId:p.id,patientMrn:p.id,patientName:p.name,paymentMethod:'CASH',cashierName:'Demo Finance',timestamp:p.paidAt||p.date,amountUSD:p.paidAmount??p.charge,amountLRD:0})),
    charges:[{id:'DEMO-SERVICE',description:'Fictional consultation',category:'CONSULTATION',priceUSD:25,priceLRD:4875}],creditNotes:[],beds:[],inventory:[],prescriptions:visits.filter(p=>!!p.medication).map(p=>({id:'RX-'+p.id,patientId:p.id,patientMrn:p.id,patientName:p.name,medicationName:p.medication,genericName:p.medication,dosage:p.dosage,prescribingDoctor:'Demo Doctor',status:p.dispensed?'DISPENSED':'VERIFIED',totalQuantity:1,frequency:'Sample only',durationDays:1,instructions:'Fictional example'})),
    users: roles.map((r,i)=>({id:'D-'+i,status:'active',role:demoRoleMap[r.name]})),
    auditLogs:visits.flatMap(p=>p.events||[]),
  } as unknown as AppDatabaseState;
}
function syntheticDemoUser(role: Role): UserAccount {
  return {id:'PUBLIC-DEMO-'+role.toUpperCase(),username:'demo.'+role.toLowerCase(),
    fullName:'Demo '+role,email:'example@invalid.test',role:demoRoleMap[role],
    department:role+' (fictional workspace)',phone:'N/A',status:'active',
    createdAt:'2026-12-16T00:00:00.000Z'};
}
const money=(n:number)=>'US$'+n.toFixed(2);
const field='w-full border border-slate-300 rounded-lg p-2.5 bg-white text-slate-900';
const label='block text-xs font-bold text-slate-600 mb-1';
const primary='rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white font-semibold px-4 py-2.5 disabled:opacity-40 disabled:cursor-not-allowed';
const secondary='rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2.5 font-semibold';
const timestamp=()=>new Date().toLocaleTimeString();
const today=()=>new Date().toISOString().slice(0,10);

export default function PublicDemoShowcase() {
  const [role,setRole]=useState<Role>('Administrator');
  const [visits,setVisits]=useState<Visit[]>(initial);
  const [selected,setSelected]=useState(initial[0].id);
  const [notice,setNotice]=useState('');
  const [history,setHistory]=useState<string[]>(['Fictional facility demonstration opened']);
  const [form,setForm]=useState({name:'',age:'30',reason:'General consultation',date:today(),appointment:'09:00'});
  const [note,setNote]=useState('');
  const [assessment,setAssessment]=useState('');
  const [test,setTest]=useState('Demo blood count');
  const [result,setResult]=useState('Example result: within mock reference range');
  const [medication,setMedication]=useState('Sample medicine A');
  const [dosage,setDosage]=useState('Example instruction — not medical advice');
  const [priority,setPriority]=useState('Routine');
  const [vitals,setVitals]=useState({temperature:'36.8',pulse:'76',bp:'120/80',spo2:'98'});
  const [charge,setCharge]=useState('25');
  const [query,setQuery]=useState('');
  const patient=visits.find(v=>v.id===selected)||visits[0];
  const log=(message:string)=>{setNotice(message);setHistory(h=>[timestamp()+' · '+message,...h].slice(0,20));};
  const patch=(update:Partial<Visit>,message:string)=>{
    const event={id:'EVT-'+Date.now().toString(36).toUpperCase(),at:new Date().toLocaleString(),source:role,action:message,destination:role==='Receptionist'?'Nurse / Doctor':role==='Nurse'?'Doctor':role==='Doctor'?'Laboratory / Pharmacy':role==='Laboratory'?'Doctor for release approval':role==='Pharmacist'?'Patient / Administrator':role==='Finance'?'Patient / Administrator':'Administrator'};
    setVisits(items=>items.map(item=>item.id===selected?{...item,...update,events:[...(item.events||[]),event]}:item));
    log(message+' for '+patient.name+' ['+event.id+']');
  };
  const reset=()=>{setVisits(initial);setSelected(initial[0].id);setHistory(['Fictional facility demonstration reset']);setNotice('All sample records restored.');};
  const selectRole=(next:Role)=>{setRole(next);setNotice('');};
  const createVisit=(e:React.FormEvent)=>{
    e.preventDefault();
    const clean=form.name.trim().slice(0,80);
    if(!clean){setNotice('Enter a fictional name.');return;}
    const id='DEMO-'+String(Date.now()).slice(-8);
    const item:Visit={id,name:clean,age:form.age,reason:form.reason.slice(0,160),date:form.date,appointment:form.appointment,stage:'Registered',priority:'Routine',temperature:'',pulse:'',bp:'',spo2:'',clinicalNote:'',assessment:'',test:'',labResult:'',medication:'',dosage:'',dispensed:false,charge:25,paid:false,events:[{id:'EVT-'+Date.now().toString(36).toUpperCase(),at:new Date().toLocaleString(),source:'Receptionist',action:'Registration and appointment created',destination:'Nurse / Doctor'}]};
    setVisits(items=>[...items,item]);
    setSelected(id);setForm({...form,name:''});log('Fictional patient registered and appointment created');
  };
  const patientReceipt=(v:Visit)=>v.paid && v.receiptNumber && v.paidAt ? {number:v.receiptNumber,patient:v.name,patientId:v.id,date:v.paidAt,amount:v.paidAmount ?? v.charge,invoice:'INV-'+v.id,method:'Simulated payment'} : null;
  const viewReceipt=(v:Visit)=>{const r=patientReceipt(v);if(r)openDemoReceiptPdf(r);};
  const recordPayment=()=>{
    if(patient.paid)return;
    patch({paid:true,paidAt:new Date().toLocaleString(),paidAmount:patient.charge,receiptNumber:'DEMO-RCPT-'+patient.id+'-'+Date.now().toString().slice(-6),stage:'Completed'},'Fictional payment and receipt recorded');
  };
  const receipt = patientReceipt(patient);
  const demoData = toDemoDashboardState(visits);
  const demoUser = syntheticDemoUser(role);
  const [showFullDashboard,setShowFullDashboard] = useState(true);
  const [showRegistration,setShowRegistration] = useState(false);
  const [showPatientOverview,setShowPatientOverview] = useState(true);
  const navigateDashboard = (moduleId:string)=>{
    const mapping: Record<string,Role>={opd:'Doctor',triage:'Nurse',lab:'Laboratory',pharmacy:'Pharmacist',billing:'Finance',command_center:'Administrator',executive_bi:'Administrator'};
    const target = mapping[moduleId];
    if (target) {setRole(target);setNotice('');}
    else setNotice('This specialized ERP module is not yet interactive in the public demo.');
  };
  const nextStep = (v:Visit):{role:Role;description:string} => !['Registered','Checked in','Triaged'].includes(v.stage) && v.labResult && !v.labApproved ? {role:'Doctor',description:'Review laboratory result'} : !v.clinicalNote ? v.stage==='Registered'?{role:'Receptionist',description:'Check in patient'}:v.stage==='Checked in'?{role:'Nurse',description:'Record triage and vitals'}:{role:'Doctor',description:'Complete consultation'} : v.test&&!v.labResult?{role:'Laboratory',description:'Release sample result'}:!v.medication?{role:'Doctor',description:'Enter sample prescription'}:!v.dispensed?{role:'Pharmacist',description:'Dispense simulated prescription'}:!v.paid?{role:'Finance',description:'Record sample payment'}:{role:'Patient',description:'View billing and receipt'};
  const searched=visits.filter(v=>(v.name+' '+v.id).toLowerCase().includes(query.toLowerCase()));
  const count=(predicate:(visit:Visit)=>boolean)=>visits.filter(predicate).length;
  return <div className="min-h-screen bg-slate-50 text-slate-900">
    <header className="bg-emerald-950 border-t-4 border-orange-400 text-white">
      <div className="max-w-7xl mx-auto px-5 py-5 flex flex-wrap justify-between items-center gap-4">
        <div><p className="uppercase tracking-widest text-emerald-200 text-xs font-semibold">TOTAG IT SERVICES · TOTAG GROUP OF COMPANIES LTD</p><h1 className="text-3xl font-extrabold">TOTAG eHospital</h1><p className="text-emerald-100">Interactive Hospital & Clinic Operations — Role-Based Demo</p></div>
        <a className="flex items-center gap-2 rounded-lg border border-emerald-200 p-3" href="/"><ArrowLeft size={16}/> Hospital website</a>
      </div>
    </header>
    <main className="max-w-7xl mx-auto px-5 py-6 space-y-5">
      <section className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 flex gap-3"><ShieldCheck size={22} className="shrink-0"/><div><strong>PUBLIC DEMONSTRATION — FICTIONAL DATA ONLY</strong><p>Simulated patient encounters, orders, medication and payments. Do not enter real names or health information. This sandbox does not access clinical systems, collect payments, or give medical advice. Changes reset on refresh.</p></div></section>
      <section><div className="flex flex-wrap justify-between items-end gap-3 mb-3"><div><h2 className="text-xl font-bold">Choose a role — open its workspace</h2><p className="text-sm text-slate-600">Switch roles at any time to follow the same fictional patient journey across departments.</p></div><button className={secondary} onClick={reset}><RotateCcw size={15} className="inline mr-2"/>Reset demo</button></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{roles.map(({name,subtitle,icon:Icon})=><button type="button" key={name} onClick={()=>selectRole(name)} aria-pressed={role===name} className={'text-left rounded-xl border p-4 '+(role===name?'bg-emerald-900 text-white border-emerald-900 shadow-md':'bg-white border-slate-200 hover:border-emerald-600')}><Icon size={22}/><h3 className="font-bold mt-2">{name}</h3><p className={'text-xs mt-1 '+(role===name?'text-emerald-100':'text-slate-500')}>{subtitle}</p></button>)}</div>
      </section>
      <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div><h2 className="font-bold text-lg">Upgraded eHospital ERP Dashboard</h2><p className="text-sm text-slate-600">Reuses the actual staff analytics design with fictional in-memory data. Explore workflows below.</p></div>
          <button type="button" className={secondary} aria-expanded={showFullDashboard} onClick={()=>setShowFullDashboard(v=>!v)}>{showFullDashboard?'Hide full ERP dashboard':'Show full ERP dashboard'}</button>
        </div>
        {showFullDashboard && <div className="border-t pt-4 space-y-5">
          <RoleDashboard currentUser={demoUser} demoData={demoData} onNavigateModule={navigateDashboard}/>
          {role==='Administrator'&&<ExecutiveCommandCenter demoData={demoData}/>}
        </div>}
      </section>
      <section className="grid lg:grid-cols-12 gap-5">
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-xl bg-white border p-4"><h3 className="font-bold mb-3">Patient list</h3><input className={field} placeholder="Search fictional patients" aria-label="Search fictional patients" value={query} onChange={e=>setQuery(e.target.value)}/><div className="mt-3 space-y-2 max-h-72 overflow-auto">{searched.map(p=><button key={p.id} className={'block w-full p-3 text-left rounded-lg border text-sm '+(selected===p.id?'border-emerald-700 bg-emerald-50':'border-slate-200 hover:bg-slate-50')} onClick={()=>{setSelected(p.id);setNotice('');}}><span className="font-semibold">{p.name}</span><span className="block text-xs text-slate-500">{p.id} · {p.stage}</span></button>)}{searched.length===0&&<p className="text-sm text-slate-500">No demo records match.</p>}</div></div>
          <div className="rounded-xl bg-emerald-950 text-white p-4"><h3 className="font-bold mb-3">Facility overview</h3><div className="grid grid-cols-2 gap-2 text-sm">{[['Patients',visits.length],['Checked in',count(p=>p.stage!=='Registered')],['Lab requests',count(p=>!!p.test)],['Paid samples',count(p=>p.paid)]].map(([key,value])=><div key={key} className="bg-emerald-900 rounded p-3"><div className="text-xl font-bold">{value}</div><div className="text-xs text-emerald-100">{key}</div></div>)}</div></div>
        </aside>
        <div className="lg:col-span-9 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <div className="flex flex-wrap justify-between gap-3 items-start border-b pb-4"><div><span className="text-xs font-bold text-emerald-700 uppercase">Live demo workspace</span><h2 className="text-2xl font-bold">{role}</h2><p className="text-sm text-slate-500">{roles.find(r=>r.name===role)?.subtitle}</p></div><span className="text-xs bg-emerald-50 border border-emerald-200 rounded-full px-3 py-2 text-emerald-800">Sandbox · No login needed</span></div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs uppercase text-emerald-800 font-bold">Suggested next handoff</p><p className="text-sm font-semibold">{nextStep(patient).description} · {nextStep(patient).role}</p></div><button className={secondary} onClick={()=>selectRole(nextStep(patient).role)}>Open destination workspace →</button></div>
          <div className="rounded-lg bg-slate-50 p-4 border"><div className="flex flex-wrap justify-between gap-2"><div><p className="font-bold">{patient.name} <span className="text-slate-500 font-normal text-sm">({patient.id}, age {patient.age})</span></p><p className="text-sm text-slate-600">{patient.reason} · {patient.date} at {patient.appointment}</p></div><span className="rounded-lg bg-white border px-3 py-2 text-sm font-semibold">{patient.stage}</span></div></div>

          {role==='Administrator'&&<>
            <h3 className="font-bold text-lg">Hospital operations and management dashboard</h3>
            <div className="grid sm:grid-cols-4 gap-3">{[['Registered',visits.length],['Consulted',count(p=>!!p.clinicalNote)],['Lab completed',count(p=>!!p.labResult)],['Sample revenue',money(visits.filter(p=>p.paid).reduce((a,p)=>a+p.charge,0))]].map(([k,v])=><div className="border rounded-lg p-4 bg-slate-50" key={k}><p className="text-xs text-slate-500">{k}</p><p className="font-extrabold text-xl">{v}</p></div>)}</div>
            <h4 className="font-semibold">All simulated visits</h4><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="bg-slate-100 text-left"><th className="p-2">Patient</th><th className="p-2">Care status</th><th className="p-2">Lab</th><th className="p-2">Billing</th></tr></thead><tbody>{visits.map(p=><tr key={p.id} className="border-b"><td className="p-2">{p.name}</td><td className="p-2">{p.stage}</td><td className="p-2">{p.labResult?'Released':p.test?'Ordered':'—'}</td><td className="p-2">{p.paid?'Paid':'Pending'}</td></tr>)}</tbody></table></div><p className="text-xs text-slate-500">For the demonstration, the administrator sees aggregate sample records; this does not grant real administrative permissions.</p>
          </>}
          {role==='Receptionist'&&<>
            <div className="border border-emerald-200 rounded-lg p-4 bg-emerald-50">
              <h3 className="font-bold">Original eHospital Patient Registration</h3>
              <p className="text-sm text-slate-600 mt-1">Try the full Master Patient Index form with fictional information. No real identity data should be entered.</p>
              <button className={primary+' mt-3'} onClick={()=>setShowRegistration(true)}>Open full registration workstation</button>
            </div>
            <PatientRegistrationModal
              isOpen={showRegistration}
              currentUser={demoUser}
              demoData={demoData}
              onClose={()=>setShowRegistration(false)}
              onRegisteredSuccess={p=>{
                const id=p.id;
                const item:Visit={id,name:(p.firstName+' '+p.lastName).trim(),age:String(Math.max(0,new Date().getFullYear()-new Date(p.dateOfBirth).getFullYear())),
                  reason:'Fictional registration intake',date:today(),appointment:'09:00',stage:'Checked in',priority:'Routine',
                  temperature:'',pulse:'',bp:'',spo2:'',clinicalNote:'',assessment:'',test:'',labResult:'',medication:'',dosage:'',dispensed:false,charge:25,paid:false,
                  events:[{id:'EVT-'+Date.now().toString(36),at:new Date().toLocaleString(),source:'Receptionist',action:'Original MPI registration created fictional patient',destination:'Nurse / Doctor'}]};
                setVisits(all=>[...all,item]);setSelected(id);log('Fictional patient created through upgraded MPI registration');
              }}
            />

            <h3 className="font-bold text-lg">Patient registration and appointment desk</h3>
            <form className="grid md:grid-cols-2 gap-3" onSubmit={createVisit}><div><label className={label}>Fictional patient name</label><input required className={field} value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Taylor Example"/></div><div><label className={label}>Age (sample)</label><input type="number" min="1" max="110" required className={field} value={form.age} onChange={e=>setForm({...form,age:e.target.value})}/></div><div><label className={label}>Visit reason</label><input className={field} value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})}/></div><div><label className={label}>Appointment date</label><input type="date" className={field} value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></div><div><label className={label}>Appointment time</label><input type="time" className={field} value={form.appointment} onChange={e=>setForm({...form,appointment:e.target.value})}/></div><div className="flex items-end"><button className={primary} type="submit">Register sample patient</button></div></form>
            <div className="border-t pt-4"><h4 className="font-bold mb-2">Front-desk workflow</h4><p className="text-sm text-slate-600 mb-3">Choose a sample patient from the list, then check them into the clinical queue.</p><button className={primary} type="button" disabled={patient.stage!=='Registered'} onClick={()=>patch({stage:'Checked in'},'Patient checked into simulated queue')}>Check in selected patient</button></div>
          </>}
          {role==='Nurse'&&<div className="space-y-3">
            <p className="text-sm text-emerald-800">Original eHospital nursing interface · isolated fictional records. Changes are visible to the Doctor workspace.</p>
            <TriageNursingWorkstation
              key={'triage-'+selected}
              currentUser={demoUser}
              demoData={demoData}
              demoPatientId={selected}
              onDemoSaveVitals={(id,observation)=>{
                if (id!==selected) return;
                patch({temperature:String(observation.temperatureC),pulse:String(observation.heartRateBpm),
                  bp:observation.systolicBpMmHg+'/'+observation.diastolicBpMmHg,
                  spo2:String(observation.oxygenSaturationPercent),
                  priority:observation.triageAcuity==='RED_IMMEDIATE'?'Emergency':observation.triageAcuity==='YELLOW_VERY_URGENT'?'Urgent':'Routine',
                  stage:'Triaged'},'Sample vitals saved using actual eHospital nursing workstation');
              }}
            />
          </div>}
          {role==='Doctor'&&<div className="space-y-3">
            <p className="text-sm text-emerald-800">Original eHospital clinical consultation interface · all sample actions remain in this fictional browser session.</p>
            <ClinicalWorkstation
              key={'doctor-'+selected}
              currentUser={demoUser}
              demoData={demoData}
              demoPatientId={selected}
              onDemoOrderLab={(id,testName)=>{if(id===selected)patch({test:testName,labResult:'',labApproved:false,stage:'Lab ordered'},'Doctor ordered fictional diagnostic test for laboratory');}}
              onDemoPrescribe={(id,medication,dosage)=>{if(id===selected)patch({medication,dosage,dispensed:false,stage:'Prescription issued'},'Doctor issued fictional prescription to Pharmacy');}}
              onDemoSignEncounter={(id,clinicalNote,assessment)=>{if(id===selected)patch({clinicalNote,assessment,stage:'Consulted'},'Doctor signed fictional consultation encounter');}}
            />
            {patient.labResult&&!patient.labApproved&&<div className="border border-amber-300 rounded-lg p-3 bg-amber-50"><h4 className="font-bold">Laboratory result awaiting clinician approval</h4><p className="text-sm mt-1">{patient.labResult}</p><button className={primary+' mt-2'} onClick={()=>patch({labApproved:true},'Clinician approved release of simulated result to patient portal')}>Approve patient-facing release</button></div>}
          </div>}
          {role==='Laboratory'&&<div className="space-y-3">
            <p className="text-sm text-emerald-800">Original eHospital laboratory interface · results return for Doctor approval before patient release.</p>
            <LaboratoryWorkstation
              key={'laboratory-'+selected}
              currentUser={demoUser}
              demoData={demoData}
              demoPatientId={selected}
              onDemoReleaseResult={(id,value)=>{
                if (id!==selected) return;
                patch({labResult:value,labApproved:false,stage:'Result released'},'Fictional laboratory result sent to clinician approval');
              }}
            />
          </div>}
          {role==='Pharmacist'&&<div className="space-y-3">
            <p className="text-sm text-emerald-800">Original eHospital medication dispensing interface · sample prescriptions issued by Doctor are shown below.</p>
            <PharmacyWorkstation
              key={'pharmacy-'+selected}
              currentUser={demoUser}
              demoData={demoData}
              demoPatientId={selected}
              onDemoDispense={(id)=>{if(id===selected)patch({dispensed:true,stage:'Dispensed'},'Pharmacy dispensed fictional doctor-issued medication');}}
            />
          </div>}
          {role==='Finance'&&<div className="space-y-3">
            <p className="text-sm text-emerald-800">Actual eHospital Billing and Cashier interface · demonstration settlement updates only fictional patient records. No real payments or general ledger postings.</p>
            <BillingCashierWorkstation
              key={'finance-'+selected}
              currentUser={demoUser}
              demoData={demoData}
              demoPatientId={selected}
              onDemoProcessPayment={(id,amount)=>{if(id===selected&&!patient.paid&&Math.abs(amount-patient.charge)<0.01)recordPayment();}}
            />
            {receipt&&<button className={secondary} onClick={()=>viewReceipt(patient)}>View / download branded sample PDF receipt</button>}
          </div>}
          {role==='Patient'&&<>
            <div className="rounded-lg border p-4 bg-slate-50">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div><h3 className="font-bold">Original Patient Health Dashboard</h3><p className="text-xs text-slate-600">Real portal design using fictional records · no actual medical records or official printouts.</p></div>
                <button className={secondary} onClick={()=>setShowPatientOverview(v=>!v)}>{showPatientOverview?'Hide health dashboard':'Show health dashboard'}</button>
              </div>
              {showPatientOverview&&<div className="mt-4">
                <MyHealthDashboard
                  demoMode
                  patient={demoData.patients.find(p=>p.id===selected)||demoData.patients[0]}
                  appointments={demoData.appointments.filter(a=>a.patientId===selected)}
                  labOrders={demoData.labOrders.filter(l=>l.patientId===selected&&l.releasedToPatientPortal)}
                  prescriptions={demoData.prescriptions.filter(p=>p.patientId===selected)}
                  encounters={demoData.encounters.filter(e=>e.patientId===selected)}
                  invoices={demoData.invoices.filter(i=>i.patientId===selected)}
                  receipts={demoData.receipts.filter(r=>r.patientId===selected)}
                  onOpenAppointmentModal={()=>setNotice('Appointment requests are simulated; use Receptionist to create a fictional appointment.')}
                  onOpenTelehealth={()=>setNotice('Telehealth is not available in this public fictional demonstration.')}
                  onNavigateToTab={tab=>setNotice('Selected '+tab+' — see the patient-specific records below.')}
                />
              </div>}
            </div>

            <h3 className="font-bold text-lg">Patient self-service portal simulation</h3><p className="text-sm text-slate-600">This demonstration uses only the fictional patient selected in the left panel; it is not an authentication-protected medical record portal.</p>
            <div className="grid sm:grid-cols-2 gap-3">{[['Appointment',patient.date+' at '+patient.appointment],['Visit status',patient.stage],['Medical notes',patient.clinicalNote||'Awaiting doctor'],['Laboratory result',patient.labApproved?patient.labResult:'Pending authorized clinical release'],['Medication',patient.medication||'None prescribed'],['Invoice',money(patient.charge)+' — '+(patient.paid?'Paid (sample)':'Pending (sample)')]].map(([title,value])=><div className="p-4 rounded-lg border bg-slate-50" key={title}><p className="text-xs text-slate-500">{title}</p><p className="font-semibold text-sm mt-1">{value}</p></div>)}</div>
            <div className="border rounded-lg p-4 bg-emerald-50"><h4 className="font-bold text-emerald-950">Billing &amp; payment history</h4>{receipt?<><p className="text-sm mt-2">Paid (simulation): {money(receipt.amount)}</p><p className="text-sm">Receipt: {receipt.number}</p><p className="text-sm">Recorded: {receipt.date}</p><button className={primary+' mt-3'} onClick={()=>viewReceipt(patient)}>View / download PDF receipt</button></>:<p className="text-sm text-slate-600 mt-2">No simulated paid receipts for this patient. Use the Finance workspace to record a sample payment.</p>}</div><h4 className="font-semibold">Patient activity history (fictional)</h4><div className="space-y-2">{(patient.events||[]).slice().reverse().map(event=><div className="border rounded-lg p-3 text-xs" key={event.id}><strong>{event.source}</strong> · {event.at}<p className="mt-1">{event.action}</p><p className="text-slate-500">Ref: {event.id}</p></div>)}</div><h4 className="font-semibold">Care journey</h4><div className="flex flex-wrap gap-2">{['Registration','Appointment','Triage','Consultation','Lab','Pharmacy','Billing'].map(step=><span className="bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-full text-xs" key={step}>{step}</span>)}</div>
          </>}
          <div className="rounded-lg border bg-slate-50 p-3"><h4 className="font-bold mb-2">Workspace handoffs & traceability</h4>{(patient.events||[]).length===0?<p className="text-xs text-slate-500">New sample actions will appear here.</p>:(patient.events||[]).slice(-5).reverse().map(e=><div key={e.id} className="text-xs border-t py-2"><strong>{e.source}</strong> → {e.destination}: {e.action}<p className="text-slate-500">{e.at} · {e.id}</p></div>)}</div>
          {notice&&<p role="status" className="flex items-center gap-2 bg-emerald-50 text-emerald-900 border border-emerald-200 p-3 rounded-lg text-sm"><CheckCircle2 size={18}/>{notice}</p>}
          <div className="border-t pt-4"><h4 className="font-bold mb-2">Navigate the care journey</h4><div className="flex flex-wrap gap-2">{roles.filter(r=>r.name!=='Administrator').map(r=><button className="text-xs px-3 py-2 rounded-lg border hover:bg-slate-50" key={r.name} onClick={()=>selectRole(r.name)}>{r.name} →</button>)}</div></div>
        </div>
      </section>
      <section className="grid md:grid-cols-2 gap-4"><div className="bg-white rounded-xl border p-5"><h3 className="font-bold flex items-center gap-2"><Activity size={18}/> Activity log</h3><ul className="mt-3 text-sm text-slate-600 space-y-2">{history.slice(0,8).map((item,index)=><li key={index} className="border-b pb-2">{item}</li>)}</ul></div><div className="bg-white rounded-xl border p-5"><h3 className="font-bold">Interested in this solution?</h3><p className="text-slate-600 text-sm mt-2">Request a full product demonstration, pricing and institution-specific deployment proposal from TOTAG IT Services, Monrovia, Liberia.</p><a className="inline-flex items-center gap-2 rounded-lg bg-orange-500 text-white font-bold px-4 py-3 mt-4 hover:bg-orange-600" href="mailto:info@totaggroup.com?subject=TOTAG%20eHospital%20Institutional%20Inquiry"><Mail size={18}/> Contact TOTAG IT Services</a><p className="text-sm mt-3">+231 777 666 999 · www.totaggroup.com</p></div></section>
    </main>
  </div>;
}
