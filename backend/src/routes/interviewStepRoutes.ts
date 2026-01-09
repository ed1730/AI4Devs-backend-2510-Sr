import { Router } from 'express';
import {
    createInterviewStepController,
    getInterviewStepsByFlowController,
    getInterviewStepByIdController,
    updateInterviewStepController,
    deleteInterviewStepController,
    reorderInterviewStepsController
} from '../presentation/controllers/interviewStepController';

const router = Router();

router.get('/flow/:flowId', getInterviewStepsByFlowController);
router.get('/:id', getInterviewStepByIdController);
router.post('/', createInterviewStepController);
router.put('/:id', updateInterviewStepController);
router.delete('/:id', deleteInterviewStepController);
router.post('/reorder/:flowId', reorderInterviewStepsController);

export default router;

