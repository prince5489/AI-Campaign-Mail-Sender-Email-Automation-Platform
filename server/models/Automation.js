import mongoose from 'mongoose';

const automationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    scheduleCron: {
      type: String,
      default: '0 9 * * 1-5', // Mon-Fri at 9 AM
    },
    recurringRule: {
      type: String,
      enum: ['Once', 'Daily', 'Weekly', 'Monthly'],
      default: 'Once',
    },
    followUpDelayDays: {
      type: Number,
      default: 3,
    },
    autoRetryEnabled: {
      type: Boolean,
      default: true,
    },
    smartDelayRange: {
      min: { type: Number, default: 15 },
      max: { type: Number, default: 60 },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Automation = mongoose.model('Automation', automationSchema);
export default Automation;
