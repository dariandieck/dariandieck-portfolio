import { BackArrow } from "../components/BackArrow";
import type { Language } from "../lib/language";
import "./Legal.css";

const TEXT = {
  en: {
    title: "imprint",
    contact: "Contact",
    email: "Email",
    responsible: "Responsible for editorial content",
    sameAddress: "address as above",
  },
  de: {
    title: "impressum",
    contact: "Kontakt",
    email: "E-Mail",
    responsible: "Redaktionell verantwortlich",
    sameAddress: "Anschrift wie oben",
  },
} satisfies Record<Language, Record<string, string>>;

type Props = { navigate: (path: string) => void; language: Language };

export function Imprint({ navigate, language }: Props) {
  const text = TEXT[language];

  return (
    <main className="legal" lang={language}>
      <BackArrow navigate={navigate} />
      <h1>{text.title}</h1>
      <div className="legal-text">
        <p>
          Darian Dieck
          <br />
          Kastanienallee 5
          <br />
          50259 Pulheim
        </p>
        <h2>{text.contact}</h2>
        <p>
          {text.email}:{" "}
          <a href="mailto:contact@dariandieck.com">contact@dariandieck.com</a>
        </p>
        <h2>{text.responsible}</h2>
        <p>Darian Dieck ({text.sameAddress})</p>
      </div>
    </main>
  );
}
