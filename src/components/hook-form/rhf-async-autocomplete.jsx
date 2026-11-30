import { Controller, useFormContext } from 'react-hook-form';

import { AsyncPaginatedAutocomplete } from 'src/components/async-paginated-autocomplete';

// ----------------------------------------------------------------------

export function RHFAsyncAutocomplete({ name, helperText, multiple, ...other }) {
  const { control, setValue } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <AsyncPaginatedAutocomplete
          multiple={multiple}
          value={field.value ?? (multiple ? [] : null)}
          onChange={(newValue) => setValue(name, newValue, { shouldValidate: true })}
          error={!!error}
          helperText={error ? error?.message : helperText}
          {...other}
        />
      )}
    />
  );
}
