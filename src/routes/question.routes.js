import { Router } from 'express';

import {
  addQuestion,
  getQuestionsByQuiz,
  updateQuestion,
  deleteQuestion,
} from '../controllers/question.controller.js';
import { isLoggedIn, authorizeRoles } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(isLoggedIn);

router
  .route('/')
  .get(authorizeRoles('ADMIN'), getQuestionsByQuiz)
  .post(authorizeRoles('ADMIN'), addQuestion);

router
  .route('/:id')
  .put(authorizeRoles('ADMIN'), updateQuestion)
  .delete(authorizeRoles('ADMIN'), deleteQuestion);

export default router;
