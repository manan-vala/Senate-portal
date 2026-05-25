import mongoose from 'mongoose';

const minutesItemSchema = new mongoose.Schema({
  itemNumber: Number,
  agendaTitle: String,
  discussion: String,
  consensus: String,
  planOfAction: String,
  agenda: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Agenda",
  },
});

const minutesSchema = new mongoose.Schema(
  {
    senate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SenateMeeting",
      unique: true,
      required: true,
    },

    items: [minutesItemSchema],

    attendees: [
      {
        name: String,
        role: String,
        present: Boolean,
      },
    ],

    isPublished: {
      type: Boolean,
      default: false,
    },

    publishedAt: {
      type: Date,
    },

    rawAiOutput: {
      type: String, // Anthropic / LLM response
      select: false,
    },

    pdfUrl: String,
    docUrl: String,
  },
  { timestamps: true }
);

export default mongoose.models.Minutes || mongoose.model('Minutes', minutesSchema);