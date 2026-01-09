# Tareas Técnicas: Vista Kanban de Gestión de Candidatos por Posición

## 🎯 Objetivo

Implementar una vista Kanban para visualizar y gestionar candidatos asociados a posiciones abiertas, organizados según el estado de sus entrevistas.

---

## 📋 Requisitos Funcionales

1. Nueva opción en el menú principal: "Gestión de candidatos"
2. Vista de selección de posición con dropdown
3. Endpoint backend: `GET /positions/:id/candidates`
4. Vista Kanban con 4 columnas basadas en `InterviewResult`
5. Tarjetas de candidatos con información relevante

---

## 🔧 Tareas Técnicas Desglosadas

### **TAREA 1: Backend - Crear endpoint para obtener candidatos por posición**

#### Descripción
Crear el endpoint `GET /positions/:id/candidates` que devuelva todos los candidatos en proceso para una posición específica.

#### Archivos a modificar/crear:
- `backend/src/application/services/positionService.ts` (o crear nuevo método)
- `backend/src/presentation/controllers/positionController.ts`
- `backend/src/routes/positionRoutes.ts`

#### Detalles técnicos:

**1.1. Servicio: `getCandidatesByPosition(positionId: number)`**

**Lógica:**
```typescript
- Obtener todas las Applications donde positionId = :id
- Para cada Application:
  - Incluir información del Candidate (firstName, lastName)
  - Incluir currentInterviewStep (nombre del paso actual)
  - Calcular puntuación media:
    * Obtener todas las Interviews de la Application
    * Calcular promedio de los scores (excluir null)
    * Si no hay entrevistas, retornar null
  - Determinar estado actual (resultId más reciente):
    * Obtener la última Interview con resultId no null
    * Si no hay entrevistas o todas tienen resultId null → usar 'Pendiente' (id=1)
    * Si hay múltiples entrevistas, usar la más reciente
```

**Estructura de respuesta:**
```typescript
[
  {
    candidateId: number,
    applicationId: number,
    fullName: string, // firstName + lastName
    currentInterviewStep: string, // nombre del paso
    averageScore: number | null, // promedio de scores
    currentResultId: number, // ID del resultado actual
    currentResultName: string, // nombre del resultado (Pendiente, En Revisión, etc.)
    interviews: [
      {
        id: number,
        interviewDate: Date,
        score: number | null,
        resultId: number | null,
        resultName: string | null
      }
    ]
  }
]
```

**Validaciones:**
- Validar que positionId sea un número válido
- Validar que la posición exista
- Si no hay aplicaciones, retornar array vacío

**1.2. Controlador: `getCandidatesByPositionController`**

**Funcionalidad:**
- Extraer `id` de los parámetros de la ruta
- Validar formato del ID
- Llamar al servicio `getCandidatesByPosition`
- Manejar errores y retornar respuestas apropiadas
- Status codes:
  - 200: Éxito
  - 400: ID inválido o posición no existe
  - 500: Error del servidor

**1.3. Ruta: Agregar a `positionRoutes.ts`**

```typescript
router.get('/:id/candidates', getCandidatesByPositionController);
```

**Orden importante:** Esta ruta debe ir ANTES de `/:id` para evitar conflictos de routing.

---

### **TAREA 2: Backend - Obtener todos los resultados de entrevista**

#### Descripción
Crear endpoint para obtener todos los valores de `InterviewResult` (necesario para las columnas del Kanban).

#### Archivos a crear:
- `backend/src/application/services/interviewResultService.ts`
- `backend/src/presentation/controllers/interviewResultController.ts`
- `backend/src/routes/interviewResultRoutes.ts`

#### Detalles técnicos:

**2.1. Servicio: `getAllInterviewResults()`**

**Lógica:**
```typescript
- Obtener todos los registros de InterviewResult
- Ordenar por id (ascendente)
- Retornar: [{ id, name, description }]
```

**2.2. Controlador: `getAllInterviewResultsController`**

**2.3. Ruta: `GET /interview-results`**

**Registrar en `backend/src/index.ts`**

---

### **TAREA 3: Frontend - Crear servicio para obtener candidatos por posición**

#### Descripción
Crear servicio en el frontend para consumir el nuevo endpoint.

#### Archivo a crear:
- `frontend/src/services/positionService.js` (agregar método) o crear nuevo servicio

#### Detalles técnicos:

**3.1. Método: `getCandidatesByPosition(positionId)`**

```javascript
export const getCandidatesByPosition = async (positionId) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/positions/${positionId}/candidates`);
        return response.data;
    } catch (error) {
        console.error('Error al obtener candidatos por posición:', error);
        throw new Error('Error al obtener los candidatos');
    }
};
```

**3.2. Método: `getAllInterviewResults()`**

```javascript
export const getAllInterviewResults = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/interview-results`);
        return response.data;
    } catch (error) {
        console.error('Error al obtener resultados de entrevista:', error);
        throw new Error('Error al obtener los resultados de entrevista');
    }
};
```

