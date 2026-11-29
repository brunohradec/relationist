import { describe, expect, it } from "vitest";
import { formatLifespan, getBirthYear } from "./lifespan";

describe("formatLifespan", () => {
    it("shows the birth and death years", () => {
        const person = {
            id: "@I1@",
            birthDate: "12 MAR 1900",
            deathDate: "1980",
        };

        expect(formatLifespan(person)).toBe("1900–1980");
    });

    it("shows only the birth year when the death date is unknown", () => {
        const person = { id: "@I1@", birthDate: "ABT 1900" };

        expect(formatLifespan(person)).toBe("b. 1900");
    });

    it("shows only the death year when the birth date is unknown", () => {
        const person = { id: "@I1@", deathDate: "BET 1980 AND 1985" };

        expect(formatLifespan(person)).toBe("d. 1980");
    });

    it("shows nothing when neither date is known", () => {
        const person = { id: "@I1@" };

        expect(formatLifespan(person)).toBeUndefined();
    });
});

describe("getBirthYear", () => {
    it("finds the year in the birth date", () => {
        expect(getBirthYear({ id: "@I1@", birthDate: "ABT 12 MAR 1900" })).toBe(
            1900,
        );
    });

    it("finds nothing when the birth date is unknown", () => {
        expect(getBirthYear({ id: "@I1@" })).toBeUndefined();
    });
});
