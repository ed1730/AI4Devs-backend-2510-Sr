import { Application } from '../../domain/models/Application';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getAllApplications = async (filters?: any) => {
    try {
        const where: any = {};

        if (filters?.positionId) {
            where.positionId = parseInt(filters.positionId);
        }
        if (filters?.candidateId) {
            where.candidateId = parseInt(filters.candidateId);
        }
        if (filters?.search) {
            where.OR = [
                { candidate: { firstName: { contains: filters.search, mode: 'insensitive' } } },
                { candidate: { lastName: { contains: filters.search, mode: 'insensitive' } } },
                { position: { title: { contains: filters.search, mode: 'insensitive' } } }
            ];
        }

        const applications = await prisma.application.findMany({
            where,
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
                },
                interviewStep: {
                    select: {
                        id: true,
                        name: true,
                        orderIndex: true
                    }
                }
            },
            orderBy: {
                applicationDate: 'desc'
            }
        });

        return applications;
    } catch (error) {
        console.error('Error al obtener las aplicaciones:', error);
        throw new Error('Error al recuperar las aplicaciones');
    }
};

export const getApplicationById = async (id: number) => {
    try {
        const application = await prisma.application.findUnique({
            where: { id },
            include: {
                candidate: true,
                position: {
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
                        }
                    }
                },
                interviewStep: {
                    include: {
                        interviewType: true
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
                                name: true,
                                orderIndex: true
                            }
                        }
                    },
                    orderBy: {
                        interviewDate: 'desc'
                    }
                }
            }
        });

        if (!application) {
            throw new Error('La aplicación no existe');
        }

        return application;
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al buscar la aplicación:', error);
        throw new Error('Error al recuperar la aplicación');
    }
};

export const advanceApplication = async (id: number) => {
    try {
        const application = await prisma.application.findUnique({
            where: { id },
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

        if (!application) {
            throw new Error('La aplicación no existe');
        }

        const steps = application.position.interviewFlow.interviewSteps;
        const currentStepIndex = steps.findIndex(step => step.id === application.currentInterviewStep);

        if (currentStepIndex === -1) {
            throw new Error('El paso actual de la aplicación no es válido');
        }

        if (currentStepIndex >= steps.length - 1) {
            throw new Error('La aplicación ya está en el último paso del flujo');
        }

        const nextStep = steps[currentStepIndex + 1];
        const updatedApplication = new Application({
            ...application,
            currentInterviewStep: nextStep.id,
            id
        });

        return await updatedApplication.save();
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al avanzar la aplicación:', error);
        throw new Error('Error al avanzar la aplicación');
    }
};

export const rejectApplication = async (id: number, notes?: string) => {
    try {
        const application = await prisma.application.findUnique({
            where: { id }
        });

        if (!application) {
            throw new Error('La aplicación no existe');
        }

        // Aquí podrías agregar lógica adicional para marcar como rechazada
        // Por ahora solo actualizamos las notas
        const updatedApplication = new Application({
            ...application,
            notes: notes || application.notes || 'Aplicación rechazada',
            id
        });

        return await updatedApplication.save();
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al rechazar la aplicación:', error);
        throw new Error('Error al rechazar la aplicación');
    }
};

export const acceptApplication = async (id: number) => {
    try {
        const application = await prisma.application.findUnique({
            where: { id },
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

        if (!application) {
            throw new Error('La aplicación no existe');
        }

        // Marcar como aceptada (podrías agregar un campo de estado)
        const updatedApplication = new Application({
            ...application,
            notes: application.notes ? `${application.notes}\nAplicación aceptada` : 'Aplicación aceptada',
            id
        });

        return await updatedApplication.save();
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al aceptar la aplicación:', error);
        throw new Error('Error al aceptar la aplicación');
    }
};

export const updateApplicationNotes = async (id: number, notes: string) => {
    try {
        const application = await prisma.application.findUnique({
            where: { id }
        });

        if (!application) {
            throw new Error('La aplicación no existe');
        }

        if (notes && notes.length > 1000) {
            throw new Error('Las notas no pueden exceder 1000 caracteres');
        }

        const updatedApplication = new Application({
            ...application,
            notes,
            id
        });

        return await updatedApplication.save();
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al actualizar las notas:', error);
        throw new Error('Error al actualizar las notas');
    }
};

