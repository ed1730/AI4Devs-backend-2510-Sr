import { Request, Response } from 'express';
import {
    createInterview,
    updateInterview,
    getInterviewById,
    getInterviewsByApplication,
    getInterviewsByEmployee
} from '../../application/services/interviewService';

export const createInterviewController = async (req: Request, res: Response) => {
    try {
        const interviewData = req.body;
        const interview = await createInterview(interviewData);
        res.status(201).json({ message: 'Interview created successfully', data: interview });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error creating interview' });
        }
    }
};

export const updateInterviewController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const interviewData = req.body;
        const interview = await updateInterview(id, interviewData);
        res.status(200).json({ message: 'Interview updated successfully', data: interview });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error updating interview' });
        }
    }
};

export const getInterviewByIdController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const interview = await getInterviewById(id);
        res.status(200).json(interview);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
};

export const getInterviewsByApplicationController = async (req: Request, res: Response) => {
    try {
        const applicationId = parseInt(req.params.applicationId);
        if (isNaN(applicationId)) {
            return res.status(400).json({ error: 'Invalid application ID format' });
        }
        const interviews = await getInterviewsByApplication(applicationId);
        res.status(200).json(interviews);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ message: 'Error al obtener las entrevistas' });
        }
    }
};

export const getInterviewsByEmployeeController = async (req: Request, res: Response) => {
    try {
        const employeeId = parseInt(req.params.employeeId);
        if (isNaN(employeeId)) {
            return res.status(400).json({ error: 'Invalid employee ID format' });
        }
        const filters = req.query;
        const interviews = await getInterviewsByEmployee(employeeId, filters);
        res.status(200).json(interviews);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ message: 'Error al obtener las entrevistas' });
        }
    }
};

