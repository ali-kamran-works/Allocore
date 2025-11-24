import React, {
  FormEvent,
  useEffect,
  useRef,
  useState
} from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Drink,
  Review,
  Picture,
  fetchDrinkById,
  fetchReviews,
  createReview,
  fetchPictures,
  uploadPicture,
  buildPictureUrl
} from "../api";
import RatingStars from "../components/RatingStars";

const REVIEWS_PAGE_LENGTH = 10;

const DrinkDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const drinkId = Number(id);

  const [drink, setDrink] = useState<Drink | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsTotal, setReviewsTotal] = useState(0);
  const [pictures, setPictures] = useState<Picture[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [reviewPictures, setReviewPictures] = useState<
    Record<number, Picture | undefined>
  >({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [isUploadingPicture, setIsUploadingPicture] = useState(false);

  useEffect(() => {
    if (!Number.isFinite(drinkId)) {
      setErrorMessage("Invalid drink id.");
      setIsLoading(false);
      return;
    }

    const load = async () => {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const [drinkData, reviewsData, picturesData] = await Promise.all([
          fetchDrinkById(drinkId),
          fetchReviews(drinkId, 0, REVIEWS_PAGE_LENGTH),
          fetchPictures(drinkId)
        ]);

        setDrink(drinkData);
        setReviews(reviewsData.items);
        setReviewsTotal(reviewsData.total);
        setPictures(picturesData);
      } catch (error) {
        console.error(error);
        setErrorMessage("Failed to load drink details.");
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [drinkId]);

  const handleReviewSubmit = async (
    payload: {
      user_name: string;
      description: string;
      rating: number;
    },
    pictureFile: File | null
  ) => {
    if (!drink) {
      return;
    }

    setIsSubmittingReview(true);
    setIsUploadingPicture(Boolean(pictureFile));
    setErrorMessage(null);

    try {
      const createdReview = await createReview(drink.id, payload);

      if (pictureFile) {
        const uploadedPicture = await uploadPicture(drink.id, pictureFile);
        setReviewPictures((current) => ({
          ...current,
          [createdReview.id]: uploadedPicture
        }));
      }

      const [drinkData, reviewsData, picturesData] = await Promise.all([
        fetchDrinkById(drink.id),
        fetchReviews(drink.id, 0, REVIEWS_PAGE_LENGTH),
        fetchPictures(drink.id)
      ]);

      setDrink(drinkData);
      setReviews(reviewsData.items);
      setReviewsTotal(reviewsData.total);
      setPictures(picturesData);
    } catch (error) {
      console.error(error);
      setErrorMessage("Failed to add review. Please try again.");
    } finally {
      setIsSubmittingReview(false);
      setIsUploadingPicture(false);
    }
  };

  if (isLoading) {
    return (
      <div className="page page--drink-detail">
        <div className="status-message">Loading drink...</div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="page page--drink-detail">
        <div className="status-message status-message--error">
          {errorMessage}
        </div>
        <button
          type="button"
          className="text-button"
          onClick={() => navigate(-1)}
        >
          ← Back
        </button>
      </div>
    );
  }

  if (!drink) {
    return (
      <div className="page page--drink-detail">
        <div className="status-message">Drink not found.</div>
        <button
          type="button"
          className="text-button"
          onClick={() => navigate(-1)}
        >
          ← Back
        </button>
      </div>
    );
  }

  return (
    <div className="page page--drink-detail">
      <div className="page-header">
        <div>
          <h1 className="page-title">{drink.name}</h1>
          <p className="page-subtitle">{drink.description}</p>
          <div className="drink-detail-meta">
            <RatingStars value={drink.reviewAverageRating} />
            <span className="drink-card-meta">
              {drink.reviewCount ?? 0} reviews
            </span>
          </div>
        </div>
        <button
          type="button"
          className="text-button"
          onClick={() => navigate(-1)}
        >
          ← Back
        </button>
      </div>

      <div className="page-drink-layout">
        <section className="section">
          <h2 className="section-title">Pictures</h2>
          <PictureGallery pictures={pictures} />
        </section>

        <section className="section section--reviews">
          <h2 className="section-title">Reviews</h2>
          <ReviewList
            reviews={reviews}
            total={reviewsTotal}
            reviewPictures={reviewPictures}
          />
          <ReviewForm
            onSubmit={handleReviewSubmit}
            isSubmitting={isSubmittingReview}
            isUploadingPicture={isUploadingPicture}
          />
        </section>
      </div>
    </div>
  );
};

interface PictureGalleryProps {
  pictures: Picture[];
}

const PictureGallery: React.FC<PictureGalleryProps> = ({ pictures }) => {
  if (pictures.length === 0) {
    return (
      <p className="status-message">
        No pictures yet. Be the first to add one!
      </p>
    );
  }

  return (
    <div className="picture-gallery">
      <div className="picture-grid">
        {pictures.map((picture) => (
          <figure key={picture.id} className="picture-item">
            <img
              src={buildPictureUrl(picture)}
              alt={picture.name}
              className="picture-image"
              loading="lazy"
            />
            <figcaption className="picture-caption">
              {picture.name}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
};

interface ReviewListProps {
  reviews: Review[];
  total: number;
  reviewPictures: Record<number, Picture | undefined>;
}

const ReviewList: React.FC<ReviewListProps> = ({
  reviews,
  total,
  reviewPictures
}) => {
  if (reviews.length === 0) {
    return <p className="status-message">No reviews yet.</p>;
  }

  return (
    <>
      <ul className="review-list">
        {reviews.map((review) => {
          const picture = reviewPictures[review.id];

          return (
            <li key={review.id} className="review-item">
              <div className="review-header">
                <span className="review-user">{review.user_name}</span>
                <RatingStars value={review.rating} />
              </div>
              <p className="review-body">{review.description}</p>
              {picture && (
                <div className="review-picture">
                  <img
                    src={buildPictureUrl(picture)}
                    alt={picture.name}
                    className="review-picture-image"
                    loading="lazy"
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <p className="page-meta">
        Showing {reviews.length} of {total} reviews
      </p>
    </>
  );
};

interface ReviewFormProps {
  onSubmit: (
    payload: {
      user_name: string;
      description: string;
      rating: number;
    },
    pictureFile: File | null
  ) => void;
  isSubmitting: boolean;
  isUploadingPicture: boolean;
}

const ReviewForm: React.FC<ReviewFormProps> = ({
  onSubmit,
  isSubmitting,
  isUploadingPicture
}) => {
  const [userName, setUserName] = useState("");
  const [description, setDescription] = useState("");
  const [rating, setRating] = useState<number | "">("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isBusy = isSubmitting || isUploadingPicture;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!userName.trim() || !description.trim() || rating === "") {
      setError("Please fill in your name, rating and review.");
      return;
    }

    const numericRating = Number(rating);
    if (numericRating < 1 || numericRating > 5) {
      setError("Rating must be between 1 and 5.");
      return;
    }

    onSubmit(
      {
        user_name: userName.trim(),
        description: description.trim(),
        rating: numericRating
      },
      file
    );

    setUserName("");
    setDescription("");
    setRating("");
    setFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <form className="form review-form" onSubmit={handleSubmit}>
      <h3 className="form-title">Add a review</h3>

      <div className="form-row">
        <label htmlFor="review-name" className="form-label">
          Your name
        </label>
        <input
          id="review-name"
          className="form-input"
          value={userName}
          onChange={(event) => setUserName(event.target.value)}
          placeholder="Jane Doe"
          disabled={isBusy}
        />
      </div>

      <div className="form-row">
        <label htmlFor="review-rating" className="form-label">
          Rating
        </label>
        <select
          id="review-rating"
          className="form-input"
          value={rating}
          onChange={(event) =>
            setRating(
              event.target.value === ""
                ? ""
                : Number(event.target.value)
            )
          }
          disabled={isBusy}
        >
          <option value="">Select rating</option>
          <option value={5}>5 – Amazing</option>
          <option value={4}>4 – Great</option>
          <option value={3}>3 – Good</option>
          <option value={2}>2 – Okay</option>
          <option value={1}>1 – Poor</option>
        </select>
      </div>

      <div className="form-row">
        <label htmlFor="review-text" className="form-label">
          Review
        </label>
        <textarea
          id="review-text"
          className="form-input form-textarea"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Share your thoughts on this root beer..."
          disabled={isBusy}
        />
      </div>

      <div className="form-row">
        <label htmlFor="review-image" className="form-label">
          Add a photo (optional)
        </label>
        <input
          id="review-image"
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="form-input"
          onChange={(event) =>
            setFile(
              event.target.files && event.target.files[0]
                ? event.target.files[0]
                : null
            )
          }
          disabled={isBusy}
        />
      </div>

      {error && (
        <div className="status-message status-message--error">
          {error}
        </div>
      )}

      <button
        type="submit"
        className="primary-button"
        disabled={isBusy}
      >
        {isBusy ? "Submitting..." : "Submit review"}
      </button>
    </form>
  );
};

export default DrinkDetailPage;
