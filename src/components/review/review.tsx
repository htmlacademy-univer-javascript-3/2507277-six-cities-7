import { Review as ReviewData } from '../../types/review';
import { FULL_PERCENT, MAX_RATING } from '../../const';

type ReviewProps = {
  review: ReviewData;
};

function Review({ review }: ReviewProps): JSX.Element {
  const date = new Date(review.date).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  return (
    <li className="reviews__item">
      <div className="reviews__user user">
        <div className="reviews__avatar-wrapper user__avatar-wrapper">
          <img className="reviews__avatar user__avatar" src={review.user.avatarUrl} width="54" height="54" alt={`Avatar of ${review.user.name}`} />
        </div>
        <span className="reviews__user-name">{review.user.name}</span>
      </div>
      <div className="reviews__info">
        <div className="reviews__rating rating">
          <div className="reviews__stars rating__stars">
            <span style={{ width: `${Math.round(review.rating) * FULL_PERCENT / MAX_RATING}%` }}></span>
            <span className="visually-hidden">Rating</span>
          </div>
        </div>
        <p className="reviews__text">{review.comment}</p>
        <time className="reviews__time" dateTime={review.date}>{date}</time>
      </div>
    </li>
  );
}

export default Review;
