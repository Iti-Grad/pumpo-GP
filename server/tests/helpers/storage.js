import { createServer } from "node:http";

/** A small copy of the Supabase storage API that keeps files in memory, so that tests use the real library. */
export const storage = { files: new Map(), buckets: new Map(), isBroken: false, refuse: null, url: "" };

const bodyOf = async (req) => {
    const parts = [];
    for await (const part of req) parts.push(part);
    return Buffer.concat(parts);
};

const server = createServer(async (req, res) => {
    const body = await bodyOf(req);
    const send = (status, data) => res.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(data));
    const { pathname, searchParams } = new URL(req.url, "http://localhost");
    const path = decodeURIComponent(pathname.replace("/storage/v1", ""));
    const route = `${req.method} ${path}`;
    if (storage.isBroken || storage.refuse?.test(route)) return send(500, { statusCode: "500", error: "Internal", message: "storage is down" });

    let match;
    if ((match = route.match(/^GET \/bucket\/(.+)$/))) {
        const bucket = storage.buckets.get(match[1]);
        return bucket ? send(200, bucket) : send(400, { statusCode: "404", error: "Bucket not found", message: "Bucket not found" });
    }
    if (route === "POST /bucket") {
        const { id, public: isPublic } = JSON.parse(body);
        storage.buckets.set(id, { id, name: id, public: isPublic });
        return send(200, { name: id });
    }
    if ((match = route.match(/^POST \/object\/sign\/([^/]+)$/))) {
        const { paths } = JSON.parse(body);
        return send(200, paths.map((file) => (storage.files.has(`${match[1]}/${file}`)
            ? { path: file, error: null, signedURL: `/object/sign/${match[1]}/${file}?token=signed` }
            : { path: file, error: "Either the object does not exist or you do not have access to it", signedURL: null })));
    }
    if ((match = route.match(/^GET \/object\/sign\/(.+)$/)) && searchParams.get("token") === "signed" && storage.files.has(match[1])) {
        const file = storage.files.get(match[1]);
        return res.writeHead(200, { "Content-Type": file.type }).end(file.body);
    }
    if ((match = route.match(/^POST \/object\/(.+)$/))) {
        storage.files.set(match[1], { type: req.headers["content-type"], body });
        return send(200, { Id: "1", Key: match[1] });
    }
    if ((match = route.match(/^DELETE \/object\/([^/]+)$/))) {
        for (const file of JSON.parse(body).prefixes) storage.files.delete(`${match[1]}/${file}`);
        return send(200, []);
    }
    return send(400, { statusCode: "404", error: "not_found", message: "Object not found" });
});

await new Promise((resolve) => server.listen(Number(process.env.FAKE_STORAGE_PORT) || 0, "127.0.0.1", resolve));
if (!process.env.FAKE_STORAGE_PORT) server.unref();
storage.url = `http://127.0.0.1:${server.address().port}`;
