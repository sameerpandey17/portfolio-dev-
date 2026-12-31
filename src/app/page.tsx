import Image from "next/image";
import { ArrowUp, ArrowUpRight, ChevronDown, FileText, MapPin } from "lucide-react";
import { siGithub, siX } from "simple-icons";
import { CopyEmail, ThemeButton, Portrait, LocalTime } from "@/components/Controls";
import { Activity } from "@/components/Activity";
import { ProjectSketch } from "@/components/ProjectSketch";
import { HexMargins } from "@/components/HexMargins";
import { Stickers } from "@/components/Stickers";
import { getActivity } from "@/data/activity";
import { profile, airflow, projects, education, award, skills } from "@/data/content";

function NewTabLink(props: React.ComponentProps<"a">) {
  return <a {...props} target="_blank" rel="noopener noreferrer" />;
}

function Email() {
  return (
    <span className="email">
      <NewTabLink href={"mailto:" + profile.email}><span>{profile.email}</span></NewTabLink>
      <CopyEmail email={profile.email} />
    </span>
  );
}

function Profile() {
  return (
    <header id="hero">
      <ThemeButton />
      <div className="identity">
        <div>
          <h1>{profile.name}</h1>
          <p>{profile.focus}</p>
          <p className="location"><MapPin size={14} />{profile.location}<LocalTime /></p>
        </div>
        <Portrait photo={profile.photo} name={profile.name} />
      </div>
      <nav aria-label="Résumé and profiles">
        <NewTabLink href={profile.resume}><FileText size={16} /><span>Résumé</span></NewTabLink>
        <NewTabLink href={profile.github}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={siGithub.path} /></svg><span>GitHub</span>
        </NewTabLink>
        <NewTabLink href={profile.linkedin}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="1" y="1" width="22" height="22" rx="2" />
            <circle cx="6.5" cy="6.5" r="1.8" fill="var(--paper)" />
            <path fill="var(--paper)" d="M5 10h3v9H5zm5 0h3v1.2c.7-1 1.7-1.5 3.1-1.5 2.7 0 3.5 1.7 3.5 4.5V19h-3v-4.7c0-1.4-.4-2-1.6-2-1.3 0-2 .9-2 2.3V19h-3z" />
          </svg><span>LinkedIn</span>
        </NewTabLink>
        <NewTabLink href={profile.twitter} aria-label="X (Twitter)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={siX.path} /></svg>
        </NewTabLink>
      </nav>
      <div id="about">
        <p>{profile.intro}</p>
        <div className="reach"><span>You can reach me at</span> <Email /></div>
      </div>
    </header>
  );
}

async function OpenSource() {
  const activity = await getActivity();
  return (
    <section id="open-source">
      <h2>Open source</h2>
      <article>
        <h3 className="airflow">
          <NewTabLink href={airflow.repo}><Image src="/airflow.svg" width={18} height={18} alt="" /><span>Apache Airflow</span></NewTabLink>
        </h3>
        <div className="contributions">
          <div className="line"><span>Contributor</span><span>{airflow.since} – present</span></div>
          <p>{airflow.summary}</p>
          <NewTabLink className="inline-link" href={airflow.pullRequests}>
            <span>View my work</span> <ArrowUpRight size={14} />
          </NewTabLink>
        </div>
      </article>
      <Activity data={activity} />
    </section>
  );
}

function Projects() {
  return (
    <section id="work">
      <h2 id="projects">Selected projects</h2>
      {projects.map(({ id, repo, name, slogan, demo, summary, details, stack }) => (
        <article id={"project-" + id} key={id}>
          <h3>
            {name}{slogan && <>: <span className="project-slogan">{slogan}</span></>}
          </h3>
          <p>{summary}</p>
          <details>
            <summary aria-label={"Details for " + name}>
              <span>Details</span> <ChevronDown size={14} />
            </summary>
            <div className="project-details">
              <div className="project-explainer">
                <ProjectSketch id={id} name={name} />
                <p>{details}</p>
              </div>
              <p className="stack"><strong>Stack</strong> {stack.join(", ")}</p>
              <div className="sources">
                <NewTabLink href={profile.github + "/" + repo} aria-label={name + " on GitHub"}>
                  <span>GitHub</span> <ArrowUpRight size={14} />
                </NewTabLink>
                {demo && (
                  <NewTabLink href={demo.url} aria-label={demo.label + " for " + name}>
                    <span>{demo.label}</span> <ArrowUpRight size={14} />
                  </NewTabLink>
                )}
              </div>
            </div>
          </details>
        </article>
      ))}
    </section>
  );
}

export default function Home() {
  return (
    <>
      <HexMargins />
      <Profile />
      <main id="main-content">
        <OpenSource />
        <Projects />
        <section id="achievements">
          <h2>Recognition</h2>
          <div className="line"><h3>{award.name}</h3><span>{award.date}</span></div>
          <p>{award.summary}</p>
        </section>
        <section id="education">
          <h2>Education</h2>
          <div className="line"><h3>{education.school}</h3><span>{education.dates}</span></div>
          <p>{education.degree}<br />{education.grade}</p>
        </section>
        <section id="stack">
          <h2 id="skills">Tools I use</h2>
          <dl className="skills">
            {skills.map(({ area, tools }) => (
              <div key={area}><dt>{area}</dt><dd>{tools}</dd></div>
            ))}
          </dl>
        </section>
      </main>
      <Stickers />
      <footer id="contact">
        <Email />
        <a href="#hero"><span>Back to top</span> <ArrowUp size={15} /></a>
      </footer>
    </>
  );
}
