import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Lead from '../models/Lead.js';
import EmailTemplate from '../models/EmailTemplate.js';
import EmailLog from '../models/EmailLog.js';
import Activity from '../models/Activity.js';
import FollowUp from '../models/FollowUp.js';

dotenv.config();

export const seedDatabase = async () => {
  try {
    const conn = await connectDB();

    if (!conn || mongoose.connection.readyState !== 1) {
      console.log('⚡ Skipping seeder database operations: MongoDB is not connected.');
      return;
    }

    console.log('🧹 Clearing existing data...');
    await User.deleteMany();
    await Lead.deleteMany();
    await EmailTemplate.deleteMany();
    await EmailLog.deleteMany();
    await Activity.deleteMany();
    await FollowUp.deleteMany();

    console.log('👤 Creating default admin user...');
    await User.create({
      name: 'Sarah Connor',
      email: 'demo@outreach.com',
      password: 'password123',
      role: 'Admin',
      companyName: 'Apex Growth Engine',
      companyWebsite: 'https://apexgrowth.io',
    });

    console.log('🎯 Seeding 10 realistic B2B prospects...');
    const rawLeads = [
      {
        companyName: 'Stripe Scaling Corp',
        contactName: 'Jonathan Vance',
        email: 'jonathan@stripescaling.com',
        phone: '+1 (555) 234-5678',
        website: 'https://stripescaling.com',
        linkedinUrl: 'https://linkedin.com/in/jonathanvance',
        industry: 'FinTech',
        country: 'United States',
        source: 'LinkedIn',
        status: 'Converted',
        score: 95,
        tags: ['Enterprise', 'High Value', 'Tier 1'],
        notes: 'Requested custom API integration quote for quarterly billing.',
      },
      {
        companyName: 'CloudMatrix Technologies',
        contactName: 'Elena Rostova',
        email: 'elena@cloudmatrix.io',
        phone: '+1 (555) 876-5432',
        website: 'https://cloudmatrix.io',
        linkedinUrl: 'https://linkedin.com/in/elenarostova',
        industry: 'Cloud Infrastructure',
        country: 'Canada',
        source: 'Google',
        status: 'Replied',
        score: 88,
        tags: ['SaaS', 'High Priority'],
        notes: 'Interested in automating outbound SDR sequences.',
      },
      {
        companyName: 'Hyperion Analytics',
        contactName: 'Marcus Sterling',
        email: 'marcus@hyperionanalytics.com',
        phone: '+1 (555) 345-6789',
        website: 'https://hyperionanalytics.com',
        linkedinUrl: 'https://linkedin.com/in/marcussterling',
        industry: 'Data Analytics',
        country: 'United Kingdom',
        source: 'LinkedIn',
        status: 'Sent',
        score: 75,
        tags: ['Series A', 'Decision Maker'],
        notes: 'Sent initial cold email template on Tuesday.',
      },
      {
        companyName: 'NexGen Healthcare',
        contactName: 'Dr. Aris Thorne',
        email: 'athorne@nexgenhealth.org',
        phone: '+1 (555) 901-2345',
        website: 'https://nexgenhealth.org',
        linkedinUrl: 'https://linkedin.com/in/aristhorne',
        industry: 'HealthTech',
        country: 'United States',
        source: 'Manual',
        status: 'New',
        score: 65,
        tags: ['Healthcare', 'Cold Prospect'],
        notes: 'Found via Industry Conference directory.',
      },
      {
        companyName: 'Vanguard Cyber Security',
        contactName: 'Sophia Lin',
        email: 'slin@vanguardcyber.com',
        phone: '+1 (555) 678-9012',
        website: 'https://vanguardcyber.com',
        linkedinUrl: 'https://linkedin.com/in/sophialin',
        industry: 'Cybersecurity',
        country: 'Germany',
        source: 'LinkedIn',
        status: 'Pending',
        score: 82,
        tags: ['B2B', 'Security'],
        notes: 'Follow-up scheduled for next Monday morning.',
      },
    ];

    await Lead.insertMany(rawLeads);

    console.log('📧 Seeding Email Templates...');
    await EmailTemplate.insertMany([
      {
        title: 'Initial Soft Pitch (Pain-Point Angle)',
        category: 'Cold Outreach',
        subject: 'Quick question regarding outbound growth at {{company}}',
        body: `Hi {{name}},\n\nI came across {{company}} while researching leaders in your space...\n\nBest,\nSarah Connor`,
      },
      {
        title: 'Social Proof & Case Study Angle',
        category: 'Cold Outreach',
        subject: 'How Stripe Scaling added $140k in ARR using automated sequences',
        body: `Hi {{name}},\n\nI noticed {{company}} has been expanding rapidly...\n\nCheers,\nSarah`,
      },
    ]);

    console.log('🎉 Database seeding finished successfully!');
  } catch (error) {
    console.error('❌ Database Seeding Notice:', error.message);
  }
};

if (process.argv[1] && process.argv[1].endsWith('seeder.js')) {
  seedDatabase().then(() => process.exit(0));
}
