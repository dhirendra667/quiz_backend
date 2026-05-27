import { Schema, model } from 'mongoose';

const attemptSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    quizId: {
      type: Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    // Each answer: which question and which option the user picked
    answers: [
      {
        questionId: {
          type: Schema.Types.ObjectId,
          ref: 'Question',
          required: true,
        },
        selectedOption: {
          type: Number, // 0-3, or -1 if skipped (timer ran out)
          required: true,
          min: -1,
          max: 3,
        },
      },
    ],
    score: {
      type: Number,
      default: 0,
    },
    totalQuestions: {
      type: Number,
      required: true,
    },
    // To detect auto-submit vs manual submit
    timedOut: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Unique constraint so a user can only attempt a quiz once
attemptSchema.index({ userId: 1, quizId: 1 }, { unique: true });

const Attempt = model('Attempt', attemptSchema);

export default Attempt;
