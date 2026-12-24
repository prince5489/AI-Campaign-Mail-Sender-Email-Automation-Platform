import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    period: {
      type: String,
      enum: ['Daily', 'Weekly', 'Monthly'],
      default: 'Weekly',
    },
    metrics: {
      totalContacts: Number,
      emailsSent: Number,
      openRate: Number,
      clickRate: Number,
      bounceRate: Number,
      successRate: Number,
      topCountries: [{ country: String, count: Number }],
      topDomains: [{ domain: String, count: Number }],
      campaignsSummary: [{ name: String, sent: Number, openRate: Number }],
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const Report = mongoose.model('Report', reportSchema);
export default Report;
