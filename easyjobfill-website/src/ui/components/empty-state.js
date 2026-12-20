import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';

export const EmptyState = (props) => {
  const { icon, title, body, actionLabel, onAction } = props;

  return (
    <Stack
      alignItems="center"
      spacing={2}
      sx={{ px: 3, py: 8, textAlign: 'center' }}
    >
      {icon && (
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            backgroundColor: 'neutral.100',
            color: 'neutral.500',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <SvgIcon>{icon}</SvgIcon>
        </Box>
      )}
      {title && (
        <Typography
          variant="h6"
          color="text.primary"
        >
          {title}
        </Typography>
      )}
      {body && (
        <Typography
          color="text.secondary"
          variant="body2"
          sx={{ maxWidth: 420 }}
        >
          {body}
        </Typography>
      )}
      {actionLabel && onAction && (
        <Button
          variant="contained"
          color="primary"
          onClick={onAction}
          sx={{ mt: 1 }}
        >
          {actionLabel}
        </Button>
      )}
    </Stack>
  );
};

EmptyState.propTypes = {
  icon: PropTypes.node,
  title: PropTypes.string,
  body: PropTypes.string,
  actionLabel: PropTypes.string,
  onAction: PropTypes.func,
};
