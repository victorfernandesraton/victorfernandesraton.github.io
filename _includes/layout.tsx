export default ({ title, children, theme }: Lume.Data) => (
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
          href="/theme.css"
          as="style"
          fetchpriority="high"
        />
        <link
          rel="stylesheet"
          href="/theme.css"
        />
      </head>
      <body>
        {children}
      </body>
    </html>
  </>
);
