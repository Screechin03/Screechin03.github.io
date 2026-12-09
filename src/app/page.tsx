import Cursor from "@/components/Cursor";
import Effects from "@/components/Effects";
import Loader from "@/components/Loader";
import Backdrop from "@/components/Backdrop";
import Aqueduct from "@/components/Aqueduct";
import Sundial from "@/components/Sundial";
import Cursus from "@/components/Cursus";
import { About, Contact, Footer, Hero, Marquees, Nav, Skills, Work } from "@/components/sections";

export default function Home() {
  return (
    <>
      <Loader />
      <Backdrop />
      <div className="grain" aria-hidden="true" />
      <Cursor />
      <div className="progress" id="progress" aria-hidden="true" />
      <Effects />

      <Nav />
      <Sundial />
      <main id="top">
        <Aqueduct />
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
