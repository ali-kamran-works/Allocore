import React from "react";

interface RatingStarsProps {
  value: number | null | undefined;
  max?: number;
}

const RatingStars: React.FC<RatingStarsProps> = ({ value, max = 5 }) => {
  if (value == null || Number.isNaN(value)) {
    return <span className="rating-none">No rating yet</span>;
  }

  const rounded = Math.round(value);
  const stars = [];

  for (let i = 1; i <= max; i += 1) {
    stars.push(
      <span
        key={i}
        className={i <= rounded ? "rating-star rating-star--filled" : "rating-star"}
        aria-hidden="true"
      >
        ★
      </span>
    );
  }

  return (
    <span className="rating-stars" aria-label={`Rating: ${rounded} out of ${max}`}>
      {stars}
      <span className="rating-value">{rounded.toFixed(1)}</span>
    </span>
  );
};

export default RatingStars;
