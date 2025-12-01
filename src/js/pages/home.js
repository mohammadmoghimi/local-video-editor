export function renderHomePage() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <section>
      <h1>Welcome to Clipchamp MVP</h1>
      <p>A minimal browser-based video editor built with HTML, CSS, and JS.</p>
      <p>Select a tool from the navigation bar to begin.</p>
    </section>
  `;
}
