-- CreateTable: Crear la tabla InterviewResult con valores por defecto
CREATE TABLE "InterviewResult" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" VARCHAR(500),

    CONSTRAINT "InterviewResult_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: Asegurar que name sea único
CREATE UNIQUE INDEX "InterviewResult_name_key" ON "InterviewResult"("name");

-- Insertar valores por defecto en InterviewResult
INSERT INTO "InterviewResult" ("name", "description") VALUES
('Pendiente', 'La entrevista está pendiente de realizarse o evaluación'),
('En Revisión', 'La entrevista está siendo revisada'),
('Aceptado', 'El candidato ha sido aceptado en esta etapa'),
('Rechazado', 'El candidato ha sido rechazado en esta etapa');

-- AlterTable: Agregar la nueva columna resultId a Interview
ALTER TABLE "Interview" ADD COLUMN "resultId" INTEGER;

-- AddForeignKey: Agregar la foreign key
ALTER TABLE "Interview" ADD CONSTRAINT "Interview_resultId_fkey" FOREIGN KEY ("resultId") REFERENCES "InterviewResult"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Migración de datos: Actualizar registros existentes
-- Asignar 'Pendiente' (id=1) a todas las entrevistas que tengan result NULL o vacío
UPDATE "Interview" 
SET "resultId" = (SELECT "id" FROM "InterviewResult" WHERE "name" = 'Pendiente')
WHERE "resultId" IS NULL;

-- Migración de datos: Mapear valores antiguos de result a los nuevos IDs
-- Si result = 'Aprobado' o 'Passed' -> Aceptado (id=3)
UPDATE "Interview" 
SET "resultId" = (SELECT "id" FROM "InterviewResult" WHERE "name" = 'Aceptado')
WHERE "result" IN ('Aprobado', 'Passed', 'Approved', 'Aprobada');

-- Si result = 'Rechazado' o 'Rejected' -> Rechazado (id=4)
UPDATE "Interview" 
SET "resultId" = (SELECT "id" FROM "InterviewResult" WHERE "name" = 'Rechazado')
WHERE "result" IN ('Rechazado', 'Rejected', 'Rechazada');

-- Si result = 'Pendiente' o 'Pending' -> Pendiente (id=1)
UPDATE "Interview" 
SET "resultId" = (SELECT "id" FROM "InterviewResult" WHERE "name" = 'Pendiente')
WHERE "result" IN ('Pendiente', 'Pending') AND "resultId" IS NULL;

-- Si result tiene otro valor o está vacío -> Pendiente (id=1)
UPDATE "Interview" 
SET "resultId" = (SELECT "id" FROM "InterviewResult" WHERE "name" = 'Pendiente')
WHERE "resultId" IS NULL;

-- DropColumn: Eliminar la columna result antigua
ALTER TABLE "Interview" DROP COLUMN "result";

