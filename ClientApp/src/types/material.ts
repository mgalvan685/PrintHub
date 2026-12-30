export interface NewMaterialDto {
  name: string;
  initial_Cost: number;
  units: string;
  total_Material: number;
  cost_Per_Unit: number;
  source?: string | null;
}

export interface MaterialDto extends NewMaterialDto {
  id: number;
}
