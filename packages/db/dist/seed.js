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
const client_1 = require("./client");
const schema = __importStar(require("./schema"));
async function seed() {
    console.log('Starting database seed...');
    // 1. Roles
    console.log('Seeding roles...');
    const [adminRole, editorRole] = await client_1.db.insert(schema.roles).values([
        { name: 'Admin', description: 'System Administrator' },
        { name: 'Editor', description: 'Content Editor' }
    ]).returning();
    // 2. Regions, Districts, Cities
    console.log('Seeding geography...');
    const [kharkivRegion] = await client_1.db.insert(schema.regions).values([
        { nameUk: 'Харківська область', nameEn: 'Kharkiv Oblast', code: 'UA63' }
    ]).returning();
    const [kharkivDistrict] = await client_1.db.insert(schema.districts).values([
        { regionId: kharkivRegion.id, nameUk: 'Харківський район', code: 'UA6312' }
    ]).returning();
    const [kharkivCity] = await client_1.db.insert(schema.cities).values([
        { districtId: kharkivDistrict.id, nameUk: 'Харків', type: 'city', code: 'UA6312015' }
    ]).returning();
    // 3. Categories & Veteran Categories
    console.log('Seeding categories...');
    const [transportCat, utilitiesCat, landCat] = await client_1.db.insert(schema.categories).values([
        { nameUk: 'Транспортні пільги', iconName: 'bus', sortOrder: 1 },
        { nameUk: 'Комунальні пільги', iconName: 'home', sortOrder: 2 },
        { nameUk: 'Земельні питання', iconName: 'map-pin', sortOrder: 3 }
    ]).returning();
    const [ubdCat, disabledCat] = await client_1.db.insert(schema.veteranCategories).values([
        { nameUk: 'Учасник бойових дій (УБД)', descriptionUk: 'Особи, які брали безпосередню участь у заходах із забезпечення оборони України' },
        { nameUk: 'Особа з інвалідністю внаслідок війни', descriptionUk: 'Особи, які отримали інвалідність внаслідок поранення, контузії чи каліцтва під час захисту Батьківщини' }
    ]).returning();
    // 4. Laws
    console.log('Seeding laws...');
    const [veteranLaw] = await client_1.db.insert(schema.laws).values([
        {
            titleUk: 'Про статус ветеранів війни, гарантії їх соціального захисту',
            number: '3551-XII',
            adoptionDate: '1993-10-22',
            radaUrl: 'https://zakon.rada.gov.ua/laws/show/3551-12'
        }
    ]).returning();
    const [article12] = await client_1.db.insert(schema.lawArticles).values([
        {
            lawId: veteranLaw.id,
            number: '12',
            titleUk: 'Пільги учасникам бойових дій',
            contentUk: 'Учасникам бойових дій надаються такі пільги: 75-відсоткова знижка плати за користування житлом...'
        }
    ]).returning();
    // 5. Institutions (CNAP)
    console.log('Seeding institutions...');
    const [cnapKharkiv] = await client_1.db.insert(schema.institutions).values([
        {
            cityId: kharkivCity.id,
            nameUk: 'Центр надання адміністративних послуг м. Харкова',
            addressUk: 'м. Харків, Гімназична набережна, 26',
            latitude: '49.982900',
            longitude: '36.238200',
            phoneNumbers: ['+380577250333', '+380675704505'],
            email: 'cnap@kharkivoda.gov.ua',
            website: 'https://dozvil.kh.ua',
            workingHours: {
                mon: '09:00 - 17:00',
                tue: '09:00 - 17:00',
                wed: '09:00 - 17:00',
                thu: '09:00 - 17:00',
                fri: '09:00 - 15:45',
                sat: 'closed',
                sun: 'closed'
            }
        }
    ]).returning();
    // 6. Documents
    console.log('Seeding documents...');
    const [docApplication, docUbdCard, docPassport] = await client_1.db.insert(schema.documents).values([
        { titleUk: 'Заява про надання пільги', descriptionUk: 'Типова заява на отримання пільг з оплати ЖКП' },
        { titleUk: 'Посвідчення учасника бойових дій', descriptionUk: 'Оригінал та копія посвідчення УБД' },
        { titleUk: 'Паспорт громадянина України', descriptionUk: 'Оригінал та копія паспорта (або ID-картки)' }
    ]).returning();
    // 7. Benefits
    console.log('Seeding benefits...');
    // Benefit 1: Utilities (National)
    const [benefitUtilities] = await client_1.db.insert(schema.benefits).values([
        {
            categoryId: utilitiesCat.id,
            titleUk: '75% знижка на оплату комунальних послуг (ЖКП)',
            descriptionUk: 'Учасникам бойових дій надається 75% знижка на оплату житлово-комунальних послуг в межах середніх норм споживання.',
            scope: 'national',
            status: 'published'
        }
    ]).returning();
    await client_1.db.insert(schema.benefitVeteranCategories).values([
        { benefitId: benefitUtilities.id, categoryId: ubdCat.id }
    ]);
    await client_1.db.insert(schema.benefitLaws).values([
        { benefitId: benefitUtilities.id, lawId: veteranLaw.id, lawArticleId: article12.id }
    ]);
    // Service for utilities
    const [serviceUtilities] = await client_1.db.insert(schema.services).values([
        {
            benefitId: benefitUtilities.id,
            titleUk: 'Внесення відомостей до Реєстру осіб, які мають право на пільги',
            descriptionUk: 'Подача документів для взяття на облік в Пенсійному фонді України та активації пільги.',
            processingTimeDays: 10,
            costUah: '0.00',
            institutionId: cnapKharkiv.id
        }
    ]).returning();
    await client_1.db.insert(schema.serviceDocuments).values([
        { serviceId: serviceUtilities.id, documentId: docApplication.id, isRequired: true, notes: 'Заповнюється на місці' },
        { serviceId: serviceUtilities.id, documentId: docUbdCard.id, isRequired: true, notes: 'Необхідна копія' },
        { serviceId: serviceUtilities.id, documentId: docPassport.id, isRequired: true, notes: 'Копія сторінок 1, 2 та реєстрації' }
    ]);
    const [procedureUtilities] = await client_1.db.insert(schema.procedures).values([
        {
            serviceId: serviceUtilities.id,
            titleUk: 'Покроковий процес реєстрації пільги на ЖКП',
            descriptionUk: 'Інструкція для звернення до органів ПФУ або CNAP.'
        }
    ]).returning();
    await client_1.db.insert(schema.procedureSteps).values([
        { procedureId: procedureUtilities.id, stepNumber: 1, titleUk: 'Зібрати документи', instructionUk: 'Підготуйте копії паспорта, РНОКПП та посвідчення УБД.' },
        { procedureId: procedureUtilities.id, stepNumber: 2, titleUk: 'Звернутися до установи', instructionUk: 'Завітайте до найближчого сервісного центру ПФУ або CNAP з оригіналами документів.' },
        { procedureId: procedureUtilities.id, stepNumber: 3, titleUk: 'Заповнити заяви', instructionUk: 'Заповніть заяву про внесення відомостей до Реєстру пільговиків та заяву про надання пільг.' }
    ]);
    await client_1.db.insert(schema.faqs).values([
        { benefitId: benefitUtilities.id, questionUk: 'Чи поширюється знижка на членів сімʼї?', answerUk: 'Так, 75% знижка розраховується також на членів сім’ї, які проживають разом з пільговиком.', sortOrder: 1 },
        { benefitId: benefitUtilities.id, questionUk: 'Які норми споживання застосовуються?', answerUk: 'Пільга діє в межах соціальних норм споживання, встановлених постановою Кабміну № 409.', sortOrder: 2 }
    ]);
    // Benefit 2: Transport (Regional/Kharkiv)
    const [benefitTransport] = await client_1.db.insert(schema.benefits).values([
        {
            categoryId: transportCat.id,
            titleUk: 'Безкоштовний проїзд у міському транспорті Харкова',
            descriptionUk: 'Ветерани війни зі статусом УБД мають право на безкоштовний проїзд у метрополітені, тролейбусах та трамваях міста Харкова.',
            scope: 'regional',
            status: 'published'
        }
    ]).returning();
    await client_1.db.insert(schema.benefitVeteranCategories).values([
        { benefitId: benefitTransport.id, categoryId: ubdCat.id }
    ]);
    await client_1.db.insert(schema.benefitRegions).values([
        { benefitId: benefitTransport.id, regionId: kharkivRegion.id }
    ]);
    console.log('Database seed completed successfully!');
    await client_1.pool.end();
}
seed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
});
//# sourceMappingURL=seed.js.map