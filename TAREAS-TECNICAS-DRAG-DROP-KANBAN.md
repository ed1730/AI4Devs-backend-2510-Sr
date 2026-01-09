# Tareas Técnicas: Implementación de Drag & Drop en Vista Kanban

## 🎯 Objetivo

Implementar funcionalidad de drag & drop que permita mover las tarjetas de candidatos entre las columnas del Kanban, actualizando automáticamente el estado de la entrevista en el backend.

---

## 📋 Requisitos Funcionales

1. **Drag & Drop de Tarjetas:**
   - Cada tarjeta de candidato debe ser arrastrable
   - Las columnas deben ser zonas de destino (droppable)
   - Feedback visual durante el arrastre

2. **Actualización de Estado:**
   - Al soltar una tarjeta en una nueva columna, se actualiza el estado del candidato
   - El nuevo estado corresponde al `resultId` de la columna destino
   - Sincronización inmediata con el backend

3. **Endpoint Backend:**
   - `PUT /candidates/:id/stage`
   - Actualiza el estado de la última entrevista del candidato para la posición seleccionada

---

## 🔧 Tareas Técnicas Desglosadas

### **TAREA 1: Backend - Crear endpoint para actualizar estado del candidato**

#### Descripción
Crear el endpoint `PUT /candidates/:id/stage` que actualice el estado de la entrevista del candidato para una posición específica.

#### Archivos a modificar/crear:
- `backend/src/application/services/candidateService.ts` (agregar método)
- `backend/src/presentation/controllers/candidateController.ts` (agregar controlador)
- `backend/src/routes/candidateRoutes.ts` (agregar ruta)

#### Detalles técnicos:

**1.1. Servicio: `updateCandidateStage(candidateId: number, positionId: number, resultId: number)`**

**Lógica:**
```typescript
1. Validar que el candidato exista
2. Validar que la posición exista
3. Validar que el resultId sea válido (existe en InterviewResult)
4. Buscar la Application del candidato para esa posición:
   - WHERE candidateId = :candidateId AND positionId = :positionId
5. Si no existe Application, lanzar error
6. Obtener la última entrevista de la Application:
   - Ordenar por interviewDate DESC, id DESC
   - Tomar la primera
7. Si existe entrevista:
   - Actualizar su resultId con el nuevo valor
8. Si NO existe entrevista:
   - Crear una nueva entrevista con:
     * applicationId: de la Application encontrada
     * interviewStepId: currentInterviewStep de la Application
     * employeeId: usar el primer empleado disponible (o requerir en el body)
     * interviewDate: fecha actual
     * resultId: el nuevo resultId
     * score: null (opcional, puede venir en el body)
9. Retornar la entrevista actualizada/creada con información del candidato
```

**Estructura de request:**
```typescript
PUT /candidates/:id/stage
Body: {
  positionId: number,  // ID de la posición
  resultId: number     // ID del nuevo estado (InterviewResult)
  employeeId?: number  // Opcional, si no se proporciona usar el primero disponible
  score?: number       // Opcional, puntuación si se quiere asignar
}
```

**Estructura de response:**
```typescript
{
  message: "Estado del candidato actualizado correctamente",
  data: {
    candidateId: number,
    applicationId: number,
    interviewId: number,
    resultId: number,
    resultName: string,
    updatedAt: Date
  }
}
```

**Validaciones:**
- `candidateId` debe ser un número válido y existir
- `positionId` debe ser un número válido y existir
- `resultId` debe ser un número válido y existir en `InterviewResult`
- Debe existir una `Application` para ese candidato y posición
- Si se proporciona `score`, debe estar entre 0 y 100

**1.2. Controlador: `updateCandidateStageController`**

**Funcionalidad:**
- Extraer `id` de los parámetros de la ruta
- Extraer `positionId` y `resultId` del body
- Validar formato de los IDs
- Llamar al servicio `updateCandidateStage`
- Manejar errores y retornar respuestas apropiadas
- Status codes:
  - 200: Éxito
  - 400: ID inválido, datos faltantes o validación fallida
  - 404: Candidato, posición o Application no existe
  - 500: Error del servidor

**1.3. Ruta: Agregar a `candidateRoutes.ts`**

```typescript
router.put('/:id/stage', updateCandidateStageController);
```

**Orden importante:** Esta ruta debe ir ANTES de `/:id` para evitar conflictos de routing.

**Registrar en `backend/src/index.ts`** (si no está ya registrado)

---

### **TAREA 2: Frontend - Instalar y configurar librería de drag & drop**

