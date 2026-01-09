import { Company } from '../../domain/models/Company';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const createCompany = async (companyData: any) => {
    try {
        // Validar que el nombre no esté vacío
        if (!companyData.name || typeof companyData.name !== 'string' || companyData.name.trim().length === 0) {
            throw new Error('El nombre de la empresa es requerido');
        }

        // Validar que el nombre sea único
        const existingCompany = await prisma.company.findUnique({
            where: { name: companyData.name.trim() }
        });

        if (existingCompany) {
            throw new Error('Ya existe una empresa con ese nombre');
        }

        const company = new Company({ name: companyData.name.trim() });
        return await company.save();
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        if (error.code === 'P2002') {
            throw new Error('Ya existe una empresa con ese nombre');
        }
        console.error('Error al crear la empresa:', error);
        throw new Error('Error al crear la empresa');
    }
};

export const getAllCompanies = async () => {
    try {
        const companies = await prisma.company.findMany({
            orderBy: {
                name: 'asc'
            },
            include: {
                _count: {
                    select: {
                        positions: true,
                        employees: true
                    }
                }
            }
        });
        return companies;
    } catch (error) {
        console.error('Error al obtener todas las empresas:', error);
        throw new Error('Error al recuperar las empresas');
    }
};

export const getCompanyById = async (id: number) => {
    try {
        const company = await Company.findOne(id);
        return company;
    } catch (error) {
        console.error('Error al buscar la empresa:', error);
        throw new Error('Error al recuperar la empresa');
    }
};

export const updateCompany = async (id: number, companyData: any) => {
    try {
        const existingCompany = await Company.findOne(id);
        if (!existingCompany) {
            throw new Error('La empresa no existe');
        }

        // Validar nombre si se proporciona
        if (companyData.name !== undefined) {
            if (!companyData.name || typeof companyData.name !== 'string' || companyData.name.trim().length === 0) {
                throw new Error('El nombre de la empresa no puede estar vacío');
            }

            // Validar que el nombre sea único (excepto para la empresa actual)
            const existingCompanyWithName = await prisma.company.findUnique({
                where: { name: companyData.name.trim() }
            });

            if (existingCompanyWithName && existingCompanyWithName.id !== id) {
                throw new Error('Ya existe otra empresa con ese nombre');
            }
        }

        const company = new Company({ ...existingCompany, ...companyData, id });
        return await company.save();
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        if (error.code === 'P2002') {
            throw new Error('Ya existe una empresa con ese nombre');
        }
        console.error('Error al actualizar la empresa:', error);
        throw new Error('Error al actualizar la empresa');
    }
};

export const deleteCompany = async (id: number) => {
    try {
        const company = await Company.findOne(id);
        if (!company) {
            throw new Error('La empresa no existe');
        }

        // Verificar si tiene posiciones activas
        const positions = await prisma.position.findMany({
            where: { companyId: id }
        });

        if (positions.length > 0) {
            throw new Error('No se puede eliminar una empresa con posiciones asociadas');
        }

        await prisma.company.delete({
            where: { id }
        });

        return { message: 'Empresa eliminada correctamente' };
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al eliminar la empresa:', error);
        throw new Error('Error al eliminar la empresa');
    }
};

