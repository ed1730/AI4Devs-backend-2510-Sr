import { Request, Response } from 'express';
import {
    createEmployee,
    getAllEmployees,
    getEmployeesByCompany,
    getEmployeeById,
    updateEmployee,
    deleteEmployee,
    activateEmployee
} from '../../application/services/employeeService';

export const createEmployeeController = async (req: Request, res: Response) => {
    try {
        const employeeData = req.body;
        const employee = await createEmployee(employeeData);
        res.status(201).json({ message: 'Employee created successfully', data: employee });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error creating employee' });
        }
    }
};

export const getAllEmployeesController = async (req: Request, res: Response) => {
    try {
        const employees = await getAllEmployees();
        res.status(200).json(employees);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ message: 'Error al obtener los empleados' });
        }
    }
};

export const getEmployeesByCompanyController = async (req: Request, res: Response) => {
    try {
        const companyId = parseInt(req.params.companyId);
        if (isNaN(companyId)) {
            return res.status(400).json({ error: 'Invalid company ID format' });
        }
        const employees = await getEmployeesByCompany(companyId);
        res.status(200).json(employees);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ message: 'Error al obtener los empleados' });
        }
    }
};

export const getEmployeeByIdController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const employee = await getEmployeeById(id);
        if (!employee) {
            return res.status(404).json({ error: 'Employee not found' });
        }
        res.json(employee);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
};

export const updateEmployeeController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const employeeData = req.body;
        const employee = await updateEmployee(id, employeeData);
        res.status(200).json({ message: 'Employee updated successfully', data: employee });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error updating employee' });
        }
    }
};

export const deleteEmployeeController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const employee = await deleteEmployee(id);
        res.status(200).json({ message: 'Employee deactivated successfully', data: employee });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error deactivating employee' });
        }
    }
};

export const activateEmployeeController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const employee = await activateEmployee(id);
        res.status(200).json({ message: 'Employee activated successfully', data: employee });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(400).json({ message: 'Error activating employee' });
        }
    }
};