#### Descripción
Instalar `react-beautiful-dnd` o `@dnd-kit/core` para implementar drag & drop.

#### Archivos a modificar:
- `frontend/package.json` (agregar dependencia)

#### Detalles técnicos:

**2.1. Instalar librería:**

**Opción A: react-beautiful-dnd (más popular, pero requiere React 17)**
```bash
npm install react-beautiful-dnd
```

**Opción B: @dnd-kit/core (más moderno, compatible con React 18+)**
```bash
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
```

**Recomendación:** Usar `@dnd-kit/core` por mejor compatibilidad y mantenimiento activo.

**2.2. Verificar versión de React:**
- Si React < 18: usar `react-beautiful-dnd`
- Si React >= 18: usar `@dnd-kit/core`

---

### **TAREA 3: Frontend - Crear servicio para actualizar estado del candidato**

#### Descripción
Crear método en el servicio para consumir el nuevo endpoint.

#### Archivo a modificar:
- `frontend/src/services/positionService.js` (agregar método) o crear `candidateService.js`

#### Detalles técnicos:

**3.1. Método: `updateCandidateStage(candidateId, positionId, resultId, employeeId?, score?)`**

```javascript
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
```

**3.2. Importar en el componente:**
```javascript
import { updateCandidateStage } from '../services/positionService';
// o
import { updateCandidateStage } from '../services/candidateService';
```

---

### **TAREA 4: Frontend - Implementar drag & drop en CandidateKanbanBoard**

#### Descripción
Modificar el componente `CandidateKanbanBoard.js` para agregar funcionalidad de drag & drop.

#### Archivo a modificar:
- `frontend/src/components/CandidateKanbanBoard.js`

#### Detalles técnicos:

**4.1. Si se usa @dnd-kit/core:**

**4.1.1. Importar dependencias:**
```javascript
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
    useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
```

**4.1.2. Crear componente SortableCandidateCard:**
```javascript
const SortableCandidateCard = ({ candidate, positionId, onUpdate }) => {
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

    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
            {renderCandidateCard(candidate)}
        </div>
    );
};
```

**4.1.3. Crear componente DroppableColumn:**
```javascript
const DroppableColumn = ({ result, candidates, positionId, onDrop }) => {
    const { setNodeRef } = useDroppable({
        id: `column-${result.id}`,
    });

    return (
        <Col md={3} className="kanban-column">
            <Card className={`kanban-column-card ${columnClass}`}>
                <Card.Header className="kanban-column-header">
                    <div className="d-flex justify-content-between align-items-center">
                        <span className="fw-bold">{result.name}</span>
                        <Badge bg="secondary">{candidates.length}</Badge>
                    </div>
                </Card.Header>
                <Card.Body ref={setNodeRef} className="kanban-column-body">
                    <SortableContext
                        items={candidates.map(c => c.applicationId)}
                        strategy={verticalListSortingStrategy}
                    >
                        {candidates.length > 0 ? (
                            candidates.map(candidate => (
                                <SortableCandidateCard
                                    key={candidate.applicationId}
                                    candidate={candidate}
                                    positionId={positionId}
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
```

**4.1.4. Agregar lógica de drag & drop en el componente principal:**
```javascript
const CandidateKanbanBoard = () => {
    // ... estados existentes ...
    const [isUpdating, setIsUpdating] = useState(false);

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = async (event) => {
        const { active, over } = event;

        if (!over || !selectedPositionId) {
            return;
        }

        // Obtener información del candidato y columnas
        const candidate = findCandidateByApplicationId(active.id);
        const sourceColumnId = getColumnIdByResultId(candidate.currentResultId);
        const targetColumnId = over.id;

        // Si se soltó en la misma columna, no hacer nada
        if (sourceColumnId === targetColumnId) {
            return;
        }

        // Extraer resultId de la columna destino
        const targetResultId = parseInt(targetColumnId.replace('column-', ''));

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
            setCandidates(candidates);
            setError(`Error al actualizar el estado: ${error.message}`);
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

    // Renderizar con DndContext
    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
        >
            <Container fluid className="kanban-container">
                {/* ... resto del componente ... */}
                {selectedPositionId && !loading && candidates.length > 0 && (
                    <Row className="kanban-board">
                        {interviewResults.map(result => (
                            <DroppableColumn
                                key={result.id}
                                result={result}
                                candidates={groupedCandidates[result.id] || []}
                                positionId={selectedPositionId}
                            />
                        ))}
                    </Row>
                )}
            </Container>
        </DndContext>
    );
};
```

