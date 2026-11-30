import { useCallback, useState } from 'react';

import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import { useTheme } from '@mui/material/styles';

import { fNumber } from 'src/utils/format-number';

import { Stack } from '@mui/material';
import { Chart, ChartLegends, ChartSelect, useChart } from 'src/components/chart';

// ----------------------------------------------------------------------

export function AppAreaInstalled({ title, subheader, chart, currentYear, onYearChange, ...other }) {

  const theme = useTheme();

  const YEAR_OPTIONS = [
    { value: new Date().getFullYear(), label: new Date().getFullYear() },
    { value: new Date().getFullYear() - 1, label: new Date().getFullYear() - 1 },
    { value: new Date().getFullYear() - 2, label: new Date().getFullYear() - 2 },
  ];

  const [selectedSeries, setSelectedSeries] = useState('Completed');

  const chartColors = chart.colors ?? [
    theme.palette.primary.dark,
    theme.palette.warning.main,
    theme.palette.info.main,
    theme.palette.success.main,
    theme.palette.error.main,
  ];

  const chartOptions = useChart({
    chart: { stacked: true },
    colors: chartColors,
    stroke: { width: 0 },
    xaxis: { categories: chart.categories },
    tooltip: { y: { formatter: (value) => fNumber(value) } },
    plotOptions: { bar: { columnWidth: '40%' } },
    ...chart.options,
  });

  const handleChangeSeries = useCallback((newValue) => {
    setSelectedSeries(newValue);
  }, []);

  const currentSeries = chart.series.find((i) => i.name === selectedSeries);

  return (
    <Card {...other}>
      <CardHeader
        title={title}
        subheader={subheader}
        action={
          <Stack direction={{ md: "row", xs: "column" }} spacing={1} alignItems="center">
            <ChartSelect
              options={YEAR_OPTIONS.map((option) => option.value)}
              value={currentYear}
              onChange={onYearChange}
              // sx={{ minWidth: 160 }}
            />
            <ChartSelect
              options={chart.series.map((item) => item.name)}
              value={selectedSeries}
              onChange={handleChangeSeries}
            />
          </Stack>
        }
        sx={{ mb: 3 }}
      />

      <ChartLegends
        colors={chartOptions?.colors}
        labels={chart.series[0].data.map((item) => item.name)}
        // values={chart.series[0].data.map((item) => fShortenNumber(item.value || 0))}
        sx={{
          px: 3,
          gap: 3,
        }}
      />

      <Chart
        key={selectedSeries}
        type="bar"
        series={currentSeries?.data}
        options={chartOptions}
        height={415}
        sx={{ py: 2.5, pl: 1, pr: 2.5 }}
      />
    </Card>
  );
}
