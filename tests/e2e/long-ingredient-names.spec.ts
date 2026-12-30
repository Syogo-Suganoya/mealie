import { test, expect } from '@playwright/test';

const username = "changeme@example.com"
const password = "MyPassword"

for (const { name, width } of [{ name: 'desktop', width: 1400 }, { name: 'mobile', width: 400 }]) {
    test(`long food and unit names stay inside their containers (${name})`, async ({ page }) => {
        await page.setViewportSize({ width, height: 1000 });

        // logging in through the API sets the session cookie for the page as well
        const login = await page.request.post('/api/auth/token', { form: { username, password } });
        expect(login.ok()).toBeTruthy();

        const suffix = `${name} ${Date.now()}`;
        const unitName = `Unit ${suffix} ${'with a long name '.repeat(6)}`.trim();
        const foodName = `Food ${suffix} ${'with a long name '.repeat(12)}`.trim();

        const unit = await (await page.request.post('/api/units', { data: { name: unitName } })).json();
        const food = await (await page.request.post('/api/foods', { data: { name: foodName } })).json();
        const slug = await (await page.request.post('/api/recipes', { data: { name: `Long Names ${suffix}` } })).json();

        try {
            const update = await page.request.patch(`/api/recipes/${slug}`, {
                data: { recipeIngredient: [{ quantity: 2, unit, food }] },
            });
            expect(update.ok()).toBeTruthy();

            await page.goto(`/g/home/r/${slug}`);
            const ingredient = page.locator('.ingredient-item:visible', { hasText: foodName }).first();
            await expect(ingredient).toBeVisible();
            const hiddenWidth = await ingredient.evaluate(el => el.scrollWidth - el.clientWidth);
            expect(hiddenWidth).toBeLessThanOrEqual(1);

            await page.goto(`/g/home/r/${slug}?edit=true`);
            await page.locator('.v-autocomplete', { hasText: foodName }).locator('.v-field').click();
            const menu = page.locator('.v-autocomplete__content');
            await expect(menu.getByText(foodName)).toBeVisible();
            // the menu starts at the width of the field, so wait until it fits its items
            let menuWidth = 0;
            await expect.poll(async () => {
                menuWidth = await menu.evaluate((el: HTMLElement) => el.offsetWidth);
                return menuWidth;
            }).toBeGreaterThan(300);
            expect(menuWidth).toBeLessThanOrEqual(400);
        }
        finally {
            await page.request.delete(`/api/recipes/${slug}`);
            await page.request.delete(`/api/foods/${food.id}`);
            await page.request.delete(`/api/units/${unit.id}`);
        }
    });
}
