import mongoose from 'mongoose';

const agendaSchema = new mongoose.Schema(
  {
    agendaId: {
      type: String,
      unique: true, // e.g. AGD-2026-042
    },

    title: {
      type: String,
      required: false,
      maxlength: 200,

    },

    description: {
      type: String,
      required: false,
    },
    boardOrConstituency: {
      type: String,
      enum: [
        "Academic",
        "Hostel Affairs",
        "Sports",
        "Technical",
        "Infrastructure",
        "Cultural",
        "Finance",
        "Welfare",
        "Administrative",
        "Senate",
        "Other",
      ],
      required: true,
    },

    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true, // cannot be changed after creation
    },

    senate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SenateMeeting",
      required: true,
    },

    status: {
      type: String,
      enum: ["submitted", "under_review", "accepted", "finalised", "rejected", "merged"],
      default: "submitted",
    },

    itemNumber: {
      type: Number,
      default: null, // Assigned by VP
    },

    vpRemarks: {
      type: String,
      default: null,
    },

    mergedInto: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Agenda",
      default: null,
    },

    discussionNotes: {
      type: String,
    },

    consensus: {
      type: String,
    },

    planOfAction: {
      type: String,
    },
    mainDocument: {
      type: String,
      default: null,
    },

    supportingFiles: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

/**
 * Auto-generate agendaId
 */
agendaSchema.pre("save", function (next) {
  if (!this.agendaId) {
    const year = new Date().getFullYear();
    const rand = Math.floor(100 + Math.random() * 900);
    this.agendaId = `AGD-${year}-${rand}`;
  }
  next();
});

// Only users with role 'senator', 'gs' or 'vp' may submit agendas.
agendaSchema.pre('validate', async function enforceSubmitterRole(next) {
  try {
    if (!this.submittedBy) return next();

    const User = mongoose.model('User');
    const user = await User.findById(this.submittedBy).select('role').lean();

    if (!user) {
      this.invalidate('submittedBy', 'Submitting user not found');
      return next(new Error('Submitting user not found'));
    }

    if (!['senator', 'gs', 'vp'].includes(user.role)) {
      this.invalidate('submittedBy', 'Only users with role senator, gs or vp may submit agendas');
      return next(new Error('Only users with role senator, gs or vp may submit agendas'));
    }

    return next();
  } catch (err) {
    return next(err);
  }
});

export default mongoose.models.Agenda || mongoose.model('Agenda', agendaSchema);