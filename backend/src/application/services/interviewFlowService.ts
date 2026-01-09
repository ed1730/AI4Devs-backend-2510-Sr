import { InterviewFlow } from '../../domain/models/InterviewFlow';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const createInterviewFlow = async (interviewFlowData: any) => {
    try {
        const interviewFlow = new InterviewFlow({
            description: interviewFlowData.description?.trim()
        });
        return await interviewFlow.save();
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al crear el flujo de entrevista:', error);
        throw new Error('Error al crear el flujo de entrevista');
    }
};

export const getAllInterviewFlows = async () => {
    try {
        const flows = await prisma.interviewFlow.findMany({
            include: {
                interviewSteps: {
                    include: {
                        interviewType: {
                            select: {
                                id: true,
                                name: true
                            }
                        }
                    },
                    orderBy: {
                        orderIndex: 'asc'
                    }
                },
                _count: {
                    select: {
                        positions: true
                    }
                }
            },
            orderBy: {
                id: 'desc'
            }
        });
        return flows;
    } catch (error) {
        console.error('Error al obtener todos los flujos de entrevista:', error);
        throw new Error('Error al recuperar los flujos de entrevista');
    }
};

export const getInterviewFlowById = async (id: number) => {
    try {
        const flow = await InterviewFlow.findOne(id);
        if (!flow) return null;
        
        const flowWithSteps = await prisma.interviewFlow.findUnique({
            where: { id },
            include: {
                interviewSteps: {
                    include: {
                        interviewType: true
                    },
                    orderBy: {
                        orderIndex: 'asc'
                    }
                }
            }
        });
        return flowWithSteps;
    } catch (error) {
        console.error('Error al buscar el flujo de entrevista:', error);
        throw new Error('Error al recuperar el flujo de entrevista');
    }
};

export const updateInterviewFlow = async (id: number, interviewFlowData: any) => {
    try {
        const existingFlow = await InterviewFlow.findOne(id);
        if (!existingFlow) {
            throw new Error('El flujo de entrevista no existe');
        }

        const interviewFlow = new InterviewFlow({ ...existingFlow, ...interviewFlowData, id });
        return await interviewFlow.save();
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al actualizar el flujo de entrevista:', error);
        throw new Error('Error al actualizar el flujo de entrevista');
    }
};

export const deleteInterviewFlow = async (id: number) => {
    try {
        const flow = await InterviewFlow.findOne(id);
        if (!flow) {
            throw new Error('El flujo de entrevista no existe');
        }

        // Verificar si está en uso
        const positions = await prisma.position.findMany({
            where: { interviewFlowId: id }
        });

        if (positions.length > 0) {
            throw new Error('No se puede eliminar un flujo de entrevista que está en uso en posiciones');
        }

        await prisma.interviewFlow.delete({
            where: { id }
        });

        return { message: 'Flujo de entrevista eliminado correctamente' };
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al eliminar el flujo de entrevista:', error);
        throw new Error('Error al eliminar el flujo de entrevista');
    }
};

