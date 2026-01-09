import { Request, Response } from 'express';
import {
    createInterviewStep,
    getInterviewStepsByFlow,
    getInterviewStepById,
    updateInterviewStep,
    deleteInterviewStep,
    reorderInterviewSteps
} from '../../application/services/interviewStepService';

export const createInterviewStepController = async (req: Request, res: Response) => {
    try {
        const interviewStepData = req.body;
        const interviewStep = await createInterviewStep(interviewStepData);
        res.status(201).json({ message: 'Interview step created successfully', data: interviewStep });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error creating interview step' });
        }
    }
};

export const getInterviewStepsByFlowController = async (req: Request, res: Response) => {
    try {
        const flowId = parseInt(req.params.flowId);
        if (isNaN(flowId)) {
            return res.status(400).json({ error: 'Invalid flow ID format' });
        }
        const steps = await getInterviewStepsByFlow(flowId);
        res.status(200).json(steps);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ message: 'Error al obtener los pasos del flujo' });
        }
    }
};

export const getInterviewStepByIdController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const step = await getInterviewStepById(id);
        if (!step) {
            return res.status(404).json({ error: 'Interview step not found' });
        }
        res.json(step);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
};

export const updateInterviewStepController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const interviewStepData = req.body;
        const interviewStep = await updateInterviewStep(id, interviewStepData);
        res.status(200).json({ message: 'Interview step updated successfully', data: interviewStep });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error updating interview step' });
        }
    }
};

export const deleteInterviewStepController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const result = await deleteInterviewStep(id);
        res.status(200).json(result);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error deleting interview step' });
        }
    }
};

export const reorderInterviewStepsController = async (req: Request, res: Response) => {
    try {
        const flowId = parseInt(req.params.flowId);
        if (isNaN(flowId)) {
            return res.status(400).json({ error: 'Invalid flow ID format' });
        }
        const { stepIds } = req.body;
        if (!Array.isArray(stepIds)) {
            return res.status(400).json({ error: 'stepIds must be an array' });
        }
        const result = await reorderInterviewSteps(flowId, stepIds);
        res.status(200).json(result);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error reordering interview steps' });
        }
    }
};

