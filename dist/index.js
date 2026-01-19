"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const app = (0, express_1.default)();
let cache = [];
/**
 * Carrega participantes do CSV oficial do Bacen
 */
function loadParticipants() {
    const filePath = process.env.BCB_PIX_URL || path_1.default.join(__dirname, '../data/participantes.csv');
    const records = [];
    if (fs_1.default.existsSync(filePath)) {
        const data = fs_1.default.readFileSync(filePath, 'utf8');
        const lines = data.split('\n');
        lines.forEach((line, index) => {
            if (index === 0 || !line.trim())
                return; // ignora cabeçalho e linhas vazias
            const cols = line.split(';');
            const participant = {
                ISPB: cols[2]?.trim(), // ISPB está na terceira coluna
                'Nome Reduzido': cols[1]?.trim(), // Nome Reduzido está na segunda coluna
            };
            records.push(participant);
        });
    }
    // Filtro rigoroso: apenas ISPBs válidos
    return records.filter((p) => p.ISPB &&
        /^\d{8}$/.test(p.ISPB.trim()) &&
        p.ISPB.trim() !== '00000000');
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
app.get('/', (req, res) => {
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
app.get('/pix/participants', (req, res) => {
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
app.get('/pix/participants/:ispb', (req, res) => {
    const { ispb } = req.params;
    const participant = cache.find((p) => p.ISPB === ispb);
    if (!participant) {
        return res.status(404).json({ error: 'Participant not found' });
    }
    res.json(participant);
});
exports.default = app;
