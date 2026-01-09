import axios from 'axios';

const API_BASE_URL = 'http://localhost:3010';

export const getPositions = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/positions/available`);
        return response.data;
    } catch (error) {
        console.error('Error al obtener posiciones:', error);
        throw new Error('Error al obtener las posiciones disponibles');
    }
};

export const getAllPositions = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/positions`);
        return response.data;
    } catch (error) {
        console.error('Error al obtener todas las posiciones:', error);
        throw new Error('Error al obtener las posiciones');
    }
};

export const getPositionById = async (id) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/positions/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error al obtener la posición:', error);
        throw new Error('Error al obtener la posición');
    }
};

export const getPositionWithApplications = async (id) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/positions/${id}/applications`);
        return response.data;
    } catch (error) {
        console.error('Error al obtener la posición con aplicaciones:', error);
        throw new Error('Error al obtener la posición con aplicaciones');
    }
};

export const getCandidatesByPosition = async (positionId) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/positions/${positionId}/candidates`);
        // El backend retorna directamente el array
        return response.data;
    } catch (error) {
        console.error('Error al obtener candidatos por posición:', error);
        if (error.response) {
            // Pasar el error completo para que el componente pueda mostrar el mensaje
            throw error;
        }
        throw new Error('Error al obtener los candidatos');
    }
};

export const getAllInterviewResults = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/interview-results`);
        return response.data;
    } catch (error) {
        console.error('Error al obtener resultados de entrevista:', error);
        throw new Error('Error al obtener los resultados de entrevista');
    }
};

export const updateCandidateStage = async (candidateId, positionId, resultId, employeeId = null, score = null) => {
    try {
        const body = {
            positionId: positionId,
            resultId: resultId
        };
        
        // Agregar campos opcionales si se proporcionan
        if (employeeId !== null) {
            body.employeeId = employeeId;
        }
        if (score !== null) {
            body.score = score;
        }
        
        const response = await axios.put(
            `${API_BASE_URL}/candidates/${candidateId}/stage`,
            body
        );
        return response.data;
    } catch (error) {
        console.error('Error al actualizar el estado del candidato:', error);
        if (error.response) {
            throw new Error(error.response.data?.message || 'Error al actualizar el estado');
        }
        throw new Error('Error de conexión al actualizar el estado');
    }
};

