import { InterviewType } from '../../domain/models/InterviewType';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const createInterviewType = async (interviewTypeData: any) => {
    try {
        if (!interviewTypeData.name || typeof interviewTypeData.name !== 'string' || interviewTypeData.name.trim().length === 0) {
            throw new Error('El nombre del tipo de entrevista es requerido');
        }

        const interviewType = new InterviewType({
            name: interviewTypeData.name.trim(),
            description: interviewTypeData.description?.trim()
        });
        return await interviewType.save();
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al crear el tipo de entrevista:', error);
        throw new Error('Error al crear el tipo de entrevista');
    }
};

export const getAllInterviewTypes = async () => {
    try {
        const interviewTypes = await prisma.interviewType.findMany({
            include: {
                _count: {
                    select: {
                        interviewSteps: true
                    }
                }
            },
            orderBy: {
                name: 'asc'
            }
        });
        return interviewTypes;
    } catch (error) {
        console.error('Error al obtener todos los tipos de entrevista:', error);
        throw new Error('Error al recuperar los tipos de entrevista');
    }
};

export const getInterviewTypeById = async (id: number) => {
    try {
        const interviewType = await InterviewType.findOne(id);
        return interviewType;
    } catch (error) {
        console.error('Error al buscar el tipo de entrevista:', error);
        throw new Error('Error al recuperar el tipo de entrevista');
    }
};

export const updateInterviewType = async (id: number, interviewTypeData: any) => {
    try {
        const existingInterviewType = await InterviewType.findOne(id);
        if (!existingInterviewType) {
            throw new Error('El tipo de entrevista no existe');
        }

        const interviewType = new InterviewType({ ...existingInterviewType, ...interviewTypeData, id });
        return await interviewType.save();
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al actualizar el tipo de entrevista:', error);
        throw new Error('Error al actualizar el tipo de entrevista');
    }
};

export const deleteInterviewType = async (id: number) => {
    try {
        const interviewType = await InterviewType.findOne(id);
        if (!interviewType) {
            throw new Error('El tipo de entrevista no existe');
        }

        // Verificar si está en uso
        const steps = await prisma.interviewStep.findMany({
            where: { interviewTypeId: id }
        });

        if (steps.length > 0) {
            throw new Error('No se puede eliminar un tipo de entrevista que está en uso en pasos de entrevista');
        }

        await prisma.interviewType.delete({
            where: { id }
        });

        return { message: 'Tipo de entrevista eliminado correctamente' };
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al eliminar el tipo de entrevista:', error);
        throw new Error('Error al eliminar el tipo de entrevista');
    }
};

