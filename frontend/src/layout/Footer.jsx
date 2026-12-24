import { Link } from "react-router-dom";
import { ArrowUp, Check, Compass, MapPin } from "lucide-react";

const FOOTER_COLUMNS = [
  {
    title: "Explore",
    links: [
      { label: "Home", to: "/" },
      { label: "Destinations", to: "/explore" },
      { label: "Trip Planner", to: "/dashboard/planner" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Dashboard", to: "/dashboard" },
      { label: "Sign In", to: "/login" },
      { label: "Create Account", to: "/signup" },
    ],
  },
];

const HIGHLIGHTS = ["Cosine Similarity", "Least Misery", "Curated Nepal"];

export const Footer = () => {
  return (
    <footer
      className="mt-16 border-t transition-colors duration-300"
      style={{
        backgroundColor: "var(--theme-surface-solid)",
        borderColor: "var(--theme-border-subtle)",
        color: "var(--theme-text-muted)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand & Summary */}
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div
                className="h-10 w-10 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 shadow-md"
                style={{
                  backgroundColor: "var(--theme-primary)",
                  color: "var(--theme-primary-text)",
                }}
              >
                <Compass className="h-5 w-5 stroke-[2.5]" />
              </div>
              <div>
                <span
                  className="text-lg font-extrabold tracking-tight"
                  style={{ color: "var(--theme-text-main)" }}
                >
                  Wander<span style={{ color: "var(--theme-primary)" }}>AI</span>
                </span>
                <span className="text-[10px] block font-bold -mt-1 tracking-widest uppercase opacity-75">
                  Trip Planner
                </span>
              </div>
            </Link>

            <p className="text-xs leading-relaxed max-w-sm">
              Collaborative group trip planning and destination recommendations
              across Nepal — balancing every traveler&apos;s budget, pace, and
              interests fairly.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {HIGHLIGHTS.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full border"
                  style={{
                    backgroundColor: "var(--theme-elevated)",
                    borderColor: "var(--theme-border-subtle)",
                    color: "var(--theme-text-main)",
                  }}
                >
                  <Check
                    className="h-3 w-3"
                    style={{ color: "var(--theme-primary)" }}
                  />
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Navigation Columns + Project Info */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title} className="space-y-3">
                <h3
                  className="text-xs font-extrabold uppercase tracking-wider"
                  style={{ color: "var(--theme-text-main)" }}
                >
                  {col.title}
                </h3>
                <ul className="space-y-2.5 text-xs font-semibold">
                  {col.links.map((link) => (
                    <li key={link.to}>
                      <Link
                        to={link.to}
                        className="transition-opacity hover:opacity-100 opacity-80 hover:underline"
                        style={{ color: "var(--theme-text-muted)" }}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="col-span-2 sm:col-span-1 space-y-3">
              <h3
                className="text-xs font-extrabold uppercase tracking-wider"
                style={{ color: "var(--theme-text-main)" }}
              >
                Project
              </h3>
              <div className="space-y-2 text-xs">
                <p className="font-semibold" style={{ color: "var(--theme-text-main)" }}>
                  8th Semester Project
                </p>
                <p className="leading-relaxed">
                  Trip Planning &amp; Group Recommendation System
                </p>
                <p className="inline-flex items-center gap-1 font-semibold">
                  <MapPin
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: "var(--theme-primary)" }}
                  />
                  Nepal Destinations
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          className="pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs"
          style={{ borderColor: "var(--theme-border-subtle)" }}
        >
          <p className="font-medium">
            © {new Date().getFullYear()}{" "}
            <span className="font-bold" style={{ color: "var(--theme-text-main)" }}>
              WanderAI
            </span>
            . Built with React, Express &amp; Prisma.
          </p>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold transition-all hover:opacity-85 cursor-pointer"
            style={{
              backgroundColor: "var(--theme-elevated)",
              borderColor: "var(--theme-border-subtle)",
              color: "var(--theme-text-main)",
            }}
          >
            Back to top
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
