// Puts the built page where GitHub Pages takes it from: index.html and assets/page at the root of this repository.
import { cpSync, rmSync } from "node:fs";
rmSync("../assets/page", { recursive: true, force: true });
cpSync("dist/assets/page", "../assets/page", { recursive: true });
cpSync("dist/index.html", "../index.html");
console.log("index.html and assets/page are up to date");
