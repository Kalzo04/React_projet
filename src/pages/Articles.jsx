// TODO(P402) : Étape 4 puis 5.
// Liste des articles chargés depuis l'API, avec recherche.
import { useEffect, useState } from "react";
import { useOutletContext } from "react-router";
import ArticleCard from "../components/ArticleCard.jsx";
import { EtatRequete } from "../components/EtatRequete.jsx";
import { API_URL } from "../constants.js";

export default function Articles() {
  const { favoris, onBasculFavori } = useOutletContext();
  const [articles, setArticles] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);
  const [recherche, setRecherche] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function chargerArticles() {
      setChargement(true);
      setErreur(null);

      try {
        const res = await fetch(`${API_URL}/posts`, { signal: controller.signal });
        if (!res.ok) {
          throw new Error(`Impossible de charger les articles (HTTP ${res.status})`);
        }
        const data = await res.json();
        setArticles(data);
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

    chargerArticles();
    return () => controller.abort();
  }, []);

  const terme = recherche.trim().toLowerCase();
  const articlesFiltres = terme
    ? articles.filter(
        (article) =>
          (article.title ?? article.titre ?? "").toLowerCase().includes(terme) ||
          (article.body ?? article.contenu ?? article.extrait ?? "")
            .toLowerCase()
            .includes(terme) ||
          String(article.id) === terme
      )
    : articles;

  return (
    <section>
      <h1>Articles</h1>

      <form onSubmit={(e) => e.preventDefault()} className="barre-recherche">
        <label htmlFor="recherche-liste-articles" className="sr-only">
          Rechercher un article
        </label>
        <input
          id="recherche-liste-articles"
          type="search"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="Rechercher un article par mot-clé, titre ou n°..."
        />
        {recherche && (
          <button type="button" onClick={() => setRecherche("")}>
            Effacer
          </button>
        )}
      </form>

      <EtatRequete chargement={chargement} erreur={erreur}>
        {articlesFiltres.length === 0 ? (
          <p>
            {terme
              ? `Aucun article trouvé pour « ${recherche} ».`
              : "Aucun article disponible."}
          </p>
        ) : (
          <div className="liste-articles">
            {articlesFiltres.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                estFavori={favoris.includes(article.id)}
                onBasculFavori={onBasculFavori}
              />
            ))}
          </div>
        )}
      </EtatRequete>
    </section>
  );
}