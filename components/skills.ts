import {
  siC,
  siCplusplus,
  siCss,
  siGit,
  siHtml5,
  siJavascript,
  siLinux,
  siPython,
  siRust,
  type SimpleIcon,
} from "simple-icons";

// Move an entry between these lists to change its position and learning status.
type Skill = { name: string; icon: SimpleIcon | "network"; color: string };
export const skills: {
  main: (Skill | null)[];
  crafting: (Skill | null)[];
  skin?: string;
} = {
  main: [
    { name: "Git", icon: siGit, color: "#ed4525" },
    { name: "JavaScript", icon: siJavascript, color: "#ffe333" },
    { name: "Python", icon: siPython, color: "#194e84" },
    { name: "C", icon: siC, color: "#174677" },
    { name: "C++", icon: siCplusplus, color: "#143a7e" },
    { name: "Linux", icon: siLinux, color: "#151515" },
    { name: "HTML", icon: siHtml5, color: "#dc3915" },
    { name: "CSS", icon: siCss, color: "#552699" },
    { name: "Networking", icon: "network", color: "#143431" },
  ],
  crafting: [{ name: "Rust", icon: siRust, color: "#35190e" }],
  // skin: "/art/skin.png", // 64×64 PNG with classic four-pixel arms
};
