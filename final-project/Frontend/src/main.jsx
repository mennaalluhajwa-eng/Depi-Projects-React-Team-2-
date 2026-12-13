import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { PreferencesProvider } from "./contexts/PreferencesContext";
import { AuthProvider } from "./contexts/AuthContext";
import { DocumentsProvider } from "./contexts/DocumentsContext";
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/tokens.css";
import "./styles/bootstrap-theme.css";
import "./styles/base.css";
import "./styles/components.css";
import "./styles/layout.css";
import "./styles/reader.css";
import "./styles/pages.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <PreferencesProvider>
          <DocumentsProvider>
            <App />
          </DocumentsProvider>
        </PreferencesProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
