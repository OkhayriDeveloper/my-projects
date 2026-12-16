
import { HashRouter, Routes, Route } from "react-router-dom";

import { PortfolioProvider } from "./context/PortfolioContext";

import MainLayout from "./layouts/MainLayout";

import Home from "./pages/Home";
import About from "./pages/About";
import Skills from "./pages/Skills";
import Projects from "./pages/Projects";
import Blog from "./pages/Blog";
import Contact from "./pages/Contact";
import Admin from "./pages/Admin";

import AdminProjects from "./pages/admin/AdminProjects";
import AdminSkills from "./pages/admin/AdminSkills";
import AdminArticles from "./pages/admin/AdminArticles";
import AdminMessages from "./pages/admin/AdminMessages";

import ProjectDetails from "./pages/ProjectDetails";
import ArticleDetails from "./pages/ArticleDetails";
import AdminProfile from "./pages/admin/AdminProfile";
import AdminAbout from "./pages/admin/AdminAbout";
import AboutDetails from "./pages/AboutDetails";
import ProtectedRoute from "./components/ProtectedRoute";

import "./App.css";

function App() {
  return (
    <PortfolioProvider>
      <HashRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/projects/:slug" element={<ProjectDetails />} />
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/about-details" element={<AboutDetails />} />
            <Route path="/skills" element={<Skills />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<ArticleDetails />} />
            <Route path="/contact" element={<Contact />} />
          </Route>

          <Route path="/admin" element={<Admin />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/admin/projects" element={<AdminProjects />} />
            <Route path="/admin/skills" element={<AdminSkills />} />
            <Route path="/admin/articles" element={<AdminArticles />} />
            <Route path="/admin/messages" element={<AdminMessages />} />
            <Route path="/admin/profile" element={<AdminProfile />} />
            <Route path="/admin/about" element={<AdminAbout />} />
          </Route>
        </Routes>
      </HashRouter>
    </PortfolioProvider>
  );
}

export default App;
