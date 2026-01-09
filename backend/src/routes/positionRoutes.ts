import { Router } from 'express';
import {
    getPositionsController,
    getAllPositionsController,
    getPositionByIdController,
    createPositionController,
    updatePositionController,
    deletePositionController,
    updatePositionStatusController,
    updatePositionVisibilityController,
    getPositionWithApplicationsController,
    getCandidatesByPositionController
} from '../presentation/controllers/positionController';

const router = Router();

// Obtener posiciones disponibles (públicas)
router.get('/available', getPositionsController);

// Obtener todas las posiciones (admin)
router.get('/', getAllPositionsController);

// Obtener candidatos por posición (debe ir antes de /:id para evitar conflictos)
router.get('/:id/candidates', getCandidatesByPositionController);

// Obtener posición por ID
router.get('/:id', getPositionByIdController);

// Obtener posición con aplicaciones
router.get('/:id/applications', getPositionWithApplicationsController);

// Crear nueva posición
router.post('/', createPositionController);

// Actualizar posición
router.put('/:id', updatePositionController);

// Actualizar estado de posición
router.patch('/:id/status', updatePositionStatusController);

// Actualizar visibilidad de posición
router.patch('/:id/visibility', updatePositionVisibilityController);

// Eliminar posición
router.delete('/:id', deletePositionController);

export default router;

