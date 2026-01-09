import { Candidate } from '../../domain/models/Candidate';
import { validateCandidateData } from '../validator';
import { Education } from '../../domain/models/Education';
import { WorkExperience } from '../../domain/models/WorkExperience';
import { Resume } from '../../domain/models/Resume';
import { Application } from '../../domain/models/Application';
import { Interview } from '../../domain/models/Interview';
import { InterviewResult } from '../../domain/models/InterviewResult';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const addCandidate = async (candidateData: any) => {
    try {
        validateCandidateData(candidateData); // Validar los datos del candidato
    } catch (error: any) {
        throw error; // Propagar el error original del validador
    }

    const candidate = new Candidate(candidateData); // Crear una instancia del modelo Candidate
    try {
        const savedCandidate = await candidate.save(); // Guardar el candidato en la base de datos
        const candidateId = savedCandidate.id; // Obtener el ID del candidato guardado

        // Guardar la educación del candidato
        if (candidateData.educations) {
            for (const education of candidateData.educations) {
                const educationModel = new Education(education);
                educationModel.candidateId = candidateId;
                await educationModel.save();
                candidate.education.push(educationModel);
            }
        }

        // Guardar la experiencia laboral del candidato
        if (candidateData.workExperiences) {
            for (const experience of candidateData.workExperiences) {
                const experienceModel = new WorkExperience(experience);
                experienceModel.candidateId = candidateId;
                await experienceModel.save();
                candidate.workExperience.push(experienceModel);
            }
        }

        // Guardar los archivos de CV
        if (candidateData.cv && Object.keys(candidateData.cv).length > 0) {
            const resumeModel = new Resume(candidateData.cv);
            resumeModel.candidateId = candidateId;
            await resumeModel.save();
            candidate.resumes.push(resumeModel);
        }

        // Crear Application si se proporciona positionId
        if (candidateData.positionId) {
            try {
                // Obtener la posición para validar que existe y obtener el flujo
                const position = await prisma.position.findUnique({
                    where: { id: candidateData.positionId },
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
                });

                if (!position) {
                    throw new Error('La posición especificada no existe');
                }

                if (!position.isVisible || position.status !== 'Published') {
                    throw new Error('La posición no está disponible para aplicaciones');
                }

                // Obtener el primer paso del flujo de entrevista
                const firstStep = position.interviewFlow.interviewSteps[0];
                if (!firstStep) {
                    throw new Error('El flujo de entrevista de la posición no tiene pasos definidos');
                }

                // Crear la aplicación
                const applicationData = {
                    positionId: candidateData.positionId,
                    candidateId: candidateId!,
                    applicationDate: new Date(),
                    currentInterviewStep: firstStep.id,
                    notes: candidateData.applicationNotes || undefined
                };

                const application = new Application(applicationData);
                await application.save();
            } catch (error: any) {
                // Si hay error al crear la aplicación, lanzar el error
                if (error.message) {
                    throw new Error(`Error al crear la aplicación: ${error.message}`);
                }
                throw new Error('Error al crear la aplicación');
            }
        }

        return savedCandidate;
    } catch (error: any) {
        if (error.code === 'P2002') {
            // Unique constraint failed on the fields: (`email`)
            throw new Error('The email already exists in the database');
        } else {
            throw error;
        }
    }
};

export const findCandidateById = async (id: number): Promise<Candidate | null> => {
    try {
        const candidate = await Candidate.findOne(id); // Cambio aquí: pasar directamente el id
        return candidate;
    } catch (error) {
        console.error('Error al buscar el candidato:', error);
        throw new Error('Error al recuperar el candidato');
    }
};

// Función auxiliar para obtener empleado por defecto
const getDefaultEmployee = async (): Promise<number> => {
    try {
        // Obtener el primer empleado activo
        const employee = await prisma.employee.findFirst({
            where: {
                isActive: true
            },
            orderBy: {
                id: 'asc'
            }
        });

        if (!employee) {
            throw new Error('No hay empleados activos disponibles para asignar la entrevista');
        }

        return employee.id;
    } catch (error) {
        console.error('Error al obtener empleado por defecto:', error);
        throw new Error('Error al asignar empleado para la entrevista');
    }
};

export const updateCandidateStage = async (
    candidateId: number,
    positionId: number,
    resultId: number,
    employeeId?: number,
    score?: number
) => {
    try {
        // 1. Validar que el candidato exista
        const candidate = await Candidate.findOne(candidateId);
        if (!candidate) {
            throw new Error('El candidato especificado no existe');
        }

        // 2. Validar que la posición exista
        const position = await prisma.position.findUnique({
            where: { id: positionId }
        });
        if (!position) {
            throw new Error('La posición especificada no existe');
        }

        // 3. Validar que el resultId sea válido
        const result = await InterviewResult.findOne(resultId);
        if (!result) {
            throw new Error('El ID de resultado especificado no existe');
        }

        // 4. Buscar la Application del candidato para esa posición
        const application = await prisma.application.findFirst({
            where: {
                candidateId: candidateId,
                positionId: positionId
            },
            include: {
                interviewStep: true
            }
        });

        if (!application) {
            throw new Error('La aplicación del candidato para esta posición no existe');
        }

        // 5. Obtener la última entrevista de la Application
        const lastInterview = await prisma.interview.findFirst({
            where: { applicationId: application.id },
            orderBy: [
                { interviewDate: 'desc' },
                { id: 'desc' }
            ]
        });

        // 6. Validar score si se proporciona
        if (score !== undefined && score !== null) {
            if (typeof score !== 'number' || score < 0 || score > 100) {
                throw new Error('score debe ser un número entre 0 y 100');
            }
        }

        // 7. Obtener employeeId (usar el proporcionado o el por defecto)
        let finalEmployeeId = employeeId;
        if (!finalEmployeeId) {
            finalEmployeeId = await getDefaultEmployee();
        } else {
            // Validar que el empleado exista
            const employee = await prisma.employee.findUnique({
                where: { id: finalEmployeeId }
            });
            if (!employee) {
                throw new Error('El empleado especificado no existe');
            }
        }

        let updatedInterview;

        if (lastInterview) {
            // 8. Si existe entrevista, actualizar su resultId
            const interview = new Interview({
                ...lastInterview,
                resultId: resultId,
                score: score !== undefined ? score : lastInterview.score
            });
            updatedInterview = await interview.save();
        } else {
            // 9. Si NO existe entrevista, crear una nueva
            const interview = new Interview({
                applicationId: application.id,
                interviewStepId: application.currentInterviewStep,
                employeeId: finalEmployeeId,
                interviewDate: new Date(),
                resultId: resultId,
                score: score !== undefined ? score : null
            });
            updatedInterview = await interview.save();
        }

        // 10. Retornar la información actualizada
        return {
            candidateId: candidateId,
            applicationId: application.id,
            interviewId: updatedInterview.id!,
            resultId: resultId,
            resultName: result.name,
            updatedAt: new Date()
        };
    } catch (error: any) {
        if (error.message) {
            throw error;
        }
        console.error('Error al actualizar el estado del candidato:', error);
        throw new Error('Error al actualizar el estado del candidato');
    }
};
