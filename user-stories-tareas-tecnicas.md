# User Stories y Tareas Técnicas - Sistema Completo de Gestión de Talento

Este documento contiene las User Stories y tareas técnicas necesarias para implementar un sistema completo de gestión de talento que utilice las 12 tablas de la base de datos y permita el seguimiento completo de entrevistas y posiciones.

---

## Épica 1: Gestión de Candidatos y Aplicaciones

### US-1.1: Como reclutador, quiero que un candidato pueda seleccionar la posición a la que se postula al registrarse, para poder rastrear sus aplicaciones

**Prioridad:** 🔴 CRÍTICA  
**Estimación:** 8 puntos

**Criterios de Aceptación:**
- El formulario de candidato debe incluir un dropdown para seleccionar una posición
- Al crear un candidato, se debe crear automáticamente un registro en la tabla `Application`
- La fecha de aplicación debe establecerse automáticamente
- El paso inicial de entrevista debe asignarse automáticamente (primer paso del flujo)

**Tareas Técnicas:**
1. **Backend - Endpoint para obtener posiciones disponibles**
   - Crear servicio `positionService.ts` con método `getAvailablePositions()`
   - Crear controlador `positionController.ts` con método `getPositions()`
   - Crear ruta GET `/positions` en `positionRoutes.ts`
   - Filtrar solo posiciones con `isVisible: true` y `status: 'Published'`
   - Retornar `id`, `title`, `company`, `location` para el dropdown

2. **Backend - Modificar servicio de candidatos**
   - Modificar `candidateService.ts` para aceptar `positionId` en `candidateData`
   - Crear modelo `Application` después de crear el candidato
   - Obtener el primer `InterviewStep` del flujo de la posición
   - Establecer `applicationDate: new Date()`
   - Establecer `currentInterviewStep` al primer paso del flujo

3. **Backend - Validación de posición**
   - Agregar validación en `validator.ts` para `positionId` (debe existir y estar visible)
   - Validar que la posición tenga un flujo de entrevistas asociado

4. **Frontend - Modificar formulario de candidatos**
   - Agregar estado para cargar posiciones disponibles
   - Crear componente de selección (Select/Dropdown) para posiciones
   - Cargar posiciones al montar el componente (useEffect)
   - Agregar campo `positionId` al estado del candidato
   - Incluir `positionId` en el payload al enviar el formulario

5. **Frontend - Servicio para obtener posiciones**
   - Crear `positionService.js` con método `getPositions()`
   - Manejar errores y estados de carga

---

### US-1.2: Como reclutador, quiero ver todas las aplicaciones de un candidato, para conocer su historial de postulaciones

**Prioridad:** 🟡 ALTA  
**Estimación:** 5 puntos

**Criterios de Aceptación:**
- Debe existir un endpoint para obtener todas las aplicaciones de un candidato
- Cada aplicación debe mostrar: posición, fecha, estado actual, paso de entrevista
- Debe poder filtrarse por estado (activa, completada, rechazada)

**Tareas Técnicas:**
1. **Backend - Endpoint GET candidato con aplicaciones**
   - Modificar `findCandidateById` para incluir `applications` con relaciones
   - Incluir información de `position`, `currentInterviewStep`, `interviews`
   - Retornar datos estructurados

2. **Frontend - Vista de aplicaciones del candidato**
   - Crear componente `CandidateApplications.js`
   - Mostrar lista de aplicaciones con información relevante
   - Agregar navegación desde el detalle del candidato

---

### US-1.3: Como reclutador, quiero agregar una descripción a las experiencias laborales del candidato, para tener más contexto sobre su experiencia

**Prioridad:** 🟢 MEDIA  
**Estimación:** 2 puntos

**Tareas Técnicas:**
1. **Frontend - Agregar campo description**
   - Agregar textarea en el formulario de `WorkExperience`
   - Actualizar estado para incluir `description`
   - Validar longitud máxima (200 caracteres)

2. **Backend - Validación**
   - Verificar que `description` se guarde correctamente (ya existe en el modelo)

