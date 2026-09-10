import {Router} from "express";
import {requireAuth, AuthRequest} from "../middleware/auth";
import {prisma} from "../db";

const router = Router();

router.post("/", requireAuth, async (req: AuthRequest, res) => {
    const conversation = await prisma.conversation.create({
        data: {
            userId: req.userId as string,
        },
    });
    res.status(201).json({ id: conversation.id });
});

router.get("/", requireAuth, async (req: AuthRequest, res) => {
    const conversations = await prisma.conversation.findMany({
        where: { userId: req.userId as string },
        orderBy: { createdAt: "desc" },
    });
    res.json(conversations);
});

router.get("/:id/messages", requireAuth, async (req: AuthRequest, res) => {
    const conversation = await prisma.conversation.findUnique({
        where:{ id: req.params.id },
    });

    if(!conversation || conversation.userId !== req.userId){
        return res.status(404).json({error: "Conversation non trouvée"});
    }

    const messages = await prisma.message.findMany({
        where: { conversationId: req.params.id },
        orderBy: { createdAt: "asc" },
    });

    res.json(messages);
});

export default router;