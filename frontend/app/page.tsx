"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [token, setToken] = useState<string | null>(null);
  const [balance, setBalance] = useState<number | null>(null)

  useEffect(() => {
    setToken(localStorage.getItem("token"));
  }, []);

  if(!token) {
    return(
      <div>
        <p>Tu n'es pas connecté.</p>
        <a href="/login">Se connecter</a>
      </div>
    );
  }

  return <div>Connecté ! (token présent)

  </div>
}