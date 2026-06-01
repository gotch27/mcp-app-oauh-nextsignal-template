import { workosService } from "@/nextsignal/services/workos";

export const services = {
  workos: workosService,
};

export type AppServices = typeof services;
