import { Router } from 'express';
import {
    createInterviewController,
    updateInterviewController,
    getInterviewByIdController,
    getInterviewsByApplicationController,
    getInterviewsByEmployeeController
} from '../presentation/controllers/interviewController';

const router = Router();

router.post('/', createInterviewController);
router.get('/application/:applicationId', getInterviewsByApplicationController);
router.get('/employee/:employeeId', getInterviewsByEmployeeController);
router.get('/:id', getInterviewByIdController);
router.patch('/:id', updateInterviewController);

export default router;