---

### **TAREA 4: Frontend - Crear componente de vista Kanban**

#### Descripción
Crear el componente principal que renderiza el tablero Kanban.

#### Archivo a crear:
- `frontend/src/components/CandidateKanbanBoard.js`

#### Detalles técnicos:

**4.1. Estructura del componente:**

```javascript
- Estado:
  * positions: [] // Lista de posiciones para el dropdown
  * selectedPositionId: null
  * candidates: [] // Candidatos obtenidos del endpoint
  * interviewResults: [] // Resultados para las columnas
  * loading: boolean
  * error: string | null

- Efectos:
  * useEffect para cargar posiciones al montar
  * useEffect para cargar interviewResults al montar
  * useEffect para cargar candidatos cuando cambia selectedPositionId

- Funciones:
  * handlePositionChange(positionId)
  * loadCandidates(positionId)
  * groupCandidatesByResult(candidates)
  * renderKanbanColumn(result, candidates)
  * renderCandidateCard(candidate)
```

**4.2. Diseño del Kanban:**

**Columnas:**
- Crear 4 columnas dinámicamente basadas en `interviewResults`
- Cada columna debe tener:
  - Título: nombre del resultado (Pendiente, En Revisión, Aceptado, Rechazado)
  - Contador de candidatos en esa columna
  - Área de tarjetas (droppable si se implementa drag & drop en el futuro)

**Tarjetas de candidato:**
Cada tarjeta debe mostrar:
- Nombre completo del candidato
- Paso actual de la entrevista
- Puntuación media (si existe, mostrar con formato: "Score: 85/100" o "Sin puntuación")
- Indicador visual del estado (color según resultado)

**4.3. Estilos:**

- Usar React-Bootstrap para el layout base
- Crear estilos CSS personalizados para el Kanban
- Diseño responsive (móvil, tablet, desktop)
- Colores diferenciados por columna:
  - Pendiente: Gris/Amarillo claro
  - En Revisión: Azul claro
  - Aceptado: Verde claro
  - Rechazado: Rojo claro

**4.4. Manejo de estados vacíos:**

- Si no hay posición seleccionada: Mostrar mensaje "Selecciona una posición"
- Si no hay candidatos: Mostrar mensaje "No hay candidatos en proceso para esta posición"
- Si hay error: Mostrar mensaje de error con opción de reintentar

---

### **TAREA 5: Frontend - Agregar ruta y navegación**

#### Descripción
Integrar la nueva vista en el sistema de rutas y menú principal.

#### Archivos a modificar:
- `frontend/src/App.js`
- `frontend/src/components/RecruiterDashboard.js`

#### Detalles técnicos:

**5.1. Agregar ruta en `App.js`:**

```javascript
import CandidateKanbanBoard from './components/CandidateKanbanBoard';

// En Routes:
<Route path="/candidates-kanban" element={<CandidateKanbanBoard />} />
```

**5.2. Agregar opción en `RecruiterDashboard.js`:**

```javascript
// Agregar nueva Card con botón:
<Col md={6}>
    <Card className="shadow p-4">
        <h5 className="mb-4">Gestión de Candidatos</h5>
        <Link to="/candidates-kanban">
            <Button variant="primary" className="btn-block">
                Ver Candidatos por Posición
            </Button>
        </Link>
    </Card>
</Col>
```

---

### **TAREA 6: Frontend - Componente de selector de posición**

#### Descripción
Crear componente reutilizable para seleccionar posición.

#### Archivo a crear (opcional):
- `frontend/src/components/PositionSelector.js`

#### Detalles técnicos:

**6.1. Componente:**

```javascript
- Props:
  * positions: [] // Lista de posiciones
  * selectedPositionId: number | null
  * onPositionChange: (positionId) => void
  * loading: boolean

- Render:
  * Select/Dropdown de React-Bootstrap
  * Opción por defecto: "Selecciona una posición"
  * Mostrar título y empresa de cada posición
  * Manejar estado de carga
```

**6.2. Integración:**

- Usar en `CandidateKanbanBoard.js`
- O implementar directamente en el componente principal

---

### **TAREA 7: Backend - Lógica para determinar estado actual del candidato**

#### Descripción
Implementar la lógica para determinar qué resultado mostrar cuando un candidato tiene múltiples entrevistas.

#### Archivo a modificar:
- `backend/src/application/services/positionService.ts` (método `getCandidatesByPosition`)

#### Detalles técnicos:

**7.1. Algoritmo de determinación de estado:**

