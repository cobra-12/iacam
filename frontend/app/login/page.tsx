"use client";

import { useState } from "react";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    async function handleSubmit(e: React.SubmitEvent) {
        e.preventDefault();
        setError("");

        const res = await fetch("http://localhost:4000/api/auth/login",{
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ email, password }),
        });

        const data = await res.json();

        if (!res.ok) {
            setError(data.error || "Erreur de connexion");
            return;
        }

        localStorage.setItem("token", data.token);
        window.location.href = "/chat";
    }

    return(
        <main className="flex min-h-screen flex-col items-center justify-center bg-[#0f1420] px-7 py-27 lg:px-12">
            <div className="w-full max-w-sm">
                <h1 className="text-2xl font-semibold text-center text-[#E8EAF0] mb-3">AI CAMER</h1>
                <p className="text-[#8B93A6] mb-8">Connecte toi pour accéder à l'IA</p>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-lg bg-[#171D2B] border border-[#262E42] px-4 py-3 text-[#E8EAF0] placeholder-[#5B637A] focus:outline-none focus:ring-2 focus:ring-[#3ED9B3]"
                    />
                    <input
                        type="password"
                        placeholder="Mot de passe"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-lg bg-[#171D2B] border border-[#262E42] px-4 py-3 text-[#E8EAF0] placeholder-[#5B637A] focus:outline-none focus:ring-2 focus:ring-[#3ED9B3]"
                    />
                    {error && <p className="text-sm text-[#F2545B]">{error}</p>}
                    <button
                        type="submit"
                        className="w-full bg-[#3ED9B3] text-[#0f1420] font-semibold py-3 rounded-lg hover:bg-[#33C29F] transition-colors"
                    > 
                        Se connecter
                    </button>
                </form>
            </div>
        </main>
    );
}