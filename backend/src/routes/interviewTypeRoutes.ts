import { Router } from 'express';
import {
    createInterviewTypeController,
    getAllInterviewTypesController,
    getInterviewTypeByIdController,
    updateInterviewTypeController,
    deleteInterviewTypeController
} from '../presentation/controllers/interviewTypeController';

const router = Router();

router.get('/', getAllInterviewTypesController);
router.get('/:id', getInterviewTypeByIdController);
router.post('/', createInterviewTypeController);
router.put('/:id', updateInterviewTypeController);
router.delete('/:id', deleteInterviewTypeController);

export default router;

