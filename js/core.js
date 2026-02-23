// js/core.js
export const tools = {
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

    <div class="timeline-wrapper" id="timelineWrapper">
      <div class="timeline">
        <div class="timeline-track">
          <div class="timeline-selection" id="selection"></div>
          <div class="handle start" id="startHandle"></div>
          <div class="handle end" id="endHandle"></div>
        </div>

        <div class="time-labels">
          <span id="startLabel">0.00s</span>
          <span id="endLabel">0.00s</span>
        </div>
      </div>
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

      <div class="timeline-wrapper" id="speedTimelineWrapper">
        <div class="timeline">
          <div class="timeline-track" style="background: linear-gradient(90deg, #a855f7, #6366f1);">
            <div class="handle speed" id="speedHandle"></div>
          </div>
          <div class="time-labels">
            <span>0.25x</span>
            <span>3x</span>
          </div>
        </div>
      </div>

      <div class="speed-value">
        <span>Speed: </span>
        <span id="speedLabel">1x</span>
      </div>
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

    merge: {
        title: "Merge Videos",
        description: "Combine two videos into one seamless clip and download the result.",
        controls: `
      <div class="merge-controls">
        <div class="merge-order-info">
          <i class="fa-solid fa-circle-info"></i>
          Video 1 plays first, followed by Video 2.
        </div>

        <div class="control">
          <label>Output Resolution</label>
          <select id="mergeResolution">
            <option value="source">Match first video</option>
            <option value="1280x720">720p (1280×720)</option>
            <option value="1920x1080">1080p (1920×1080)</option>
            <option value="640x480">480p (640×480)</option>
          </select>
        </div>

        <button id="mergeBtn" class="upload" disabled>
          <i class="fa-solid fa-layer-group"></i>
          Merge & Export
        </button>

        <div id="mergeProgress" style="display:none;">
          <div class="progress-bar-wrap">
            <div class="progress-bar-fill" id="progressFill"></div>
          </div>
          <span id="progressLabel">Processing…</span>
        </div>

        <a id="mergeDownloadLink" style="display:none;" download="merged.webm">
          <i class="fa-solid fa-download"></i>
          Download Merged Video
        </a>
      </div>
    `,
    },

    gif: {
        title: "Create GIF",
        description: "Convert your video to GIF format.",
        controls: `
    <div class="control">
      <label>Start Time (seconds)</label>
      <input id="gifStart" type="number" min="0" step="0.1" value="0" />
    </div>

    <div class="control">
      <label>End Time (seconds)</label>
      <input id="gifEnd" type="number" min="0" step="0.1" />
    </div>

    <div class="control">
      <label>GIF Width (px)</label>
      <input id="gifWidth" type="number" value="480" />
    </div>

    <button id="gifBtn" class="upload">
      <i class="fa-solid fa-image"></i>
      Convert to GIF
    </button>

    <a id="gifDownload" style="display:none;margin-top:1rem;" download="output.gif">
      Download GIF
    </a>
  `,
    },

};

// Shared utility
export function snapToFrame(time, fps = 30) {
    const frameDuration = 1 / fps;
    return Math.round(time / frameDuration) * frameDuration;
}

export function formatTime(seconds) {
    return seconds.toFixed(2) + "s";
}