**4.2. Si se usa react-beautiful-dnd:**

**4.2.1. Importar dependencias:**
```javascript
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
```

**4.2.2. Modificar renderKanbanColumn:**
```javascript
const renderKanbanColumn = (result, candidatesInColumn, index) => {
    return (
        <Col key={result.id} md={3} className="kanban-column">
            <Droppable droppableId={`column-${result.id}`}>
                {(provided, snapshot) => (
                    <Card
                        className={`kanban-column-card ${columnClass} ${
                            snapshot.isDraggingOver ? 'drag-over' : ''
                        }`}
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                    >
                        <Card.Header className="kanban-column-header">
                            <div className="d-flex justify-content-between align-items-center">
                                <span className="fw-bold">{result.name}</span>
                                <Badge bg="secondary">{candidatesInColumn.length}</Badge>
                            </div>
                        </Card.Header>
                        <Card.Body className="kanban-column-body">
                            {candidatesInColumn.length > 0 ? (
                                candidatesInColumn.map((candidate, cardIndex) => (
                                    <Draggable
                                        key={candidate.applicationId}
                                        draggableId={String(candidate.applicationId)}
                                        index={cardIndex}
                                    >
                                        {(provided, snapshot) => (
                                            <div
                                                ref={provided.innerRef}
                                                {...provided.draggableProps}
                                                {...provided.dragHandleProps}
                                                style={{
                                                    ...provided.draggableProps.style,
                                                    opacity: snapshot.isDragging ? 0.5 : 1,
                                                }}
                                            >
                                                {renderCandidateCard(candidate)}
                                            </div>
                                        )}
                                    </Draggable>
                                ))
                            ) : (
                                <div className="text-center text-muted py-4">
                                    <small>No hay candidatos</small>
                                </div>
                            )}
                            {provided.placeholder}
                        </Card.Body>
                    </Card>
                )}
            </Droppable>
        </Col>
    );
};
```

**4.2.3. Agregar DragDropContext:**
```javascript
const handleDragEnd = async (result) => {
    const { source, destination, draggableId } = result;

    if (!destination || !selectedPositionId) {
        return;
    }

    // Si se soltó en la misma columna, no hacer nada
    if (source.droppableId === destination.droppableId) {
        return;
    }

    const candidate = findCandidateByApplicationId(parseInt(draggableId));
    const targetResultId = parseInt(destination.droppableId.replace('column-', ''));

    // Optimistic update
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

    // Llamar al backend
    setIsUpdating(true);
    try {
        await updateCandidateStage(
            candidate.candidateId,
            selectedPositionId,
            targetResultId
        );
    } catch (error) {
        setCandidates(candidates);
        setError(`Error al actualizar el estado: ${error.message}`);
    } finally {
        setIsUpdating(false);
    }
};

return (
    <DragDropContext onDragEnd={handleDragEnd}>
        {/* ... resto del componente ... */}
    </DragDropContext>
);
```

---

### **TAREA 5: Frontend - Agregar estilos CSS para drag & drop**

#### Descripción
Agregar estilos visuales para mejorar la experiencia de drag & drop.

#### Archivo a modificar:
- `frontend/src/components/CandidateKanbanBoard.css`

#### Detalles técnicos:

**5.1. Estilos para tarjetas arrastrables:**
```css
.candidate-card {
    cursor: grab;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.candidate-card:active {
    cursor: grabbing;
}

.candidate-card.dragging {
    opacity: 0.5;
    transform: rotate(5deg);
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
}

.kanban-column-body.drag-over {
    background-color: rgba(0, 123, 255, 0.1);
    border: 2px dashed #007bff;
    border-radius: 8px;
}

.kanban-column-body.drag-over::before {
    content: "Suelta aquí";
    display: block;
    text-align: center;
    color: #007bff;
    font-weight: bold;
    padding: 10px;
}
```

**5.2. Estilos para feedback visual:**
```css
.kanban-column-card.drag-over {
    border: 2px solid #28a745;
    box-shadow: 0 0 10px rgba(40, 167, 69, 0.3);
}

.candidate-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}
```

---

### **TAREA 6: Frontend - Manejo de estados de carga y errores**

#### Descripción
Mejorar el manejo de estados durante la actualización del drag & drop.

#### Archivo a modificar:
- `frontend/src/components/CandidateKanbanBoard.js`

#### Detalles técnicos:

**6.1. Agregar indicador de carga:**
```javascript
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
```

