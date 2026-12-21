import Head from 'next/head';
import Link from 'next/link';
import { useState } from 'react';

// The Spottisphone board's page: what it is, and an email sign-up for when it goes on sale.
// When the Elecrow store listing is live, set STORE_URL and the page shows a "Buy" button above the sign-up.
const STORE_URL = '';

const REPO = 'https://github.com/spottisphone/spottisphone';
const GUIDE = `${REPO}/blob/main/docs/build-your-own-network.md`;

const CSS = `
  :root {
    --bg: #fafaf7;
    --paper: #ffffff;
    --ink: #1a1a1a;
    --ink-2: #555;
    --ink-3: #8a8a86;
    --rule: #ececea;
    --rule-2: #f3f3f1;
    --accent: oklch(0.62 0.17 262);
    --accent-soft: oklch(0.95 0.04 262);
    --red: oklch(0.62 0.20 28);
    --green: oklch(0.60 0.15 155);
    --radius: 14px;
    --shadow: 0 1px 0 rgba(0,0,0,.03), 0 10px 30px -18px rgba(0,0,0,.18);
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #0e0e0d;
      --paper: #17171a;
      --ink: #f2f2ee;
      --ink-2: #b7b7b1;
      --ink-3: #8a8a86;
      --rule: #26262a;
      --rule-2: #1e1e22;
      --accent-soft: oklch(0.30 0.06 262);
      --shadow: 0 1px 0 rgba(0,0,0,.4), 0 20px 50px -20px rgba(0,0,0,.6);
    }
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif;
    background: var(--bg);
    color: var(--ink);
    -webkit-font-smoothing: antialiased;
    line-height: 1.5;
  }
  a { color: var(--accent); }
  .page {
    max-width: 680px;
    margin: 0 auto;
    background: var(--paper);
    min-height: 100vh;
    border-left: 1px solid var(--rule);
    border-right: 1px solid var(--rule);
    padding: 28px 22px 48px;
  }
  @media (max-width: 700px) { .page { border: none; } }
  .eyebrow {
    font-size: 12.5px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase;
    color: var(--accent);
  }
  h1 { font-size: 30px; line-height: 1.15; letter-spacing: -0.02em; margin: 8px 0 12px; }
  .lede { font-size: 17px; color: var(--ink-2); margin: 0 0 20px; }
  .pill {
    display: inline-block; font-size: 13px; font-weight: 600;
    padding: 4px 10px; border-radius: 999px;
    background: var(--accent-soft); color: var(--accent);
    margin-bottom: 18px;
  }
  figure { margin: 0 0 24px; }
  figure img { width: 100%; height: auto; display: block; border-radius: var(--radius); border: 1px solid var(--rule); }
  figcaption { font-size: 13px; color: var(--ink-3); margin-top: 6px; }
  .card {
    border: 1px solid var(--rule); border-radius: var(--radius);
    padding: 18px; margin: 0 0 28px; box-shadow: var(--shadow); background: var(--paper);
  }
  .card h2 { margin-top: 0; }
  h2 { font-size: 19px; letter-spacing: -0.01em; margin: 28px 0 8px; }
  p, li { font-size: 15.5px; }
  ul { padding-left: 20px; margin: 8px 0; }
  li { margin: 4px 0; }
  form { display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap; }
  input[type="email"] {
    flex: 1 1 220px; padding: 11px 12px; border-radius: 8px;
    border: 1px solid var(--rule); background: var(--paper); color: var(--ink);
    font: inherit; font-size: 15px;
  }
  input[type="email"]:focus { outline: 2px solid var(--accent); outline-offset: -1px; border-color: transparent; }
  .hp { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }
  .btn {
    padding: 11px 16px; border-radius: 8px; border: none; cursor: pointer;
    background: var(--accent); color: white; font: inherit; font-size: 15px; font-weight: 600;
    text-decoration: none; display: inline-block;
  }
  .btn:disabled { opacity: .6; cursor: default; }
  .msg { font-size: 14px; font-weight: 500; margin: 10px 0 0; }
  .msg.ok { color: var(--green); }
  .msg.err { color: var(--red); }
  .small { font-size: 13px; color: var(--ink-3); margin: 12px 0 0; }
  footer { margin-top: 36px; padding-top: 16px; border-top: 1px solid var(--rule); font-size: 13.5px; color: var(--ink-3); }
  footer a { color: var(--ink-2); }
`;

