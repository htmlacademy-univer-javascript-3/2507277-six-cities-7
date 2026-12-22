import { memo, useState } from 'react';
import { SortType } from '../../const';

type SortOptionsProps = {
  sortType: SortType;
  onSortChange: (sortType: SortType) => void;
};

const SortOptions = memo(({ sortType, onSortChange }: SortOptionsProps): JSX.Element => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOptionSelect = (option: SortType) => {
    onSortChange(option);
    setIsOpen(false);
  };

  return (
    <form className="places__sorting" onSubmit={(event) => event.preventDefault()}>
      <span className="places__sorting-caption">Sort by</span>{' '}
      <span
        className="places__sorting-type"
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        aria-controls="sorting-options"
        onClick={() => setIsOpen((open) => !open)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setIsOpen((open) => !open);
          }
          if (event.key === 'Escape') {
            setIsOpen(false);
          }
        }}
      >
        {sortType}
        <svg className="places__sorting-arrow" width="7" height="4">
          <use xlinkHref="#icon-arrow-select"></use>
        </svg>
      </span>
      <ul id="sorting-options" className={`places__options places__options--custom${isOpen ? ' places__options--opened' : ''}`}>
        {Object.values(SortType).map((option) => (
          <li
            key={option}
            className={`places__option${option === sortType ? ' places__option--active' : ''}`}
            tabIndex={0}
            onClick={() => handleOptionSelect(option)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                handleOptionSelect(option);
              }
              if (event.key === 'Escape') {
                setIsOpen(false);
              }
            }}
          >
            {option}
          </li>
        ))}
      </ul>
    </form>
  );
});

SortOptions.displayName = 'SortOptions';
export default SortOptions;
