export interface Role {
    id: string;
    name: string;
    description?: string;
    createdAt: Date;
}
export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    isActive: boolean;
    roleId: string;
    createdAt: Date;
}
export interface Region {
    id: string;
    nameUk: string;
    nameEn?: string;
    code?: string;
}
export interface District {
    id: string;
    regionId: string;
    nameUk: string;
    code?: string;
}
export interface City {
    id: string;
    districtId: string;
    nameUk: string;
    type: string;
    code?: string;
}
export interface VeteranCategory {
    id: string;
    nameUk: string;
    descriptionUk?: string;
}
export interface Category {
    id: string;
    nameUk: string;
    iconName?: string;
    sortOrder: number;
}
export interface Law {
    id: string;
    titleUk: string;
    number?: string;
    adoptionDate?: string;
    radaUrl?: string;
}
export interface LawArticle {
    id: string;
    lawId: string;
    number: string;
    titleUk?: string;
    contentUk: string;
}
export interface Benefit {
    id: string;
    categoryId: string;
    titleUk: string;
    descriptionUk: string;
    scope: 'national' | 'regional';
    createdAt: string;
    updatedAt: string;
    category?: Category;
    regions?: Region[];
    veteranCategories?: VeteranCategory[];
}
export interface Document {
    id: string;
    titleUk: string;
    descriptionUk?: string;
    templateUrl?: string;
}
export interface Institution {
    id: string;
    cityId: string;
    nameUk: string;
    addressUk: string;
    latitude?: number;
    longitude?: number;
    phoneNumbers: string[];
    email?: string;
    website?: string;
    workingHours?: Record<string, string>;
}
export interface Service {
    id: string;
    benefitId: string;
    titleUk: string;
    descriptionUk: string;
    processingTimeDays?: number;
    costUah: number;
    institutionId?: string;
    institution?: Institution;
    documents?: {
        document: Document;
        isRequired: boolean;
        notes?: string;
    }[];
}
export interface ProcedureStep {
    id: string;
    procedureId: string;
    stepNumber: number;
    titleUk: string;
    instructionUk: string;
}
export interface Procedure {
    id: string;
    serviceId: string;
    titleUk: string;
    descriptionUk?: string;
    steps: ProcedureStep[];
}
export interface FAQ {
    id: string;
    benefitId: string;
    questionUk: string;
    answerUk: string;
    sortOrder: number;
}
export interface FeedbackInput {
    benefitId?: string;
    isHelpful: boolean;
    comment?: string;
}
export interface ApiResponse<T> {
    success: boolean;
    data: T;
    error?: {
        message: string;
        code?: string;
        details?: any;
    };
}
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
    pagination: {
        page: number;
        limit: number;
        total: number;
    };
}
