const NAME_REGEX = /^[a-zA-ZñÑáéíóúÁÉÍÓÚ ]+$/;
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PHONE_REGEX = /^(6|7|9)\d{8}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

//Length validations according to the database schema

const validateName = (name: string) => {
    if (!name || typeof name !== 'string') {
        throw new Error('Invalid name: name is required and must be a string');
    }
    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
        throw new Error('Invalid name: name must be at least 2 characters long');
    }
    if (trimmedName.length > 100) {
        throw new Error('Invalid name: name must be at most 100 characters long');
    }
    if (!NAME_REGEX.test(trimmedName)) {
        throw new Error('Invalid name: name can only contain letters, spaces, and Spanish accented characters');
    }
};

const validateEmail = (email: string) => {
    if (!email || !EMAIL_REGEX.test(email)) {
        throw new Error('Invalid email');
    }
};

const validatePhone = (phone: string) => {
    if (!phone || typeof phone !== 'string') {
        return; // Phone is optional
    }
    // Remove spaces, dashes, and other non-numeric characters
    const cleanedPhone = phone.trim().replace(/[\s\-\(\)]/g, '');
    
    // If after cleaning it's empty, it's valid (optional field)
    if (cleanedPhone === '') {
        return;
    }
    
    if (!PHONE_REGEX.test(cleanedPhone)) {
        throw new Error('Invalid phone: phone must start with 6, 7, or 9 and have exactly 9 digits (e.g., 656874937)');
    }
};

const validateDate = (date: string) => {
    if (!date || !DATE_REGEX.test(date)) {
        throw new Error('Invalid date');
    }
};

const validateAddress = (address: string) => {
    if (address && address.length > 100) {
        throw new Error('Invalid address');
    }
};

const validateEducation = (education: any) => {
    if (!education.institution || education.institution.length > 100) {
        throw new Error('Invalid institution');
    }

    if (!education.title || education.title.length > 100) {
        throw new Error('Invalid title');
    }

    validateDate(education.startDate);

    if (education.endDate && !DATE_REGEX.test(education.endDate)) {
        throw new Error('Invalid end date');
    }
};

const validateExperience = (experience: any) => {
    if (!experience.company || experience.company.length > 100) {
        throw new Error('Invalid company');
    }

    if (!experience.position || experience.position.length > 100) {
        throw new Error('Invalid position');
    }

    if (experience.description && experience.description.length > 200) {
        throw new Error('Invalid description');
    }

    validateDate(experience.startDate);

    if (experience.endDate && !DATE_REGEX.test(experience.endDate)) {
        throw new Error('Invalid end date');
    }
};

const validateCV = (cv: any) => {
    if (typeof cv !== 'object' || !cv.filePath || typeof cv.filePath !== 'string' || !cv.fileType || typeof cv.fileType !== 'string') {
        throw new Error('Invalid CV data');
    }
};

export const validateCandidateData = (data: any) => {
    if (data.id) {
        // If id is provided, we are editing an existing candidate, so fields are not mandatory
        return;
    }

    // Trim and validate names
    if (data.firstName && typeof data.firstName === 'string') {
        data.firstName = data.firstName.trim();
    }
    if (data.lastName && typeof data.lastName === 'string') {
        data.lastName = data.lastName.trim();
    }
    
    // Clean and normalize phone number
    if (data.phone && typeof data.phone === 'string') {
        // Remove spaces, dashes, and parentheses before validation
        data.phone = data.phone.trim().replace(/[\s\-\(\)]/g, '');
        // If empty after cleaning, set to undefined
        if (data.phone === '') {
            data.phone = undefined;
        }
    }
    
    validateName(data.firstName); 
    validateName(data.lastName); 
    validateEmail(data.email);
    validatePhone(data.phone);
    validateAddress(data.address);

    if (data.educations) {
        for (const education of data.educations) {
            validateEducation(education);
        }
    }

    if (data.workExperiences) {
        for (const experience of data.workExperiences) {
            validateExperience(experience);
        }
    }

    if (data.cv && Object.keys(data.cv).length > 0) {
        validateCV(data.cv);
    }

    // Validar positionId si se proporciona
    if (data.positionId !== undefined) {
        if (typeof data.positionId !== 'number' || isNaN(data.positionId) || data.positionId <= 0) {
            throw new Error('Invalid positionId: must be a positive number');
        }
    }
};