---

### US-1.4: Como sistema, quiero registrar automáticamente la fecha de subida del CV, para tener un historial completo

**Prioridad:** 🟢 MEDIA  
**Estimación:** 1 punto

**Tareas Técnicas:**
1. **Backend - Establecer uploadDate**
   - Modificar `candidateService.ts` al crear `Resume`
   - Establecer `uploadDate: new Date()` explícitamente

---

## Épica 2: Gestión de Empresas y Empleados

### US-2.1: Como administrador, quiero gestionar empresas, para poder crear posiciones asociadas a ellas

**Prioridad:** 🟡 ALTA  
**Estimación:** 5 puntos

**Criterios de Aceptación:**
- Debe poder crear, listar, editar y eliminar empresas
- El nombre de la empresa debe ser único
- Debe validarse que no se elimine una empresa con posiciones activas

**Tareas Técnicas:**
1. **Backend - Servicio de empresas**
   - Crear `companyService.ts` con métodos: `createCompany()`, `getAllCompanies()`, `getCompanyById()`, `updateCompany()`, `deleteCompany()`
   - Validar nombre único
   - Validar que no tenga posiciones antes de eliminar

2. **Backend - Controlador y rutas**
   - Crear `companyController.ts` con todos los métodos CRUD
   - Crear `companyRoutes.ts` con rutas RESTful
   - Agregar validaciones de entrada

3. **Frontend - Interfaz de gestión de empresas**
   - Crear componente `CompanyManagement.js`
   - Formulario para crear/editar empresa
   - Tabla para listar empresas
   - Confirmación antes de eliminar

---

### US-2.2: Como administrador, quiero gestionar empleados de una empresa, para asignarlos como entrevistadores

**Prioridad:** 🟡 ALTA  
**Estimación:** 6 puntos

**Criterios de Aceptación:**
- Debe poder crear, listar, editar y desactivar empleados
- Cada empleado debe estar asociado a una empresa
- El email debe ser único
- Debe poder activar/desactivar empleados sin eliminarlos

**Tareas Técnicas:**
1. **Backend - Servicio de empleados**
   - Crear `employeeService.ts` con métodos CRUD
   - Validar email único
   - Validar que la empresa exista
   - Implementar soft delete con `isActive: false`

2. **Backend - Controlador y rutas**
   - Crear `employeeController.ts`
   - Crear `employeeRoutes.ts`
   - Endpoint para obtener empleados por empresa

3. **Frontend - Interfaz de gestión de empleados**
   - Crear componente `EmployeeManagement.js`
   - Formulario con selector de empresa
   - Tabla con filtro por empresa
   - Toggle para activar/desactivar

---

## Épica 3: Gestión de Tipos y Flujos de Entrevista

### US-3.1: Como administrador, quiero gestionar tipos de entrevista, para definir diferentes modalidades (técnica, cultural, HR, etc.)

**Prioridad:** 🟡 ALTA  
**Estimación:** 4 puntos

**Criterios de Aceptación:**
- Debe poder crear, listar, editar y eliminar tipos de entrevista
- Cada tipo debe tener nombre y descripción opcional
- No debe poder eliminarse si está en uso en algún paso de entrevista

**Tareas Técnicas:**
1. **Backend - Servicio de tipos de entrevista**
   - Crear `interviewTypeService.ts` con métodos CRUD
   - Validar que no esté en uso antes de eliminar

2. **Backend - Controlador y rutas**
   - Crear `interviewTypeController.ts`
   - Crear `interviewTypeRoutes.ts`

3. **Frontend - Interfaz de gestión**
   - Crear componente `InterviewTypeManagement.js`
   - Formulario simple con nombre y descripción

---

### US-3.2: Como administrador, quiero crear flujos de entrevista, para definir el proceso completo que seguirán los candidatos

**Prioridad:** 🟡 ALTA  
**Estimación:** 8 puntos

**Criterios de Aceptación:**
- Debe poder crear, listar, editar y eliminar flujos
- Cada flujo debe tener una descripción
- Debe poder visualizar los pasos asociados al flujo
- No debe poder eliminarse si está en uso en alguna posición

