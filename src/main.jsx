import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); window.__bluiInstall = e; });
createRoot(document.getElementById("root")).render(<React.StrictMode><App /></React.StrictMode>);
