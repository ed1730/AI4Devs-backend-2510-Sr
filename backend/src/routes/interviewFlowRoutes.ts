import { Router } from 'express';
import {
    createInterviewFlowController,
    getAllInterviewFlowsController,
    getInterviewFlowByIdController,
    updateInterviewFlowController,
    deleteInterviewFlowController
} from '../presentation/controllers/interviewFlowController';

const router = Router();

router.get('/', getAllInterviewFlowsController);
router.get('/:id', getInterviewFlowByIdController);
router.post('/', createInterviewFlowController);
router.put('/:id', updateInterviewFlowController);
router.delete('/:id', deleteInterviewFlowController);

export default router;

