#!/bin/bash

# Script alternativo para ejecutar el seed
# Si ts-node falla, este script compila primero y luego ejecuta

echo "🔨 Compilando seed..."
npx tsc prisma/seed.ts --outDir ./prisma-dist --module commonjs --esModuleInterop --skipLibCheck

if [ $? -eq 0 ]; then
    echo "✅ Compilación exitosa"
    echo "🌱 Ejecutando seed..."
    node prisma-dist/seed.js
    rm -rf prisma-dist
else
    echo "❌ Error en la compilación"
    exit 1
fi

