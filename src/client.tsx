import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { App } from "./app";
import { analytics } from "./analytics";
import "./styles.css";

analytics();
const root = document.getElementById("root")!;
const initialTime = Number(root.dataset.renderTime) || Date.now();
const app = (
  <MotionConfig reducedMotion="user">
    <BrowserRouter>
      <App initialTime={initialTime} />
    </BrowserRouter>
  </MotionConfig>
);
const path = window.location.pathname.replace(/\/$/, "") || "/";
if (
  root.hasChildNodes() &&
  root.dataset.renderPath === path &&
  !window.location.search
)
  hydrateRoot(root, app);
else createRoot(root).render(app);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(console.error);
  });
