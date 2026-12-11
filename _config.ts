import lume from "@lumeland/lume";
import jsx from "@lumeland/plugin-jsx";
import nav from "@lumeland/plugin-nav";
import mila from "markdown-it-link-attributes";
import inline from "@lumeland/plugin-inline";
import markdownItMedia from "@gotfeedback/markdown-it-media";
import transformImages from "@lumeland/plugin-transform-images";
import googleFonts from "@lumeland/plugin-google-fonts";
import highlight from "@lumeland/plugin-code-highlight";
import feed from "@lumeland/plugin-feed";
import metas from "@lumeland/plugin-metas";
import imageSize from "@lumeland/plugin-image-size";
import readingInfo from "@lumeland/plugin-reading-info";
import lightningCss from "@lumeland/plugin-lightningcss";
import minifyHTML from "@lumeland/plugin-minify-html";
import { version } from "@lumeland/core/utils/browsers.ts";
import type { Options as MarkdownOptions } from "@lumeland/plugin-markdown";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import svgo from "@lumeland/plugin-svgo";
import picture from "@lumeland/plugin-picture";

/** Fields read from package.json at build time. */
type PackageJson = {
    repository?: string | { type?: string; url?: string };
};

/** Owner/repo slug ("owner/repo") from any GitHub URL or slug string. */
const slugFromUrl = (raw: string): string =>
    raw
        .replace(/^git\+/, "")
        .replace(/^(git@github\.com:|https?:\/\/github\.com\/)/, "")
        .replace(/\.git$/, "");

const readPackageJson = (): PackageJson => {
    try {
        return JSON.parse(
            readFileSync(new URL("./package.json", import.meta.url), "utf-8"),
        ) as PackageJson;
    } catch {
        return {};
    }
};

/**
 * Short SHA of the commit that produced the build.
 * In CI this comes from GITHUB_SHA, locally from `git rev-parse`.
 */
const getCommitSha = (): string => {
    const envSha = process.env.GITHUB_SHA ?? process.env.COMMIT_SHA;
    if (envSha) return envSha;
    try {
        return execFileSync("git", ["rev-parse", "--short", "HEAD"], {
            encoding: "utf-8",
            timeout: 5000,
        }).trim();
    } catch {
        return "";
    }
};

/** Owner/repo slug of the project (package.json → CI → git origin). */
const getRepoSlug = (): string => {
    const pkg = readPackageJson();
    const pkgRepo = typeof pkg.repository === "string"
        ? pkg.repository
        : pkg.repository?.url;
    if (pkgRepo) return slugFromUrl(pkgRepo);
    const repo = process.env.GITHUB_REPOSITORY;
    if (repo) return repo;
    try {
        return slugFromUrl(
            execFileSync("git", ["remote", "get-url", "origin"], {
                encoding: "utf-8",
                timeout: 5000,
            }).trim(),
        );
    } catch {
        return "victorfernandesraton/victorfernandesraton.github.io";
    }
};

const commitSha = getCommitSha();
const commitUrl = commitSha
    ? `https://github.com/${getRepoSlug()}/commit/${commitSha}`
    : "";

/**
 * Types of the markdown-it plugins accepted by Lume. They come from the copy of
 * markdown-it bundled with @lumeland/plugin-markdown (v15), whose types are
 * incompatible with the @types/markdown-it (v14) used by markdown-it-* plugins,
 * hence the casts applied on the plugin list below.
 */
type MarkdownPluginEntry = NonNullable<MarkdownOptions["plugins"]>[number];
type MarkdownItPlugin = Extract<
    MarkdownPluginEntry,
    (...args: never[]) => unknown
>;

const addImageAttrs = (): MarkdownItPlugin => (md) => {
    const originalRender = md.renderer.rules.image;
    if (!originalRender) return;
    md.renderer.rules.image = function(
        tokens,
        idx,
        options,
        env,
        self,
    ): string {
        const token = tokens[idx];
        if (typeof token.attrGet !== "function") {
            return originalRender(tokens, idx, options, env, self);
        }

        if (!token.attrGet("image-size")) token.attrPush(["image-size", ""]);
        if (!token.attrGet("sizes")) {
            token.attrPush(["sizes", "(min-width: 900px) 900px, calc(100vw - 2rem)"]);
        }
        if (!token.attrGet("loading")) token.attrPush(["loading", "lazy"]);
        if (!token.attrGet("decoding")) token.attrPush(["decoding", "async"]);

        return originalRender(tokens, idx, options, env, self);
    };
};

