import { z } from "zod";

const optionalInteger = (min: number, max: number) =>
  z
    .string()
    .trim()
    .refine((value) => !value || /^\d+$/.test(value))
    .transform((value) => (value ? Number(value) : null))
    .pipe(z.number().int().min(min).max(max).nullable());

export const recordFields = z.object({
  artist: z.string().trim().min(1).max(200),
  album: z.string().trim().min(1).max(250),
  coverTitle: z.string().trim().max(250),
  releaseYear: optionalInteger(1850, 2100),
  editionYear: optionalInteger(1850, 2100),
  shelfPosition: optionalInteger(1, 2147483647),
  format: z.string().trim().min(1).max(50),
  notes: z.string().trim().max(4000),
  allowDuplicate: z.boolean(),
});

export type SaveRecordState = { error?: string; duplicate?: boolean };
