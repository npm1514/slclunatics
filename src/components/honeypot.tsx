export function Honeypot() {
  return (
    <div className="honeypot" aria-hidden="true">
      <label>
        Leave this blank
        <input name="leave_blank" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}
