import { Router } from 'express';

import {
  submitAttempt,
  getMyAttempts,
  getAttemptById,
} from '../controllers/attempt.controller.js';
import { isLoggedIn, authorizeRoles } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(isLoggedIn);

router.post('/', authorizeRoles('USER'), submitAttempt);
router.get('/my-history', authorizeRoles('USER'), getMyAttempts);
router.get('/:id', getAttemptById);

export default router;
