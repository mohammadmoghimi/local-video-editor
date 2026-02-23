// js/main.js
import { tools } from './core.js';
import * as gif from "./gif.js";


const params = new URLSearchParams(window.location.search);
const toolKey = params.get("tool");

if (!tools[toolKey]) {
    document.body.innerHTML = "<h1>Tool not found</h1>";
} else {
    const tool = tools[toolKey];
    document.getElementById("toolTitle").textContent = tool.title;
    document.getElementById("toolDescription").textContent = tool.description;
    document.getElementById("toolControls").innerHTML = tool.controls;

    // For merge: inject second video box and switch to merge layout
    if (toolKey === "merge") {
        const editorSection = document.getElementById("editorSection");
        editorSection.classList.add("editor-merge");

        const primaryBox = document.getElementById("primaryVideoBox");
        primaryBox.classList.add("video-box-labeled");
        primaryBox.insertAdjacentHTML("afterbegin", `<div class="video-label"> Video 1</div>`);

        const secondBox = document.createElement("div");
        secondBox.className = "video-box video-box-labeled";
        secondBox.id = "secondaryVideoBox";
        secondBox.innerHTML = `
      <div class="video-label"> Video 2</div>
      <video id="video2" controls></video>
      <label class="upload">
        <input type="file" id="fileInput2" accept="video/*" hidden />
        <i class="fa-solid fa-upload"></i>
        Upload Video
      </label>
    `;

        // Insert second box after first, before controls
        const controls = document.getElementById("toolControls");
        editorSection.insertBefore(secondBox, controls);

        // Wire the label click for the second upload button
        const label2 = secondBox.querySelector("label");
        const input2 = secondBox.querySelector("input[type=file]");
        label2.addEventListener("click", () => input2.click());
    }

    // Lazy load tool logic
    import (`./${toolKey}.js`).then(module => {
        module.init();
    });
}