**6.2. Deshabilitar drag & drop durante actualización:**
```javascript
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

// En el DndContext, deshabilitar si está actualizando
<DndContext
    sensors={isUpdating ? [] : sensors}
    collisionDetection={closestCenter}
    onDragEnd={handleDragEnd}
>
```

**6.3. Mostrar mensaje de error temporal:**
```javascript
const [updateError, setUpdateError] = useState(null);

// En handleDragEnd, si hay error:
catch (error) {
    setCandidates(candidates);
    setUpdateError(`Error al actualizar el estado: ${error.message}`);
    setTimeout(() => setUpdateError(null), 5000); // Ocultar después de 5 segundos
}

// En el render:
{updateError && (
    <Alert variant="danger" dismissible onClose={() => setUpdateError(null)}>
        {updateError}
    </Alert>
)}
```

---

### **TAREA 7: Backend - Manejo de empleado por defecto**

#### Descripción
Implementar lógica para asignar un empleado por defecto cuando no se proporciona en la actualización de estado.

#### Archivo a modificar:
- `backend/src/application/services/candidateService.ts`

#### Detalles técnicos:

**7.1. Función auxiliar para obtener empleado por defecto:**
```typescript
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
```

**7.2. Usar en updateCandidateStage:**
```typescript
// Si no se proporciona employeeId, usar el por defecto
if (!employeeId) {
    employeeId = await getDefaultEmployee();
}
```

---

### **TAREA 8: Testing y Validación**

#### Descripción
Crear pruebas y validar la funcionalidad completa de drag & drop.

#### Tareas:

**8.1. Testing Backend:**
- Test unitario del servicio `updateCandidateStage`:
  - Caso: Actualizar estado de candidato existente con entrevista
  - Caso: Crear nueva entrevista si no existe
  - Caso: Validar que candidato existe
  - Caso: Validar que posición existe
  - Caso: Validar que resultId existe
  - Caso: Validar que Application existe
  - Caso: Error si no hay empleados disponibles

- Test del endpoint:
  - Status 200 con datos válidos
  - Status 400 con ID inválido
  - Status 404 con candidato/posición/Application inexistente
  - Status 400 con resultId inválido

**8.2. Testing Frontend:**
- Test del componente Kanban:
  - Renderiza correctamente con drag & drop habilitado
  - Permite arrastrar tarjetas
  - Actualiza estado al soltar en nueva columna
  - Muestra feedback visual durante arrastre
  - Maneja errores correctamente
  - Deshabilita drag & drop durante actualización

**8.3. Validación Manual:**
- Probar flujo completo:
  1. Seleccionar posición
  2. Arrastrar candidato de una columna a otra
  3. Verificar que la tarjeta se mueve visualmente
  4. Verificar que se actualiza en el backend
  5. Recargar página y verificar que el cambio persiste
  6. Probar con candidato sin entrevistas previas
  7. Probar arrastrar a la misma columna (no debe hacer nada)
  8. Probar con error de red (debe revertir cambio)

---

## 📊 Estructura de Datos

### Request
```
PUT /candidates/:id/stage
Content-Type: application/json

{
  "positionId": 1,
  "resultId": 3,
  "employeeId": 2,  // Opcional
  "score": 85       // Opcional
}
```

