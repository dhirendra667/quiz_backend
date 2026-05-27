import { Schema, model } from 'mongoose';

const questionSchema = new Schema(
  {
    quizId: {
      type: Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    questionText: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true,
    },
    // Four options stored as plain strings
    options: {
      type: [String],
      validate: {
        validator: function (val) {
          return val.length === 4;
        },
        message: 'Exactly 4 options are required',
      },
      required: [true, 'Options are required'],
    },
    // Index of the correct option: 0, 1, 2, or 3
    correctOption: {
      type: Number,
      required: [true, 'Correct option index is required'],
      min: 0,
      max: 3,
    },
  },
  {
    timestamps: true,
  }
);

const Question = model('Question', questionSchema);

export default Question;
