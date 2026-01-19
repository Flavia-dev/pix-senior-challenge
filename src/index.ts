import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';

export interface Participant {
  ISPB: string;
  'Nome Reduzido': string;
  [key: string]: string;
}

const app = express();
let cache: Participant[] = [];

/**
 * Carrega participantes do CSV oficial do Bacen
 */
function loadParticipants(): Participant[] {
  const filePath = process.env.BCB_PIX_URL || path.join(__dirname, '../data/participantes.csv');
  const records: Participant[] = [];

  if (fs.existsSync(filePath)) {
    const data = fs.readFileSync(filePath, 'utf8');
    const lines = data.split('\n');

    lines.forEach((line, index) => {
      if (index === 0 || !line.trim()) return; // ignora cabeçalho e linhas vazias
      const cols = line.split(';');
      const participant: Participant = {
        ISPB: cols[2]?.trim(),              // ISPB está na terceira coluna
        'Nome Reduzido': cols[1]?.trim(),   // Nome Reduzido está na segunda coluna
      };
      records.push(participant);
    });
  }

  // Filtro rigoroso: apenas ISPBs válidos
  return records.filter(
    (p: Participant) =>
      p.ISPB &&
      /^\d{8}$/.test(p.ISPB.trim()) &&
      p.ISPB.trim() !== '00000000'
  );
}

// Inicializa cache
cache = loadParticipants();

/**
 * @openapi
 * /:
 *   get:
 *     summary: Status do serviço
 *     responses:
 *       200:
 *         description: Serviço ativo
 */
app.get('/', (req: Request, res: Response) => {
  res.send('PIX Service está rodando 🚀');
});

/**
 * @openapi
 * /pix/participants:
 *   get:
 *     summary: Lista todos os participantes do PIX
 *     responses:
 *       200:
 *         description: Lista de participantes
 */
app.get('/pix/participants', (req: Request, res: Response) => {
  res.json(cache);
});

/**
 * @openapi
 * /pix/participants/{ispb}:
 *   get:
 *     summary: Busca participante pelo ISPB
 *     parameters:
 *       - in: path
 *         name: ispb
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Participante encontrado
 *       404:
 *         description: Participante não encontrado
 */
app.get('/pix/participants/:ispb', (req: Request, res: Response) => {
  const { ispb } = req.params;
  const participant = cache.find((p) => p.ISPB === ispb);

  if (!participant) {
    return res.status(404).json({ error: 'Participant not found' });
  }

  res.json(participant);
});

export default app;
