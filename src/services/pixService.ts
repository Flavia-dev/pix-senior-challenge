import express, { Request, Response } from 'express';
import axios from 'axios';
import { parse } from 'csv-parse/sync';
import fs from 'fs';
import path from 'path';
import 'dotenv/config';

const app = express();

interface Participant {
  ISPB: string;
  'Nome Reduzido': string;
  [key: string]: unknown;
}

let cache: Participant[] | null = null;
let cacheTimestamp: number | null = null;
const CACHE_TTL = 1000 * 60 * 5;

async function loadParticipants(): Promise<Participant[]> {
  const source = process.env.BCB_PIX_URL as string;
  let csvData: string;

  if (source.startsWith('http://') || source.startsWith('https://')) {
    const response = await axios.get(source, { responseType: 'text' });
    csvData = response.data;
  } else {
    const filePath = path.resolve(source);
    csvData = fs.readFileSync(filePath, 'utf-8');
  }

  const records = parse(csvData, {
    columns: true,
    skip_empty_lines: true,
    delimiter: ';',
    from_line: 2,
    relax_column_count: true,
  }) as Participant[];

  return records.filter(p => p.ISPB && typeof p.ISPB === 'string' && p.ISPB.trim() !== '');
}

app.get('/', (req: Request, res: Response) => {
  res.send('PIX Service está rodando 🚀');
});

app.get('/pix/participants', async (req: Request, res: Response) => {
  try {
    if (!cache || !cacheTimestamp || Date.now() - cacheTimestamp > CACHE_TTL) {
      cache = await loadParticipants();
      cacheTimestamp = Date.now();
    }
    res.json(cache);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao consultar participantes do Bacen' });
  }
});

app.get('/pix/participants/:ispb', async (req: Request, res: Response) => {
  const { ispb } = req.params;
  try {
    if (!cache || !cacheTimestamp || Date.now() - cacheTimestamp > CACHE_TTL) {
      cache = await loadParticipants();
      cacheTimestamp = Date.now();
    }
    const participant = cache.find(p => p.ISPB === ispb);
    if (!participant) {
      return res.status(404).json({ error: 'Participant not found' });
    }
    res.json(participant);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao consultar participantes do Bacen' });
  }
});

export default app;
