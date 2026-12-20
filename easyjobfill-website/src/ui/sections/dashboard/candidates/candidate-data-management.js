import File02Icon from '@untitled-ui/icons-react/build/esm/File02';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';

export const CandidateDataManagement = (props) => {
  const { candidate, buttonOnClick, ...other } = props;
  const files = candidate.files || [];

  return (
    <Card {...other}>
      <CardHeader title="Files" />
      <CardContent sx={{ pt: 1 }}>
        {files.length === 0 ? (
          <Typography
            color="text.secondary"
            variant="body2"
          >
            No files attached.
          </Typography>
        ) : (
          <Stack spacing={1.5}>
            {files.map((file) => (
              <Button
                color="inherit"
                variant="outlined"
                onClick={buttonOnClick(file.id)}
                key={file.id}
                startIcon={
                  <SvgIcon fontSize="small">
                    <File02Icon />
                  </SvgIcon>
                }
                sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
                fullWidth
              >
                {file.name}
              </Button>
            ))}
          </Stack>
        )}
      </CardContent>
    </Card>
  );
};
