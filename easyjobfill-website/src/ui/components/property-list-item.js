import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';

const ALLOW_NEWLINES_IN_LIST_ITEM_SECONDARY_TEXT_COMPONENT = true;

export const PropertyListItem = (props) => {
  const { align = 'vertical', children, disableGutters, value, label, ...other } = props;

  return (
    <ListItem
      sx={{
        px: disableGutters ? 0 : 3,
        py: 1.5,
      }}
      {...other}
    >
      <ListItemText
        disableTypography
        primary={
          <Typography
            sx={{ minWidth: align === 'vertical' ? 'inherit' : 180 }}
            variant="subtitle2"
          >
            {label}
          </Typography>
        }
        secondary={
          <Box
            sx={
              props.useHtmlForValue
                ? {
                    justifyContent: 'left',
                    marginTop: '12px',
                  }
                : {
                    flex: 1,
                    mt: align === 'vertical' ? 0.5 : 0,
                  }
            }
          >
            {children || (
              <>
                {(props.useHtmlForValue && <div dangerouslySetInnerHTML={{ __html: value }} />) || (
                  <Typography
                    color="text.secondary"
                    variant="body2"
                    style={
                      ALLOW_NEWLINES_IN_LIST_ITEM_SECONDARY_TEXT_COMPONENT
                        ? {
                            whiteSpace: 'pre-line',
                          }
                        : {}
                    }
                  >
                    {value}
                  </Typography>
                )}
              </>
            )}
          </Box>
        }
        sx={{
          display: 'flex',
          flexDirection: align === 'vertical' ? 'column' : 'row',
          my: 0,
        }}
      />
    </ListItem>
  );
};

PropertyListItem.propTypes = {
  align: PropTypes.oneOf(['horizontal', 'vertical']),
  children: PropTypes.node,
  disableGutters: PropTypes.bool,
  label: PropTypes.string.isRequired,
  value: PropTypes.string,
};
