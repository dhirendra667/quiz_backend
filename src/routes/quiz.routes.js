import { Router } from 'express';

import {
  createQuiz,
  getAllQuizzes,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  toggleQuizStatus,
  getQuizSubmissions,
} from '../controllers/quiz.controller.js';
import { isLoggedIn, authorizeRoles } from '../middlewares/auth.middleware.js';

const router = Router();

// All quiz routes require login
router.use(isLoggedIn);

router
  .route('/')
  .get(getAllQuizzes)
  .post(authorizeRoles('ADMIN'), createQuiz);

router
  .route('/:id')
  .get(getQuizById)
  .put(authorizeRoles('ADMIN'), updateQuiz)
  .delete(authorizeRoles('ADMIN'), deleteQuiz);

router.patch('/:id/toggle', isLoggedIn, authorizeRoles('ADMIN'), toggleQuizStatus);

router.get('/:id/submissions', authorizeRoles('ADMIN'), getQuizSubmissions);

export default router;
