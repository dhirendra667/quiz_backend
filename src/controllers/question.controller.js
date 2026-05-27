import asyncHandler from '../middlewares/asyncHandler.middleware.js';
import AppError from '../utils/AppError.js';
import Question from '../models/Question.model.js';
import Quiz from '../models/Quiz.model.js';

/**
 * @ADD_QUESTION
 * @ROUTE @POST /api/v1/questions
 * @ACCESS Private (ADMIN only)
 */
export const addQuestion = asyncHandler(async (req, res, next) => {
  const { quizId, questionText, options, correctOption } = req.body;

  if (!quizId || !questionText || !options || correctOption === undefined) {
    return next(
      new AppError(
        'quizId, questionText, options, and correctOption are required',
        400
      )
    );
  }

  if (!Array.isArray(options) || options.length !== 4) {
    return next(new AppError('Exactly 4 options are required', 400));
  }

  if (typeof correctOption !== 'number' || correctOption < 0 || correctOption > 3) {
    return next(
      new AppError('correctOption must be a number between 0 and 3', 400)
    );
  }

  const quiz = await Quiz.findById(quizId);

  if (!quiz) {
    return next(new AppError('Quiz not found', 404));
  }

  const question = await Question.create({
    quizId,
    questionText,
    options,
    correctOption,
  });

  res.status(201).json({
    success: true,
    message: 'Question added successfully',
    question,
  });
});

/**
 * @GET_QUESTIONS_BY_QUIZ
 * @ROUTE @GET /api/v1/questions?quizId=<id>
 * @ACCESS Private (ADMIN — sees correctOption)
 */
export const getQuestionsByQuiz = asyncHandler(async (req, res, next) => {
  const { quizId } = req.query;

  if (!quizId) {
    return next(new AppError('quizId query param is required', 400));
  }

  const quiz = await Quiz.findById(quizId);

  if (!quiz) {
    return next(new AppError('Quiz not found', 404));
  }

  const questions = await Question.find({ quizId });

  res.status(200).json({
    success: true,
    totalQuestions: questions.length,
    questions,
  });
});

/**
 * @UPDATE_QUESTION
 * @ROUTE @PUT /api/v1/questions/:id
 * @ACCESS Private (ADMIN only)
 */
export const updateQuestion = asyncHandler(async (req, res, next) => {
  const question = await Question.findById(req.params.id);

  if (!question) {
    return next(new AppError('Question not found', 404));
  }

  const { questionText, options, correctOption } = req.body;

  if (questionText) question.questionText = questionText;

  if (options) {
    if (!Array.isArray(options) || options.length !== 4) {
      return next(new AppError('Exactly 4 options are required', 400));
    }
    question.options = options;
  }

  if (correctOption !== undefined) {
    if (typeof correctOption !== 'number' || correctOption < 0 || correctOption > 3) {
      return next(
        new AppError('correctOption must be a number between 0 and 3', 400)
      );
    }
    question.correctOption = correctOption;
  }

  await question.save();

  res.status(200).json({
    success: true,
    message: 'Question updated successfully',
    question,
  });
});

/**
 * @DELETE_QUESTION
 * @ROUTE @DELETE /api/v1/questions/:id
 * @ACCESS Private (ADMIN only)
 */
export const deleteQuestion = asyncHandler(async (req, res, next) => {
  const question = await Question.findById(req.params.id);

  if (!question) {
    return next(new AppError('Question not found', 404));
  }

  await Question.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Question deleted successfully',
  });
});
