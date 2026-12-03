import type { Metadata } from "next";
import ContentPage from "@/components/ContentPage";
import JsonLd from "@/components/JsonLd";
import { CONTACT_EMAIL, GTM_ID, LEGAL_ENTITY, PRIVACY_EFFECTIVE } from "@/lib/site";
import { pageGraph, pageMetadata } from "@/lib/seo";

const TITLE = "Privacy Policy | Rastro";
const DESCRIPTION =
  "Rastro collects no data. Your injectable inventory stays on your iPhone, with no account, no server, and no analytics in the app. Read the full policy.";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/privacy/" });

/**
 * The App Store "Privacy Policy URL". Every statement describes real behavior:
 * the app makes no network calls and stores nothing off-device (rastro repo),
 * and the website section follows what layout.tsx actually loads. Change this
 * page, and bump PRIVACY_EFFECTIVE, in the same commit as any change to either.
 */
export default function PrivacyPage() {
  return (
    <>
    <JsonLd data={pageGraph({ title: TITLE, description: DESCRIPTION, path: "/privacy/" })} />
    <ContentPage
      title="Privacy"
      lede={`Effective ${PRIVACY_EFFECTIVE}. Rastro is made by ${LEGAL_ENTITY}.`}
    >
      <section>
        <h2>The Rastro app</h2>
        <p>
          Rastro doesn&apos;t collect any data. It has no accounts, no server, and no analytics
          or tracking. Your inventory is stored on your device, and included in your
          device&apos;s own backups like any other app&apos;s data. The app doesn&apos;t need an
          internet connection to work.
        </p>
        <ul>
          <li>
            <strong>Camera.</strong> Rastro uses the camera only to read barcodes on product
            packaging. It doesn&apos;t save or send camera images.
          </li>
          <li>
            <strong>Patient information.</strong> Rastro has no fields for patient names, dates
            of birth, appointments, treatments, or photos. It records what happened to your
            inventory, not who received it.
          </li>
          <li>
            <strong>Exports.</strong> A CSV export is created only when you ask for one, and goes
            only where you choose to send it.
          </li>
          <li>
            <strong>Purchases.</strong> Rastro has no in-app purchases. Everything in the app is
            free.
          </li>
          <li>
            <strong>Deleting your data.</strong> Deleting the app deletes its data.
          </li>
        </ul>
      </section>

      <section>
        <h2>This website</h2>
        <p>
          This site is hosted on GitHub Pages. GitHub may log visitors&apos; IP addresses for
          security, as described in GitHub&apos;s own privacy statement. Fonts load from Google
          Fonts.
        </p>
        {GTM_ID ? (
          <p id="cookies">
            We use Google Tag Manager and Google Analytics to understand how many people visit
            and which pages they read, but only if you allow it: the site asks on your first
            visit, and nothing loads and no analytics cookie is set unless you choose
            &ldquo;Allow analytics&rdquo;. One cookie remembers your answer for a year. Change it
            any time with &ldquo;Cookie settings&rdquo; at the foot of every page; declining
            deletes the analytics cookies. We don&apos;t use them for advertising.
          </p>
        ) : null}
        <p>
          If you email us, we use your message and address only to reply. We don&apos;t sell
          or share them.
        </p>
      </section>

      <section>
        <h2>Contact</h2>
        <p>
          Questions about this policy: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          If this policy changes, we&apos;ll update it here and change the date above.
        </p>
      </section>
    </ContentPage>
    </>
  );
}
