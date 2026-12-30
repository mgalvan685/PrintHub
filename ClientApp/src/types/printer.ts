export interface NewPrinterDto {
  brand: string;
  type: string;
  name: string;
  power_Per_Hour: number;
}

export interface PrinterDto extends NewPrinterDto {
  id: number;
}
