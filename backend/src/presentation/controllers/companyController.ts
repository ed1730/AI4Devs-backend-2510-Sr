import { Request, Response } from 'express';
import {
    createCompany,
    getAllCompanies,
    getCompanyById,
    updateCompany,
    deleteCompany
} from '../../application/services/companyService';

export const createCompanyController = async (req: Request, res: Response) => {
    try {
        const companyData = req.body;
        const company = await createCompany(companyData);
        res.status(201).json({ message: 'Company created successfully', data: company });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error creating company' });
        }
    }
};

export const getAllCompaniesController = async (req: Request, res: Response) => {
    try {
        const companies = await getAllCompanies();
        res.status(200).json(companies);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ message: 'Error al obtener las empresas' });
        }
    }
};

export const getCompanyByIdController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const company = await getCompanyById(id);
        if (!company) {
            return res.status(404).json({ error: 'Company not found' });
        }
        res.json(company);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
};

export const updateCompanyController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const companyData = req.body;
        const company = await updateCompany(id, companyData);
        res.status(200).json({ message: 'Company updated successfully', data: company });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error updating company' });
        }
    }
};

export const deleteCompanyController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const result = await deleteCompany(id);
        res.status(200).json(result);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error deleting company' });
        }
    }
};

