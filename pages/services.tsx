import Head from "next/head";
import Link from "next/link";

export default function Services() {
  return (
    <>
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <style jsx global>{`
        .skip-link { position: fixed; top: .75rem; left: .75rem; transform: translateY(-200%); z-index: 1000; background: #fff; color: #111; padding: .75rem 1rem; border-radius: .5rem; }
        .skip-link:focus { transform: translateY(0); outline: 3px solid #1d4ed8; outline-offset: 2px; }
      `}</style>
      <main id="main-content" tabIndex={-1} style={{ maxWidth: "44rem", margin: "auto", padding: "1rem" }}>
      <Head>
        <title>Services | John Online Services and Applications</title>
        <meta name="description" content="Explore university application guidance, online registration support, and website development from John Online Services and Applications." />
        <meta property="og:title" content="Services | John Online Services and Applications" />
        <meta property="og:description" content="Education application guidance, online registration support, and website development." />
        <meta property="og:type" content="website" />
      </Head>
      <nav aria-label="Site navigation"><Link href="/">Home</Link> · <span aria-current="page">Services</span></nav>
      <h1>Our services</h1>
      <h2>Education applications</h2>
      <p>Get assistance with university applications and HESLB loan applications.</p>
      <h2>Online registration</h2>
      <p>Ask about support with RITA applications and preparing the documents you need.</p>
      <h2>Website development</h2>
      <p>Discuss the pages, features and contact options your business needs.</p>
      <a href="https://wa.me/255698170989">Ask about a service on WhatsApp</a>
      </main>
    </>
  );
}
