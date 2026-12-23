import { Route, Routes } from "react-router-dom";
import { SmoothScrollProvider } from "./lib/smoothScroll";
import Header from "./components/Header";
import ContactButton from "./components/ContactButton";
import Footer from "./components/Footer";
import Home from "./components/Home";
import MusicButton from "./components/MusicButton";
import Resume from "./components/Resume";

export default function App() {
  return (
    <SmoothScrollProvider>
      <Header />
      <MusicButton />
      <ContactButton />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/resume" element={<Resume />} />
      </Routes>
      <Footer />
    </SmoothScrollProvider>
  );
}
