export function init() {
    const video = document.getElementById("video");
    const toolControls = document.getElementById("toolControls");

    toolControls.innerHTML += `
    <div class="control">
      <label>Color</label>
      <input id="textColor" type="color" value="#ffffff"/>
    </div>

    <div class="control">
      <label>Position (Drag to move)</label>
      <div style="font-size:12px;color:#888;">Drag the text on video to reposition</div>
    </div>

    <button id="exportTextBtn" class="upload">
      <i class="fa-solid fa-font"></i> Apply Text & Export
    </button>

    <a id="downloadLink" style="display:none;margin-top:1rem;" download>
      Download video with text
    </a>
  `;

    const textArea = toolControls.querySelector("textarea");
    const fontSizeInput = toolControls.querySelector('input[type="range"]');
    const textColor = document.getElementById("textColor");
    const exportBtn = document.getElementById("exportTextBtn");
    const downloadLink = document.getElementById("downloadLink");

    let overlay = document.getElementById("textOverlay");
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "textOverlay";
        overlay.style.position = "absolute";
        overlay.style.top = "50%";
        overlay.style.left = "50%";
        overlay.style.transform = "translate(-50%, -50%)";
        overlay.style.color = "#fff";
        overlay.style.fontSize = "32px";
        overlay.style.fontWeight = "bold";
        overlay.style.pointerEvents = "auto";
        overlay.style.textShadow = "0 2px 6px rgba(0,0,0,0.6)";
        overlay.style.cursor = "move";
        overlay.style.userSelect = "none";

        video.parentElement.style.position = "relative";
        video.parentElement.appendChild(overlay);
    }

    // Drag
    let isDragging = false;
    let startX, startY;

    overlay.addEventListener("mousedown", (e) => {
        isDragging = true;
        startX = e.clientX - overlay.offsetLeft;
        startY = e.clientY - overlay.offsetTop;
    });

    document.addEventListener("mousemove", (e) => {
        if (!isDragging) return;

        const rect = video.parentElement.getBoundingClientRect();
        let x = e.clientX - startX;
        let y = e.clientY - startY;

        x = Math.max(0, Math.min(x, rect.width - overlay.offsetWidth));
        y = Math.max(0, Math.min(y, rect.height - overlay.offsetHeight));

        overlay.style.left = x + "px";
        overlay.style.top = y + "px";
        overlay.style.transform = "translate(0,0)";
    });

    document.addEventListener("mouseup", () => {
        isDragging = false;
    });

    // Live update
    textArea.addEventListener("input", () => {
        overlay.textContent = textArea.value;
    });

    fontSizeInput.addEventListener("input", () => {
        overlay.style.fontSize = fontSizeInput.value + "px";
    });

    textColor.addEventListener("input", () => {
        overlay.style.color = textColor.value;
    });

    // Upload
    const input = document.querySelector('input[type="file"]');
    input.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const maxSizeMB = 5;
        if (file.size > maxSizeMB * 1024 * 1024) {
            alert(`Please select a video smaller than ${maxSizeMB} MB`);
            e.target.value = "";
            return;
        }

        video.src = URL.createObjectURL(file);
    });

    // AudioContext + source (Reset on every export)
    let audioCtx = null;
    let source = null;

    exportBtn.addEventListener("click", async() => {
        if (!textArea.value.trim()) {
            alert("Please enter some text first");
            return;
        }

        exportBtn.disabled = true;
        exportBtn.textContent = "Exporting...";
        downloadLink.style.display = "none";
        downloadLink.href = "";

        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");

        const videoRect = video.getBoundingClientRect();
        const overlayRect = overlay.getBoundingClientRect();

        const scaleX = video.videoWidth / videoRect.width;
        const scaleY = video.videoHeight / videoRect.height;

        const x = (overlayRect.left - videoRect.left) * scaleX;
        const y = (overlayRect.top - videoRect.top) * scaleY;
        const fontSize = parseInt(fontSizeInput.value, 10) * scaleY;

        // Audio setup 
        if (!audioCtx) {
            audioCtx = new AudioContext();
        }
        if (source) {
            try { source.disconnect(); } catch (e) {}
        }
        source = audioCtx.createMediaElementSource(video);
        const dest = audioCtx.createMediaStreamDestination();
        source.connect(dest);
        source.connect(audioCtx.destination);

        const videoStream = canvas.captureStream();
        const combinedStream = new MediaStream([
            ...videoStream.getVideoTracks(),
            ...dest.stream.getAudioTracks(),
        ]);

        const recorder = new MediaRecorder(combinedStream, { mimeType: "video/webm" });
        const chunks = [];

        recorder.ondataavailable = (e) => {
            if (e.data.size > 0) chunks.push(e.data);
        };

        recorder.onstop = () => {
            const blob = new Blob(chunks, { type: "video/webm" });
            const url = URL.createObjectURL(blob);
            downloadLink.href = url;
            downloadLink.style.display = "inline-block";
            downloadLink.textContent = "Download video with text";

            exportBtn.disabled = false;
            exportBtn.innerHTML = `<i class="fa-solid fa-font"></i> Apply Text & Export`;
        };

        video.currentTime = 0;
        await video.play();
        recorder.start();

        const draw = () => {
            if (video.paused || video.ended) {
                recorder.stop();
                return;
            }

            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            ctx.font = `${fontSize}px sans-serif`;
            ctx.fillStyle = textColor.value;
            ctx.textBaseline = "top";

            ctx.shadowColor = "rgba(0,0,0,0.6)";
            ctx.shadowBlur = 8;

            ctx.fillText(textArea.value, x, y);

            requestAnimationFrame(draw);
        };

        draw();
    });
}