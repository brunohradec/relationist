import { describe, expect, it } from "vitest";
import { formatName } from "./name";

describe("formatName", () => {
    it("shows the person's name", () => {
        expect(formatName({ id: "@I1@", name: "John Smith" })).toBe(
            "John Smith",
        );
    });

    it("shows that the name is unknown when the file has none", () => {
        expect(formatName({ id: "@I1@" })).toBe("Unknown name");
    });
});
