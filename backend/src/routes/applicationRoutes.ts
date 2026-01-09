import { Router } from 'express';
import {
    getAllApplicationsController,
    getApplicationByIdController,
    advanceApplicationController,
    rejectApplicationController,
    acceptApplicationController,
    updateApplicationNotesController
} from '../presentation/controllers/applicationController';

const router = Router();

router.get('/', getAllApplicationsController);
router.get('/:id', getApplicationByIdController);
router.patch('/:id/advance', advanceApplicationController);
router.patch('/:id/reject', rejectApplicationController);
router.patch('/:id/accept', acceptApplicationController);
router.patch('/:id/notes', updateApplicationNotesController);

export default router;

