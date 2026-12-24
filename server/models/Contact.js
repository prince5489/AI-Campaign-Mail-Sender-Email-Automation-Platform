import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Contact name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Contact email is required'],
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      default: '',
    },
    company: {
      type: String,
      default: '',
      trim: true,
    },
    website: {
      type: String,
      default: '',
    },
    country: {
      type: String,
      default: 'United States',
    },
    linkedIn: {
      type: String,
      default: '',
    },
    source: {
      type: String,
      enum: ['Google', 'LinkedIn', 'Facebook', 'Business Directories', 'Company Websites', 'CSV Upload', 'Manual'],
      default: 'Manual',
    },
    category: {
      type: String,
      enum: ['Business', 'Individual', 'Supplier', 'Manufacturer', 'Wholesaler', 'Retailer', 'Distributor', 'Corporate'],
      default: 'Business',
    },
    emailType: {
      type: String,
      enum: ['Business', 'Personal'],
      default: 'Business',
    },
    status: {
      type: String,
      enum: ['Valid', 'Invalid', 'Risky', 'Unverified'],
      default: 'Valid',
    },
    validationDetails: {
      regexValid: { type: Boolean, default: true },
      isDisposable: { type: Boolean, default: false },
      mxValid: { type: Boolean, default: true },
      reason: { type: String, default: '' },
    },
    tags: [
      {
        type: String,
      },
    ],
    notes: {
      type: String,
      default: '',
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

contactSchema.index({ email: 1 });
contactSchema.index({ company: 1, name: 1 });
contactSchema.index({ category: 1, status: 1 });

const Contact = mongoose.model('Contact', contactSchema);
export default Contact;
