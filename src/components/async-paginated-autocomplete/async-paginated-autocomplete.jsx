import PropTypes from 'prop-types';
import { useRef, useState, useEffect, useCallback, useMemo } from 'react';

import Autocomplete from '@mui/material/Autocomplete';
import Checkbox from '@mui/material/Checkbox';
import CircularProgress from '@mui/material/CircularProgress';
import TextField from '@mui/material/TextField';

// ----------------------------------------------------------------------

const SCROLL_THRESHOLD_PX = 24;

/**
 * Autocomplete that loads its options from an API page by page.
 *  - server-side search (debounced)
 *  - loads the next page when the user scrolls to the bottom of the list
 *
 * `fetchPage({ page, limit, search })` must resolve to `{ options, total }` where
 * `page` is 0-based, `options` is `[{ value, label }]` and `total` is the total record count.
 */
export function AsyncPaginatedAutocomplete({
  label,
  value,
  onChange,
  fetchPage,
  limit = 20,
  debounceMs = 400,
  multiple = false,
  loadOnMount = false,
  error = false,
  helperText,
  placeholder,
  noOptionsText = 'No results found',
  getOptionLabel = (option) => option?.label ?? '',
  isOptionEqualToValue = (option, val) => option.value === val.value,
  ...other
}) {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [search, setSearch] = useState('');

  const pageRef = useRef(0);
  const loadingRef = useRef(false);
  const requestIdRef = useRef(0);
  const fetchPageRef = useRef(fetchPage);
  fetchPageRef.current = fetchPage;
  // Pages already fetched, keyed by search term, so reopening the list does not hit the API again
  const cacheRef = useRef(new Map());
  const pendingRef = useRef(new Set());

  const hasMore = options.length < total;

  // Debounce the text typed by the user into the `search` term used for the API
  useEffect(() => {
    const timer = setTimeout(() => setSearch(inputValue), debounceMs);
    return () => clearTimeout(timer);
  }, [inputValue, debounceMs]);

  const loadPage = useCallback(
    async (page, term, replace) => {
      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;
      loadingRef.current = true;
      setLoading(true);

      try {
        const result = await fetchPageRef.current({ page, limit, search: term });

        // Ignore responses from outdated requests (e.g. the user kept typing)
        if (requestId !== requestIdRef.current) return;

        const incoming = result?.options || [];
        const nextTotal = result?.total || 0;

        setTotal(nextTotal);
        pageRef.current = page;
        setOptions((prev) => {
          const next = replace
            ? incoming
            : [
                ...prev,
                ...incoming.filter(
                  (option) => !prev.some((existing) => existing.value === option.value)
                ),
              ];

          cacheRef.current.set(term, { options: next, total: nextTotal, page });
          return next;
        });
      } catch {
        // Errors are surfaced by the API layer; drop the in-flight mark so the next open can retry
        pendingRef.current.delete(term);
      } finally {
        pendingRef.current.delete(term);
        if (requestId === requestIdRef.current) {
          loadingRef.current = false;
          setLoading(false);
        }
      }
    },
    [limit]
  );

  // Load the first page once per search term. Reopening the menu reuses that cache.
  useEffect(() => {
    if (!open && !loadOnMount) return;

    const cached = cacheRef.current.get(search);
    if (cached) {
      setOptions(cached.options);
      setTotal(cached.total);
      pageRef.current = cached.page;
      return;
    }

    if (pendingRef.current.has(search)) return;

    pendingRef.current.add(search);
    loadPage(0, search, true);
  }, [open, loadOnMount, search, loadPage]);

  const handleScroll = (event) => {
    const { scrollTop, clientHeight, scrollHeight } = event.currentTarget;
    const nearBottom = scrollTop + clientHeight >= scrollHeight - SCROLL_THRESHOLD_PX;

    if (nearBottom && hasMore && !loadingRef.current) {
      loadPage(pageRef.current + 1, search, false);
    }
  };

  // Keep already-selected values in the options so they never look "invalid" to MUI
  const mergedOptions = useMemo(() => {
    const selected = (multiple ? value : value ? [value] : []) || [];
    const known = new Set(options.map((option) => option.value));
    return [...options, ...selected.filter((option) => !known.has(option.value))];
  }, [options, value, multiple]);

  return (
    <Autocomplete
      open={open}
      onOpen={() => setOpen(true)}
      onClose={(_, reason) => {
        // Multi-select stays open so several options can be picked in one pass
        if (multiple && reason === 'selectOption') return;
        setOpen(false);
      }}
      disableCloseOnSelect={multiple}
      multiple={multiple}
      value={value}
      onChange={(event, newValue) => onChange(newValue)}
      options={mergedOptions}
      loading={loading}
      // Filtering is done by the server
      filterOptions={(opts) => opts}
      inputValue={inputValue}
      onInputChange={(event, newInputValue, reason) => {
        // Ignore the automatic reset MUI fires after a selection so the list isn't reloaded
        if (reason === 'input' || reason === 'clear') setInputValue(newInputValue);
      }}
      getOptionLabel={getOptionLabel}
      isOptionEqualToValue={isOptionEqualToValue}
      noOptionsText={noOptionsText}
      ListboxProps={{ onScroll: handleScroll, style: { maxHeight: 260 } }}
      renderOption={(props, option, { selected }) => (
        <li {...props} key={option.value}>
          {multiple && (
            <Checkbox
              size="small"
              disableRipple
              checked={selected}
              sx={{ mr: 0.75, p: 0.5, pointerEvents: 'none' }}
            />
          )}
          {option.label}
        </li>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
          error={error}
          helperText={helperText}
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <>
                {loading ? <CircularProgress color="inherit" size={18} /> : null}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
          inputProps={{ ...params.inputProps, autoComplete: 'new-password' }}
        />
      )}
      {...other}
    />
  );
}

AsyncPaginatedAutocomplete.propTypes = {
  label: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.array, PropTypes.object]),
  onChange: PropTypes.func.isRequired,
  fetchPage: PropTypes.func.isRequired,
  limit: PropTypes.number,
  debounceMs: PropTypes.number,
  multiple: PropTypes.bool,
  loadOnMount: PropTypes.bool,
  error: PropTypes.bool,
  helperText: PropTypes.node,
  placeholder: PropTypes.string,
  noOptionsText: PropTypes.string,
  getOptionLabel: PropTypes.func,
  isOptionEqualToValue: PropTypes.func,
};
