const tools = {
trim: {
  title: "Trim Video",
  description: "Cut a specific part of your video and export it.",
  controls: `
    <div class="control">
      <label>Start Time (seconds)</label>
      <input id="startTime" type="number" min="0" step="0.1" value="0" />
    </div>

    <div class="control">
      <label>End Time (seconds)</label>
      <input id="endTime" type="number" min="0" step="0.1" />
    </div>

    <button id="trimBtn" class="upload">
      <i class="fa-solid fa-scissors"></i>
      Trim & Export
    </button>

    <a id="downloadLink" style="display:none;margin-top:1rem;" download>
      Download trimmed video
    </a>
  `,
},


  speed: {
    title: "Speed Control",
    description: "Adjust playback speed of your video.",
    controls: `
      <div class="control">
        <label>Speed</label>
        <input type="range" min="0.25" max="3" step="0.25" value="1" />
      </div>
    `,
  },

  text: {
    title: "Text Overlay",
    description: "Add text on top of your video.",
    controls: `
      <div class="control">
        <label>Text</label>
        <textarea rows="3" placeholder="Your text..."></textarea>
      </div>
      <div class="control">
        <label>Font Size</label>
        <input type="range" min="12" max="72" value="32" />
      </div>
    `,
  },
};

const params = new URLSearchParams(window.location.search);
const toolKey = params.get("tool");

const tool = tools[toolKey];

if (!tool) {
  document.body.innerHTML = "<h1>Tool not found</h1>";
}

document.getElementById("toolTitle").textContent = tool.title;
document.getElementById("toolDescription").textContent = tool.description;
document.getElementById("toolControls").innerHTML = tool.controls;

const input = document.querySelector("input[type=file]");
const video = document.getElementById("video");

input.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  video.src = URL.createObjectURL(file);
});


// editing logic 

let mediaRecorder;
let recordedChunks = [];

function trimVideo() {
  const start = parseFloat(document.getElementById("startTime").value);
  const end = parseFloat(document.getElementById("endTime").value);

  if (end <= start) {
    alert("End time must be greater than start time");
    return;
  }

  const stream = video.captureStream();
  mediaRecorder = new MediaRecorder(stream, {
    mimeType: "video/webm",
  });

  recordedChunks = [];

  mediaRecorder.ondataavailable = (e) => {
    if (e.data.size > 0) recordedChunks.push(e.data);
  };

  mediaRecorder.onstop = () => {
    const blob = new Blob(recordedChunks, { type: "video/webm" });
    const url = URL.createObjectURL(blob);

    const link = document.getElementById("downloadLink");
    link.href = url;
    link.style.display = "inline-block";
    link.textContent = "Download trimmed video";
  };

  video.currentTime = start;
  video.play();

  mediaRecorder.start();

  setTimeout(() => {
    mediaRecorder.stop();
    video.pause();
  }, (end - start) * 1000);
}

document.addEventListener("click", (e) => {
  if (e.target.id === "trimBtn") {
    trimVideo();
  }
});

video.addEventListener("loadedmetadata", () => {
  const endInput = document.getElementById("endTime");
  if (endInput) endInput.value = video.duration.toFixed(1);
});

let duration = 0;
let fps = 30;

const startInput = document.getElementById("startTime");
const endInput = document.getElementById("endTime");

const track = document.querySelector(".timeline-track");
const selection = document.getElementById("selection");
const startHandle = document.getElementById("startHandle");
const endHandle = document.getElementById("endHandle");
const startLabel = document.getElementById("startLabel");
const endLabel = document.getElementById("endLabel");

video.addEventListener("loadedmetadata", () => {
  duration = video.duration;

  startInput.value = 0;
  endInput.value = duration.toFixed(2);

  updateUI();
});


function snapToFrame(time) {
  const frameDuration = 1 / fps;
  return Math.round(time / frameDuration) * frameDuration;
}

function updateUI() {
  const startTime = parseFloat(startInput.value);
  const endTime = parseFloat(endInput.value);

  const startPercent = (startTime / duration) * 100;
  const endPercent = (endTime / duration) * 100;

  startHandle.style.left = `${startPercent}%`;
  endHandle.style.left = `${endPercent}%`;

  selection.style.left = `${startPercent}%`;
  selection.style.width = `${endPercent - startPercent}%`;

  startLabel.textContent = `${startTime.toFixed(2)}s`;
  endLabel.textContent = `${endTime.toFixed(2)}s`;
}


function attachDrag(handle, isStart) {
  handle.addEventListener("mousedown", (e) => {
    e.preventDefault();

    function onMove(ev) {
      const rect = track.getBoundingClientRect();
      let percent = (ev.clientX - rect.left) / rect.width;
      percent = Math.max(0, Math.min(1, percent));

      let time = snapToFrame(percent * duration);

      const start = parseFloat(startInput.value);
      const end = parseFloat(endInput.value);

      if (isStart) {
        if (time >= end) return;
        startInput.value = time.toFixed(2);
        video.currentTime = time;
      } else {
        if (time <= start) return;
        endInput.value = time.toFixed(2);
        video.currentTime = time;
      }

      updateUI();
    }

    function onUp() {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    }

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  });
}


attachDrag(startHandle, true);
attachDrag(endHandle, false);

function clampInputs() {
  let start = snapToFrame(parseFloat(startInput.value));
  let end = snapToFrame(parseFloat(endInput.value));

  start = Math.max(0, Math.min(start, duration));
  end = Math.max(0, Math.min(end, duration));

  if (start >= end) {
    if (this === startInput) {
      start = end - 1 / fps;
    } else {
      end = start + 1 / fps;
    }
  }

  startInput.value = start.toFixed(2);
  endInput.value = end.toFixed(2);

  video.currentTime = this === startInput ? start : end;
  updateUI();
}

startInput.addEventListener("input", clampInputs);
endInput.addEventListener("input", clampInputs);


function trimVideo() {
  const startTime = parseFloat(startInput.value);
  const endTime = parseFloat(endInput.value);

  if (endTime <= startTime) return;

  const stream = video.captureStream();
  const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
  const chunks = [];

  recorder.ondataavailable = e => e.data.size && chunks.push(e.data);
  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: "video/webm" });
    const url = URL.createObjectURL(blob);
    downloadLink.href = url;
    downloadLink.style.display = "inline-block";
  };

  video.currentTime = startTime;
  video.play();
  recorder.start();

  setTimeout(() => {
    recorder.stop();
    video.pause();
  }, (endTime - startTime) * 1000);
}
