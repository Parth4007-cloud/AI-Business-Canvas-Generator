import { Router, type Request, type Response } from "express";
import { generateObject } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import {
  insertCanvas,
  insertBlock,
  getAllCanvases,
  getCanvasById,
  getBlocksByCanvasId,
  updateBlockItems,
  deleteCanvas,
  type CanvasRow,
  type CanvasBlockRow,
} from "../db.js";

const router = Router();

// Business Model Canvas Block Types
const BLOCK_TYPES = [
  "value_propositions",
  "customer_segments",
  "channels",
  "customer_relationships",
  "revenue_streams",
  "key_resources",
  "key_activities",
  "key_partnerships",
  "cost_structure"
] as const;

// --- Helpers ---

function mapBlockRow(row: CanvasBlockRow) {
  return {
    id: row.id,
    blockType: row.block_type,
    title: row.title,
    description: row.description,
    items: row.items ? JSON.parse(row.items) : [],
  };
}

function mapCanvasRow(canvas: CanvasRow, blocks: CanvasBlockRow[]) {
  return {
    id: canvas.id,
    businessName: canvas.business_name,
    industry: canvas.industry,
    targetMarket: canvas.target_market,
    blocks: blocks.map(mapBlockRow),
    createdAt: canvas.created_at,
  };
}

// --- Routes ---

// GET /api/canvases
router.get("/canvases", (_req: Request, res: Response) => {
  const canvases = getAllCanvases();
  const result = canvases.map((c) => {
    const blocks = getBlocksByCanvasId(c.id);
    return mapCanvasRow(c, blocks);
  });
  res.json(result);
});

// GET /api/canvases/:id
router.get("/canvases/:id", (req: Request, res: Response) => {
  const canvas = getCanvasById(req.params.id);
  if (!canvas) {
    res.status(404).json({ error: "Canvas not found" });
    return;
  }
  const blocks = getBlocksByCanvasId(canvas.id);
  res.json(mapCanvasRow(canvas, blocks));
});

// POST /api/generate-canvas
router.post("/generate-canvas", async (req: Request, res: Response) => {
  const { businessName, industry, targetMarket, productDescription, businessGoals } = req.body;

  if (!businessName || !industry || !targetMarket) {
    res.status(400).json({ error: "businessName, industry, and targetMarket are required" });
    return;
  }

  try {
    // Define schema for Business Model Canvas
    const canvasSchema = z.object({
      valuePropositions: z.object({
        title: z.string().describe("Title of this block"),
        description: z.string().describe("What value does the business deliver to customers?"),
        items: z.array(z.string()).describe("List of specific value propositions")
      }),
      customerSegments: z.object({
        title: z.string().describe("Title of this block"),
        description: z.string().describe("Who are the target customers?"),
        items: z.array(z.string()).describe("List of customer segments")
      }),
      channels: z.object({
        title: z.string().describe("Title of this block"),
        description: z.string().describe("How does the business reach customers?"),
        items: z.array(z.string()).describe("List of channels")
      }),
      customerRelationships: z.object({
        title: z.string().describe("Title of this block"),
        description: z.string().describe("What type of relationship does the business maintain with customers?"),
        items: z.array(z.string()).describe("List of relationship types")
      }),
      revenueStreams: z.object({
        title: z.string().describe("Title of this block"),
        description: z.string().describe("How does the business generate revenue?"),
        items: z.array(z.string()).describe("List of revenue streams")
      }),
      keyResources: z.object({
        title: z.string().describe("Title of this block"),
        description: z.string().describe("What key resources does the business need?"),
        items: z.array(z.string()).describe("List of key resources")
      }),
      keyActivities: z.object({
        title: z.string().describe("Title of this block"),
        description: z.string().describe("What key activities must the business perform?"),
        items: z.array(z.string()).describe("List of key activities")
      }),
      keyPartnerships: z.object({
        title: z.string().describe("Title of this block"),
        description: z.string().describe("Who are the key partners and suppliers?"),
        items: z.array(z.string()).describe("List of key partnerships")
      }),
      costStructure: z.object({
        title: z.string().describe("Title of this block"),
        description: z.string().describe("What are the main costs?"),
        items: z.array(z.string()).describe("List of cost items")
      }),
    });

    const prompt = `Create a comprehensive Business Model Canvas for the following business:

Business Name: "${businessName}"
Industry: ${industry}
Target Market: ${targetMarket}
${productDescription ? `Product/Service Description: ${productDescription}` : ''}
${businessGoals ? `Business Goals: ${businessGoals}` : ''}

Generate detailed content for all 9 building blocks of the Business Model Canvas. Be specific, practical, and actionable.`;

    const { object } = await generateObject({
      model: google("gemini-2.5-flash"),
      schema: canvasSchema,
      prompt,
    });

    const canvasId = crypto.randomUUID();
    const canvas: CanvasRow = {
      id: canvasId,
      business_name: businessName,
      industry,
      target_market: targetMarket,
      created_at: Date.now(),
    };

    insertCanvas(canvas);

    const blockEntries = Object.entries(object);
    const blocks = blockEntries.map(([key, value], index) => {
      const blockId = crypto.randomUUID();
      const blockRow = {
        id: blockId,
        canvas_id: canvasId,
        block_type: key,
        title: value.title,
        description: value.description,
        items: JSON.stringify(value.items),
        sort_order: index,
      };
      insertBlock({
        id: blockId,
        canvas_id: canvasId,
        block_type: key,
        title: value.title,
        description: value.description,
        sort_order: index,
      });
      return blockRow as CanvasBlockRow;
    });

    res.json(mapCanvasRow(canvas, blocks));
  } catch (error) {
    console.error("Error generating canvas:", error);
    res.status(500).json({ error: "Failed to generate canvas" });
  }
});

// DELETE /api/canvases/:id
router.delete("/canvases/:id", (req: Request, res: Response) => {
  deleteCanvas(req.params.id);
  res.json({ success: true });
});

export default router;
