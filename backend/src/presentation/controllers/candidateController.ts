import { Request, Response } from 'express';
import { addCandidate, findCandidateById, updateCandidateStage } from '../../application/services/candidateService';

export const addCandidateController = async (req: Request, res: Response) => {
    try {
        const candidateData = req.body;
        const candidate = await addCandidate(candidateData);
        res.status(201).json({ message: 'Candidate added successfully', data: candidate });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Unknown error' });
        }
    }
};

export const getCandidateById = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const candidate = await findCandidateById(id);
        if (!candidate) {
            return res.status(404).json({ error: 'Candidate not found' });
        }
        res.json(candidate);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const updateCandidateStageController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ message: 'ID de candidato inválido' });
        }

        const { positionId, resultId, employeeId, score } = req.body;

        // Validar campos requeridos
        if (!positionId || typeof positionId !== 'number') {
            return res.status(400).json({ message: 'positionId es requerido y debe ser un número' });
        }

        if (!resultId || typeof resultId !== 'number') {
            return res.status(400).json({ message: 'resultId es requerido y debe ser un número' });
        }

        const result = await updateCandidateStage(
            id,
            positionId,
            resultId,
            employeeId,
            score
        );

        res.status(200).json({
            message: 'Estado del candidato actualizado correctamente',
            data: result
        });
    } catch (error: unknown) {
        if (error instanceof Error) {
            // Manejar errores específicos
            if (error.message.includes('no existe')) {
                return res.status(404).json({ message: error.message });
            }
            if (error.message.includes('debe ser') || error.message.includes('requerido')) {
                return res.status(400).json({ message: error.message });
            }
            console.error('Error en updateCandidateStageController:', error);
            return res.status(400).json({ message: error.message });
        }
        console.error('Error desconocido en updateCandidateStageController:', error);
        res.status(500).json({ message: 'Error del servidor' });
    }
};

export { addCandidate };