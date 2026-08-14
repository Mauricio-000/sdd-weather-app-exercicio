import { type FormEvent, useRef, useState } from 'react';

interface SearchBarProps {
  onSearch: (query: string) => void;
  isLoading?: boolean;
}

function SearchBar({ onSearch, isLoading = false }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [validationMessage, setValidationMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedQuery = query.trim();
    if (normalizedQuery.length === 0) {
      setValidationMessage('Informe o nome de uma cidade para buscar.');
      inputRef.current?.focus();
      return;
    }

    setValidationMessage(null);
    onSearch(normalizedQuery);
  }

  return (
    <form aria-label="Buscar cidade" className="flex gap-2" onSubmit={handleSubmit} role="search">
      <div className="flex-1">
        <label className="sr-only" htmlFor="city-search">
          Nome da cidade
        </label>
        <input
          aria-describedby={validationMessage ? 'city-search-guidance' : undefined}
          aria-invalid={validationMessage ? 'true' : undefined}
          className="w-full rounded-md border border-white/10 bg-white/5 px-4 py-2 text-white outline-none placeholder:text-white/60 focus:border-accent-400 focus:ring-2 focus:ring-accent-400/40"
          id="city-search"
          name="city"
          onChange={(event) => {
            setQuery(event.target.value);
            setValidationMessage(null);
          }}
          placeholder="Digite uma cidade"
          ref={inputRef}
          type="search"
          value={query}
        />
        {validationMessage && (
          <p className="mt-2 text-sm text-red-300" id="city-search-guidance" role="alert">
            {validationMessage}
          </p>
        )}
      </div>
      <button
        aria-busy={isLoading}
        className="rounded-md bg-accent-500 px-4 py-2 font-medium text-white transition-colors hover:bg-accent-400 focus:outline-none focus:ring-2 focus:ring-accent-400 focus:ring-offset-2 focus:ring-offset-night-900 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-accent-500"
        disabled={isLoading}
        type="submit"
      >
        {isLoading ? 'Buscando…' : 'Buscar'}
      </button>
    </form>
  );
}

export default SearchBar;
