import React from 'react';
import { Link } from 'react-router-dom';

export default function PublicInfo({ privacy = false }) {
  return <main className="min-h-screen bg-slate-950 px-6 py-16 text-slate-200">
    <article className="mx-auto max-w-2xl space-y-6 leading-7">
      <Link className="text-indigo-300 font-bold" to="/about">EmailPro AI</Link>
      <h1 className="text-4xl font-bold text-white">{privacy ? 'Privacy notice' : 'Manage your outreach in one place'}</h1>
      {privacy ? <>
        <h2 className="text-xl font-bold">Account information</h2>
        <p>EmailPro AI uses your name and email to create your account and display your profile. Passwords are stored as hashes. If you use Google, we verify your identity with Google and store your Google account identifier, name and email. Signing in does not give us access to Gmail, Drive or your Google contacts.</p>
        <p>Your browser stores a session token until you sign out or the app clears an invalid session. Administrators can view account names, emails, companies, roles and account status, and manage account access.</p>
        <h2 className="text-xl font-bold">Campaigns and providers</h2>
        <p>We store uploaded contacts, drafts, attachments, campaign activity and integration settings in MongoDB Atlas. Render hosts the application. Your configured mail service processes outgoing messages. When you use AI features with a configured key, prompts and relevant contact details can be sent to Google Gemini. Email tracking records open and click events. A recovery email provider processes the email address and reset link when recovery is configured.</p>
        <h2 className="text-xl font-bold">Access and deletion</h2>
        <p>Account data and saved work remain stored until removed. Removing sign-in access does not automatically erase saved campaign records. For access, corrections, deletion of stored records or help disconnecting Google, contact the operator below.</p>
      </> : <>
        <p>Organize contacts, draft personalized messages, create email campaigns and review results. Each account has its own workspace. Sending mail and using Gemini require separate provider settings.</p>
        <p>Register with email and password or sign in with Google. Google sign-in uses basic identity information only. Existing users can connect Google from Profile.</p>
      </>}
      <p>Support · <a className="text-indigo-300" href="mailto:py0020524@gmail.com">py0020524@gmail.com</a></p>
      <nav className="flex flex-wrap gap-5 text-indigo-300">
        <Link to="/login">Sign in</Link><Link to="/register">Create account</Link>
        {!privacy && <Link to="/privacy">Privacy notice</Link>}
      </nav>
    </article>
  </main>;
}
