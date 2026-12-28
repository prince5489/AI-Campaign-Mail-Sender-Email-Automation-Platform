import mongoose from 'mongoose';

const campaignSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Campaign name is required'],
      trim: true,
    },
    subject: {
      type: String,
      required: [true, 'Subject line is required'],
    },
    body: {
      type: String,
      required: [true, 'Email body is required'],
    },
    attachments: [
      {
        filename: String,
        path: String,
        content: { type: Buffer, select: false },
        mimetype: String,
        size: Number,
      },
    ],
    audienceFilter: {
      category: { type: String, default: 'All' },
      emailType: { type: String, default: 'All' },
      status: { type: String, default: 'Valid' },
      tags: [String],
    },
    schedule: {
      sendNow: { type: Boolean, default: true },
      scheduledAt: { type: Date },
      timezone: { type: String, default: 'UTC' },
    },
    status: {
      type: String,
      enum: ['Draft', 'Scheduled', 'Sending', 'Completed', 'Paused'],
      default: 'Draft',
    },
    dailyLimit: {
      type: Number,
      min: 1, default: 200,
    },
    sendDelay: {
      type: Number,
      min: 0, default: 30, // seconds between emails
    },
    autoRetry: {
      type: Boolean,
      default: true,
    },
    followUpSequence: [
      {
        step: Number,
        delayDays: Number,
        subject: String,
        body: String,
      },
    ],
    stats: {
      sent: { type: Number, default: 0 },
      delivered: { type: Number, default: 0 },
      opened: { type: Number, default: 0 },
      clicked: { type: Number, default: 0 },
      failed: { type: Number, default: 0 },
      bounced: { type: Number, default: 0 },
      unsubscribed: { type: Number, default: 0 },
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true, optimisticConcurrency: true }
);

const Campaign = mongoose.model('Campaign', campaignSchema);
export default Campaign;
