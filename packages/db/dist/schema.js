"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.procedureStepRelations = exports.procedureRelations = exports.serviceDocumentRelations = exports.serviceRelations = exports.lawRelations = exports.benefitLawRelations = exports.benefitRegionRelations = exports.benefitVeteranCategoryRelations = exports.benefitRelations = exports.categoryRelations = exports.auditLogs = exports.contentVersions = exports.feedback = exports.faqs = exports.userFavorites = exports.procedureSteps = exports.procedures = exports.serviceDocuments = exports.services = exports.institutions = exports.documents = exports.benefitLaws = exports.benefitRegions = exports.benefitVeteranCategories = exports.benefits = exports.lawArticles = exports.laws = exports.categories = exports.veteranCategories = exports.cities = exports.districts = exports.regions = exports.users = exports.roles = exports.vector = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const drizzle_orm_1 = require("drizzle-orm");
// Custom pgvector type for future embedding integration
exports.vector = (0, pg_core_1.customType)({
    dataType() {
        return 'vector(1536)';
    },
    toDriver(value) {
        return `[${value.join(',')}]`;
    },
    fromDriver(value) {
        if (typeof value === 'string') {
            return value.slice(1, -1).split(',').map(Number);
        }
        return value;
    }
});
// 1. Authentication and Authorization
exports.roles = (0, pg_core_1.pgTable)('roles', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    name: (0, pg_core_1.varchar)('name', { length: 50 }).unique().notNull(),
    description: (0, pg_core_1.text)('description'),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
});
exports.users = (0, pg_core_1.pgTable)('users', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    email: (0, pg_core_1.varchar)('email', { length: 255 }).unique().notNull(),
    passwordHash: (0, pg_core_1.varchar)('password_hash', { length: 255 }).notNull(),
    firstName: (0, pg_core_1.varchar)('first_name', { length: 100 }).notNull(),
    lastName: (0, pg_core_1.varchar)('last_name', { length: 100 }).notNull(),
    isActive: (0, pg_core_1.boolean)('is_active').default(true).notNull(),
    roleId: (0, pg_core_1.uuid)('role_id').references(() => exports.roles.id, { onDelete: 'restrict' }),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at', { withTimezone: true }).defaultNow().notNull(),
});
// 2. Geographic Hierarchy
exports.regions = (0, pg_core_1.pgTable)('regions', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    nameUk: (0, pg_core_1.varchar)('name_uk', { length: 100 }).unique().notNull(),
    nameEn: (0, pg_core_1.varchar)('name_en', { length: 100 }).unique(),
    code: (0, pg_core_1.varchar)('code', { length: 10 }).unique(),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
});
exports.districts = (0, pg_core_1.pgTable)('districts', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    regionId: (0, pg_core_1.uuid)('region_id').references(() => exports.regions.id, { onDelete: 'cascade' }).notNull(),
    nameUk: (0, pg_core_1.varchar)('name_uk', { length: 100 }).notNull(),
    code: (0, pg_core_1.varchar)('code', { length: 20 }).unique(),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
});
exports.cities = (0, pg_core_1.pgTable)('cities', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    districtId: (0, pg_core_1.uuid)('district_id').references(() => exports.districts.id, { onDelete: 'cascade' }).notNull(),
    nameUk: (0, pg_core_1.varchar)('name_uk', { length: 100 }).notNull(),
    type: (0, pg_core_1.varchar)('type', { length: 20 }).notNull(), // 'city', 'town', 'village'
    code: (0, pg_core_1.varchar)('code', { length: 20 }).unique(),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
});
// 3. Core Legal and Service Content
exports.veteranCategories = (0, pg_core_1.pgTable)('veteran_categories', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    nameUk: (0, pg_core_1.varchar)('name_uk', { length: 150 }).unique().notNull(),
    descriptionUk: (0, pg_core_1.text)('description_uk'),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
});
exports.categories = (0, pg_core_1.pgTable)('categories', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    nameUk: (0, pg_core_1.varchar)('name_uk', { length: 100 }).unique().notNull(),
    iconName: (0, pg_core_1.varchar)('icon_name', { length: 50 }),
    sortOrder: (0, pg_core_1.integer)('sort_order').default(0).notNull(),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
});
exports.laws = (0, pg_core_1.pgTable)('laws', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    titleUk: (0, pg_core_1.text)('title_uk').notNull(),
    number: (0, pg_core_1.varchar)('number', { length: 50 }),
    adoptionDate: (0, pg_core_1.date)('adoption_date'),
    radaUrl: (0, pg_core_1.text)('rada_url'),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
});
exports.lawArticles = (0, pg_core_1.pgTable)('law_articles', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    lawId: (0, pg_core_1.uuid)('law_id').references(() => exports.laws.id, { onDelete: 'cascade' }).notNull(),
    number: (0, pg_core_1.varchar)('number', { length: 20 }).notNull(),
    titleUk: (0, pg_core_1.text)('title_uk'),
    contentUk: (0, pg_core_1.text)('content_uk').notNull(),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
});
exports.benefits = (0, pg_core_1.pgTable)('benefits', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    categoryId: (0, pg_core_1.uuid)('category_id').references(() => exports.categories.id, { onDelete: 'restrict' }).notNull(),
    titleUk: (0, pg_core_1.varchar)('title_uk', { length: 255 }).notNull(),
    descriptionUk: (0, pg_core_1.text)('description_uk').notNull(),
    scope: (0, pg_core_1.varchar)('scope', { length: 20 }).default('national').notNull(), // 'national' or 'regional'
    status: (0, pg_core_1.varchar)('status', { length: 20 }).default('draft').notNull(), // 'draft', 'review', 'published'
    embedding: (0, exports.vector)('embedding'),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at', { withTimezone: true }).defaultNow().notNull(),
});
// Many-to-many: Benefits <-> Veteran Categories
exports.benefitVeteranCategories = (0, pg_core_1.pgTable)('benefit_veteran_categories', {
    benefitId: (0, pg_core_1.uuid)('benefit_id').references(() => exports.benefits.id, { onDelete: 'cascade' }).notNull(),
    categoryId: (0, pg_core_1.uuid)('category_id').references(() => exports.veteranCategories.id, { onDelete: 'cascade' }).notNull(),
}, (t) => ({
    pk: (0, pg_core_1.primaryKey)({ columns: [t.benefitId, t.categoryId] }),
}));
// Many-to-many: Benefits <-> Regions (local benefits)
exports.benefitRegions = (0, pg_core_1.pgTable)('benefit_regions', {
    benefitId: (0, pg_core_1.uuid)('benefit_id').references(() => exports.benefits.id, { onDelete: 'cascade' }).notNull(),
    regionId: (0, pg_core_1.uuid)('region_id').references(() => exports.regions.id, { onDelete: 'cascade' }).notNull(),
}, (t) => ({
    pk: (0, pg_core_1.primaryKey)({ columns: [t.benefitId, t.regionId] }),
}));
// Many-to-many: Benefits <-> Laws
exports.benefitLaws = (0, pg_core_1.pgTable)('benefit_laws', {
    benefitId: (0, pg_core_1.uuid)('benefit_id').references(() => exports.benefits.id, { onDelete: 'cascade' }).notNull(),
    lawId: (0, pg_core_1.uuid)('law_id').references(() => exports.laws.id, { onDelete: 'cascade' }).notNull(),
    lawArticleId: (0, pg_core_1.uuid)('law_article_id').references(() => exports.lawArticles.id, { onDelete: 'set null' }),
}, (t) => ({
    pk: (0, pg_core_1.primaryKey)({ columns: [t.benefitId, t.lawId] }),
}));
// 4. Documents and Institutions
exports.documents = (0, pg_core_1.pgTable)('documents', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    titleUk: (0, pg_core_1.varchar)('title_uk', { length: 255 }).notNull(),
    descriptionUk: (0, pg_core_1.text)('description_uk'),
    templateUrl: (0, pg_core_1.text)('template_url'),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
});
exports.institutions = (0, pg_core_1.pgTable)('institutions', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    cityId: (0, pg_core_1.uuid)('city_id').references(() => exports.cities.id, { onDelete: 'restrict' }).notNull(),
    nameUk: (0, pg_core_1.varchar)('name_uk', { length: 255 }).notNull(),
    addressUk: (0, pg_core_1.text)('address_uk').notNull(),
    latitude: (0, pg_core_1.decimal)('latitude', { precision: 9, scale: 6 }),
    longitude: (0, pg_core_1.decimal)('longitude', { precision: 9, scale: 6 }),
    phoneNumbers: (0, pg_core_1.text)('phone_numbers').array().notNull(),
    email: (0, pg_core_1.varchar)('email', { length: 255 }),
    website: (0, pg_core_1.text)('website'),
    workingHours: (0, pg_core_1.jsonb)('working_hours'),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
});
exports.services = (0, pg_core_1.pgTable)('services', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    benefitId: (0, pg_core_1.uuid)('benefit_id').references(() => exports.benefits.id, { onDelete: 'cascade' }).notNull(),
    titleUk: (0, pg_core_1.varchar)('title_uk', { length: 255 }).notNull(),
    descriptionUk: (0, pg_core_1.text)('description_uk').notNull(),
    processingTimeDays: (0, pg_core_1.integer)('processing_time_days'),
    costUah: (0, pg_core_1.decimal)('cost_uah', { precision: 10, scale: 2 }).default('0.00').notNull(),
    institutionId: (0, pg_core_1.uuid)('institution_id').references(() => exports.institutions.id, { onDelete: 'set null' }),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
});
exports.serviceDocuments = (0, pg_core_1.pgTable)('service_documents', {
    serviceId: (0, pg_core_1.uuid)('service_id').references(() => exports.services.id, { onDelete: 'cascade' }).notNull(),
    documentId: (0, pg_core_1.uuid)('document_id').references(() => exports.documents.id, { onDelete: 'cascade' }).notNull(),
    isRequired: (0, pg_core_1.boolean)('is_required').default(true).notNull(),
    notes: (0, pg_core_1.text)('notes'),
}, (t) => ({
    pk: (0, pg_core_1.primaryKey)({ columns: [t.serviceId, t.documentId] }),
}));
exports.procedures = (0, pg_core_1.pgTable)('procedures', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    serviceId: (0, pg_core_1.uuid)('service_id').references(() => exports.services.id, { onDelete: 'cascade' }).notNull(),
    titleUk: (0, pg_core_1.varchar)('title_uk', { length: 255 }).notNull(),
    descriptionUk: (0, pg_core_1.text)('description_uk'),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
});
exports.procedureSteps = (0, pg_core_1.pgTable)('procedure_steps', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    procedureId: (0, pg_core_1.uuid)('procedure_id').references(() => exports.procedures.id, { onDelete: 'cascade' }).notNull(),
    stepNumber: (0, pg_core_1.integer)('step_number').notNull(),
    titleUk: (0, pg_core_1.varchar)('title_uk', { length: 255 }).notNull(),
    instructionUk: (0, pg_core_1.text)('instruction_uk').notNull(),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
});
// 5. User Personalization & Audit Logs
exports.userFavorites = (0, pg_core_1.pgTable)('user_favorites', {
    userId: (0, pg_core_1.uuid)('user_id').references(() => exports.users.id, { onDelete: 'cascade' }).notNull(),
    benefitId: (0, pg_core_1.uuid)('benefit_id').references(() => exports.benefits.id, { onDelete: 'cascade' }).notNull(),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({
    pk: (0, pg_core_1.primaryKey)({ columns: [t.userId, t.benefitId] }),
}));
exports.faqs = (0, pg_core_1.pgTable)('faqs', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    benefitId: (0, pg_core_1.uuid)('benefit_id').references(() => exports.benefits.id, { onDelete: 'cascade' }).notNull(),
    questionUk: (0, pg_core_1.text)('question_uk').notNull(),
    answerUk: (0, pg_core_1.text)('answer_uk').notNull(),
    sortOrder: (0, pg_core_1.integer)('sort_order').default(0).notNull(),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
});
exports.feedback = (0, pg_core_1.pgTable)('feedback', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    benefitId: (0, pg_core_1.uuid)('benefit_id').references(() => exports.benefits.id, { onDelete: 'set null' }),
    isHelpful: (0, pg_core_1.boolean)('is_helpful').notNull(),
    comment: (0, pg_core_1.text)('comment'),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
});
exports.contentVersions = (0, pg_core_1.pgTable)('content_versions', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    benefitId: (0, pg_core_1.uuid)('benefit_id').references(() => exports.benefits.id, { onDelete: 'cascade' }).notNull(),
    versionNumber: (0, pg_core_1.integer)('version_number').notNull(),
    titleUk: (0, pg_core_1.varchar)('title_uk', { length: 255 }).notNull(),
    descriptionUk: (0, pg_core_1.text)('description_uk').notNull(),
    changedBy: (0, pg_core_1.uuid)('changed_by').references(() => exports.users.id, { onDelete: 'set null' }),
    changeSummary: (0, pg_core_1.text)('change_summary'),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
});
exports.auditLogs = (0, pg_core_1.pgTable)('audit_logs', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    userId: (0, pg_core_1.uuid)('user_id').references(() => exports.users.id, { onDelete: 'set null' }),
    action: (0, pg_core_1.varchar)('action', { length: 100 }).notNull(),
    tableName: (0, pg_core_1.varchar)('table_name', { length: 50 }).notNull(),
    recordId: (0, pg_core_1.uuid)('record_id').notNull(),
    oldValue: (0, pg_core_1.jsonb)('old_value'),
    newValue: (0, pg_core_1.jsonb)('new_value'),
    ipAddress: (0, pg_core_1.varchar)('ip_address', { length: 45 }),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
});
// Relationships
exports.categoryRelations = (0, drizzle_orm_1.relations)(exports.categories, ({ many }) => ({
    benefits: many(exports.benefits),
}));
exports.benefitRelations = (0, drizzle_orm_1.relations)(exports.benefits, ({ one, many }) => ({
    category: one(exports.categories, {
        fields: [exports.benefits.categoryId],
        references: [exports.categories.id],
    }),
    benefitVeteranCategories: many(exports.benefitVeteranCategories),
    benefitRegions: many(exports.benefitRegions),
    benefitLaws: many(exports.benefitLaws),
    services: many(exports.services),
    faqs: many(exports.faqs),
    feedback: many(exports.feedback),
    versions: many(exports.contentVersions),
}));
exports.benefitVeteranCategoryRelations = (0, drizzle_orm_1.relations)(exports.benefitVeteranCategories, ({ one }) => ({
    benefit: one(exports.benefits, {
        fields: [exports.benefitVeteranCategories.benefitId],
        references: [exports.benefits.id],
    }),
    veteranCategory: one(exports.veteranCategories, {
        fields: [exports.benefitVeteranCategories.categoryId],
        references: [exports.veteranCategories.id],
    }),
}));
exports.benefitRegionRelations = (0, drizzle_orm_1.relations)(exports.benefitRegions, ({ one }) => ({
    benefit: one(exports.benefits, {
        fields: [exports.benefitRegions.benefitId],
        references: [exports.benefits.id],
    }),
    region: one(exports.regions, {
        fields: [exports.benefitRegions.regionId],
        references: [exports.regions.id],
    }),
}));
exports.benefitLawRelations = (0, drizzle_orm_1.relations)(exports.benefitLaws, ({ one }) => ({
    benefit: one(exports.benefits, {
        fields: [exports.benefitLaws.benefitId],
        references: [exports.benefits.id],
    }),
    law: one(exports.laws, {
        fields: [exports.benefitLaws.lawId],
        references: [exports.laws.id],
    }),
    lawArticle: one(exports.lawArticles, {
        fields: [exports.benefitLaws.lawArticleId],
        references: [exports.lawArticles.id],
    }),
}));
exports.lawRelations = (0, drizzle_orm_1.relations)(exports.laws, ({ many }) => ({
    articles: many(exports.lawArticles),
}));
exports.serviceRelations = (0, drizzle_orm_1.relations)(exports.services, ({ one, many }) => ({
    benefit: one(exports.benefits, {
        fields: [exports.services.benefitId],
        references: [exports.benefits.id],
    }),
    institution: one(exports.institutions, {
        fields: [exports.services.institutionId],
        references: [exports.institutions.id],
    }),
    serviceDocuments: many(exports.serviceDocuments),
    procedures: many(exports.procedures),
}));
exports.serviceDocumentRelations = (0, drizzle_orm_1.relations)(exports.serviceDocuments, ({ one }) => ({
    service: one(exports.services, {
        fields: [exports.serviceDocuments.serviceId],
        references: [exports.services.id],
    }),
    document: one(exports.documents, {
        fields: [exports.serviceDocuments.documentId],
        references: [exports.documents.id],
    }),
}));
exports.procedureRelations = (0, drizzle_orm_1.relations)(exports.procedures, ({ one, many }) => ({
    service: one(exports.services, {
        fields: [exports.procedures.serviceId],
        references: [exports.services.id],
    }),
    steps: many(exports.procedureSteps),
}));
exports.procedureStepRelations = (0, drizzle_orm_1.relations)(exports.procedureSteps, ({ one }) => ({
    procedure: one(exports.procedures, {
        fields: [exports.procedureSteps.procedureId],
        references: [exports.procedures.id],
    }),
}));
//# sourceMappingURL=schema.js.map