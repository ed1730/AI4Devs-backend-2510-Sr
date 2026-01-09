import { Request, Response } from 'express';
import {
    createInterviewFlow,
    getAllInterviewFlows,
    getInterviewFlowById,
    updateInterviewFlow,
    deleteInterviewFlow
} from '../../application/services/interviewFlowService';

export const createInterviewFlowController = async (req: Request, res: Response) => {
    try {
        const interviewFlowData = req.body;
        const interviewFlow = await createInterviewFlow(interviewFlowData);
        res.status(201).json({ message: 'Interview flow created successfully', data: interviewFlow });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error creating interview flow' });
        }
    }
};

export const getAllInterviewFlowsController = async (req: Request, res: Response) => {
    try {
        const flows = await getAllInterviewFlows();
        res.status(200).json(flows);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ message: 'Error al obtener los flujos de entrevista' });
        }
    }
};

export const getInterviewFlowByIdController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const flow = await getInterviewFlowById(id);
        if (!flow) {
            return res.status(404).json({ error: 'Interview flow not found' });
        }
        res.json(flow);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
};

export const updateInterviewFlowController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const interviewFlowData = req.body;
        const interviewFlow = await updateInterviewFlow(id, interviewFlowData);
        res.status(200).json({ message: 'Interview flow updated successfully', data: interviewFlow });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error updating interview flow' });
        }
    }
};

export const deleteInterviewFlowController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const result = await deleteInterviewFlow(id);
        res.status(200).json(result);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error deleting interview flow' });
        }
    }
};

