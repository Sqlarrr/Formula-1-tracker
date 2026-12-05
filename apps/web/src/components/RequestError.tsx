type Props = {
  message: string;
  onRetry: () => void;
};

export function RequestError({ message, onRetry }: Props) {
  return (
    <div className="rounded-xl border border-divider bg-panel p-5">
      <p role="alert">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-3 min-h-11 rounded-md border border-divider px-3 font-semibold text-coral hover:border-coral"
      >
        Try again
      </button>
    </div>
  );
}
