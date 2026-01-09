import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Badge, Spinner, Alert } from 'react-bootstrap';
import { getAllPositions, getCandidatesByPosition, updateCandidateStage } from '../services/positionService';
import { getAllInterviewResults } from '../services/positionService';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    useDroppable,
} from '@dnd-kit/core';
import {
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import './CandidateKanbanBoard.css';

// Componente para tarjeta arrastrable
const SortableCandidateCard = ({ candidate }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: candidate.applicationId });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    const scoreColor = candidate.averageScore !== null && candidate.averageScore !== undefined
        ? candidate.averageScore >= 80 ? 'success' : candidate.averageScore >= 60 ? 'warning' : 'danger'
        : 'secondary';

    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
            <Card className={`candidate-card mb-3 ${isDragging ? 'dragging' : ''}`}>
                <Card.Body>
                    <Card.Title className="candidate-name">{candidate.fullName}</Card.Title>
                    <Card.Text className="candidate-step">
                        <small className="text-muted">{candidate.currentInterviewStep}</small>
                    </Card.Text>
                    {candidate.averageScore !== null && candidate.averageScore !== undefined ? (
                        <Badge bg={scoreColor} className="candidate-score">
                            Score: {candidate.averageScore.toFixed(1)}/100
                        </Badge>
                    ) : (
                        <Badge bg="secondary" className="candidate-score">
                            Sin puntuación
                        </Badge>
                    )}
                </Card.Body>
            </Card>
        </div>
    );
};

// Componente para columna droppable
const DroppableColumn = ({ result, candidates }) => {
    const { setNodeRef, isOver } = useDroppable({
        id: `column-${result.id}`,
    });

    const columnColors = {
        'Pendiente': 'kanban-column-pending',
        'En Revisión': 'kanban-column-review',
        'Aceptado': 'kanban-column-accepted',
        'Rechazado': 'kanban-column-rejected'
    };

    const columnClass = columnColors[result.name] || 'kanban-column-default';

    return (
        <Col md={3} className="kanban-column">
            <Card className={`kanban-column-card ${columnClass} ${isOver ? 'drag-over' : ''}`}>
                <Card.Header className="kanban-column-header">
                    <div className="d-flex justify-content-between align-items-center">
                        <span className="fw-bold">{result.name}</span>
                        <Badge bg="secondary">{candidates.length}</Badge>
                    </div>
                </Card.Header>
                <Card.Body 
                    ref={setNodeRef} 
                    className={`kanban-column-body ${isOver ? 'drag-over' : ''}`}
                >
                    <SortableContext
                        items={candidates.map(c => c.applicationId)}
                        strategy={verticalListSortingStrategy}
                    >
                        {candidates.length > 0 ? (
                            candidates.map(candidate => (
                                <SortableCandidateCard
                                    key={candidate.applicationId}
                                    candidate={candidate}
                                />
                            ))
                        ) : (
                            <div className="text-center text-muted py-4">
                                <small>No hay candidatos</small>
                            </div>
                        )}
                    </SortableContext>
                </Card.Body>
            </Card>
        </Col>
    );
};

