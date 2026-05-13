import { z } from "zod";

export const medicineSchema = z.object({
  name: z.string().min(2, "Nom trop court"),
  sku: z.string().min(3, "SKU obligatoire"),
  category: z.string().min(2, "Catégorie obligatoire"),
  supplier: z.string().min(2, "Fournisseur obligatoire"),
  stockQuantity: z.coerce.number().int().min(0),
  minimumThreshold: z.coerce.number().int().min(1),
  expirationDate: z.coerce.date(),
  unitPrice: z.coerce.number().positive()
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4)
});
