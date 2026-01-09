import { Request, Response } from 'express';
import {
    createInterviewType,
    getAllInterviewTypes,
    getInterviewTypeById,
    updateInterviewType,
    deleteInterviewType
} from '../../application/services/interviewTypeService';

export const createInterviewTypeController = async (req: Request, res: Response) => {
    try {
        const interviewTypeData = req.body;
        const interviewType = await createInterviewType(interviewTypeData);
        res.status(201).json({ message: 'Interview type created successfully', data: interviewType });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error creating interview type' });
        }
    }
};

export const getAllInterviewTypesController = async (req: Request, res: Response) => {
    try {
        const interviewTypes = await getAllInterviewTypes();
        res.status(200).json(interviewTypes);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ message: 'Error al obtener los tipos de entrevista' });
        }
    }
};

export const getInterviewTypeByIdController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const interviewType = await getInterviewTypeById(id);
        if (!interviewType) {
            return res.status(404).json({ error: 'Interview type not found' });
        }
        res.json(interviewType);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
};

export const updateInterviewTypeController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const interviewTypeData = req.body;
        const interviewType = await updateInterviewType(id, interviewTypeData);
        res.status(200).json({ message: 'Interview type updated successfully', data: interviewType });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error updating interview type' });
        }
    }
};

export const deleteInterviewTypeController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const result = await deleteInterviewType(id);
        res.status(200).json(result);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error deleting interview type' });
        }
    }
};

