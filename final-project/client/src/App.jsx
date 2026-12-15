import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContextProvider } from './context/AuthContext';
import { PreferencesContextProvider } from './context/PreferencesContext';
import { DocumentContextProvider } from './context/DocumentContext';
import { LanguageContextProvider } from './context/LanguageContext';
import Splash from './pages/Splash';
import Welcome from './pages/Welcome';
import Home from './pages/Home';
import Login from './pages/Auth/Login';
import Signup from './pages/Auth/Signup';
import ReadingStudio from './pages/ReadingStudio';
import UploadWorkspace from './pages/UploadWorkspace';
import Library from './pages/Library';
import Settings from './pages/Settings';

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <LanguageContextProvider>
          <AuthContextProvider>
            <PreferencesContextProvider>
              <DocumentContextProvider>
                <Routes>
                  <Route path="/" element={<Splash />} />
                  <Route path="/welcome" element={<Welcome />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/home" element={<Home />} />
                  <Route path="/upload" element={<UploadWorkspace />} />
                  <Route path="/reading" element={<ReadingStudio />} />
                  <Route path="/library" element={<Library />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </DocumentContextProvider>
            </PreferencesContextProvider>
          </AuthContextProvider>
        </LanguageContextProvider>
      </div>
    </BrowserRouter>
  );
}

export default App;
