import {
  MailOpen,
  ArrowUpRight,
  ArrowRight,
  Heart,
  Play,
  FolderOpen,
  Check,
  ArrowDown,
  Sparkles,
} from "lucide-react";
import type { Invite } from "@/domain/invitation";
import { themes, sample, occasions } from "@/domain/templates";
function Card({ id }: { id: number }) {
  return (
    <img
      alt={themes[id] + " " + occasions[id]}
      src={"/cards/" + id}
      loading={id < 3 ? "eager" : "lazy"}
    />
  );
}
const filters = [
  "All templates",
  "Wedding",
  "Birthday",
  "Engagement",
  "Nikah",
  "Party",
  "More",
];
export function Gallery({
  create,
  show,
  explain,
  filter,
  select,
}: {
  create: (id?: number) => void;
  show: (invite: Invite) => void;
  explain: (visible: boolean) => void;
  filter: string;
  select: (value: string) => void;
}) {
  return (
    <main className="home">
      <header>
        <nav className="wrap">
          <a href="#" className="brand">
            <span>
              <MailOpen />
              <Heart />
            </span>
            InviteCraft
          </a>
          <a href="#templates">Templates</a>
          <button onClick={() => explain(true)}>How it works</button>
          <button className="draft" onClick={() => create()}>
            <FolderOpen size={18} /> My draft
          </button>
          <a className="cta" href="#templates">
            Create invite <ArrowUpRight size={18} />
          </a>
        </nav>
      </header>
      <div className="hero wrap">
        <div className="intro">
          <div className="eyebrow">
            <Sparkles size={17} /> Digital invitation studio
          </div>
          <h1>
            Invitations,
            <br />
            <em>Reimagined.</em>
          </h1>
          <p>
            Craft beautiful, interactive invitations with cinematic openings,
            personal touches, and effortless RSVPs.
          </p>
          <div className="row">
            <a href="#templates" className="cta">
              Start creating <ArrowRight size={19} />
            </a>
            <button className="demo" onClick={() => show(sample(1))}>
              <Play size={16} fill="currentColor" /> Preview invite
            </button>
          </div>
          <small>
            <Check /> Free to use <b>·</b> <Check /> No sign-up <b>·</b>{" "}
            <Check /> No watermark
          </small>
        </div>
        <div className="fan">
          {[0, 2, 1].map((id) => (
            <button
              key={id}
              onClick={() => show(sample(id))}
              aria-label={"Preview " + themes[id]}
            >
              <Card id={id} />
            </button>
          ))}
          <svg className="stars" viewBox="0 0 70 70" fill="currentColor">
            <path d="M31 5Q32 34 52 36Q33 37 31 68Q28 38 9 36Q29 34 31 5M57 0Q58 15 68 16Q58 17 57 32Q55 17 46 16Q56 15 57 0M7 8L9 15L15 17L9 19L7 25L5 19L0 17L5 15Z" />
          </svg>
          <span className="scribble">
            Tap to open{" "}
            <svg width="64" height="38" viewBox="0 0 64 38">
              <path
                d="M2 28Q49 40 58 5L46 12M58 5L60 19"
                stroke="currentColor"
                strokeWidth="1.6"
                fill="none"
              />
            </svg>
          </span>
        </div>
      </div>
      <section id="templates">
        <div className="wrap">
          <div className="section-title">
            <h2>Explore templates</h2>
            <span>
              {themes.length} designs <ArrowDown size={16} />
            </span>
          </div>
          <div className="filters">
            {filters.map((f) => (
              <button
                key={f}
                aria-pressed={filter === f}
                onClick={() => select(f)}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="gallery">
            {[0, 1, 2, 4, 5, 3, 6, 7, 8, 9, 10, 11]
              .filter(
                (id) =>
                  filter === filters[0] ||
                  occasions[id] === filter ||
                  (filter === "More" && !filters.includes(occasions[id])),
              )
              .map((id) => (
                <article key={id}>
                  <button className="design" onClick={() => create(id)}>
                    <Card id={id} />
                    <span>
                      Use template <ArrowUpRight size={17} />
                    </span>
                  </button>
                  <div>
                    <div>
                      <h3>{themes[id]}</h3>
                      {occasions[id]}
                    </div>
                    <button
                      onClick={() => show(sample(id))}
                      aria-label={"Play " + themes[id]}
                    >
                      <Play size={17} />
                    </button>
                  </div>
                </article>
              ))}
          </div>
          <footer>
            InviteCraft{" "}
            <button onClick={() => explain(true)}>How it works</button>
            <a href="#">Back to top ↑</a>
          </footer>
        </div>
      </section>
    </main>
  );
}
