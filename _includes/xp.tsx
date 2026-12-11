export default function (
  data: Lume.Data,
) {
  const {
    title,
    children,
    tags,
    description,
    comp,
    alternates,
    lang,
    nav,
    theme,
  } = data;

  // frontmatter tags may be a string or an array
  const tagList: string[] = Array.isArray(tags) ? tags : tags ? [tags] : [];
  const cssHref = `/theme.css${data.gitInfo?.hash ? `?v=${data.gitInfo.hash.slice(0, 7)}` : ""}`;

  return (
    <>
      {{ __html: "<!DOCTYPE html>" }}
      <html data-webui-theme={theme}>
        <head>
          <title>{title}</title>
          <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
          <link rel="icon" href="/favicon.ico" sizes="32x32" />
          <link
            rel="stylesheet"
            href={cssHref}
            media="print"
            onload="this.media='all'"
          />
          <meta name="viewport" content="width=device-width,initial-scale=1" />
        </head>
        <comp.Navbar nav={nav} alternates={alternates} lang={lang} />
        <body>
          <main class="list">
            <h1>{title}</h1>
            <h2>{description}</h2>
            <ul>
              {tagList.map((item, index) => (
                <li key={index}>
                  <a href={`/tag/${item}/`}>{item}</a>
                </li>
              ))}
            </ul>
            {children}
          </main>

          <comp.Footer />
        </body>
      </html>
    </>
  );
}
