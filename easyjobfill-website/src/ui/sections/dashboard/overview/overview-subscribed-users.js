import { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import RefreshCw01Icon from '@untitled-ui/icons-react/build/esm/RefreshCw01';
import Users01Icon from '@untitled-ui/icons-react/build/esm/Users01';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import { fetchSubscriptionStats } from 'src/rest-api/new/admin-api';
import { paths } from 'src/paths';
import { useRouter } from 'src/ui/hooks/use-router';
import { StripeSyncButton } from './stripe-sync-dialog';

const PLAN_LABELS = [
  ['starter', 'Starter'],
  ['basic', 'Basic'],
  ['semi_pro', 'Semi-Pro'],
  ['pro', 'Pro'],
];

/** Admin only: how many recruiters have a paid plan right now. */
export const OverviewSubscribedUsers = ({ adminKey, onSynced, selectedPlan, onPlanClick }) => {
  const router = useRouter();
  // On User Log In the page filters the list; anywhere else, open User Log In filtered to that plan.
  const choosePlan = (plan) => {
    if (onPlanClick) {
      onPlanClick(plan);
    } else {
      router.push(`${paths.dashboard.adminUserLogIn.index}?plan=${plan}`);
    }
  };
  const chipProps = (plan) => ({
    clickable: true,
    onClick: () => choosePlan(plan),
    color: selectedPlan === plan ? 'primary' : 'default',
    variant: selectedPlan === plan ? 'filled' : 'outlined',
  });
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setStats(await fetchSubscriptionStats(adminKey));
    } catch (e) {
      setError(
        e instanceof TypeError
          ? "Couldn't load the numbers right now. Try refreshing."
          : e.message || "Couldn't load the numbers."
      );
    } finally {
      setLoading(false);
    }
  }, [adminKey]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <Card>
      <Stack
        direction="row"
        spacing={3}
        alignItems="center"
        sx={{ px: 4, py: 3 }}
      >
        <Avatar sx={{ bgcolor: 'primary.lightest', color: 'primary.main', height: 56, width: 56 }}>
          <SvgIcon>
            <Users01Icon />
          </SvgIcon>
        </Avatar>
        <Box sx={{ flexGrow: 1 }}>
          <Typography
            color="text.secondary"
            variant="body2"
          >
            Active paid subscriptions (from Stripe)
          </Typography>
          {loading && !stats ? (
            <Skeleton
              variant="text"
              width={60}
              height={44}
            />
          ) : error ? (
            <Typography
              color="error"
              variant="body2"
            >
              {error}
            </Typography>
          ) : (
            <Typography variant="h3">{stats.totalSubscribed}</Typography>
          )}
        </Box>
        <StripeSyncButton
          adminKey={adminKey}
          onSynced={() => {
            load();
            onSynced?.();
          }}
        />
        <Tooltip title="Refresh">
          <span>
            <IconButton
              onClick={load}
              disabled={loading}
            >
              <SvgIcon>
                <RefreshCw01Icon />
              </SvgIcon>
            </IconButton>
          </span>
        </Tooltip>
      </Stack>
      {stats && !error && (
        <Stack
          direction="row"
          spacing={1}
          useFlexGap
          flexWrap="wrap"
          alignItems="center"
          sx={{ px: 4, pb: 3 }}
        >
          <Chip
            size="small"
            label={`All paid: ${stats.totalSubscribed}`}
            {...chipProps('paid')}
          />
          {PLAN_LABELS.map(([key, label]) => (
            <Chip
              key={key}
              size="small"
              label={`${label}: ${stats.byPlan?.[key] ?? 0}`}
              {...chipProps(key)}
            />
          ))}
          {stats.byPlan?.other > 0 && (
            <Chip
              size="small"
              label={`Other: ${stats.byPlan.other}`}
              {...chipProps('other')}
            />
          )}
          {stats.canceling > 0 && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ ml: 1 }}
            >
              {stats.canceling} set to cancel at the end of their billing period
            </Typography>
          )}
          {stats.notLinkedToAccount > 0 && (
            <Typography
              variant="caption"
              color="warning.main"
              sx={{ ml: 1 }}
            >
              {stats.notLinkedToAccount} not linked to a recruiter account (no matching email)
            </Typography>
          )}
        </Stack>
      )}
    </Card>
  );
};

OverviewSubscribedUsers.propTypes = {
  adminKey: PropTypes.string,
  onSynced: PropTypes.func,
  selectedPlan: PropTypes.string,
  onPlanClick: PropTypes.func,
};
