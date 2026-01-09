import { Router } from 'express';
import {
    createCompanyController,
    getAllCompaniesController,
    getCompanyByIdController,
    updateCompanyController,
    deleteCompanyController
} from '../presentation/controllers/companyController';

const router = Router();

// Obtener todas las empresas
router.get('/', getAllCompaniesController);

// Obtener empresa por ID
router.get('/:id', getCompanyByIdController);

// Crear nueva empresa
router.post('/', createCompanyController);

// Actualizar empresa
router.put('/:id', updateCompanyController);

// Eliminar empresa
router.delete('/:id', deleteCompanyController);

export default router;

