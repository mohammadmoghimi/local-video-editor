export function renderOverlayPage() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <section>
      <h1>Add Text Overlay</h1>
      <input type="file" id="videoInput" accept="video/*"><br>
      <video id="preview" controls></video><br>
      <input type="text" id="overlayText" placeholder="Enter text overlay"><br>
      <button id="addOverlayBtn">Show Overlay</button>
      <div id="overlay" style="position:relative;display:inline-block;">
        <span id="overlayLabel"></span>
      </div>
    </section>
  `;

  const video = document.getElementById('preview');
  document.getElementById('videoInput').addEventListener('change', e => {
    const file = e.target.files[0];
    if (file) video.src = URL.createObjectURL(file);
  });

  document.getElementById('addOverlayBtn').addEventListener('click', () => {
    const text = document.getElementById('overlayText').value;
    const overlayLabel = document.getElementById('overlayLabel');
    overlayLabel.textContent = text;
    overlayLabel.style.position = 'absolute';
    overlayLabel.style.top = '20px';
    overlayLabel.style.left = '20px';
    overlayLabel.style.color = 'white';
    overlayLabel.style.fontSize = '24px';
    overlayLabel.style.textShadow = '2px 2px 5px black';
  });
}
