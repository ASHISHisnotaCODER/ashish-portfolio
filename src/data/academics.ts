import { profile } from "./content";

// Icons are original 3D illustrations, rendered by scripts/skill-icons.mjs.
export const categories = [
  {
    name: "Electrical engineering",
    skills: [
      ["Embedded systems", "chip", "#197669"],
      ["Circuit analysis", "circuit", "#436383"],
      ["Power systems", "bolt", "#c78214"],
      ["Control systems", "wave", "#5445ad"],
      ["Electrical machines", "motor", "#217896"],
      ["Machine design", "gear", "#506378"],
    ],
  },
  {
    name: "Software",
    skills: [
      ["KiCad", "pcb", "#2361c6"],
      ["AutoCAD Electrical", "cad", "#cf2647"],
      ["MATLAB", "surface", "#106599"],
      ["Simulink", "sim", "#d55b24"],
      ["Blender", "blender", "#ee781c"],
      ["Canva", "pen", "#089faa"],
      ["Adobe Express", "palette", "#6741d4"],
    ],
  },
  {
    name: "ML & data",
    skills: [
      ["Machine learning", "neural", "#5646c5"],
      ["scikit-learn", "curve", "#1779b1"],
      ["NumPy", "cube", "#2575a6"],
      ["pandas", "bars", "#422981"],
      ["OpenCV", "vision", "#306857"],
    ],
  },
  {
    name: "Programming languages",
    skills: [
      ["Python", "python", "#2962ac"],
      ["JavaScript", "js", "#f1c82d"],
    ],
  },
  {
    name: "Web development",
    skills: [
      ["HTML", "html", "#ea552a"],
      ["CSS", "css", "#237bcc"],
      ["React", "react", "#14395a"],
      ["Streamlit", "stream", "#d92e48"],
    ],
  },
  {
    name: "Tools",
    skills: [
      ["GitHub", "branch", "#444155"],
      ["MS Office", "office", "#d44229"],
      ["Tableau", "plot", "#14638d"],
      ["Jupyter", "orbit", "#e46a28"],
    ],
  },
] as const;

export const education = [
  {
    period: profile.period,
    program: profile.degree,
    school: profile.college,
    description:
      profile.university +
      " · " +
      profile.location +
      " · Final year. My studies include circuit analysis, power systems, control systems and electrical machines.",
    score: "7.4",
    unit: "GPA",
    caption: "As of Dec 2026",
  },
  {
    period: "2020–2022",
    program: "Higher secondary",
    school: "RK Govind +2 High School",
    description: "Physics, Chemistry and Mathematics (PCM)",
    score: "85",
    unit: "%",
    caption: "Higher secondary",
  },
  {
    period: "2009–2020",
    program: "Primary and secondary",
    school: "RK Public School",
    description: "Garhwa",
    score: "92",
    unit: "%",
    caption: "Secondary",
  },
] as const;

export const cadet = {
  unit: "1 WB Air Squadron · Behala, Kolkata",
  training:
    "My drone training covered assembly, handling and flight simulation.",
  scene: "Airfield illustration · Pipistrel Virus SW 90",
  period: "September 2024 – present",
  description:
    "I took part in a leadership and cultural exchange camp, helped coordinate activities with other cadets and trained in discipline and teamwork.",
};
