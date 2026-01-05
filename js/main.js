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
