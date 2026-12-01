import { useEffect, useState } from "react";
import { EtatRequete } from "../components/EtatRequete";
import { API_URL } from "../constants.js";

export default function Auteurs() {
  const [auteurs, setAuteurs] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function chargerAuteurs() {
      setChargement(true);
      setErreur(null);

      try {
        const res = await fetch(`${API_URL}/users`, { signal: controller.signal });
        if (!res.ok) {
          throw new Error(`Impossible de charger les auteurs (HTTP ${res.status})`);
        }
        const data = await res.json();
        setAuteurs(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setErreur(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setChargement(false);
        }
      }
    }

    chargerAuteurs();
    return () => controller.abort();
  }, []);

  return (
    <section>
      <h1>Auteurs</h1>
      <EtatRequete
        chargement={chargement}
        erreur={erreur}
        messageChargement="Chargement des auteurs..."
      >
        {auteurs.length === 0 ? (
          <p>Aucun auteur trouvé.</p>
        ) : (
          <ul className="liste-auteurs">
            {auteurs.map((auteur) => (
              <li key={auteur.id} className="carte carte-auteur">
                <strong>{auteur.name}</strong>
                {auteur.email && <p>{auteur.email}</p>}
              </li>
            ))}
          </ul>
        )}
      </EtatRequete>
    </section>
  );
}

export function Auteur({ auteurId }) {
  const [auteur, setAuteur] = useState(null);
  const [articles, setArticles] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    if (auteurId == null) {
      setChargement(false);
      return;
    }

    const controller = new AbortController();

    async function chargerFicheAuteur() {
      setChargement(true);
      setErreur(null);

      try {
        const [resAuteur, resArticles] = await Promise.all([
          fetch(`${API_URL}/users/${auteurId}`, { signal: controller.signal }),
          fetch(`${API_URL}/posts?userId=${auteurId}`, {
            signal: controller.signal,
          }),
        ]);

        if (!resAuteur.ok) {
          throw new Error(`Auteur introuvable (HTTP ${resAuteur.status})`);
        }
        if (!resArticles.ok) {
          throw new Error(
            `Articles de l'auteur indisponibles (HTTP ${resArticles.status})`
          );
        }

        const [dataAuteur, dataArticles] = await Promise.all([
          resAuteur.json(),
          resArticles.json(),
        ]);

        setAuteur(dataAuteur);
        setArticles(dataArticles);
      } catch (err) {
        if (err.name !== "AbortError") {
          setErreur(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setChargement(false);
        }
      }
    }

    chargerFicheAuteur();
    return () => controller.abort();
  }, [auteurId]);

  return (
    <EtatRequete
      chargement={chargement}
      erreur={erreur}
      messageChargement="Chargement de la fiche auteur..."
    >
      {auteur && (
        <section>
          <h1>{auteur.name}</h1>
          {auteur.email && <p>{auteur.email}</p>}

          <h2>Articles publiés ({articles.length})</h2>
          {articles.length === 0 ? (
            <p>Cet auteur n'a pas encore publié d'article.</p>
          ) : (
            <ul className="liste-articles">
              {articles.map((article) => (
                <li key={article.id} className="carte">
                  <h3>{article.title}</h3>
                  <p>{article.body}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </EtatRequete>
  );
}

// Essai provisoire avant branchement du routeur :
export function TestAuteurProvisoire() {
  const [auteurId, setAuteurId] = useState(1);

  return (
    <div>
      <div className="barre-test">
        <span>ID auteur courant : {auteurId}</span>
        <button
          type="button"
          onClick={() => setAuteurId((prev) => (prev >= 3 ? 1 : prev + 1))}
        >
          Changer d'auteur
        </button>
      </div>
      <Auteur auteurId={auteurId} />
    </div>
  );
}