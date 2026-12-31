import { mount } from "@vue/test-utils";
import { beforeEach, describe, expect, test, vi } from "vitest";
import GroupWebhookEditor from "./GroupWebhookEditor.vue";
import type { WebhookOut } from "~/lib/api/types/household";

const mocks = vi.hoisted(() => ({ warning: vi.fn() }));

vi.mock("~/composables/use-toast", () => ({ alert: { warning: mocks.warning } }));
vi.mock("~/composables/api", () => ({ useUserApi: vi.fn() }));

const webhook = { id: "webhook-1", name: "Hook", url: "https://saved.example", scheduledTime: "00:00" } as WebhookOut;

interface EditorInstance {
  webhookCopy: WebhookOut;
  handleTest: () => void;
}

describe("GroupWebhookEditor test button", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("useSeoMeta", vi.fn());
  });

  function mountEditor() {
    const wrapper = mount({ ...GroupWebhookEditor, render: () => null }, { props: { webhook } });
    return { wrapper, editor: wrapper.vm as unknown as EditorInstance };
  }

  test("sends a test for the saved URL", () => {
    const { wrapper, editor } = mountEditor();
    editor.webhookCopy.name = "New name";
    editor.handleTest();

    expect(wrapper.emitted("test")).toEqual([["webhook-1"]]);
    expect(mocks.warning).not.toHaveBeenCalled();
  });

  test("asks for a save when the URL has unsaved changes", async () => {
    const { wrapper, editor } = mountEditor();
    editor.webhookCopy.url = "https://new.example";
    editor.handleTest();

    expect(wrapper.emitted("test")).toBeUndefined();
    expect(mocks.warning).toHaveBeenCalledOnce();

    await wrapper.setProps({ webhook: { ...webhook, url: "https://new.example" } });
    editor.handleTest();
    expect(wrapper.emitted("test")).toEqual([["webhook-1"]]);
  });
});
