import "dotenv/config";
import {callAI } from "./services/ai";

callAI([{ role: "user", content: "Dis bonjour en une phrase." }])
.then((res) => console.log(JSON.stringify(res, null, 2)))
.catch((err) => console.error(err));