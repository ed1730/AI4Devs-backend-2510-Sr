#!/bin/bash

# Script de prueba para verificar el registro de candidatos
# Asegúrate de que el servidor backend esté corriendo en http://localhost:3010

echo "=== Prueba de Registro de Candidatos ==="
echo ""

# Colores para output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

BASE_URL="http://localhost:3010"

echo -e "${YELLOW}1. Verificando que el servidor esté corriendo...${NC}"
if curl -s -f "$BASE_URL/" > /dev/null; then
    echo -e "${GREEN}✓ Servidor está corriendo${NC}"
else
    echo -e "${RED}✗ Error: El servidor no está corriendo en $BASE_URL${NC}"
    echo "Por favor, inicia el servidor con: cd backend && npm start"
    exit 1
fi

echo ""
echo -e "${YELLOW}2. Obteniendo posiciones disponibles...${NC}"
POSITIONS_RESPONSE=$(curl -s "$BASE_URL/positions/available")
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Endpoint de posiciones funciona${NC}"
    echo "Respuesta: $POSITIONS_RESPONSE"
else
    echo -e "${RED}✗ Error al obtener posiciones${NC}"
fi

echo ""
echo -e "${YELLOW}3. Probando registro de candidato con posición...${NC}"

# Datos de prueba del candidato
CANDIDATE_DATA='{
  "firstName": "Juan",
  "lastName": "Pérez",
  "email": "juan.perez.test@example.com",
  "phone": "656123456",
  "address": "Calle Test 123",
  "positionId": 1,
  "educations": [
    {
      "institution": "Universidad Test",
      "title": "Ingeniería Informática",
      "startDate": "2015-09-01",
      "endDate": "2019-06-30"
    }
  ],
  "workExperiences": [
    {
      "company": "Empresa Test",
      "position": "Desarrollador",
      "description": "Desarrollo de aplicaciones web",
      "startDate": "2020-01-01",
      "endDate": "2022-12-31"
    }
  ]
}'

RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/candidates" \
  -H "Content-Type: application/json" \
  -d "$CANDIDATE_DATA")

HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" -eq 201 ]; then
    echo -e "${GREEN}✓ Candidato registrado exitosamente${NC}"
    echo "Respuesta: $BODY"
    
    # Extraer el ID del candidato de la respuesta
    CANDIDATE_ID=$(echo "$BODY" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
    
    if [ ! -z "$CANDIDATE_ID" ]; then
        echo ""
        echo -e "${YELLOW}4. Verificando que se creó la Application...${NC}"
        CANDIDATE_DETAIL=$(curl -s "$BASE_URL/candidates/$CANDIDATE_ID")
        if echo "$CANDIDATE_DETAIL" | grep -q "applications"; then
            echo -e "${GREEN}✓ Application creada correctamente${NC}"
            echo "Detalles del candidato: $CANDIDATE_DETAIL"
        else
            echo -e "${RED}✗ No se encontró la Application en el candidato${NC}"
        fi
    fi
else
    echo -e "${RED}✗ Error al registrar candidato (HTTP $HTTP_CODE)${NC}"
    echo "Respuesta: $BODY"
fi

echo ""
echo -e "${YELLOW}5. Verificando aplicaciones...${NC}"
APPLICATIONS=$(curl -s "$BASE_URL/applications")
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Endpoint de aplicaciones funciona${NC}"
    echo "Aplicaciones: $APPLICATIONS"
else
    echo -e "${RED}✗ Error al obtener aplicaciones${NC}"
fi

echo ""
echo -e "${GREEN}=== Pruebas completadas ===${NC}"

