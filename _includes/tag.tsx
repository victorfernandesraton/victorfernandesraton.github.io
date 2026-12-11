export default function (
  {
    title,
    description,
    search,
    nav,
    comp,
    lang,
    alternates,
    theme,
    result = "",
    gitInfo,
  }: Lume.Data,
) {
  const recent = search.pages(result);
  const cssHref = `/theme.css${gitInfo?.hash ? `?v=${gitInfo.hash.slice(0, 7)}` : ""}`;

  return (
    <>
      {{ __html: "<!DOCTYPE html>" }}
      <html data-webui-theme={theme} lang={lang ?? "pt-BR"}>
        <head>
          <meta name="viewport" content="width=device-width,initial-scale=1" />
          <title>{title}</title>
          <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
          <link rel="icon" href="/favicon.ico" sizes="32x32" />
          <link
            rel="preload"
            href={cssHref}
            as="style"
            fetchpriority="high"
          />
          <link
            rel="stylesheet"
            href={cssHref}
          />
          <meta name="description" content={description} />
        </head>
        <body>
          <comp.Navbar nav={nav} alternates={alternates} lang={lang} />

          <main class="list">
            <h1>#{title}</h1>
            <h2>{description}</h2>
            <ol>
              {recent.map((page: Lume.Data) => (
                <li>
                  <a href={page.url}>{page.title}</a>
                </li>
              ))}
            </ol>
          </main>

          <comp.Footer />
        </body>
      </html>
    </>
  );
}
