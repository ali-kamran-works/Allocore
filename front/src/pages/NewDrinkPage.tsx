import React, { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createDrink, Drink } from "../api";

const NewDrinkPage: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!name.trim()) {
      setErrorMessage("Name is required.");
      return;
    }

    setIsSubmitting(true);

    try {
      const drink: Drink = await createDrink({
        name: name.trim(),
        description: description.trim()
      });

      navigate(`/drinks/${drink.id}`);
    } catch (error) {
      console.error(error);
      setErrorMessage("Failed to create drink. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Add a new root beer</h1>
          <p className="page-subtitle">
            Give it a name and description so others can review it.
          </p>
        </div>
        <button
          type="button"
          className="text-button"
          onClick={() => navigate(-1)}
        >
          ← Back
        </button>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <div className="form-row">
          <label htmlFor="drink-name" className="form-label">
            Name
          </label>
          <input
            id="drink-name"
            className="form-input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Frosty Barrel Classic"
          />
        </div>

        <div className="form-row">
          <label htmlFor="drink-description" className="form-label">
            Description
          </label>
          <textarea
            id="drink-description"
            className="form-input form-textarea"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Smooth vanilla notes, rich foam, perfect over ice cream..."
          />
        </div>

        {errorMessage && (
          <div className="status-message status-message--error">
            {errorMessage}
          </div>
        )}

        <button
          type="submit"
          className="primary-button"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Saving..." : "Create root beer"}
        </button>
      </form>
    </div>
  );
};

export default NewDrinkPage;
