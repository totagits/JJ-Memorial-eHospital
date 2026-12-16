import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base='http://127.0.0.1:3087';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:1440,height:960}});
const errs=[];
page.on('pageerror',error=>errs.push(error.message));
try {
  const health=await page.request.get(base+'/health/ready');
  assert.equal(health.status(),200,'demo health should be ready');
  const api=await page.request.get(base+'/api/registry/patients');
  assert.equal(api.status(),404,'patient registry API must not exist on demo server');
  await page.goto(base+'/demo',{waitUntil:'domcontentloaded'});
  await page.getByText('TOTAG eHospital — Enterprise ERP Demo').waitFor({timeout:30000});
  await page.getByText('PUBLIC SANDBOX — FICTIONAL DATA ONLY.').waitFor();
  const nav=page.getByRole('navigation',{name:'Explore hospital workspaces'});
  const roles=['Administrator','Receptionist','Doctor','Nurse','Laboratory','Pharmacist','Finance','Patient'];
  for (const role of roles) {
    await nav.getByRole('button',{name:role,exact:true}).click();
    await page.waitForTimeout(400);
    await page.getByRole('button',{name:role,exact:true}).first().waitFor();
    console.log('Visited role:',role);
    if (errs.length) throw new Error('Runtime page error in '+role+': '+errs.join(' | '));
  }
  await nav.getByRole('button',{name:'Administrator',exact:true}).click();
  await page.getByRole('button',{name:/Reset fictional data/}).click();
  await page.waitForTimeout(200);
  assert.equal(errs.length,0,'browser should have no uncaught errors');
  console.log('PASS: eight roles, seeded ERP UI, reset, browser runtime, and protected API');
} finally {
  await page.screenshot({path:'/tmp/totag-enterprise-demo-smoke.png',fullPage:false}).catch(()=>{});
  await browser.close();
}
