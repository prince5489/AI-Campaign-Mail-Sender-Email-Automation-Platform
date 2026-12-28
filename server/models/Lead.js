import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    contactName: {
      type: String,
      required: [true, 'Contact name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      default: '',
    },
    website: {
      type: String,
      default: '',
    },
    linkedinUrl: {
      type: String,
      default: '',
    },
    industry: {
      type: String,
      default: 'Technology',
    },
    country: {
      type: String,
      default: 'United States',
    },
    source: {
      type: String,
      default: 'Manual',
    },
    status: {
      type: String,
      enum: ['New', 'Pending', 'Sent', 'Replied', 'Converted'],
      default: 'New',
    },
    score: {
      type: Number,
      default: 0,
    },
    notes: {
      type: String,
      default: '',
    },
    tags: [
      {
        type: String,
      },
    ],
  },
  { timestamps: true }
);

leadSchema.index({ email: 1 });
leadSchema.index({ companyName: 1 });

const Lead = mongoose.model('Lead', leadSchema);
export default Lead;
