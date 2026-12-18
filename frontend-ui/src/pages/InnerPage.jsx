import { useCopy } from "../components/ContentCopy.jsx";
import MotionPreference from "../components/MotionPreference.jsx";
import React from "react";
import CapabilityList from "../components/CapabilityList.jsx";
import CitationSources from "../components/CitationSources.jsx";
import Projects from "../components/Projects.jsx";
import Publications from "../components/Publications.jsx";
import Achievements from "../components/Achievements.jsx";
import AbstractShapes from "../components/AbstractShapes.jsx";
import Contact from "./Contact.jsx";
import Icon from "../components/Icon.jsx";
import { routeNames } from "../content.js";
export default function InnerPage({ path, data }) {
  const copy = useCopy();

  const page = data.pageSettings?.pages?.find((p) => p.path === path);
  const [label, title, description] = page
    ? [page.kicker, page.title, page.description]
    : ["", routeNames[path], ""];
  return (
    <>
      <section className="page-hero">
        <AbstractShapes style={data.settings.decorationStyle} />
        <div>
          {label?.trim() && <span className="eyebrow">{label}</span>}
          <h1>
            {(title || routeNames[path])?.split("\n").map((x, i) => (
              <React.Fragment key={i}>
                {i > 0 && <br />}
                {i === 1 ? <em>{x}</em> : x}
              </React.Fragment>
            ))}
          </h1>
          <p>{description}</p>
        </div>
      </section>
      {path === "/about/" ? (
        <>
          <section className="section about-body">
            <span className="eyebrow">{data.settings.title}</span>
            <h2>{copy("Scope and objectives")}</h2>
            <div>
              {data.home.aboutParagraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>
          <section
            className="section purpose-section"
            aria-label={copy("Mission and vision")}
          >
            {["mission", "vision"].map((field) => (
              <article className="purpose-card" key={field}>
                <Icon name={field === "mission" ? "target" : "eye"} size={25} />
                <h2>
                  {field === "mission" ? copy("Mission") : copy("Vision")}
                </h2>
                {page?.[field]?.trim() && <p>{page[field]}</p>}
              </article>
            ))}
          </section>
        </>
      ) : (
        <section className="section inner-content">
          {path === "/services/" && (
            <>
              <CapabilityList title={page?.engineeringServicesTitle} items={page?.engineeringServices} variant="engineering" />
              <Projects data={data.projects} expertise={data.expertise} />
              <CapabilityList title={page?.softwareExpertiseTitle} items={page?.softwareExpertise} />
            </>
          )}
          {path === "/publications/" && <>
              <Publications data={data.publications} />
              <CitationSources title={page?.citationSourcesTitle} items={page?.citationSources} />
            </>}
          {path === "/achievements/" && (
            <Achievements data={data.achievements} label={title} emptyLabel={copy("No achievements have been added yet.")} />
          )}
          {path === "/news/" && (
            <Achievements data={data.news} label={title} emptyLabel={copy("Events will appear here when announced.")} />
          )}
          {path === "/contact/" && <Contact settings={data.settings} />}
          {path === "/privacy/" && (
            <div className="prose">
              <h2>{copy("Contact enquiries")}</h2>
              <p>
                {copy(
                  "When the contact form is enabled, it asks for your name, email address and message so the lab can respond. Please do not include sensitive personal information.",
                )}
              </p>
              <p>
                {copy(
                  "Submitted form data is sent through Web3Forms to the lab’s configured contact address. Its processing is subject to",
                )}{" "}
                <a
                  href="https://web3forms.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {copy("Web3Forms’ privacy policy")}
                </a>
                {copy(". If the form is unavailable, no enquiry is submitted.")}
              </p>
              <h2>{copy("Website services")}</h2>
              <p>
                {copy(
                  "The website uses Vercel for hosting and Sanity for public content delivery. These providers may process technical request information such as IP addresses and browser details to operate and protect their services.",
                )}
              </p>
              <h2>{copy("Cookies and animation preferences")}</h2>
              <MotionPreference />
              <p>
                {copy(
                  "This website does not add advertising cookies or optional analytics. Browser preferences and security features provided by the hosting service may apply.",
                )}
              </p>
              <h2>{copy("Contact and retention")}</h2>
              <p>
                {copy(
                  "The lab’s official contact address and enquiry retention arrangements will be published after confirmation. This notice should be reviewed by the lab before the contact form is activated.",
                )}
              </p>
              {data.settings.email && <a href={`mailto:${data.settings.email}`}>{data.settings.email}</a>}
            </div>
          )}
        </section>
      )}
    </>
  );
}
