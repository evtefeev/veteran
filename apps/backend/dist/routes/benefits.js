"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const drizzle_orm_1 = require("drizzle-orm");
const client_1 = require("@veteran/db/client");
const schema = __importStar(require("@veteran/db/schema"));
const router = (0, express_1.Router)();
// Get list of all categories
router.get('/categories', async (req, res) => {
    try {
        const list = await client_1.db.query.categories.findMany({
            orderBy: (categories, { asc }) => [asc(categories.sortOrder)]
        });
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});
// Get list of all regions
router.get('/regions', async (req, res) => {
    try {
        const list = await client_1.db.query.regions.findMany({
            orderBy: (regions, { asc }) => [asc(regions.nameUk)]
        });
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});
// Get list of all veteran eligibility categories
router.get('/veteran-categories', async (req, res) => {
    try {
        const list = await client_1.db.query.veteranCategories.findMany();
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});
// List, search & filter benefits
router.get('/benefits', async (req, res) => {
    try {
        const { categoryId, regionId, veteranCategoryId, q } = req.query;
        const conditions = [];
        // Filter by category
        if (categoryId && typeof categoryId === 'string') {
            conditions.push((0, drizzle_orm_1.eq)(schema.benefits.categoryId, categoryId));
        }
        // Filter by status (only published for public)
        conditions.push((0, drizzle_orm_1.eq)(schema.benefits.status, 'published'));
        // Execute query with relational references
        let list = await client_1.db.query.benefits.findMany({
            where: conditions.length > 0 ? (0, drizzle_orm_1.and)(...conditions) : undefined,
            with: {
                category: true,
                benefitVeteranCategories: {
                    with: {
                        veteranCategory: true
                    }
                },
                benefitRegions: {
                    with: {
                        region: true
                    }
                }
            }
        });
        // Client-side or custom filter simulation for geographic and veteran category associations (many-to-many)
        if (regionId && typeof regionId === 'string') {
            list = list.filter((b) => b.scope === 'national' || b.benefitRegions.some((r) => r.regionId === regionId));
        }
        if (veteranCategoryId && typeof veteranCategoryId === 'string') {
            list = list.filter((b) => b.benefitVeteranCategories.some((c) => c.categoryId === veteranCategoryId));
        }
        // Apply Full-Text search query filter if search string is present
        if (q && typeof q === 'string' && q.trim().length > 0) {
            const searchTerms = q.trim();
            const searchResults = await client_1.db.select({ id: schema.benefits.id }).from(schema.benefits)
                .where((0, drizzle_orm_1.sql) `to_tsvector('ukrainian', ${schema.benefits.titleUk} || ' ' || ${schema.benefits.descriptionUk}) @@ plainto_tsquery('ukrainian', ${searchTerms})`);
            const matchedIds = new Set(searchResults.map(r => r.id));
            list = list.filter(b => matchedIds.has(b.id));
        }
        res.json({
            success: true,
            data: list.map((b) => ({
                id: b.id,
                categoryId: b.categoryId,
                titleUk: b.titleUk,
                descriptionUk: b.descriptionUk,
                scope: b.scope,
                category: b.category,
                regions: b.benefitRegions.map(r => r.region),
                veteranCategories: b.benefitVeteranCategories.map(c => c.veteranCategory)
            }))
        });
    }
    catch (error) {
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});
// Get individual benefit by ID with all service documents, procedures, and FAQs
router.get('/benefits/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const data = await client_1.db.query.benefits.findFirst({
            where: (0, drizzle_orm_1.eq)(schema.benefits.id, id),
            with: {
                category: true,
                benefitVeteranCategories: {
                    with: {
                        veteranCategory: true
                    }
                },
                benefitRegions: {
                    with: {
                        region: true
                    }
                },
                benefitLaws: {
                    with: {
                        law: true,
                        lawArticle: true
                    }
                },
                services: {
                    with: {
                        institution: true,
                        serviceDocuments: {
                            with: {
                                document: true
                            }
                        },
                        procedures: {
                            with: {
                                steps: {
                                    orderBy: (steps, { asc }) => [asc(steps.stepNumber)]
                                }
                            }
                        }
                    }
                },
                faqs: {
                    orderBy: (faqs, { asc }) => [asc(faqs.sortOrder)]
                }
            }
        });
        if (!data) {
            return res.status(404).json({
                success: false,
                error: { message: 'Benefit article not found.' }
            });
        }
        // Structure response payload matching shared-types interfaces
        res.json({
            success: true,
            data: {
                id: data.id,
                categoryId: data.categoryId,
                titleUk: data.titleUk,
                descriptionUk: data.descriptionUk,
                scope: data.scope,
                createdAt: data.createdAt.toISOString(),
                updatedAt: data.updatedAt.toISOString(),
                category: data.category,
                regions: data.benefitRegions.map(r => r.region),
                veteranCategories: data.benefitVeteranCategories.map(c => c.veteranCategory),
                laws: data.benefitLaws.map(l => ({
                    ...l.law,
                    articles: l.lawArticle ? [l.lawArticle] : []
                })),
                services: data.services.map(s => ({
                    id: s.id,
                    benefitId: s.benefitId,
                    titleUk: s.titleUk,
                    descriptionUk: s.descriptionUk,
                    processingTimeDays: s.processingTimeDays,
                    costUah: Number(s.costUah),
                    institution: s.institution,
                    documents: s.serviceDocuments.map(sd => ({
                        document: sd.document,
                        isRequired: sd.isRequired,
                        notes: sd.notes || undefined
                    })),
                    procedures: s.procedures
                })),
                faqs: data.faqs
            }
        });
    }
    catch (error) {
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});
exports.default = router;
//# sourceMappingURL=benefits.js.map