import { Link } from "react-router-dom";
import { Upload, BookOpen, Focus, Headphones, Accessibility, Sparkles, Clock } from "lucide-react";
import { Card, PageHeader } from "../components/Controls";
import DocCard from "../features/documents/DocCard";
import { useDocuments } from "../contexts/DocumentsContext";
import { useAuth } from "../contexts/AuthContext";
import { usePrefs } from "../contexts/PreferencesContext";
import { timeAgo } from "../services/text";

const TOOLS = [
  { to: "/app/reader", icon: BookOpen, name: "Smart Reader", text: "Original and text side by side" },
  { to: "/app/focus", icon: Focus, name: "Focus tools", text: "Ruler, focus line, bionic" },
  { to: "/app/audio", icon: Headphones, name: "Audio player", text: "Listen in English or Arabic" },
  { to: "/app/accessibility", icon: Accessibility, name: "Accessibility", text: "Themes, contrast, spacing" },
  { to: "/app/reader?assistant=1", icon: Sparkles, name: "Clarity AI", text: "Explain, summarize, translate" },
];

export default function Dashboard() {
  const { docs, activity } = useDocuments();
  const { user } = useAuth();
  const { t } = usePrefs();
  return (
    <>
      <PageHeader title={`${t("dash.welcome")}${user ? `, ${user.name}` : ""}`} description={t("dash.sub")}>
        <Link to="/app/upload" className="btn btn-primary">
          <Upload size={18} aria-hidden="true" /> Upload document
        </Link>
      </PageHeader>

      <section aria-labelledby="tools-h" className="block">
        <h2 id="tools-h" className="block__title">
          Reading tools
        </h2>
        <div className="tool-grid">
          {TOOLS.map((x) => (
            <Link key={x.name} to={x.to} className="tool">
              <span className="tool__icon">
                <x.icon size={22} aria-hidden="true" />
              </span>
              <strong>{x.name}</strong>
              <span className="text-body-secondary small">{x.text}</span>
            </Link>
          ))}
        </div>
      </section>

      <div className="dash-grid">
        <section aria-labelledby="recent-h">
          <h2 id="recent-h" className="block__title">
            Recent documents
          </h2>
          <div className="vstack gap-2">
            {docs.slice(0, 5).map((d) => (
              <DocCard key={d.id} doc={d} />
            ))}
          </div>
        </section>
        <div className="adv">
          <Card title="Recent activity" icon={Clock}>
            <ul className="activity">
              {activity.slice(0, 6).map((a) => (
                <li key={a.id}>
                  <span className="activity__dot" aria-hidden="true" />
                  <span>{a.text}</span>
                  <time className="text-body-secondary small">{timeAgo(a.at)}</time>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
