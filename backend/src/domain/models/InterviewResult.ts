import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class InterviewResult {
    id?: number;
    name: string;
    description?: string;

    constructor(data: any) {
        this.id = data.id;
        this.name = data.name;
        this.description = data.description;
    }

    async save() {
        const interviewResultData: any = {
            name: this.name,
            description: this.description,
        };

        if (this.id) {
            return await prisma.interviewResult.update({
                where: { id: this.id },
                data: interviewResultData,
            });
        } else {
            return await prisma.interviewResult.create({
                data: interviewResultData,
            });
        }
    }

    static async findOne(id: number): Promise<InterviewResult | null> {
        const data = await prisma.interviewResult.findUnique({
            where: { id: id },
        });
        if (!data) return null;
        return new InterviewResult(data);
    }

    static async findByName(name: string): Promise<InterviewResult | null> {
        const data = await prisma.interviewResult.findUnique({
            where: { name: name },
        });
        if (!data) return null;
        return new InterviewResult(data);
    }

    static async getAll(): Promise<InterviewResult[]> {
        const data = await prisma.interviewResult.findMany({
            orderBy: {
                id: 'asc'
            }
        });
        return data.map(item => new InterviewResult(item));
    }
}

