// js/speed.js
export function initSpeedTool(videoContainer) {
  const video = document.getElementById("video");
  const toolControls = document.getElementById("toolControls");

  // Render speed controls + download button
  toolControls.innerHTML = `
    <div class="control">
      <label>Speed: <span id="speedValue">1x</span></label>
      <input type="range" id="speedSlider" min="0.25" max="3" step="0.05" value="1" />
    </div>

    <button id="speedBtn" class="upload">
      <i class="fa-solid fa-gauge-high"></i>
      Apply Speed & Export
    </button>

    <a id="downloadLink" style="display:none;margin-top:1rem;" download>
      Download sped-up video
    </a>
  `;

  const speedSlider = document.getElementById("speedSlider");
  const speedValue = document.getElementById("speedValue");
  const speedBtn = document.getElementById("speedBtn");
  const downloadLink = document.getElementById("downloadLink");

  // Update playback rate live
  speedSlider.addEventListener("input", () => {
    const speed = parseFloat(speedSlider.value);
    video.playbackRate = speed;
    speedValue.textContent = speed.toFixed(2) + "x";
  });

  // Handle video upload
  const input = videoContainer.querySelector('input[type="file"]');
  input.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Limit file size to 20MB
    if (file.size > 20 * 1024 * 1024) {
      alert("File too large! Max 20MB.");
      e.target.value = "";
      return;
    }

    video.src = URL.createObjectURL(file);
    video.playbackRate = 1;
    speedSlider.value = 1;
    speedValue.textContent = "1x";

    downloadLink.style.display = "none"; // hide download link on new video
  });

  // Handle speed export
  speedBtn.addEventListener("click", () => {
    const speed = parseFloat(speedSlider.value);
    const stream = video.captureStream();
    const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
    const chunks = [];

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      downloadLink.href = url;
      downloadLink.style.display = "inline-block";
      downloadLink.textContent = "Download sped-up video";
    };

    video.playbackRate = speed;
    video.play();

    recorder.start();

    // Adjust duration based on speed
    setTimeout(() => {
      recorder.stop();
      video.pause();
      video.playbackRate = 1; // reset to normal
    }, video.duration * 1000 / speed);
  });
}

export function init() {
  initSpeedTool(document.querySelector(".editor"));
}
