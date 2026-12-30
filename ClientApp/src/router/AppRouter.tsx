import { Routes, Route } from "react-router-dom";
import FilamentsPage from "../pages/FilamentsPage";
import MaterialsPage from "../pages/MaterialsPage";
import PrintersPage from "../pages/PrintersPage";
import ProjectsPage from "../pages/ProjectsPage";
import GlobalSettingsPage from "../pages/GlobalSettingsPage";

export default function AppRouter() {
  console.log("AppRouter loaded");
  
  return (
    <Routes>
      <Route path="/filaments" element={<FilamentsPage />} />
      <Route path="/materials" element={<MaterialsPage />} />
      <Route path="/printers" element={<PrintersPage />} />
      <Route path="/projects" element={<ProjectsPage />} />
      <Route path="/settings" element={<GlobalSettingsPage />} />
    </Routes>
  );
}
