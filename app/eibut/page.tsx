import { projects } from "./data";
import ProjectList from "./ProjectList";

export default function Page() {
  return (
    <section className="px-2">
      <h1 className="text-2xl font-semibold tracking-tight">
        Everything I&apos;ve (Ever) Been Up To
      </h1>
      <div className="content mt-4">
        <p>
          In high school, I was president of Mu Alpha Theta and taught
          competitive math to middle schoolers. Probably the coolest thing we
          did was host the Castro Valley Junior Math Tournament. During COVID, I
          taught remotely by making a{" "}
          <a href="https://www.youtube.com/@castrovalleymualphatheta8770/videos">
            video series
          </a>{" "}
          of math lessons.
        </p>
        <p className="mt-4">
          In undergrad, I have worked as a{" "}
          <a href="https://cs.brown.edu/people/staff/spoc/">
            systems programmer
          </a>
          , a{" "}
          <a href="https://cs.brown.edu/degrees/undergrad/jobs/consult/">
            lab consultant
          </a>
          , and a teaching assistant for{" "}
          <a href="https://browncs1715.github.io/">
            Formal Proof and Verification
          </a>{" "}
          (TA Fall 2024, HTA Fall 2025),{" "}
          <a href="https://csci0300.github.io/">Computer Systems</a> (TA Spring
          2025),{" "}
          <a href="https://cs.brown.edu/courses/csci1515/">
            Applied Cryptography
          </a>{" "}
          (HTA Spring 2026), and{" "}
          <a href="https://csci1670.github.io/">Operating Systems</a> (HTA Fall
          2026).
        </p>
        <p className="mt-4">
          I have also done research on automated theorem proving with{" "}
          <a href="https://robertylewis.com">Rob Lewis</a> and{" "}
          <a href="https://nikos.vasilak.is">Nikos Vasilakis</a>, and on
          microservices with{" "}
          <a href="https://www.linkedin.com/in/oguzhan-colkesen">
            Oguzhan Colkesen
          </a>{" "}
          and <a href="https://akshayn.xyz/">Akshay Narayan</a>. Earlier, I
          worked on monkey identification (with CNNs) for the{" "}
          <a href="https://sheinberglab.org/">Sheinberg Lab</a> and on child
          development research for the{" "}
          <a href="https://sites.brown.edu/bltlab/">
            Brown Language and Thought Lab
          </a>
          .
        </p>
        <p className="mt-4">
          In summer 2026, I interned at{" "}
          <a href="https://www.cloudflare.com/">Cloudflare</a> in Austin, where
          I worked on delivering messages to WARP clients.
        </p>
        <p className="mt-4">
          I also run tech for{" "}
          <a href="https://brownpuzzlehunt.com/">Brown Puzzlehunt</a>.
        </p>
      </div>
      <h2 className="mt-8 mb-2 text-lg font-semibold tracking-tight">
        Projects
      </h2>
      <ProjectList.List projects={projects} />
    </section>
  );
}
