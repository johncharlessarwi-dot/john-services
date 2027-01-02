import Link from "next/link";
import Head from "next/head";

export default function Home() {
  return <>
    <Head>
      <title>John Online Services and Applications</title>
      <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 48'%3E%3Cpath d='M7 36C10 18 23 5 43 4c-1 12 5 23 13 31H7Z' fill='%23e53935'/%3E%3Cpath d='M5 34h54v8H5c-3 0-4-8 0-8Z' fill='%23fff'/%3E%3Ccircle cx='44' cy='6' r='5' fill='%23fff'/%3E%3C/svg%3E" />
      <meta name="description" content="Website development, digital services, and online application support across Tanzania from John Online Services and Applications." />
      <meta property="og:title" content="John Online Services and Applications" />
      <meta property="og:description" content="Website development, digital services, and online application support across Tanzania." />
      <meta property="og:type" content="website" />
    </Head>
    <a href="#main-content" className="skip-link">Skip to main content</a>
    <style jsx global>{`
      :root { color-scheme: light; }
      html { scroll-behavior: smooth; }
      body { margin: 0; color: #172033; background: #f7f9fc; font-family: Inter, ui-sans-serif, system-ui, sans-serif; line-height: 1.65; }
      .skip-link { position: fixed; top: .75rem; left: .75rem; transform: translateY(-200%); z-index: 1000; background: #fff; color: #111; padding: .75rem 1rem; border-radius: .5rem; box-shadow: 0 8px 30px #0f172a22; }
      .skip-link:focus { transform: translateY(0); outline: 3px solid #1d4ed8; outline-offset: 2px; }
      main#main-content { width: min(100% - 2rem, 72rem); min-height: 68vh; margin: 0 auto; padding: clamp(4rem, 10vw, 8rem) 0; display: grid; align-content: center; gap: 1.25rem; }
      main h1 { max-width: 14ch; margin: 0; color: #10264a; font-size: clamp(2.4rem, 7vw, 5rem); line-height: 1.04; letter-spacing: -.045em; }
      main p { max-width: 58ch; margin: 0; color: #52627a; font-size: clamp(1rem, 2vw, 1.2rem); }
      main nav a { display: inline-flex; min-height: 48px; align-items: center; padding: .75rem 1.25rem; border-radius: 999px; background: #174ea6; color: #fff; font-weight: 700; text-decoration: none; transition: background .2s ease, transform .2s ease; }
      main nav a:hover { background: #103b80; transform: translateY(-2px); }
      a:focus-visible { outline: 3px solid #d69e36; outline-offset: 4px; }
      footer { padding: 1.5rem 1rem; text-align: center; background: #10264a; color: #e7eef9; }
      footer a { color: #f5cb75; }
      @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } *, *::before, *::after { transition-duration: .01ms !important; animation-duration: .01ms !important; } }
    `}</style>
    <main id="main-content" tabIndex={-1}><h1>John Online Services and Applications</h1><p>Website development and online application services across Tanzania.</p><nav aria-label="Site navigation"><Link href="/services">Explore our services</Link></nav></main>
    <footer>Happy New Year 2027 · © 2027 John Online Services and Applications · Developed by John Charles Sarwi · <a href="https://wa.me/255698170989">Contact the developer on WhatsApp</a></footer>
  </>;
}
