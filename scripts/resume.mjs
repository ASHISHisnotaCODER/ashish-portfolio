import { chromium } from "playwright";
import { profile as p, projects, skills, focus } from "../src/data/content.ts";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
await page.setContent(`<!doctype html><html lang="en"><title>Ashish | Electrical Engineering</title><style>@page{size:A4;margin:17mm}body{margin:0;color:#1b2620;font:15px/1.52 Arial}h1{font-size:45px;letter-spacing:-2px;margin:0;line-height:1.1}h2{font-size:15px;text-transform:uppercase;letter-spacing:2px;color:#386525;border-bottom:1px solid #a4bc9a;padding-bottom:4px;margin:24px 0 11px}p{margin:5px 0}a{color:#315921}article{margin:0 0 14px}small{font-size:14px}</style>
<h1>${p.name}</h1><p><strong>${p.role}</strong> &nbsp; / &nbsp; ${p.location}</p>
<a href="mailto:${p.email}">${p.email}</a> &nbsp; • &nbsp; <a href="${p.linkedin}">LinkedIn</a> &nbsp; • &nbsp; <a href="${p.github}">GitHub / ASHISHisnotaCODER</a>
<h2>Internship interests</h2>Seeking an internship in Kolkata in ${focus
  .map((f) => f[0])
  .join(", ")
  .replace(", Power", " or Power")}.
<h2>Education</h2><b>${p.degree}</b> &nbsp; | &nbsp; ${p.period}<p>${p.college}, ${p.university}</p>
<h2>Selected projects</h2>${projects
  .filter((x) => x.repo !== "TODO")
  .map(
    (x) =>
      `<article><a href="${p.github}/${x.repo}"><b>${x.title}</b></a> &nbsp; | &nbsp; <small>${x.stack}</small><p>${x.approach
        .replace(/^Compare/, "Compared")
        .replace(/^Evaluate/, "Evaluated")
        .replace(/^Use /, "Used ")} ${x.result}</p></article>`,
  )
  .join("")}
<h2>Technical skills</h2>${skills.map(([k, v]) => `<p><b>${k}</b> &nbsp; ${v}</p>`).join("")}
<h2>Activities</h2>${p.ncc}</html>`);
await page.pdf({
  path: "ashish-resume-draft.pdf",
  preferCSSPageSize: true,
  tagged: true,
});
await browser.close();
