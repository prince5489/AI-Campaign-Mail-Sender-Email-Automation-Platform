// Loaded only by the integration test child. No outbound mail or real DNS queries.
import dns from 'node:dns';
import nodemailer from 'nodemailer';
import { appendFileSync } from 'node:fs';
import axios from 'axios';
dns.resolveMx = (_, cb) => cb(null, [{ exchange: 'mx.example.test' }]);
axios.get = async (url, options) => url.includes('overpass') ? (() => {
  if(options.params.data.includes('offline')) throw new Error('offline');
  return {data:{elements:[
    {type:'node',id:1,tags:{name:'Shop',phone:'123',website:'javascript:void(0)'}},
    {type:'way',id:2,tags:{name:'Clinic','contact:email':'clinic@example.test'}}
  ]}};
})() : ({ data: '<title>Example</title>info@example.test' });
nodemailer.createTransport = () => ({
  async sendMail(message) {
    if (message.to === 'fail@example.test') throw new Error('Test rejection');
    appendFileSync(process.env.MAIL_CAPTURE, JSON.stringify(message) + '\n');
    return { messageId: 'local' };
  }
});

import { OAuth2Client } from 'google-auth-library';
OAuth2Client.prototype.verifyIdToken = async ({ idToken, audience }) => {
  if (audience !== 'test-client' || !['verified','linked','unverified'].includes(idToken)) throw new Error('Invalid Google token');
  return { getPayload: () => ({
    email: idToken === 'linked' ? 'second@example.test' : 'google@example.test',
    sub: idToken, name: 'OAuth fixture', email_verified: idToken !== 'unverified'
  }) };
};
globalThis.fetch = async (url, options) => {
  if (String(url).startsWith('https://generativelanguage.googleapis.com/')) {
    const draft = {subject:'Generated',body:'Body',personalizedIntro:'Intro',callToAction:'Ask',followUp:'Follow up'};
    return new Response(JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify(draft)}]}}]}),{status:200});
  }
  if (url !== 'https://api.resend.com/emails') throw new Error('Outbound traffic blocked');
  if (options.headers.Authorization === 'Bearer re_fixture') {
    const payload = JSON.parse(options.body);
    if (payload.subject === 'Reject') return {ok:false,status:403};
    if (payload.to[0] !== 'second@example.test' || !payload.html.includes('Test body')) throw new Error('Invalid message');
    return {ok:true,json:async()=>({id:'fixture-id'})};
  }
  appendFileSync(process.env.MAIL_CAPTURE + '.reset', options.body + '\n');
  return { ok:true };
};
