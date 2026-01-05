export function renderHomePage() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <section class="home">
      <div class="bg-glow"></div>

      <div class="hero">
        <h1>Clipchamp MVP</h1>
        <p class="subtitle">
          A modern, browser-based video editor.<br />
          Fast. Minimal. Beautiful.
        </p>
      </div>

      <div class="tool-grid">
        <a href="/trim" data-link class="tool-card trim">
          <h2>Trim</h2>
          <p>Cut and refine your clips with precision.</p>
        </a>

        <a href="/speed" data-link class="tool-card speed">
          <h2>Speed</h2>
          <p>Control time. Slow motion or hyper speed.</p>
        </a>

        <a href="/overlay" data-link class="tool-card overlay">
          <h2>Overlay</h2>
          <p>Layer visuals and create cinematic effects.</p>
        </a>
      </div>
    </section>
  `;
}
