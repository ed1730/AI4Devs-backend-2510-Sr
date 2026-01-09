# Solución al Error de ts-node al Ejecutar el Seed

## 🔴 Error Encontrado

```
Error: Debug Failure. False expression: Non-string value passed to `ts.resolveTypeReferenceDirective`
```

Este error ocurre por incompatibilidad entre `ts-node` y la versión de TypeScript.

## ✅ Soluciones Implementadas

### Solución 1: Configuración Actualizada (Recomendada)

He actualizado `tsconfig.json` y `package.json` con la configuración correcta:

**tsconfig.json:**
- Agregada configuración de `ts-node` con `transpileOnly: true`
- Incluido `prisma/**/*.ts` en el include
- Agregado `resolveJsonModule: true`

**package.json:**
- Agregado script `prisma:seed`
- Agregado script `seed`
- Configurado `prisma.seed` para uso con `prisma db seed`

### Solución 2: Ejecutar el Seed

**Opción A: Usar el script de npm (Recomendado)**
```bash
cd backend
npm run seed
```

**Opción B: Usar Prisma directamente**
```bash
cd backend
npx prisma db seed
```

**Opción C: Usar ts-node directamente con flags**
```bash
cd backend
npx ts-node --transpile-only prisma/seed.ts
```

**Opción D: Compilar y ejecutar (si ts-node falla)**
```bash
cd backend
# Compilar el seed
npx tsc prisma/seed.ts --outDir ./temp --module commonjs --esModuleInterop --skipLibCheck
# Ejecutar
node temp/seed.js
# Limpiar
rm -rf temp
```

**Opción E: Usar el script alternativo**
```bash
cd backend
bash run-seed.sh
```

## 🔧 Si el Error Persiste

### Actualizar ts-node
```bash
cd backend
npm install --save-dev ts-node@latest
```

### O usar tsx (alternativa más moderna)
```bash
cd backend
npm install --save-dev tsx
```

Luego actualizar el script en `package.json`:
```json
"prisma:seed": "tsx prisma/seed.ts"
```

## 📋 Verificación Post-Seed

Después de ejecutar el seed, verifica:

1. **Posiciones publicadas:**
```sql
SELECT id, title, status, "isVisible" 
FROM "Position" 
WHERE status = 'Published' AND "isVisible" = true;
```

2. **Endpoint de posiciones:**
```bash
curl http://localhost:3010/positions/available
```

3. **Formulario frontend:**
- Debe mostrar 4 posiciones en el selector

## 🎯 Resultado Esperado

Después de ejecutar el seed correctamente:
- ✅ 4 posiciones con `status: 'Published'` e `isVisible: true`
- ✅ Estructura completa de datos (empresas, flujos, pasos, empleados)
- ✅ Las posiciones aparecen en el selector del formulario

