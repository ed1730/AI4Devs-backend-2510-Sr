# Análisis de Base de Datos y Migraciones para Datos Predefinidos

Este documento analiza la base de datos, la compara con el formulario de registro y documenta las migraciones/correcciones necesarias para que las posiciones aparezcan correctamente en el selector del formulario.

## Análisis del Formulario de Registro

El formulario `AddCandidateForm.js` requiere:
- **Selector de posición**: Obtiene posiciones desde `GET /positions/available`
- **Filtro aplicado**: Solo posiciones con `isVisible: true` y `status: 'Published'`
- **Campos mostrados**: `id`, `title`, `company`, `location`

## Problemas Identificados en el Seed Original

### 1. ❌ Status Incorrecto en Posiciones
**Problema:**
- Las posiciones se creaban con `status: 'Open'`
- El validador y el servicio esperan: `'Draft'`, `'Published'`, o `'Closed'`
- Para aparecer en el formulario, debe ser `'Published'`

**Impacto:**
- Las posiciones NO aparecían en el selector del formulario
- El endpoint `/positions/available` retornaba array vacío

### 2. ❌ Orden Incorrecto de Creación
**Problema:**
- Las posiciones se creaban ANTES de los pasos de entrevista
- Las posiciones requieren un `interviewFlowId` con pasos definidos
- Si se crea una posición sin pasos, al crear una Application falla al obtener el primer paso

**Impacto:**
- Error al crear Application: "El flujo de entrevista de la posición no tiene pasos definidos"

### 3. ❌ OrderIndex Duplicado
**Problema:**
- `interviewStep3` tenía `orderIndex: 2` (igual que `interviewStep2`)
- El validador requiere que `orderIndex` sea único dentro de un flujo

**Impacto:**
- Posible error de validación al crear pasos
- Confusión en el orden del flujo

### 4. ❌ Falta de Datos para Pruebas
**Problema:**
- Solo 2 posiciones de ejemplo
- Solo 1 empresa
- Solo 1 flujo de entrevista con pasos completos

**Impacto:**
- Limitado para pruebas del sistema completo

## Correcciones Implementadas

### ✅ 1. Seed Actualizado con Orden Correcto

**Orden de creación:**
1. **Companies** → Base para todo
2. **InterviewTypes** → Tipos de entrevista reutilizables
3. **InterviewFlows** → Flujos de proceso
4. **InterviewSteps** → Pasos dentro de los flujos (CRÍTICO: antes de posiciones)
5. **Employees** → Entrevistadores
6. **Positions** → Con `status: 'Published'` e `isVisible: true`
7. **Candidates** → Para pruebas
8. **Applications** → Para pruebas
9. **Interviews** → Para pruebas

### ✅ 2. Uso de `upsert` en lugar de `create`

**Ventajas:**
- No falla si los datos ya existen
- Permite re-ejecutar el seed sin errores
- Actualiza datos existentes si es necesario

**Ejemplo:**
```typescript
const position1 = await prisma.position.upsert({
  where: { id: 1 },
  update: {
    status: 'Published', // Actualiza si existe
    isVisible: true,
  },
  create: {
    // Crea si no existe
    status: 'Published',
    isVisible: true,
    // ... resto de campos
  },
});
```

### ✅ 3. Posiciones con Status Correcto

**Antes:**
```typescript
status: 'Open', // ❌ No válido
```

**Después:**
```typescript
status: 'Published', // ✅ Válido y visible
isVisible: true,     // ✅ Visible en el formulario
```

### ✅ 4. OrderIndex Corregido

**Antes:**
```typescript
interviewStep2: orderIndex: 2
interviewStep3: orderIndex: 2 // ❌ Duplicado
```

**Después:**
```typescript
interviewStep1: orderIndex: 1
interviewStep2: orderIndex: 2
interviewStep3: orderIndex: 3 // ✅ Corregido
```

### ✅ 5. Datos de Ejemplo Ampliados

**Nuevos datos creados:**
- **2 empresas**: LTI, TechCorp
- **3 tipos de entrevista**: HR, Technical, Hiring Manager
- **3 flujos de entrevista**: Development, Data Science, Full-Stack
- **7 pasos de entrevista**: Distribuidos en los 3 flujos
- **3 empleados**: Para diferentes empresas
- **4 posiciones PUBLICADAS**: Todas visibles en el formulario
  - Software Engineer (LTI, Remote)
  - Data Scientist (LTI, Remote)
  - Full-Stack Developer (TechCorp, Barcelona)
  - Backend Developer (TechCorp, Madrid)

## Tablas que Requieren Datos Predefinidos

### 🔴 CRÍTICAS (Necesarias para el formulario)

1. **Position**
   - **Razón**: Se muestran en el selector del formulario
   - **Requisitos**: `status: 'Published'`, `isVisible: true`
   - **Dependencias**: Company, InterviewFlow (con pasos)

