import { mount } from "@vue/test-utils";
import { ref } from "vue";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import NotifiersPage from "./notifiers.vue";

const mocks = vi.hoisted(() => ({ test: vi.fn(), warning: vi.fn() }));

vi.mock("~/composables/use-toast", () => ({ alert: { warning: mocks.warning } }));
vi.mock("~/composables/api", () => ({
  useUserApi: () => ({ groupEventNotifier: { test: mocks.test } }),
}));

interface PageInstance {
  testNotifier: (notifier: { id: string; appriseUrl?: string }) => Promise<void>;
}

describe("notifiers test button", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("definePageMeta", vi.fn());
    vi.stubGlobal("useSeoMeta", vi.fn());
    vi.stubGlobal("useAsyncData", () => ({ data: ref([]) }));
  });

  afterEach(() => vi.unstubAllGlobals());

  function mountPage() {
    return mount({ ...NotifiersPage, render: () => null }).vm as unknown as PageInstance;
  }

  test("sends a test for the saved URL", async () => {
    await mountPage().testNotifier({ id: "notifier-1" });

    expect(mocks.test).toHaveBeenCalledExactlyOnceWith("notifier-1");
    expect(mocks.warning).not.toHaveBeenCalled();
  });

  test("asks for a save when the user entered a new URL", async () => {
    await mountPage().testNotifier({ id: "notifier-1", appriseUrl: "json://new.example" });

    expect(mocks.test).not.toHaveBeenCalled();
    expect(mocks.warning).toHaveBeenCalledOnce();
  });
});
