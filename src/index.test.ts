import { beforeEach, describe, expect, it, vi } from "vitest";

const mockSetRuntime = vi.fn();
const mockRegisterChannel = vi.fn();
const mockRegisterHttpRoute = vi.fn();

vi.mock("./runtime.js", () => ({
  setRuntime: (...args: unknown[]) => mockSetRuntime(...args),
}));

vi.mock("./channel.js", () => ({
  wechatKfPlugin: { id: "wechat-kf" },
}));

describe("plugin registration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("registers an exact plugin-auth route for the configured webhook path", async () => {
    const { default: plugin } = await import("../index.js");
    const api = {
      config: {
        channels: {
          "wechat-kf": {
            webhookPath: "/custom-webhook",
          },
        },
      },
      runtime: { id: "runtime" },
      registerChannel: mockRegisterChannel,
      registerHttpRoute: mockRegisterHttpRoute,
    } as any;

    plugin.register(api);

    expect(mockSetRuntime).toHaveBeenCalledWith(api.runtime);
    expect(mockRegisterChannel).toHaveBeenCalledWith({ plugin: { id: "wechat-kf" } });
    expect(mockRegisterHttpRoute).toHaveBeenCalledWith(
      expect.objectContaining({
        path: "/custom-webhook",
        auth: "plugin",
        handler: expect.any(Function),
      }),
    );
  });

  it("falls back to the default webhook path", async () => {
    const { default: plugin } = await import("../index.js");
    const api = {
      config: {
        channels: {
          "wechat-kf": {},
        },
      },
      runtime: { id: "runtime" },
      registerChannel: mockRegisterChannel,
      registerHttpRoute: mockRegisterHttpRoute,
    } as any;

    plugin.register(api);

    expect(mockRegisterHttpRoute).toHaveBeenCalledWith(
      expect.objectContaining({
        path: "/wechat-kf",
        auth: "plugin",
      }),
    );
  });
});