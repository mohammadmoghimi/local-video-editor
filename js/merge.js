// js/merge.js

export function init() {
  const video1 = document.getElementById("video");
  const video2 = document.getElementById("video2");
  const fileInput1 = document.querySelector("#primaryVideoBox input[type=file]");
  const fileInput2 = document.getElementById("fileInput2");
  const mergeBtn = document.getElementById("mergeBtn");
  const downloadLink = document.getElementById("mergeDownloadLink");
  const progressWrap = document.getElementById("mergeProgress");
  const progressFill = document.getElementById("progressFill");
  const progressLabel = document.getElementById("progressLabel");
  const resolutionSelect = document.getElementById("mergeResolution");

  let file1Loaded = false;
  let file2Loaded = false;

  // ── File upload handlers ─────────────────────────────────────────────────
  fileInput1.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    video1.src = URL.createObjectURL(file);
    video1.addEventListener("loadedmetadata", () => {
      file1Loaded = true;
      checkReady();
    }, { once: true });
  });

  fileInput2.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    video2.src = URL.createObjectURL(file);
    video2.addEventListener("loadedmetadata", () => {
      file2Loaded = true;
      checkReady();
    }, { once: true });
  });

  function checkReady() {
    mergeBtn.disabled = !(file1Loaded && file2Loaded);
    if (!mergeBtn.disabled) {
      mergeBtn.title = "";
    }
  }

  // ── Merge logic ──────────────────────────────────────────────────────────
  mergeBtn.addEventListener("click", async () => {
    mergeBtn.disabled = true;
    downloadLink.style.display = "none";
    progressWrap.style.display = "flex";
    setProgress(0, "Preparing…");

    try {
      const blob = await mergeVideos();
      const url = URL.createObjectURL(blob);
      downloadLink.href = url;
      downloadLink.style.display = "inline-flex";
      setProgress(100, "Done!");
    } catch (err) {
      console.error(err);
      setProgress(0, "Error: " + err.message);
    } finally {
      mergeBtn.disabled = false;
    }
  });

  function setProgress(pct, label) {
    progressFill.style.width = pct + "%";
    progressLabel.textContent = label;
  }

  async function mergeVideos() {
    // Determine output dimensions
    let outW, outH;
    const res = resolutionSelect.value;
    if (res === "source") {
      outW = video1.videoWidth;
      outH = video1.videoHeight;
    } else {
      [outW, outH] = res.split("x").map(Number);
    }

    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");

    // Capture canvas stream at ~30fps
    const stream = canvas.captureStream(30);

    // Add audio tracks from both videos if available
    const audioCtx = new AudioContext();
    const dest = audioCtx.createMediaStreamDestination();
    let hasAudio = false;

    [video1, video2].forEach((v) => {
      try {
        const src = audioCtx.createMediaElementSource(v);
        src.connect(dest);
        src.connect(audioCtx.destination); // also play through speakers
        hasAudio = true;
      } catch (_) {
        // video may have no audio or source already connected
      }
    });

    if (hasAudio) {
      dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
    }

    // Prefer webm/vp9, fall back to webm/vp8, then plain webm
    const mimeType = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]
      .find((m) => MediaRecorder.isTypeSupported(m)) || "video/webm";

    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_000_000 });
    const chunks = [];
    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);

    recorder.start(100); // collect every 100ms

    // ── Play video1 ──────────────────────────────────────────────────────
    setProgress(5, "Recording Video 1…");
    await playVideoToCanvas(video1, canvas, ctx, outW, outH, (pct) => {
      setProgress(5 + pct * 0.45, `Video 1: ${Math.round(pct)}%`);
    });

    // Brief black frame gap between clips
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, outW, outH);
    await sleep(200);

    // ── Play video2 ──────────────────────────────────────────────────────
    setProgress(50, "Recording Video 2…");
    await playVideoToCanvas(video2, canvas, ctx, outW, outH, (pct) => {
      setProgress(50 + pct * 0.45, `Video 2: ${Math.round(pct)}%`);
    });

    // Final black frame
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, outW, outH);
    await sleep(200);

    setProgress(95, "Finalising…");
    recorder.stop();

    return new Promise((resolve) => {
      recorder.onstop = () => {
        audioCtx.close();
        resolve(new Blob(chunks, { type: "video/webm" }));
      };
    });
  }

  // Plays a video element into a canvas, resolves when video ends.
  function playVideoToCanvas(video, canvas, ctx, outW, outH, onProgress) {
    return new Promise((resolve, reject) => {
      video.muted = false;
      video.currentTime = 0;

      let rafId;
      const duration = video.duration;

      function drawFrame() {
        if (video.ended || video.paused) return;
        ctx.drawImage(video, 0, 0, outW, outH);
        if (duration > 0) onProgress((video.currentTime / duration) * 100);
        rafId = requestAnimationFrame(drawFrame);
      }

      video.addEventListener("ended", () => {
        cancelAnimationFrame(rafId);
        // draw last frame
        ctx.drawImage(video, 0, 0, outW, outH);
        resolve();
      }, { once: true });

      video.addEventListener("error", (e) => {
        cancelAnimationFrame(rafId);
        reject(new Error("Video playback error"));
      }, { once: true });

      video.play().then(() => {
        rafId = requestAnimationFrame(drawFrame);
      }).catch(reject);
    });
  }

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }
}
