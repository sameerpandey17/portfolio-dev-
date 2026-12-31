export const profile = {
  name: "Sameer Pandey",
  focus: "AI and backend",
  location: "Pune, India",
  site: "https://sameerpandeyportfolio.vercel.app",
  email: "sameerpandey17nov@gmail.com",
  github: "https://github.com/sameerpandey17",
  linkedin: "https://www.linkedin.com/in/sameer-pandey17/",
  twitter: "https://x.com/strangesam17",
  resume: "/resume.pdf",
  photo: "/sameer-hd.jpg",
  intro: "I’m a second-year AI and Data Science student at DYPIT Pune. My recent projects explore AI agents and reinforcement learning. I’m looking for an AI internship.",
};

export const airflow = {
  since: "Nov 2026",
  repo: "https://github.com/apache/airflow",
  summary: "I’m a regular contributor to Apache Airflow, where I work with maintainers on bug fixes and new features. I also review other contributors’ code, and many of my pull requests have been merged.",
  pullRequests: "https://github.com/apache/airflow/pulls?q=is%3Apr+author%3Asameerpandey17",
};

type Project = {
  id: string;
  name: string;
  slogan?: string;
  repo: string;
  summary: string;
  details: string;
  stack: string[];
  demo?: { label: string; url: string };
};

export const projects: Project[] = [
  {
    id: "nightbreach",
    name: "NightBreach",
    slogan: "Hack yourself at night before someone else does.",
    repo: "NightBreach",
    summary: "NightBreach runs unattended overnight, reviewing the entire codebase or just the day’s changes. By morning, a summary of potential security issues is waiting in the team’s Slack or Discord channel.",
    details: "AI agents read related code across the repository to understand how a change in one file affects another. NightBreach checks each finding against the source code to filter out false alarms. If a review is interrupted, it resumes from the last checkpoint. Teams can read the full report in a browser or save it as Markdown.",
    stack: ["TypeScript", "Node.js", "LLMs", "RAG", "GitHub Actions"],
    demo: { label: "Watch demo", url: "https://youtu.be/k2PLAhPTY6o" },
  },
  {
    id: "aivoa",
    name: "AIVOA",
    repo: "deviation-bot",
    summary: "When a batch falls outside its specifications, pharmaceutical quality teams have to piece together what happened. AIVOA uses AI to draft a deviation report from shift notes, emails and scanned forms. It flags missing information and lets reviewers check each suggested change before saving.",
    details: "If a reactor exceeds its temperature limit, an operator can upload the temperature report and answer follow-up questions in chat. AIVOA explains its risk assessment and shows the original and revised values side by side. The workflow was tested on 14 industry PDFs.",
    stack: ["Python", "FastAPI", "LangGraph", "Groq", "Pydantic", "React", "PostgreSQL"],
  },
  {
    id: "nutrisync",
    name: "NutriSync",
    repo: "nutrisync-openenv",
    summary: "An early meal-planning agent found it could hit its calorie target with oil and sugar. NutriSync is a reinforcement learning environment for testing how agents adapt when they also have to meet a protein goal, vary their meals and stay within a daily budget.",
    details: "The agent chooses four meals in sequence. Spending too much on breakfast leaves fewer options for dinner. Across three difficulty levels, the interactive demo shows how each decision changes the agent’s score, the money left and the ingredients it can choose next.",
    stack: ["Python", "OpenEnv", "FastAPI", "Gradio"],
    demo: { label: "Hugging Face", url: "https://huggingface.co/spaces/strangesam17/nutrisync-v2" },
  },
  {
    id: "visionlink",
    name: "VisionLink",
    repo: "VisionLink",
    summary: "VisionLink lets several people follow facial expressions from a single live webcam feed. A wink appears as an emoji on every connected dashboard. The server analyzes each frame once, so adding a viewer doesn’t mean running the same computer vision model again.",
    details: "MediaPipe tracks points around the eyes and mouth. VisionLink compares the distances between them to recognize expressions as the person moves closer to the camera. Redis and WebSockets deliver the results to each browser, and PostgreSQL stores a history of detections.",
    stack: ["Python", "MediaPipe", "FastAPI", "Redis Pub/Sub", "WebSockets", "PostgreSQL", "Docker"],
  },
  {
    id: "calorupee",
    name: "CaloRupee",
    repo: "CaloRupee",
    summary: "A meal plan can meet every nutrition goal and still cost more than a student can afford. CaloRupee uses AI to build a personalized meal plan around a daily budget in rupees, dietary preferences and ingredients already at home. It estimates the cost, calories and protein for each meal.",
    details: "A student in Pune with ₹300 for the day can start with rice, chicken and spinach already in the kitchen. As they log meals, the dashboard tracks what they’ve spent and how close they are to their calorie and protein goals. About 30 people used CaloRupee over six weeks.",
    stack: ["Python", "FastAPI", "SQLAlchemy", "Gemini", "Groq"],
  },
];

export const education = {
  school: "Dr. D. Y. Patil Institute of Technology, Pune",
  degree: "B.E. in Artificial Intelligence and Data Science",
  dates: "2025 – 2029",
  grade: "First-year CGPA 8.71/10",
};

export const award = {
  name: "First place, Impromptu Hackathon",
  date: "Mar 2026",
  summary: "A college canteen ordering app built in three hours, with live menu updates, online payments and an admin dashboard.",
};

export const skills = [
  { area: "AI", tools: "Retrieval-augmented generation (RAG), LangGraph, reinforcement learning, OpenEnv and Gradio" },
  { area: "Backend", tools: "Python, FastAPI, Node.js, PostgreSQL, Redis and WebSockets" },
  { area: "Web and tooling", tools: "TypeScript, React, Docker, Git and GitHub Actions" },
];
