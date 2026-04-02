import mongoose from 'mongoose'

const ApplicationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  company: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
  },
  position: {
    type: String,
    required: [true, 'Job position is required'],
    trim: true,
  },
  status: {
    type: String,
    enum: ['applied', 'interview', 'offer', 'rejected', 'wishlist'],
    default: 'applied',
  },
  jobDescription: {
    type: String,
    default: '',
  },
  appliedDate: {
    type: Date,
    default: Date.now,
  },
  notes: {
    type: String,
    default: '',
  },
  salary: {
    type: String,
    default: '',
  },
  jobUrl: {
    type: String,
    default: '',
  },
  location: {
    type: String,
    default: '',
  },
  followUpDate: {
    type: Date,
  },
  aiSuggestions: {
    type: String,
    default: '',
  },
}, { timestamps: true })

export default mongoose.models.Application || mongoose.model('Application', ApplicationSchema)