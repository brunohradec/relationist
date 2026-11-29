import { describe, expect, it } from "vitest";
import { createPersonOptions } from "./options";

describe("createPersonOptions", () => {
    it("labels each person with their name and lifespan", () => {
        const people = [
            {
                id: "@I1@",
                name: "John Smith",
                birthDate: "1900",
                deathDate: "1980",
            },
            { id: "@I2@", name: "Ana Smith" },
        ];

        const options = createPersonOptions(people);

        expect(options).toEqual([
            { personId: "@I1@", label: "John Smith (1900–1980)" },
            { personId: "@I2@", label: "Ana Smith" },
        ]);
    });

    it("labels a person without a name as unknown", () => {
        const options = createPersonOptions([{ id: "@I1@" }]);

        expect(options[0]?.label).toBe("Unknown name");
    });

    it("adds the ID when two people would get the same label", () => {
        const people = [
            { id: "@I1@", name: "John Smith" },
            { id: "@I2@", name: "John Smith" },
        ];

        const options = createPersonOptions(people);

        expect(options.map((option) => option.label)).toEqual([
            "John Smith @I1@",
            "John Smith @I2@",
        ]);
    });

    it("orders people from youngest to oldest", () => {
        const people = [
            { id: "@I1@", name: "John Smith", birthDate: "1900" },
            { id: "@I2@", name: "Tom Smith", birthDate: "1960" },
            { id: "@I3@", name: "Peter Smith", birthDate: "1933" },
        ];

        const options = createPersonOptions(people);

        expect(options.map((option) => option.personId)).toEqual([
            "@I2@",
            "@I3@",
            "@I1@",
        ]);
    });

    it("orders people born in the same year by name", () => {
        const people = [
            { id: "@I1@", name: "Peter Smith", birthDate: "1933" },
            { id: "@I2@", name: "Ana Smith", birthDate: "12 MAR 1933" },
        ];

        const options = createPersonOptions(people);

        expect(options.map((option) => option.personId)).toEqual([
            "@I2@",
            "@I1@",
        ]);
    });

    it("puts people without a known birth year last, ordered by name", () => {
        const people = [
            { id: "@I1@", name: "Zoe Hill" },
            { id: "@I2@", name: "John Smith", birthDate: "1900" },
            { id: "@I3@", name: "Ana Smith" },
        ];

        const options = createPersonOptions(people);

        expect(options.map((option) => option.personId)).toEqual([
            "@I2@",
            "@I3@",
            "@I1@",
        ]);
    });
});
