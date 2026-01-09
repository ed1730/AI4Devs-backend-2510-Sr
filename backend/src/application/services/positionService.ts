import { Position } from '../../domain/models/Position';
import { PrismaClient } from '@prisma/client';
import { validatePositionData } from '../positionValidator';

const prisma = new PrismaClient();

export const getAvailablePositions = async () => {
    try {
        const positions = await prisma.position.findMany({
            where: {
                isVisible: true,
                status: 'Published'
            },
            include: {
                company: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            },
            orderBy: {
                title: 'asc'
            }
        });

        return positions.map(position => ({
            id: position.id,
            title: position.title,
            company: position.company.name,
            location: position.location
        }));
    } catch (error) {
        console.error('Error al obtener posiciones disponibles:', error);
        throw new Error('Error al recuperar las posiciones disponibles');
    }
};

export const getAllPositions = async () => {
    try {
        const positions = await prisma.position.findMany({
            include: {
                company: {
                    select: {
                        id: true,
                        name: true
                    }
                },
                interviewFlow: {
                    select: {
                        id: true,
                        description: true
                    }
                }
            },
            orderBy: {
                title: 'asc'
            }
        });
        return positions;
    } catch (error) {
        console.error('Error al obtener todas las posiciones:', error);
        throw new Error('Error al recuperar las posiciones');
    }
};

export const getPositionById = async (id: number) => {
    try {
        const position = await Position.findOne(id);
        return position;
    } catch (error) {
        console.error('Error al buscar la posición:', error);
        throw new Error('Error al recuperar la posición');
    }
};

export const createPosition = async (positionData: any) => {
    try {
        // Validar datos de entrada
        validatePositionData(positionData);
        
        // Validar que la empresa exista
        const company = await prisma.company.findUnique({
            where: { id: positionData.companyId }
        });
        if (!company) {
            throw new Error('La empresa especificada no existe');
        }

        // Validar que el flujo de entrevista exista
        const flow = await prisma.interviewFlow.findUnique({
            where: { id: positionData.interviewFlowId }
        });
        if (!flow) {
            throw new Error('El flujo de entrevista especificado no existe');
        }

        // Validar fecha de deadline si se proporciona
        if (positionData.applicationDeadline) {
            const deadline = new Date(positionData.applicationDeadline);
            if (deadline < new Date()) {
                throw new Error('La fecha límite de aplicación debe ser futura');
            }
        }

        const position = new Position(positionData);
        return await position.save();
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al crear la posición:', error);
        throw new Error('Error al crear la posición');
    }
};

export const updatePosition = async (id: number, positionData: any) => {
    try {
        const existingPosition = await Position.findOne(id);
        if (!existingPosition) {
            throw new Error('La posición no existe');
        }

        // Validar datos de entrada (solo los campos proporcionados)
        if (Object.keys(positionData).length > 0) {
            const dataToValidate = { ...existingPosition, ...positionData };
            validatePositionData(dataToValidate);
        }

        // Validar empresa si se proporciona
        if (positionData.companyId) {
            const company = await prisma.company.findUnique({
                where: { id: positionData.companyId }
            });
            if (!company) {
                throw new Error('La empresa especificada no existe');
            }
        }

        // Validar flujo si se proporciona
        if (positionData.interviewFlowId) {
            const flow = await prisma.interviewFlow.findUnique({
                where: { id: positionData.interviewFlowId }
            });
            if (!flow) {
                throw new Error('El flujo de entrevista especificado no existe');
            }
        }

        const position = new Position({ ...existingPosition, ...positionData, id });
        return await position.save();
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al actualizar la posición:', error);
        throw new Error('Error al actualizar la posición');
    }
};

export const deletePosition = async (id: number) => {
    try {
        const position = await Position.findOne(id);
        if (!position) {
            throw new Error('La posición no existe');
        }

        // Verificar si tiene aplicaciones
        const applications = await prisma.application.findMany({
            where: { positionId: id }
        });

        if (applications.length > 0) {
            throw new Error('No se puede eliminar una posición con aplicaciones asociadas');
        }

        await prisma.position.delete({
            where: { id }
        });

        return { message: 'Posición eliminada correctamente' };
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al eliminar la posición:', error);
        throw new Error('Error al eliminar la posición');
    }
};

export const updatePositionStatus = async (id: number, status: string) => {
    try {
        const position = await Position.findOne(id);
        if (!position) {
            throw new Error('La posición no existe');
        }

        const validStatuses = ['Draft', 'Published', 'Closed'];
        if (!validStatuses.includes(status)) {
            throw new Error(`Estado inválido. Debe ser uno de: ${validStatuses.join(', ')}`);
        }

        const updatedPosition = new Position({ ...position, status, id });
        return await updatedPosition.save();
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al actualizar el estado de la posición:', error);
        throw new Error('Error al actualizar el estado de la posición');
    }
};

