import { Route, Routes } from "react-router-dom";
import { SmoothScrollProvider } from "./lib/smoothScroll";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./components/Home";
import Resume from "./components/Resume";

export default function App() {
  return (
    <SmoothScrollProvider>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/resume" element={<Resume />} />
      </Routes>
      <Footer />
    </SmoothScrollProvider>
  );
}
