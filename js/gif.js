export function init() {
    const video = document.getElementById("video");
    const fileInput = document.querySelector("input[type=file]");
    const gifBtn = document.getElementById("gifBtn");

    video.muted = true;

    fileInput.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (file) {
            video.src = URL.createObjectURL(file);
            video.load();
        }
    });

    gifBtn.addEventListener("click", async() => {
        if (!video.src) {
            alert("Upload video first");
            return;
        }

        // صبر کن metadata کامل لود بشه
        if (video.readyState < 2) {
            await new Promise(resolve => {
                video.onloadedmetadata = resolve;
            });
        }

        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        canvas.width = 480;
        canvas.height =
            (video.videoHeight / video.videoWidth) * canvas.width;

        const gif = new GIF({
            workers: 2,
            quality: 10,
            workerScript: "js/gif.worker.js",
            width: canvas.width,
            height: canvas.height,
        });

        const duration = Math.min(3, video.duration);
        const fps = 8;
        let current = 0;

        while (current <= duration) {
            video.currentTime = current;

            await new Promise(resolve => {
                video.onseeked = resolve;
            });

            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            gif.addFrame(canvas, { copy: true, delay: 1000 / fps });

            current += 1 / fps;
        }

        gif.on("finished", (blob) => {
            const url = URL.createObjectURL(blob);

            const a = document.createElement("a");
            a.href = url;
            a.download = "output.gif";
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        });

        gif.render();
    });
}