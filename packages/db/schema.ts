import { pgTable, uuid, varchar, text, boolean, timestamp, integer, decimal, primaryKey, customType, date, jsonb } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Custom pgvector type for future embedding integration
export const vector = customType<{ data: number[] }>({
  dataType() {
    return 'vector(1536)';
  },
  toDriver(value: number[]): string {
    return `[${value.join(',')}]`;
  },
  fromDriver(value: unknown): number[] {
    if (typeof value === 'string') {
      return value.slice(1, -1).split(',').map(Number);
    }
    return value as number[];
  }
});

// 1. Authentication and Authorization
export const roles = pgTable('roles', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 50 }).unique().notNull(),
  description: text('description'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).unique().notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  roleId: uuid('role_id').references(() => roles.id, { onDelete: 'restrict' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// 2. Geographic Hierarchy
export const regions = pgTable('regions', {
  id: uuid('id').primaryKey().defaultRandom(),
  nameUk: varchar('name_uk', { length: 100 }).unique().notNull(),
  nameEn: varchar('name_en', { length: 100 }).unique(),
  code: varchar('code', { length: 10 }).unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const districts = pgTable('districts', {
  id: uuid('id').primaryKey().defaultRandom(),
  regionId: uuid('region_id').references(() => regions.id, { onDelete: 'cascade' }).notNull(),
  nameUk: varchar('name_uk', { length: 100 }).notNull(),
  code: varchar('code', { length: 20 }).unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const cities = pgTable('cities', {
  id: uuid('id').primaryKey().defaultRandom(),
  districtId: uuid('district_id').references(() => districts.id, { onDelete: 'cascade' }).notNull(),
  nameUk: varchar('name_uk', { length: 100 }).notNull(),
  type: varchar('type', { length: 20 }).notNull(), // 'city', 'town', 'village'
  code: varchar('code', { length: 20 }).unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// 3. Core Legal and Service Content
export const veteranCategories = pgTable('veteran_categories', {
  id: uuid('id').primaryKey().defaultRandom(),
  nameUk: varchar('name_uk', { length: 150 }).unique().notNull(),
  descriptionUk: text('description_uk'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const categories = pgTable('categories', {
  id: uuid('id').primaryKey().defaultRandom(),
  nameUk: varchar('name_uk', { length: 100 }).unique().notNull(),
  iconName: varchar('icon_name', { length: 50 }),
  sortOrder: integer('sort_order').default(0).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const laws = pgTable('laws', {
  id: uuid('id').primaryKey().defaultRandom(),
  titleUk: text('title_uk').notNull(),
  number: varchar('number', { length: 50 }),
  adoptionDate: date('adoption_date'),
  radaUrl: text('rada_url'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const lawArticles = pgTable('law_articles', {
  id: uuid('id').primaryKey().defaultRandom(),
  lawId: uuid('law_id').references(() => laws.id, { onDelete: 'cascade' }).notNull(),
  number: varchar('number', { length: 20 }).notNull(),
  titleUk: text('title_uk'),
  contentUk: text('content_uk').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const benefits = pgTable('benefits', {
  id: uuid('id').primaryKey().defaultRandom(),
  categoryId: uuid('category_id').references(() => categories.id, { onDelete: 'restrict' }).notNull(),
  titleUk: varchar('title_uk', { length: 255 }).notNull(),
  descriptionUk: text('description_uk').notNull(),
  scope: varchar('scope', { length: 20 }).default('national').notNull(), // 'national' or 'regional'
  status: varchar('status', { length: 20 }).default('draft').notNull(), // 'draft', 'review', 'published'
  embedding: vector('embedding'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// Many-to-many: Benefits <-> Veteran Categories
export const benefitVeteranCategories = pgTable('benefit_veteran_categories', {
  benefitId: uuid('benefit_id').references(() => benefits.id, { onDelete: 'cascade' }).notNull(),
  categoryId: uuid('category_id').references(() => veteranCategories.id, { onDelete: 'cascade' }).notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.benefitId, t.categoryId] }),
}));

// Many-to-many: Benefits <-> Regions (local benefits)
export const benefitRegions = pgTable('benefit_regions', {
  benefitId: uuid('benefit_id').references(() => benefits.id, { onDelete: 'cascade' }).notNull(),
  regionId: uuid('region_id').references(() => regions.id, { onDelete: 'cascade' }).notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.benefitId, t.regionId] }),
}));

// Many-to-many: Benefits <-> Laws
export const benefitLaws = pgTable('benefit_laws', {
  benefitId: uuid('benefit_id').references(() => benefits.id, { onDelete: 'cascade' }).notNull(),
  lawId: uuid('law_id').references(() => laws.id, { onDelete: 'cascade' }).notNull(),
  lawArticleId: uuid('law_article_id').references(() => lawArticles.id, { onDelete: 'set null' }),
}, (t) => ({
  pk: primaryKey({ columns: [t.benefitId, t.lawId] }),
}));

// 4. Documents and Institutions
export const documents = pgTable('documents', {
  id: uuid('id').primaryKey().defaultRandom(),
  titleUk: varchar('title_uk', { length: 255 }).notNull(),
  descriptionUk: text('description_uk'),
  templateUrl: text('template_url'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const institutions = pgTable('institutions', {
  id: uuid('id').primaryKey().defaultRandom(),
  cityId: uuid('city_id').references(() => cities.id, { onDelete: 'restrict' }).notNull(),
  nameUk: varchar('name_uk', { length: 255 }).notNull(),
  addressUk: text('address_uk').notNull(),
  latitude: decimal('latitude', { precision: 9, scale: 6 }),
  longitude: decimal('longitude', { precision: 9, scale: 6 }),
  phoneNumbers: text('phone_numbers').array().notNull(),
  email: varchar('email', { length: 255 }),
  website: text('website'),
  workingHours: jsonb('working_hours'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const services = pgTable('services', {
  id: uuid('id').primaryKey().defaultRandom(),
  benefitId: uuid('benefit_id').references(() => benefits.id, { onDelete: 'cascade' }).notNull(),
  titleUk: varchar('title_uk', { length: 255 }).notNull(),
  descriptionUk: text('description_uk').notNull(),
  processingTimeDays: integer('processing_time_days'),
  costUah: decimal('cost_uah', { precision: 10, scale: 2 }).default('0.00').notNull(),
  institutionId: uuid('institution_id').references(() => institutions.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const serviceDocuments = pgTable('service_documents', {
  serviceId: uuid('service_id').references(() => services.id, { onDelete: 'cascade' }).notNull(),
  documentId: uuid('document_id').references(() => documents.id, { onDelete: 'cascade' }).notNull(),
  isRequired: boolean('is_required').default(true).notNull(),
  notes: text('notes'),
}, (t) => ({
  pk: primaryKey({ columns: [t.serviceId, t.documentId] }),
}));

export const procedures = pgTable('procedures', {
  id: uuid('id').primaryKey().defaultRandom(),
  serviceId: uuid('service_id').references(() => services.id, { onDelete: 'cascade' }).notNull(),
  titleUk: varchar('title_uk', { length: 255 }).notNull(),
  descriptionUk: text('description_uk'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const procedureSteps = pgTable('procedure_steps', {
  id: uuid('id').primaryKey().defaultRandom(),
  procedureId: uuid('procedure_id').references(() => procedures.id, { onDelete: 'cascade' }).notNull(),
  stepNumber: integer('step_number').notNull(),
  titleUk: varchar('title_uk', { length: 255 }).notNull(),
  instructionUk: text('instruction_uk').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// 5. User Personalization & Audit Logs
export const userFavorites = pgTable('user_favorites', {
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  benefitId: uuid('benefit_id').references(() => benefits.id, { onDelete: 'cascade' }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.userId, t.benefitId] }),
}));

export const faqs = pgTable('faqs', {
  id: uuid('id').primaryKey().defaultRandom(),
  benefitId: uuid('benefit_id').references(() => benefits.id, { onDelete: 'cascade' }).notNull(),
  questionUk: text('question_uk').notNull(),
  answerUk: text('answer_uk').notNull(),
  sortOrder: integer('sort_order').default(0).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const feedback = pgTable('feedback', {
  id: uuid('id').primaryKey().defaultRandom(),
  benefitId: uuid('benefit_id').references(() => benefits.id, { onDelete: 'set null' }),
  isHelpful: boolean('is_helpful').notNull(),
  comment: text('comment'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const contentVersions = pgTable('content_versions', {
  id: uuid('id').primaryKey().defaultRandom(),
  benefitId: uuid('benefit_id').references(() => benefits.id, { onDelete: 'cascade' }).notNull(),
  versionNumber: integer('version_number').notNull(),
  titleUk: varchar('title_uk', { length: 255 }).notNull(),
  descriptionUk: text('description_uk').notNull(),
  changedBy: uuid('changed_by').references(() => users.id, { onDelete: 'set null' }),
  changeSummary: text('change_summary'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const auditLogs = pgTable('audit_logs', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  action: varchar('action', { length: 100 }).notNull(),
  tableName: varchar('table_name', { length: 50 }).notNull(),
  recordId: uuid('record_id').notNull(),
  oldValue: jsonb('old_value'),
  newValue: jsonb('new_value'),
  ipAddress: varchar('ip_address', { length: 45 }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// Relationships
export const categoryRelations = relations(categories, ({ many }) => ({
  benefits: many(benefits),
}));

export const benefitRelations = relations(benefits, ({ one, many }) => ({
  category: one(categories, {
    fields: [benefits.categoryId],
    references: [categories.id],
  }),
  benefitVeteranCategories: many(benefitVeteranCategories),
  benefitRegions: many(benefitRegions),
  benefitLaws: many(benefitLaws),
  services: many(services),
  faqs: many(faqs),
  feedback: many(feedback),
  versions: many(contentVersions),
}));

export const benefitVeteranCategoryRelations = relations(benefitVeteranCategories, ({ one }) => ({
  benefit: one(benefits, {
    fields: [benefitVeteranCategories.benefitId],
    references: [benefits.id],
  }),
  veteranCategory: one(veteranCategories, {
    fields: [benefitVeteranCategories.categoryId],
    references: [veteranCategories.id],
  }),
}));

export const benefitRegionRelations = relations(benefitRegions, ({ one }) => ({
  benefit: one(benefits, {
    fields: [benefitRegions.benefitId],
    references: [benefits.id],
  }),
  region: one(regions, {
    fields: [benefitRegions.regionId],
    references: [regions.id],
  }),
}));

export const benefitLawRelations = relations(benefitLaws, ({ one }) => ({
  benefit: one(benefits, {
    fields: [benefitLaws.benefitId],
    references: [benefits.id],
  }),
  law: one(laws, {
    fields: [benefitLaws.lawId],
    references: [laws.id],
  }),
  lawArticle: one(lawArticles, {
    fields: [benefitLaws.lawArticleId],
    references: [lawArticles.id],
  }),
}));

export const lawRelations = relations(laws, ({ many }) => ({
  articles: many(lawArticles),
}));

export const serviceRelations = relations(services, ({ one, many }) => ({
  benefit: one(benefits, {
    fields: [services.benefitId],
    references: [benefits.id],
  }),
  institution: one(institutions, {
    fields: [services.institutionId],
    references: [institutions.id],
  }),
  serviceDocuments: many(serviceDocuments),
  procedures: many(procedures),
}));

export const serviceDocumentRelations = relations(serviceDocuments, ({ one }) => ({
  service: one(services, {
    fields: [serviceDocuments.serviceId],
    references: [services.id],
  }),
  document: one(documents, {
    fields: [serviceDocuments.documentId],
    references: [documents.id],
  }),
}));

export const procedureRelations = relations(procedures, ({ one, many }) => ({
  service: one(services, {
    fields: [procedures.serviceId],
    references: [services.id],
  }),
  steps: many(procedureSteps),
}));

export const procedureStepRelations = relations(procedureSteps, ({ one }) => ({
  procedure: one(procedures, {
    fields: [procedureSteps.procedureId],
    references: [procedures.id],
  }),
}));
