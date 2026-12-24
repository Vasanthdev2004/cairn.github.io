import { renderToString } from "react-dom/server";
import App from "./App";

/** used by vite.config.ts while building */
export const render = () => renderToString(<App />);
