import type { APIRoute } from "astro";

export const prerender = false;

interface WorkerEnv {
  BUTTONDOWN_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function json(body: Record<string, unknown>, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export const POST: APIRoute = async ({ request, locals }) => {
  const runtime = (locals as { runtime?: { env?: WorkerEnv } }).runtime;
  const env = runtime?.env ?? {};

  let payload: { email?: unknown; website?: unknown; turnstileToken?: unknown };
  try {
    payload = (await request.json()) as typeof payload;
  } catch {
    return json({ ok: false, error: "Invalid JSON body." }, 400);
  }

  // Honeypot field: silently succeed for bots without calling downstream APIs
  if (typeof payload.website === "string" && payload.website.trim().length > 0) {
    return json({ ok: true, message: "Subscribed." }, 200);
  }

  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return json({ ok: false, error: "Please enter a valid email address." }, 400);
  }

  // Verify Cloudflare Turnstile if configured
  if (env.TURNSTILE_SECRET_KEY) {
    const token = typeof payload.turnstileToken === "string" ? payload.turnstileToken.trim() : "";
    if (!token) {
      return json({ ok: false, error: "Verification challenge required." }, 403);
    }

    const verifyBody = new URLSearchParams({
      secret: env.TURNSTILE_SECRET_KEY,
      response: token,
    });
    const cfIp = request.headers.get("CF-Connecting-IP");
    if (cfIp) verifyBody.set("remoteip", cfIp);

    const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: verifyBody,
    });
    const verifyData = (await verifyRes.json()) as { success?: boolean };
    if (!verifyData.success) {
      return json({ ok: false, error: "Verification failed. Please try again." }, 403);
    }
  }

  if (!env.BUTTONDOWN_API_KEY) {
    return json({ ok: false, error: "Newsletter is not configured yet." }, 503);
  }

  const res = await fetch("https://api.buttondown.com/v1/subscribers", {
    method: "POST",
    headers: {
      Authorization: `Token ${env.BUTTONDOWN_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email_address: email,
      tags: ["quanhua.me"],
    }),
  });

  if (res.ok || res.status === 201) {
    return json({ ok: true, message: "Check your inbox to confirm your subscription." }, 200);
  }

  if (res.status === 400) {
    const text = await res.text();
    if (text.toLowerCase().includes("already")) {
      return json({ ok: true, message: "You are already subscribed." }, 200);
    }
    return json({ ok: false, error: "Could not subscribe this email." }, 400);
  }

  return json({ ok: false, error: "Subscription service temporarily unavailable." }, 502);
};
