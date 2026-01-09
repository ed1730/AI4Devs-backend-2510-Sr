import { Request, Response } from 'express';
import {
    getAllInterviewResults,
    getInterviewResultById
} from '../../application/services/interviewResultService';

export const getAllInterviewResultsController = async (req: Request, res: Response) => {
    try {
        const results = await getAllInterviewResults();
        res.status(200).json(results);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ message: 'Error al obtener los resultados de entrevista' });
        }
    }
};

export const getInterviewResultByIdController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const result = await getInterviewResultById(id);
        res.status(200).json(result);
    } catch (error: unknown) {
        if (error instanceof Error) {
            if (error.message === 'El resultado de entrevista no existe') {
                return res.status(404).json({ message: error.message });
            }
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
};

