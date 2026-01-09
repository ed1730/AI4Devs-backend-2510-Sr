# Resumen: Migración InterviewResult

## 🎯 Objetivo

Refactorizar el campo `result` de la tabla `Interview` de un String libre a una foreign key a una nueva tabla `InterviewResult` que almacena los valores predefinidos.

## 📋 Cambios Realizados

### 1. Nueva Tabla: InterviewResult

**Campos:**
- `id` (Int, PK, autoincrement)
- `name` (String, unique) - Nombre del resultado
- `description` (String?, nullable) - Descripción opcional

**Valores por defecto creados:**
1. **Pendiente** - La entrevista está pendiente de realizarse o evaluación
2. **En Revisión** - La entrevista está siendo revisada
3. **Aceptado** - El candidato ha sido aceptado en esta etapa
4. **Rechazado** - El candidato ha sido rechazado en esta etapa

### 2. Modificación de la Tabla Interview

**Antes:**
```prisma
model Interview {
  result String?  // Campo de texto libre
}
```

**Después:**
```prisma
model Interview {
  resultId Int?
  result   InterviewResult? @relation(fields: [resultId], references: [id])
}
```

### 3. Migración de Datos

La migración SQL realiza:
1. ✅ Crea la tabla `InterviewResult`
2. ✅ Inserta los 4 valores por defecto
3. ✅ Agrega la columna `resultId` a `Interview`
4. ✅ Crea la foreign key
5. ✅ Migra los datos existentes:
   - `'Aprobado'`, `'Passed'`, `'Approved'` → `Aceptado` (id=3)
   - `'Rechazado'`, `'Rejected'` → `Rechazado` (id=4)
   - `'Pendiente'`, `'Pending'` → `Pendiente` (id=1)
   - Valores NULL o desconocidos → `Pendiente` (id=1)
6. ✅ Elimina la columna `result` antigua

## 📁 Archivos Modificados

### Schema y Migración
- ✅ `backend/prisma/schema.prisma` - Agregado modelo `InterviewResult`, modificado `Interview`
- ✅ `backend/prisma/migrations/20260109000615_add_interview_result_table/migration.sql` - Migración SQL completa

### Modelos de Dominio
- ✅ `backend/src/domain/models/InterviewResult.ts` - Nuevo modelo creado
- ✅ `backend/src/domain/models/Interview.ts` - Actualizado para usar `resultId`

### Servicios
- ✅ `backend/src/application/services/interviewService.ts` - Actualizado para trabajar con `resultId` y soportar conversión de nombres a IDs

### Seed
- ✅ `backend/prisma/seed.ts` - Actualizado para crear `InterviewResult` y usar `resultId` en entrevistas

## 🔄 Compatibilidad hacia Atrás

El servicio `interviewService.ts` mantiene compatibilidad temporal:
- Acepta `result` como string (nombre) y lo convierte automáticamente a `resultId`
- También acepta `resultId` directamente
- Retorna ambos campos en las consultas (resultId y result con el objeto completo)

## 🚀 Cómo Aplicar la Migración

### Opción 1: Usar Prisma Migrate (Recomendado)
```bash
cd backend
npx prisma migrate dev --name add_interview_result_table
```

### Opción 2: Aplicar migración existente
```bash
cd backend
npx prisma migrate deploy
```

### Opción 3: Ejecutar SQL manualmente
```bash
cd backend
psql -U LTIdbUser -d LTIdb -f prisma/migrations/20260109000615_add_interview_result_table/migration.sql
```

## ✅ Verificación Post-Migración

### 1. Verificar que la tabla existe
```sql
SELECT * FROM "InterviewResult";
```

**Resultado esperado:** 4 filas (Pendiente, En Revisión, Aceptado, Rechazado)

### 2. Verificar que las entrevistas tienen resultId
```sql
SELECT i.id, i."resultId", ir.name as result_name
FROM "Interview" i
LEFT JOIN "InterviewResult" ir ON i."resultId" = ir.id;
```

**Resultado esperado:** Todas las entrevistas deben tener `resultId` asignado (preferiblemente 1 para Pendiente si no tenían resultado)

### 3. Verificar que la columna result fue eliminada
```sql
SELECT column_name 
FROM information_schema.columns 
WHERE table_name = 'Interview' AND column_name = 'result';
```

**Resultado esperado:** 0 filas (la columna no existe)

## 📝 Notas Importantes

1. **Migración de datos automática**: Todos los registros existentes se migran automáticamente a `Pendiente` si no tenían resultado o a los valores correspondientes si tenían.

2. **Valores por defecto**: Los 4 valores están hardcodeados en la migración. Si necesitas agregar más, crea una nueva migración.

3. **Validación**: El servicio valida que el `resultId` exista antes de guardar.

4. **Regenerar Prisma Client**: Después de aplicar la migración, regenera el cliente:
   ```bash
   npx prisma generate
   ```

## 🔧 Próximos Pasos

1. ✅ Aplicar la migración a la base de datos
2. ✅ Regenerar Prisma Client: `npx prisma generate`
3. ✅ Actualizar el frontend si usa el campo `result` directamente
4. ✅ Probar los endpoints de entrevistas
5. ✅ Verificar que las consultas retornan el objeto `result` completo

## 📊 Impacto en el Código

### Endpoints Afectados
- `PUT /interviews/:id` - Ahora acepta `resultId` o `result` (nombre)
- `GET /interviews/:id` - Retorna `resultId` y objeto `result` completo
- `GET /interviews/application/:applicationId` - Retorna `result` completo
- `GET /interviews/employee/:employeeId` - Retorna `result` completo

### Cambios en el Frontend (si aplica)
Si el frontend envía `result` como string, seguirá funcionando gracias a la compatibilidad hacia atrás. Sin embargo, se recomienda actualizar para usar `resultId`.

