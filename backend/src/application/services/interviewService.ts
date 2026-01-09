import { Interview } from '../../domain/models/Interview';
import { InterviewResult } from '../../domain/models/InterviewResult';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Mapeo de nombres de resultados a IDs (se cargará dinámicamente)
let RESULT_IDS: { [key: string]: number } = {};

// Función para cargar los IDs de resultados
const loadResultIds = async () => {
    if (Object.keys(RESULT_IDS).length === 0) {
        const results = await InterviewResult.getAll();
        results.forEach(result => {
            RESULT_IDS[result.name] = result.id!;
        });
    }
    return RESULT_IDS;
};

export const createInterview = async (interviewData: any) => {
    try {
        // Validar campos requeridos
        if (!interviewData.applicationId || typeof interviewData.applicationId !== 'number') {
            throw new Error('applicationId es requerido');
        }
        if (!interviewData.interviewStepId || typeof interviewData.interviewStepId !== 'number') {
            throw new Error('interviewStepId es requerido');
        }
        if (!interviewData.employeeId || typeof interviewData.employeeId !== 'number') {
            throw new Error('employeeId es requerido');
        }
        if (!interviewData.interviewDate) {
            throw new Error('interviewDate es requerido');
        }

        // Validar que la aplicación exista
        const application = await prisma.application.findUnique({
            where: { id: interviewData.applicationId },
            include: {
                position: {
                    include: {
                        interviewFlow: {
                            include: {
                                interviewSteps: true
                            }
                        }
                    }
                }
            }
        });

        if (!application) {
            throw new Error('La aplicación especificada no existe');
        }

        // Validar que el paso pertenezca al flujo de la posición
        const stepBelongsToFlow = application.position.interviewFlow.interviewSteps.some(
            step => step.id === interviewData.interviewStepId
        );

        if (!stepBelongsToFlow) {
            throw new Error('El paso de entrevista no pertenece al flujo de la posición');
        }

        // Validar que el empleado exista y esté activo
        const employee = await prisma.employee.findUnique({
            where: { id: interviewData.employeeId }
        });

        if (!employee) {
            throw new Error('El empleado especificado no existe');
        }

        if (!employee.isActive) {
            throw new Error('El empleado no está activo');
        }

        // Validar que la fecha sea futura
        const interviewDate = new Date(interviewData.interviewDate);
        if (interviewDate < new Date()) {
            throw new Error('La fecha de la entrevista debe ser futura');
        }

        const interview = new Interview({
            applicationId: interviewData.applicationId,
            interviewStepId: interviewData.interviewStepId,
            employeeId: interviewData.employeeId,
            interviewDate: interviewDate
        });

        return await interview.save();
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al crear la entrevista:', error);
        throw new Error('Error al crear la entrevista');
    }
};

