import asyncHandler from '../middlewares/asyncHandler.middleware.js';
import AppError from '../utils/AppError.js';
import Attempt from '../models/Attempt.model.js';
import Quiz from '../models/Quiz.model.js';
import Question from '../models/Question.model.js';

/**
 * @SUBMIT_ATTEMPT
 * @ROUTE @POST /api/v1/attempts
 * @ACCESS Private (USER only)
 *
 * Body: { quizId, answers: [{ questionId, selectedOption }], timedOut?: boolean }
 * selectedOption is -1 if the user didn't answer before timer ran out
 */
export const submitAttempt = asyncHandler(async (req, res, next) => {
  const { quizId, answers, timedOut } = req.body;

  if (!quizId || !answers || !Array.isArray(answers)) {
    return next(new AppError('quizId and answers array are required', 400));
  }

  const quiz = await Quiz.findById(quizId);

  if (!quiz) {
    return next(new AppError('Quiz not found', 404));
  }

  if (!quiz.isActive) {
    return next(new AppError('This quiz is no longer active', 400));
  }

  // Check if user already attempted this quiz
  const existingAttempt = await Attempt.findOne({
    userId: req.user.id,
    quizId,
  });

  if (existingAttempt) {
    return next(
      new AppError('You have already attempted this quiz', 409)
    );
  }

  // Fetch all questions for this quiz
  const questions = await Question.find({ quizId });

  if (questions.length === 0) {
    return next(new AppError('This quiz has no questions', 400));
  }

  // Build a map for quick lookup: questionId -> correctOption
  const questionMap = new Map(
    questions.map((q) => [q._id.toString(), q.correctOption])
  );

  // Calculate score
  let score = 0;

  const processedAnswers = answers.map((ans) => {
    const correctOption = questionMap.get(ans.questionId?.toString());

    // Only count as correct if user actually answered (-1 means skipped)
    if (
      correctOption !== undefined &&
      ans.selectedOption !== -1 &&
      ans.selectedOption === correctOption
    ) {
      score++;
    }

    return {
      questionId: ans.questionId,
      selectedOption: ans.selectedOption ?? -1,
    };
  });

  const attempt = await Attempt.create({
    userId: req.user.id,
    quizId,
    answers: processedAnswers,
    score,
    totalQuestions: questions.length,
    timedOut: timedOut || false,
  });

  res.status(201).json({
    success: true,
    message: timedOut
      ? 'Time ran out! Your answers were auto-submitted.'
      : 'Quiz submitted successfully',
    result: {
      score,
      totalQuestions: questions.length,
      percentage: Math.round((score / questions.length) * 100),
      timedOut: attempt.timedOut,
    },
  });
});

/**
 * @GET_MY_ATTEMPTS
 * @ROUTE @GET /api/v1/attempts/my-history
 * @ACCESS Private (USER only)
 */
export const getMyAttempts = asyncHandler(async (req, res, _next) => {
  const attempts = await Attempt.find({ userId: req.user.id })
    .populate('quizId', 'title description timeLimitMinutes')
    .sort({ createdAt: -1 });

  const history = attempts.map((attempt) => ({
    _id: attempt._id,
    quiz: attempt.quizId,
    score: attempt.score,
    totalQuestions: attempt.totalQuestions,
    percentage: Math.round((attempt.score / attempt.totalQuestions) * 100),
    timedOut: attempt.timedOut,
    attemptedAt: attempt.createdAt,
  }));

  res.status(200).json({
    success: true,
    totalAttempts: history.length,
    history,
  });
});

/**
 * @GET_ATTEMPT_DETAIL
 * @ROUTE @GET /api/v1/attempts/:id
 * @ACCESS Private
 * Users can only see their own attempts; admins can see any
 */
export const getAttemptById = asyncHandler(async (req, res, next) => {
  const attempt = await Attempt.findById(req.params.id)
    .populate('quizId', 'title description timeLimitMinutes')
    .populate('userId', 'name email')
    .populate('answers.questionId', 'questionText options correctOption');

  if (!attempt) {
    return next(new AppError('Attempt not found', 404));
  }

  // Users can only see their own attempts
  if (
    req.user.role !== 'ADMIN' &&
    attempt.userId._id.toString() !== req.user.id
  ) {
    return next(
      new AppError('You do not have permission to view this attempt', 403)
    );
  }

  res.status(200).json({
    success: true,
    attempt,
  });
});
