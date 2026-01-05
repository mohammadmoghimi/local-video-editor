// js/trim.js
import { snapToFrame, formatTime } from "./core.js";

export function init() {
  const video = document.getElementById("video");
  const startInput = document.getElementById("startTime");
  const endInput = document.getElementById("endTime");
  const startHandle = document.getElementById("startHandle");
  const endHandle = document.getElementById("endHandle");
  const selection = document.getElementById("selection");
  const track = document.querySelector(".timeline-track");
  const startLabel = document.getElementById("startLabel");
  const endLabel = document.getElementById("endLabel");
  const downloadLink = document.getElementById("downloadLink");
  const trimBtn = document.getElementById("trimBtn");

  let duration = 0;
  const fps = 30;

  // Video upload
  const input = document.querySelector("input[type=file]");

  input.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const maxSizeMB = 5;
    if (file.size > maxSizeMB * 1024 * 1024) {
      alert(`Please select a video smaller than ${maxSizeMB} MB`);
      e.target.value = ""; // reset file input
      return;
    }

    video.src = URL.createObjectURL(file);
  });

  video.addEventListener("loadedmetadata", () => {
    duration = video.duration;
    startInput.value = 0;
    endInput.value = duration.toFixed(2);
    updateUI();
  });

  function updateUI() {
    const startTime = parseFloat(startInput.value);
    const endTime = parseFloat(endInput.value);

    const startPercent = (startTime / duration) * 100;
    const endPercent = (endTime / duration) * 100;

    startHandle.style.left = `${startPercent}%`;
    endHandle.style.left = `${endPercent}%`;

    selection.style.left = `${startPercent}%`;
    selection.style.width = `${endPercent - startPercent}%`;

    startLabel.textContent = formatTime(startTime);
    endLabel.textContent = formatTime(endTime);
  }

  function attachDrag(handle, isStart) {
    handle.addEventListener("mousedown", (e) => {
      e.preventDefault();
      function onMove(ev) {
        const rect = track.getBoundingClientRect();
        let percent = (ev.clientX - rect.left) / rect.width;
        percent = Math.max(0, Math.min(1, percent));
        let time = snapToFrame(percent * duration, fps);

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
    let start = snapToFrame(parseFloat(startInput.value), fps);
    let end = snapToFrame(parseFloat(endInput.value), fps);

    start = Math.max(0, Math.min(start, duration));
    end = Math.max(0, Math.min(end, duration));

    if (start >= end) {
      if (this === startInput) start = end - 1 / fps;
      else end = start + 1 / fps;
    }

    startInput.value = start.toFixed(2);
    endInput.value = end.toFixed(2);
    video.currentTime = this === startInput ? start : end;
    updateUI();
  }

  startInput.addEventListener("input", clampInputs);
  endInput.addEventListener("input", clampInputs);

  trimBtn.addEventListener("click", () => {
    const startTime = parseFloat(startInput.value);
    const endTime = parseFloat(endInput.value);

    if (endTime <= startTime) return;

    const stream = video.captureStream();
    const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
    const chunks = [];

    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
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
  });
}
