export function renderSpeedPage() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <section>
      <h1>Change Playback Speed</h1>
      <input type="file" id="videoInput" accept="video/*"><br>
      <video id="preview" controls></video><br>
      <label>Speed:
        <select id="speedSelect">
          <option value="0.5">0.5x</option>
          <option value="1" selected>1x</option>
          <option value="1.5">1.5x</option>
          <option value="2">2x</option>
        </select>
      </label>
    </section>
  `;

  const video = document.getElementById('preview');
  document.getElementById('videoInput').addEventListener('change', e => {
    const file = e.target.files[0];
    if (file) video.src = URL.createObjectURL(file);
  });

  document.getElementById('speedSelect').addEventListener('change', e => {
    video.playbackRate = parseFloat(e.target.value);
  });
}