2. **Company**
   - **Razón**: Requerida para crear posiciones
   - **Dependencias**: Ninguna

3. **InterviewFlow**
   - **Razón**: Requerido para crear posiciones
   - **Dependencias**: Ninguna (pero debe tener pasos)

4. **InterviewStep**
   - **Razón**: Requerido para crear Applications (se necesita el primer paso)
   - **Dependencias**: InterviewFlow, InterviewType

5. **InterviewType**
   - **Razón**: Requerido para crear pasos de entrevista
   - **Dependencias**: Ninguna

### 🟡 OPCIONALES (Para funcionalidad completa)

6. **Employee**
   - **Razón**: Necesario para programar entrevistas
   - **Dependencias**: Company

## Estructura de Dependencias

```
Company (sin dependencias)
  └── Employee
  └── Position
       └── InterviewFlow
            └── InterviewStep
                 └── InterviewType
```

**Orden de creación correcto:**
1. Company
2. InterviewType
3. InterviewFlow
4. InterviewStep (usa InterviewFlow + InterviewType)
5. Employee (usa Company)
6. Position (usa Company + InterviewFlow)
7. Candidate (sin dependencias)
8. Application (usa Position + Candidate + InterviewStep)
9. Interview (usa Application + InterviewStep + Employee)

## Cómo Ejecutar el Seed

### Opción 1: Ejecutar seed directamente
```bash
cd backend
npx ts-node prisma/seed.ts
```

### Opción 2: Usar script de package.json (si está configurado)
```bash
cd backend
npm run seed
```

### Opción 3: Con Prisma Studio (para verificar)
```bash
cd backend
npx prisma studio
```

## Verificación Post-Seed

### 1. Verificar que las posiciones están publicadas
```sql
SELECT id, title, status, "isVisible" 
FROM "Position" 
WHERE status = 'Published' AND "isVisible" = true;
```

**Resultado esperado:** Al menos 4 posiciones

### 2. Verificar que los flujos tienen pasos
```sql
SELECT f.id, f.description, COUNT(s.id) as steps_count
FROM "InterviewFlow" f
LEFT JOIN "InterviewStep" s ON s."interviewFlowId" = f.id
GROUP BY f.id, f.description;
```

**Resultado esperado:** Todos los flujos deben tener al menos 1 paso

### 3. Verificar endpoint de posiciones disponibles
```bash
curl http://localhost:3010/positions/available
```

**Resultado esperado:** Array con al menos 4 posiciones

### 4. Probar el formulario
1. Iniciar frontend: `cd frontend && npm start`
2. Navegar al formulario de registro
3. Verificar que el selector de posición muestra las 4 posiciones

## Migraciones vs Seed

### Migraciones (Prisma Migrate)
- **Propósito**: Cambiar la estructura de la base de datos (esquema)
- **Cuándo usar**: Al modificar `schema.prisma`
- **Comando**: `npx prisma migrate dev`

### Seed (Datos Iniciales)
- **Propósito**: Poblar la base de datos con datos de ejemplo
- **Cuándo usar**: Después de crear las migraciones
- **Comando**: `npx ts-node prisma/seed.ts`

**En este caso:** No necesitamos migraciones nuevas, solo actualizar el seed porque:
- El esquema ya está correcto
- Solo necesitamos datos predefinidos con valores correctos
- El seed actualizado corrige los problemas identificados

## Resumen de Cambios en seed.ts

| Aspecto | Antes | Después |
|---------|-------|---------|
| **Status de posiciones** | `'Open'` ❌ | `'Published'` ✅ |
| **Orden de creación** | Posiciones antes de pasos ❌ | Pasos antes de posiciones ✅ |
| **OrderIndex** | Duplicado (2, 2) ❌ | Secuencial (1, 2, 3) ✅ |
| **Método de creación** | `create` (falla si existe) ❌ | `upsert` (idempotente) ✅ |
| **Cantidad de datos** | 2 posiciones | 4 posiciones ✅ |
| **Empresas** | 1 | 2 ✅ |
| **Flujos** | 2 | 3 ✅ |
| **Pasos** | 3 | 7 ✅ |

## Próximos Pasos

1. ✅ Ejecutar el seed actualizado
2. ✅ Verificar que las posiciones aparecen en el formulario
3. ✅ Probar el registro de un candidato con posición
4. ✅ Verificar que se crea la Application automáticamente

## Notas Importantes

- **El seed es idempotente**: Puede ejecutarse múltiples veces sin errores
- **Los datos de prueba pueden eliminarse**: Los candidatos, aplicaciones e entrevistas son opcionales
- **Las posiciones son críticas**: Deben existir con `status: 'Published'` para que el formulario funcione
- **Los pasos son críticos**: Cada flujo debe tener al menos un paso para que las Applications se creen correctamente

