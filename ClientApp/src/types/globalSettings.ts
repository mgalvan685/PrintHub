export interface GlobalSettingsDto {
    default_Markup: number;
    electricity_Rate: number;
    labor_Rate: number;
    default_Waste_Multiplier: number;
    rounding_Mode: number;
}

export interface UpdateGlobalSettingsDto {
    default_Markup?: number;
    electricity_Rate?: number;
    labor_Rate?: number;
    default_Waste_Multiplier?: number;
    rounding_Mode?: number;
}