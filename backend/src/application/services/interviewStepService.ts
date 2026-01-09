import { InterviewStep } from '../../domain/models/InterviewStep';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const createInterviewStep = async (interviewStepData: any) => {
    try {
        if (!interviewStepData.interviewFlowId || typeof interviewStepData.interviewFlowId !== 'number') {
            throw new Error('interviewFlowId es requerido');
        }
        if (!interviewStepData.interviewTypeId || typeof interviewStepData.interviewTypeId !== 'number') {
            throw new Error('interviewTypeId es requerido');
        }
        if (!interviewStepData.name || typeof interviewStepData.name !== 'string' || interviewStepData.name.trim().length === 0) {
            throw new Error('El nombre del paso es requerido');
        }
        if (interviewStepData.orderIndex === undefined || typeof interviewStepData.orderIndex !== 'number') {
            throw new Error('orderIndex es requerido');
        }

        // Validar que el flujo exista
        const flow = await prisma.interviewFlow.findUnique({
            where: { id: interviewStepData.interviewFlowId }
        });
        if (!flow) {
            throw new Error('El flujo de entrevista especificado no existe');
        }

        // Validar que el tipo exista
        const type = await prisma.interviewType.findUnique({
            where: { id: interviewStepData.interviewTypeId }
        });
        if (!type) {
            throw new Error('El tipo de entrevista especificado no existe');
        }

        // Validar que el orderIndex sea único dentro del flujo
        const existingStep = await prisma.interviewStep.findFirst({
            where: {
                interviewFlowId: interviewStepData.interviewFlowId,
                orderIndex: interviewStepData.orderIndex
            }
        });
        if (existingStep) {
            throw new Error('Ya existe un paso con ese orderIndex en este flujo');
        }

        const interviewStep = new InterviewStep({
            interviewFlowId: interviewStepData.interviewFlowId,
            interviewTypeId: interviewStepData.interviewTypeId,
            name: interviewStepData.name.trim(),
            orderIndex: interviewStepData.orderIndex
        });
        return await interviewStep.save();
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al crear el paso de entrevista:', error);
        throw new Error('Error al crear el paso de entrevista');
    }
};

export const getInterviewStepsByFlow = async (flowId: number) => {
    try {
        const steps = await prisma.interviewStep.findMany({
            where: { interviewFlowId: flowId },
            include: {
                interviewType: true
            },
            orderBy: {
                orderIndex: 'asc'
            }
        });
        return steps;
    } catch (error) {
        console.error('Error al obtener los pasos del flujo:', error);
        throw new Error('Error al recuperar los pasos del flujo');
    }
};

export const getInterviewStepById = async (id: number) => {
    try {
        const step = await InterviewStep.findOne(id);
        return step;
    } catch (error) {
        console.error('Error al buscar el paso de entrevista:', error);
        throw new Error('Error al recuperar el paso de entrevista');
    }
};

export const updateInterviewStep = async (id: number, interviewStepData: any) => {
    try {
        const existingStep = await InterviewStep.findOne(id);
        if (!existingStep) {
            throw new Error('El paso de entrevista no existe');
        }

        // Validar orderIndex único si se cambia
        if (interviewStepData.orderIndex !== undefined && interviewStepData.orderIndex !== existingStep.orderIndex) {
            const existingStepWithOrder = await prisma.interviewStep.findFirst({
                where: {
                    interviewFlowId: interviewStepData.interviewFlowId || existingStep.interviewFlowId,
                    orderIndex: interviewStepData.orderIndex,
                    id: { not: id }
                }
            });
            if (existingStepWithOrder) {
                throw new Error('Ya existe un paso con ese orderIndex en este flujo');
            }
        }

        const interviewStep = new InterviewStep({ ...existingStep, ...interviewStepData, id });
        return await interviewStep.save();
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al actualizar el paso de entrevista:', error);
        throw new Error('Error al actualizar el paso de entrevista');
    }
};

export const deleteInterviewStep = async (id: number) => {
    try {
        const step = await InterviewStep.findOne(id);
        if (!step) {
            throw new Error('El paso de entrevista no existe');
        }

        // Verificar si está en uso
        const applications = await prisma.application.findMany({
            where: { currentInterviewStep: id }
        });

        if (applications.length > 0) {
            throw new Error('No se puede eliminar un paso de entrevista que está en uso en aplicaciones');
        }

        await prisma.interviewStep.delete({
            where: { id }
        });

        return { message: 'Paso de entrevista eliminado correctamente' };
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al eliminar el paso de entrevista:', error);
        throw new Error('Error al eliminar el paso de entrevista');
    }
};

export const reorderInterviewSteps = async (flowId: number, stepIds: number[]) => {
    try {
        // Validar que todos los pasos pertenezcan al flujo
        const steps = await prisma.interviewStep.findMany({
            where: { interviewFlowId: flowId }
        });

        if (stepIds.length !== steps.length) {
            throw new Error('Debe incluir todos los pasos del flujo');
        }

        // Actualizar el orderIndex de cada paso
        const updates = stepIds.map((stepId, index) => {
            return prisma.interviewStep.update({
                where: { id: stepId },
                data: { orderIndex: index + 1 }
            });
        });

        await Promise.all(updates);

        return { message: 'Pasos reordenados correctamente' };
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al reordenar los pasos:', error);
        throw new Error('Error al reordenar los pasos');
    }
};

