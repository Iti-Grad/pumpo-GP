import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { LangflowService } = await import("../../../../services/analysis/langflow.service.js");

describe("LangflowService.sendToLangflow", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, "error").mockImplementation(() => {});
        process.env.LANGFLOW_API_URL = "https://langflow.test";
        process.env.LANGFLOW_FLOW_ID = "flow-1";
        process.env.LANGFLOW_API_KEY = "key-1";
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        delete process.env.LANGFLOW_API_URL;
        delete process.env.LANGFLOW_FLOW_ID;
        delete process.env.LANGFLOW_API_KEY;
    });

    const stubFetchReturning = (payload) => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: true,
            json: async () => payload,
        });
        vi.stubGlobal("fetch", fetchMock);
        return fetchMock;
    };

    it("throws 500 when LANGFLOW_API_URL is missing", async () => {
        delete process.env.LANGFLOW_API_URL;
        await expect(LangflowService.sendToLangflow("p")).rejects.toMatchObject({ statusCode: 500 });
    });

    it("throws 500 when LANGFLOW_FLOW_ID is missing", async () => {
        delete process.env.LANGFLOW_FLOW_ID;
        await expect(LangflowService.sendToLangflow("p")).rejects.toMatchObject({ statusCode: 500 });
    });

    it("builds the run URL, sends auth headers, and parses the nested message text", async () => {
        const fetchMock = stubFetchReturning({
            outputs: [{ outputs: [{ outputs: { message: { message: { text: '```json\n{"score": 9}\n```' } } } }] }],
        });

        const result = await LangflowService.sendToLangflow("my prompt");

        expect(result).toEqual({ score: 9 });
        const [url, options] = fetchMock.mock.calls[0];
        expect(url).toBe("https://langflow.test/api/v1/run/flow-1?stream=false");
        expect(options.headers).toMatchObject({
            Authorization: "Bearer key-1",
            "x-api-key": "key-1",
        });
        expect(JSON.parse(options.body)).toMatchObject({ input_value: "my prompt" });
    });

    it("falls back to the results.message.text shape", async () => {
        stubFetchReturning({
            outputs: [{ outputs: [{ results: { message: { text: '{"ok": true}' } } }] }],
        });
        await expect(LangflowService.sendToLangflow("p")).resolves.toEqual({ ok: true });
    });

    it("wraps HTTP errors in a 502 ApiError", async () => {
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
            ok: false,
            status: 500,
            text: async () => "boom",
        }));
        await expect(LangflowService.sendToLangflow("p")).rejects.toMatchObject({
            statusCode: 502,
            message: expect.stringContaining("HTTP Error 500"),
        });
    });

    it("throws 502 when the response text is empty", async () => {
        stubFetchReturning({ outputs: [{ outputs: [{}] }] });
        await expect(LangflowService.sendToLangflow("p")).rejects.toMatchObject({
            statusCode: 502,
            message: expect.stringContaining("Empty response"),
        });
    });

    it("throws 502 when the output is not valid JSON", async () => {
        stubFetchReturning({
            outputs: [{ outputs: [{ outputs: { message: { message: { text: "not json at all" } } } }] }],
        });
        await expect(LangflowService.sendToLangflow("p")).rejects.toMatchObject({
            statusCode: 502,
            message: expect.stringContaining("Failed to parse"),
        });
    });

    it("maps fetch aborts to a 504 timeout error", async () => {
        const abortError = new Error("aborted");
        abortError.name = "AbortError";
        vi.stubGlobal("fetch", vi.fn().mockRejectedValue(abortError));

        await expect(LangflowService.sendToLangflow("p")).rejects.toMatchObject({ statusCode: 504 });
    });
});
