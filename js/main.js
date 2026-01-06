// js/main.js
import { tools } from './core.js';

const params = new URLSearchParams(window.location.search);
const toolKey = params.get("tool");

if (!tools[toolKey]) {
  document.body.innerHTML = "<h1>Tool not found</h1>";
} else {
  const tool = tools[toolKey];
  document.getElementById("toolTitle").textContent = tool.title;
  document.getElementById("toolDescription").textContent = tool.description;
  document.getElementById("toolControls").innerHTML = tool.controls;

  // Lazy load tool logic
  import(`./${toolKey}.js`).then(module => {
    module.init();
  });
}

async function loadToolModule(toolKey) {
  switch (toolKey) {
    case "trim":
      const { initTrimTool } = await import("./trim.js");
      initTrimTool(document.querySelector(".editor"));
      break;

    case "speed":
      const { initSpeedTool } = await import("./speed.js");
      initSpeedTool(document.querySelector(".editor"));
      break;

    case "text":
      const { initTextTool } = await import("./text.js");
      initTextTool(document.querySelector(".editor"));
      break;
  }
}

// Example usage:
loadToolModule(toolKey);

