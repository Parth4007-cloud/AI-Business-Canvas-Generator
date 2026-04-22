export interface CanvasBlock {
  id: string;
  blockType: string;
  title: string;
  description: string;
  items: string[];
}

export interface Canvas {
  id: string;
  businessName: string;
  industry: string;
  targetMarket: string;
  blocks: CanvasBlock[];
  createdAt: number;
}

export interface CreateCanvasRequest {
  businessName: string;
  industry: string;
  targetMarket: string;
  productDescription?: string;
  businessGoals?: string;
}