function SignUp() {
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [state, setState] = useState({ busy: false, ok: false, error: '' });

  async function submit(e) {
    e.preventDefault();
    if (!email.trim()) return;
    setState({ busy: true, ok: false, error: '' });
    try {
      const response = await fetch('/api/spottisphone-waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, website }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        setEmail('');
        setState({ busy: false, ok: true, error: '' });
      } else {
        setState({ busy: false, ok: false, error: data.error || 'Something went wrong. Please try again.' });
      }
    } catch {
      setState({ busy: false, ok: false, error: 'Network error. Please try again.' });
    }
  }

  return (
    <>
      <form onSubmit={submit}>
        <input
          type="email"
          required
          placeholder="you@example.com"
          aria-label="Your email address"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <div className="hp" aria-hidden="true">
          <label>
            Website
            <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
        </div>
        <button className="btn" type="submit" disabled={state.busy}>
          {state.busy ? 'Adding you…' : 'Tell me when it’s on sale'}
        </button>
      </form>
      {state.ok && <p className="msg ok" role="status">✓ Thanks, you’re on the list. I’ll email you when you can buy one.</p>}
      {state.error && <p className="msg err" role="alert">✗ {state.error}</p>}
      <p className="small">
        I’ll only email you about the Spottisphone board, and you can unsubscribe from any email. Your address is
        kept by Loops, the service I send email with.
      </p>
    </>
  );
}

export default function Spottisphone() {
  const title = 'Spottisphone board — Robin Blocks';
  const description =
    'An assembled, tested board that turns an old rotary telephone into a voice-message phone for your family. Coming early 2027.';
  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="description" content={description} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.robinblocks.com/spottisphone" />
        <meta property="og:image" content="https://www.robinblocks.com/spottisphone/board-top.jpg" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <main className="page">
        <div className="eyebrow">Spottisphone</div>
        <h1>Turn an old rotary telephone into a voice-message phone for your family</h1>
        <p className="lede">
          Lift the handset and your new messages play. Dial 0 to leave one for everyone. A light glows when something
          new arrives, and the phone’s own bell rings. No screens, no apps.
        </p>

        <span className="pill">{STORE_URL ? 'On sale now' : 'Coming early 2027'}</span>

        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/spottisphone/board-top.jpg" alt="The Spottisphone carrier board, seen from above" width="1200" height="793" />
          <figcaption>The Spottisphone carrier board (rev B), 34 × 56 mm.</figcaption>
        </figure>

        <section className="card">
          {STORE_URL ? (
            <>
              <h2>Buy the board</h2>
              <p>Boards are in stock and ship worldwide.</p>
              <p>
                <a className="btn" href={STORE_URL}>
                  Buy on Elecrow
                </a>
              </p>
              <p>If it’s sold out, leave your email and I’ll tell you when there are more.</p>
            </>
          ) : (
            <>
              <h2>Get an email when it’s on sale</h2>
              <p>
                The first batch of assembled, tested boards is being arranged now. Leave your email and I’ll tell you
                as soon as you can buy one.
              </p>
            </>
          )}
          <SignUp />
        </section>

        <h2>What you get</h2>
        <ul>
          <li>
            The carrier board, assembled and tested: an ESP32-S3 Wi-Fi module, USB-C, an earpiece amplifier, a
            microphone amplifier with automatic gain, a bell driver, and connectors for the rotary dial, the
            hook switch and a light.
          </li>
          <li>A stick-on 2.4 GHz Wi-Fi antenna.</li>
          <li>Five pre-crimped leads, one for each connector.</li>
        </ul>

        <h2>Price and shipping</h2>
        <p>
          I’m aiming for under $60. Boards ship worldwide from Elecrow’s warehouse in China, with shipping added at
          checkout. Any import VAT or duties are paid on delivery.
        </p>

        <h2>What else you’ll need</h2>
        <p>This is a build-it-yourself project. As well as the board, you’ll need:</p>
        <ul>
          <li>an old rotary telephone (the board has no keypad inputs, so it won’t work with a push-button phone);</li>
          <li>a microphone insert and an RGB LED (the build guide lists the parts);</li>
          <li>a 5 V USB-C charger;</li>
          <li>some soldering, and a multimeter;</li>
          <li>
            a small Linux server and a domain name, for the relay that carries your messages. Every network is your
            own: there’s no central service.
          </li>
        </ul>
        <p>
          The <a href={GUIDE}>build guide</a> takes you through it, from the phone to the relay.
        </p>

        <h2>Free for non-commercial use</h2>
        <p>
          The firmware, the relay server and the board design are free to read, build and improve:{' '}
          <a href={REPO}>github.com/spottisphone/spottisphone</a>.
        </p>

        <footer>
          <Link href="/">Robin Blocks</Link>
        </footer>
      </main>
    </>
  );
}
