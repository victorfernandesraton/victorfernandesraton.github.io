export default ({ title, children, theme, gitInfo }: Lume.Data) => {
  const cssHref = `/theme.css${gitInfo?.hash ? `?v=${gitInfo.hash.slice(0, 7)}` : ""}`;
  return (
    <>
      {{ __html: "<!DOCTYPE html>" }}

      <html data-webui-theme={theme}>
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
        </head>
        <body>
          {children}
        </body>
      </html>
    </>
  );
};
