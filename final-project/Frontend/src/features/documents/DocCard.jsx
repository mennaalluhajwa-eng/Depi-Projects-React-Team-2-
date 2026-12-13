import { Link } from "react-router-dom";
import { FileText, Globe, FileType2 } from "lucide-react";
import { timeAgo } from "../../services/text";

const ICONS = { pdf: FileText, txt: FileType2, web: Globe };

export default function DocCard({ doc }) {
  const Icon = ICONS[doc.type] || FileText;
  return (
    <Link to={`/app/reader/${doc.id}`} className="doc-card">
      <span className="doc-card__icon" aria-hidden="true">
        <Icon size={22} />
      </span>
      <span className="doc-card__body">
        <strong dir="auto">{doc.title}</strong>
        <span className="text-body-secondary small">
          {doc.type.toUpperCase()} - {doc.pages.length} {doc.pages.length === 1 ? "page" : "pages"} - {timeAgo(doc.updated)}
        </span>
        <span className="progress" role="progressbar" aria-label="Reading progress" aria-valuenow={doc.progress} aria-valuemin={0} aria-valuemax={100}>
          <span className="progress-bar" style={{ width: `${doc.progress}%` }} />
        </span>
      </span>
    </Link>
  );
}
