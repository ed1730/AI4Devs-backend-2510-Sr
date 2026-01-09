const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const VALID_STATUSES = ['Draft', 'Published', 'Closed'];

const validateRequiredString = (value: any, fieldName: string, maxLength?: number) => {
    if (!value || typeof value !== 'string') {
        throw new Error(`${fieldName} is required and must be a string`);
    }
    const trimmed = value.trim();
    if (trimmed.length === 0) {
        throw new Error(`${fieldName} cannot be empty`);
    }
    if (maxLength && trimmed.length > maxLength) {
        throw new Error(`${fieldName} must be at most ${maxLength} characters long`);
    }
};

const validateOptionalString = (value: any, fieldName: string, maxLength?: number) => {
    if (value !== undefined && value !== null) {
        if (typeof value !== 'string') {
            throw new Error(`${fieldName} must be a string`);
        }
        if (maxLength && value.length > maxLength) {
            throw new Error(`${fieldName} must be at most ${maxLength} characters long`);
        }
    }
};

const validateNumber = (value: any, fieldName: string, min?: number, max?: number) => {
    if (value !== undefined && value !== null) {
        if (typeof value !== 'number' || isNaN(value)) {
            throw new Error(`${fieldName} must be a number`);
        }
        if (min !== undefined && value < min) {
            throw new Error(`${fieldName} must be at least ${min}`);
        }
        if (max !== undefined && value > max) {
            throw new Error(`${fieldName} must be at most ${max}`);
        }
    }
};

const validateDate = (date: any, fieldName: string, allowFutureOnly: boolean = false) => {
    if (date !== undefined && date !== null) {
        let dateObj: Date;
        
        if (typeof date === 'string') {
            if (!DATE_REGEX.test(date)) {
                throw new Error(`${fieldName} must be in YYYY-MM-DD format`);
            }
            dateObj = new Date(date);
        } else if (date instanceof Date) {
            dateObj = date;
        } else {
            throw new Error(`${fieldName} must be a valid date`);
        }

        if (isNaN(dateObj.getTime())) {
            throw new Error(`${fieldName} is not a valid date`);
        }

        if (allowFutureOnly && dateObj < new Date()) {
            throw new Error(`${fieldName} must be a future date`);
        }
    }
};

const validateId = (value: any, fieldName: string) => {
    if (!value || typeof value !== 'number' || isNaN(value) || value <= 0) {
        throw new Error(`${fieldName} must be a positive number`);
    }
};

const validateBoolean = (value: any, fieldName: string) => {
    if (value !== undefined && typeof value !== 'boolean') {
        throw new Error(`${fieldName} must be a boolean`);
    }
};

export const validatePositionData = (data: any) => {
    // Validar campos requeridos
    validateId(data.companyId, 'companyId');
    validateId(data.interviewFlowId, 'interviewFlowId');
    validateRequiredString(data.title, 'title', 255);
    validateRequiredString(data.description, 'description');
    validateRequiredString(data.location, 'location', 255);
    validateRequiredString(data.jobDescription, 'jobDescription');

    // Validar campos opcionales
    validateOptionalString(data.requirements, 'requirements');
    validateOptionalString(data.responsibilities, 'responsibilities');
    validateOptionalString(data.employmentType, 'employmentType', 100);
    validateOptionalString(data.benefits, 'benefits');
    validateOptionalString(data.companyDescription, 'companyDescription');
    validateOptionalString(data.contactInfo, 'contactInfo', 255);

    // Validar salarios
    if (data.salaryMin !== undefined || data.salaryMax !== undefined) {
        validateNumber(data.salaryMin, 'salaryMin', 0);
        validateNumber(data.salaryMax, 'salaryMax', 0);
        
        if (data.salaryMin !== undefined && data.salaryMax !== undefined) {
            if (data.salaryMin > data.salaryMax) {
                throw new Error('salaryMin cannot be greater than salaryMax');
            }
        }
    }

    // Validar estado
    if (data.status !== undefined) {
        if (!VALID_STATUSES.includes(data.status)) {
            throw new Error(`status must be one of: ${VALID_STATUSES.join(', ')}`);
        }
    }

    // Validar visibilidad
    validateBoolean(data.isVisible, 'isVisible');

    // Validar fecha límite
    validateDate(data.applicationDeadline, 'applicationDeadline', true);
};

