import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    microsoftId: { type: String, required: true, unique: true, trim: true },
    tenantId: { type: String, trim: true, default: null },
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
    givenName: { type: String, trim: true, default: null },
    surname: { type: String, trim: true, default: null },
    jobTitle: { type: String, trim: true, default: null },
    officeLocation: { type: String, trim: true, default: null },
    photoUrl: { type: String, trim: true, default: null },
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

userSchema.statics.upsertMicrosoftUser = async function (profile, accessToken = null) {
  const microsoftId = profile?.id || profile?.oid || profile?.sub;
  if (!microsoftId) {
    throw new Error('Microsoft profile is missing a stable id');
  }

  const email = String(
    profile?.mail || profile?.userPrincipalName || profile?.preferredUsername || ''
  ).trim().toLowerCase();

  if (!email) {
    throw new Error('Microsoft profile is missing an email address');
  }

  const displayName =
    profile?.displayName ||
    [profile?.givenName, profile?.surname].filter(Boolean).join(' ').trim() ||
    email;

  const update = {
    microsoftId,
    tenantId: profile?.tid || profile?.tenantId || null,
    email,
    name: displayName,
    givenName: profile?.givenName || null,
    surname: profile?.surname || null,
    jobTitle: profile?.jobTitle || null,
    officeLocation: profile?.officeLocation || null,
    photoUrl: profile?.photoUrl || null,
    lastLoginAt: new Date(),
  };

  // Determine VP emails list from environment or fallback to the provided addresses.
  const vpEmailsEnv = process.env.VP_EMAILS || 'v.sonarkar@iitg.ac.in,more.ananda@iitg.ac.in,raunak.khetan@iitg.ac.in,akshatj7004@iitg.ac.in';
  const vpEmails = vpEmailsEnv.split(',').map(e => String(e || '').trim().toLowerCase()).filter(Boolean);
  const isVp = vpEmails.includes(email);

  // If the signing-in user is in the VP email list, ensure their role is set to 'vp'.
  if (isVp) {
    update.role = 'vp';
  }

  if (accessToken) {
    update.msAccessToken = accessToken;
  }

  return this.findOneAndUpdate(
    { $or: [{ microsoftId }, { email }] },
    {
      $set: update,
      $setOnInsert: {
        isActive: true,
        notificationPrefs: {
          emailOnAgendaStatusChange: true,
          emailOnNewAnnouncement: true,
          emailOnMeetingScheduled: true,
          emailOnMinutesPublished: true,
        },
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  ).select('-msAccessToken');
};

export default mongoose.models.User || mongoose.model('User', userSchema);
