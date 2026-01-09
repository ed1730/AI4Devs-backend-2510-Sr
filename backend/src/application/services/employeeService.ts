import { Employee } from '../../domain/models/Employee';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const createEmployee = async (employeeData: any) => {
    try {
        // Validar campos requeridos
        if (!employeeData.companyId || typeof employeeData.companyId !== 'number') {
            throw new Error('companyId es requerido y debe ser un número');
        }
        if (!employeeData.name || typeof employeeData.name !== 'string' || employeeData.name.trim().length === 0) {
            throw new Error('El nombre del empleado es requerido');
        }
        if (!employeeData.email || typeof employeeData.email !== 'string' || employeeData.email.trim().length === 0) {
            throw new Error('El email del empleado es requerido');
        }
        if (!employeeData.role || typeof employeeData.role !== 'string' || employeeData.role.trim().length === 0) {
            throw new Error('El rol del empleado es requerido');
        }

        // Validar que la empresa exista
        const company = await prisma.company.findUnique({
            where: { id: employeeData.companyId }
        });
        if (!company) {
            throw new Error('La empresa especificada no existe');
        }

        // Validar que el email sea único
        const existingEmployee = await prisma.employee.findUnique({
            where: { email: employeeData.email.trim() }
        });
        if (existingEmployee) {
            throw new Error('Ya existe un empleado con ese email');
        }

        const employee = new Employee({
            companyId: employeeData.companyId,
            name: employeeData.name.trim(),
            email: employeeData.email.trim(),
            role: employeeData.role.trim(),
            isActive: employeeData.isActive !== undefined ? employeeData.isActive : true
        });
        return await employee.save();
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        if (error.code === 'P2002') {
            throw new Error('Ya existe un empleado con ese email');
        }
        console.error('Error al crear el empleado:', error);
        throw new Error('Error al crear el empleado');
    }
};

export const getAllEmployees = async () => {
    try {
        const employees = await prisma.employee.findMany({
            include: {
                company: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            },
            orderBy: {
                name: 'asc'
            }
        });
        return employees;
    } catch (error) {
        console.error('Error al obtener todos los empleados:', error);
        throw new Error('Error al recuperar los empleados');
    }
};

export const getEmployeesByCompany = async (companyId: number) => {
    try {
        const employees = await prisma.employee.findMany({
            where: { companyId },
            include: {
                company: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            },
            orderBy: {
                name: 'asc'
            }
        });
        return employees;
    } catch (error) {
        console.error('Error al obtener empleados por empresa:', error);
        throw new Error('Error al recuperar los empleados');
    }
};

export const getEmployeeById = async (id: number) => {
    try {
        const employee = await Employee.findOne(id);
        return employee;
    } catch (error) {
        console.error('Error al buscar el empleado:', error);
        throw new Error('Error al recuperar el empleado');
    }
};

export const updateEmployee = async (id: number, employeeData: any) => {
    try {
        const existingEmployee = await Employee.findOne(id);
        if (!existingEmployee) {
            throw new Error('El empleado no existe');
        }

        // Validar empresa si se proporciona
        if (employeeData.companyId !== undefined) {
            const company = await prisma.company.findUnique({
                where: { id: employeeData.companyId }
            });
            if (!company) {
                throw new Error('La empresa especificada no existe');
            }
        }

        // Validar email único si se proporciona
        if (employeeData.email !== undefined) {
            const existingEmployeeWithEmail = await prisma.employee.findUnique({
                where: { email: employeeData.email.trim() }
            });
            if (existingEmployeeWithEmail && existingEmployeeWithEmail.id !== id) {
                throw new Error('Ya existe otro empleado con ese email');
            }
        }

        const employee = new Employee({ ...existingEmployee, ...employeeData, id });
        return await employee.save();
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        if (error.code === 'P2002') {
            throw new Error('Ya existe un empleado con ese email');
        }
        console.error('Error al actualizar el empleado:', error);
        throw new Error('Error al actualizar el empleado');
    }
};

export const deleteEmployee = async (id: number) => {
    try {
        const employee = await Employee.findOne(id);
        if (!employee) {
            throw new Error('El empleado no existe');
        }

        // Soft delete: establecer isActive a false
        const updatedEmployee = new Employee({ ...employee, isActive: false, id });
        return await updatedEmployee.save();
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al desactivar el empleado:', error);
        throw new Error('Error al desactivar el empleado');
    }
};

export const activateEmployee = async (id: number) => {
    try {
        const employee = await Employee.findOne(id);
        if (!employee) {
            throw new Error('El empleado no existe');
        }

        const updatedEmployee = new Employee({ ...employee, isActive: true, id });
        return await updatedEmployee.save();
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al activar el empleado:', error);
        throw new Error('Error al activar el empleado');
    }
};