```typescript
// Pseudocódigo:
function getCurrentResult(applicationId: number) {
  // 1. Obtener todas las entrevistas de la aplicación
  const interviews = await getInterviewsByApplication(applicationId);
  
  // 2. Filtrar solo las que tienen resultId
  const interviewsWithResult = interviews.filter(i => i.resultId !== null);
  
  // 3. Si no hay entrevistas con resultado:
  if (interviewsWithResult.length === 0) {
    return { id: 1, name: 'Pendiente' }; // ID de Pendiente
  }
  
  // 4. Ordenar por fecha descendente (más reciente primero)
  const sortedInterviews = interviewsWithResult.sort(
    (a, b) => new Date(b.interviewDate) - new Date(a.interviewDate)
  );
  
  // 5. Retornar el resultado de la entrevista más reciente
  return {
    id: sortedInterviews[0].resultId,
    name: sortedInterviews[0].result.name
  };
}
```

**7.2. Consideraciones:**

- Si hay múltiples entrevistas en el mismo día, usar la última creada (mayor ID)
- Si una entrevista tiene `resultId` null, no se considera para el estado actual
- El estado "Pendiente" es el default cuando no hay entrevistas o todas son null

---

### **TAREA 8: Backend - Cálculo de puntuación media**

#### Descripción
Calcular la puntuación media de todas las entrevistas de un candidato para una posición.

#### Archivo a modificar:
- `backend/src/application/services/positionService.ts`

#### Detalles técnicos:

**8.1. Función de cálculo:**

```typescript
async function calculateAverageScore(applicationId: number): Promise<number | null> {
  // 1. Obtener todas las entrevistas de la aplicación
  const interviews = await prisma.interview.findMany({
    where: { applicationId },
    select: { score: true }
  });
  
  // 2. Filtrar solo las que tienen score no null
  const scores = interviews
    .map(i => i.score)
    .filter(score => score !== null && score !== undefined) as number[];
  
  // 3. Si no hay scores, retornar null
  if (scores.length === 0) {
    return null;
  }
  
  // 4. Calcular promedio
  const sum = scores.reduce((acc, score) => acc + score, 0);
  const average = sum / scores.length;
  
  // 5. Redondear a 2 decimales
  return Math.round(average * 100) / 100;
}
```

**8.2. Validaciones:**

- Scores deben estar entre 0 y 100 (ya validado en el servicio de entrevistas)
- Si hay scores inválidos, excluirlos del cálculo
- Retornar null si no hay scores válidos

---

### **TAREA 9: Testing y Validación**

#### Descripción
Crear pruebas y validar la funcionalidad completa.

#### Tareas:

**9.1. Testing Backend:**

- Test unitario del servicio `getCandidatesByPosition`:
  - Caso: Posición con múltiples candidatos
  - Caso: Posición sin candidatos
  - Caso: Candidato con múltiples entrevistas
  - Caso: Cálculo correcto de puntuación media
  - Caso: Determinación correcta del estado actual

- Test del endpoint:
  - Status 200 con datos válidos
  - Status 400 con ID inválido
  - Status 404 con posición inexistente

**9.2. Testing Frontend:**

- Test del componente Kanban:
  - Renderiza correctamente con datos
  - Maneja estados vacíos
  - Maneja errores de carga
  - Actualiza al cambiar posición

**9.3. Validación Manual:**

- Probar flujo completo:
  1. Acceder desde dashboard
  2. Seleccionar posición
  3. Verificar que se cargan candidatos
  4. Verificar que aparecen en la columna correcta
  5. Verificar que la puntuación se muestra correctamente
  6. Probar con posición sin candidatos
  7. Probar con candidatos sin entrevistas

---

## 📊 Estructura de Datos

### Request
```
GET /positions/:id/candidates
```

### Response
```json
{
  "data": [
    {
      "candidateId": 1,
      "applicationId": 5,
      "fullName": "John Doe",
      "currentInterviewStep": "Initial Screening",
      "averageScore": 85.5,
      "currentResultId": 3,
      "currentResultName": "Aceptado",
      "interviews": [
        {
          "id": 10,
          "interviewDate": "2024-12-20T10:00:00Z",
          "score": 85,
          "resultId": 3,
          "resultName": "Aceptado"
        },
        {
          "id": 11,
          "interviewDate": "2024-12-21T14:00:00Z",
          "score": 86,
          "resultId": 3,
          "resultName": "Aceptado"
        }
      ]
    }
  ]
}
```

---

## 🎨 Diseño UI/UX

### Componentes Visuales

1. **Selector de Posición:**
   - Dropdown estilizado
   - Muestra: "Título - Empresa"
   - Placeholder: "Selecciona una posición..."