export const updateInterview = async (id: number, interviewData: any) => {
    try {
        const existingInterview = await prisma.interview.findUnique({
            where: { id },
            include: { result: true }
        });
        
        if (!existingInterview) {
            throw new Error('La entrevista no existe');
        }

        // Cargar IDs de resultados
        await loadResultIds();

        // Si se proporciona result como string (nombre), convertirlo a resultId
        if (interviewData.result !== undefined && typeof interviewData.result === 'string') {
            const resultIds = await loadResultIds();
            const resultId = resultIds[interviewData.result];
            if (!resultId) {
                throw new Error(`Resultado inválido. Debe ser uno de: ${Object.keys(resultIds).join(', ')}`);
            }
            interviewData.resultId = resultId;
            delete interviewData.result; // Eliminar el campo result del objeto
        }

        // Validar resultId si se proporciona directamente
        if (interviewData.resultId !== undefined) {
            const result = await InterviewResult.findOne(interviewData.resultId);
            if (!result) {
                throw new Error('El ID de resultado especificado no existe');
            }
        }

        // Validar puntuación si se proporciona
        if (interviewData.score !== undefined) {
            if (typeof interviewData.score !== 'number' || interviewData.score < 0 || interviewData.score > 100) {
                throw new Error('score debe ser un número entre 0 y 100');
            }
        }

        const interview = new Interview({ ...existingInterview, ...interviewData, id });
        const updatedInterview = await interview.save();

        // Si se aprueba la entrevista, avanzar la aplicación automáticamente
        const resultIds = await loadResultIds();
        const aceptadoId = resultIds['Aceptado'];
        const currentResultId = existingInterview.resultId;
        
        if (interviewData.resultId === aceptadoId && currentResultId !== aceptadoId) {
            try {
                const application = await prisma.application.findUnique({
                    where: { id: existingInterview.applicationId },
                    include: {
                        position: {
                            include: {
                                interviewFlow: {
                                    include: {
                                        interviewSteps: {
                                            orderBy: {
                                                orderIndex: 'asc'
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                });

                if (application) {
                    const steps = application.position.interviewFlow.interviewSteps;
                    const currentStepIndex = steps.findIndex(step => step.id === application.currentInterviewStep);

                    if (currentStepIndex >= 0 && currentStepIndex < steps.length - 1) {
                        const nextStep = steps[currentStepIndex + 1];
                        await prisma.application.update({
                            where: { id: application.id },
                            data: { currentInterviewStep: nextStep.id }
                        });
                    }
                }
            } catch (error) {
                console.error('Error al avanzar la aplicación automáticamente:', error);
                // No lanzar error, solo registrar
            }
        }

        return updatedInterview;
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al actualizar la entrevista:', error);
        throw new Error('Error al actualizar la entrevista');
    }
};

export const getInterviewById = async (id: number) => {
    try {
        const interview = await prisma.interview.findUnique({
            where: { id },
            include: {
                application: {
                    include: {
                        candidate: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                                email: true
                            }
                        },
                        position: {
                            select: {
                                id: true,
                                title: true
                            }
                        }
                    }
                },
                interviewStep: {
                    include: {
                        interviewType: true
                    }
                },
                result: {
                    select: {
                        id: true,
                        name: true,
                        description: true
                    }
                },
                employee: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true
                    }
                }
            }
        });

        if (!interview) {
            throw new Error('La entrevista no existe');
        }

        return interview;
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al buscar la entrevista:', error);
        throw new Error('Error al recuperar la entrevista');
    }
};

export const getInterviewsByApplication = async (applicationId: number) => {
    try {
        const interviews = await prisma.interview.findMany({
            where: { applicationId },
            include: {
                interviewStep: {
                    include: {
                        interviewType: true
                    }
                },
                result: {
                    select: {
                        id: true,
                        name: true,
                        description: true
                    }
                },
                employee: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            },
            orderBy: {
                interviewDate: 'asc'
            }
        });

        return interviews;
    } catch (error) {
        console.error('Error al obtener las entrevistas de la aplicación:', error);
        throw new Error('Error al recuperar las entrevistas');
    }
};

export const getInterviewsByEmployee = async (employeeId: number, filters?: any) => {
    try {
        const where: any = { employeeId };

        if (filters?.upcoming) {
            where.interviewDate = { gte: new Date() };
        } else if (filters?.completed) {
            where.interviewDate = { lt: new Date() };
        }

        const interviews = await prisma.interview.findMany({
            where,
            include: {
                application: {
                    include: {
                        candidate: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                                email: true
                            }
                        },
                        position: {
                            select: {
                                id: true,
                                title: true,
                                company: {
                                    select: {
                                        name: true
                                    }
                                }
                            }
                        }
                    }
                },
                interviewStep: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            },
            orderBy: {
                interviewDate: 'asc'
            }
        });

        return interviews;
    } catch (error) {
        console.error('Error al obtener las entrevistas del empleado:', error);
        throw new Error('Error al recuperar las entrevistas');
    }
};

