import { Router } from 'express';
import {
    createEmployeeController,
    getAllEmployeesController,
    getEmployeesByCompanyController,
    getEmployeeByIdController,
    updateEmployeeController,
    deleteEmployeeController,
    activateEmployeeController
} from '../presentation/controllers/employeeController';

const router = Router();

// Obtener todos los empleados
router.get('/', getAllEmployeesController);

// Obtener empleados por empresa
router.get('/company/:companyId', getEmployeesByCompanyController);

// Obtener empleado por ID
router.get('/:id', getEmployeeByIdController);

// Crear nuevo empleado
router.post('/', createEmployeeController);

// Actualizar empleado
router.put('/:id', updateEmployeeController);

// Desactivar empleado (soft delete)
router.delete('/:id', deleteEmployeeController);

// Activar empleado
router.patch('/:id/activate', activateEmployeeController);

export default router;

