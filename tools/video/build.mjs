
import { build } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const input = path.resolve(process.argv[2] || "index.html");
const output = path.resolve(process.argv[3] || "output.html");
const base = path.dirname(input);

const httpPlugin = {
    name: "http-imports",

    setup(build) {
        build.onResolve({ filter: /^https?:\/\// }, args => ({
            path: args.path,
            namespace: "http-url"
        }));

        build.onResolve({ filter: /.*/, namespace: "http-url" }, args => ({
            path: new URL(args.path, args.importer).href,
            namespace: "http-url"
        }));

        build.onLoad({ filter: /.*/, namespace: "http-url" }, async args => {
            const response = await fetch(args.path);

            if (!response.ok) {
                throw new Error(`Failed to download ${args.path}: ${response.status}`);
            }

            return {
                contents: await response.text(),
                loader: "js"
            };
        });
    }
};

let html = await readFile(input, "utf8");

// 1. Inline CSS
const cssRegex =
    /<link\b(?=[^>]*\brel=["']stylesheet["'])[^>]*\bhref=["']([^"']+)["'][^>]*\/?>/gi;

for (const match of [...html.matchAll(cssRegex)]) {
    const [tag, href] = match;

    let css;

    if (/^https?:\/\//i.test(href)) {
        const response = await fetch(href);

        if (!response.ok) {
            throw new Error(`CSS download failed: ${href}`);
        }

        css = await response.text();
    } else {
        css = await readFile(path.resolve(base, href), "utf8");
    }

    html = html.replace(tag, `<style>\n${css}\n</style>`);
}

// 2. Find scripts before modifying HTML
const scriptRegex =
    /<script\b([^>]*?)\bsrc=["']([^"']+)["']([^>]*)>\s*<\/script>/gi;

const scripts = [...html.matchAll(scriptRegex)];
const bundledScripts = [];

// 3. Bundle scripts in original order
for (const match of scripts) {
    const [tag, before, src, after] = match;

    console.log(`Bundling: ${src}`);

    const entry = /^https?:\/\//i.test(src)
        ? src
        : path.resolve(base, src);

    const result = await build({
        entryPoints: [entry],
        bundle: true,
        write: false,
        minify: true,
        platform: "browser",
        format: "esm",
        target: "es2022",
        plugins: [httpPlugin],
        logLevel: "warning"
    });

    const js = result.outputFiles[0].text;

    // Preserve script execution order
    bundledScripts.push(
        `<script type="module">\n${js}\n</script>`
    );

    html = html.replace(tag, "");
}

// 4. Insert scripts before closing body
if (html.includes("</body>")) {
    html = html.replace(
        "</body>",
        `${bundledScripts.join("\n")}\n</body>`
    );
} else {
    html += `\n${bundledScripts.join("\n")}`;
}

// 5. Write output
await writeFile(output, html);

console.log(`\nSuccessfully created: ${output}`);
