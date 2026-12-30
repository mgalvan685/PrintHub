export interface NewFilamentDto {
  brand: string;
  material: string;
  texture: string;
  color: string;
  cost: number;
}

export interface FilamentDto extends NewFilamentDto {
  id: number;
}
