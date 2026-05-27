import { Schema, model } from 'mongoose';

const quizSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Quiz title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Quiz description is required'],
      trim: true,
    },
    timeLimitMinutes: {
      type: Number,
      required: [true, 'Time limit is required'],
      min: [1, 'Time limit must be at least 1 minute'],
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    // virtual for question count — populated on demand
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

const Quiz = model('Quiz', quizSchema);

export default Quiz;
