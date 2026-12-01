import Link from "next/link";
import Head from "next/head";

export default function Home() {
  return <>
    <Head>
      <title>John Online Services and Applications</title>
      <meta name="description" content="Website development, digital services, and online application support across Tanzania from John Online Services and Applications." />
      <meta property="og:title" content="John Online Services and Applications" />
      <meta property="og:description" content="Website development, digital services, and online application support across Tanzania." />
      <meta property="og:type" content="website" />
    </Head>
    <a href="#main-content" className="skip-link">Skip to main content</a>
    <style jsx global>{`
      .skip-link { position: fixed; top: .75rem; left: .75rem; transform: translateY(-200%); z-index: 1000; background: #fff; color: #111; padding: .75rem 1rem; border-radius: .5rem; }
      .skip-link:focus { transform: translateY(0); outline: 3px solid #1d4ed8; outline-offset: 2px; }
    `}</style>
    <main id="main-content" tabIndex={-1}><h1>John Online Services and Applications</h1><p>Website development and online application services across Tanzania.</p><nav aria-label="Site navigation"><Link href="/services">Explore our services</Link></nav></main>
    <footer>Developed by John Charles Sarwi · <a href="https://wa.me/255698170989">Contact the developer on WhatsApp</a></footer>
  </>;
}
