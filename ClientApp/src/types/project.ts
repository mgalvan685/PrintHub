export interface ProjectLookupDto {
    id: number;
    name: string;
}

export interface ProjectCostDto {
    filamentCost: number;
    materialCost: number;
    printerCost: number;
    laborCost: number;
    modifierAdjustment: number;
    totalCost: number;
    finalPrice: number;
}

export interface ProjectFilament {
    filament_ID: number;
    brand: string;
    material: string;
    texture: string;
    color: string;
    usage_G: number;
    cost_At_Time: number;
}

export interface ProjectMaterial {
    material_ID: number;
    name: string;
    units: string;
    usage: number;
    cost_At_Time: number;
}

export interface NewProjectFilamentDto {
    filament_ID: number;
    usage_G: number;
}

export interface NewProjectMaterialDto {
    material_ID: number;
    usage: number;
}

export interface NewProjectDto {
    name: string;
    description?: string;

    printer_ID: number;

    print_Time: number;
    finishing_Time: number;

    filaments: NewProjectFilamentDto[];
    materials: NewProjectMaterialDto[];
}