// The markdown-it-* plugins are typed against @types/markdown-it (v14) while
// Lume's plugin loader uses its own bundled markdown-it (v15). The shapes match
// at runtime, so the entries are cast to Lume's types.
const markdownPlugins = [
    mila,
    [markdownItMedia, { controls: true }],
    addImageAttrs(),
] as unknown as NonNullable<MarkdownOptions["plugins"]>;

const site = lume({
    location: new URL("https://vraton.dev"),
    server: {
        debugBar: true,
    },
}, {
    markdown: {
        plugins: markdownPlugins,
    },
});

// Ignore files that should not be processed
site.ignore("README.md", "AGENTS.md", "github/", "presentations/", "types.d.ts");

site.use(highlight({
    theme: {
        name: "github-dark", // High contrast theme for accessibility (WCAG compliant)
        cssFile: "/theme.css", // The destination filename
        placeholder: "/* code-hightlight */", // Optional placeholder to replace with the theme code
    },
}));

site.use(nav());
// Computes page.data.readingInfo ({words, minutes, time}) for .md pages.
// 225 wpm ~ average reading speed for Portuguese text (default is 275 wpm).
site.use(readingInfo({ wordsPerMinute: 225 }));
site.data(
    "fullDate",
    function(
        date: Date,
        location: string = "pt-BR",
        timeZone = "America/Bahia",
    ): string {
        const formatter = new Intl.DateTimeFormat(location, {
            dateStyle: "medium",
            timeStyle: "short",
            hour12: false,
            timeZone,
        });
        return formatter.format(date);
    },
);

site.data(
    "monthYear",
    function(
        date: Date,
        location: string = "pt-BR",
        timeZone = "America/Bahia",
    ): string {
        const formatter = new Intl.DateTimeFormat(location, {
            year: "numeric",
            month: "short",
            timeZone,
        });
        return formatter.format(date);
    },
);

site.use(googleFonts({
    fonts: {
        title:
            "https://fonts.googleapis.com/css2?family=Space+Grotesk&display=optional",
        display:
            "https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300..800;1,300..800&family=Space+Grotesk:wght@300&display=optional",
    },
    cssFile: "theme.css",
    placeholder: "/* google-fonts */",
}));

site.use(minifyHTML())

site.use(lightningCss({
    // In Lume 4 the plugin resolves `_includes` automatically, so the old
    // `includes` option no longer exists.
    options: {
        minify: true,
        drafts: {
            customMedia: true,
        },
        targets: {
            android: version([100, 0]),
            chrome: version([100, 0]),
            edge: version([100, 0]),
            firefox: version([100, 0]),
            ios_saf: version([18, 4]),
            safari: version([16, 0]),
        },
    },
}));
site.data("sitename", "vraton.dev");
site.data("commitSha", commitSha);
site.data("commitUrl", commitUrl);
site.data("theme", "everforest-dark");
site.use(jsx());
type SvgoOptions = NonNullable<Parameters<typeof svgo>[0]>;

site.use(svgo({
    // multipass + sortAttrs: extra passes squeeze a few more bytes and the
    // attribute order becomes deterministic across builds.
    // (svgo 4 removed removeViewBox from preset-default, so the viewBox is
    // always preserved — no override needed. The cast is still required:
    // svgo 4 typings reject the explicit plugin list shape.)
    options: {
        multipass: true,
        plugins: [
            "preset-default",
            // deterministic attribute order across builds
            "sortAttrs",
        ],
    } as SvgoOptions["options"],
}));
site.add([".png", ".webp", ".jpeg", ".jpg", ".mp4", ".csv", ".svg"]);
// Serve the ico fallback at the URL browsers request by default (/favicon.ico)
site.copy("/static/favicon.ico", "/favicon.ico");
site.copy("downloads");
site.add("./theme.css");
site.add("./lume.svg");

site.use(picture());
site.use(transformImages(/* Options */));

site.use(metas());
site.use(inline());

site.use(feed({
    output: ["/posts.rss", "/posts.json"],
    query: "type=post",
    info: {
        title: "=site.title",
        description: "=site.description",
        generator: true,
    },
    items: {
        title: "=title",
        description: "=description",
        published: "=date",
        image: "$ .blurred-img.cover picture img attr(src)",
        authorName: "v_raton",
    },
}));

site.use(feed({
    output: ["/experiences.rss", "/experiences.json"],
    query: "type=xp",
    info: {
        title: "=site.title",
        description: "=site.description",
        generator: true,
    },
    items: {
        title: "=title",
        description: "=children",
        published: "=end_date",
        authorName: "v_raton",
    },
}));
site.use(imageSize());

// font logo  - Universe 75 Black
// font title - Univers LT 49 Light Ultra Condensed
// font links and extra -  Roadgeek 2005 Series F or D
//
export default site;
