import { Request, Response } from 'express';
import {
    getAllApplications,
    getApplicationById,
    advanceApplication,
    rejectApplication,
    acceptApplication,
    updateApplicationNotes
} from '../../application/services/applicationService';

export const getAllApplicationsController = async (req: Request, res: Response) => {
    try {
        const filters = req.query;
        const applications = await getAllApplications(filters);
        res.status(200).json(applications);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ message: 'Error al obtener las aplicaciones' });
        }
    }
};

export const getApplicationByIdController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const application = await getApplicationById(id);
        res.status(200).json(application);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
};

export const advanceApplicationController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const application = await advanceApplication(id);
        res.status(200).json({ message: 'Application advanced successfully', data: application });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error advancing application' });
        }
    }
};

export const rejectApplicationController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const { notes } = req.body;
        const application = await rejectApplication(id, notes);
        res.status(200).json({ message: 'Application rejected successfully', data: application });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error rejecting application' });
        }
    }
};

export const acceptApplicationController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const application = await acceptApplication(id);
        res.status(200).json({ message: 'Application accepted successfully', data: application });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error accepting application' });
        }
    }
};

export const updateApplicationNotesController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const { notes } = req.body;
        const application = await updateApplicationNotes(id, notes);
        res.status(200).json({ message: 'Application notes updated successfully', data: application });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error updating application notes' });
        }
    }
};

