import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import { listenForReaders } from "./parts/stage";
import "./styles.css";

listenForReaders();
const root = document.getElementById("root")!;
if (root.firstElementChild) hydrateRoot(root, <App />); else createRoot(root).render(<App />);
document.documentElement.dataset.ready = "";