### Response (Éxito)
```json
{
  "message": "Estado del candidato actualizado correctamente",
  "data": {
    "candidateId": 5,
    "applicationId": 10,
    "interviewId": 25,
    "resultId": 3,
    "resultName": "Aceptado",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

### Response (Error)
```json
{
  "message": "La aplicación del candidato para esta posición no existe"
}
```

---

## 🎨 Mejoras de UX

### Feedback Visual
1. **Durante el arrastre:**
   - Opacidad reducida en la tarjeta arrastrada
   - Rotación ligera de la tarjeta
   - Sombra más pronunciada

2. **Sobre la columna destino:**
   - Borde resaltado en la columna
   - Fondo ligeramente coloreado
   - Mensaje "Suelta aquí" (opcional)

3. **Después del drop:**
   - Animación suave de la tarjeta moviéndose a su nueva posición
   - Indicador de carga breve
   - Mensaje de éxito (opcional, puede ser silencioso)

### Prevención de Errores
- Deshabilitar drag & drop durante actualización
- Validar que se puede soltar antes de hacer la petición
- Revertir cambio visual si falla la petición
- Mostrar mensaje de error claro

---

## ⚠️ Consideraciones Técnicas

### Performance
- **Optimistic Update:** Actualizar UI inmediatamente, revertir si falla
- **Debounce:** No necesario para drag & drop, pero considerar si hay muchas actualizaciones
- **Caching:** Invalidar cache de candidatos después de actualizar

### Manejo de Errores
- **Backend:**
  - Validar todos los parámetros
  - Manejar casos edge (sin empleados, sin Application, etc.)
  - Retornar mensajes de error descriptivos

- **Frontend:**
  - Manejar errores de red
  - Revertir cambios optimistas si falla
  - Mostrar mensajes de error amigables
  - Permitir reintentar la operación

### Compatibilidad
- **Navegadores:** Verificar compatibilidad de la librería elegida
- **Touch devices:** Asegurar que funcione en tablets/móviles
- **Accesibilidad:** Agregar soporte de teclado si es posible

---

## 📝 Checklist de Implementación

### Backend
- [ ] Crear método `updateCandidateStage` en `candidateService.ts`
- [ ] Implementar lógica de actualización/creación de entrevista
- [ ] Implementar función `getDefaultEmployee`
- [ ] Crear controlador `updateCandidateStageController`
- [ ] Agregar ruta `PUT /candidates/:id/stage` en `candidateRoutes.ts`
- [ ] Registrar ruta en `index.ts` (si no está)
- [ ] Agregar validaciones completas
- [ ] Probar endpoint con Postman/Thunder Client
- [ ] Manejar todos los casos edge

### Frontend
- [ ] Instalar librería de drag & drop (`@dnd-kit/core` o `react-beautiful-dnd`)
- [ ] Crear servicio `updateCandidateStage` en `positionService.js` o `candidateService.js`
- [ ] Modificar `CandidateKanbanBoard.js` para agregar drag & drop
- [ ] Crear componentes `SortableCandidateCard` y `DroppableColumn` (si usa @dnd-kit)
- [ ] Implementar `handleDragEnd` con optimistic update
- [ ] Agregar estilos CSS para drag & drop
- [ ] Agregar indicadores de carga
- [ ] Agregar manejo de errores
- [ ] Probar en diferentes navegadores
- [ ] Probar en dispositivos táctiles (si aplica)
- [ ] Verificar accesibilidad

### Testing
- [ ] Tests unitarios backend
- [ ] Tests de integración endpoints
- [ ] Tests de componente frontend (opcional)
- [ ] Validación manual completa
- [ ] Pruebas de performance

---

## 🚀 Estimación

- **Backend:** 4-6 horas
- **Frontend:** 8-12 horas
- **Testing:** 3-4 horas
- **Total:** 15-22 horas (~2-3 días de desarrollo)

---

## 📚 Recursos Adicionales

- [@dnd-kit Documentation](https://docs.dndkit.com/)
- [react-beautiful-dnd Documentation](https://github.com/atlassian/react-beautiful-dnd)
- [React Drag and Drop Tutorial](https://www.freecodecamp.org/news/react-drag-and-drop/)

---

## 🔗 Dependencias

### Backend
- Ya existentes: Express, Prisma, TypeScript

### Frontend
- Ya existentes: React, React-Bootstrap, Axios
- **Nueva:** `@dnd-kit/core` + `@dnd-kit/sortable` + `@dnd-kit/utilities`
- **Alternativa:** `react-beautiful-dnd` (si React < 18)

---

## 📌 Notas Finales

- **Librería recomendada:** `@dnd-kit/core` por mejor compatibilidad con React 18+
- **Optimistic Update:** Mejora la UX pero requiere manejo cuidadoso de errores
- **Empleado por defecto:** Considerar si es mejor requerir siempre el employeeId
- **Futuras mejoras:**
  - Drag & drop para reordenar dentro de la misma columna
  - Confirmación antes de cambiar estado crítico (ej: Rechazado)
  - Historial de cambios de estado
  - Notificaciones cuando se cambia el estado

---

## 🔄 Flujo Completo

```
1. Usuario arrastra tarjeta de candidato
   ↓
2. Feedback visual durante arrastre
   ↓
3. Usuario suelta tarjeta en nueva columna
   ↓
4. Frontend actualiza UI inmediatamente (optimistic update)
   ↓
5. Frontend llama a PUT /candidates/:id/stage
   ↓
6. Backend valida datos y actualiza/crea entrevista
   ↓
7. Backend retorna respuesta exitosa
   ↓
8. Frontend confirma cambio (o revierte si hubo error)
   ↓
9. UI refleja el nuevo estado
```