const CandidateKanbanBoard = () => {
    const [positions, setPositions] = useState([]);
    const [selectedPositionId, setSelectedPositionId] = useState(null);
    const [candidates, setCandidates] = useState([]);
    const [interviewResults, setInterviewResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingPositions, setLoadingPositions] = useState(false);
    const [error, setError] = useState(null);
    const [isUpdating, setIsUpdating] = useState(false);
    const [updateError, setUpdateError] = useState(null);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8, // Requiere mover 8px antes de activar
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    // Cargar posiciones al montar
    useEffect(() => {
        const loadPositions = async () => {
            setLoadingPositions(true);
            try {
                const positionsData = await getAllPositions();
                setPositions(positionsData);
            } catch (error) {
                console.error('Error al cargar posiciones:', error);
                setError('Error al cargar las posiciones');
            } finally {
                setLoadingPositions(false);
            }
        };
        loadPositions();
    }, []);

    // Cargar resultados de entrevista al montar
    useEffect(() => {
        const loadInterviewResults = async () => {
            try {
                const results = await getAllInterviewResults();
                setInterviewResults(results);
            } catch (error) {
                console.error('Error al cargar resultados de entrevista:', error);
            }
        };
        loadInterviewResults();
    }, []);

    // Cargar candidatos cuando cambia la posición seleccionada
    useEffect(() => {
        if (selectedPositionId) {
            loadCandidates(selectedPositionId);
        } else {
            setCandidates([]);
        }
    }, [selectedPositionId]);

    const loadCandidates = async (positionId) => {
        setLoading(true);
        setError(null);
        try {
            const response = await getCandidatesByPosition(positionId);
            // El backend ahora retorna directamente el array
            setCandidates(Array.isArray(response) ? response : []);
        } catch (error) {
            console.error('Error al cargar candidatos:', error);
            // Mostrar más detalles del error en consola para debugging
            if (error.response) {
                console.error('Error response:', error.response.data);
                console.error('Error status:', error.response.status);
                const errorMessage = error.response.data?.message || error.message || 'Error desconocido';
                setError(`Error: ${errorMessage}`);
            } else {
                setError('Error al cargar los candidatos. Por favor, intenta de nuevo.');
            }
            setCandidates([]);
        } finally {
            setLoading(false);
        }
    };

    const handlePositionChange = (e) => {
        const positionId = e.target.value ? parseInt(e.target.value) : null;
        setSelectedPositionId(positionId);
    };

    const handleDragEnd = async (event) => {
        const { active, over } = event;

        if (!over || !selectedPositionId) {
            return;
        }

        // Obtener información del candidato y columnas
        const candidate = findCandidateByApplicationId(active.id);
        if (!candidate) {
            return;
        }

        const sourceColumnId = getColumnIdByResultId(candidate.currentResultId);
        let targetColumnId = over.id;
        let targetResultId = null;

        // Determinar el resultId de destino
        // Si over.id es un string que comienza con "column-", es una columna
        if (typeof targetColumnId === 'string' && targetColumnId.startsWith('column-')) {
            targetResultId = parseInt(targetColumnId.replace('column-', ''));
        } 
        // Si over.id es un número, es el applicationId de otra tarjeta
        // Necesitamos encontrar en qué columna está esa tarjeta
        else if (typeof targetColumnId === 'number') {
            const targetCandidate = findCandidateByApplicationId(targetColumnId);
            if (targetCandidate) {
                targetResultId = targetCandidate.currentResultId;
                targetColumnId = getColumnIdByResultId(targetResultId);
            } else {
                // Si no encontramos el candidato, no hacer nada
                return;
            }
        } 
        // Si no es ninguno de los casos anteriores, no hacer nada
        else {
            return;
        }

        // Validar que el resultId sea válido
        if (!targetResultId || isNaN(targetResultId)) {
            return;
        }

        // Si se soltó en la misma columna, no hacer nada
        if (sourceColumnId === targetColumnId) {
            return;
        }

        // Guardar estado anterior para revertir si falla
        const previousCandidates = [...candidates];

        // Actualizar estado localmente (optimistic update)
        const updatedCandidates = candidates.map(c => {
            if (c.applicationId === candidate.applicationId) {
                return {
                    ...c,
                    currentResultId: targetResultId,
                    currentResultName: getResultNameById(targetResultId)
                };
            }
            return c;
        });
        setCandidates(updatedCandidates);
        setUpdateError(null);

        // Llamar al backend
        setIsUpdating(true);
        try {
            await updateCandidateStage(
                candidate.candidateId,
                selectedPositionId,
                targetResultId
            );
            // Si todo va bien, el estado ya está actualizado
        } catch (error) {
            // Revertir cambio si falla
            setCandidates(previousCandidates);
            const errorMessage = error.message || 'Error al actualizar el estado';
            setUpdateError(errorMessage);
            setTimeout(() => setUpdateError(null), 5000); // Ocultar después de 5 segundos
        } finally {
            setIsUpdating(false);
        }
    };

    // Funciones auxiliares
    const findCandidateByApplicationId = (applicationId) => {
        return candidates.find(c => c.applicationId === applicationId);
    };

    const getColumnIdByResultId = (resultId) => {
        return `column-${resultId}`;
    };

    const getResultNameById = (resultId) => {
        const result = interviewResults.find(r => r.id === resultId);
        return result ? result.name : 'Desconocido';
    };

    const groupCandidatesByResult = (candidates) => {
        const grouped = {};
        interviewResults.forEach(result => {
            grouped[result.id] = [];
        });

        candidates.forEach(candidate => {
            const resultId = candidate.currentResultId || 1; // Default a Pendiente
            if (grouped[resultId]) {
                grouped[resultId].push(candidate);
            }
        });

        return grouped;
    };

    const groupedCandidates = groupCandidatesByResult(candidates);

    return (
        <DndContext
            sensors={isUpdating ? [] : sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
        >
        <Container fluid className="kanban-container">
            <Row className="mb-4">
                <Col>
                    <h2 className="mb-3">Gestión de Candidatos por Posición</h2>
                    <Form.Group className="mb-3">
                        <Form.Label>Selecciona una posición</Form.Label>
                        <Form.Select
                            value={selectedPositionId || ''}
                            onChange={handlePositionChange}
                            disabled={loadingPositions}
                        >
                            <option value="">Selecciona una posición...</option>
                            {positions.map(position => (
                                <option key={position.id} value={position.id}>
                                    {position.title} - {position.company?.name || 'Sin empresa'}
                                </option>
                            ))}
                        </Form.Select>
                    </Form.Group>
                </Col>
            </Row>

            {error && (
                <Row className="mb-3">
                    <Col>
                        <Alert variant="danger" dismissible onClose={() => setError(null)}>
                            {error}
                        </Alert>
                    </Col>
                </Row>
            )}

            {updateError && (
                <Row className="mb-3">
                    <Col>
                        <Alert variant="danger" dismissible onClose={() => setUpdateError(null)}>
                            {updateError}
                        </Alert>
                    </Col>
                </Row>
            )}

            {isUpdating && (
                <Row className="mb-3">
                    <Col className="text-center">
                        <Spinner animation="border" size="sm" role="status">
                            <span className="visually-hidden">Actualizando estado...</span>
                        </Spinner>
                        <small className="ms-2 text-muted">Actualizando estado...</small>
                    </Col>
                </Row>
            )}

            {loading && (
                <Row className="mb-3">
                    <Col className="text-center">
                        <Spinner animation="border" role="status">
                            <span className="visually-hidden">Cargando...</span>
                        </Spinner>
                    </Col>
                </Row>
            )}

            {!selectedPositionId && !loading && (
                <Row>
                    <Col className="text-center py-5">
                        <p className="text-muted">Selecciona una posición para ver los candidatos</p>
                    </Col>
                </Row>
            )}

            {selectedPositionId && !loading && candidates.length === 0 && !error && (
                <Row>
                    <Col className="text-center py-5">
                        <p className="text-muted">No hay candidatos en proceso para esta posición</p>
                    </Col>
                </Row>
            )}

            {selectedPositionId && !loading && candidates.length > 0 && (
                <Row className="kanban-board">
                    {interviewResults.map(result => (
                        <DroppableColumn
                            key={result.id}
                            result={result}
                            candidates={groupedCandidates[result.id] || []}
                        />
                    ))}
                </Row>
            )}
        </Container>
        </DndContext>
    );
};

export default CandidateKanbanBoard;

