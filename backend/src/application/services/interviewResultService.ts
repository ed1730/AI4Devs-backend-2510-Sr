import { InterviewResult } from '../../domain/models/InterviewResult';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getAllInterviewResults = async () => {
    try {
        const results = await prisma.interviewResult.findMany({
            orderBy: {
                id: 'asc'
            }
        });

        return results;
    } catch (error) {
        console.error('Error al obtener los resultados de entrevista:', error);
        throw new Error('Error al recuperar los resultados de entrevista');
    }
};

export const getInterviewResultById = async (id: number) => {
    try {
        const result = await InterviewResult.findOne(id);
        if (!result) {
            throw new Error('El resultado de entrevista no existe');
        }
        return result;
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al buscar el resultado de entrevista:', error);
        throw new Error('Error al recuperar el resultado de entrevista');
    }
};