2. **Columnas del Kanban:**
   - Ancho: 25% cada una (4 columnas)
   - Altura: 100vh - header
   - Scroll vertical si hay muchas tarjetas
   - Header de columna con:
     - Nombre del estado
     - Contador de candidatos (badge)

3. **Tarjetas de Candidato:**
   - Ancho: ~95% del ancho de columna
   - Padding: 16px
   - Border-radius: 8px
   - Sombra sutil
   - Hover effect
   - Información:
     - Nombre (bold, tamaño grande)
     - Paso actual (texto secundario)
     - Puntuación (badge con color según valor)

4. **Estados Vacíos:**
   - Mensaje centrado
   - Icono ilustrativo
   - Color gris claro

---

## 🔄 Flujo de Usuario

```
1. Usuario accede al Dashboard
   ↓
2. Hace clic en "Gestión de Candidatos"
   ↓
3. Se carga la vista Kanban
   ↓
4. Usuario selecciona una posición del dropdown
   ↓
5. Se realiza petición GET /positions/:id/candidates
   ↓
6. Se reciben los candidatos
   ↓
7. Se agrupan por currentResultId
   ↓
8. Se renderizan en las columnas correspondientes
   ↓
9. Usuario puede cambiar de posición en cualquier momento
```

---

## ⚠️ Consideraciones Técnicas

### Performance

- **Lazy Loading:** Cargar candidatos solo cuando se selecciona una posición
- **Caching:** Considerar cachear resultados de posiciones si no cambian frecuentemente
- **Paginación:** Si hay muchos candidatos, considerar paginación (no requerido inicialmente)

### Manejo de Errores

- **Backend:****
  - Validar que positionId sea número
  - Validar que posición exista
  - Manejar errores de base de datos

- **Frontend:**
  - Mostrar mensajes de error amigables
  - Permitir reintentar la carga
  - Manejar timeouts de red

### Compatibilidad

- **Navegadores:** Chrome, Firefox, Safari, Edge (últimas 2 versiones)
- **Responsive:** Móvil (320px+), Tablet (768px+), Desktop (1024px+)

---

## 📝 Checklist de Implementación

### Backend
- [ ] Crear método `getCandidatesByPosition` en servicio
- [ ] Crear controlador `getCandidatesByPositionController`
- [ ] Agregar ruta `GET /positions/:id/candidates`
- [ ] Implementar lógica de determinación de estado actual
- [ ] Implementar cálculo de puntuación media
- [ ] Crear servicio para `InterviewResult`
- [ ] Crear controlador para `InterviewResult`
- [ ] Agregar ruta `GET /interview-results`
- [ ] Registrar rutas en `index.ts`
- [ ] Probar endpoints con Postman/Thunder Client

### Frontend
- [ ] Crear servicio `getCandidatesByPosition`
- [ ] Crear servicio `getAllInterviewResults`
- [ ] Crear componente `CandidateKanbanBoard`
- [ ] Crear componente `PositionSelector` (opcional)
- [ ] Implementar lógica de agrupación por resultado
- [ ] Implementar renderizado de columnas
- [ ] Implementar renderizado de tarjetas
- [ ] Agregar estilos CSS
- [ ] Agregar ruta en `App.js`
- [ ] Agregar opción en `RecruiterDashboard`
- [ ] Manejar estados de carga
- [ ] Manejar estados vacíos
- [ ] Manejar errores
- [ ] Probar en diferentes navegadores
- [ ] Probar responsive design

### Testing
- [ ] Tests unitarios backend
- [ ] Tests de integración endpoints
- [ ] Tests de componente frontend
- [ ] Validación manual completa
- [ ] Pruebas de performance

---

## 🚀 Estimación

- **Backend:** 8-12 horas
- **Frontend:** 12-16 horas
- **Testing:** 4-6 horas
- **Total:** 24-34 horas (~3-4 días de desarrollo)

---

## 📚 Recursos Adicionales

- [React-Bootstrap Documentation](https://react-bootstrap.github.io/)
- [React Router Documentation](https://reactrouter.com/)
- [Prisma Query Documentation](https://www.prisma.io/docs/concepts/components/prisma-client)

---

## 🔗 Dependencias

### Backend
- Ya existentes: Express, Prisma, TypeScript

### Frontend
- Ya existentes: React, React-Bootstrap, React Router, Axios
- Opcional para futuro: `react-beautiful-dnd` (drag & drop)

---

## 📌 Notas Finales

- Esta implementación es la base. En el futuro se puede agregar:
  - Drag & drop para mover candidatos entre columnas
  - Filtros adicionales
  - Búsqueda de candidatos
  - Exportación de datos
  - Actualización en tiempo real

- El diseño debe ser consistente con el resto de la aplicación
- Considerar accesibilidad (ARIA labels, keyboard navigation)

