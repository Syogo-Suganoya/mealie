import type { RecipeOut } from "~/lib/api/types/recipe";

/** Fields that change without an edit, or that have their own endpoints, so a save loses no one's work */
const IGNORED_FIELDS = new Set<keyof RecipeOut>([
  "updatedAt",
  "dateUpdated",
  "lastMade",
  "rating",
  "comments",
  "image",
]);

function isSameField(a: RecipeOut, b: RecipeOut, field: keyof RecipeOut): boolean {
  return serializeField(a, field) === serializeField(b, field);
}

function serializeField(recipe: RecipeOut, field: keyof RecipeOut): string | undefined {
  if (field === "recipeInstructions") {
    // each save gives every step a new id
    return JSON.stringify(recipe.recipeInstructions?.map(step => ({ ...step, id: undefined })));
  }
  return JSON.stringify(recipe[field]);
}

/**
 * Whether saving the draft would undo a change that was saved somewhere else after the editor opened.
 *
 * @param original the recipe as it was when the editor opened
 * @param draft the recipe with the user's unsaved edits
 * @param latest the recipe as it is on the server now
 */
export function wouldOverwriteChanges(original: RecipeOut, draft: RecipeOut, latest: RecipeOut): boolean {
  if (latest.updatedAt === original.updatedAt) {
    return false;
  }

  return (Object.keys(latest) as (keyof RecipeOut)[]).some(field =>
    !IGNORED_FIELDS.has(field)
    && !isSameField(latest, original, field)
    && !isSameField(latest, draft, field),
  );
}
