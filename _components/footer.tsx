type Social = {
  name: string;
  url: string;
};

export default function (
  { social = [], gitInfo, repoSlug }: {
    social?: Social[];
    gitInfo?: { hash?: string };
    repoSlug?: string;
  },
) {
  const year = new Date().getFullYear();
  const shortHash = gitInfo?.hash?.slice(0, 7);
  return (
    <footer>
      <p>Developed with &#128156; by victorfernandesraton</p>
      {shortHash && repoSlug && (
        <p class="commit-info">
          deploy{" "}
          <a
            href={`https://github.com/${repoSlug}/commit/${shortHash}`}
            rel="nofollow"
          >
            @{shortHash}
          </a>
        </p>
      )}
      <a class="powered-by" href="https://lume.land">
        <p>Powered by</p>
        <img
          src="/lume.svg"
          width="50"
          height="50"
          alt="Lumen Logo"
        />
      </a>

      <div>
        <a href="https://vraton.dev">raton.dev</a> © {year} by{" "}
        <a href="https://bolha.us/@v_raton">Victor Raton</a>{" "}
        is licensed under{" "}
        <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">
          CC BY-NC-SA 4.0
        </a>
        <img
          src="/static/icons/cc/cc.svg"
          alt="CC"
          width="16"
          height="16"
          style="max-width: 1em;max-height:1em;margin-left: .2em;"
        />
        <img
          src="/static/icons/cc/by.svg"
          alt="BY"
          width="16"
          height="16"
          style="max-width: 1em;max-height:1em;margin-left: .2em;"
        />
        <img
          src="/static/icons/cc/nc.svg"
          alt="NC"
          width="16"
          height="16"
          style="max-width: 1em;max-height:1em;margin-left: .2em;"
        />
        <img
          src="/static/icons/cc/sa.svg"
          alt="SA"
          width="16"
          height="16"
          style="max-width: 1em;max-height:1em;margin-left: .2em;"
        />
      </div>
      <ul class="social-links">
        {social.map((item, index) => (
          <li key={index}>
            <a rel="me" href={item.url}>{item.name}</a>
          </li>
        ))}
      </ul>
    </footer>
  );
}
