# Diagrama de Base de Datos - LTI Talent Tracking System

Este documento contiene el diagrama ER (Entity Relationship) de la base de datos del sistema.

## Diagrama Mermaid

```mermaid
erDiagram
    Candidate {
        int id PK
        string firstName
        string lastName
        string email UK
        string phone
        string address
    }
    
    Education {
        int id PK
        string institution
        string title
        datetime startDate
        datetime endDate
        int candidateId FK
    }
    
    WorkExperience {
        int id PK
        string company
        string position
        string description
        datetime startDate
        datetime endDate
        int candidateId FK
    }
    
    Resume {
        int id PK
        string filePath
        string fileType
        datetime uploadDate
        int candidateId FK
    }
    
    Company {
        int id PK
        string name UK
    }
    
    Employee {
        int id PK
        int companyId FK
        string name
        string email UK
        string role
        boolean isActive
    }
    
    InterviewType {
        int id PK
        string name
        string description
    }
    
    InterviewFlow {
        int id PK
        string description
    }
    
    InterviewStep {
        int id PK
        int interviewFlowId FK
        int interviewTypeId FK
        string name
        int orderIndex
    }
    
    Position {
        int id PK
        int companyId FK
        int interviewFlowId FK
        string title
        string description
        string status
        boolean isVisible
        string location
        string jobDescription
        string requirements
        string responsibilities
        float salaryMin
        float salaryMax
        string employmentType
        string benefits
        string companyDescription
        datetime applicationDeadline
        string contactInfo
    }
    
    Application {
        int id PK
        int positionId FK
        int candidateId FK
        datetime applicationDate
        int currentInterviewStep FK
        string notes
    }
    
    InterviewResult {
        int id PK
        string name UK
        string description
    }
    
    Interview {
        int id PK
        int applicationId FK
        int interviewStepId FK
        int employeeId FK
        datetime interviewDate
        int resultId FK
        int score
        string notes
    }
    
    %% Relaciones
    Candidate ||--o{ Education : "tiene"
    Candidate ||--o{ WorkExperience : "tiene"
    Candidate ||--o{ Resume : "tiene"
    Candidate ||--o{ Application : "postula"
    
    Company ||--o{ Employee : "emplea"
    Company ||--o{ Position : "ofrece"
    
    InterviewFlow ||--o{ InterviewStep : "contiene"
    InterviewFlow ||--o{ Position : "define"
    
    InterviewType ||--o{ InterviewStep : "define"
    
    Position ||--o{ Application : "recibe"
    
    InterviewStep ||--o{ Application : "estado_actual"
    InterviewStep ||--o{ Interview : "realiza"
    
    Application ||--o{ Interview : "tiene"
    
    Employee ||--o{ Interview : "conduce"
    
    InterviewResult ||--o{ Interview : "resultado"
```

## Descripción de las Entidades

### Candidate (Candidato)
Almacena la información personal de los candidatos que se postulan a las posiciones.

### Education (Educación)
Registra el historial educativo de cada candidato.

### WorkExperience (Experiencia Laboral)
Registra la experiencia laboral previa de cada candidato.

### Resume (CV)
Almacena los archivos de CV subidos por los candidatos.

### Company (Empresa)
Representa las empresas que ofrecen posiciones.

### Employee (Empleado)
Representa los empleados de las empresas que pueden conducir entrevistas.

### InterviewType (Tipo de Entrevista)
Define los tipos de entrevistas disponibles (ej: técnica, cultural, etc.).

### InterviewFlow (Flujo de Entrevista)
Define el flujo completo de entrevistas para una posición.

### InterviewStep (Paso de Entrevista)
Representa cada paso individual dentro de un flujo de entrevista.

### Position (Posición)
Representa las posiciones de trabajo disponibles.

### Application (Aplicación)
Relaciona un candidato con una posición y rastrea el estado de su aplicación.

### InterviewResult (Resultado de Entrevista)
Define los posibles resultados de una entrevista (Pendiente, En Revisión, Aceptado, Rechazado).

### Interview (Entrevista)
Registra las entrevistas realizadas, incluyendo resultados y puntuaciones. El resultado está referenciado a la tabla InterviewResult.

## Relaciones Principales

1. **Candidate → Application → Position**: Un candidato puede postularse a múltiples posiciones.
2. **Position → InterviewFlow → InterviewStep**: Cada posición tiene un flujo de entrevistas definido.
3. **Application → InterviewStep**: Cada aplicación tiene un paso de entrevista actual.
4. **Application → Interview**: Una aplicación puede tener múltiples entrevistas.
5. **Interview → Employee**: Cada entrevista es conducida por un empleado.
6. **Interview → InterviewStep**: Cada entrevista corresponde a un paso específico del flujo.
7. **Interview → InterviewResult**: Cada entrevista tiene un resultado predefinido (Pendiente, En Revisión, Aceptado, Rechazado).

