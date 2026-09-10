"use client";

import { useState, useEffect } from "react";
import type { SubmitEventHandler } from "react";

type Message = {
    role: "user" | "assistant";
    content: string;
};

export default function ChatPage() {
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState<Message[]>([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [balance, setBalance] = useState<number | null>(null);

    useEffect(() => {
        const token = localStorage.getItem("token");
        fetch("http://localhost:4000/api/auth/balance", {
            headers: { "Authorization": `Bearer ${token}` },
        })
            .then((res) => res.json())
            .then((data) => setBalance(data.balance));
    }, []);

    const handleSubmit: SubmitEventHandler<HTMLFormElement> = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        const newMessages: Message[] = [...messages, { role: "user", content: message }];
        setMessages(newMessages);
        setMessage("");

        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:4000/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`,
            },
            body: JSON.stringify({ messages: newMessages }),
        });

        const data = await res.json();
        setLoading(false);

        if (!res.ok) {
            setError(data.error || "Erreur");
            return;
        }

        setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
        setBalance((prev) => (prev !== null ? prev - 5 : prev));
    };

    function handleLogout() {
        localStorage.removeItem("token");
        window.location.href = "/login";
    }

    return (
        <main className="min-h-screen flex flex-col bg-[#0f1420]">
            <header className="flex items-center justify-between px-4 py-4 border-b border-[#262E42]">
                <div>
                    <h1 className="text-2xl font-semibold text-[#E8EAF0]">AI CAMER</h1>
                    {balance !== null && (
                        <p className="text-[#8B93A6]">{balance} crédits restants</p>
                    )}
                </div>
                <button
                    onClick={handleLogout}
                    className="text-sm text-[#8B93A6] hover:text-[#E8EAF0]">
                    Se déconnecter
                </button>
            </header>

            <div className="flex-1 flex flex-col gap-4 px-4 py-6 max-w-2xl w-full mx-auto" style={{ overflowY: "auto" }}>
                {messages.map((m, index) => (
                    <div
                        key={index}
                        className={
                            m.role === "user"
                                ? "self-end-bg-[#3ED9B3]  text-[#0F1420] rounded-2xl rounded-tr-sm px-4 py-3 text-sm max-w-[85%]"
                                : "self-start-bg-[#171D2B] border border-[#262E42] text-[#E8EAF0] rounded-2xl round-tl-sm px-4 py-3  text-sm max-w-[85%]"
                        }
                    >
                        {m.content}
                    </div>
                ))}
                {error && <p className="text-sm text-[#F2545B] ">{error}</p>}
            </div>

            <form onSubmit={handleSubmit} className="border-t border-[#262E42] px-4 py-4">
                <div className="max-w-2xl mx-auto flex gap-2">
                    <input
                        type="text"
                        placeholder="Tape ton message ici..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="flex-1 rounded-lg bg-[#171D2B] border border-[#262E42] px-4 py-3 text-[#E8EAF0] placeholder-[#5B637A] focus:outline-none focus:ring-2 focus:ring-[#3ED9B3]"
                    />
                    <button
                        type="submit"
                        disabled={loading || balance === 0}
                        className="rounded-lg bg-[#3ED9B3] disabled:bg-[#262E42] disabled:text-[#5B637A] text-[#0f1420] font-medium py-3 px-5 hover:bg-[#33C29F] transition-colors"
                    >
                        {loading ? "Envoi en cours..." : balance === 0 ? "Epuise" : "Envoyer"}
                    </button>
                </div>
            </form>
        </main>
    );

}