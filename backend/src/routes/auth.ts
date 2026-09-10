import  {Router} from "express";
import  bcrypt from "bcryptjs";
import  jwt from "jsonwebtoken";
import  {prisma} from "../db";
import {requireAuth, AuthRequest} from "../middleware/auth";
import { getBalance} from "../services/credits";


const router = Router();

router.post("/register", async (req, res) => {
    const{ email, password, name } = req.body;

    if(!email||!password){
        return res.status(400).json({ message: "Email and password are required" });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if(existingUser){
        return res.status(400).json({ message: "User already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
        data: {
            email,
            passwordHash
        },
    });

    await prisma.creditTransaction.create({
        data: {
            userId: user.id,
            amount: 1000,
            type: "bonus",
        },
    });

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET as string, { expiresIn: "7d" });

    res.status(201).json({token, user: {id: user.id, email:user.email}});
});

router.post("/login", async (req, res) => {
    const{email, password}=req.body;

    if(!email || !email){
        return res.status(400).json({error:"Email et mot de passe requis"});
    }

    const user = await prisma.user.findUnique({where: {email} });
    if (!user){
        return res.status(401).json({erro: "identifications invalides" });
    }
    
    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if(!validPassword){
        return res.status(401).json({error: "Identifiants invalides" });
    }

    const token = jwt.sign(
        {userId: user.id },
        process.env.JWT_SECRET as string,
        {expiresIn: "7d"}
    );

    res.json({token, user: {id: user.id, email: user.email} });
});

router.get("/me", requireAuth, (req: AuthRequest, res) => {
    res.json({userId: req.userId });
});
router.get("/balance", requireAuth, async (req: AuthRequest, res) =>{
    const balance = await getBalance(req.userId as string);
    res.json({balance });
})
export default router;
