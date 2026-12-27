import { useState } from 'react';
import PropTypes from 'prop-types';
import toast from 'react-hot-toast';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { syncPlansFromStripe } from 'src/rest-api/new/admin-api';

const PLAN = { starter: 'Starter', basic: 'Basic', semi_pro: 'Semi-Pro', pro: 'Pro', free: 'Free', other: 'Other' };
const plan = (text) =>
  String(text || '').replace(/\b(starter|basic|semi_pro|pro|free|other)\b/g, (m) => PLAN[m] || m);

const Section = ({ title, items, render, empty, max = 50 }) => (
  <Box>
    <Typography variant="subtitle2">
      {title} ({items.length})
    </Typography>
    {items.length === 0 ? (
      <Typography
        variant="body2"
        color="text.secondary"
      >
        {empty}
      </Typography>
    ) : (
      <Box
        component="ul"
        sx={{ m: 0, pl: 2.5, maxHeight: 180, overflow: 'auto' }}
      >
        {items.slice(0, max).map((item, i) => (
          <Typography
            component="li"
            variant="body2"
            key={i}
          >
            {render(item)}
          </Typography>
        ))}
        {items.length > max && (
          <Typography
            component="li"
            variant="body2"
            color="text.secondary"
          >
            …and {items.length - max} more
          </Typography>
        )}
      </Box>
    )}
  </Box>
);

/** Admin: preview, then apply, the database sync from Stripe. */
export const StripeSyncButton = ({ adminKey, onSynced }) => {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const start = async () => {
    setOpen(true);
    setPreview(null);
    setError('');
    setBusy(true);
    try {
      setPreview(await syncPlansFromStripe(adminKey, false));
    } catch (e) {
      setError(e.message || 'Could not check Stripe.');
    } finally {
      setBusy(false);
    }
  };

  const apply = async () => {
    setBusy(true);
    try {
      const result = await syncPlansFromStripe(adminKey, true);
      toast.success(
        `Synced with Stripe: ${result.updated.length} updated, ${result.setToFree.length} set to Free.`
      );
      setOpen(false);
      onSynced?.();
    } catch (e) {
      setError(e.message || 'The sync failed.');
    } finally {
      setBusy(false);
    }
  };

  const nothingToDo = preview && preview.updated.length === 0 && preview.setToFree.length === 0;

  return (
    <>
      <Button
        size="small"
        variant="outlined"
        onClick={start}
        disabled={!adminKey}
      >
        Sync with Stripe
      </Button>
      <Dialog
        open={open}
        onClose={() => !busy && setOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Sync recruiter plans with Stripe</DialogTitle>
        <DialogContent dividers>
          {busy && !preview && (
            <Stack
              direction="row"
              spacing={2}
              alignItems="center"
            >
              <CircularProgress size={20} />
              <Typography>Checking Stripe…</Typography>
            </Stack>
          )}
          {error && <Alert severity="error">{error}</Alert>}
          {preview && (
            <Stack spacing={2.5}>
              <Typography>
                Stripe has <b>{preview.activeInStripe}</b> live subscriptions. Nothing has been changed
                yet: this is what the sync would do. The app uses these plans to decide what each
                recruiter can access.
              </Typography>
              <Section
                title="Plans to update"
                items={preview.updated}
                empty="None. Everyone matched in Stripe already has the right plan."
                render={(u) => `${u.recruiter}: ${plan(u.before)} → ${plan(u.after)}`}
              />
              <Section
                title="Set to Free (marked paid, but no live Stripe subscription)"
                items={preview.setToFree}
                empty="None."
                render={(u) => `${u.recruiter}: was ${plan(u.before)}`}
              />
              <Section
                title="In Stripe but not linked to a recruiter account (not changed)"
                items={preview.notLinkedToAccount}
                empty="None. Every live subscription matched an account."
                render={(u) => `${u.email || 'no email'}: ${plan(u.plan)}. Make the account email match Stripe's to link it.`}
              />
              {preview.skipped.length > 0 && (
                <Section
                  title="Skipped"
                  items={preview.skipped}
                  empty=""
                  render={(u) => `${u.recruiter}: ${u.reason}`}
                />
              )}
              <Typography
                variant="body2"
                color="text.secondary"
              >
                {preview.alreadyCorrect} already correct. The sync also runs automatically every night.
              </Typography>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            color="inherit"
            disabled={busy}
            onClick={() => setOpen(false)}
          >
            {nothingToDo ? 'Close' : 'Cancel'}
          </Button>
          {preview && !nothingToDo && (
            <Button
              variant="contained"
              disabled={busy}
              onClick={apply}
            >
              {busy ? 'Applying…' : 'Apply these changes'}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
};

StripeSyncButton.propTypes = {
  adminKey: PropTypes.string,
  onSynced: PropTypes.func,
};
