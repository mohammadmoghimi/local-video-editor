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
};

// Shared utility
export function snapToFrame(time, fps = 30) {
  const frameDuration = 1 / fps;
  return Math.round(time / frameDuration) * frameDuration;
}

export function formatTime(seconds) {
  return seconds.toFixed(2) + "s";
}
