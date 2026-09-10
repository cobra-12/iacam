import { prisma } from "../db";

export async function getBalance(userId: string): Promise<number>{
    const result = await prisma.creditTransaction.aggregate({
        where: { userId},
        _sum: { amount: true },
    });

    return result._sum.amount ?? 0;
}

export async function reserveCredits(userId: string, amount: number): Promise<boolean> {
    return prisma.$transaction(async (tx) =>{
        const result = await tx.creditTransaction.aggregate({
            where: {userId},
            _sum: {amount: true},
        });

        const balance = result._sum.amount ?? 0;

        if(balance < amount){
            return false;
        }

        await tx.creditTransaction.create({
            data: {
                userId,
                amount: -amount,
                type: "consumption",
            },
        });

        return true;
    });
}