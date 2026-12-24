import mongoose from 'mongoose';

const templateSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    title: {
      type: String,
      required: [true, 'Template title is required'],
      trim: true,
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
    },
    body: {
      type: String,
      required: [true, 'Body content is required'],
    },
    category: {
      type: String,
      enum: ['Cold Outreach', 'Follow-up', 'Product Pitch', 'Partnership', 'Meeting Request', 'General'],
      default: 'Cold Outreach',
    },
    variables: [
      {
        type: String,
      },
    ],
  },
  { timestamps: true }
);

const Template = mongoose.model('Template', templateSchema);
export default Template;
