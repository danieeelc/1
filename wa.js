// Ruta /wa: solo entrega tu WhatsApp a quien pasa Turnstile.
// Variables en Cloudflare: WA_NUMBER, TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY
const ready = e => e.WA_NUMBER && e.TURNSTILE_SITE_KEY && e.TURNSTILE_SECRET_KEY;
const toForm = url => Response.redirect(new URL('/empezar', url).href, 302);

export function onRequestGet({ request, env }) {
  if (!ready(env)) return toForm(request.url);
  return new Response(`<!doctype html><html lang="es"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>WhatsApp · Daniel Campos</title>
<style>:root{color-scheme:light dark}body{font:18px system-ui;display:grid;place-items:center;min-height:90vh;text-align:center}button{font:inherit;padding:12px 24px;border:0;border-radius:99px;background:#3B56DE;color:#fff}</style>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
<form method="post"><p>Confirma que eres una persona<br><small>Confirm you're human</small></p>
<div class="cf-turnstile" data-sitekey="${env.TURNSTILE_SITE_KEY}"></div>
<p><button>Abrir WhatsApp</button></p><p><a href="/empezar">Usar el formulario</a></p></form></html>`,
    { headers: { 'content-type': 'text/html;charset=utf-8', 'cache-control': 'no-store' } });
}

export async function onRequestPost({ request, env }) {
  if (!ready(env)) return toForm(request.url);
  const form = await request.formData();
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({
      secret: env.TURNSTILE_SECRET_KEY,
      response: form.get('cf-turnstile-response') || '',
      remoteip: request.headers.get('CF-Connecting-IP') || ''
    })
  });
  if (!(await r.json()).success) return Response.redirect(request.url, 303);
  const text = new URL(request.url).searchParams.get('text');
  const q = text ? '?text=' + encodeURIComponent(text) : '';
  return Response.redirect(`https://wa.me/${env.WA_NUMBER}${q}`, 303);
}
