import asyncHandler from '../middlewares/asyncHandler.middleware.js';
import AppError from '../utils/AppError.js';
import Quiz from '../models/Quiz.model.js';
import Question from '../models/Question.model.js';
import Attempt from '../models/Attempt.model.js';

/**
 * @CREATE_QUIZ
 * @ROUTE @POST /api/v1/quizzes
 * @ACCESS Private (ADMIN only)
 */
export const createQuiz = asyncHandler(async (req, res, next) => {
  const { title, description, timeLimitMinutes } = req.body;

  if (!title || !description || !timeLimitMinutes) {
    return next(
      new AppError('Title, description, and time limit are required', 400)
    );
  }

  const quiz = await Quiz.create({
    title,
    description,
    timeLimitMinutes,
    createdBy: req.user.id,
  });

  res.status(201).json({
    success: true,
    message: 'Quiz created successfully',
    quiz,
  });
});

/**
 * @GET_ALL_QUIZZES
 * @ROUTE @GET /api/v1/quizzes
 * @ACCESS Private
 * Admin sees all quizzes (active + inactive)
 * User sees only active quizzes
 */
export const getAllQuizzes = asyncHandler(async (req, res, _next) => {
  const filter = req.user.role === 'ADMIN' ? {} : { isActive: true };

  const quizzes = await Quiz.find(filter)
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 });

  // Attach question count to each quiz
  const quizzesWithCount = await Promise.all(
    quizzes.map(async (quiz) => {
      const questionCount = await Question.countDocuments({ quizId: quiz._id });
      return {
        ...quiz.toObject(),
        questionCount,
      };
    })
  );

  res.status(200).json({
    success: true,
    totalQuizzes: quizzes.length,
    quizzes: quizzesWithCount,
  });
});

/**
 * @GET_QUIZ_BY_ID
 * @ROUTE @GET /api/v1/quizzes/:id
 * @ACCESS Private
 */
export const getQuizById = asyncHandler(async (req, res, next) => {
  const quiz = await Quiz.findById(req.params.id).populate(
    'createdBy',
    'name email'
  );

  if (!quiz) {
    return next(new AppError('Quiz not found', 404));
  }

  // Users should not see inactive quizzes
  if (req.user.role !== 'ADMIN' && !quiz.isActive) {
    return next(new AppError('This quiz is not available', 403));
  }

  const questions = await Question.find({ quizId: quiz._id }).select(
    // Hide correct answer from users
    req.user.role === 'ADMIN' ? '' : '-correctOption'
  );

  res.status(200).json({
    success: true,
    quiz,
    questions,
  });
});

/**
 * @UPDATE_QUIZ
 * @ROUTE @PUT /api/v1/quizzes/:id
 * @ACCESS Private (ADMIN only)
 */
export const updateQuiz = asyncHandler(async (req, res, next) => {
  const quiz = await Quiz.findById(req.params.id);

  if (!quiz) {
    return next(new AppError('Quiz not found', 404));
  }

  const { title, description, timeLimitMinutes } = req.body;

  if (title) quiz.title = title;
  if (description) quiz.description = description;
  if (timeLimitMinutes) quiz.timeLimitMinutes = timeLimitMinutes;

  await quiz.save();

  res.status(200).json({
    success: true,
    message: 'Quiz updated successfully',
    quiz,
  });
});

/**
 * @DELETE_QUIZ
 * @ROUTE @DELETE /api/v1/quizzes/:id
 * @ACCESS Private (ADMIN only)
 * If quiz has submissions — deactivate instead of hard delete
 */
export const deleteQuiz = asyncHandler(async (req, res, next) => {
  const quiz = await Quiz.findById(req.params.id);

  if (!quiz) {
    return next(new AppError('Quiz not found', 404));
  }

  const submissionCount = await Attempt.countDocuments({ quizId: quiz._id });

  if (submissionCount > 0) {
    // Soft delete — deactivate so submissions stay intact
    quiz.isActive = false;
    await quiz.save();

    return res.status(200).json({
      success: true,
      message: `Quiz has ${submissionCount} submission(s). It has been deactivated instead of deleted to preserve records.`,
    });
  }

  // No submissions — safe to hard delete along with its questions
  await Question.deleteMany({ quizId: quiz._id });
  await Quiz.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Quiz deleted successfully',
  });
});

/**
 * @TOGGLE_QUIZ_STATUS
 * @ROUTE @PATCH /api/v1/quizzes/:id/toggle
 * @ACCESS Private (ADMIN only)
 * Also enforces: quiz must have at least 1 question to be activated
 */
export const toggleQuizStatus = asyncHandler(async (req, res, next) => {
  const quiz = await Quiz.findById(req.params.id);

  if (!quiz) {
    return next(new AppError('Quiz not found', 404));
  }

  // Trying to activate? Make sure there are questions first
  if (!quiz.isActive) {
    const questionCount = await Question.countDocuments({ quizId: quiz._id });

    if (questionCount === 0) {
      return next(
        new AppError(
          'Cannot activate a quiz with no questions. Add at least one question first.',
          400
        )
      );
    }
  }

  quiz.isActive = !quiz.isActive;
  await quiz.save();

  res.status(200).json({
    success: true,
    message: `Quiz is now ${quiz.isActive ? 'active' : 'inactive'}`,
    quiz,
  });
});

/**
 * @GET_QUIZ_SUBMISSIONS
 * @ROUTE @GET /api/v1/quizzes/:id/submissions
 * @ACCESS Private (ADMIN only)
 */
export const getQuizSubmissions = asyncHandler(async (req, res, next) => {
  const quiz = await Quiz.findById(req.params.id);

  if (!quiz) {
    return next(new AppError('Quiz not found', 404));
  }

  const submissions = await Attempt.find({ quizId: req.params.id })
    .populate('userId', 'name email')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    totalSubmissions: submissions.length,
    quiz: { title: quiz.title },
    submissions,
  });
});
