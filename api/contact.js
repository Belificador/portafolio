import { neon } from '@neondatabase/serverless';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

function getConnectionString() {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    ''
  );
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const connectionString = getConnectionString();
  if (!connectionString) {
    console.error('[contact] Falta DATABASE_URL o POSTGRES_URL en el entorno');
    return res.status(500).json({ error: 'Base de datos no configurada' });
  }

  const body = parseBody(req);
  const nombre = String(body.nombre ?? '').trim();
  const email = String(body.email ?? '').trim();
  const tipo = String(body.tipo ?? '').trim();
  const presupuesto = String(body.presupuesto ?? '').trim();
  const mensaje = String(body.mensaje ?? '').trim();

  if (nombre.length < 2 || nombre.length > 120) {
    return res.status(400).json({ error: 'Nombre inválido' });
  }

  if (!EMAIL_RE.test(email) || email.length > 160) {
    return res.status(400).json({ error: 'Email inválido' });
  }

  if (mensaje.length < 1 || mensaje.length > 4000) {
    return res.status(400).json({ error: 'Mensaje inválido' });
  }

  try {
    const sql = neon(connectionString);

    await sql`
      INSERT INTO contact_messages (name, email, project_type, budget, message)
      VALUES (${nombre}, ${email}, ${tipo || null}, ${presupuesto || null}, ${mensaje})
    `;

    return res.status(201).json({ ok: true });
  } catch (error) {
    console.error('[contact] Error al guardar la solicitud:', error);
    return res.status(500).json({ error: 'No se pudo guardar la solicitud' });
  }
}
