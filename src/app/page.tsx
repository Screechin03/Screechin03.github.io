import Cursor from "@/components/Cursor";
import Effects from "@/components/Effects";
import Loader from "@/components/Loader";
import Cursus from "@/components/Cursus";
import { About, Contact, Footer, Hero, Marquees, Nav, Skills, Work } from "@/components/sections";

export default function Home() {
  return (
    <>
      <Loader />
      <div className="grain" aria-hidden="true" />
      <Cursor />
      <div className="progress" id="progress" aria-hidden="true" />
      <Effects />

      <Nav />
      <main id="top">
        <Hero />
        <Marquees />
        <About />
        <div className="meander" aria-hidden="true" />
        <Cursus />
        <Skills />
        <Work />
        <div className="meander" aria-hidden="true" />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
