import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    microsoftId: { type: String, required: true, unique: true, trim: true },
    email: { 
      type: String, 
      required: true, 
      unique: true, 
      lowercase: true, 
      trim: true,
      validate: { 
        validator: v => /^[^\s@]+@iitg\.ac\.in$/.test(v), 
        message: 'Must be an @iitg.ac.in address' 
      } 
    },
    name: { type: String, required: true, trim: true, maxlength: 150 },
    role: { type: String, enum: ['vp', 'senator', 'gs', 'campus_janta'], default: 'campus_janta' },
    rollNumber: { type: String, trim: true, default: null },
    department: { type: String, trim: true, default: null },
    boardOrConstituency: { type: String, trim: true, default: null },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date, default: null },
    msAccessToken: { type: String, select: false },
    notificationPrefs: {
      emailOnAgendaStatusChange: { type: Boolean, default: true },
      emailOnNewAnnouncement: { type: Boolean, default: true },
      emailOnMeetingScheduled: { type: Boolean, default: true },
      emailOnMinutesPublished: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, isActive: 1 });

export default mongoose.model('User', userSchema);
