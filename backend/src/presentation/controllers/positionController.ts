import { Request, Response } from 'express';
import {
    getAvailablePositions,
    getAllPositions,
    getPositionById,
    createPosition,
    updatePosition,
    deletePosition,
    updatePositionStatus,
    updatePositionVisibility,
    getPositionWithApplications,
    getCandidatesByPosition
} from '../../application/services/positionService';

export const getPositionsController = async (req: Request, res: Response) => {
    try {
        const positions = await getAvailablePositions();
        res.status(200).json(positions);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ message: 'Error al obtener las posiciones' });
        }
    }
};

export const getAllPositionsController = async (req: Request, res: Response) => {
    try {
        const positions = await getAllPositions();
        res.status(200).json(positions);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ message: 'Error al obtener las posiciones' });
        }
    }
};

export const getPositionByIdController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const position = await getPositionById(id);
        if (!position) {
            return res.status(404).json({ error: 'Position not found' });
        }
        res.json(position);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
};

export const createPositionController = async (req: Request, res: Response) => {
    try {
        const positionData = req.body;
        const position = await createPosition(positionData);
        res.status(201).json({ message: 'Position created successfully', data: position });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error creating position' });
        }
    }
};

export const updatePositionController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const positionData = req.body;
        const position = await updatePosition(id, positionData);
        res.status(200).json({ message: 'Position updated successfully', data: position });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error updating position' });
        }
    }
};

export const deletePositionController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const result = await deletePosition(id);
        res.status(200).json(result);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error deleting position' });
        }
    }
};

export const updatePositionStatusController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const { status } = req.body;
        if (!status) {
            return res.status(400).json({ error: 'Status is required' });
        }
        const position = await updatePositionStatus(id, status);
        res.status(200).json({ message: 'Position status updated successfully', data: position });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error updating position status' });
        }
    }
};

export const updatePositionVisibilityController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const { isVisible } = req.body;
        if (typeof isVisible !== 'boolean') {
            return res.status(400).json({ error: 'isVisible must be a boolean' });
        }
        const position = await updatePositionVisibility(id, isVisible);
        res.status(200).json({ message: 'Position visibility updated successfully', data: position });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error updating position visibility' });
        }
    }
};

export const getPositionWithApplicationsController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const position = await getPositionWithApplications(id);
        res.status(200).json(position);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
};

export const getCandidatesByPositionController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const candidates = await getCandidatesByPosition(id);
        // Retornar directamente el array para ser consistente con otros endpoints
        res.status(200).json(candidates);
    } catch (error: unknown) {
        if (error instanceof Error) {
            if (error.message === 'La posición especificada no existe') {
                return res.status(404).json({ message: error.message });
            }
            console.error('Error en getCandidatesByPositionController:', error);
            res.status(400).json({ message: error.message });
        } else {
            console.error('Error desconocido en getCandidatesByPositionController:', error);
            res.status(500).json({ message: 'Error al obtener los candidatos' });
        }
    }
};

