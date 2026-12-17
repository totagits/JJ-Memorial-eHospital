/**
 * Standalone browser-acceptance smoke test for the public self-service demo.
 * Run against LOCAL preview by default. For a deployed site:
 *   SHOWCASE_URL=https://jjmemorial-staging.totag.network/demo node scripts/accept-public-demo.mjs
 * This is not a clinical validation or proof of multi-user tenant isolation.
 */
import { chromium } from 'playwright';
import { lookup } from 'node:dns/promises';
const target = process.env.SHOWCASE_URL || 'http://127.0.0.1:4173/demo';
const browser = await chromium.launch({ headless: true });
let failed = 0;
const assert = (condition, detail) => {if (!condition) {failed++; console.error('FAIL '+detail);} else console.log('PASS '+detail);};
const page = await browser.newPage({ acceptDownloads: true, viewport: {width: 1440, height: 900}});
const errors=[];
const forbiddenRequests=[];
page.on('request',req=>{if (/\/api\/registry(?:\/|\?|$)/i.test(req.url())) forbiddenRequests.push(req.url());});
page.on('pageerror',err=>errors.push(err.message));
try {
  // Allow a short deployment/reverse-proxy warm-up window without masking
  // consistent failures. Each attempt uses a fresh navigation and verifies content.
  let loaded = false;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await page.goto(target,{waitUntil:'domcontentloaded',timeout:20000});
      if (!response?.ok()) throw new Error('HTTP '+response?.status());
      await page.getByText('PUBLIC DEMONSTRATION — FICTIONAL DATA ONLY').waitFor({timeout:10000});
      loaded = true;
      if (attempt>1) console.log('WARN Staging required '+attempt+' attempts to load');
      break;
    } catch (error) {
      console.error('RETRY page load '+attempt+'/3: '+error.message);
      if (attempt === 3) throw error;
    }
  }
  assert(loaded,'Browser reached public demo page');
  // Verify the rollout contains the actual Doctor and Pharmacy workstations
  // BEFORE creating any sample patient. Do not report a stale deployment as a
  // workflow defect, and do not silently accept the older simplified demo.
  let newestReady=false;
  for(let rolloutAttempt=1;rolloutAttempt<=8;rolloutAttempt++){
    await page.getByRole('button',{name:/^Doctor\b/}).first().click();
    const doctorReady=await page.getByRole('heading',{name:'Outpatient Consultation & EMR Chart'}).count()>0;
    await page.getByRole('button',{name:/^Pharmacist\b/}).first().click();
    const pharmacyReady=await page.getByRole('heading',{name:'Pharmacy & Medication Safety Dispensary'}).count()>0;
    await page.getByRole('button',{name:/^Receptionist\b/}).first().click();
    const receptionReady=await page.getByRole('button',{name:'Open full registration workstation'}).count()>0;
    await page.getByRole('button',{name:/^Patient\b/}).first().click();
    const patientReady=await page.getByText('Original Patient Health Dashboard').count()>0;
    if(doctorReady&&pharmacyReady&&receptionReady&&patientReady){newestReady=true;break;}
    console.error('STALE DEPLOYMENT: missing current demo workstation(s)',{rolloutAttempt,doctorReady,pharmacyReady,receptionReady,patientReady});
    if(rolloutAttempt<8){
      await page.waitForTimeout(4000);
      await page.reload({waitUntil:'domcontentloaded',timeout:25000});
      await page.getByText('PUBLIC DEMONSTRATION — FICTIONAL DATA ONLY').waitFor({timeout:15000});
    }
  }
  assert(newestReady,'Latest Doctor, Pharmacy, Receptionist and Patient workstations are live');
  if(!newestReady)throw new Error('Staging rollout has not yet reached this commit; check Coolify deployment history');
  await page.getByRole('button',{name:/^Administrator\b/}).first().click();
  assert(await page.getByText('Upgraded eHospital ERP Dashboard').count()>0,'Upgraded ERP dashboard present');
  assert(await page.getByText('Executive Clinical & Operations Command Center').count()>0,'Real executive component rendered');
  for(const role of ['Receptionist','Doctor','Nurse','Laboratory','Pharmacist','Finance','Patient']){
    await page.getByRole('button',{name: new RegExp('^'+role+'\\b')}).first().click();
    await page.getByText('Live demo workspace').waitFor();
    assert(await page.getByRole('heading',{name:role,exact:true}).count()>0,role+' workspace visible');
  }
  assert(await page.getByText('Original Patient Health Dashboard').count()>0,'Original read-only patient health dashboard rendered');
  // Exercise the original Master Patient Index registration modal with fictional values.
  await page.getByRole('button',{name:/^Receptionist\b/}).first().click();
  await page.getByRole('button',{name:'Open full registration workstation'}).click();
  await page.getByText('Master Patient Index (MPI) Registration').waitFor();
  const mpi=page.locator('div.fixed').first();
  await mpi.getByPlaceholder('e.g. Marie').fill('MPI');
  await mpi.getByPlaceholder('e.g. Weah').fill('Example');
  await mpi.locator('input[type="date"]').fill('1990-04-20');
  await mpi.getByPlaceholder('+231-770-xxx-xxx').fill('+231-770-000-000');
  await mpi.getByRole('button',{name:'Issue MRN & Enqueue to Triage'}).click();
  assert(await page.getByText('Registration Successful!').count()>0,'Original MPI form registers fictional patient');
  await mpi.locator('button').first().click();
  assert(await page.getByRole('button',{name:/MPI Example/}).count()>0,'Original MPI registration reaches shared patient list');
  // Complete linked patient journey using one new fictional record.
  const openRole = async name => page.getByRole('button',{name:new RegExp('^'+name+'\\b')}).first().click();
  await openRole('Receptionist');
  await page.locator('input[placeholder="e.g. Taylor Example"]').fill('Acceptance Example');
  await page.getByRole('button',{name:'Register sample patient'}).click();
  assert(await page.getByRole('button',{name:/Acceptance Example/}).count()>0,'Registration creates fictional patient');
  await page.getByRole('button',{name:'Check in selected patient'}).click();
  await openRole('Nurse');
  await page.getByRole('button',{name:'Save Vitals & Route to OPD Clinic'}).click();
  await openRole('Doctor');
  assert(await page.getByRole('heading',{name:'Outpatient Consultation & EMR Chart'}).count()>0,'Actual eHospital Doctor workstation rendered');
  await page.getByRole('button',{name:'Digitally Sign & Lock Encounter'}).click();
  await page.getByRole('button',{name:'Submit Lab Order to LIS'}).click();
  await openRole('Laboratory');
  await page.locator('textarea[placeholder="Enter numerical values, units, or qualitative findings..."]').fill('Example result: within mock reference range');
  await page.getByRole('button',{name:'Authorize & Release Results'}).click();
  await openRole('Patient');
  assert(await page.getByText('Pending authorized clinical release').count()>0,'Unapproved laboratory result remains hidden from patient');
  await openRole('Doctor');
  await page.getByRole('button',{name:'Approve patient-facing release'}).click();
  await page.getByRole('button',{name:'+ Add to Prescription'}).click();
  await openRole('Pharmacist');
  assert(await page.getByRole('heading',{name:'Pharmacy & Medication Safety Dispensary'}).count()>0,'Actual pharmacy workstation rendered');
  assert(await page.getByText(/Coartem/).count()>0,'Clinician prescription reaches pharmacy');
  await page.getByRole('button',{name:'Verify QR & Dispense Medication'}).click();
  await openRole('Finance');
  await page.getByRole('button',{name:'Record Simulated Payment'}).click();
  await openRole('Patient');
  assert(await page.getByText(/Example result: within mock reference range/).count()>0,'Approved lab result reaches patient');
  assert(await page.getByText(/DEMO-RCPT/).count()>0,'Patient receives referenced simulated payment receipt');
  await openRole('Administrator');
  assert(await page.getByText('Acceptance Example').count()>0,'Administrator sees completed patient journey');
  console.log('PASS End-to-end fictional registration, triage, consultation, lab, clinician approval, prescription, dispensing, payment and patient history');
  await page.getByRole('button',{name:/^Finance\b/}).first().click();
  await page.getByRole('button',{name:/Jordan Example/}).first().click();
  const pay=page.getByRole('button',{name:'Record Simulated Payment'});
  if(await pay.isEnabled()) await pay.click();
  await page.getByRole('button',{name:/^Patient\b/}).first().click();
  const receiptButton=page.getByRole('button',{name:'View / download PDF receipt'});
  assert(await receiptButton.count()>0,'Recorded finance payment surfaced in patient history');
  const download = page.waitForEvent('download',{timeout:15000});
  await receiptButton.click();
  const d=await download;
  assert(d.suggestedFilename().endsWith('.pdf'),'Patient receipt downloads as PDF');
  assert(forbiddenRequests.length===0,'No requests to the hospital operational registry from public demo');
  assert(errors.length===0,'No uncaught browser errors: '+errors.join('; '));
  // Independent mobile session must not inherit any fictional transactions
  // or newly registered sample patients from the desktop browser.
  const mobileContext = await browser.newContext({
    viewport:{width:390,height:844},isMobile:true,hasTouch:true,
    acceptDownloads:true
  });
  const mobile = await mobileContext.newPage();
  const mobileErrors=[];
  mobile.on('pageerror',error=>mobileErrors.push(error.message));
  try {
    const response=await mobile.goto(target,{waitUntil:'domcontentloaded',timeout:25000});
    assert(!!response?.ok(),'Mobile demo URL returns a successful response');
    await mobile.getByText('PUBLIC DEMONSTRATION — FICTIONAL DATA ONLY').waitFor({timeout:15000});
    assert(await mobile.getByRole('button',{name:/^Patient\\b/}).count()>0,'Mobile viewport exposes role navigation');
    assert(await mobile.getByText('Acceptance Example').count()===0,'Fictional desktop patient does not leak into independent session');
    await mobile.getByRole('button',{name:/^Patient\\b/}).first().click();
    assert(await mobile.getByText('Original Patient Health Dashboard').count()>0,'Mobile renders original patient health dashboard');
    assert(await mobile.getByText('Billing & payment history').count()>0,'Mobile can reach patient billing history');
    assert(mobileErrors.length===0,'No mobile JavaScript errors: '+mobileErrors.join('; '));
  } finally {
    await mobileContext.close();
  }

} catch(e) {
  failed++;
  console.error('FAIL Browser test exception: '+e.message);
  if (target.startsWith('https://')) {
    const host=new URL(target).hostname;
    try { console.error('DNS diagnostic:',host,JSON.stringify(await lookup(host,{all:true}))); }
    catch (dnsError) { console.error('DNS diagnostic FAILED:',host,dnsError.code||dnsError.message); }
    for (const path of ['/health/ready','/demo']) {
      try {
        const response=await fetch('https://'+host+path,{signal:AbortSignal.timeout(6000)});
        console.error('HTTP diagnostic:',path,response.status,response.headers.get('server')||'');
      } catch (networkError) { console.error('HTTP diagnostic FAILED:',path,networkError.cause?.code||networkError.message); }
    }
  }
  console.error('Diagnostic URL: '+page.url());
  console.error('Diagnostic title: '+await page.title().catch(()=>'(unavailable)'));
  console.error('Diagnostic body: '+(await page.locator('body').innerText({timeout:5000}).catch(()=>'(unavailable)')).slice(0,1800));
  await page.screenshot({path:'demo-acceptance-failure.png',fullPage:true,timeout:8000}).catch(()=>{});
} finally {await browser.close();}
if(failed)process.exit(1);
