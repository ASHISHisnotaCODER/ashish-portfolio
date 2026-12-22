import { createRoot, hydrateRoot } from "react-dom/client";
const root = document.getElementById("root")!;
if (root.hasChildNodes()) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
import "./base.css";
import App from "./App";
import "./glass.css";

import "./cover.css";

import "./navigation.css";
import "./interactions.css";
import "./header-motion.css";
