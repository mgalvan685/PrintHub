export interface NewFilamentDto {
  brand: string;
  material: string;
  texture: string;
  color: string;
  weight_Grams: number;
  cost: number;
}

export interface FilamentDto extends NewFilamentDto {
  id: number;
  canDelete: boolean;
}
