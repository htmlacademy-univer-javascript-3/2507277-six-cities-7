import { Review as ReviewData } from '../../types/review';
import Review from '../review/review';

type ReviewsListProps = {
  reviews: ReviewData[];
};

const MAX_REVIEWS = 10;

function ReviewsList({ reviews }: ReviewsListProps): JSX.Element {
  const recentReviews = [...reviews].sort((first, second) =>
    Date.parse(second.date) - Date.parse(first.date)).slice(0, MAX_REVIEWS);
  return (
    <>
      <h2 className="reviews__title">Reviews &middot; <span className="reviews__amount">{reviews.length}</span></h2>
      <ul className="reviews__list">
        {recentReviews.map((review) => <Review key={review.id} review={review} />)}
      </ul>
    </>
  );
}

export default ReviewsList;
