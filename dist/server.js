"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = __importDefault(require("./index"));
const swagger_1 = require("./swagger");
const port = process.env.PORT || 3000;
// Configuração Swagger
(0, swagger_1.setupSwagger)(index_1.default);
index_1.default.listen(port, () => {
    console.log(`PIX Service running on port ${port}`);
    console.log(`Swagger disponível em http://localhost:${port}/api-docs`);
});
