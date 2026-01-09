import { Router } from 'express';
import {
    getAllInterviewResultsController,
    getInterviewResultByIdController
} from '../presentation/controllers/interviewResultController';

const router = Router();

// Obtener todos los resultados de entrevista
router.get('/', getAllInterviewResultsController);

// Obtener resultado de entrevista por ID
router.get('/:id', getInterviewResultByIdController);

export default router;

