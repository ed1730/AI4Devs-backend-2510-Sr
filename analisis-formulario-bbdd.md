# Análisis: Formulario de Candidatos vs Estructura de Base de Datos

Este documento compara el formulario del frontend (`AddCandidateForm.js`) con la estructura completa de la base de datos para identificar qué tablas no se están utilizando y qué información no se está almacenando.

## Tablas Utilizadas Actualmente

### ✅ Candidate
**Campos utilizados:**
- `firstName` ✅
- `lastName` ✅
- `email` ✅
- `phone` ✅
- `address` ✅

**Estado:** Completamente utilizado

### ✅ Education
**Campos utilizados:**
- `institution` ✅
- `title` ✅
- `startDate` ✅
- `endDate` ✅
- `candidateId` ✅ (se asigna automáticamente)

**Estado:** Completamente utilizado

### ✅ WorkExperience
**Campos utilizados:**
- `company` ✅
- `position` ✅
- `description` ✅ (aunque no hay campo en el formulario, se puede enviar vacío)
- `startDate` ✅
- `endDate` ✅
- `candidateId` ✅ (se asigna automáticamente)

**Estado:** Completamente utilizado (nota: el campo `description` no tiene input en el formulario)

### ⚠️ Resume
**Campos utilizados:**
- `filePath` ✅
- `fileType` ✅
- `candidateId` ✅ (se asigna automáticamente)

**Campos NO utilizados:**
- `uploadDate` ❌ (no se está guardando, aunque puede generarse automáticamente en la BD)

**Estado:** Parcialmente utilizado

---

## Tablas NO Utilizadas

### ❌ Application
**Descripción:** Esta es la tabla más importante que NO se está utilizando. Relaciona un candidato con una posición y rastrea el estado de su aplicación.

**Campos que deberían utilizarse:**
- `positionId` - ID de la posición a la que se postula
- `candidateId` - ID del candidato (se asignaría automáticamente)
- `applicationDate` - Fecha de la aplicación
- `currentInterviewStep` - Paso actual del proceso de entrevista
- `notes` - Notas sobre la aplicación

**Impacto:** 
- **CRÍTICO**: No se puede relacionar un candidato con una posición de trabajo
- No se puede rastrear a qué posición se postuló el candidato
- No se puede iniciar el proceso de entrevistas

### ❌ Position
**Descripción:** Representa las posiciones de trabajo disponibles.

**Campos disponibles:**
- `id`, `companyId`, `interviewFlowId`, `title`, `description`, `status`, `isVisible`, `location`, `jobDescription`, `requirements`, `responsibilities`, `salaryMin`, `salaryMax`, `employmentType`, `benefits`, `companyDescription`, `applicationDeadline`, `contactInfo`

**Impacto:**
- No se puede seleccionar una posición desde el formulario
- No hay forma de saber a qué posición se está postulando el candidato

### ❌ Company
**Descripción:** Representa las empresas que ofrecen posiciones.

**Impacto:**
- No se utiliza directamente, pero es necesaria para crear posiciones

### ❌ Employee
**Descripción:** Representa los empleados de las empresas que pueden conducir entrevistas.

**Impacto:**
- No se utiliza en el flujo de creación de candidatos

### ❌ InterviewType
**Descripción:** Define los tipos de entrevistas disponibles (técnica, cultural, etc.).

**Impacto:**
- No se utiliza en el flujo de creación de candidatos

### ❌ InterviewFlow
**Descripción:** Define el flujo completo de entrevistas para una posición.

**Impacto:**
- No se utiliza en el flujo de creación de candidatos

### ❌ InterviewStep
**Descripción:** Representa cada paso individual dentro de un flujo de entrevista.

**Impacto:**
- No se utiliza en el flujo de creación de candidatos

### ❌ Interview
**Descripción:** Registra las entrevistas realizadas, incluyendo resultados y puntuaciones.

**Impacto:**
- No se utiliza en el flujo de creación de candidatos

---

## Información No Almacenada

### 1. Relación Candidato-Posición (Application)
**Problema:** El formulario no permite seleccionar a qué posición se está postulando el candidato.

**Solución necesaria:**
- Agregar un campo de selección (dropdown) para elegir una posición
- Crear un endpoint para obtener las posiciones disponibles
- Modificar el servicio para crear un registro en la tabla `Application` cuando se crea un candidato

### 2. Fecha de Subida del CV (uploadDate)
**Problema:** El campo `uploadDate` en la tabla `Resume` no se está estableciendo explícitamente.

**Solución necesaria:**
- Agregar `uploadDate: new Date()` al crear el Resume en el servicio

### 3. Descripción en WorkExperience
**Problema:** Aunque el modelo `WorkExperience` tiene un campo `description`, el formulario no incluye un input para este campo.

**Solución necesaria:**
- Agregar un campo de texto (textarea) para la descripción en el formulario de experiencias laborales

---

## Resumen de Impacto

### Tablas Utilizadas: 4 de 12 (33%)
- ✅ Candidate
- ✅ Education
- ✅ WorkExperience
- ⚠️ Resume (parcial)

### Tablas No Utilizadas: 8 de 12 (67%)
- ❌ Application (CRÍTICO - impide relacionar candidato con posición)
- ❌ Position (CRÍTICO - necesario para Application)
- ❌ Company (necesario para Position)
- ❌ Employee
- ❌ InterviewType
- ❌ InterviewFlow
- ❌ InterviewStep
- ❌ Interview

### Funcionalidad Faltante Crítica

1. **No se puede asociar un candidato con una posición de trabajo**
   - El sistema no puede rastrear a qué posición se postuló el candidato
   - No se puede iniciar el proceso de entrevistas
   - No se puede gestionar el estado de la aplicación

2. **No hay gestión del proceso de entrevistas**
   - No se puede crear entrevistas
   - No se puede rastrear el progreso del candidato en el proceso
   - No se pueden registrar resultados y puntuaciones

---

## Recomendaciones

### Prioridad Alta
1. **Implementar selección de posición en el formulario**
   - Crear endpoint GET `/positions` para obtener posiciones disponibles
   - Agregar campo de selección en el formulario
   - Modificar el servicio para crear `Application` al crear candidato

2. **Corregir campo uploadDate en Resume**
   - Establecer `uploadDate` automáticamente al crear el Resume

### Prioridad Media
3. **Agregar campo description en WorkExperience**
   - Agregar textarea en el formulario para descripción de experiencia laboral

### Prioridad Baja
4. **Implementar gestión completa de entrevistas**
   - Crear interfaces para gestionar entrevistas
   - Implementar flujos de entrevista
   - Agregar funcionalidad para empleados y entrevistadores

