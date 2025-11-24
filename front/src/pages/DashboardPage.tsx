import React, {
  FormEvent,
  useEffect,
  useState
} from "react";
import { Link } from "react-router-dom";
import {
  Drink,
  Paginated,
  fetchDrinks,
  buildPictureUrl
} from "../api";
import RatingStars from "../components/RatingStars";

const PAGE_LENGTH = 12;

type SortField = "createdAt" | "reviewAverageRating" | "name";
const SORT_FIELD_TO_API: Record<SortField, string> = {
  createdAt: "createdAt",
  reviewAverageRating: "reviewAverageRating",
  name: "name"
};

const DashboardPage: React.FC = () => {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortField>("createdAt");
  const [minRating, setMinRating] = useState<number | "">("");
  const [drinks, setDrinks] = useState<Drink[]>([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);

  const totalPages = total > 0 ? Math.ceil(total / PAGE_LENGTH) : 1;

  const loadDrinks = async (
    pageIndex: number,
    options?: {
      name?: string;
      sortBy?: SortField;
      minRating?: number | "";
    }
  ) => {
    setIsLoading(true);
    setErrorMessage(null);

    const nameToUse = options?.name ?? search;
    const sortToUse = options?.sortBy ?? sortBy;
    const minRatingToUse = options?.minRating ?? minRating;
    const isRatingSort = sortToUse === "reviewAverageRating";
    const isNameSort = sortToUse === "name";

    try {
      const data: Paginated<Drink> = await fetchDrinks({
        offset: pageIndex * PAGE_LENGTH,
        length: PAGE_LENGTH,
        name:
          nameToUse && nameToUse.trim().length > 0
            ? nameToUse.trim()
            : undefined,
        sort: isRatingSort ? undefined : sortToUse,
        desc: !isNameSort && !isRatingSort ? true : undefined,
        minRating:
          typeof minRatingToUse === "number" ? minRatingToUse : undefined
      });

      let items = data.items;
      if (isRatingSort) {
        items = [...items].sort((a, b) => {
          const aRating = a.reviewAverageRating ?? 0;
          const bRating = b.reviewAverageRating ?? 0;
          return bRating - aRating; 
        });
      }
      setDrinks(data.items);
      setTotal(data.total);
      setCurrentPage(pageIndex);
    } catch (error) {
      console.error(error);
      setErrorMessage("Failed to load root beers. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadDrinks(0, { sortBy: "createdAt" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void loadDrinks(0, { name: search, sortBy, minRating });
  };

  const handleClearSearch = () => {
    if (!search) {
      return;
    }

    setSearch("");
    void loadDrinks(0, {
      name: "",
      sortBy,
      minRating
    });
  };

  const handleSortChange = (value: SortField) => {
    setSortBy(value);
    void loadDrinks(0, { name: search, sortBy: value, minRating });
  };

  const handleMinRatingChange = (value: number | "") => {
    setMinRating(value);
    void loadDrinks(0, { name: search, sortBy, minRating: value });
  };

  const handleResetFilters = () => {
    const defaultSort: SortField = "createdAt";
    const defaultMinRating: number | "" = "";

    setSearch("");
    setSortBy(defaultSort);
    setMinRating(defaultMinRating);

    void loadDrinks(0, {
      sortBy: defaultSort,
      minRating: defaultMinRating
    });
  };

  const toggleFilterPanel = () => {
    setIsFilterPanelOpen((current) => !current);
  };

  const closeFilterPanel = () => {
    setIsFilterPanelOpen(false);
  };

  const goToPage = (pageIndex: number) => {
    if (pageIndex < 0 || pageIndex > totalPages - 1) {
      return;
    }

    void loadDrinks(pageIndex, { name: search, sortBy, minRating });
  };

  const renderDrinkCard = (drink: Drink) => {
    const image =
      drink.Pictures && drink.Pictures.length > 0
        ? drink.Pictures[0]
        : null;

    return (
      <article key={drink.id} className="card drink-card">
        <Link to={`/drinks/${drink.id}`} className="drink-card-link">
          {image && (
            <div className="drink-card-image-wrapper">
              <img
                src={buildPictureUrl(image)}
                alt={image.name}
                className="drink-card-image"
                loading="lazy"
              />
            </div>
          )}
          <div className="drink-card-body">
            <h2 className="drink-card-title">{drink.name}</h2>
            <p className="drink-card-description">{drink.description}</p>
            <div className="drink-card-meta-row">
              <RatingStars value={drink.reviewAverageRating} />
              <span className="drink-card-meta">
                {drink.reviewCount ?? 0} reviews
              </span>
            </div>
          </div>
        </Link>
      </article>
    );
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Root Beer Dashboard</h1>
          <p className="page-subtitle">
            Browse recently added root beers, see their ratings, and jump into
            details.
          </p>
        </div>
        <Link to="/drinks/new" className="primary-button">
          + Add Root Beer
        </Link>
      </div>

      <div className="filters-toggle-bar">
        <button
          type="button"
          className="search-filter-toggle"
          onClick={toggleFilterPanel}
          aria-label="Open filters"
          aria-haspopup="dialog"
          aria-expanded={isFilterPanelOpen}
          aria-controls="dashboard-filters-panel"
        >
          <svg
            className="search-filter-toggle-icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              d="M4 7h16v2H4zm3 6h10v2H7zm4 6h2v2h-2z"
              fill="currentColor"
            />
          </svg>
          <span className="search-filter-toggle-label">Filters</span>
        </button>
      </div>

      <form className="search-bar" onSubmit={handleSearchSubmit}>
        <label htmlFor="search-input" className="search-label">
          Search by name
        </label>
        <div className="search-input-wrapper">
          <input
            id="search-input"
            className="search-input"
            placeholder="e.g. Frosty Mug, Vintage Vanilla..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <button type="submit" className="secondary-button">
            Search
          </button>
          {search && (
            <button
              type="button"
              className="text-button search-clear-button"
              onClick={handleClearSearch}
            >
              Clear
            </button>
          )}
        </div>
      </form>

      {isFilterPanelOpen && (
        <div
          className="filters-panel-overlay"
          onClick={closeFilterPanel}
          role="presentation"
        >
          <div
            id="dashboard-filters-panel"
            className="filters-panel"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="filters-panel-header">
              <h2 className="filters-panel-title">Filters</h2>
              <button
                type="button"
                className="text-button"
                onClick={closeFilterPanel}
              >
                Close
              </button>
            </div>

            <div className="filters-panel-body">
              <div className="search-filter">
                <label
                  htmlFor="sort-select"
                  className="search-filter-label"
                >
                  Sort by
                </label>
                <select
                  id="sort-select"
                  className="search-filter-select"
                  value={sortBy}
                  onChange={(event) =>
                    handleSortChange(event.target.value as SortField)
                  }
                >
                  <option value="createdAt">Recently added</option>
                  <option value="reviewAverageRating">Highest rated</option>
                  <option value="name">Name A–Z</option>
                </select>
              </div>

              <div className="search-filter">
                <label
                  htmlFor="min-rating-select"
                  className="search-filter-label"
                >
                  Min rating
                </label>
                <select
                  id="min-rating-select"
                  className="search-filter-select"
                  value={minRating === "" ? "" : String(minRating)}
                  onChange={(event) =>
                    handleMinRatingChange(
                      event.target.value === ""
                        ? ""
                        : Number(event.target.value)
                    )
                  }
                >
                  <option value="">Any</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                  <option value="5">5 only</option>
                </select>
              </div>
            </div>

            <div className="filters-panel-footer">
              <button
                type="button"
                className="secondary-button"
                onClick={handleResetFilters}
              >
                Reset filters
              </button>
            </div>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="status-message status-message--error">
          {errorMessage}
        </div>
      )}

      {isLoading && !errorMessage && (
        <div className="status-message">Loading root beers...</div>
      )}

      {!isLoading && !errorMessage && (
        <>
          {drinks.length === 0 ? (
            <p className="status-message">No root beers found.</p>
          ) : (
            <section className="grid">
              {drinks.map((drink) => renderDrinkCard(drink))}
            </section>
          )}

          <footer className="page-footer">
            <p className="page-meta">
              Showing {drinks.length} of {total} total root beers.
            </p>

            {drinks.length > 0 && totalPages > 1 && (
              <div className="pagination">
                <button
                  type="button"
                  className="secondary-button pagination-button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 0}
                >
                  Previous
                </button>
                <span className="pagination-info">
                  Page {currentPage + 1} of {totalPages}
                </span>
                <button
                  type="button"
                  className="secondary-button pagination-button"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage >= totalPages - 1}
                >
                  Next
                </button>
              </div>
            )}
          </footer>
        </>
      )}

    </div>
  );
};

export default DashboardPage;
