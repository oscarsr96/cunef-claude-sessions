// Biblioteca de skills: lista pública (GET), subida y borrado con clave (POST/DELETE).
// Cada skill vive en Vercel Blob como skills/<slug>/<slug>.zip + skills/<slug>/meta.json.
import { list, put, del } from "@vercel/blob";
import { unzipSync, strFromU8 } from "fflate";
import { timingSafeEqual } from "node:crypto";

const MAX_BYTES = 4 * 1024 * 1024; // límite del body de una función de Vercel (~4.5 MB)
const BLOB_OPTS = {
  access: "public",
  allowOverwrite: true,
  cacheControlMaxAge: 60,
};

export default async function handler(req, res) {
  try {
    if (req.method === "GET") return await listSkills(res);
    if (req.method === "POST" || req.method === "DELETE") {
      if (!isAdmin(req)) return send(res, 401, { error: "Clave incorrecta" });
      return req.method === "POST"
        ? await uploadSkill(req, res)
        : await deleteSkill(req, res);
    }
    res.setHeader("Allow", "GET, POST, DELETE");
    return send(res, 405, { error: "Método no permitido" });
  } catch (err) {
    console.error(err);
    return send(res, 500, { error: "Error interno" });
  }
}

async function listSkills(res) {
  const { blobs } = await list({ prefix: "skills/" });
  const metas = blobs.filter((b) => b.pathname.endsWith("/meta.json"));
  const skills = (
    await Promise.all(
      metas.map(async (b) => {
        const r = await fetch(`${b.url}?v=${Date.parse(b.uploadedAt)}`);
        return r.ok ? r.json() : null;
      }),
    )
  )
    .filter(Boolean)
    .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
  // Cacheado en el edge: la home la visitan muchos alumnos y list() consume cuota.
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=60, stale-while-revalidate=3600",
  );
  return send(res, 200, { skills });
}

async function uploadSkill(req, res) {
  const body = await readBody(req);
  if (!body) return send(res, 413, { error: "El zip supera los 4 MB" });

  let files;
  try {
    files = unzipSync(new Uint8Array(body));
  } catch {
    return send(res, 400, { error: "El fichero no es un zip válido" });
  }
  // SKILL.md en la raíz o dentro de la carpeta de la skill (lo habitual).
  const skillPath = Object.keys(files)
    .filter((p) => /(^|\/)SKILL\.md$/i.test(p) && !p.startsWith("__MACOSX/"))
    .sort((a, b) => a.split("/").length - b.split("/").length)[0];
  if (!skillPath)
    return send(res, 400, { error: "El zip no contiene un SKILL.md" });

  const fm = parseFrontmatter(strFromU8(files[skillPath]));
  const slug = slugify(fm.name || skillPath.split("/").slice(-2, -1)[0] || "");
  if (!slug)
    return send(res, 400, { error: "El SKILL.md no tiene un name válido" });

  const zip = await put(`skills/${slug}/${slug}.zip`, body, {
    ...BLOB_OPTS,
    contentType: "application/zip",
  });
  const meta = {
    slug,
    name: fm.name || slug,
    description: fm.description || "",
    size: body.length,
    url: zip.url,
    downloadUrl: zip.downloadUrl,
    uploadedAt: new Date().toISOString(),
  };
  await put(`skills/${slug}/meta.json`, JSON.stringify(meta), {
    ...BLOB_OPTS,
    contentType: "application/json",
  });
  return send(res, 201, { skill: meta });
}

async function deleteSkill(req, res) {
  const slug = slugify(
    new URL(req.url, "http://x").searchParams.get("slug") || "",
  );
  if (!slug) return send(res, 400, { error: "Falta el slug" });
  const { blobs } = await list({ prefix: `skills/${slug}/` });
  if (!blobs.length) return send(res, 404, { error: "No existe esa skill" });
  await del(blobs.map((b) => b.url));
  return send(res, 200, { deleted: slug });
}

function isAdmin(req) {
  const expected = process.env.SKILLS_ADMIN_KEY || "";
  const given = String(req.headers["x-admin-key"] || "");
  if (!expected || given.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

// Body binario: el runtime de Vercel lo entrega como Buffer en req.body si llega como
// application/octet-stream; si no, se lee del stream. null si excede el límite.
async function readBody(req) {
  if (Buffer.isBuffer(req.body)) return req.body.length > MAX_BYTES ? null : req.body;
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_BYTES) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

// Frontmatter YAML mínimo: name y description, admite comillas y bloques > / |.
export function parseFrontmatter(md) {
  const m = md.replace(/^﻿/, "").match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const out = {};
  const lines = m[1].split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const kv = lines[i].match(/^([A-Za-z_-]+):\s*(.*)$/);
    if (!kv) continue;
    let value = kv[2].trim();
    if (/^[>|][-+]?$/.test(value)) {
      const block = [];
      while (
        i + 1 < lines.length &&
        /^(\s+|$)/.test(lines[i + 1]) &&
        lines[i + 1] !== ""
      ) {
        block.push(lines[++i].trim());
      }
      value = block.join(value.startsWith("|") ? "\n" : " ");
    } else if (/^(["']).*\1$/.test(value)) {
      value = value.slice(1, -1);
    }
    out[kv[1]] = value;
  }
  return out;
}

function slugify(s) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(data));
}
