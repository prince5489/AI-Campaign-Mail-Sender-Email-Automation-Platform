import { MongoMemoryServer } from 'mongodb-memory-server';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { once } from 'node:events';
import { setTimeout as pause } from 'node:timers/promises';
const db = await MongoMemoryServer.create();
const cwd = mkdtempSync(tmpdir() + '/emailpro-');
const path = name => fileURLToPath(new URL(name, import.meta.url));
const email = 'owner@example.test', password = randomBytes(24).toString('hex');
const capture = cwd + '/mail.jsonl';
const app = spawn(process.execPath, ['--import',path('./isolate.mjs'),path('../server.js')], {
  cwd, stdio: ['ignore','pipe','inherit'],
  env: { PATH:process.env.PATH, NODE_ENV:'production', MONGODB_URI:db.getUri(),
    JWT_SECRET:randomBytes(32).toString('hex'), OWNER_EMAIL:email, INITIAL_PASSWORD:password,
    GOOGLE_CLIENT_ID:'test-client', APP_URL:'https://example.test', RESEND_API_KEY:'fixture', RESET_FROM:'test@example.test',
    PORT:'0', MAIL_CAPTURE:capture, GEMINI_API_KEY:'', SERVER_URL:'https://example.test' }
});
let base, token, checks = 0;
const check = async (url, method='GET', body, expected=200) => {
  const headers = token ? { Authorization:'Bearer ' + token } : {};
  if (body && !(body instanceof FormData)) {
    headers['Content-Type']='application/json';
    body=JSON.stringify(body);
  }
  const res = await fetch(base + url, { method, body, headers, redirect:'manual',signal:AbortSignal.timeout(8000) });
  const data = res.headers.get('content-type')?.includes('application/json') ? await res.json() : await res.text();
  assert.equal(res.status, expected, method+' '+url+' returned '+res.status+' '+(data?.message || ''));
  checks++;
  return data;
};
try {
  const controller = AbortSignal.timeout(15000);
  while (!base) {
    const [chunk] = await once(app.stdout,'data',{signal:controller});
    const port = chunk.toString().match(/on port (\d+)/)?.[1];
    if (port) base='http://127.0.0.1:'+port+'/api/';
  }
  await check('health');
  await check('auth/profile','GET',undefined,401);
  await check('auth/login','POST',{email,password:'wrong'},401);
  await check('auth/google','POST',{},400);
  const owner = await check('auth/login','POST',{email:email.toUpperCase(),password});
  token=owner.token;
  assert.ok(token);
  for(const url of ['auth/profile','contacts','leads','leads?kanban=true','templates','campaigns','reports','analytics','automation','followups','admin/users','admin/logs','emails/logs','settings']) await check(url);
  assert.equal((await check('analytics')).metrics.totalContacts,0);
  await check('admin/users/'+owner._id,'DELETE',undefined,409);
  await check('admin/users/'+owner._id,'PUT',{role:'User'},409);
  const contact = await check('contacts','POST',{name:'Test',company:'Example',email:'first@example.test'},201);
  await check('contacts/'+contact._id,'PUT',{name:'First'});
  await check('contacts?search=%5B');
  const batch=await check('contacts/import-csv','POST',{contacts:[{email:'first@example.test'},{email:'new@example.test'},{email:'NEW@example.test'},{email:'bad'}]});
  assert.equal(batch.importedCount,1);
  assert.equal(batch.skippedDuplicates,2);
  assert.equal(batch.skippedInvalid,1);
  const findPublic = (keyword,city='London, GB',status=200) =>
    check('lead-discovery/discover','POST',{keyword,city,mode:'directory'},status);
  const results = await findPublic('dentists');
  assert.equal(results.count,2);
  assert.equal(results.leads[0].email,'clinic@example.test');
  assert.equal(results.leads[1].website,'');
  assert.equal(results.leads[1].email,'');
  await findPublic('offline','London',503);
  await findPublic('test','unknown-place-123',400);
  await findPublic('[]','London',400);
  assert.equal((await check('lead-discovery/discover','POST',{keyword:'Example'})).count,2);
  assert.equal((await check('contacts/extract-emails','POST',{website:'example.test'})).count,1);
  await check('contacts/batch-classify','POST',{contactIds:[contact._id]});
  await check('ai/classify','POST',{company:'Test Corp',email});
  assert.ok((await check('ai/generate-email','POST',{companyName:'Example'})).data.subject);
  for(const [url,body] of [['templates',{title:'Test',subject:'Hi',body:'Hello'}],['leads',{companyName:'Example',contactName:'Test',email}],['campaigns',{name:'Test',subject:'Hi',body:'Hello'}]]) {
    const record=await check(url,'POST',body,201);
    await check(url+'/'+record._id);
    await check(url+'/'+record._id,'PUT',body);
    await check(url+'/'+record._id,'DELETE');
  }
  await check('templates/preview','POST',{subject:'Hi {{name}}',body:'test'});
  const file=new FormData();
  file.append('file',new Blob(['Company,Name,Email\nTest,Alice,alice@example.test'],{type:'text/csv'}),'test.csv');
  await check('leads/import','POST',file);
  await check('leads/export');
  await check('leads/export?format=xlsx');
  const rule=await check('automation','POST',{name:'test',recurringRule:'Daily'},201);
  await check('automation/'+rule._id,'PUT',{isActive:false});
  const quick={to:email,subject:'Test',body:'Hello'};
  await check('emails/send-quick','POST',quick,400);
  const settings=await check('settings','PUT',{smtpSettings:{user:email,pass:'fixture-password'}});
  assert.ok(!settings.smtpSettings.pass);
  await check('settings','PUT',{smtpSettings:{pass:''}});
  await check('emails/send-quick','POST',quick);
  await check('emails/send-quick','POST',{...quick,to:'fail@example.test'},502);
  await check('contacts/bulk-delete','POST',{ids:[batch.contacts[0]._id]});
  const form=new FormData();
  for(const [k,v] of Object.entries({name:'Test',body:'Hello {name} https://example.test',subject:'Hi {{name}}',status:'Sending'})) form.append(k,v);
  form.append('attachments',new Blob(['%PDF-1.4\n%%EOF'],{type:'application/pdf'}),'sample.pdf');
  const campaign=await check('campaigns','POST',form,201);
  for(let i=0;i<40;i++) {
    if((await check('campaigns/'+campaign._id)).status==='Completed') break;
    await pause(100);
  }
  const mail=readFileSync(capture,'utf8').trim().split('\n').map(line=>JSON.parse(line));
  assert.equal(mail.length,2);
  assert.equal(mail[1].subject,'Hi First');
  assert.equal(mail[1].attachments[0].filename,'sample.pdf');
  assert.ok(mail[1].attachments[0].content);
  assert.ok(mail[1].html.includes('/api/emails/track/click/'));
  await check('settings','PUT',{dailyLimit:2});
  await check('emails/send-quick','POST',quick,429);
  await check('settings','PUT',{dailyLimit:-1},400);
  assert.ok(!campaign.attachments[0].content);
  assert.equal((await check('emails/logs?status=Failed')).total,1);
  await check('campaigns/'+campaign._id,'PUT',{status:'Sending'},409);
  const log=(await check('emails/logs')).logs.find(l=>l.campaignId);
  await check('emails/track/click/'+log.trackingId+'?url=https://other.test','GET',undefined,404);
  for(let i=0;i<2;i++){
    await check('emails/track/open/'+log.trackingId);
    await check('emails/track/click/'+log.trackingId+'?url=https://example.test','GET',undefined,302);
  }
  const stats=(await check('campaigns/'+campaign._id)).stats;
  assert.deepEqual([stats.sent,stats.opened,stats.clicked],[1,1,1]);
  for(const period of ['Daily','Weekly','Monthly']) assert.equal((await check('reports?period='+period)).metrics.emailsSent,2);
  assert.equal((await check('analytics')).metrics.openRate,50);
  const member = { email:'second@example.test', password, name:'New member', role:'Admin' };
  await check('auth/register','POST',{...member,password:'short'},400);
  const second = await check('auth/register','POST',member,201);
  assert.equal(second.role,'User');
  await check('auth/register','POST',{...member,email:member.email.toUpperCase()},409);
  const privateLead = await check('leads','POST',{companyName:'Only Owner',contactName:'Test',email:'private@example.test'},201);
  const privateTemplate = await check('templates','POST',{title:'Private',subject:'Private',body:'Private'},201);
  token = second.token;
  await check('admin/users','GET',undefined,403);
  await check('admin/users/'+owner._id,'DELETE',undefined,403);
  assert.equal((await check('contacts')).total,0);
  assert.equal((await check('emails/logs')).total,0);
  assert.equal((await check('campaigns')).length,0);
  assert.equal((await check('analytics')).metrics.totalContacts,0);
  assert.equal((await check('templates')).length,0);
  assert.equal((await check('automation')).length,0);
  assert.ok(!(await check('leads/export')).includes('Only Owner'));
  assert.equal((await check('settings')).smtpSettings.user,'');
  const exampleMail = {to:'second@example.test',subject:'Test',body:'Test body'};
  await check('emails/send-quick','POST',exampleMail,400);
  const configured = await check('settings','PUT',{geminiApiKey:'fixture',smtpSettings:{provider:'Resend',fromEmail:exampleMail.to,pass:'re_fixture'}});
  assert.ok(configured.hasMailCredentials && configured.hasGeminiKey && !configured.geminiApiKey && !configured.smtpSettings.pass);
  await check('settings','PUT',{smtpSettings:{provider:'SMTP'}},400);
  assert.equal((await check('ai/generate-email','POST',{companyName:'Sample'})).data.subject,'Generated');
  assert.equal((await check('emails/send-quick','POST',exampleMail)).result.messageId,'fixture-id');
  await check('emails/send-quick','POST',{...exampleMail,subject:'Reject'},502);
  for(const ref of ['campaigns/'+campaign._id,'leads/'+privateLead._id,'templates/'+privateTemplate._id]) {
    await check(ref,'GET',undefined,404);
    await check(ref,'PUT',{name:'changed'},404);
    await check(ref,'DELETE',undefined,404);
  }
  await check('contacts/'+contact._id,'PUT',{name:'changed'},404);
  await check('contacts/bulk-delete','POST',{ids:[contact._id]});
  await check('automation/'+rule._id,'PUT',{name:'changed'},404);
  await check('auth/google','POST',{credential:'invalid'},401);
  await check('auth/google','POST',{credential:'unverified'},403);
  await check('auth/google','POST',{credential:'linked'},409);
  await check('auth/google/link','POST',{credential:'verified'},409);
  assert.equal((await check('auth/google/link','POST',{credential:'linked'}))._id,second._id);
  assert.equal((await check('auth/google','POST',{credential:'linked'}))._id,second._id);
  const viaGoogle=await check('auth/google','POST',{credential:'verified'});
  assert.equal(viaGoogle.role,'User');
  assert.equal((await check('auth/google','POST',{credential:'verified'}))._id,viaGoogle._id);
  const recovery=await check('auth/forgot-password','POST',{email:member.email},202);
  assert.ok(!recovery.resetToken);
  await check('auth/forgot-password','POST',{email:'absent@example.test'},202);
  let reset;
  for(let n=0;n<30&&!reset;n++){
    await pause(50);
    try { reset=JSON.parse(readFileSync(capture+'.reset','utf8').trim()); } catch {}
  }
  assert.deepEqual(reset.to,[member.email]);
  const resetToken=reset.text.match(/#([a-f0-9]{64})/)[1];
  const replacement=randomBytes(20).toString('hex');
  await check('auth/reset-password','POST',{resetToken,password:replacement});
  await check('auth/reset-password','POST',{resetToken,password:replacement},400);
  await check('auth/profile','GET',undefined,401);
  await check('auth/login','POST',member,401);
  const signed=await check('auth/login','POST',{email:member.email,password:replacement});
  token=owner.token;
  const accounts=await check('admin/users');
  assert.ok(accounts.every(u=>!u.password&&!u.resetPasswordToken));
  await check('admin/users/'+second._id,'PUT',{status:'Suspended'});
  token=signed.token;
  await check('auth/profile','GET',undefined,401);
  await check('auth/google','POST',{credential:'linked'},403);
  token=owner.token;
  await check('admin/users/'+second._id,'PUT',{status:'Active',role:'Admin'});
  token=(await check('auth/login','POST',{email:member.email,password:replacement})).token;
  await check('admin/users');
  await check('admin/users/'+owner._id,'PUT',{role:'User'},403);
  token=owner.token;
  await check('admin/users/'+second._id,'DELETE');
  assert.equal((await check('contacts')).total,1);
  await check('contacts/'+contact._id,'DELETE');
  console.log('Passed',checks,'HTTP checks with isolated fixtures');
} finally {
  app.kill();
  await db.stop();
  rmSync(cwd,{recursive:true,force:true});
}
