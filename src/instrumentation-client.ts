import { initBotId } from "botid/client/core";

// BotID only works on Vercel deployments; locally the honeypot and rate limit still protect the forms.
if (process.env.NEXT_PUBLIC_VERCEL_ENV) {
  initBotId({
    protect: [
      { path: "/start", method: "POST" },
      { path: "/admin/login", method: "POST" },
    ],
  });
}
