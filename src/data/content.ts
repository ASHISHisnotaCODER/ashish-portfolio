export const profile = {
  name: "Ashish",
  resume: { url: "/ashish-resume.pdf?v=66acf0fb", filename: "ASHISH_CV.pdf" },
  college: "Netaji Subhash Engineering College (NSEC)",
  degree: "B.Tech in Electrical Engineering",
  university: "MAKAUT",
  period: "2023–2027",
  location: "Kolkata, West Bengal",
  role: "Electrical Engineering Student",
  intro:
    "Final-year B.Tech Electrical Engineering student at NSEC, Kolkata - West Bengal. I work with embedded systems, Python and machine learning.",
  story:
    "Can a room tell you when it’s empty? In my occupancy project, I explored how light, temperature, humidity and CO₂ can help answer that question. That connection between physical measurements and software is what interests me about electrical engineering.",
  ncc: "NCC Air Wing Cadet",
  email: "ashishxofficial.me@gmail.com",
  get gmailCompose() {
    return (
      "https://mail.google.com/mail/?view=cm&fs=1&to=" +
      encodeURIComponent(this.email)
    );
  },
  linkedin: "https://www.linkedin.com/in/ashish-kumar-642aa1242/",
  github: "https://github.com/ASHISHisnotaCODER",
  availability: "Seeking internships in Kolkata",
  outstanding: {
    certificates: "TODO",
  },
};
export const internship = {
  role: "Electrical Engineering Intern",
  company: "West Bengal State Electricity Distribution Company Limited (WBSEDCL)",
  location: "Kolkata, West Bengal, India · On-site",
  period: "December 2026",
  activities: [
    "I studied how 33/11 kV substations operate and how feeders distribute power.",
    "I interpreted substation single-line diagrams and electrical equipment ratings.",
    "I learned how protective relays and vacuum circuit breakers respond to faults.",
    "I studied transformer protection, equipment maintenance and electrical safety procedures.",
  ],
} as const;
export const skills = [
  ["Embedded", "Embedded systems", "Area of study"],
  [
    "ML & Data",
    "Classification, ensemble voting, data analysis",
    "Crop and occupancy projects",
  ],
  ["Software", "Python, JavaScript, HTML, CSS, React", "Web apps and games"],
  ["Tools", "scikit-learn, Streamlit, Tableau, Jupyter", "Project tools"],
];
export type Project = {
  model: import("../miniatures/render").Key;
  title: string;
  stack: string;
  problem: string;
  approach: string;
  result: string;
  repo: string;
  live: `https://${string}`;
  date: string;
  metric: string;
};
const missing = { date: "TODO", metric: "TODO" };
// Listed in LinkedIn profile order. Every card requires both destinations.
export const projects: Project[] = [
  {
    ...missing,
    title: "Crop Recommendation System",
    stack: "Python · Machine learning · Streamlit",
    problem: "Which crop fits a given set of soil and climate conditions?",
    approach:
      "Evaluate nutrient levels, pH, temperature, humidity and rainfall with three classifiers.",
    result:
      "The app shows each prediction and recommends a crop based on the vote.",
    model: "farm",
    repo: "CROP-RECOMENDATION",
    live: "https://crop-recomendation-python.streamlit.app/",
  },
  {
    ...missing,
    title: "Smart Room Occupancy Prediction System",
    stack: "Python · scikit-learn · Streamlit",
    problem:
      "Can environmental measurements indicate whether a room is occupied?",
    approach:
      "Compare decision tree, random forest and KNN predictions using temperature, humidity, light, CO₂ and humidity ratio.",
    result:
      "An interactive dashboard predicts occupied or vacant using one classifier or a majority vote.",
    model: "room",
    repo: "ROOM_OCCUPANCY-sklearn",
    live: "https://roomoccupancy-sklearn.streamlit.app/",
  },
  {
    ...missing,
    title: "Bank Management System",
    stack: "Python · Streamlit · JSON",
    problem:
      "How can someone track account activity and check the current balance in one place?",
    approach:
      "Use Python classes for account operations and JSON files to store account data.",
    result:
      "The dashboard shows transactions and updates the balance after each operation.",
    model: "vault",
    repo: "bank-management-system",
    live: "https://bank-management-system-01.streamlit.app/",
  },
  {
    ...missing,
    title: "SemPilot – Smart Study Dashboard",
    stack: "Study planning · Progress tracking",
    problem: "Which syllabus topics still need attention before an exam?",
    approach:
      "Bring syllabus tracking, study planning and performance analysis into a single dashboard.",
    result: "Students can review progress and plan what to study next.",
    model: "study",
    repo: "SemPilot",
    live: "https://sempilot.vercel.app/",
  },
  {
    ...missing,
    title: "Python Chatbot · HERMIT",
    stack: "Python · Streamlit · APIs",
    problem:
      "Can a single chat interface handle routine questions, calculations and weather requests?",
    approach:
      "Use rule-based Python responses for common questions and external APIs for current weather.",
    result:
      "HERMIT answers supported questions, performs calculations and returns weather updates.",
    model: "robot",
    repo: "CodeAlpha_Basic-Chatbot",
    live: "https://chatbot-hermit.streamlit.app/",
  },
];

