import { z } from "zod";

export const PersonSchema = z.object({
    id: z.string(),
    name: z.string().optional(),
    birthDate: z.string().optional(),
    deathDate: z.string().optional(),
});

export type Person = z.infer<typeof PersonSchema>;

export const FamilySchema = z.object({
    id: z.string(),
    partnerIds: z.array(z.string()),
    childIds: z.array(z.string()),
});

export type Family = z.infer<typeof FamilySchema>;

export const FamilyTreeSchema = z.object({
    people: z.array(PersonSchema),
    families: z.array(FamilySchema),
});

export type FamilyTree = z.infer<typeof FamilyTreeSchema>;
