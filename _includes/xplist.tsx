export default function (
  { title, children, search, nav, comp, lang, alternates, theme, monthYear, gitInfo }:
    Lume.Data,
) {
  const recent = search.pages(
    `lang=${lang} type=xp`,
    "start_date=desc end_date=desc",
  );
  const cssHref = `/theme.css${gitInfo?.hash ? `?v=${gitInfo.hash.slice(0, 7)}` : ""}`;
  return (
    <>
      {{ __html: "<!DOCTYPE html>" }}
      <html data-webui-theme={theme} lang={lang ?? "pt-BR"}>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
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
        </head>
        <body>
          <comp.Navbar nav={nav} alternates={alternates} lang={lang} />
          <main class="list">
            {children}
            <ol>
              {recent.map((page: Lume.Data) => (
                <li>
                  <a href={page.url}>{page.title}</a>
                  <p>
                    {monthYear(new Date(page.start_date))}
                    {page.end_date
                      ? " | " + monthYear(new Date(page.end_date))
                      : " | Atual"}
                  </p>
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
