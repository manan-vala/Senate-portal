import mongoose from 'mongoose';

const senateMeetingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    meetingType: {
      type: String,
      enum: ['vp_gs', 'vp_gs_senate'],
      default: 'vp_gs_senate',
      required: true,
    },

    meetingNumber: {
      type: Number,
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
senateMeetingSchema.virtual("isSubmissionOpen").get(function () {
  const now = new Date();
  return (
    this.status === "open" &&
    now >= this.submissionStartDate &&
    now <= this.submissionDeadline
  );
});

export default mongoose.models.SenateMeeting || mongoose.model('SenateMeeting', senateMeetingSchema);