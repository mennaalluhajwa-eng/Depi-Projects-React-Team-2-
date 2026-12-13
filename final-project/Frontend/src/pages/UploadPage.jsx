import { PageHeader } from "../components/Controls";
import UploadZone from "../features/documents/UploadZone";

export default function UploadPage() {
  return (
    <>
      <PageHeader title="Upload a document" description="Upload a PDF or TXT file, import a web page, or paste your own text." />
      <UploadZone />
    </>
  );
}