**Tareas Técnicas:**
1. **Backend - Servicio de flujos**
   - Crear `interviewFlowService.ts` con métodos CRUD
   - Incluir pasos asociados al obtener un flujo
   - Validar que no esté en uso antes de eliminar

2. **Backend - Controlador y rutas**
   - Crear `interviewFlowController.ts`
   - Crear `interviewFlowRoutes.ts`

3. **Frontend - Interfaz de gestión**
   - Crear componente `InterviewFlowManagement.js`
   - Formulario para crear/editar flujo
   - Vista de pasos asociados (solo lectura inicial)

---

### US-3.3: Como administrador, quiero gestionar los pasos de un flujo de entrevista, para definir el orden y tipo de cada etapa

**Prioridad:** 🟡 ALTA  
**Estimación:** 8 puntos

**Criterios de Aceptación:**
- Debe poder agregar, editar, eliminar y reordenar pasos dentro de un flujo
- Cada paso debe tener: nombre, tipo de entrevista, orden
- El orden debe ser único dentro de un flujo
- Debe poder arrastrar y soltar para reordenar

**Tareas Técnicas:**
1. **Backend - Servicio de pasos**
   - Crear `interviewStepService.ts` con métodos CRUD
   - Validar `orderIndex` único dentro del flujo
   - Método para reordenar pasos
   - Validar que no esté en uso antes de eliminar

2. **Backend - Controlador y rutas**
   - Crear `interviewStepController.ts`
   - Crear `interviewStepRoutes.ts`
   - Endpoint POST `/interview-steps/reorder` para reordenar

3. **Frontend - Interfaz de gestión**
   - Crear componente `InterviewStepManagement.js`
   - Formulario con selector de flujo y tipo de entrevista
   - Lista ordenable (drag and drop)
   - Validación de orden único

---

## Épica 4: Gestión de Posiciones

### US-4.1: Como reclutador, quiero crear y gestionar posiciones de trabajo, para publicarlas y recibir aplicaciones

**Prioridad:** 🔴 CRÍTICA  
**Estimación:** 10 puntos

**Criterios de Aceptación:**
- Debe poder crear, listar, editar y eliminar posiciones
- Cada posición debe estar asociada a una empresa y un flujo de entrevista
- Debe tener campos: título, descripción, ubicación, salario, requisitos, responsabilidades, beneficios, fecha límite
- Debe poder cambiar el estado (Draft, Published, Closed)
- Debe poder hacer visible/invisible la posición

**Tareas Técnicas:**
1. **Backend - Servicio de posiciones**
   - Crear `positionService.ts` con métodos CRUD completos
   - Validar que empresa y flujo existan
   - Validar fechas (deadline debe ser futura)
   - Filtrar por estado y visibilidad

2. **Backend - Controlador y rutas**
   - Crear `positionController.ts`
   - Crear `positionRoutes.ts`
   - Endpoint GET `/positions/available` para posiciones visibles
   - Endpoint PATCH `/positions/:id/status` para cambiar estado
   - Endpoint PATCH `/positions/:id/visibility` para cambiar visibilidad

3. **Backend - Validaciones**
   - Crear validador para datos de posición
   - Validar formato de fechas, rangos de salario, etc.

4. **Frontend - Interfaz completa de gestión**
   - Crear componente `PositionManagement.js`
   - Formulario completo con todos los campos
   - Selectores para empresa y flujo de entrevista
   - Editor de texto enriquecido para descripciones largas
   - Toggle para visibilidad
   - Selector de estado

5. **Frontend - Vista pública de posiciones**
   - Crear componente `PositionList.js` para mostrar posiciones disponibles
   - Filtros por ubicación, tipo de empleo, rango salarial
   - Paginación

---

### US-4.2: Como reclutador, quiero ver el detalle de una posición con todas sus aplicaciones, para gestionar el proceso de selección

**Prioridad:** 🟡 ALTA  
**Estimación:** 5 puntos

