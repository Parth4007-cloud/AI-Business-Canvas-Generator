import { Database } from "bun:sqlite";

const db = new Database("ai-business-canvas.db", { create: true });

// Enable WAL mode for better concurrent reads
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS canvases (
    id TEXT PRIMARY KEY,
    business_name TEXT NOT NULL,
    industry TEXT NOT NULL,
    target_market TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS canvas_blocks (
    id TEXT PRIMARY KEY,
    canvas_id TEXT NOT NULL REFERENCES canvases(id) ON DELETE CASCADE,
    block_type TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    items TEXT,
    sort_order INTEGER NOT NULL
  );
`);

export interface CanvasRow {
  id: string;
  business_name: string;
  industry: string;
  target_market: string;
  created_at: number;
}

export interface CanvasBlockRow {
  id: string;
  canvas_id: string;
  block_type: string;
  title: string;
  description: string;
  items: string | null;
  sort_order: number;
}

export function getAllCanvases(): CanvasRow[] {
  return db.query("SELECT * FROM canvases ORDER BY created_at DESC").all() as CanvasRow[];
}

export function getCanvasById(id: string): CanvasRow | null {
  return db.query("SELECT * FROM canvases WHERE id = ?").get(id) as CanvasRow | null;
}

export function getBlocksByCanvasId(canvasId: string): CanvasBlockRow[] {
  return db.query("SELECT * FROM canvas_blocks WHERE canvas_id = ? ORDER BY sort_order").all(canvasId) as CanvasBlockRow[];
}

export function insertCanvas(canvas: CanvasRow): void {
  db.query("INSERT INTO canvases (id, business_name, industry, target_market, created_at) VALUES (?, ?, ?, ?, ?)")
    .run(canvas.id, canvas.business_name, canvas.industry, canvas.target_market, canvas.created_at);
}

export function insertBlock(block: Omit<CanvasBlockRow, "items">): void {
  db.query("INSERT INTO canvas_blocks (id, canvas_id, block_type, title, description, sort_order) VALUES (?, ?, ?, ?, ?, ?)")
    .run(block.id, block.canvas_id, block.block_type, block.title, block.description, block.sort_order);
}

export function updateBlockItems(id: string, items: string): void {
  db.query("UPDATE canvas_blocks SET items = ? WHERE id = ?")
    .run(items, id);
}

export function deleteCanvas(id: string): void {
  db.query("DELETE FROM canvases WHERE id = ?").run(id);
}

export default db;
