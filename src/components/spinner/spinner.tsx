import './spinner.css';

function Spinner(): JSX.Element {
  return (
    <div className="spinner" role="status">
      <span className="spinner__circle" aria-hidden="true"></span>
      <span>Loading...</span>
    </div>
  );
}

export default Spinner;
