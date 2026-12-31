import { describe, expect, test } from "vitest";
import { wouldOverwriteChanges } from "./recipe-conflict";
import type { RecipeOut } from "~/lib/api/types/recipe";

function recipe(changes: Partial<RecipeOut> = {}): RecipeOut {
  return { name: "Stew", description: "", image: "a", rating: null, tags: [], updatedAt: "1", ...changes } as RecipeOut;
}

describe("wouldOverwriteChanges", () => {
  test("is true when a field changed on the server", () => {
    const latest = recipe({ description: "from another device", updatedAt: "2" });
    expect(wouldOverwriteChanges(recipe(), recipe({ name: "Soup" }), latest)).toBe(true);
  });

  test("is true when both sides changed the same field in different ways", () => {
    expect(wouldOverwriteChanges(recipe(), recipe({ name: "Soup" }), recipe({ name: "Curry", updatedAt: "2" }))).toBe(true);
  });

  test("is false when the recipe has no newer version", () => {
    expect(wouldOverwriteChanges(recipe(), recipe({ name: "Soup" }), recipe())).toBe(false);
  });

  test("is false when the draft already has the new value", () => {
    const changed = { description: "same text" };
    expect(wouldOverwriteChanges(recipe(), recipe(changed), recipe({ ...changed, updatedAt: "2" }))).toBe(false);
  });

  test("is false when only a rating or an image changed", () => {
    expect(wouldOverwriteChanges(recipe(), recipe({ name: "Soup" }), recipe({ rating: 4, image: "b", updatedAt: "2" }))).toBe(false);
  });

  test("compares steps by their content because each save gives them new ids", () => {
    const steps = (id: string, text: string) => ({ recipeInstructions: [{ id, text }] });
    const original = recipe(steps("1", "Cook"));
    const draft = recipe({ ...steps("1", "Cook"), name: "Soup" });
    expect(wouldOverwriteChanges(original, draft, recipe({ ...steps("2", "Cook"), updatedAt: "2" }))).toBe(false);
    expect(wouldOverwriteChanges(original, draft, recipe({ ...steps("2", "Bake"), updatedAt: "2" }))).toBe(true);
  });
});
