import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...');

  // Limpiar datos existentes (opcional, comentar si no quieres borrar datos)
  // await prisma.interview.deleteMany();
  // await prisma.application.deleteMany();
  // await prisma.resume.deleteMany();
  // await prisma.workExperience.deleteMany();
  // await prisma.education.deleteMany();
  // await prisma.candidate.deleteMany();
  // await prisma.interviewStep.deleteMany();
  // await prisma.position.deleteMany();
  // await prisma.employee.deleteMany();
  // await prisma.interviewFlow.deleteMany();
  // await prisma.interviewType.deleteMany();
  // await prisma.company.deleteMany();

  // ============================================
  // 1. CREAR EMPRESAS (Company)
  // ============================================
  console.log('📦 Creando empresas...');
  const company1 = await prisma.company.upsert({
    where: { name: 'LTI' },
    update: {},
    create: {
      name: 'LTI',
    },
  });

  const company2 = await prisma.company.upsert({
    where: { name: 'TechCorp' },
    update: {},
    create: {
      name: 'TechCorp',
    },
  });

  console.log(`✅ Empresas creadas: ${company1.name}, ${company2.name}`);

  // ============================================
  // 2. CREAR TIPOS DE ENTREVISTA (InterviewType)
  // ============================================
  console.log('🎯 Creando tipos de entrevista...');
  const interviewType1 = await prisma.interviewType.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: 'HR Interview',
      description: 'Assess overall fit, tech stack, salary range and availability',
    },
  });

  const interviewType2 = await prisma.interviewType.upsert({
    where: { id: 2 },
    update: {},
    create: {
      name: 'Technical Interview',
      description: 'Assess technical skills and problem-solving abilities',
    },
  });

  const interviewType3 = await prisma.interviewType.upsert({
    where: { id: 3 },
    update: {},
    create: {
      name: 'Hiring Manager Interview',
      description: 'Assess cultural fit and professional goals',
    },
  });

  console.log(`✅ Tipos de entrevista creados: ${interviewType1.name}, ${interviewType2.name}, ${interviewType3.name}`);

  // ============================================
  // 3. CREAR FLUJOS DE ENTREVISTA (InterviewFlow)
  // ============================================
  console.log('🔄 Creando flujos de entrevista...');
  const interviewFlow1 = await prisma.interviewFlow.upsert({
    where: { id: 1 },
    update: {},
    create: {
      description: 'Standard development interview process',
    },
  });

  const interviewFlow2 = await prisma.interviewFlow.upsert({
    where: { id: 2 },
    update: {},
    create: {
      description: 'Data science interview process',
    },
  });

  const interviewFlow3 = await prisma.interviewFlow.upsert({
    where: { id: 3 },
    update: {},
    create: {
      description: 'Full-stack developer interview process',
    },
  });

  console.log(`✅ Flujos de entrevista creados: ${interviewFlow1.id}, ${interviewFlow2.id}, ${interviewFlow3.id}`);

  // ============================================
  // 4. CREAR PASOS DE ENTREVISTA (InterviewStep)
  // IMPORTANTE: Deben crearse ANTES de las posiciones
  // ============================================
  console.log('📋 Creando pasos de entrevista...');
  
  // Pasos para el flujo 1 (Standard development)
  const interviewStep1 = await prisma.interviewStep.upsert({
    where: { id: 1 },
    update: {},
    create: {
      interviewFlowId: interviewFlow1.id,
      interviewTypeId: interviewType1.id,
      name: 'Initial Screening',
      orderIndex: 1,
    },
  });

  const interviewStep2 = await prisma.interviewStep.upsert({
    where: { id: 2 },
    update: {},
    create: {
      interviewFlowId: interviewFlow1.id,
      interviewTypeId: interviewType2.id,
      name: 'Technical Interview',
      orderIndex: 2,
    },
  });

  const interviewStep3 = await prisma.interviewStep.upsert({
    where: { id: 3 },
    update: {},
    create: {
      interviewFlowId: interviewFlow1.id,
      interviewTypeId: interviewType3.id,
      name: 'Manager Interview',
      orderIndex: 3, // CORREGIDO: era 2, ahora es 3
    },
  });

  // Pasos para el flujo 2 (Data science)
  const interviewStep4 = await prisma.interviewStep.upsert({
    where: { id: 4 },
    update: {},
    create: {
      interviewFlowId: interviewFlow2.id,
      interviewTypeId: interviewType1.id,
      name: 'HR Screening',
      orderIndex: 1,
    },
  });

  const interviewStep5 = await prisma.interviewStep.upsert({
    where: { id: 5 },
    update: {},
    create: {
      interviewFlowId: interviewFlow2.id,
      interviewTypeId: interviewType2.id,
      name: 'Data Science Technical',
      orderIndex: 2,
    },
  });

  // Pasos para el flujo 3 (Full-stack)
  const interviewStep6 = await prisma.interviewStep.upsert({
    where: { id: 6 },
    update: {},
    create: {
      interviewFlowId: interviewFlow3.id,
      interviewTypeId: interviewType1.id,
      name: 'Initial HR Interview',
      orderIndex: 1,
    },
  });

  const interviewStep7 = await prisma.interviewStep.upsert({
    where: { id: 7 },
    update: {},
    create: {
      interviewFlowId: interviewFlow3.id,
      interviewTypeId: interviewType2.id,
      name: 'Full-Stack Technical',
      orderIndex: 2,
    },
  });

  console.log(`✅ Pasos de entrevista creados: ${interviewStep1.name}, ${interviewStep2.name}, ${interviewStep3.name}, etc.`);

  // ============================================
  // 5. CREAR EMPLEADOS (Employee)
  // ============================================
  console.log('👥 Creando empleados...');
  const employee1 = await prisma.employee.upsert({
    where: { email: 'alice.johnson@lti.com' },
    update: {},
    create: {
      companyId: company1.id,
      name: 'Alice Johnson',
      email: 'alice.johnson@lti.com',
      role: 'Interviewer',
      isActive: true,
    },
  });

  const employee2 = await prisma.employee.upsert({
    where: { email: 'bob.miller@lti.com' },
    update: {},
    create: {
      companyId: company1.id,
      name: 'Bob Miller',
      email: 'bob.miller@lti.com',
      role: 'Hiring Manager',
      isActive: true,
    },
  });

  const employee3 = await prisma.employee.upsert({
    where: { email: 'carol.white@techcorp.com' },
    update: {},
    create: {
      companyId: company2.id,
      name: 'Carol White',
      email: 'carol.white@techcorp.com',
      role: 'Technical Lead',
      isActive: true,
    },
  });

  console.log(`✅ Empleados creados: ${employee1.name}, ${employee2.name}, ${employee3.name}`);

  // ============================================
  // 6. CREAR POSICIONES (Position)
  // IMPORTANTE: status debe ser 'Published' e isVisible: true para aparecer en el formulario
  // ============================================
  console.log('💼 Creando posiciones...');
  const position1 = await prisma.position.upsert({
    where: { id: 1 },
    update: {
      status: 'Published', // CORREGIDO: era 'Open', ahora es 'Published'
      isVisible: true,
    },
    create: {
      title: 'Software Engineer',
      description: 'Develop and maintain software applications using modern technologies.',
      status: 'Published', // CORREGIDO: debe ser 'Published' para aparecer en el select
      isVisible: true, // Debe ser true para aparecer en el select
      location: 'Remote',
      jobDescription: 'We are looking for a skilled Software Engineer to join our development team. You will be responsible for developing, testing, and maintaining software solutions.',
      companyId: company1.id,
      interviewFlowId: interviewFlow1.id,
      salaryMin: 50000,
      salaryMax: 80000,
      employmentType: 'Full-time',
      benefits: 'Health insurance, 401k, Paid time off, Remote work',
      contactInfo: 'hr@lti.com',
      requirements: '3+ years of experience in software development, knowledge in React and Node.js, experience with databases',
      responsibilities: 'Develop, test, and maintain software solutions. Collaborate with cross-functional teams. Participate in code reviews.',
      companyDescription: 'LTI is a leading HR solutions provider focused on talent management and recruitment.',
      applicationDeadline: new Date('2025-12-31'),
    },
  });

  const position2 = await prisma.position.upsert({
    where: { id: 2 },
    update: {
      status: 'Published',
      isVisible: true,
    },
    create: {
      title: 'Data Scientist',
      description: 'Analyze and interpret complex data to help drive business decisions.',
      status: 'Published', // CORREGIDO
      isVisible: true,
      location: 'Remote',
      jobDescription: 'We are seeking a Data Scientist to analyze large datasets and develop predictive models. You will work with cross-functional teams to provide data-driven insights.',
      companyId: company1.id,
      interviewFlowId: interviewFlow2.id,
      salaryMin: 60000,
      salaryMax: 90000,
      employmentType: 'Full-time',
      benefits: 'Health insurance, 401k, Paid time off, Stock options, Remote work',
      contactInfo: 'hr@lti.com',
      requirements: 'Master degree in Data Science or related field, proficiency in Python and R, experience with machine learning frameworks',
      responsibilities: 'Analyze data sets to derive business insights. Develop predictive models. Present findings to stakeholders.',
      companyDescription: 'LTI is a leading HR solutions provider focused on talent management and recruitment.',
      applicationDeadline: new Date('2025-12-31'),
    },
  });

  const position3 = await prisma.position.upsert({
    where: { id: 3 },
    update: {
      status: 'Published',
      isVisible: true,
    },
    create: {
      title: 'Full-Stack Developer',
      description: 'Build end-to-end web applications using modern frameworks and technologies.',
      status: 'Published',
      isVisible: true,
      location: 'Barcelona, Spain',
      jobDescription: 'Join our team as a Full-Stack Developer and work on exciting projects. You will be responsible for both frontend and backend development.',
      companyId: company2.id,
      interviewFlowId: interviewFlow3.id,
      salaryMin: 45000,
      salaryMax: 70000,
      employmentType: 'Full-time',
      benefits: 'Health insurance, Flexible schedule, Professional development, Gym membership',
      contactInfo: 'careers@techcorp.com',
      requirements: '2+ years of full-stack development experience, proficiency in JavaScript/TypeScript, React, Node.js, and databases',
      responsibilities: 'Develop and maintain web applications. Write clean, maintainable code. Collaborate with designers and product managers.',
      companyDescription: 'TechCorp is an innovative technology company focused on building cutting-edge software solutions.',
      applicationDeadline: new Date('2025-06-30'),
    },
  });

  const position4 = await prisma.position.upsert({
    where: { id: 4 },
    update: {
      status: 'Published',
      isVisible: true,
    },
    create: {
      title: 'Backend Developer',
      description: 'Design and implement scalable backend systems and APIs.',
      status: 'Published',
      isVisible: true,
      location: 'Madrid, Spain',
      jobDescription: 'We are looking for a Backend Developer to join our engineering team. You will work on building robust and scalable backend services.',
      companyId: company2.id,
      interviewFlowId: interviewFlow1.id,
      salaryMin: 50000,
      salaryMax: 75000,
      employmentType: 'Full-time',
      benefits: 'Health insurance, Remote work options, Stock options, Learning budget',
      contactInfo: 'careers@techcorp.com',
      requirements: '3+ years of backend development experience, proficiency in Node.js, Python, or Java, experience with microservices',
      responsibilities: 'Design and implement backend APIs. Optimize database queries. Ensure system reliability and performance.',
      companyDescription: 'TechCorp is an innovative technology company focused on building cutting-edge software solutions.',
      applicationDeadline: new Date('2025-08-31'),
    },
  });

  console.log(`✅ Posiciones creadas: ${position1.title}, ${position2.title}, ${position3.title}, ${position4.title}`);
  console.log(`   Todas las posiciones tienen status: 'Published' e isVisible: true`);

  // ============================================
  // 7. CREAR CANDIDATOS (Candidate) - Opcional para pruebas
  // ============================================
  console.log('👤 Creando candidatos de ejemplo...');
  const candidate1 = await prisma.candidate.upsert({
    where: { email: 'john.doe@gmail.com' },
    update: {},
    create: {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@gmail.com',
      phone: '656123456',
      address: '123 Main St, Barcelona',
      educations: {
        create: [
          {
            institution: 'University A',
            title: 'BSc Computer Science',
            startDate: new Date('2015-09-01'),
            endDate: new Date('2019-06-01'),
          },
        ],
      },
      workExperiences: {
        create: [
          {
            company: 'Eventbrite',
            position: 'Software Developer',
            description: 'Developed web applications using React and Node.js',
            startDate: new Date('2019-07-01'),
            endDate: new Date('2021-08-01'),
          },
        ],
      },
      resumes: {
        create: [
          {
            filePath: '/resumes/john_doe.pdf',
            fileType: 'application/pdf',
            uploadDate: new Date(),
          },
        ],
      },
    },
  });

  const candidate2 = await prisma.candidate.upsert({
    where: { email: 'jane.smith@gmail.com' },
    update: {},
    create: {
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith@gmail.com',
      phone: '656789012',
      address: '456 Elm St, Madrid',
      educations: {
        create: [
          {
            institution: 'Maryland University',
            title: 'MSc Data Science',
            startDate: new Date('2016-09-01'),
            endDate: new Date('2020-06-01'),
          },
        ],
      },
      workExperiences: {
        create: [
          {
            company: 'Gitlab',
            position: 'Data Scientist',
            description: 'Analyzed large datasets and developed machine learning models',
            startDate: new Date('2020-07-01'),
            endDate: new Date('2022-08-01'),
          },
        ],
      },
      resumes: {
        create: [
          {
            filePath: '/resumes/jane_smith.pdf',
            fileType: 'application/pdf',
            uploadDate: new Date(),
          },
        ],
      },
    },
  });

  console.log(`✅ Candidatos creados: ${candidate1.firstName} ${candidate1.lastName}, ${candidate2.firstName} ${candidate2.lastName}`);

  // ============================================
  // 7.5. CREAR RESULTADOS DE ENTREVISTA (InterviewResult)
  // ============================================
  console.log('📊 Creando resultados de entrevista...');
  const resultPendiente = await prisma.interviewResult.upsert({
    where: { name: 'Pendiente' },
    update: {},
    create: {
      name: 'Pendiente',
      description: 'La entrevista está pendiente de realizarse o evaluación',
    },
  });

  const resultEnRevision = await prisma.interviewResult.upsert({
    where: { name: 'En Revisión' },
    update: {},
    create: {
      name: 'En Revisión',
      description: 'La entrevista está siendo revisada',
    },
  });

  const resultAceptado = await prisma.interviewResult.upsert({
    where: { name: 'Aceptado' },
    update: {},
    create: {
      name: 'Aceptado',
      description: 'El candidato ha sido aceptado en esta etapa',
    },
  });

  const resultRechazado = await prisma.interviewResult.upsert({
    where: { name: 'Rechazado' },
    update: {},
    create: {
      name: 'Rechazado',
      description: 'El candidato ha sido rechazado en esta etapa',
    },
  });

  console.log(`✅ Resultados de entrevista creados: ${resultPendiente.name}, ${resultEnRevision.name}, ${resultAceptado.name}, ${resultRechazado.name}`);

  // ============================================
  // 8. CREAR APLICACIONES (Application) - Opcional para pruebas
  // ============================================
  console.log('📝 Creando aplicaciones de ejemplo...');
  const application1 = await prisma.application.upsert({
    where: { id: 1 },
    update: {},
    create: {
      positionId: position1.id,
      candidateId: candidate1.id,
      applicationDate: new Date(),
      currentInterviewStep: interviewStep1.id, // Primer paso del flujo
    },
  });

  const application2 = await prisma.application.upsert({
    where: { id: 2 },
    update: {},
    create: {
      positionId: position2.id,
      candidateId: candidate1.id,
      applicationDate: new Date(),
      currentInterviewStep: interviewStep4.id, // Primer paso del flujo 2
    },
  });

  const application3 = await prisma.application.upsert({
    where: { id: 3 },
    update: {},
    create: {
      positionId: position1.id,
      candidateId: candidate2.id,
      applicationDate: new Date(),
      currentInterviewStep: interviewStep2.id, // Segundo paso (ya avanzó)
    },
  });

  console.log(`✅ Aplicaciones creadas: ${application1.id}, ${application2.id}, ${application3.id}`);

  // ============================================
  // 9. CREAR ENTREVISTAS (Interview) - Opcional para pruebas
  // ============================================
  console.log('🎤 Creando entrevistas de ejemplo...');
  await prisma.interview.upsert({
    where: { id: 1 },
    update: {},
    create: {
      applicationId: application1.id,
      interviewStepId: interviewStep1.id,
      employeeId: employee1.id,
      interviewDate: new Date('2024-12-20T10:00:00Z'),
      resultId: resultAceptado.id,
      score: 85,
      notes: 'Excelente candidato, buena comunicación y conocimientos técnicos sólidos',
    },
  });

  await prisma.interview.upsert({
    where: { id: 2 },
    update: {},
    create: {
      applicationId: application2.id,
      interviewStepId: interviewStep4.id,
      employeeId: employee1.id,
      interviewDate: new Date('2024-12-21T14:00:00Z'),
      resultId: resultAceptado.id,
      score: 90,
      notes: 'Excelentes habilidades en análisis de datos y machine learning',
    },
  });

  console.log('✅ Entrevistas creadas');

  // ============================================
  // RESUMEN FINAL
  // ============================================
  console.log('\n✅ Seed completado exitosamente!');
  console.log('\n📊 Resumen de datos creados:');
  console.log(`   - Empresas: 2`);
  console.log(`   - Tipos de entrevista: 3`);
  console.log(`   - Flujos de entrevista: 3`);
  console.log(`   - Pasos de entrevista: 7`);
  console.log(`   - Empleados: 3`);
  console.log(`   - Posiciones PUBLICADAS: 4 (todas visibles en el formulario)`);
  console.log(`   - Resultados de entrevista: 4 (Pendiente, En Revisión, Aceptado, Rechazado)`);
  console.log(`   - Candidatos: 2`);
  console.log(`   - Aplicaciones: 3`);
  console.log(`   - Entrevistas: 2`);
  console.log('\n💡 Las posiciones están configuradas con status: "Published" e isVisible: true');
  console.log('   Por lo tanto, aparecerán en el selector del formulario de registro.\n');
}

main()
  .catch((e) => {
    console.error('❌ Error durante el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
