import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

/*
 * The commission example from the recruiter demo video. Recruiters earn a percentage of easyJOBFILL's share of the
 * placement fee, not of the whole fee. Figures are examples only.
 */
const FEE = 20000;
const ROWS = [
  { label: 'Agency job', shareLabel: '50%', share: 0.5 },
  { label: 'Direct employer', shareLabel: '100%', share: 1 },
];
const PLANS = [
  { label: 'Starter', rate: 0.35 },
  { label: 'Pro', rate: 0.85 },
];

const money = (n) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export const CommissionExample = ({ compact = false }) => (
  <Card
    variant="outlined"
    sx={{ p: compact ? 2.5 : 3.5 }}
  >
    <Stack spacing={0.5}>
      <Typography
        variant="overline"
        sx={{ color: 'accent.dark', fontWeight: 700 }}
      >
        Example only
      </Typography>
      <Typography variant="h6">Example: {money(FEE)} placement fee</Typography>
      <Typography
        variant="body2"
        color="text.secondary"
      >
        A $100,000 salary with a 20% fee. You earn a percentage of easyJOBFILL&apos;s share of the
        fee, set by your plan.
      </Typography>
    </Stack>
    <Box
      component="table"
      sx={{
        width: '100%',
        borderCollapse: 'separate',
        borderSpacing: '0 8px',
        mt: 2,
        '& th': {
          fontSize: 12,
          fontWeight: 600,
          color: 'text.secondary',
          textAlign: 'right',
          px: 1.5,
          pb: 0.5,
        },
        '& th:first-of-type': { textAlign: 'left' },
        '& td': {
          backgroundColor: 'action.hover',
          px: 1.5,
          py: 1.25,
          textAlign: 'right',
          fontVariantNumeric: 'tabular-nums',
        },
        '& td:first-of-type': { textAlign: 'left', borderRadius: '8px 0 0 8px', fontWeight: 600 },
        '& td:last-of-type': { borderRadius: '0 8px 8px 0' },
      }}
    >
      <thead>
        <tr>
          <th>Job type</th>
          <th>easyJOBFILL&apos;s share</th>
          {PLANS.map((p) => (
            <th key={p.label}>
              {p.label} ({Math.round(p.rate * 100)}%)
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {ROWS.map((row) => (
          <tr key={row.label}>
            <td>
              {row.label} ({row.shareLabel})
            </td>
            <td>{money(FEE * row.share)}</td>
            {PLANS.map((p) => (
              <Box
                component="td"
                key={p.label}
                sx={{ color: 'accent.dark', fontWeight: 700 }}
              >
                {money(FEE * row.share * p.rate)}
              </Box>
            ))}
          </tr>
        ))}
      </tbody>
    </Box>
    <Typography
      variant="caption"
      color="text.secondary"
      sx={{ display: 'block', mt: 1 }}
    >
      Example only, not a promise of earnings. Each job page shows its own client fee and
      easyJOBFILL&apos;s share. Basic pays 45% and Semi-Pro 65%.
    </Typography>
  </Card>
);

CommissionExample.propTypes = {
  compact: PropTypes.bool,
};
