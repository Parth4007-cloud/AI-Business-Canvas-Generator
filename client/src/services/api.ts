import type { Canvas, CreateCanvasRequest } from '../types';

const API_BASE = '/api';

export async function getCanvases(): Promise<Canvas[]> {
  const response = await fetch(`${API_BASE}/canvases`);
  if (!response.ok) throw new Error('Failed to fetch canvases');
  return response.json();
}

export async function getCanvas(id: string): Promise<Canvas> {
  const response = await fetch(`${API_BASE}/canvases/${id}`);
  if (!response.ok) throw new Error('Failed to fetch canvas');
  return response.json();
}

export async function generateCanvas(request: CreateCanvasRequest): Promise<Canvas> {
  const response = await fetch(`${API_BASE}/generate-canvas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
  if (!response.ok) throw new Error('Failed to generate canvas');
  return response.json();
}

export async function deleteCanvas(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/canvases/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete canvas');
}