**Criterios de Aceptación:**
- Debe mostrar información completa de la posición
- Debe listar todas las aplicaciones recibidas
- Debe mostrar el estado actual de cada aplicación
- Debe poder filtrar aplicaciones por estado

**Tareas Técnicas:**
1. **Backend - Endpoint detalle de posición**
   - Modificar servicio para incluir `applications` con relaciones
   - Incluir información de candidatos y estados

2. **Frontend - Vista de detalle**
   - Crear componente `PositionDetail.js`
   - Mostrar información de la posición
   - Tabla de aplicaciones con información del candidato
   - Filtros y búsqueda

---

## Épica 5: Gestión de Aplicaciones y Seguimiento

### US-5.1: Como reclutador, quiero ver el estado actual de todas las aplicaciones, para tener una vista general del proceso de selección

**Prioridad:** 🟡 ALTA  
**Estimación:** 6 puntos

**Criterios de Aceptación:**
- Debe mostrar todas las aplicaciones con su estado actual
- Debe poder filtrar por posición, candidato, estado
- Debe mostrar el paso actual de entrevista
- Debe poder buscar por nombre de candidato o posición

**Tareas Técnicas:**
1. **Backend - Endpoint de aplicaciones**
   - Crear `applicationService.ts` con método `getAllApplications()`
   - Incluir filtros y búsqueda
   - Incluir relaciones: candidato, posición, paso actual

2. **Backend - Controlador y rutas**
   - Crear `applicationController.ts`
   - Crear `applicationRoutes.ts`
   - Endpoint GET `/applications` con query params para filtros

3. **Frontend - Dashboard de aplicaciones**
   - Crear componente `ApplicationDashboard.js`
   - Tabla con todas las aplicaciones
   - Filtros y búsqueda
   - Indicadores visuales de estado

---

### US-5.2: Como reclutador, quiero actualizar el estado de una aplicación (avanzar al siguiente paso, rechazar, aceptar), para gestionar el proceso de selección

**Prioridad:** 🔴 CRÍTICA  
**Estimación:** 8 puntos

**Criterios de Aceptación:**
- Debe poder avanzar una aplicación al siguiente paso del flujo
   - Validar que exista siguiente paso
   - Actualizar `currentInterviewStep`
- Debe poder rechazar una aplicación
   - Establecer estado final
   - Guardar motivo del rechazo en `notes`
- Debe poder aceptar una aplicación
   - Establecer estado final
   - Cerrar la posición si es necesario

**Tareas Técnicas:**
1. **Backend - Servicio de actualización**
   - Método `advanceApplication()` para avanzar al siguiente paso
   - Método `rejectApplication()` para rechazar
   - Método `acceptApplication()` para aceptar
   - Validar transiciones de estado válidas

2. **Backend - Controlador**
   - Endpoint PATCH `/applications/:id/advance`
   - Endpoint PATCH `/applications/:id/reject`
   - Endpoint PATCH `/applications/:id/accept`

3. **Frontend - Interfaz de gestión**
   - Botones de acción en el detalle de aplicación
   - Modal de confirmación para rechazar
   - Modal para agregar notas al rechazar
   - Feedback visual de cambios de estado

---

### US-5.3: Como reclutador, quiero agregar notas a una aplicación, para documentar observaciones durante el proceso

**Prioridad:** 🟢 MEDIA  
**Estimación:** 3 puntos

**Tareas Técnicas:**
1. **Backend - Actualizar notas**
   - Endpoint PATCH `/applications/:id/notes`
   - Validar longitud máxima

2. **Frontend - Editor de notas**
   - Textarea en el detalle de aplicación
   - Guardar automáticamente o con botón
   - Historial de notas (si se implementa versionado)

---

## Épica 6: Gestión de Entrevistas

### US-6.1: Como entrevistador, quiero programar una entrevista para una aplicación, para coordinar con el candidato

**Prioridad:** 🔴 CRÍTICA  
**Estimación:** 8 puntos

