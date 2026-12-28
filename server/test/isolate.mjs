// Loaded only by the integration test child. No outbound mail or real DNS queries.
import dns from 'node:dns';
import nodemailer from 'nodemailer';
import { appendFileSync } from 'node:fs';
import axios from 'axios';
dns.resolveMx = (_, cb) => cb(null, [{ exchange: 'mx.example.test' }]);
axios.get = async () => ({ data: '<title>Example</title>info@example.test' });
nodemailer.createTransport = () => ({
  async sendMail(message) {
    if (message.to === 'fail@example.test') throw new Error('Test rejection');
    appendFileSync(process.env.MAIL_CAPTURE, JSON.stringify(message) + '\n');
    return { messageId: 'local' };
  }
});
