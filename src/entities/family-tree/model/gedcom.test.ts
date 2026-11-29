import { describe, expect, it } from "vitest";
import { GedcomError, parseGedcom } from "./gedcom";

describe("parseGedcom", () => {
    it("reads people with their name, birth date and death date", () => {
        const text = [
            "0 HEAD",
            "0 @I1@ INDI",
            "1 NAME John /Smith/",
            "1 BIRT",
            "2 DATE 12 MAR 1900",
            "1 DEAT",
            "2 DATE 1980",
            "0 TRLR",
        ].join("\n");

        const familyTree = parseGedcom(text);

        expect(familyTree.people).toEqual([
            {
                id: "@I1@",
                name: "John Smith",
                birthDate: "12 MAR 1900",
                deathDate: "1980",
            },
        ]);
    });

    it("reads families with their partners and children", () => {
        const text = [
            "0 HEAD",
            "0 @I1@ INDI",
            "0 @I2@ INDI",
            "0 @I3@ INDI",
            "0 @I4@ INDI",
            "0 @F1@ FAM",
            "1 HUSB @I1@",
            "1 WIFE @I2@",
            "1 CHIL @I3@",
            "1 CHIL @I4@",
            "0 TRLR",
        ].join("\n");

        const familyTree = parseGedcom(text);

        expect(familyTree.families).toEqual([
            {
                id: "@F1@",
                partnerIds: ["@I1@", "@I2@"],
                childIds: ["@I3@", "@I4@"],
            },
        ]);
    });

    it("leaves out links to people who are not in the file", () => {
        const text = [
            "0 HEAD",
            "0 @I1@ INDI",
            "0 @I2@ INDI",
            "0 @F1@ FAM",
            "1 HUSB @MISSING_PARTNER@",
            "1 WIFE @I1@",
            "1 CHIL @I2@",
            "1 CHIL @MISSING_CHILD@",
            "0 TRLR",
        ].join("\n");

        const familyTree = parseGedcom(text);

        expect(familyTree.families).toEqual([
            { id: "@F1@", partnerIds: ["@I1@"], childIds: ["@I2@"] },
        ]);
    });

    it("leaves out details that are missing from the file", () => {
        const text = ["0 HEAD", "0 @I1@ INDI", "1 BIRT", "0 TRLR"].join("\n");

        const familyTree = parseGedcom(text);

        expect(familyTree.people).toEqual([
            {
                id: "@I1@",
                name: undefined,
                birthDate: undefined,
                deathDate: undefined,
            },
        ]);
    });

    it("accepts Windows line endings and a byte order mark", () => {
        const text = "\uFEFF0 HEAD\r\n0 @I1@ INDI\r\n1 NAME Ana\r\n0 TRLR\r\n";

        const familyTree = parseGedcom(text);

        expect(familyTree.people[0]?.name).toBe("Ana");
    });

    it("rejects a file that does not start with a header", () => {
        const text = ["0 @I1@ INDI", "1 NAME John /Smith/"].join("\n");

        expect(() => parseGedcom(text)).toThrow(
            new GedcomError("This is not a GEDCOM file."),
        );
    });

    it("names the line that is not valid GEDCOM", () => {
        const text = ["0 HEAD", "0 @I1@ INDI", "this is not gedcom"].join("\n");

        expect(() => parseGedcom(text)).toThrow("Line 3 is not valid GEDCOM.");
    });
});