**Criterios de Aceptación:**
- Debe poder crear una entrevista asociada a una aplicación
- Debe seleccionar el paso de entrevista correspondiente
- Debe seleccionar el entrevistador (empleado)
- Debe establecer fecha y hora
- Debe validar que el paso de entrevista corresponda al flujo de la posición

**Tareas Técnicas:**
1. **Backend - Servicio de entrevistas**
   - Crear `interviewService.ts` con método `createInterview()`
   - Validar que la aplicación exista
   - Validar que el paso pertenezca al flujo de la posición
   - Validar que el empleado exista y esté activo
   - Validar que la fecha sea futura

2. **Backend - Controlador y rutas**
   - Crear `interviewController.ts`
   - Crear `interviewRoutes.ts`
   - Endpoint POST `/interviews`

3. **Frontend - Formulario de entrevista**
   - Crear componente `InterviewForm.js`
   - Selector de aplicación (con filtro)
   - Selector de paso de entrevista (basado en el flujo)
   - Selector de entrevistador
   - DatePicker para fecha y hora
   - Validaciones en tiempo real

---

### US-6.2: Como entrevistador, quiero registrar el resultado de una entrevista (resultado y puntuación), para evaluar al candidato

**Prioridad:** 🔴 CRÍTICA  
**Estimación:** 6 puntos

**Criterios de Aceptación:**
- Debe poder actualizar una entrevista después de realizarla
- Debe poder establecer resultado (Aprobado, Rechazado, Pendiente)
- Debe poder asignar una puntuación (0-100)
- Debe poder agregar notas sobre la entrevista
- Debe actualizar automáticamente el estado de la aplicación si corresponde

**Tareas Técnicas:**
1. **Backend - Actualizar entrevista**
   - Método `updateInterview()` en `interviewService.ts`
   - Validar rango de puntuación (0-100)
   - Validar valores de resultado permitidos
   - Lógica para avanzar aplicación si se aprueba

2. **Backend - Controlador**
   - Endpoint PATCH `/interviews/:id`
   - Endpoint GET `/interviews/:id` para obtener detalles

3. **Frontend - Formulario de evaluación**
   - Crear componente `InterviewEvaluation.js`
   - Selector de resultado
   - Input numérico para puntuación con validación
   - Textarea para notas
   - Guardar y continuar

---

### US-6.3: Como reclutador, quiero ver el historial completo de entrevistas de una aplicación, para seguir el progreso del candidato

**Prioridad:** 🟡 ALTA  
**Estimación:** 4 puntos

**Criterios de Aceptación:**
- Debe mostrar todas las entrevistas de una aplicación ordenadas por fecha
- Debe mostrar: fecha, entrevistador, paso, resultado, puntuación, notas
- Debe tener indicadores visuales del estado

**Tareas Técnicas:**
1. **Backend - Obtener entrevistas de aplicación**
   - Método `getInterviewsByApplication()` en `interviewService.ts`
   - Incluir relaciones: entrevistador, paso, tipo

2. **Frontend - Vista de historial**
   - Crear componente `InterviewHistory.js`
   - Timeline o lista ordenada
   - Badges de estado
   - Expandir para ver notas completas

---

### US-6.4: Como entrevistador, quiero ver mis entrevistas programadas, para gestionar mi agenda

**Prioridad:** 🟢 MEDIA  
**Estimación:** 5 puntos

**Criterios de Aceptación:**
- Debe mostrar todas las entrevistas del empleado
   - Próximas (futuras)
   - Completadas (pasadas)
- Debe poder filtrar por fecha
- Debe mostrar información del candidato y posición

**Tareas Técnicas:**
1. **Backend - Entrevistas por empleado**
   - Método `getInterviewsByEmployee()` en `interviewService.ts`
   - Filtrar por fecha (próximas, completadas, todas)

2. **Frontend - Vista de agenda**
   - Crear componente `InterviewCalendar.js`
   - Vista de calendario o lista
   - Filtros por fecha
   - Información del candidato y posición

---

## Épica 7: Dashboard y Reportes

