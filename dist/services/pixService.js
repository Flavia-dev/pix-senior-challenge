"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const axios_1 = __importDefault(require("axios"));
const sync_1 = require("csv-parse/sync");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
require("dotenv/config");
const app = (0, express_1.default)();
let cache = null;
let cacheTimestamp = null;
const CACHE_TTL = 1000 * 60 * 5;
async function loadParticipants() {
    const source = process.env.BCB_PIX_URL;
    let csvData;
    if (source.startsWith('http://') || source.startsWith('https://')) {
        const response = await axios_1.default.get(source, { responseType: 'text' });
        csvData = response.data;
    }
    else {
        const filePath = path_1.default.resolve(source);
        csvData = fs_1.default.readFileSync(filePath, 'utf-8');
    }
    const records = (0, sync_1.parse)(csvData, {
        columns: true,
        skip_empty_lines: true,
        delimiter: ';',
        from_line: 2,
        relax_column_count: true,
    });
    return records.filter(p => p.ISPB && typeof p.ISPB === 'string' && p.ISPB.trim() !== '');
}
app.get('/', (req, res) => {
    res.send('PIX Service está rodando 🚀');
});
app.get('/pix/participants', async (req, res) => {
    try {
        if (!cache || !cacheTimestamp || Date.now() - cacheTimestamp > CACHE_TTL) {
            cache = await loadParticipants();
            cacheTimestamp = Date.now();
        }
        res.json(cache);
    }
    catch (error) {
        res.status(500).json({ error: 'Erro ao consultar participantes do Bacen' });
    }
});
app.get('/pix/participants/:ispb', async (req, res) => {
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
    }
    catch (error) {
        res.status(500).json({ error: 'Erro ao consultar participantes do Bacen' });
    }
});
exports.default = app;
