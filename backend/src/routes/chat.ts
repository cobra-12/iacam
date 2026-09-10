import { Router } from "express";
import {randomUUID} from "crypto";
import { requireAuth, AuthRequest } from "../middleware/auth";
import {reserveCredits} from "../services/credits";
import {callAI} from "../services/ai"
import {prisma} from "../db";

const router = Router();
const COST_PER_MESSAGE = 5;

router.post("/", requireAuth, async (req: AuthRequest, res) => {
    const {messages} = req.body;

    if(!messages || !Array.isArray(messages) || messages.length === 0){
        return res.status(400).json({error: "Histoique de messages requis"});
    }

    const requestId = randomUUID();
    const userId = req.userId as string;

    const reserved = await reserveCredits(req.userId as string, COST_PER_MESSAGE);
    if (!reserved) return res.status(403).json({error:"Crédits insuffisants"});

    const startTime = Date.now();

    try{
        const aiResponse = await callAI(messages);
        const latencyMs = Date.now() - startTime;
        const reply = aiResponse.choices[0].message.content;

        await prisma.usageLog.create({
            data:{
                requestId,
                userId,
                provider: "openrouter",
                model: aiResponse.model,
                status: "success",
                latencyMs,
                tokensInput: aiResponse.usage.prompt_tokens,
                tokensOutput: aiResponse.usage.completion_tokens,
                creditsConsumed: COST_PER_MESSAGE,
                costEstime: aiResponse.usage.cost,
            },
        });

        res.json({ reply, requestId });
    }catch (err){
        const latencyMs = Date.now() - startTime;

        // L'appel IA a échoue apres reservation
        await prisma.creditTransaction.create({
            data:{
                userId,
                amount: COST_PER_MESSAGE,
                type: "refund"
            },
        });

          await prisma.usageLog.create({
      data: {
        requestId,
        userId,
        provider: "openrouter",
        model: "openai/gpt-4o-mini",
        status: "error",
        latencyMs,
        creditsConsumed: 0,
        errorCode: err instanceof Error ? err.message : "unknown_error",
      },
    });
    
        res.status(502).json({error: "Erreur du service IA, credits rembourses", requestId});
    }
});

export default router;