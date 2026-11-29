import { useState, type ChangeEvent } from "react";
import {
    GedcomError,
    parseGedcom,
    useFamilyTreeStore,
} from "@/entities/family-tree";

export function GedcomImport() {
    const setFamilyTree = useFamilyTreeStore((state) => state.setFamilyTree);
    const [error, setError] = useState<string>();

    async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        try {
            setFamilyTree(parseGedcom(await file.text()));
            setError(undefined);
        } catch (error) {
            setError(
                error instanceof GedcomError
                    ? error.message
                    : "The file could not be read.",
            );
        }
    }

    return (
        <div>
            <label>
                GEDCOM file{" "}
                <input type="file" accept=".ged" onChange={handleFileChange} />
            </label>
            {error && <p role="alert">{error}</p>}
        </div>
    );
}
