import { describe, it, expect, vi, beforeEach } from "vitest";

const uploadMock = vi.fn();
const getPublicUrlMock = vi.fn();
const removeMock = vi.fn();

vi.mock("../../../config/supabase.js", () => ({
    supabase: {
        storage: {
            from: vi.fn(() => ({
                upload: uploadMock,
                getPublicUrl: getPublicUrlMock,
                remove: removeMock,
            })),
        },
    },
}));

const { supabase } = await import("../../../config/supabase.js");
const { StorageService } = await import("../../../services/storage.service.js");

describe("StorageService", () => {
    beforeEach(() => vi.clearAllMocks());

    describe("uploadFile", () => {
        const file = {
            originalname: "my photo (1).png",
            mimetype: "image/png",
            buffer: Buffer.from("img"),
        };

        it("uploads a sanitized, timestamped file and returns the public URL", async () => {
            uploadMock.mockResolvedValue({ data: { path: "x" }, error: null });
            getPublicUrlMock.mockReturnValue({ data: { publicUrl: "https://cdn/avatars/x.png" } });

            const url = await StorageService.uploadFile("avatars", file, ["image/png"]);

            expect(url).toBe("https://cdn/avatars/x.png");
            expect(supabase.storage.from).toHaveBeenCalledWith("avatars");
            const [uploadedName, buffer, options] = uploadMock.mock.calls[0];
            expect(uploadedName).toMatch(/^\d+-my_photo__1_\.png$/);
            expect(buffer).toBe(file.buffer);
            expect(options).toEqual({ contentType: "image/png", upsert: true });
        });

        it("throws 400 when no file is provided", async () => {
            await expect(StorageService.uploadFile("avatars", null)).rejects.toMatchObject({ statusCode: 400 });
        });

        it("throws 400 for a disallowed mime type", async () => {
            await expect(
                StorageService.uploadFile("pdf-library", file, ["application/pdf"])
            ).rejects.toMatchObject({ statusCode: 400 });
            expect(uploadMock).not.toHaveBeenCalled();
        });

        it("skips mime validation when no allowed list is given", async () => {
            uploadMock.mockResolvedValue({ data: {}, error: null });
            getPublicUrlMock.mockReturnValue({ data: { publicUrl: "https://cdn/f" } });
            await expect(StorageService.uploadFile("misc", file)).resolves.toBe("https://cdn/f");
        });

        it("throws 500 when Supabase upload errors", async () => {
            uploadMock.mockResolvedValue({ data: null, error: { message: "bucket missing", code: "404" } });
            await expect(
                StorageService.uploadFile("avatars", file)
            ).rejects.toMatchObject({ statusCode: 500, message: expect.stringContaining("bucket missing") });
        });
    });

    describe("deleteFile", () => {
        it("extracts the file name from the public URL and removes it", async () => {
            removeMock.mockResolvedValue({ error: null });

            await StorageService.deleteFile("avatars", "https://x.supabase.co/storage/v1/object/public/avatars/123-a.png");

            expect(supabase.storage.from).toHaveBeenCalledWith("avatars");
            expect(removeMock).toHaveBeenCalledWith(["123-a.png"]);
        });

        it("does nothing when fileUrl is empty", async () => {
            await StorageService.deleteFile("avatars", "");
            expect(removeMock).not.toHaveBeenCalled();
        });

        it("swallows Supabase deletion errors", async () => {
            removeMock.mockResolvedValue({ error: { message: "not found" } });
            await expect(
                StorageService.deleteFile("avatars", "https://x/avatars/f.png")
            ).resolves.toBeUndefined();
        });

        it("swallows unexpected exceptions", async () => {
            removeMock.mockRejectedValue(new Error("network"));
            await expect(
                StorageService.deleteFile("avatars", "https://x/avatars/f.png")
            ).resolves.toBeUndefined();
        });
    });
});