### US-7.1: Como reclutador, quiero ver un dashboard con métricas del proceso de selección, para tener una visión general

**Prioridad:** 🟢 MEDIA  
**Estimación:** 8 puntos

**Criterios de Aceptación:**
- Debe mostrar:
   - Total de aplicaciones activas
   - Aplicaciones por estado
   - Entrevistas programadas hoy/próxima semana
   - Posiciones abiertas
   - Tasa de conversión
- Debe actualizarse en tiempo real

**Tareas Técnicas:**
1. **Backend - Servicio de métricas**
   - Crear `metricsService.ts`
   - Métodos para calcular estadísticas
   - Agregaciones de base de datos

2. **Backend - Endpoint de dashboard**
   - Endpoint GET `/dashboard/metrics`
   - Retornar JSON con todas las métricas

3. **Frontend - Dashboard visual**
   - Crear componente `Dashboard.js`
   - Tarjetas con métricas
   - Gráficos (usar librería como Chart.js o Recharts)
   - Actualización periódica

---

### US-7.2: Como administrador, quiero generar reportes de aplicaciones y entrevistas, para análisis y toma de decisiones

**Prioridad:** 🟢 BAJA  
**Estimación:** 10 puntos

**Criterios de Aceptación:**
- Debe poder exportar reportes en PDF o Excel
- Debe poder filtrar por fecha, posición, estado
- Debe incluir: aplicaciones, entrevistas, resultados, tiempos promedio

**Tareas Técnicas:**
1. **Backend - Generación de reportes**
   - Crear `reportService.ts`
   - Generar PDF (usar librería como PDFKit)
   - Generar Excel (usar librería como ExcelJS)
   - Endpoints para descargar reportes

2. **Frontend - Interfaz de reportes**
   - Crear componente `Reports.js`
   - Filtros de fecha y criterios
   - Botones de exportación
   - Vista previa

---

## Resumen de Prioridades

### 🔴 CRÍTICA (Implementar primero)
1. US-1.1: Selección de posición en formulario de candidato
2. US-4.1: Gestión completa de posiciones
3. US-5.2: Actualización de estado de aplicaciones
4. US-6.1: Programar entrevistas
5. US-6.2: Registrar resultados de entrevistas

### 🟡 ALTA (Segunda fase)
1. US-2.1: Gestión de empresas
2. US-2.2: Gestión de empleados
3. US-3.1, US-3.2, US-3.3: Gestión de tipos, flujos y pasos de entrevista
4. US-1.2: Ver aplicaciones de candidato
5. US-4.2: Detalle de posición con aplicaciones
6. US-5.1: Dashboard de aplicaciones
7. US-6.3: Historial de entrevistas

### 🟢 MEDIA/BAJA (Tercera fase)
1. US-1.3: Descripción en experiencias laborales
2. US-1.4: Fecha de subida de CV
3. US-5.3: Notas en aplicaciones
4. US-6.4: Agenda de entrevistador
5. US-7.1: Dashboard con métricas
6. US-7.2: Reportes

---

## Estimación Total

- **Puntos de Historia Total:** ~150 puntos
- **Sprints estimados (2 semanas cada uno):** ~8-10 sprints
- **Tiempo estimado:** 4-5 meses con un equipo de 2-3 desarrolladores

---

## Notas Técnicas Adicionales

### Validaciones Importantes
- Validar integridad referencial en todas las operaciones
- Validar estados y transiciones válidas
- Validar permisos y roles de usuario
- Validar fechas y rangos

### Consideraciones de Performance
- Implementar paginación en listados grandes
- Usar índices en base de datos para búsquedas frecuentes
- Implementar caché para datos que no cambian frecuentemente (tipos de entrevista, flujos)

### Seguridad
- Implementar autenticación y autorización
- Validar permisos por rol (admin, reclutador, entrevistador)
- Sanitizar inputs del usuario
- Validar ownership de recursos

### Testing
- Tests unitarios para servicios
- Tests de integración para endpoints
- Tests E2E para flujos críticos

