import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import Gallery from "./pages/Gallery";
import Contact from "./pages/Contact";

const ProjectDashboard = import.meta.env.DEV
  ? lazy(() => import("./pages/ProjectDashboard"))
  : null;

function App() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/contact" element={<Contact />} />
        {ProjectDashboard && (
          <Route path="/admin" element={
            <Suspense fallback={null}><ProjectDashboard /></Suspense>
          } />
        )}
      </Routes>

      <Footer />
    </>
  );
}

export default App;
