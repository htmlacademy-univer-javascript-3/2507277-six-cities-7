import { Fragment, useState } from 'react';
import { useDispatch } from 'react-redux';
import { MAX_RATING } from '../../const';
import { AppDispatch } from '../../store';
import { postReview } from '../../store/api-actions';

type CommentFormProps = {
  offerId: string;
};

const ReviewLength = {
  Min: 50,
  Max: 300,
} as const;

const RATINGS = [
  { value: MAX_RATING, title: 'perfect' },
  { value: 4, title: 'good' },
  { value: 3, title: 'not bad' },
  { value: 2, title: 'badly' },
  { value: 1, title: 'terribly' },
];

function CommentForm({ offerId }: CommentFormProps): JSX.Element {
  const dispatch = useDispatch<AppDispatch>();
  const [formData, setFormData] = useState({ rating: 0, comment: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasError, setHasError] = useState(false);
  const { rating, comment } = formData;
  const isValid = rating > 0 && comment.trim().length >= ReviewLength.Min && comment.length <= ReviewLength.Max;

  const handleFormSubmit = async () => {
    if (!isValid || isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    setHasError(false);
    try {
      await dispatch(postReview({ id: offerId, review: { rating, comment: comment.trim() } })).unwrap();
      setFormData({ rating: 0, comment: '' });
    } catch {
      setHasError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="reviews__form form" onSubmit={(event) => {
      event.preventDefault();
      void handleFormSubmit();
    }}
    >
      <label className="reviews__label form__label" htmlFor="review">Your review</label>
      <div className="reviews__rating-form form__rating">
        {RATINGS.map((item) => (
          <Fragment key={item.value}>
            <input
              className="form__rating-input visually-hidden"
              name="rating"
              value={item.value}
              id={`${item.value}-stars`}
              type="radio"
              checked={rating === item.value}
              disabled={isSubmitting}
              onChange={() => setFormData((previous) => ({ ...previous, rating: item.value }))}
            />
            <label htmlFor={`${item.value}-stars`} className="reviews__rating-label form__rating-label" title={item.title}>
              <svg className="form__star-image" width="37" height="33">
                <use xlinkHref="#icon-star"></use>
              </svg>
            </label>
          </Fragment>
        ))}
      </div>
      <textarea
        className="reviews__textarea form__textarea"
        id="review"
        name="review"
        placeholder="Tell how was your stay, what you like and what can be improved"
        value={comment}
        disabled={isSubmitting}
        onChange={(event) => {
          const { value } = event.target;
          setFormData((previous) => ({ ...previous, comment: value }));
        }}
      />
      <div className="reviews__button-wrapper">
        <p className="reviews__help">
          To submit review please make sure to set <span className="reviews__star">rating</span> and describe your stay with at least <b className="reviews__text-amount">{ReviewLength.Min} characters</b>.
        </p>
        <button className="reviews__submit form__submit button" type="submit" disabled={!isValid || isSubmitting}>Submit</button>
      </div>
      {hasError && <p role="alert">Could not submit the review. Please try again.</p>}
    </form>
  );
}

export default CommentForm;
