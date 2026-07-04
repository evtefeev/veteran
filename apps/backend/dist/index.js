"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const benefits_1 = __importDefault(require("./routes/benefits"));
const feedback_1 = __importDefault(require("./routes/feedback"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 4000;
// Configure CORS
app.use((0, cors_1.default)({
    origin: process.env.CORS_ORIGIN || '*',
}));
// Body parsing middlewares
app.use(express_1.default.json());
// Apply routes
app.use('/api/v1', benefits_1.default);
app.use('/api/v1', feedback_1.default);
// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});
// Global error handler middleware
app.use((err, req, res, next) => {
    console.error('Unhandled Server Error:', err);
    res.status(500).json({
        success: false,
        error: {
            message: 'An unexpected error occurred on the server.',
            code: 'INTERNAL_SERVER_ERROR'
        }
    });
});
app.listen(PORT, () => {
    console.log(`Express API server listening on port ${PORT}`);
});
//# sourceMappingURL=index.js.map