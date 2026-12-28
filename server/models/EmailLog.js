import mongoose from 'mongoose';

const emailLogSchema = new mongoose.Schema(
  {
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
    },
    contactId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contact',
    },
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    subject: {
      type: String,
      required: true,
    },
    recipientEmail: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['Sent', 'Delivered', 'Opened', 'Clicked', 'Failed', 'Bounced', 'Spam', 'Unsubscribed'],
      default: 'Sent',
    },
    trackedLinks: { type: [String], select: false },
    trackingId: {
      type: String,
      index: true,
    },
    sentAt: {
      type: Date,
      default: Date.now,
    },
    openedAt: {
      type: Date,
    },
    clickedAt: {
      type: Date,
    },
    errorMessage: {
      type: String,
      default: '',
    },
    retryCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

emailLogSchema.index({ recipientEmail: 1, campaignId: 1 });

const EmailLog = mongoose.model('EmailLog', emailLogSchema);
export default EmailLog;
