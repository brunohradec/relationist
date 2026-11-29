import { useId, useState, type ChangeEvent } from "react";
import {
    useFamilyTreeStore,
    useFocusedPersonStore,
} from "@/entities/family-tree";
import { createPersonOptions } from "../model/options";

/**
 * Lets the user search for a person and center the tree on them.
 * The browser filters the list of names while the user types.
 */
export function PersonFocusPicker() {
    const familyTree = useFamilyTreeStore((state) => state.familyTree);
    const focusedPersonId = useFocusedPersonStore(
        (state) => state.focusedPersonId,
    );
    const setFocusedPersonId = useFocusedPersonStore(
        (state) => state.setFocusedPersonId,
    );
    // What the user is typing. When they are not typing, the chosen person's name is shown.
    const [search, setSearch] = useState<string>();
    const listId = useId();

    if (!familyTree) {
        return null;
    }

    const options = createPersonOptions(familyTree.people);
    const focusedLabel = options.find(
        (option) => option.personId === focusedPersonId,
    )?.label;

    function handleChange(event: ChangeEvent<HTMLInputElement>) {
        const option = options.find(
            (option) => option.label === event.target.value,
        );

        if (option) {
            setFocusedPersonId(option.personId);
            setSearch(undefined);
        } else {
            setSearch(event.target.value);
        }
    }

    return (
        <label>
            Center on{" "}
            <input
                list={listId}
                value={search ?? focusedLabel ?? ""}
                placeholder="Search for a person"
                onChange={handleChange}
                onBlur={() => setSearch(undefined)}
            />
            <datalist id={listId}>
                {options.map((option) => (
                    <option key={option.personId} value={option.label} />
                ))}
            </datalist>
        </label>
    );
}
