import mongoose from 'mongoose';

const senateMeetingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    meetingNumber: {
      type: Number,
      required: true,
    },

    meetingType: {
      type: String,
      enum: ["senate", "sec", "vp_gs_senate", "vp_gs"],
      default: "senate",
      required: true,
    },

    status: {
      type: String,
      enum: ["draft", "open", "review", "scheduled", "completed"],
      default: "draft",
    },

    submissionStartDate: {
      type: Date,
      required: true,
    },

    submissionDeadline: {
      type: Date,
      required: true,
    },

    meetingDate: {
      type: Date,
    },

    meetingTime: {
      type: String,
      default: "05:00 PM",
    },

    venue: {
      type: String,
      default: "Students' Activity Centre (SAC)",
    },

    announcements: [
      {
        type: String,
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

/**
 * Virtual field: isSubmissionOpen
 */
senateMeetingSchema.pre("save", function normalizeMeetingType(next) {
  if (this.meetingType === "vp_gs") this.meetingType = "sec";
  if (this.meetingType === "vp_gs_senate") this.meetingType = "senate";
  next();
});

senateMeetingSchema.virtual("isSubmissionOpen").get(function () {
  const now = new Date();
  return (
    this.status === "open" &&
    now >= this.submissionStartDate &&
    now <= this.submissionDeadline
  );
});

export default mongoose.models.SenateMeeting || mongoose.model('SenateMeeting', senateMeetingSchema);