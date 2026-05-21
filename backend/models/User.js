import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    microsoftId: {
      type: String,
      required: true,
      unique: true,
      index: true, // Azure AD Object ID
    },

    email: {
      type: String,
      required: true,
      unique: true,
      match: /@iitg\.ac\.in$/,
    },

    name: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["vp", "senator", "gs", "campus_janta"],
      default: "campus_janta",
    },

    rollNumber: {
      type: String,
      default: null,
    },

    department: {
      type: String,
      default: null,
    },

    boardOrConstituency: {
      type: String,
      default: null, // Assigned by VP
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    lastLoginAt: {
      type: Date,
    },

    msAccessToken: {
      type: String,
      select: false, // NEVER returned in API
    },
  },
  { timestamps: true },
);

export default mongoose.model('User', userSchema);