export const updatePositionVisibility = async (id: number, isVisible: boolean) => {
    try {
        const position = await Position.findOne(id);
        if (!position) {
            throw new Error('La posición no existe');
        }

        const updatedPosition = new Position({ ...position, isVisible, id });
        return await updatedPosition.save();
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al actualizar la visibilidad de la posición:', error);
        throw new Error('Error al actualizar la visibilidad de la posición');
    }
};

export const getPositionWithApplications = async (id: number) => {
    try {
        const position = await prisma.position.findUnique({
            where: { id },
            include: {
                company: true,
                interviewFlow: {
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
                },
                applications: {
                    include: {
                        candidate: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                                email: true
                            }
                        },
                        interviewStep: {
                            select: {
                                id: true,
                                name: true,
                                orderIndex: true
                            }
                        },
                        interviews: {
                            include: {
                                employee: {
                                    select: {
                                        id: true,
                                        name: true,
                                        email: true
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
                                interviewDate: 'desc'
                            }
                        }
                    },
                    orderBy: {
                        applicationDate: 'desc'
                    }
                }
            }
        });

        if (!position) {
            throw new Error('La posición no existe');
        }

        return position;
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al obtener la posición con aplicaciones:', error);
        throw new Error('Error al recuperar la posición');
    }
};

// Función auxiliar para calcular la puntuación media
const calculateAverageScore = async (applicationId: number): Promise<number | null> => {
    try {
        const interviews = await prisma.interview.findMany({
            where: { applicationId },
            select: { score: true }
        });

        const scores = interviews
            .map(i => i.score)
            .filter(score => score !== null && score !== undefined) as number[];

        if (scores.length === 0) {
            return null;
        }

        const sum = scores.reduce((acc, score) => acc + score, 0);
        const average = sum / scores.length;
        return Math.round(average * 100) / 100;
    } catch (error) {
        console.error('Error al calcular la puntuación media:', error);
        return null;
    }
};

// Función auxiliar para determinar el estado actual (resultId más reciente)
const getCurrentResult = async (applicationId: number): Promise<{ id: number; name: string }> => {
    try {
        const interviews = await prisma.interview.findMany({
            where: { applicationId },
            include: {
                result: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            },
            orderBy: [
                { interviewDate: 'desc' },
                { id: 'desc' }
            ]
        });

        // Filtrar solo las que tienen resultId
        const interviewsWithResult = interviews.filter(i => i.resultId !== null && i.result !== null);

        // Si no hay entrevistas con resultado, retornar Pendiente (id=1)
        if (interviewsWithResult.length === 0) {
            const pendingResult = await prisma.interviewResult.findUnique({
                where: { name: 'Pendiente' }
            });
            if (pendingResult) {
                return { id: pendingResult.id, name: pendingResult.name };
            }
            // Fallback si no existe Pendiente
            return { id: 1, name: 'Pendiente' };
        }

        // Retornar el resultado de la entrevista más reciente
        return {
            id: interviewsWithResult[0].resultId!,
            name: interviewsWithResult[0].result!.name
        };
    } catch (error) {
        console.error('Error al determinar el estado actual:', error);
        // Fallback a Pendiente
        return { id: 1, name: 'Pendiente' };
    }
};

export const getCandidatesByPosition = async (positionId: number) => {
    try {
        // Validar que la posición exista
        const position = await prisma.position.findUnique({
            where: { id: positionId }
        });

        if (!position) {
            throw new Error('La posición especificada no existe');
        }

        // Obtener todas las aplicaciones para esta posición
        const applications = await prisma.application.findMany({
            where: { positionId },
            include: {
                candidate: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true
                    }
                },
                interviewStep: {
                    select: {
                        id: true,
                        name: true
                    }
                },
                interviews: {
                    include: {
                        result: {
                            select: {
                                id: true,
                                name: true,
                                description: true
                            }
                        }
                    },
                    orderBy: {
                        interviewDate: 'desc'
                    }
                }
            },
            orderBy: {
                applicationDate: 'desc'
            }
        });

        // Procesar cada aplicación
        const candidatesData = await Promise.all(
            applications.map(async (application) => {
                // Calcular puntuación media
                const averageScore = await calculateAverageScore(application.id);

                // Determinar estado actual
                const currentResult = await getCurrentResult(application.id);

                // Formatear entrevistas
                const interviews = application.interviews.map(interview => ({
                    id: interview.id,
                    interviewDate: interview.interviewDate,
                    score: interview.score,
                    resultId: interview.resultId,
                    resultName: interview.result?.name || null
                }));

                return {
                    candidateId: application.candidate.id,
                    applicationId: application.id,
                    fullName: `${application.candidate.firstName} ${application.candidate.lastName}`,
                    currentInterviewStep: application.interviewStep?.name || 'Sin paso definido',
                    averageScore: averageScore,
                    currentResultId: currentResult.id,
                    currentResultName: currentResult.name,
                    interviews: interviews
                };
            })
        );

        return candidatesData;
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al obtener candidatos por posición:', error);
        throw new Error('Error al recuperar los candidatos');
    }
};