export const focus = {
  label: "Engineering interests",
  heading: "What I want to explore next.",
  intro:
    "I want to use Python to explore how we convert power, control equipment and plan for changes in demand.",
  fields: [
    {
      id: "electronics",
      name: "Power Electronics",
      question: "How can a switch turn 12 V into 3 V?",
      goal: "I want to explore how a buck converter steps down DC voltage. I’m curious about how long the switch stays on each cycle and how the inductor and capacitor smooth the output.",
      link: "View my coursework",
      href: "#education",
      chart: "PWM switching signal",
      control: "Increase duty cycle",
      states: ["25% duty · 3 V out", "75% duty · 9 V out"],
      note: "Ideal buck converter · 12 V input · Continuous conduction",
    },
    {
      id: "automation",
      name: "Industrial Automation",
      question: "Can a room tell us when to turn off the lights?",
      goal: "I’m curious about how a controller could combine light, temperature and CO₂ readings to tell an empty room from one where someone is sitting still.",
      link: "Try the occupancy dashboard",
      href: projects.find((p) => p.model === "room")!.live,
      chart: "Room light level",
      control: "Lights on",
      states: ["Low light", "Lights switched on"],
    },
    {
      id: "power",
      name: "Power System Consulting",
      question: "When does a site draw the most power?",
      goal: "I want to explore how daily demand changes when several machines start at once. Could staggering their start times reduce the peak without slowing production?",
      link: "View my coursework",
      href: "#education",
      chart: "Site demand",
      control: "Extra evening load",
      states: ["Daytime peak", "Evening peak"],
    },
  ],
} as const;

export const stations = [
  {
    label: "Education",
    tag: profile.period,
    title: "Electrical engineering",
    body: `I’m ${profile.name}, a final-year B.Tech student at ${profile.college} in Kolkata, affiliated with ${profile.university}. I’m interested in how software can turn electrical measurements into useful decisions.`,
    href: "#education",
    link: "View my education",
  },
  {
    label: "Projects",
    tag: "Python + machine learning",
    title: "Can a room tell you it’s empty?",
    body: "I used light, humidity, temperature and CO₂ readings to predict room occupancy. My dashboard lets you compare three classifiers and see how their predictions change with the inputs.",
    href: "#projects",
    link: "See my projects",
  },
  {
    label: "Air Wing",
    tag: "Beyond the classroom",
    title: profile.ncc,
    body: "Alongside my electrical engineering studies at NSEC, I’m a cadet in the Air Wing of the National Cadet Corps.",
    href: "#experience",
    link: "More about NCC",
  },
  {
    label: "Internships",
    tag: "Kolkata, West Bengal",
    title: "Where I want to work",
    body: "I’m looking for internships in solar EPC, industrial automation or power system consulting. I’d like to apply Python to questions like why a solar installation produces less power than expected.",
    href: "#focus",
    link: "Explore my interests",
  },
];
