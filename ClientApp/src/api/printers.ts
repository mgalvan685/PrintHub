import { api } from "./axios";
import type { NewPrinterDto, PrinterDto } from "../types/printer";

export const getPrinters = () =>
  api.get<PrinterDto[]>("/printers").then(r => r.data);

export const createPrinter = (dto: NewPrinterDto) =>
  api.post("/printers", dto).then(r => r.data);
