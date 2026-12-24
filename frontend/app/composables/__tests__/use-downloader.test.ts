import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { useDownloader } from "../api/use-downloader";

const locale = ref("en-US");

vi.mock("~/composables/use-global-i18n", () => ({
  useGlobalI18n: () => ({ locale, t: (key: string) => key }),
}));

describe("useDownloader", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    locale.value = "en-US";
    fetchMock.mockReset().mockResolvedValue(new Blob(["pdf"]));
    vi.stubGlobal("$fetch", fetchMock);
    // jsdom does not implement object URLs or navigation
    window.URL.createObjectURL = vi.fn(() => "blob:recipe");
    window.URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  test("requests the file in the language that is active at download time", async () => {
    const download = useDownloader();
    locale.value = "da-DK";

    expect(await download("/api/recipes/kringle/pdf", "kringle.pdf")).toBe(true);

    expect(fetchMock).toHaveBeenCalledWith("/api/recipes/kringle/pdf", {
      headers: { "Accept-Language": "da-DK" },
      responseType: "blob",
    });
  });
});
