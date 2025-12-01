export function renderTrimPage() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <section>
      <h1>Trim Video</h1>
      <input type="file" id="videoInput" accept="video/*"><br>
      <video id="preview" controls></video><br>
      <label>Start (s): <input type="number" id="start" value="0"></label>
      <label>End (s): <input type="number" id="end" value="5"></label>
      <button id="trimBtn">Trim</button>
    </section>
  `;

  const video = document.getElementById('preview');
  document.getElementById('videoInput').addEventListener('change', e => {
    const file = e.target.files[0];
    if (file) video.src = URL.createObjectURL(file);
  });

  document.getElementById('trimBtn').addEventListener('click', () => {
    const start = parseFloat(document.getElementById('start').value);
    const end = parseFloat(document.getElementById('end').value);
    video.currentTime = start;
    video.play();

    const interval = setInterval(() => {
      if (video.currentTime >= end) {
        video.pause();
        clearInterval(interval);
      }
    }, 100);
  });
}
